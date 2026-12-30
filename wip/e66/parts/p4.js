
// ================================================================ reference planes: - (Set Transient Reference Plane), Ctrl+- (Create Reference Plane)
// A reference plane is a frame taken from the selection (an object's global pose, or the average frame of selected components). Creating one makes it
// the active reference: the transform tools in Ref and Plane modes then work in its axes (Plane moves in its XZ plane, its Y is the normal).
// The transient plane is replaced by each new one; permanent planes are named ReferencePlane, ReferencePlane1, ... (refplanes_CreatingReferencePlanes).
unv66('reference planes','the frame of several components is engine20\'s component frame (measured there for transforms, not for planes); planes are not drawn, and the menu entries that pick or edit them are not connected');
const RP66=(()=>{const S=()=>SC.rp66||(SC.rp66={planes:[],transient:null,active:null});
function frame_(){const o=sel;if(!o)return null;if(comp==='object'||!cs.size){const G=gx20(o);return{M:G.M,pos:G.pos,from:o.name}}const P=ev(o).map(world(o)),ids=[...cs],pts=[...cverts()];return{M:cframe20(o,P,{point:'pnt',edge:'edge',polygon:'poly'}[comp],ids),pos:[0,1,2].map(k=>pts.reduce((s,i)=>s+P[i][k],0)/pts.length),from:o.name+' '+comp+'s'}}
function make(perm){const F=frame_();if(!F)return say((perm?'Create':'Set Transient')+' Reference Plane: select an object or components');const s=S();if(perm){F.name=E66.free('ReferencePlane',n=>s.planes.some(p=>p.name===n));s.planes.push(F)}else{F.name='Transient';s.transient=F}s.active=F.name;say('Reference plane '+F.name+' from '+F.from+' (active for the Ref and Plane modes)')}
const cur=()=>{const s=S();return s.active==='Transient'?s.transient:s.planes.find(p=>p.name===s.active)||null};
{const _ax=axes20;axes20=function(ref){const p=ref==='Plane'||ref==='Ref'?cur():null;return p?p.M.map(r=>r.slice()):_ax.apply(this,arguments)}}
return{make,cur,state:()=>({planes:S().planes.map(p=>p.name),active:S().active}),reset(){SC.rp66=null}}})();

