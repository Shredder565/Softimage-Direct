// ---------------------------------------------------------------- polygon operations, curves, materials, groups
const faceN=(v,l)=>{const q=[0,0,0];for(let i=0;i<l.length;i++){const a=v[l[i]],b=v[l[(i+1)%l.length]];q[0]+=(a[1]-b[1])*(a[2]+b[2]);q[1]+=(a[2]-b[2])*(a[0]+b[0]);q[2]+=(a[0]-b[0])*(a[1]+b[1])}const n=Math.hypot(...q)||1;return q.map(x=>x/n)};
function polys(){if(!need(1))return null;if(comp!=='polygon'||!cs.size){say('Select polygons first: press Polygon in the Select panel (or Y), then click faces of '+sel.name);return null}return[...cs]}
function extrude(dist,inset,axis,keep){const ids=polys();if(!ids)return;snap();const v=sel.v.slice(),f=sel.f.slice();
 ids.forEach(fi=>{const l=f[fi],n=axis||faceN(v,l),c=[0,1,2].map(k=>l.reduce((s,i)=>s+v[i][k],0)/l.length),nl=l.map(i=>v.push(v[i].map((x,k)=>x+(c[k]-x)*inset+n[k]*dist))-1);
  if(keep){f.push(nl)}else{l.forEach((a,i)=>f.push([a,l[(i+1)%l.length],nl[(i+1)%l.length],nl[i]]));f[fi]=nl}});
 sel.v=v;sel.f=f;dirty(sel);changed();say((keep?'Duplicated ':inset?'Inset ':'Extruded ')+ids.length+' polygon(s) on '+sel.name+'. Drag with the Translate tool to move them')}
function delComp(){if(!need(1))return;if(comp==='object'||!cs.size)return say('Select points, edges or polygons first');snap();const vs=cverts();
 sel.f=comp==='polygon'?sel.f.filter((_,i)=>!cs.has(i)):comp==='point'?sel.f.filter(l=>!l.some(i=>vs.has(i))):sel.f.filter(l=>!edges(sel).some((e,i)=>cs.has(i)&&l.includes(e[0])&&l.includes(e[1])));cs.clear();dirty(sel);changed();say('Deleted the selected components of '+sel.name)}
function invert(){if(!need(1))return;snap();sel.f=sel.f.map((l,i)=>comp==='polygon'&&cs.size&&!cs.has(i)?l:l.slice().reverse());dirty(sel);changed();say('Inverted polygons on '+sel.name+' (visible in Shaded mode)')}
function collapse(){if(!need(1))return;const vs=[...cverts()];if(vs.length<2)return say('Select the components to collapse first');snap();const c=[0,1,2].map(k=>vs.reduce((s,i)=>s+sel.v[i][k],0)/vs.length);vs.forEach(i=>sel.v[i]=c.slice());
 const r=weld(sel.v,sel.f);sel.v=r[0];sel.f=r[1];cs.clear();dirty(sel);changed();say('Collapsed '+vs.length+' points on '+sel.name)}
function symmetrize(){if(!need(1))return;snap();const n=sel.v.length,r=weld(sel.v.concat(sel.v.map(p=>[-p[0],p[1],p[2]])),sel.f.concat(sel.f.map(l=>l.map(i=>i+n).reverse())));sel.v=r[0];sel.f=r[1];cs.clear();dirty(sel);changed();say('Symmetrized '+sel.name+' across the YZ plane')}
function merge(){const ms=sels.filter(isMesh);if(ms.length<2)return say('Select two or more meshes first (Shift-click)');const v=[],f=[];ms.forEach(o=>{const W=world(o),b=v.length;ev(o).forEach(p=>v.push(W(p)));o.f.forEach(l=>f.push(l.map(i=>i+b)))});add({kind:'polymsh',name:'polymsh',v,f});say('Merged '+ms.length+' meshes into '+sel.name+' (the originals are kept)')}
function fromCurve(kind,rev){if(!sel||!['crvlist'].includes(sel.kind)&&!(sel.kind==='implicit'&&sel.f.length===1))return say('Select a curve first (Get > Primitive > Curve)');const W=world(sel),c=ev(sel).map(W),n=c.length,closed=!sel.open;
 const r=rev?uv(16,closed?n:n-1,(u,w)=>{const p=c[Math.round(w*(closed?n:n-1))%n],a=u*TAU;return[p[0]*C(a)+p[2]*S(a),p[1],-p[0]*S(a)+p[2]*C(a)]},true,closed)
  :uv(closed?n:n-1,2,(u,w)=>{const p=c[Math.round(u*(closed?n:n-1))%n];return[p[0],p[1]+w*4,p[2]]},closed,false);const m=weld(...r);
 add({kind,name:rev?'revolution':'extrusion',v:m[0],f:m[1]});say((rev?'Revolved ':'Extruded ')+'the curve into '+sel.name)}
