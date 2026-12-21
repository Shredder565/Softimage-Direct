// engine40: more of Softimage's default key map: the explorer's own keys, the virtual slider, the Walk and Drive camera tools,
// the animation editor (its view key and the "Open Animation Editor on ..." keys), a script editor, transform groups and a few XSI commands.
// Sources: the Softimage 2014/2015 user guide pages "The Explorer" (arrow keys, NumPad +/-/*, F, F2, Esc ends the Reorder tool),
// "Setting Values for Parameters" (virtual slider: F4, middle-drag, Shift fine / Ctrl coarse / Ctrl+Shift ultra-fine, Up/Down 1, Shift 0.1,
// Ctrl 10, right-click exits), "Navigating in 3D Views" (Walk: hold a mouse button, W/S forward/back, A/D sideways, E/Q up/down, left normal,
// middle slow, right fast, parallel to the ground; Drive: Q/E down/up, W/S look up/down, A/D look left/right), the install's
// spdl/C3DPrefsCamera.spdl for the speeds (walk 10 u/s forward, 5 sideways, x0.5 slow, x3 fast; drive turn 20 deg/s, up/down 5 u/s),
// the SDK command pages CreateTransformGroup / RemoveTransformGroup (a "transfogroup" null at the centre of the selection's bounding box
// becomes the parent; removing it gives the children back to its parent, global positions kept), PlayForwards etc. (Transport 1 = the camera
// sequencer, which AfterImage does not have), and the key map (keymaps/Softimage.xsikm). Explorer strings: Dictionary/en/XSISCENEEXPLORER.dict
// ("SE Selection Tool", "SE Reorder Tool"). Where these sources leave a detail open, it is listed in UNV40 (and in next_tests_40.py where it can
// be measured by script).
const UNV40={};const unv40=(k,why)=>{UNV40[k]=why};
const K40=(kl,name,fn)=>{const b=KM28.B.find(x=>x.kl===kl&&x.name===name);if(!b)throw new Error('engine40: no key-map binding '+kl+' | '+name);b.run=fn;KM28.X[kl+'|'+name]=fn;return b};
// a tool's own keylist (Walk Tool, Drive Tool, Virtual Slider Interactive Tool) is live only while that tool runs: then its bindings answer
// ahead of the XSI keylist's (they come before XSI in the key map's order, so the key map's lookup meets them first)
const toolList40=(kl,active)=>KM28.B.filter(b=>b.kl===kl).forEach(b=>{Object.defineProperty(b,'kl',{get:()=>active()?'XSI':kl,configurable:true})});
{const st=el('style');st.textContent='#exp .o[data-k40=x]::before{content:"\\2212  ";opacity:.7}#exp .o[data-k40=c]::before{content:"+  ";opacity:.9}#exp .o.f40{outline:1px dashed var(--accent)}#exp .o.c40{box-shadow:inset 2px 0 0 var(--accent)}#exp[data-tool40=reorder] .o{cursor:ns-resize}'
 +'.p40{position:absolute;z-index:24;background:var(--base);border:1px solid var(--accent);border-radius:3px;box-shadow:0 4px 14px #0009;display:none;flex-direction:column}.p40 h4{margin:0;background:var(--header);color:var(--onh);padding:4px 8px;display:flex;font-size:12px}.p40 h4 span{flex:1}';document.head.append(st)}