// ================================================================ Inspect All Node Properties (Alt+Enter); Next / Previous Inspected Node (PageDown / PageUp)
// One property editor with every property of the selected object: local transform, visibility, its properties, material, operators and expressions,
// edited in place. PageUp goes back to the previously inspected node, PageDown forward; with no property editor open they open the most recent one.
unv66('inspected nodes','Inspect Object (Enter), Inspect Local Transform, settings pages and Alt+Enter go into one history of up to 30 nodes; going back reopens the same kind of editor on that node');
const IA66=(()=>{let b=null,body=null,who=null,only=null;
function build(){if(b)return;b=win66('ia66','Property Editor','right:14px;top:70px;width:380px;max-height:80vh;');body=el('div');body.style.cssText='flex:1;overflow:auto;padding:2px 6px 8px;font-size:11px';b.append(body)}
function render(){if(!mshown66(b))return;const o=byName(who);body.innerHTML='';b.querySelector('h4 span').textContent=who+' : '+(only||'all properties');if(!o){body.append(el('div','','(the inspected object is gone)'));return}
 const sec=t=>{const h=el('div','',t);h.style.cssText='background:var(--header);color:var(--onh);padding:2px 6px;margin-top:4px';body.append(h)};
 const field=(key,lab,v,set,rec)=>{const r=el('div'),l=el('label','',lab),n=typeof v==='number',i=el('input');r.style.cssText='display:flex;gap:6px;align-items:center;padding:1px 0';l.style.width='140px';if(rec){l.style.fontStyle='italic';l.title='recorded only (kept and read back, changes nothing here)'}if(typeof v==='boolean'){i.type='checkbox';i.checked=v}else{i.type=n?'number':'text';if(n)i.step='any';i.value=n?f466(v):v==null?'':v;i.style.width='150px'}
  i.dataset.ia66=key;if(!set)i.disabled=true;else i.onchange=()=>{const x=i.type==='checkbox'?i.checked:n?parseFloat(i.value):i.value;if(n&&!isFinite(x))return render();snap();set(x);i.blur();changed();render()};r.append(l,i);body.append(r)};
 if(!only){sec('Kinematics : Local Transform');CH.forEach(c=>field('kine.local.'+c,c,chGet(o,c),x=>chSet(o,c,x)));sec('Visibility');field('visibility.viewvis','View Visibility',!o.hidden,x=>{o.hidden=!x})}
 (o.pp51||[]).forEach(p=>{if(only&&p.name!==only)return;sec(p.name+' ('+p.type+')');Object.entries(p.params).forEach(([k,v])=>{if(k!=='Name')field(p.name+'.'+k,k,v,x=>{p.params[k]=x},k!=='gapproxmosl')})});
 if(only)return;const m=E41.matOf(o);sec('Material : '+m.name);field('material.shader','Shader',m.shader);const L=el('span','lnk66','Render Tree...');L.onclick=()=>RT66.open();body.append(L);
 (o.stack||[]).forEach((op,i)=>{sec('Operator : '+op.k);Object.entries(op.p||{}).forEach(([k,v])=>{if(typeof v==='number'||typeof v==='boolean')field('op'+i+'.'+k,k,v,x=>{op.p[k]=x;dirty(o)})})});
 if(o.expr){sec('Expressions');Object.entries(o.expr).forEach(([c,x])=>field('expr.'+c,c,x,y=>{if(y.trim())o.expr[c]=y;else delete o.expr[c];applyAnim()}))}}
function open(o,part){if(!o)return say('Inspect: select an object first');build();who=o.name;only=part||null;open66(b);b.querySelector('div').scrollTop=0;render();H66.push(who,only?'part:'+only:'all');say('Property editor: '+who+' : '+(only||'all properties'))}
live66(()=>b,render);
return{open,get shown(){return mshown66(b)},get obj(){return who},get only(){return only},close(){if(b)b.style.display='none'}}})();
const H66=(()=>{let L=[],i=-1,nav=0;const vis=q=>$(q)&&getComputedStyle($(q)).display!=='none',ppgTab=()=>vis('#alt')&&$('#alt').dataset.t==='PPG';
function push(o,key){if(nav)return;const e=L[i];if(e&&e.o===o&&e.key===key)return;L=L.slice(Math.max(0,i-28),i+1);L.push({o,key});i=L.length-1}
function go(){const e=L[i],o=byName(e.o);if(!o)return say('Inspected node '+e.o+' is gone');nav=1;try{IA66.close();if($('#ppg29'))$('#ppg29').style.display='none';if(e.key==='all')IA66.open(o);else if(e.key.startsWith('part:'))IA66.open(o,e.key.slice(5));else if(e.key==='ppg'){setSel([o]);changed();KM28.X['XSI|Inspect Object']()}else if(e.key==='kine.local')O31.inspectLocal(o);else open29(e.key,o)}finally{nav=0}say('Inspected node '+(i+1)+' of '+L.length+': '+e.o)}
function step(d){if(!L.length)return say('No node has been inspected yet');if(vis('#ppg29')||IA66.shown||ppgTab()){if(i+d<0||i+d>=L.length)return say('No '+(d<0?'earlier':'later')+' inspected node');i+=d}go()}
return{push,step,get list(){return L.map(e=>e.o+':'+e.key)},get i(){return i},reset(){L=[];i=-1}}})();
{const _o=open29;open29=function(key,o){const r=_o.apply(this,arguments);if(o)H66.push(o.name,key);return r}}
{const x=KM28.X['XSI|Inspect Object'];K66('XSI','Inspect Object',e=>{const r=x(e);if(r!==false&&sel)H66.push(sel.name,'ppg');return r})}