function curveOp(k){if(!sel||sel.f.length!==1||isMesh(sel))return say('Select a curve first');snap();if(k)sel.open=!sel.open;else sel.f=[sel.f[0].slice().reverse()];dirty(sel);changed();say(k?(sel.name+' is now '+(sel.open?'open':'closed')):'Inverted '+sel.name)}
const MAT={phong:[206,120,90],lambert:[150,170,120],blinn:[110,150,205],'cook-torrance':[200,180,90],strauss:[170,120,190],anisotropic:[100,190,180],constant:[230,230,230]};
function material(label,c){if(!need(0))return;snap();sels.forEach(o=>o.color=c);V.forEach(v=>{if((v.mode||'Wireframe')==='Wireframe')setMode(v,'Shaded')});changed();say(label+' material on '+sels.map(o=>o.name).join(', ')+' (views switched to Shaded)')}
function group(name){if(!sels.length)return say('Select the objects to group first');const m=sels.map(o=>o.name);add({kind:'group',name:name||'Group',v:[],f:[],members:m});say(sel.name+' holds '+m.join(', '))}
function selGroup(){const gs=objs.filter(g=>g.kind==='group'&&(sels.includes(g)||g.members.some(m=>sels.some(o=>o.name===m))));if(!gs.length)return say('The selection is in no group. Make one with Edit > Group');
 setSel(objs.filter(o=>gs.some(g=>g.members.includes(o.name))));changed();say('Selected the members of '+gs.map(g=>g.name).join(', '))}
// ---------------------------------------------------------------- keys
let loop=true;const range=()=>{const r=[...document.querySelectorAll('#range input')].map(i=>Math.round(+i.value)||1);return[Math.max(1,Math.min(r[0],r[1])),Math.min(100,Math.max(r[0],r[1]))]};
function setKey(quiet){if(!sels.length)return say('Select an object to key');snap();sels.forEach(o=>{(o.keys=o.keys||{})[frame]={pos:o.pos.slice(),rot:o.rot.slice(),scl:o.scl.slice()}});if(!quiet)say('Key set at frame '+frame+' on '+sels.map(o=>o.name).join(', '));draw()}
// Keys are joined the way the original's function curves are by default (gk10.dll): a cubic curve through the keys whose slope at
// each key follows the line between its neighbours, flattened wherever that would carry the curve above or below those neighbours
// (so a key that is a peak or a dip gets a flat top). Before the first key and after the last the value holds.
function fcSlopes(T,Y){const n=T.length;return T.map((t,i)=>{const p=Math.max(0,i-1),q=Math.min(n-1,i+1);if(p===q)return 0;const lo=Math.min(Y[p],Y[q]),hi=Math.max(Y[p],Y[q]),y=Y[i];if(y<lo||y>hi)return 0;
  let s=(Y[q]-Y[p])/(T[q]-T[p]);const dR=(i<n-1?T[i+1]-t:t-T[i-1])/3,dL=-(i>0?t-T[i-1]:T[i+1]-t)/3;[dL,dR].forEach(d=>{const h=y+d*s;if(h<lo&&Math.abs((lo-y)/d)<Math.abs(s))s=(lo-y)/d;else if(h>hi&&Math.abs((hi-y)/d)<Math.abs(s))s=(hi-y)/d});return s})}
function fcEval(T,Y,f,kind,ext){const n=T.length;if(!n)return 0;
 // outside the keys, as the original: hold (the default), carry on along the end slope, repeat, or repeat with each round starting where the last ended
 if(n>1&&ext&&ext!=='constant'&&(f<T[0]||f>T[n-1])){const span=T[n-1]-T[0];
  if(ext==='gradient'){const S=fcSlopes(T,Y);return f<T[0]?Y[0]+S[0]*(f-T[0]):Y[n-1]+S[n-1]*(f-T[n-1])}
  const k=Math.floor((f-T[0])/span),g=f-k*span;if(g===T[0]&&f>T[n-1])return ext==='relcycle'?Y[n-1]+(k-1)*(Y[n-1]-Y[0]):Y[0];return fcEval(T,Y,g,kind)+(ext==='relcycle'?k*(Y[n-1]-Y[0]):0)}
 if(f<=T[0])return Y[0];if(f>=T[n-1])return Y[n-1];let i=0;while(T[i+1]<=f)i++;const h=T[i+1]-T[i],u=(f-T[i])/h;
 if(kind==='constant')return Y[i];if(kind==='linear')return Y[i]+(Y[i+1]-Y[i])*u;const S=fcSlopes(T,Y),a=S[i]*h,b=(Y[i+1]-S[i+1]*h/3-Y[i]-S[i]*h/3)*3;return(((Y[i+1]-Y[i]-b)*u+b-a)*u+a)*u+Y[i]}