// ================================================================ the explorer: tree keys, rename, find, tools, scopes
const EX40=(()=>{
const closed=new Set();let tool='select',anchor=null,cursor=null,findI=-1,found=null,ren=null,drag=null;
const box=()=>$('#exp'),shown=()=>{const b=box();return !!b&&b.style.display==='block'};
const byName=n=>objs.find(o=>o.name===n);
const parOf=o=>o&&o.parent?objs.find(x=>x.name===o.parent&&x!==o):null;
const desc=o=>{const out=[],seen=new Set([o]);const go=p=>kids(p).forEach(k=>{if(!seen.has(k)){seen.add(k);out.push(k);go(k)}});go(o);return out};
const hasKids=o=>kids(o).some(k=>k!==o);
// the rows in the order the explorer draws them (Scene: roots, then each one's children; Selection: the selected objects)
function order(m){const out=[];if(m==='Selection'){sels.forEach(o=>out.push({o,d:0}));return out}const seen=new Set();
 const go=(o,d)=>{if(seen.has(o))return;seen.add(o);out.push({o,d});kids(o).forEach(c=>go(c,d+1))};objs.filter(o=>!o.parent||!objs.some(p=>p.name===o.parent)).forEach(o=>go(o,0));return out}
const SCOPES={'Layers':'Layers','Current Layer':'Current Layer','Passes':'Passes','Current Pass':'Current Pass','Sources/Clips':'Sources/Clips'};
function scopeRows(m){const R=[],obj=(o,d)=>R.push({o,d}),lab=(t,d,k)=>R.push({t,d,k});
 if(m==='Layers'||m==='Current Layer'){if(m==='Layers')lab('Layers',0,'layers');lab('Layer_Default',m==='Layers'?1:0,'layer (current)');const d=m==='Layers'?2:1;objs.forEach(o=>obj(o,d))}
 else if(m==='Passes'||m==='Current Pass'){const ps=m==='Passes'?SC.passes:[pass()];if(m==='Passes')lab('Passes',0,'passes');const d0=m==='Passes'?1:0;
  ps.forEach(p=>{lab(p.name,d0,'pass · '+p.type+(p===pass()?' · current':''));(p.parts||[]).forEach(q=>{lab(q.name,d0+1,'partition'+(q.hidden?' · hidden':''));(q.objs||[]).forEach(n=>{const o=byName(n);if(o)obj(o,d0+2)})})})}
 else if(m==='Sources/Clips'){lab('Sources',0,'sources');lab('Animation',1,'actions');(SC.actions||[]).forEach(a=>{lab(a.name,2,'action'+(a.kind?' · '+a.kind:'')+(a.items?' · '+a.items.length+' item(s)':''))})}
 return R}
function drawScope(b,m){b.innerHTML='';const h=el('h4');h.append(el('span','','Explorer: '+m));const x=el('button','','×');x.onclick=()=>b.style.display='none';h.append(x);b.append(h);
 scopeRows(m).forEach(r=>{const d=el('div','o'+(r.o&&sels.includes(r.o)?' s':''),' '.repeat(r.d*3)+(r.o?r.o.name:r.t)+'  ');d.append(el('small','',r.o?r.o.kind:r.k));
  if(r.o){d.dataset.n40=r.o.name;d.dataset.d40=r.d;d.onclick=e=>{setSel(e.shiftKey?[...sels.filter(q=>q!==r.o),r.o]:[r.o]);changed()}}else d.dataset.t40=r.t;b.append(d)});
 if(!b.querySelector('.o'))b.append(el('div','o','(empty)'))}
function decorate(b,m){b.dataset.tool40=tool;let rows=[...b.querySelectorAll('.o')];const L=order(m);if(rows.length!==L.length)return;let hide=-1;
 L.forEach((x,i)=>{const r=rows[i];r.dataset.n40=x.o.name;r.dataset.d40=x.d;if(hide>=0&&x.d>hide){r.style.display='none';return}hide=-1;
  if(m!=='Selection'&&hasKids(x.o)){const c=closed.has(x.o.name);r.dataset.k40=c?'c':'x';if(c)hide=x.d}})}
function finish(b){[...b.querySelectorAll('.o[data-n40]')].forEach(r=>{const n=r.dataset.n40;if(n===found)r.classList.add('f40');if(n===cursor)r.classList.add('c40');
  const oc=r.onclick;r.onclick=e=>{if(tool==='reorder'||r.dataset.tog40)return;anchor=cursor=n;if(oc)oc(e)};
  r.addEventListener('mousedown',e=>{const bx=r.getBoundingClientRect();
   if(r.dataset.k40&&e.clientX-bx.left<16){e.stopPropagation();r.dataset.tog40='1';const o=byName(n);(closed.has(n)?closed.delete(n):closed.add(n));explorer();return}
   if(tool==='reorder'&&e.button===0){e.preventDefault();drag=n}});
  r.addEventListener('mouseup',()=>{if(drag&&drag!==n){const a=drag;drag=null;reorder(a,n)}});
  if(ren===n){const o=byName(n);if(!o)return;r.textContent=' '.repeat(+r.dataset.d40*3);const i=el('input');i.value=o.name;i.id='ren40';i.style.cssText='width:60%;font:inherit';r.append(i);
   let done=0;const fin=ok=>{if(done)return;done=1;ren=null;if(ok)rename40(o,i.value);else explorer()};
   i.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')fin(1);else if(e.key==='Escape')fin(0)});i.addEventListener('blur',()=>fin(1));setTimeout(()=>{i.focus();i.select()},0)}})}
window.addEventListener('mouseup',()=>{drag=null});
const _e=explorer;explorer=function(mode){const b=box();const want=mode||b.dataset.mode||'Scene';
 if(SCOPES[want]){b.dataset.mode=want;b.style.display='block';drawScope(b,want);b.dataset.tool40=tool;finish(b);return}
 const r=_e.apply(this,arguments);const m=b.dataset.mode;if(m==='Scene'||m==='Selection')decorate(b,m);if(!SCOPES[m]&&m!=='Clusters')finish(b);return r};
const vis=()=>[...box().querySelectorAll('.o[data-n40]')].filter(r=>r.style.display!=='none');
const idxOf=(R,n)=>R.findIndex(r=>r.dataset.n40===n);
function curName(R){if(cursor&&sels.some(o=>o.name===cursor)&&idxOf(R,cursor)>=0)return cursor;if(sel&&idxOf(R,sel.name)>=0)return sel.name;return null}
function scrollTo(n){const r=[...box().querySelectorAll('.o[data-n40]')].find(x=>x.dataset.n40===n);if(r&&r.scrollIntoView)r.scrollIntoView({block:'nearest'})}
function move(d,ext){if(!shown())return say('Open the explorer first (8)');const R=vis();if(!R.length)return say('The explorer shows no objects');
 const c=curName(R),i=c?idxOf(R,c):-1,j=i<0?(d>0?0:R.length-1):Math.max(0,Math.min(R.length-1,i+d)),o=byName(R[j].dataset.n40);
 if(ext){let a=anchor?idxOf(R,anchor):-1;if(a<0){a=i<0?j:i;anchor=R[a].dataset.n40}const lo=Math.min(a,j),hi=Math.max(a,j),l=R.slice(lo,hi+1).map(r=>byName(r.dataset.n40));
  setSel(j<a?l.reverse():l);cursor=o.name}else{anchor=cursor=o.name;setSel([o])}
 changed();scrollTo(o.name);say('Explorer: '+sels.map(q=>q.name).join(', '))}
function pageRows(){const b=box(),r=b.querySelector('.o[data-n40]'),h=r?r.offsetHeight||16:16,hd=b.querySelector('h4');return Math.max(1,Math.floor((b.clientHeight-(hd?hd.offsetHeight:0))/h)-1)}
function lr(d){if(!shown())return say('Open the explorer first (8)');const R=vis(),c=curName(R);if(!c)return move(d,0);const o=byName(c),m=box().dataset.mode;
 if(m!=='Scene')return say('Left/Right open and close branches in the Scene scope');
 if(d<0){if(hasKids(o)&&!closed.has(o.name)){closed.add(o.name);explorer();return say('Collapsed '+o.name)}const p=parOf(o);if(!p)return say(o.name+' has no parent');anchor=cursor=p.name;setSel([p]);changed();scrollTo(p.name);return say('Explorer: '+p.name)}
 if(hasKids(o)&&closed.has(o.name)){closed.delete(o.name);explorer();return say('Expanded '+o.name)}const k=kids(o).filter(x=>x!==o)[0];if(!k)return say(o.name+' has no children');anchor=cursor=k.name;setSel([k]);changed();scrollTo(k.name);say('Explorer: '+k.name)}
function expand(all,open){if(!shown())return say('Open the explorer first (8)');if(!sels.length)return say('Select the node(s) to '+(open?'expand':'collapse'));let n=0;
 sels.forEach(o=>[o,...(all?desc(o):[])].forEach(q=>{if(!hasKids(q))return;if(open&&closed.has(q.name)){closed.delete(q.name);n++}if(!open&&!closed.has(q.name)){closed.add(q.name);n++}}));
 explorer();say((open?'Expanded ':'Collapsed ')+n+' node(s)'+(all?' (all branches below)':' (one level)'))}
function findNext(){if(!shown())return say('Open the explorer first (8)');if(!sels.length)return say('Find Next Selected Node: nothing is selected');findI=(findI+1)%sels.length;const o=sels[findI];
 for(let p=parOf(o),k=0;p&&k<50;p=parOf(p),k++)closed.delete(p.name);found=o.name;if(box().dataset.mode!=='Scene'&&box().dataset.mode!=='Selection')explorer('Scene');else explorer();scrollTo(o.name);say('Find Next Selected Node: '+o.name)}
function rename(){if(!shown())return say('Open the explorer first (8)');if(!sel)return say('Select the node to rename');if(idxOf(vis(),sel.name)<0){findI=-1;found=null;for(let p=parOf(sel);p;p=parOf(p))closed.delete(p.name)}ren=sel.name;explorer();say('Rename '+sel.name+': type the new name, Enter to accept, Esc to cancel')}
function reorder(a,b){const A=byName(a),B=byName(b);if(!A||!B)return;if((A.parent||null)!==(B.parent||null))return say('Reorder: '+a+' and '+b+' are not under the same parent');
 snap();const ia=objs.indexOf(A);objs.splice(ia,1);const ib=objs.indexOf(B);objs.splice(ia<=ib?ib+1:ib,0,A);changed();say('Reordered '+a+(ia<=ib?' after ':' before ')+b)}
function setTool40(t){tool=t;const b=box();if(b)b.dataset.tool40=t;say(t==='reorder'?'Explorer Reorder Tool: drag a node onto a sibling to move it there (Esc or Space ends it)':'Explorer Selection Tool')}
function esc(){if(ren){ren=null;explorer();return say('Rename cancelled')}if(tool==='reorder'){setTool40('select');return}return false}
function scope(m){explorer(m);say('Explorer scope: '+m)}
return{move,page:(d,ext)=>move(d*pageRows(),ext),lr,expand,findNext,rename,esc,scope,setTool:setTool40,closed,get tool(){return tool},get found(){return found},get ren(){return ren},get cursor(){return cursor},reorder,
 reset(){closed.clear();tool='select';anchor=cursor=found=ren=null;findI=-1}}})();
// renaming keeps every reference to the old name: children, group members, constraints, operators that point at the object
function rename40(o,n){n=String(n||'').trim().replace(/[^\w]/g,'_');if(!n||n===o.name){explorer();return say('Name kept: '+o.name)}const old=o.name;snap();
 o.name=objs.some(x=>x!==o&&x.name===n)?uniq(n.replace(/\d+$/,'')||n):n;
 objs.forEach(x=>{if(x.parent===old)x.parent=o.name;if(x.members)x.members=x.members.map(m=>m===old?o.name:m);
  (x.cns||[]).forEach(c=>Object.keys(c).forEach(k=>{if(c[k]===old)c[k]=o.name;else if(Array.isArray(c[k]))c[k]=c[k].map(v=>v===old?o.name:v)}));
  (x.stack||[]).forEach(op=>op&&op.p&&Object.keys(op.p).forEach(k=>{if(op.p[k]===old)op.p[k]=o.name}))});
 if(typeof applyCns==='function')applyCns();changed();say('Renamed '+old+' to '+o.name)}
unv40('Explorer Page Up/Down','moves the selection by one explorer page (the rows that fit, less one) as a tree control does; the guide only says it scrolls');
unv40('Explorer Rename','a name already used gets a number (cube -> cube1); characters other than letters, digits and _ become _');
unv40('Explorer scopes','Layers / Current Layer list every object under Layer_Default (AfterImage has one layer); Passes list the passes, their partitions and members; Sources/Clips lists the actions');

// ================================================================ virtual slider (F4): middle-drag or Up/Down change the marked parameters
const VS40=(()=>{
let on=false,drag=null,code=null,POLL=null;
// marked parameters follow the active transform tool, as AfterImage's marking does (engine5 marked())
const params=()=>marked();
const RANGE={pos:100,rot:360,scl:20}; // property-page slider range of the local transform (ppg kine.local: -50..50, -180..180, -10..10)
function bump(dx,whole){if(!sels.length)return say('Virtual slider: select an object');const ps=params();snap();
 sels.forEach(o=>ps.forEach(c=>{const g=c.slice(0,3),k='xyz'.indexOf(c[3]),d=whole?dx:dx*RANGE[g]/Math.max(1,innerWidth);o[g][k]=+(o[g][k]+d).toFixed(6)}));
 if(typeof applyCns==='function')applyCns();changed();say('Virtual slider: '+ps.join(', ')+' '+(dx>=0?'+':'')+(+(+dx).toFixed(4))+(whole?'':' px')+' on '+sels.map(o=>o.name).join(', '))}
function start(e){on=true;code=e&&e.code||null;say('Virtual Slider: middle-drag to change '+params().join(', ')+' (Shift fine, Ctrl coarse), Up/Down by 1 (Shift 0.1, Ctrl 10); right-click ends it');
 if(!POLL&&code){let H=null;POLL=setInterval(()=>{const h=KM28.held;if(h&&h.code===code)H=h;else if(H){const u=H.used;H=null;if(u)stop()}if(!on){clearInterval(POLL);POLL=null}},30)}}
function stop(){if(!on)return;on=false;drag=null;say('Virtual Slider ended')}
window.addEventListener('mousedown',e=>{if(!on)return;const v=V.find(q=>q.c===e.target);if(e.button===2){e.preventDefault();e.stopImmediatePropagation();stop();return}
 if(e.button===1&&v){e.preventDefault();e.stopImmediatePropagation();drag={x:e.clientX,snapped:0}}},true);
window.addEventListener('mousemove',e=>{if(!on||!drag)return;e.stopImmediatePropagation();const dx=e.clientX-drag.x;drag.x=e.clientX;if(!dx)return;
 const k=e.ctrlKey&&e.shiftKey?.01:e.ctrlKey?10:e.shiftKey?.1:1;if(!drag.snapped){snap();drag.snapped=1}
 const ps=params();sels.forEach(o=>ps.forEach(c=>{const g=c.slice(0,3),i='xyz'.indexOf(c[3]);o[g][i]=+(o[g][i]+dx*k*RANGE[g]/Math.max(1,innerWidth)).toFixed(6)}));if(typeof applyCns==='function')applyCns();changed()},true);
window.addEventListener('mouseup',e=>{if(on&&drag){drag=null;e.stopImmediatePropagation()}},true);
return{start,stop,bump,params,get on(){return on},RANGE}})();
unv40('Virtual slider drag rate','dragging the whole window width changes a value by its property-page slider range (100 for position, 360 rotation, 20 scaling); the guide says only that the increment is proportional to that range');
toolList40('Virtual Slider Interactive Tool',()=>VS40.on);

// ================================================================ Walk and Drive tools (camera icon menu): keys move the camera while a mouse button is held
const WK40=(()=>{
const R=Math.PI/180;let mode=null,btn=-1,keys=new Set(),last=0,raf=0,look=null;
const P={walkforward:10,walksideways:5,walkfactorslow:.5,walkfactorfast:3,walklook:1,driveturn:20,driveupdown:5};
const camV=()=>V.find(v=>v.n==='Camera');
const fw=()=>{const f=camFrame15(),h=[-f.e[0],0,-f.e[2]],L=Math.hypot(h[0],h[2])||1;return[h[0]/L,0,h[2]/L]};
const shift=d=>{S15.interest=S15.interest.map((x,k)=>x+d[k])};
// turn the line of sight about the eye (Drive look keys, Walk mouse look): the interest moves, the eye stays
function lookTurn(dyaw,dpitch){const e=eye15();yaw+=dyaw;pitch=Math.max(-1.55,Math.min(1.55,pitch+dpitch));const f=camFrame15();S15.interest=[e[0]-f.e[0]*dist,e[1]-f.e[1]*dist,e[2]-f.e[2]*dist]}
const mult=()=>btn===1?P.walkfactorslow:btn===2?P.walkfactorfast:1;
function step(dt){if(btn<0||!keys.size)return 0;const m=mult();
 if(mode==='walk'){const f=fw(),r=camFrame15().right,d=[0,0,0],add=(v,s)=>{for(let k=0;k<3;k++)d[k]+=v[k]*s};
  if(keys.has('W'))add(f,P.walkforward*m*dt);if(keys.has('S'))add(f,-P.walkforward*m*dt);if(keys.has('D'))add(r,P.walksideways*m*dt);if(keys.has('A'))add(r,-P.walksideways*m*dt);
  if(keys.has('E'))d[1]+=P.walksideways*m*dt;if(keys.has('Q'))d[1]-=P.walksideways*m*dt;shift(d)}
 else if(mode==='drive'){const t=P.driveturn*R*dt,u=P.driveupdown*dt;
  if(keys.has('W'))lookTurn(0,-t);if(keys.has('S'))lookTurn(0,t);if(keys.has('A'))lookTurn(t,0);if(keys.has('D'))lookTurn(-t,0);
  if(keys.has('E'))shift([0,u,0]);if(keys.has('Q'))shift([0,-u,0])}
 draw();return 1}
function loop(t){raf=0;if(!mode||btn<0||!keys.size)return;const dt=Math.min(.1,(t-last)/1000);last=t;step(dt);raf=requestAnimationFrame(loop)}
function kick(){if(!raf&&mode&&btn>=0&&keys.size){last=performance.now();raf=requestAnimationFrame(loop)}}
// Softimage's key map swallows the S key-up (navigation); while walking, the walk keys' key-up must still reach the tool
{const _sip=Event.prototype.stopImmediatePropagation;Event.prototype.stopImmediatePropagation=function(){if(mode&&this.type==='keyup'&&/^Key[WASDQE]$/.test(this.code||'')){keys.delete(this.code[3]);return}return _sip.call(this)}}
window.addEventListener('keyup',e=>{if(mode&&/^Key[WASDQE]$/.test(e.code||''))keys.delete(e.code[3])},true);
window.addEventListener('blur',()=>{keys.clear();btn=-1});
window.addEventListener('mousedown',e=>{if(!mode)return;const v=V.find(q=>q.c===e.target);if(!v)return;e.preventDefault();e.stopImmediatePropagation();
 V.forEach(q=>q.d.classList.remove('act'));v.d.classList.add('act');if(v.n!=='Camera'){say((mode==='walk'?'Walk':'Drive')+' Tool works in the Camera view');return}btn=e.button;look={x:e.clientX,y:e.clientY};kick()},true);
window.addEventListener('mousemove',e=>{if(!mode||btn<0||!look)return;e.stopImmediatePropagation();const dx=e.clientX-look.x,dy=e.clientY-look.y;look.x=e.clientX;look.y=e.clientY;
 if(mode==='walk'&&(dx||dy)){lookTurn(-dx*.25*R*P.walklook,dy*.25*R*P.walklook);draw()}},true);
window.addEventListener('mouseup',e=>{if(!mode||btn<0)return;e.stopImmediatePropagation();btn=-1;look=null;keys.clear()},true);
function start(m){mode=m;btn=-1;keys.clear();say(m==='walk'?'Walk Tool: hold the left (normal), middle (slow) or right (fast) button in the Camera view and press W/S forward/back, A/D sideways, E/Q up/down; drag to look around. Esc or another tool ends it'
 :'Drive Tool: hold a mouse button in the Camera view and press W/S to look up/down, A/D to look left/right, E/Q to move up/down. Esc or another tool ends it')}
function stop(){if(!mode)return false;mode=null;btn=-1;keys.clear();say('Camera tool ended')}
{const _st=setTool;setTool=function(){stop();return _st.apply(this,arguments)}}
return{start,stop,get mode(){return mode},get btn(){return btn},keys,P,step,kick}})();
const WK40_kick=()=>WK40.kick();
toolList40('Walk Tool',()=>WK40.mode==='walk');toolList40('Drive Tool',()=>WK40.mode==='drive');
unv40('Walk E/Q rate','up/down use the Sideways rate (5 units/s); the preferences list no separate up/down rate for walking');
unv40('Walk mouse look','dragging while walking turns the view 0.25 degree a pixel times Look Speed');
unv40('Drive tool mouse','only the keys and holding a button are built: the guide icon (left: turn/forward, middle: slide, right: pivot) is not');
// camera icon menu entries
{const _c40=cmd;cmd=function(P,label){if(P==='View Camera'&&label==='Walk Tool')return()=>WK40.start('walk');if(P==='View Camera'&&label==='Drive Tool')return()=>WK40.start('drive');return _c40.apply(this,arguments)}}

// ================================================================ animation editor (0, Ctrl+Num0..9): the function curves of the selection
const AE40=(()=>{
const CH=['posx','posy','posz','rotx','roty','rotz','sclx','scly','sclz'],COL={x:'#e55',y:'#5c5',z:'#58f'};let only=null,hot=null,dragK=null,b=null,cv=null;
const val=(o,c,f)=>{const T=Object.keys(o.keys||{}).map(Number).sort((a,b)=>a-b),g=c.slice(0,3),k='xyz'.indexOf(c[3]);return fcEval(T,T.map(t=>o.keys[t][g][k]),f,o.interp,o.extrap)};
const animated=o=>{const T=Object.keys(o.keys||{});if(!T.length)return[];return CH.filter(c=>{const g=c.slice(0,3),k='xyz'.indexOf(c[3]);const v=T.map(t=>o.keys[t][g][k]);return T.length>1?v.some(x=>Math.abs(x-v[0])>1e-9):true})};
function curves(){const out=[];sels.forEach(o=>{const L=only?only:animated(o);L.forEach(c=>out.push({o,c}))});return out}
function build(){if(b)return;b=el('div','p40');b.id='ae40';b.style.cssText+='left:16%;top:46%;width:62%;height:44%;';const h=el('h4');const t=el('span');t.id='ae40t';const x=el('button','','×');x.onclick=()=>{b.style.display='none'};h.append(t,x);
 cv=el('canvas');cv.style.cssText='flex:1;width:100%;min-height:0;background:#1d1d1d;cursor:crosshair';const ft=el('div');ft.id='ae40f';ft.style.cssText='padding:2px 8px;font-size:11px;opacity:.8';b.append(h,cv,ft);document.body.append(b);
 b.addEventListener('keydown',e=>e.stopPropagation());if(typeof FLOATS!=='undefined'&&!FLOATS.includes('#ae40'))FLOATS.push('#ae40');
 cv.addEventListener('mousedown',e=>{e.stopPropagation();const k=pick(e.offsetX,e.offsetY);hot=k;if(k){dragK={...k,y0:e.offsetY,snapped:0}}render()});
 cv.addEventListener('mousemove',e=>{if(!dragK)return;const M=map();const nv=M.iy(e.offsetY);const g=dragK.c.slice(0,3),i='xyz'.indexOf(dragK.c[3]),kf=dragK.o.keys[dragK.f];if(!kf)return;
  if(!dragK.snapped){snap();dragK.snapped=1}kf[g][i]=+nv.toFixed(4);applyAnim();changed();render()});
 window.addEventListener('mouseup',()=>{dragK=null})}
let M0=null;
function map(){const w=cv.clientWidth||600,h=cv.clientHeight||200,[f0,f1]=range(),C=curves();let lo=1e9,hi=-1e9;
 C.forEach(({o,c})=>{for(let f=f0;f<=f1;f+=Math.max(1,(f1-f0)/200)){const v=val(o,c,f);lo=Math.min(lo,v);hi=Math.max(hi,v)}Object.keys(o.keys||{}).forEach(t=>{const v=o.keys[t][c.slice(0,3)]['xyz'.indexOf(c[3])];lo=Math.min(lo,v);hi=Math.max(hi,v)})});
 if(lo>hi){lo=-1;hi=1}if(hi-lo<1e-6){lo-=1;hi+=1}const pad=(hi-lo)*.1;lo-=pad;hi+=pad;
 const X=f=>30+(f-f0)/Math.max(1,f1-f0)*(w-40),Y=v=>h-14-(v-lo)/(hi-lo)*(h-24);return M0={w,h,f0,f1,lo,hi,X,Y,iy:y=>lo+(h-14-y)/(h-24)*(hi-lo)}}
function pick(x,y){const M=map();let best=null,bd=8;curves().forEach(({o,c})=>Object.keys(o.keys||{}).forEach(t=>{const f=+t,v=o.keys[t][c.slice(0,3)]['xyz'.indexOf(c[3])],d=Math.hypot(M.X(f)-x,M.Y(v)-y);if(d<bd){bd=d;best={o,c,f}}}));return best}
function render(){if(!b||b.style.display==='none')return;const C=curves();$('#ae40t').textContent='Animation Editor: '+(sels.length?sels.map(o=>o.name).join(', '):'nothing selected')+(only?' : '+only.map(c=>'kine.local.'+c).join(', '):'');
 cv.width=cv.clientWidth||600;cv.height=cv.clientHeight||200;const g=cv.getContext('2d'),M=map();g.clearRect(0,0,cv.width,cv.height);g.font='10px sans-serif';
 g.strokeStyle='#333';g.fillStyle='#888';const st=Math.max(1,Math.round((M.f1-M.f0)/10));for(let f=M.f0;f<=M.f1;f+=st){g.beginPath();g.moveTo(M.X(f),0);g.lineTo(M.X(f),M.h-14);g.stroke();g.fillText(f,M.X(f)-4,M.h-2)}
 g.strokeStyle='#555';g.beginPath();g.moveTo(0,M.Y(0));g.lineTo(M.w,M.Y(0));g.stroke();g.fillText((+M.hi.toFixed(2))+'',2,10);g.fillText((+M.lo.toFixed(2))+'',2,M.h-16);
 g.strokeStyle='#fc3';g.beginPath();g.moveTo(M.X(frame),0);g.lineTo(M.X(frame),M.h-14);g.stroke();
 C.forEach(({o,c})=>{g.strokeStyle=COL[c[3]];g.globalAlpha=c.startsWith('pos')?1:c.startsWith('rot')?.8:.6;g.beginPath();for(let px=0;px<=M.w-40;px+=2){const f=M.f0+px/(M.w-40)*(M.f1-M.f0),y=M.Y(val(o,c,f));px?g.lineTo(M.X(f),y):g.moveTo(M.X(f),y)}g.stroke();g.globalAlpha=1;
  Object.keys(o.keys||{}).forEach(t=>{const f=+t,v=o.keys[t][c.slice(0,3)]['xyz'.indexOf(c[3])],on=hot&&hot.o===o&&hot.c===c&&hot.f===f;g.fillStyle=on?'#fff':COL[c[3]];g.fillRect(M.X(f)-3,M.Y(v)-3,6,6)})});
 $('#ae40f').textContent=C.length?C.map(({o,c})=>o.name+'.'+c).join('  ')+(hot?'   |  key '+hot.o.name+'.'+hot.c+' at frame '+hot.f+' = '+(+val(hot.o,hot.c,hot.f).toFixed(4))+' (drag up/down to change it)':''):'No animated parameters on the selection'}
function open(ch){build();only=ch;hot=null;b.style.display='flex';render();const C=curves();say('Animation Editor'+(ch?' on '+ch.join(', '):'')+': '+(C.length?C.length+' function curve(s) of '+sels.map(o=>o.name).join(', '):'no animated parameters on the selection'))}
{const _d=draw;draw=function(){const r=_d.apply(this,arguments);if(b&&b.style.display!=='none')render();return r}}
return{open,curves,val,get only(){return only},get shown(){return !!b&&b.style.display!=='none'},render}})();

// ================================================================ script editor (Alt+4): runs lines through the command line's interpreter
const SE40=(()=>{let b=null,ta=null,log=null;
function build(){if(b)return;b=el('div','p40');b.id='se40';b.style.cssText+='left:20%;top:20%;width:46%;height:46%;';const h=el('h4');h.append(el('span','','Script Editor'));const x=el('button','','×');x.onclick=()=>{b.style.display='none'};h.append(x);
 log=el('div');log.id='se40log';log.style.cssText='flex:1;overflow:auto;font:11px monospace;padding:4px 8px;white-space:pre-wrap;border-bottom:1px solid #444';
 ta=el('textarea');ta.id='se40ta';ta.style.cssText='height:34%;font:12px monospace;background:#1d1d1d;color:#ddd;border:0;padding:4px';ta.value='// one command a line, e.g.\nCreatePrim "Cone", "MeshSurface"\nTranslate "cone", 0, 2, 0';
 const r=el('div');r.style.cssText='padding:3px 6px;display:flex;gap:6px';const go=el('button','','Run');go.onclick=()=>runAll();const cl=el('button','','Clear Log');cl.onclick=()=>{log.textContent=''};r.append(go,cl);
 b.append(h,log,ta,r);document.body.append(b);b.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Tab'&&e.ctrlKey){e.preventDefault();FW40.cycle(e.shiftKey?-1:1);return}if(e.key==='F5'||(e.key==='Enter'&&e.ctrlKey)){e.preventDefault();runAll()}});if(typeof FLOATS!=='undefined'&&!FLOATS.includes('#se40'))FLOATS.push('#se40')}
function runAll(){const L=ta.value.split('\n').map(s=>s.trim()).filter(s=>s&&!s.startsWith('//')&&!s.startsWith("'"));L.forEach(l=>{log.textContent+=l+'\n';try{run(l)}catch(e){log.textContent+='// ERROR : '+e.message+'\n'}const s=$('#say').textContent;if(s)log.textContent+='// INFO : '+s+'\n'});log.scrollTop=1e9}
function open(){build();b.style.display='flex';ta.focus();say('Script Editor: type commands and press Run (or F5 / Ctrl+Enter)')}
return{open,runAll,get shown(){return !!b&&b.style.display!=='none'},get ta(){build();return ta}}})();

// ================================================================ transform groups (Shift+/, Ctrl+Shift+/)
function xfoGroup40(){if(!need(0))return;const L=sels.filter(o=>o.kind!=='group');if(!L.length)return say('Create Transform Group: select objects');
 const P=ptsOf40(L),lo=[0,1,2].map(k=>Math.min(...P.map(p=>p[k]))),hi=[0,1,2].map(k=>Math.max(...P.map(p=>p[k]))),c=lo.map((x,k)=>(x+hi[k])/2);
 const ps=[...new Set(L.map(o=>o.parent||null))],par=ps.length===1&&ps[0]?objs.find(x=>x.name===ps[0]):null;snap();
 const n={kind:'null',name:uniq('transfogroup'),v:[],f:[],pos:[0,0,0],rot:[0,0,0],scl:[1,1,1],stack:[],xfo40:1};objs.push(n);if(par)parent20(n,par);
 const G=gx20(n);G.pos=c;setG20(n,G);L.forEach(o=>parent20(o,n));setSel([n]);changed();say('Created Transform Group '+n.name+' at '+c.map(x=>+x.toFixed(3)).join(', ')+' with '+L.map(o=>o.name).join(', '))}
function ptsOf40(L){const out=[];L.forEach(o=>{const W=world(o),e=ev(o);if(e&&e.length)e.forEach(p=>out.push(W(p)));else out.push(W([0,0,0]))});return out}
function unXfoGroup40(){const L=sels.filter(o=>o.xfo40||(o.kind==='null'&&/^transfogroup/.test(o.name)));if(!L.length)return say('Remove Transform Group: select a transform group');snap();
 L.forEach(g=>{const up=g.parent?objs.find(x=>x.name===g.parent):null;kids(g).filter(k=>k!==g).forEach(k=>parent20(k,up||null));objs=objs.filter(o=>o!==g)});setSel([]);changed();say('Removed transform group(s) '+L.map(o=>o.name).join(', ')+' (children kept their global positions)')}
unv40('Create Transform Group','the null is placed at the centre of the selection\'s global bounding box; when the selected objects share one parent it goes under that parent, otherwise under the scene root (AfterImage has no models to place it in)');

// ================================================================ XSI commands
function lastOp40(){if(!need(0))return;ppg();const b=$('#ppg');if(!b||b.style.display==='none')return say(sel.name+' has no operator to inspect');const hs=[...b.querySelectorAll('h4')];const h=hs[hs.length-1];
 hs.forEach(x=>x.classList.remove('last40'));if(h){h.classList.add('last40');h.style.outline='1px solid var(--accent)';if(h.scrollIntoView)h.scrollIntoView({block:'nearest'})}
 const op=sel.stack&&sel.stack.length?sel.stack[sel.stack.length-1].k:sel.gen17?sel.gen17.type+' (primitive)':'?';say('Last Operator in Stack: '+sel.name+' : '+op)}

// ================================================================ key bindings
// ---- Scene Explorer (pointer over the explorer)
K40('Scene Explorer','Up Arrow',()=>EX40.move(-1,0));K40('Scene Explorer','Down Arrow',()=>EX40.move(1,0));
K40('Scene Explorer','SHIFT Up Arrow',()=>EX40.move(-1,1));K40('Scene Explorer','SHIFT Down Arrow',()=>EX40.move(1,1));
K40('Scene Explorer','Page Up',()=>EX40.page(-1,0));K40('Scene Explorer','Page Down',()=>EX40.page(1,0));
K40('Scene Explorer','SHIFT Page Up',()=>EX40.page(-1,1));K40('Scene Explorer','SHIFT Page Down',()=>EX40.page(1,1));
K40('Scene Explorer','Left Arrow',()=>EX40.lr(-1));K40('Scene Explorer','Right Arrow',()=>EX40.lr(1));
K40('Scene Explorer','Expand One Level Below Selected Node(s)',()=>EX40.expand(0,1));K40('Scene Explorer','Expand All Branches Below Selected Node(s)',()=>EX40.expand(1,1));
K40('Scene Explorer','Collapse One Level Below Selected Node(s)',()=>EX40.expand(0,0));K40('Scene Explorer','Collapse All Branches Below Selected Node(s)',()=>EX40.expand(1,0));
K40('Scene Explorer','Find Next Selected Node',()=>EX40.findNext());K40('Scene Explorer','Rename',()=>EX40.rename());
K40('Scene Explorer','Selection Tool',()=>EX40.setTool('select'));K40('Scene Explorer','Reorder Tool',()=>EX40.setTool('reorder'));K40('Scene Explorer','Escape',()=>EX40.esc());
K40('Scene Explorer','Layer',()=>EX40.scope('Layers'));K40('Scene Explorer','Current Layer',()=>EX40.scope('Current Layer'));
K40('Scene Explorer','Passes',()=>EX40.scope('Passes'));K40('Scene Explorer','Current Pass',()=>EX40.scope('Current Pass'));K40('Scene Explorer','Sources/Clips',()=>EX40.scope('Sources/Clips'));
K40('Scene Explorer','Virtual Slider Tool',e=>VS40.start(e));
// ---- virtual slider
K40('XSI','Virtual Slider Tool',e=>VS40.start(e));
[['Increase the value of the parameters by one',1],['Decrease the value of the parameters by one',-1],['Increase the value of the parameters by 0.1',.1],['Decrease the value of the parameters by 0.1',-.1],
 ['Increase the value of the parameters by ten',10],['Decrease the value of the parameters by ten',-10]].forEach(([n,d])=>K40('Virtual Slider Interactive Tool',n,()=>VS40.bump(d,1)));
// ---- Walk and Drive tools
[['Move forward','W'],['Move backwards','S'],['Move left','A'],['Move right','D'],['Move up','E'],['Move down','Q']].forEach(([n,k])=>K40('Walk Tool',n,WK40_key(k)));
[['Look up','W'],['Look down','S'],['Move/Look left','A'],['Move/Look right','D'],['Move up','E'],['Move down','Q']].forEach(([n,k])=>K40('Drive Tool',n,WK40_key(k)));
function WK40_key(k){return e=>{if(!WK40.mode)return false;if(WK40.btn<0)return say((WK40.mode==='walk'?'Walk':'Drive')+' Tool: hold a mouse button in the Camera view while you press '+k);if(!WK40.keys.has(k)){WK40.keys.add(k);WK40.step(1/30);WK40_kick()}}}
// ---- views
K40('View Shortcuts','Animation Editor',()=>AE40.open(null));K40('View Shortcuts','Script Editor',()=>SE40.open());
K40('XSI','Open Animation Editor on Kinematics',()=>AE40.open(['posx','posy','posz','rotx','roty','rotz','sclx','scly','sclz']));
['PosX','PosY','PosZ','RotX','RotY','RotZ','SclX','SclY','SclZ'].forEach(c=>K40('XSI','Open Animation Editor on '+c,()=>AE40.open([c.toLowerCase()])));
// ---- XSI commands
K40('XSI','New Scene',()=>act('File','New Scene'));
K40('XSI','Last Operator in Stack',()=>lastOp40());
K40('XSI','Create Transform Group',()=>xfoGroup40());K40('XSI','Remove Transform Group',()=>unXfoGroup40());
// Esc also ends the virtual slider and the camera tools
{const x=KM28.X['XSI|Escape Pick Session'];K40('XSI','Escape Pick Session',e=>{if(VS40.on){VS40.stop();return}if(WK40.mode){WK40.stop();return}return x(e)})}
KEYS.push('Explorer (pointer over it): Up/Down select, Shift extends, Left/Right close/open or go to parent/child, PgUp/PgDn a page, Num+ / Num- / Num* / Num/ expand/collapse, F find next selected, F2 rename, I reorder tool, Space selection tool, L / Y / P / U / O scopes',
 'F4 virtual slider: middle-drag changes the marked parameters (Shift fine, Ctrl coarse), Up/Down by 1 (Shift 0.1, Ctrl 10), right-click ends it. Walk / Drive Tool from the camera menu: hold a mouse button and press W A S D Q E',
 '0 animation editor (Ctrl+Num0 kinematics, Ctrl+Num1..9 PosX..SclZ), Alt+4 script editor, Ctrl+N new scene, Ctrl+End last operator in stack, Shift+/ / Ctrl+Shift+/ create / remove transform group');

// ================================================================ texture supports (Shift+J toggles, Ctrl+Shift+J shows): the supports of the selected objects
function texSup40(how){const S=[...new Set(sels.flatMap(o=>E32.supportsOf(o)))];if(!S.length)return say((how<0?'Hide/Unhide':'Show')+' Texture Supports: the selection has no texture support');snap();
 S.forEach(s=>{s.hidden=how<0?!s.hidden:how===0});changed();say((how<0?'Toggled':how?'Showed':'Hid')+' texture support(s) '+S.map(s=>s.name+(s.hidden?' (hidden)':' (shown)')).join(', '))}
K40('XSI','Hide/Unhide Texture Supports',()=>texSup40(-1));K40('XSI','Show Texture Supports',()=>texSup40(1));

// ================================================================ Last Auxiliary Tool (,): the last tool used other than selection, navigation and the transform tools
const LT40=(()=>{let last=null;const st=()=>({T2:T2?T2.mode:null,tool,ses:O31.SES?O31.SES.name:null,walk:WK40.mode,vs:VS40.on});
 const _a=act;act=function(P,l){const b=st(),r=_a.apply(this,arguments),a=st();
  if((a.T2&&a.T2!==b.T2)||(a.tool!==b.tool&&['tweak','region'].includes(a.tool))||(a.ses&&a.ses!==b.ses)||(a.walk&&a.walk!==b.walk))last={P,l};return r};
 const _st=setTool;setTool=function(t){const r=_st.apply(this,arguments);if(t==='tweak'&&!LT40.replaying)last={tool:'tweak'};return r};
 function again(){if(!last)return say('Last Auxiliary Tool: no tool used yet (selection, navigation and the transform tools do not count)');if(last.tool){setTool(last.tool);return say('Last Auxiliary Tool: Tweak Component Tool')}
  act(last.P,last.l);say('Last Auxiliary Tool: '+last.l+(T2?'':' ('+($('#say').textContent||'')+')'))}
 return{again,get last(){return last},replaying:false}})();
K40('XSI','Last Auxiliary Tool',()=>LT40.again());

// ================================================================ Next / Previous Floating Window (Ctrl+Tab, Ctrl+Shift+Tab): bring the next open floating window to the front
const FW40=(()=>{let front=null,Z=60;const open=()=>[...new Set([...FLOATS,'#opt15','#topo16','#ppg29'])].filter(q=>{const e=$(q);return e&&getComputedStyle(e).display!=='none'});
 function cycle(d){const L=open();if(!L.length)return false;let i=L.indexOf(front);i=i<0?(d>0?0:L.length-1):(i+d+L.length)%L.length;front=L[i];const e=$(front);e.style.zIndex=++Z;
  L.forEach(q=>$(q).classList.toggle('front40',q===front));if(document.activeElement&&document.activeElement.blur&&!e.contains(document.activeElement))document.activeElement.blur();say('Floating window '+(i+1)+' of '+L.length+': '+(e.querySelector('h4')?e.querySelector('h4').textContent.replace(/×$/,'').trim():front))}
 return{cycle,open,get front(){return front},reset(){front=null}}})();
K40('Global','Next Floating Window',()=>FW40.cycle(1));K40('Global','Previous Floating Window',()=>FW40.cycle(-1));
K40('','Window Switching',()=>FW40.cycle(1));
unv40('Window Switching','taken to be the same as Global > Next Floating Window, which has the same key (Ctrl+Tab) and answers first');

// ================================================================ schematic view (9): every object as a node, hierarchy links (solid) and constraint links (dashed);
// click a node to select its object (Shift adds), as in Softimage's schematic
const SCH40=(()=>{let b=null,cv=null,boxes=[];
function build(){if(b)return;b=el('div','p40');b.id='sch40';b.style.cssText+='left:24%;top:14%;width:52%;height:46%;';const h=el('h4');h.append(el('span','','Schematic'));const x=el('button','','×');x.onclick=()=>{b.style.display='none'};h.append(x);
 cv=el('canvas');cv.style.cssText='flex:1;width:100%;min-height:0;background:#232323';b.append(h,cv);document.body.append(b);b.addEventListener('keydown',e=>e.stopPropagation());if(typeof FLOATS!=='undefined'&&!FLOATS.includes('#sch40'))FLOATS.push('#sch40');
 cv.addEventListener('mousedown',e=>{e.stopPropagation();const n=boxes.find(q=>e.offsetX>=q.x&&e.offsetX<=q.x+q.w&&e.offsetY>=q.y&&e.offsetY<=q.y+q.h);if(!n){if(!e.shiftKey){setSel([]);changed()}return}
  setSel(e.shiftKey?[...sels.filter(o=>o!==n.o),n.o]:[n.o]);changed();say('Schematic: selected '+sels.map(o=>o.name).join(', '))})}
function layout(){const L=[],seen=new Set();let col=0;const go=(o,d)=>{if(seen.has(o))return;seen.add(o);const ks=kids(o).filter(k=>k!==o);const me={o,d,x:col};L.push(me);if(!ks.length){col++;return me}
  const sub=ks.map(k=>go(k,d+1)).filter(Boolean);me.x=(sub[0].x+sub[sub.length-1].x)/2;return me};
 objs.filter(o=>!o.parent||!objs.some(p=>p.name===o.parent)).forEach(o=>go(o,0));return L}
function render(){if(!b||b.style.display==='none')return;cv.width=cv.clientWidth||500;cv.height=cv.clientHeight||260;const g=cv.getContext('2d'),L=layout(),W=96,H=20,GX=110,GY=44;g.clearRect(0,0,cv.width,cv.height);g.font='11px sans-serif';
 boxes=L.map(n=>({o:n.o,x:10+n.x*GX,y:10+n.d*GY,w:W,h:H}));const at=o=>boxes.find(q=>q.o===o);
 g.strokeStyle='#aaa';boxes.forEach(q=>{const p=q.o.parent&&objs.find(x=>x.name===q.o.parent);const P=p&&at(p);if(P){g.beginPath();g.moveTo(P.x+W/2,P.y+H);g.lineTo(q.x+W/2,q.y);g.stroke()}});
 g.setLineDash([4,3]);g.strokeStyle='#6af';boxes.forEach(q=>(q.o.cns||[]).forEach(c=>(c.refs||[]).forEach(n=>{const t=objs.find(x=>x.name===n);const T=t&&at(t);if(T){g.beginPath();g.moveTo(T.x+W,T.y+H/2);g.lineTo(q.x,q.y+H/2);g.stroke()}})));g.setLineDash([]);
 boxes.forEach(q=>{const s=sels.includes(q.o);g.fillStyle=q.o.hidden?'#3a3a3a':s?'#e8e8e8':'#6b6b6b';g.fillRect(q.x,q.y,q.w,q.h);g.strokeStyle=s?'#fff':'#999';g.strokeRect(q.x,q.y,q.w,q.h);g.fillStyle=s?'#000':'#eee';g.fillText(q.o.name.slice(0,15),q.x+4,q.y+14)})}
function open(){build();b.style.display='flex';render();say('Schematic: '+objs.length+' node(s); click a node to select it')}
{const _d=draw;draw=function(){const r=_d.apply(this,arguments);render();return r}}
return{open,render,get boxes(){return boxes},get shown(){return !!b&&b.style.display!=='none'}}})();
K40('View Shortcuts','Schematic',()=>SCH40.open());
unv40('Schematic','nodes are laid out as a tree (children under their parent) and drawn as plain boxes; Softimage\'s node shapes, colours and its other link kinds are not reproduced');