// ================================================================ Manipulate Tool (B) and Show Next / Previous Manipulator (Tab / Shift+Tab)
// The bounding-box manipulator: a box round the selection with two kinds of handles that Tab switches between. With a transform tool active, Tab /
// Shift+Tab cycle Translate, Rotate, Scale (transforms_TransformationBasics). B is hold-to-use like the other tools.
unv66('Manipulate Tool','mode 1 moves the selection in the view plane wherever the drag starts in the view; mode 2 scales it uniformly about its bounding-box centre by 1% per pixel of horizontal drag (the guide\'s separate sides, edges and corners, and its rotation, are not built)');
const MP66=(()=>{let on=false,mode='t',code=null,H=null,POLL=null;
function start(e){if(tool==='tool2'&&T2)endT2();setTool('select');on=true;mode='t';code=e&&e.code||null;H=null;if(!POLL)POLL=setInterval(()=>{const h=KM28.held;if(on&&code&&h&&h.code===code)H=h;else if(on&&H){const u=H.used;H=null;if(u)end()}if(!on){clearInterval(POLL);POLL=null}},8);draw();say('Manipulate Tool: drag in a view to move the selection (Tab: scale handles); Esc ends')}
function end(){if(on){on=false;draw();say('Manipulate Tool ended')}}
function toggle(){mode=mode==='t'?'s':'t';draw();say('Manipulate Tool: '+(mode==='t'?'translate':'scale')+' handles')}
const bbox=()=>{const P=sels.flatMap(o=>{const W=world(o);return(o.v||[]).length?ev(o).map(W):[W([0,0,0])]});return[0,1,2].map(k=>P.reduce((m,p)=>[Math.min(m[0],p[k]),Math.max(m[1],p[k])],[Infinity,-Infinity]))};
window.addEventListener('mousedown',e=>{const v=on&&!navKey&&!e.altKey&&e.button===0&&V.find(q=>q.c===e.target);if(!v||!sels.length)return;e.preventDefault();e.stopImmediatePropagation();V.forEach(q=>q.d.classList.toggle('act',q===v));
 // a selected child of a selected parent follows its parent
 const top=sels.filter(o=>{for(let p=o.parent&&byName(o.parent),n=0;p&&n<20;p=p.parent&&byName(p.parent),n++)if(sels.includes(p))return false;return true}),B=bbox(),c=B.map(([a,z])=>(a+z)/2),S=top.map(o=>({o,G:gx20(o),scl:o.scl.slice()})),x0=e.clientX,y0=e.clientY,pr=proj(v,v.c.clientWidth,v.c.clientHeight);let moved=0;
 drag66(ev_=>{const dx=ev_.clientX-x0,dy=ev_.clientY-y0;if(!moved){if(!dx&&!dy)return;snap();moved=1}const f=Math.max(.05,1+dx*.01);S.forEach(({o,G,scl})=>{if(mode==='t')setG20(o,{pos:G.pos.map((x,k)=>x+(pr.right[k]*dx-pr.up[k]*dy)*pr.k)});else{o.scl=scl.map(x=>x*f);setG20(o,{pos:G.pos.map((x,k)=>c[k]+(x-c[k])*f)})}});changed()},
  ()=>{if(moved)say('Manipulate Tool: '+(mode==='t'?'moved ':'scaled ')+top.map(o=>o.name).join(', '))})},true);
{const _st=setTool;setTool=function(){on=false;return _st.apply(this,arguments)}}
{const _d=draw;draw=function(){const r=_d.apply(this,arguments);if(on&&sels.length){const B=bbox();V.forEach(v=>{const w=v.c.clientWidth,h=v.c.clientHeight;if(!w||!h)return;const g=v.c.getContext('2d'),{P}=proj(v,w,h),C=[...Array(8).keys()].map(i=>P([B[0][i&1],B[1][i>>1&1],B[2][i>>2&1]]));g.save();g.strokeStyle=g.fillStyle=mode==='t'?'#e8a23a':'#6ad1e8';g.lineWidth=1.5;g.beginPath();
  for(let i=0;i<8;i++)for(let k=0;k<3;k++){const j=i|1<<k;if(j!==i&&C[i]&&C[j]){g.moveTo(C[i][0],C[i][1]);g.lineTo(C[j][0],C[j][1])}}g.stroke();C.forEach(q=>{if(q)g.fillRect(q[0]-3,q[1]-3,6,6)});g.restore()})}return r}}
return{start,end,toggle,get on(){return on},get mode(){return mode}}})();
function cycleManip66(d){if(MP66.on)return MP66.toggle();const L=['t','r','s'],i=L.indexOf(tool);if(i<0)return say('Show '+(d>0?'Next':'Previous')+' Manipulator: activate Translate, Rotate or Scale (or the Manipulate tool) first');setTool(L[(i+d+3)%3]);say({t:'Translate',r:'Rotate',s:'Scale'}[tool]+' manipulator')}

// ================================================================ Open Attachments (F3)
// The first selected object's synoptic view, else its Annotation property, else a transient explorer of the selection; F3 again closes the attachment.
unv66('Open Attachments','a Synoptic property opens on its settings (display name and file path); the synoptic HTML page itself is not shown');
function openAttachments66(){const o=sels[0],P=o&&o.pp51||[],a=P.find(q=>q.key==='synoptic')||P.find(q=>q.key==='annotation');if(a){if(IA66.shown&&IA66.obj===o.name&&IA66.only===a.name){IA66.close();return say('Closed '+o.name+' : '+a.name)}return IA66.open(o,a.name)}explorer('Selection');say('Open Attachments: '+(o?o.name+' has no synoptic or annotation property':'nothing is selected')+' (explorer of the selection)')}