function applyAnim(){objs.forEach(o=>{if(!o.keys)return;const fs=Object.keys(o.keys).map(Number).sort((a,b)=>a-b);if(!fs.length)return;
 ['pos','rot','scl'].forEach(k=>o[k]=[0,1,2].map(i=>fcEval(fs,fs.map(f=>o.keys[f][k][i]),frame,o.interp,o.extrap)))})}
function stepKey(d){const fs=[...new Set(sels.flatMap(o=>Object.keys(o.keys||{}).map(Number)))].sort((a,b)=>a-b),f=d>0?fs.find(x=>x>frame):fs.reverse().find(x=>x<frame);if(f)setFrame(f);else say('No '+(d>0?'later':'earlier')+' key')}
function removeKey(all){if(!sels.length)return;snap();sels.forEach(o=>{if(all)delete o.keys;else if(o.keys)delete o.keys[frame]});say(all?'Removed animation':'Removed the key at frame '+frame);draw()}
// ---------------------------------------------------------------- explorer, tabs, command line
function explorer(mode){const b=$('#exp');b.dataset.mode=mode||b.dataset.mode||'Scene';b.style.display='block';const m=b.dataset.mode;b.innerHTML='';const h=el('h4');h.append(el('span','',m==='Selection'?'Explorer: selection':m==='Clusters'?'Explorer: clusters':'Explorer: Scene_Root'));const x=el('button','','×');x.onclick=()=>b.style.display='none';h.append(x);b.append(h);
 if(m==='Clusters'){b.append(el('div','o',sel?(cs.size?sel.name+' : '+cs.size+' '+comp+'(s) selected':'No components selected on '+sel.name):'Nothing selected'));const s=el('small','','Stored clusters are not built into the preview');s.style.padding='2px 8px';s.style.display='block';b.append(s);return}
 const row=(o,d)=>{const r=el('div','o'+(sels.includes(o)?' s':''),' '.repeat(d*3)+o.name+'  ');r.append(el('small','',o.kind+(o.stack.length?' · '+o.stack.map(q=>q.k).join(', '):'')+(o.members?' · '+o.members.join(', '):'')+(o.props?' · '+o.props.join(', '):'')+(o.hidden?' · hidden':'')));
  r.onclick=e=>{setSel(e.shiftKey?[...sels.filter(q=>q!==o),o]:[o]);changed()};b.append(r);if(m!=='Selection')kids(o).forEach(c=>row(c,d+1))};
 (m==='Selection'?sels:objs.filter(o=>!o.parent||!objs.some(p=>p.name===o.parent))).forEach(o=>row(o,0));if(!b.querySelector('.o'))b.append(el('div','o','(empty)'))}
function tab(t){const alt=$('#alt');[...R.children].forEach(c=>{if(c.id!=='tabs'&&c.id!=='alt')c.style.display=t==='MCP'?'':'none'});if(t==='MCP'){R.querySelectorAll('.body.fold').forEach(c=>c.style.display='');alt.style.display='none';return}alt.style.display='block';alt.dataset.t=t;alt.innerHTML='';
 if(t==='PPG'){if(!sel){alt.append(el('div','','Nothing selected'));return}alt.append(el('b','',sel.name));[['Kind',sel.kind],['Points',sel.v.length],['Polygons',isMesh(sel)?sel.f.length:0],['Parent',sel.parent||'Scene_Root'],['Keys',Object.keys(sel.keys||{}).length],['Operators',sel.stack.map(o=>o.k).join(', ')||'none']].forEach(([a,c])=>alt.append(el('div','',a+': '+c)));
  const b=el('b','','Visibility');alt.append(b);const l=el('label'),c=el('input');c.type='checkbox';c.checked=!sel.hidden;c.onchange=()=>{snap();sel.hidden=!c.checked;changed()};l.append(c,'View Visibility');alt.append(l)}
 else{alt.append(el('b','','Layers'));alt.append(el('div','','Layer_Default'));objs.forEach(o=>{const l=el('label'),c=el('input');c.type='checkbox';c.checked=!o.hidden;c.onchange=()=>{snap();o.hidden=!c.checked;changed()};l.append(c,o.name);alt.append(l)});
  alt.append(el('b','','Keying'));const k=el('button','','Key selection');k.onclick=()=>setKey();alt.append(k)}}
function run(text){{const m=text.trim().match(/^SetUpVector\s*\(?\s*"?(on|off|true|false)"?/i);if(m){const on=/on|true/i.test(m[1]);let n=0;sels.forEach(o=>(o.cns||[]).forEach(c=>{if(c.t==='Direction'||c.t==='2 Points'){c.up=on;n++}}));if(typeof applyCns==='function')applyCns();changed();return say('Up vector '+(on?'on':'off')+' for '+n+' constraint(s) of the selection')}}
{const m=text.trim().match(/^Set(Extrapolation|Interpolation)\s*\(?\s*"?(\w+)"?/i);if(m){const ex=/extra/i.test(m[1]),w=m[2].toLowerCase(),ok=ex?{constant:'constant',gradient:'gradient',cycle:'cycle',relativecycle:'relcycle',relcycle:'relcycle'}[w]:{constant:'constant',linear:'linear',spline:null,cubic:null}[w];
  if(ok===undefined||!sels.length)return say(sels.length?'Use '+(ex?'constant, gradient, cycle or relativecycle':'constant, linear or spline'):'Select an object first');snap();sels.forEach(o=>{if(ex)o.extrap=ok;else o.interp=ok});applyAnim();changed();return say((ex?'Extrapolation':'Interpolation')+' of '+sels.length+' object(s) set to '+w)}}
const t=text.trim(),a=[...t.matchAll(/"([^"]*)"|(-?\d+\.?\d*)/g)].map(m=>m[1]??+m[2]),c=(t.match(/^\w+/)||[''])[0].toLowerCase(),nums=a.filter(x=>typeof x==='number'),strs=a.filter(x=>typeof x==='string');
 const pick=()=>{if(strs[0]){const o=objs.find(q=>q.name.toLowerCase()===strs[0].toLowerCase());if(o)setSel([o])}};
 if(c==='createprim'){const n=strs[0]&&Object.keys({...MESH,...CRV}).find(k=>k.toLowerCase()===strs[0].toLowerCase());if(!n)return say('CreatePrim: unknown shape '+strs[0]);return prim(n,/nurbs/i.test(strs[1]||'')?'surfmsh':'polymsh',/nurbs/i.test(strs[1]||'')?2:1)}
 if(c==='selectobj'){const o=objs.find(q=>q.name.toLowerCase()===(strs[0]||'').toLowerCase());if(!o)return say('SelectObj: no object named '+strs[0]);setSel([o]);changed();return say('Selected '+o.name)}
 if(c==='deselectall'){setSel([]);changed();return say('Nothing selected')}
 if(c==='deleteobj'){pick();return del()}
 if(c==='translate'||c==='rotate'||c==='scale'){pick();if(!sels.length||nums.length<3)return say(c+': needs a selection and three numbers, e.g. Translate , 1, 0, 0');snap();sels.forEach(o=>{if(c==='translate')o.pos=o.pos.map((x,k)=>x+nums[k]);else if(c==='rotate')o.rot=o.rot.map((x,k)=>x+nums[k]);else o.scl=o.scl.map((x,k)=>x*(nums[k]||1))});changed();return say(t)}
 if(c==='applyop'){const n=(strs[0]||'').toLowerCase();if(!DEFS[n])return say('ApplyOp: '+strs[0]+' is not built into the preview');if(strs[1]){const o=objs.find(q=>q.name.toLowerCase()===strs[1].toLowerCase());if(o)setSel([o])}return deform(n,strs[0])}
 if(c==='setvalue'){const m=(strs[0]||'').toLowerCase().match(/^(\w+)\..*(pos|rot|scl)([xyz])$/),o=m&&objs.find(q=>q.name.toLowerCase()===m[1]);if(!o||!nums.length)return say('SetValue: the preview understands "name.kine.local.posx", value');snap();o[m[2]]['xyz'.indexOf(m[3])]=nums[0];changed();return say(t)}
 if(c==='freezeobj')return freeze();if(c==='undo')return undo();if(c==='redo')return redo();if(c==='savekey')return setKey();
 say('"'+t+'" is not understood by the preview. Try: CreatePrim "Cube", "MeshSurface"  |  Translate , 1, 0, 0  |  ApplyOp "Twist"  |  SelectObj "sphere"')}
function setMode(v,m){v.mode=m;v.d.querySelector('.dm').textContent=m==='Hidden Line Removal'?'Hidden Line':m;draw()}
function menuAt(b,items,fn){closeAll();const r=b.getBoundingClientRect();popup(items.map(t=>t===0?0:[t,1]),r.left,r.bottom+1,0,'');const p=pops[0];if(r.bottom+p.offsetHeight>innerHeight)p.style.top=(r.top-p.offsetHeight-1)+'px';
 [...p.children].forEach(d=>{if(d.tagName==='DIV'){d.className='';d.onclick=e=>{e.stopPropagation();closeAll();fn(d.textContent.replace(/^✓ /,''))}}})}
function wire(){const alt=el('div');alt.id='alt';R.insertBefore(alt,$('#tabs'));
 V.forEach(v=>{const B=[...v.d.querySelectorAll('.bar button')],mem=B.filter(b=>b.classList.contains('mem'));v.show={Grid:true,Axes:true,Points:false,Names:false};B.find(b=>b.textContent==='Wireframe').classList.add('dm');
  const camB=v.d.querySelector('.cam'),setN=n=>{v.n=n;camB.textContent=n;draw()};
  camB.onclick=e=>{e.stopPropagation();menuAt(camB,['Top','Front','Right','Camera'],setN)};
  B.forEach(b=>{const t=b.textContent;if(t==='x')b.onclick=()=>{setN('Right');say('Looking along X')};if(t==='y')b.onclick=()=>{setN('Top');say('Looking along Y')};if(t==='z')b.onclick=()=>{setN('Front');say('Looking along Z')};
   if(t==='show')b.onclick=e=>{e.stopPropagation();menuAt(b,Object.keys(v.show).map(k=>(v.show[k]?'✓ ':'')+k),k=>{v.show[k]=!v.show[k];draw();say(k+(v.show[k]?' shown':' hidden')+' in view '+v.n)})};
   if(b.classList.contains('dm'))b.onclick=e=>{e.stopPropagation();menuAt(b,['Wireframe','Hidden Line Removal','Constant','Shaded'],m=>{setMode(v,m);say('View '+v.n+': '+m)})}});
  mem.forEach((b,i)=>b.onclick=e=>{if(e.shiftKey){b.memo=null;b.classList.remove('on');return say('Memo camera '+(i+1)+' cleared')}if(!b.memo){b.memo={n:v.n,zoom:v.zoom,yaw,pitch,dist};b.classList.add('on');say('Stored this view in memo camera '+(i+1)+' (click to recall, Shift-click to clear)')}
   else{v.zoom=b.memo.zoom;yaw=b.memo.yaw;pitch=b.memo.pitch;dist=b.memo.dist;setN(b.memo.n);say('Recalled memo camera '+(i+1))}})});
 document.querySelectorAll('.xyz i').forEach(i=>i.onclick=()=>{const k='xyz'.indexOf(i.textContent);axm[k]=axm[k]?0:1;if(!axm.some(x=>x))axm[k]=1;document.querySelectorAll('.xyz i').forEach(j=>j.classList.toggle('off',!axm['xyz'.indexOf(j.textContent)]));say('Transform axes: '+['X','Y','Z'].filter((_,q)=>axm[q]).join(' '))});
 R.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const t=b.textContent,st=(('tog' in b.dataset)!==b.classList.contains('on'))?'on':'off';
  ({Group:()=>b.closest('.body').previousSibling.textContent.includes('Select')?selGroup():group(),Explore:()=>explorer('Scene'),Scene:()=>explorer('Scene'),Selection:()=>explorer('Selection'),Clusters:()=>explorer('Clusters'),
    Parent:()=>{if(!sel)return say('Select the parent first, then press Parent');picking='parent';say('Parent: now click the object that should become a child of '+sel.name+' (Esc ends)')},
    Cut:()=>{const c=sels.filter(o=>o.parent);if(!c.length)return say('The selection has no parent to cut from');snap();c.forEach(o=>{const W=world(o)([0,0,0]);o.parent=null;o.pos=W});changed();say('Cut '+c.map(o=>o.name).join(', ')+' from the parent')},
    Center:()=>say('Centre mode '+st+': the Translate tool moves '+(st==='on'?'the centre and leaves the shape where it is':'the object')),COG:()=>say('COG '+st+': with several objects selected, rotate and scale '+(st==='on'?'about their common centre':'each about its own centre')),
    Prop:()=>say('Proportional '+st+': moving points '+(st==='on'?'drags neighbours within 3 units along':'moves only those points')),Sym:()=>say('Symmetry '+st+': point moves are '+(st==='on'?'mirrored across the YZ plane':'not mirrored')),
    ON:()=>say('Snapping '+st),'#':()=>say('Grid snapping '+st+' (applies when ON is lit; objects land on whole units)'),'•':()=>say('Point snapping '+st+' (applies when ON is lit; a tweaked point jumps to a nearby point)'),'~':()=>say('Curve snapping is not built into the preview'),'◇':()=>say('Face snapping is not built into the preview'),
    CnsComp:()=>say('Constraint compensation '+st+' (the preview has no constraints, so this only stores the switch)'),ChldComp:()=>say('Child compensation '+st+': moving a parent '+(st==='on'?'leaves its children in place':'carries its children')),
    Immed:()=>{immed=st==='on';say('Immediate mode '+st+': deformers are '+(immed?'applied and frozen at once':'kept as editable operators'))},
    MCP:()=>tab('MCP'),'KP/L':()=>tab('KP/L'),PPG:()=>tab('PPG')})[t]?.();
  if(b.dataset.grp==='ref')say('Transform reference: '+t+({Global:' (scene axes)',Local:' (the object\'s own axes)',View:' (the view plane, axis switches ignored)',Par:' (same as Global in the preview)',Ref:' (the grid plane)',Plane:' (the grid plane)'})[t]);
  if(b.dataset.grp==='comp'){cs.clear();say({Object:'Selecting whole objects',Point:'Selecting points: click points of the selected object (Shift adds)',Edge:'Selecting edges: click edges of the selected object (Shift adds)',Polygon:'Selecting polygons: click faces of the selected object (Shift adds)'}[t]);draw()}});
 $('#key').onclick=()=>setKey();$('#pk').onclick=()=>stepKey(-1);$('#nk').onclick=()=>stepKey(1);
 document.querySelector('#bot [data-tog]').addEventListener('click',e=>say('Autokey '+(!e.target.classList.contains('on')?'on: moving an object sets a key':'off')));
 $('#pbm').onclick=e=>{e.stopPropagation();menuAt(e.target,[(loop?'✓ ':'')+'Loop','First Frame','Last Frame','Play / Stop'],k=>{if(k==='Loop'){loop=!loop;say('Loop '+(loop?'on':'off'))}else if(k==='First Frame')setFrame(range()[0]);else if(k==='Last Frame')setFrame(range()[1]);else play(!playing)})};
 $('#anm').onclick=e=>{e.stopPropagation();menuAt(e.target,['Set Key','Remove Key','Remove Animation',0,'Next Key','Previous Key'],k=>({'Set Key':()=>setKey(),'Remove Key':()=>removeKey(0),'Remove Animation':()=>removeKey(1),'Next Key':()=>stepKey(1),'Previous Key':()=>stepKey(-1)})[k]())};
 $('#cmd').addEventListener('keydown',e=>{if(e.key==='Enter'){run(e.target.value);e.target.select()}});
 document.querySelectorAll('#range input').forEach(i=>i.onchange=()=>say('Playback range '+range().join(' to ')));
 $('#range div').onclick=()=>say('Playback range '+range().join(' to ')+' (edit the two fields beside this bar)');
 document.querySelector('#top select:nth-of-type(2)').onchange=e=>say('Current pass: '+e.target.value);
 document.addEventListener('keydown',e=>{if(/INPUT|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase(),c={t:'point',e:'edge',y:'polygon'}[k];
  if(c&&!e.ctrlKey){comp=c;cs.clear();setComp();say('Selecting '+c+'s on the selected object');draw()}else if(k==='k')setKey();else if(k==='escape'){picking=null;cs.clear();closeAll();say('Ended');draw()}else if(e.ctrlKey&&k==='a'){e.preventDefault();setSel(objs.slice());changed()}else if(e.ctrlKey&&k==='g'){e.preventDefault();group()}});}
const _chg=changed;changed=function(){_chg();$('#selc').textContent=sels.map(o=>o.name).join(', ');NAME[1].value=sels.length+' of '+objs.length;if($('#exp').style.display==='block')explorer();const a=$('#alt');if(a&&a.style.display==='block')tab(a.dataset.t)};