// ================================================================ Show 3D Context Menu (the Menu key): the views' context menu for the selection
unv66('3D context menu','the selection\'s name heads the menu (click: inspect); the entries are a best guess of the view\'s context menu for objects; it opens at the pointer when that is over a view, else in the middle of the active view');
const CM66={any:{'Select All':()=>KM28.X['XSI|Select All Objects'](),'Frame All':()=>KM28.X['XSI|Frame All'](),Paste:()=>act('Edit','Paste')},
 sel:{'Inspect All Properties':()=>IA66.open(sel),'Rename...':()=>ask('Rename',[['Name',sel.name]],([n])=>{if(n.trim())E66.rename(sel,n)}),Duplicate:()=>dup(),Delete:()=>del(),'Hide/Unhide':()=>KM28.X['XSI|Hide/Unhide Selection'](),'Frame Selection':()=>KM28.X['XSI|Frame Selection'](),'Render Tree...':()=>RT66.open(),'Open Attachments':openAttachments66}};
{const _c=cmd;cmd=function(P,label){if(P!=='3D Context Menu')return _c.apply(this,arguments);const f=sels.length?CM66.sel[label]||CM66.sel['Inspect All Properties']:CM66.any[label];return f&&(()=>{closeAll();f()})}}
function ctxMenu66(){let v=V.find(q=>document.elementFromPoint(E66.mx,E66.my)===q.c),x=E66.mx,y=E66.my;if(!v){v=V.find(q=>q.d.classList.contains('act'))||V[1];const r=v.c.getBoundingClientRect();x=r.left+r.width/2;y=r.top+r.height/2}closeAll();popup((sels.length?[sels.map(o=>o.name).join(', '),0,...Object.keys(CM66.sel)]:Object.keys(CM66.any)).map(t=>t&&[t,1]),x,y,0,'3D Context Menu')}

// ================================================================ Toggle PropVolume (Shift+V): disconnects / reconnects a volume deform (TogglePropVolume)
unv66('Toggle PropVolume','switches the Proportional Volume operators of the selected objects (or of objects driven by a selected volume) off or on; on reconnecting, the volume\'s present place becomes its rest place. The measured operator moves no points (engine46), so only the operator\'s recorded state changes, nothing in the views');
function togglePropVolume66(){const O=objs.flatMap(o=>(o.stack||[]).filter(op=>op.k==='byvol'&&(sels.includes(o)||sels.some(s=>s.name===op.p.ref))).map(op=>[o,op]));if(!O.length)return say('Toggle PropVolume: the selection has no volume deform');snap();
 O.forEach(([o,op])=>{const r=byName(op.p.ref);if((op.p.off66=!op.p.off66)===false&&r)op.p.rest44=world(r)([0,0,0]);dirty(o)});changed();say('Proportional volume '+O.map(([o,op])=>o.name+(op.p.off66?' disconnected':' reconnected')).join(', '))}

// ================================================================ Curve Direct Manip Tool (the Tweak tool on a curve): Alt+Right / Alt+Left next / previous knot, B Toggle Knot Bezier
// A Bezier knot is a knot of full multiplicity (the curve's degree) (curves_DrawingandManipulatingCurves). B raises the current knot to full
// multiplicity by knot insertion (the shape does not change), or takes a Bezier knot back to multiplicity 1 by knot removal (exact when the curve was
// not changed in between). The current knot is drawn as a marker on the curve.
unv66('Toggle Knot Bezier','open cubic curves with one subcurve only (others say so); the Bezier handles of the original\'s Tweak Curve tool are not built, only the knots; when a removal is not exact the drawn points are taken again from the new curve');
const KN66=(()=>{const cur=new Map(),near=(a,b)=>Math.abs(a-b)<1e-9;
const full=cp=>{const K=cp.knots||NC11.knotsOpen(cp.p.length,cp.deg);return[K[0],...K,K[K.length-1]]},vals=cp=>full(cp).filter((x,i,a)=>!i||!near(x,a[i-1])),mult=(cp,u)=>full(cp).filter(x=>near(x,u)).length-(near(u,full(cp)[0])||near(u,full(cp).slice(-1)[0])?1:0);
const curve=()=>{const o=sel;if(!o||o.kind!=='crvlist'||!o.f||o.f.length!==1)return null;const cp=cpOf11(o);return cp.closed||cp.deg<3||cp.loose?null:cp},idx=o=>Math.min(cur.get(o.name)||0,vals(curve()).length-1);
const no=()=>say('Curve Direct Manip: '+(sel&&sel.kind==='crvlist'?sel.name+' is closed, linear or has several subcurves':'select a curve')+'; the knot keys work on open cubic curves');
const tell=()=>{const cp=curve(),i=idx(sel),u=vals(cp)[i],m=mult(cp,u);say(sel.name+': knot '+i+' of '+(vals(cp).length-1)+' (u '+f466(u)+', multiplicity '+m+(m>=cp.deg?', Bezier':'')+'), '+cp.p.length+' control points')};
function step(d){const cp=curve();if(!cp)return no();cur.set(sel.name,Math.max(0,Math.min(vals(cp).length-1,idx(sel)+d)));draw();tell()}
// Boehm's knot insertion
function insert(cp,u){const p=cp.deg,P=cp.p,U=full(cp);let k=p;while(k<P.length-1&&U[k+1]<=u+1e-9)k++;const Q=[];for(let i=0;i<=P.length;i++){if(i<=k-p)Q.push(P[i]);else if(i>k)Q.push(P[i-1]);else{const a=(u-U[i])/(U[i+p]-U[i]);Q.push(P[i].map((x,t)=>(1-a)*P[i-1][t]+a*x))}}U.splice(k+1,0,u);return{...cp,p:Q,knots:U.slice(1,-1)}}
// take one occurrence of u out: the control points are worked back from both ends and meet in the middle (the inverse of insertion)
function remove(cp,u){const p=cp.deg,P=cp.p,U=full(cp);let r=U.length-1;while(!near(U[r],u))r--;const N=U.slice();N.splice(r,1);const k=r-1,s=mult({...cp,knots:N.slice(1,-1)},u),lo=k-p+1,hi=k-s,A=[],B=[];
 // in the curve without u: Q[i] = (1-a) A[i-1] + a A[i] for lo <= i <= hi; Q[i] = A[i] below, A[i-1] above
 const al=i=>(u-N[i])/(N[i+p]-N[i]);A[lo-1]=P[lo-1];for(let i=lo;i<=hi;i++)A[i]=P[i].map((x,t)=>(x-(1-al(i))*A[i-1][t])/al(i));B[hi]=P[hi+1];for(let i=hi;i>=lo;i--)B[i-1]=P[i].map((x,t)=>(x-al(i)*B[i][t])/(1-al(i)));
 const Q=[];for(let i=0;i<P.length-1;i++)Q.push(i<lo?P[i]:i>=hi?P[i+1]:i-lo<(hi-lo-1)/2?A[i]:hi-1-i<(hi-lo-1)/2?B[i]:A[i].map((x,t)=>(x+B[i][t])/2));return{...cp,p:Q,knots:N.slice(1,-1)}}
function toggle(){const o=sel,c0=curve();if(!c0)return no();const i=idx(o),u=vals(c0)[i];if(!i||i===vals(c0).length-1)return say(o.name+': the end knots already have full multiplicity');snap();let cp=c0;const m=mult(cp,u);
 if(m<cp.deg)for(let k=m;k<cp.deg;k++)cp=insert(cp,u);else{for(let k=1;k<m;k++)cp=remove(cp,u);const T=[...Array(41).keys()].map(q=>vals(cp).slice(-1)[0]*q/40);if(T.some(t=>Math.hypot(...sub(NC11.at(cp,t),NC11.at(c0,t)))>1e-6)){const n=o.v.length,E=vals(cp).slice(-1)[0];o.v=o.v.map((_,q)=>NC11.at(cp,E*q/(n-1)))}}
 o.cp=cp;o.cpSig=sig11(o.v);dirty(o);changed();tell()}
{const _d=draw;draw=function(){const r=_d.apply(this,arguments),cp=tool==='tweak'?curve():null;if(cp){const q=world(sel)(NC11.at(cp,vals(cp)[idx(sel)]));V.forEach(v=>{const w=v.c.clientWidth,h=v.c.clientHeight,s=w&&h&&proj(v,w,h).P(q);if(!s)return;const g=v.c.getContext('2d');g.save();g.strokeStyle='#ff5a5a';g.lineWidth=2;g.strokeRect(s[0]-5,s[1]-5,10,10);g.restore()})}return r}}
return{step,toggle,set:(o,i)=>cur.set(o.name,i),info:()=>{const cp=curve();return cp?{i:idx(sel),mult:mult(cp,vals(cp)[idx(sel)]),ncp:cp.p.length}:null},reset:()=>cur.clear()}})();
ctx66('Curve Direct Manip Tool',()=>tool==='tweak'&&!!sel&&sel.kind==='crvlist');
