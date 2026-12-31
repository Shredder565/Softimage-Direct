
// ================================================================ engine54: editors on data AfterImage already holds (round 54, workspace a54). Hand-written.
// Texture Editor (Alt+7), Material Manager (Ctrl+7), SpreadSheet (Alt+3), Show Next / Previous OGL Projection (Ctrl+] / Ctrl+[), and the
// explorer's Sources/Clips - Materials scope (M over the explorer).
// Sources: Softimage 2014/2015 user guide pages "Opening the Texture Editor for the First Time" (menu bar, command bar, U/V position boxes,
// texture image, the object's UV coordinates, workspace, status bar with the UV under the pointer), "Selecting Sample Points" (on polygon
// objects the sample points are the polygon corners; selecting a point with tearing off takes the samples of the adjacent polygons that share
// it, keeping them glued), "Moving Selections"; "The Material Manager" (command bar with the All / Used / Unused / Highlighted filter and a name
// filter, Scene explorer of the selected objects and their materials, the shelf of the library's materials with one checkmark for one user and
// two for several, "highlight the materials of the selected objects", "assign the highlighted materials to the selected objects", the
// Who Uses? tab); "Viewing Materials in the Explorer" (materials as children of their library, "<Not Used>" after an unused one); "The
// Spreadsheet" (Query / Execute / Update; rows are elements, columns parameters; click highlights, Shift a rectangle, Ctrl adds; a click on a
// highlighted cell edits it and Enter sets every highlighted cell of that kind; middle- or right-click edits one cell alone; the view does not
// follow the scene by itself); the SDK's spreadsheet query example (columns kine.local.posx .. sclz labelled "Local posx" ..); the SDK command
// ShowNextOGLProjection ("switches the active OGL texture projection of all objects in the current selection").
// Not measured (listed in UNV54; next_tests_54.py measures what a script can): which projection is current when an object has several, the
// library after UnAssign and after a rename.
const E54={};const UNV54={};const unv54=(k,why)=>{UNV54[k]=why};
{const st=el('style');st.textContent='.p54 .bar54{display:flex;gap:6px;align-items:center;padding:3px 6px;font-size:11px;border-bottom:1px solid #444}.p54 .bar54 input[type=number],.p54 .bar54 input[type=text]{width:64px;font:inherit}'
 +'.p54 table{border-collapse:collapse;font-size:11px}.p54 td,.p54 th{border:1px solid #444;padding:1px 6px;white-space:nowrap;text-align:right}.p54 th{background:var(--header);color:var(--onh);font-weight:normal;cursor:pointer}'
 +'.p54 td.h54{background:var(--accent);color:#000}.p54 td.x54{background:#2a2a2a;color:#666}.p54 td input{width:70px;font:inherit}.p54 th.rh54{text-align:left}'
 +'#mm54 .tile54{display:inline-flex;flex-direction:column;align-items:center;width:84px;margin:4px;padding:4px 2px;border:1px solid transparent;border-radius:3px;cursor:pointer;font-size:11px;vertical-align:top}'
 +'#mm54 .tile54.h54{border-color:var(--accent);background:#0003}#mm54 .ball54{width:40px;height:40px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#eee,#888 45%,#333 80%)}'
 +'#mm54 .row54{padding:1px 6px;font-size:11px;cursor:pointer;white-space:pre}#mm54 .row54:hover{background:#0002}';document.head.append(st)}
const panel54=(id,title,css)=>{const b=el('div','p40 p54');b.id=id;b.style.cssText+=css;const h=el('h4');h.append(el('span','',title));const x=el('button','','×');x.onclick=()=>{b.style.display='none'};h.append(x);b.append(h);
 document.body.append(b);b.addEventListener('keydown',e=>{if(e.key==='Tab'&&e.ctrlKey){e.preventDefault();e.stopPropagation();FW40.cycle(e.shiftKey?-1:1);return}e.stopPropagation()});
 if(typeof FLOATS!=='undefined'&&!FLOATS.includes('#'+id))FLOATS.push('#'+id);return b};
const shown54=b=>!!b&&b.style.display!=='none';

// ================================================================ texture projections of an object, the current (OGL) one
E54.cls=o=>(o&&o.clusters||[]).find(q=>q.name==='Texture_Coordinates_AUTO'&&q.comp==='sample');
E54.projs=o=>{const c=E54.cls(o);return c?c.props.filter(p=>c.proj32&&c.proj32[p]):[]};
// the current projection: the one chosen with Show Next / Previous OGL Projection; until then the first one made (NOT measured: k54.ogl.*)
E54.cur=o=>{const L=E54.projs(o);if(!L.length)return null;return L.includes(o.ogl54)?o.ogl54:L[0]};
unv54('current projection','until Ctrl+] / Ctrl+[ choose one, the first projection made is taken as current (k54.ogl.cube.two measures it)');
E54.uvs=(o,p)=>{const c=E54.cls(o);return c&&c.uv41&&c.uv41[p]?c.uv41[p]:null};
// sample i -> polygon, corner, point (samples run polygon by polygon, corner by corner)
E54.samples=o=>{const S=[];o.f.forEach((l,fi)=>l.forEach((pt,j)=>S.push({fi,j,pt})));return S};
E54.ogl=function(d){const L=sels.filter(o=>E54.projs(o).length);if(!L.length)return say('Show '+(d>0?'Next':'Previous')+' OGL Projection: the selection has no texture projection');
 L.forEach(o=>{const P=E54.projs(o),i=P.indexOf(E54.cur(o));o.ogl54=P[(i+d+P.length)%P.length]});TE54.follow();changed();
 say('OGL projection: '+L.map(o=>{const P=E54.projs(o);return o.name+' '+E54.cur(o)+' ('+(P.indexOf(E54.cur(o))+1)+' of '+P.length+')'}).join(', '))};
K40('XSI','Show Next OGL Projection',()=>E54.ogl(1));K40('XSI','Show Previous OGL Projection',()=>E54.ogl(-1));

// ================================================================ Texture Editor (Alt+7): the UVs of the selected object's current projection
const TE54=(()=>{let b=null,cv=null,stat=null,ps=null,uI=null,vI=null,oname=null,obj=null,proj=null,pinned=null,S=new Set(),drag=null,hover=null;
const R0=-.1,R1=1.1;
function build(){if(b)return;b=panel54('tex54','Texture Editor','left:30%;top:8%;width:440px;height:520px;');
 const bar=el('div','bar54');oname=el('span');oname.style.cssText='flex:1;opacity:.85';ps=el('select');ps.title='UVs: the texture projection shown';ps.onchange=()=>{pinned=ps.value;S.clear();render()};
 uI=el('input');uI.type='number';uI.step='0.01';uI.title='U position of the selected sample points';vI=el('input');vI.type='number';vI.step='0.01';vI.title='V position of the selected sample points';
 const put=()=>{if(!S.size)return say('Texture Editor: select sample points first');setPos(+uI.value,+vI.value)};[uI,vI].forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter')put()}));
 bar.append(oname,'UVs',ps,'U',uI,'V',vI);cv=el('canvas');cv.style.cssText='flex:1;width:100%;min-height:0;background:#2b2b2b;cursor:default';stat=el('div');stat.style.cssText='padding:2px 8px;font-size:11px;opacity:.8;min-height:14px';
 b.append(bar,cv,stat);
 cv.addEventListener('mousedown',e=>{e.stopPropagation();e.preventDefault();if(!obj)return;const k=near(e.offsetX,e.offsetY);
  if(k>=0){const G=glued(k);if(e.ctrlKey){const has=G.every(i=>S.has(i));G.forEach(i=>has?S.delete(i):S.add(i));render();return}
   if(e.shiftKey){G.forEach(i=>S.add(i));render();return}if(!S.has(k)){S.clear();G.forEach(i=>S.add(i))}drag={mode:'move',k,x:e.offsetX,y:e.offsetY,moved:0,start:null}}
  else drag={mode:'rect',x:e.offsetX,y:e.offsetY,x1:e.offsetX,y1:e.offsetY,add:e.shiftKey||e.ctrlKey};render()});
 cv.addEventListener('mousemove',e=>{const M=map();hover=[M.iu(e.offsetX),M.iv(e.offsetY)];stat.textContent='U '+hover[0].toFixed(4)+'   V '+hover[1].toFixed(4)+(S.size?'   ·   '+S.size+' sample(s) selected':'');
  if(!drag)return;if(drag.mode==='rect'){drag.x1=e.offsetX;drag.y1=e.offsetY;render();return}
  const du=(e.offsetX-drag.x)/M.s,dv=-(e.offsetY-drag.y)/M.s;if(!drag.moved){if(Math.abs(e.offsetX-drag.x)+Math.abs(e.offsetY-drag.y)<2)return;snap();drag.moved=1;drag.start=snapUV()}
  const U=E54.uvs(obj,proj);S.forEach(i=>{U[i][0]=+(drag.start[i][0]+du).toFixed(6);U[i][1]=+(drag.start[i][1]+dv).toFixed(6)});render()});
 window.addEventListener('mouseup',()=>{if(!drag)return;const d=drag;drag=null;if(d.mode==='rect'){const M=map(),U=E54.uvs(obj,proj);if(U){const x0=Math.min(d.x,d.x1),x1=Math.max(d.x,d.x1),y0=Math.min(d.y,d.y1),y1=Math.max(d.y,d.y1);
   if(!d.add)S.clear();U.forEach((q,i)=>{const X=M.x(q[0]),Y=M.y(q[1]);if(X>=x0&&X<=x1&&Y>=y0&&Y<=y1)S.add(i)})}render();say('Texture Editor: '+S.size+' sample point(s) selected')}
  else if(d.moved){changed();say('Texture Editor: moved '+S.size+' sample point(s) of '+obj.name+'.'+proj)}else{S=new Set(glued(d.k));render()}})}
const snapUV=()=>{const U=E54.uvs(obj,proj),c={};S.forEach(i=>{c[i]=U[i].slice()});return c};
function map(){const W=cv.width,H=cv.height,s=Math.min(W,H)/(R1-R0),ox=(W-s*(R1-R0))/2,oy=(H-s*(R1-R0))/2;
 return{s,x:u=>ox+(u-R0)*s,y:v=>oy+(R1-v)*s,iu:X=>(X-ox)/s+R0,iv:Y=>R1-(Y-oy)/s}}
// the sample nearest the pointer (within 6 pixels), and the samples glued to it: same point of the object, same UV (tearing off)
function near(X,Y){const U=obj&&E54.uvs(obj,proj);if(!U)return -1;const M=map();let best=-1,bd=36;U.forEach((q,i)=>{const d=(M.x(q[0])-X)**2+(M.y(q[1])-Y)**2;if(d<bd){bd=d;best=i}});return best}
function glued(k){const U=E54.uvs(obj,proj),Sm=E54.samples(obj),pt=Sm[k].pt;return Sm.map((s,i)=>i).filter(i=>Sm[i].pt===pt&&Math.abs(U[i][0]-U[k][0])<1e-6&&Math.abs(U[i][1]-U[k][1])<1e-6)}
function setPos(u,v){const U=E54.uvs(obj,proj);if(!U||!S.size)return;const L=[...S],cu=(Math.min(...L.map(i=>U[i][0]))+Math.max(...L.map(i=>U[i][0])))/2,cv_=(Math.min(...L.map(i=>U[i][1]))+Math.max(...L.map(i=>U[i][1])))/2;
 snap();L.forEach(i=>{U[i][0]=+(U[i][0]+u-cu).toFixed(6);U[i][1]=+(U[i][1]+v-cv_).toFixed(6)});changed();say('Texture Editor: '+L.length+' sample point(s) to U '+u+' V '+v+(L.length>1?' (centre of the selection)':''))}
unv54('Texture Editor U/V boxes','with several sample points selected, the boxes move the centre of the selection to the value typed (the guide says only that they move the selection to precise U and V locations)');
function pick(){const o=sels.find(q=>isMesh(q)&&E54.projs(q).length)||sels.find(q=>isMesh(q))||null;if(o!==obj){obj=o;pinned=null;S.clear()}
 const P=obj?E54.projs(obj):[];proj=pinned&&P.includes(pinned)?pinned:obj?E54.cur(obj):null}
function render(){if(!shown54(b))return;pick();cv.width=cv.clientWidth||420;cv.height=cv.clientHeight||420;const g=cv.getContext('2d'),M=map();g.clearRect(0,0,cv.width,cv.height);
 // the 0..1 texture square with a tenths grid (no image clip is drawn: AfterImage has no textures)
 g.fillStyle='#3a3a3a';g.fillRect(M.x(0),M.y(1),M.s,M.s);g.strokeStyle='#4a4a4a';g.lineWidth=1;for(let k=1;k<10;k++){g.beginPath();g.moveTo(M.x(k/10),M.y(0));g.lineTo(M.x(k/10),M.y(1));g.moveTo(M.x(0),M.y(k/10));g.lineTo(M.x(1),M.y(k/10));g.stroke()}
 g.strokeStyle='#888';g.strokeRect(M.x(0),M.y(1),M.s,M.s);
 const P=obj?E54.projs(obj):[];ps.innerHTML='';P.forEach(p=>{const op=el('option','',p+(p===E54.cur(obj)?' (current)':''));op.value=p;ps.append(op)});if(proj)ps.value=proj;
 oname.textContent=obj?obj.name:'(select a polygon mesh)';const U=obj&&proj?E54.uvs(obj,proj):null;
 if(obj&&!P.length)msg('No texture projection on '+obj.name+' (Get > Property > Texture Projection)');else if(obj&&!U)msg(proj+': no UVs computed for this projection type in AfterImage');
 if(U){const Sm=E54.samples(obj);let s=0;g.strokeStyle='#ddd';obj.f.forEach(l=>{g.beginPath();l.forEach((_,j)=>{const q=U[s+j];j?g.lineTo(M.x(q[0]),M.y(q[1])):g.moveTo(M.x(q[0]),M.y(q[1]))});g.closePath();g.stroke();s+=l.length});
  U.forEach((q,i)=>{const on=S.has(i);g.fillStyle=on?'#ff3b30':'#9cf';const r=on?3:2;g.fillRect(M.x(q[0])-r,M.y(q[1])-r,2*r,2*r)});
  if(S.size){const L=[...S],cu=(Math.min(...L.map(i=>U[i][0]))+Math.max(...L.map(i=>U[i][0])))/2,cv_=(Math.min(...L.map(i=>U[i][1]))+Math.max(...L.map(i=>U[i][1])))/2;
   if(document.activeElement!==uI)uI.value=+cu.toFixed(4);if(document.activeElement!==vI)vI.value=+cv_.toFixed(4)}else{uI.value='';vI.value=''}}
 if(drag&&drag.mode==='rect'){g.strokeStyle='#fff';g.setLineDash([3,3]);g.strokeRect(Math.min(drag.x,drag.x1),Math.min(drag.y,drag.y1),Math.abs(drag.x1-drag.x),Math.abs(drag.y1-drag.y));g.setLineDash([])}
 function msg(t){g.fillStyle='#ccc';g.font='12px sans-serif';g.fillText(t,10,20)}}
function open(){build();b.style.display='flex';pinned=null;S.clear();obj=null;render();say('Texture Editor: '+(obj?obj.name+(proj?' · '+proj:' has no texture projection'):'select a polygon mesh with a texture projection')+'; click or drag to select sample points, drag them to move')}
{const _d=draw;draw=function(){const r=_d.apply(this,arguments);if(!drag)render();return r}}
return{open,render,follow(){pinned=null;S.clear()},select(L){pick();S=new Set(L);render()},setPos,map:()=>map(),
 get shown(){return shown54(b)},get obj(){return obj},get proj(){return proj},get sel(){return [...S].sort((x,y)=>x-y)},get canvas(){return cv},reset(){pinned=null;S.clear();obj=null;drag=null}}})();
K40('View Shortcuts','Texture Editor',()=>TE54.open());

// ================================================================ materials of the scene (the default library), used by the Material Manager and the explorer
// AfterImage keeps a material on the objects that use it (engine41); the library is Scene_Material followed by each other material in the order its
// first user appears. A material no object uses is not kept, except Scene_Material (NOT measured: k54.mat.lib.unassign).
E54.lib=()=>{const L=[E41.SCENEMAT],seen=new Set([E41.SCENEMAT.name]);objs.forEach(o=>{if(o.mat41&&!seen.has(o.mat41.name)){seen.add(o.mat41.name);L.push(o.mat41)}});return L};
E54.users=m=>objs.filter(o=>o.kind!=='null'&&o.kind!=='camera'&&o.kind!=='light'&&o.kind!=='group'&&E41.matOf(o).name===m.name);
E54.assign=function(m,list){list=list.filter(o=>o.kind!=='null'&&o.kind!=='camera'&&o.kind!=='light'&&o.kind!=='group');if(!list.length)return 0;
 list.forEach(o=>{if(m.lib)delete o.mat41;else o.mat41={...m}});return list.length};
E54.renameMat=function(old,nw){nw=String(nw).trim().replace(/[^A-Za-z0-9_]/g,'_');if(!nw)return null;if(old===E41.SCENEMAT.name)return null;if(nw===old)return old;
 const used=new Set(E54.lib().map(m=>m.name));let n=nw,i=0;while(used.has(n))n=nw+(++i);objs.forEach(o=>{if(o.mat41&&o.mat41.name===old)o.mat41.name=n});return n};
unv54('material rename','a name already in the library gets a number added (as other Softimage names do; not measured); Scene_Material is not renamed here (AfterImage shares it between scenes)');

// ================================================================ Material Manager (Ctrl+7)
const MM54=(()=>{let b=null,bar=null,left=null,shelf=null,who=null,fsel=null,ftext=null,H=new Set(),anchor=null,ren=null;
function build(){if(b)return;b=panel54('mm54','Material Manager','left:22%;top:12%;width:600px;height:430px;');
 bar=el('div','bar54');fsel=el('select');['All','Used','Unused','Highlighted'].forEach(t=>fsel.append(el('option','',t)));fsel.title='Filter: all, used, unused or highlighted materials';fsel.onchange=render;
 ftext=el('input');ftext.type='text';ftext.placeholder='name filter';ftext.oninput=render;
 const hb=el('button','','Highlight');hb.title='Highlight the materials of the selected objects';hb.onclick=()=>highlightSel();
 const ab=el('button','','Assign');ab.title='Assign the highlighted material to the selected objects';ab.onclick=()=>assign();
 const rb=el('button','','Rename');rb.title='Rename the highlighted material';rb.onclick=()=>{const m=first();if(m)startRename(m.name)};
 bar.append(fsel,ftext,hb,ab,rb);const mid=el('div');mid.style.cssText='flex:1;display:flex;min-height:0';left=el('div');left.style.cssText='width:34%;overflow:auto;border-right:1px solid #444';
 const right=el('div');right.style.cssText='flex:1;display:flex;flex-direction:column;min-height:0';const tab=el('div','bar54','DefaultLib');shelf=el('div');shelf.style.cssText='flex:1;overflow:auto';right.append(tab,shelf);mid.append(left,right);
 who=el('div');who.style.cssText='height:26%;overflow:auto;border-top:1px solid #444';b.append(bar,mid,who)}
const first=()=>E54.lib().find(m=>H.has(m.name))||null;
function visible(){const f=fsel.value,t=ftext.value.trim().toLowerCase();return E54.lib().filter(m=>{const n=E54.users(m).length;
 if(f==='Used'&&!n)return false;if(f==='Unused'&&n)return false;if(f==='Highlighted'&&!H.has(m.name))return false;return !t||m.name.toLowerCase().includes(t)})}
function render(){if(!shown54(b))return;const lib=E54.lib(),names=new Set(lib.map(m=>m.name));[...H].forEach(n=>{if(!names.has(n))H.delete(n)});
 left.innerHTML='';left.append(el('div','row54','Scene (selected objects)'));sels.forEach(o=>{const m=E41.matOf(o);left.append(el('div','row54','  '+o.name));const r=el('div','row54','      '+m.name+'[DefaultLib]'+(m.lib?' (inherited)':''));
  r.dataset.m54=m.name;r.onclick=()=>{H.clear();H.add(m.name);anchor=m.name;render()};left.append(r)});if(!sels.length)left.append(el('div','row54','  (nothing selected)'));
 shelf.innerHTML='';const V=visible();V.forEach(m=>{const t=el('div','tile54'+(H.has(m.name)?' h54':''));t.dataset.m54=m.name;const n=E54.users(m).length;t.append(el('div','ball54'));
  if(ren===m.name){const i=el('input');i.value=m.name;i.id='ren54';i.style.cssText='width:76px;font:inherit';let done=0;const fin=ok=>{if(done)return;done=1;ren=null;if(ok)doRename(m.name,i.value);else render()};
   i.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')fin(1);else if(e.key==='Escape')fin(0)});i.addEventListener('blur',()=>fin(1));t.append(i);setTimeout(()=>{i.focus();i.select()},0)}
  else t.append(el('span','',m.name));t.append(el('small','',m.shader+'  '+(n>1?'\u2713\u2713':n?'\u2713':'')));t.title=m.name+' ('+m.shader+'): used by '+n;
  t.onclick=e=>{if(ren)return;if(e.ctrlKey){H.has(m.name)?H.delete(m.name):H.add(m.name);anchor=m.name}else if(e.shiftKey&&anchor){const L=V.map(x=>x.name),a=L.indexOf(anchor),z=L.indexOf(m.name);if(a>=0&&z>=0)L.slice(Math.min(a,z),Math.max(a,z)+1).forEach(x=>H.add(x))}
   else{H.clear();H.add(m.name);anchor=m.name}render()};t.ondblclick=()=>startRename(m.name);shelf.append(t)});
 if(!V.length)shelf.append(el('div','row54','(no material matches the filter)'));
 who.innerHTML='';const m=first();who.append(el('div','row54','Who Uses?'+(m?'  '+m.name:'')));if(m)E54.users(m).forEach(o=>{const r=el('div','row54','  '+o.name);r.dataset.o54=o.name;r.onclick=()=>{setSel([o]);changed()};who.append(r)})}
function highlightSel(){H.clear();sels.forEach(o=>H.add(E41.matOf(o).name));render();say('Material Manager: highlighted '+([...H].join(', ')||'nothing (select objects)'))}
function assign(){const m=first();if(!m)return say('Material Manager: highlight a material first');const L=sels.slice();if(!L.length)return say('Material Manager: select the objects to receive '+m.name);
 snap();const n=E54.assign(m,L);if(!n){undoS.pop();return say('Material Manager: the selection cannot take a material')}changed();render();say('Assigned '+m.name+' to '+L.map(o=>o.name).join(', '))}
unv54('Material Manager assign','with several materials highlighted, Assign gives the first of them (in the shelf\'s order) to the selected objects');
function startRename(n){if(n===E41.SCENEMAT.name)return say('Material Manager: Scene_Material is not renamed in AfterImage');ren=n;render()}
function doRename(old,nw){snap();const n=E54.renameMat(old,nw);if(!n||n===old){undoS.pop();render();return}H.delete(old);H.add(n);changed();render();say('Material '+old+' renamed '+n)}
function open(){build();b.style.display='flex';render();say('Material Manager: '+E54.lib().length+' material(s) in DefaultLib; click to highlight, Assign gives it to the selected objects, double-click a name to rename')}
{const _d=draw;draw=function(){const r=_d.apply(this,arguments);if(!ren)render();return r}}
return{open,render,assign,highlightSel,startRename,doRename,highlight(n){H.clear();if(n)H.add(n);render()},get H(){return [...H]},get shown(){return shown54(b)},
 get tiles(){return b?[...b.querySelectorAll('.tile54')].map(t=>t.dataset.m54):[]},get who(){return b?[...b.querySelectorAll('[data-o54]')].map(r=>r.dataset.o54):[]},reset(){H.clear();ren=null;anchor=null;if(fsel)fsel.value='All';if(ftext)ftext.value=''},
 filter(f){build();fsel.value=f;render()}}})();
K40('View Shortcuts','Material Manager',()=>MM54.open());

// ================================================================ explorer scope Sources/Clips - Materials (M over the explorer; MCP Explore > Materials)
(()=>{const _e=explorer;explorer=function(mode){const b=$('#exp'),want=mode||b.dataset.mode||'Scene';if(want!=='Materials')return _e.apply(this,arguments);
 b.dataset.mode='Materials';b.style.display='block';b.innerHTML='';const h=el('h4');h.append(el('span','','Explorer: Materials'));const x=el('button','','×');x.onclick=()=>b.style.display='none';h.append(x);b.append(h);
 const row=(t,d,k)=>{const r=el('div','o',' '.repeat(d*3)+t+'  ');if(k)r.append(el('small','',k));b.append(r);return r};
 row('Sources',0,'sources');row('Materials',1,'material libraries');row('DefaultLib',2,'library (current)');
 E54.lib().forEach(m=>{const n=E54.users(m).length,r=row(m.name+(n?'':' <Not Used>'),3,m.shader);r.dataset.m54=m.name;
  r.onclick=e=>{const U=E54.users(m);if(MM54.shown)MM54.highlight(m.name);say(m.name+' ('+m.shader+'): used by '+(U.map(o=>o.name).join(', ')||'nothing'))}});return b}})();
K40('Scene Explorer','Sources/Clips - Materials',()=>EX40.scope('Materials'));
(()=>{const _c=cmd;cmd=function(P,label){if(P==='MCP Explore'&&String(label)==='Materials')return()=>EX40.scope('Materials');return _c.apply(this,arguments)}})();

// ================================================================ SpreadSheet (Alt+3): queries on the selected objects, cells that set the parameters
const SS54=(()=>{let b=null,qs=null,tbl=null,rows=[],cols=[],H=new Set(),anchor=null,edit=null;
const XF=['posx','posy','posz','rotx','roty','rotz','sclx','scly','sclz'];
const QUERIES={'Object_Xfo_Selected':'Selected objects: local SRT','Object_Properties_Selected':'Selected objects: properties'};
const kv=(o,c)=>{const g=o[{pos:'pos',rot:'rot',scl:'scl'}[c.slice(0,3)]],k='xyz'.indexOf(c[3]);return g[k]};
function build(){if(b)return;b=panel54('ss54','SpreadSheet','left:18%;top:16%;width:620px;height:300px;');const bar=el('div','bar54');
 qs=el('select');Object.entries(QUERIES).forEach(([k,v])=>{const o=el('option','',v);o.value=k;qs.append(o)});qs.title='Query';qs.onchange=()=>execute();
 const ex=el('button','','Execute');ex.title='Run the query again (rows from the current selection)';ex.onclick=()=>execute();const up=el('button','','Update');up.title='Read the values of the listed elements again';up.onclick=()=>render();
 bar.append('Query',qs,ex,up);const wrap=el('div');wrap.style.cssText='flex:1;overflow:auto';tbl=el('table');wrap.append(tbl);b.append(bar,wrap);
 b.addEventListener('keydown',e=>{if(edit||e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return;const d={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];if(!d||!anchor)return;
  const r=Math.max(0,Math.min(rows.length-1,anchor[0]+d[0])),c=Math.max(0,Math.min(cols.length-1,anchor[1]+d[1]));if(!e.shiftKey)H.clear();anchor=[r,c];H.add(r+','+c);render()})}
// rows: {o, p (property record or null), label}; columns: {key, label}
function execute(){build();const q=qs.value;H.clear();anchor=null;edit=null;rows=[];cols=[];
 if(q==='Object_Xfo_Selected'){rows=sels.filter(o=>o.kind!=='group').map(o=>({o,label:o.name}));cols=XF.map(c=>({key:'kine.local.'+c,label:'Local '+c}))}
 else{const names=[];sels.forEach(o=>(o.pp51||[]).forEach(p=>{rows.push({o,p,label:o.name+'.'+p.name});Object.keys(p.params).forEach(k=>{if(k!=='Name'&&!names.includes(k))names.push(k)})}));cols=names.map(k=>({key:k,label:k}))}
 render();say('SpreadSheet: '+QUERIES[q]+': '+rows.length+' row(s), '+cols.length+' column(s)')}
function get(r,c){const R=rows[r],C=cols[c];if(!R||!C)return undefined;if(!objs.includes(R.o))return undefined;if(R.p){return C.key in R.p.params?R.p.params[C.key]:undefined}return kv(R.o,C.key.slice(11))}
function put(r,c,txt){const R=rows[r],C=cols[c],cur=get(r,c);if(cur===undefined)return 0;let v;
 if(typeof cur==='number'){v=parseFloat(txt);if(!isFinite(v))return 0}else if(typeof cur==='boolean'){const t=String(txt).trim().toLowerCase();if(['true','1','on','yes'].includes(t))v=true;else if(['false','0','off','no'].includes(t))v=false;else return 0}else v=String(txt);
 if(R.p)R.p.params[C.key]=v;else{const c=C.key.slice(11),g={pos:'pos',rot:'rot',scl:'scl'}[c.slice(0,3)];R.o[g]=R.o[g].slice();R.o[g]['xyz'.indexOf(c[3])]=v}return 1}
// Enter: the edited cell and every highlighted cell of the same kind (numbers with numbers, on/off with on/off) take the value
function commit(r,c,txt,alone){const cur=get(r,c),kind=typeof cur,L=alone?[[r,c]]:[[r,c],...[...H].map(k=>k.split(',').map(Number)).filter(([a,z])=>!(a===r&&z===c)&&typeof get(a,z)===kind)];
 snap();let n=0;L.forEach(([a,z])=>{n+=put(a,z,txt)});if(!n){undoS.pop();edit=null;render();return say('SpreadSheet: '+JSON.stringify(txt)+' is not a value for that cell')}
 edit=null;changed();render();say('SpreadSheet: set '+n+' cell(s) to '+txt)}
function fmt(v){return v===undefined?'':typeof v==='number'?String(+v.toFixed(4)):typeof v==='boolean'?(v?'True':'False'):String(v)}
function render(){if(!shown54(b))return;tbl.innerHTML='';const hr=el('tr'),corner=el('th','','');corner.title='Highlight every cell';corner.onclick=()=>{H.clear();rows.forEach((_,r)=>cols.forEach((_,c)=>{if(get(r,c)!==undefined)H.add(r+','+c)}));render()};hr.append(corner);
 cols.forEach((C,c)=>{const th=el('th','',C.label);th.title=C.key;th.dataset.c54=c;th.onclick=e=>{if(!e.ctrlKey)H.clear();rows.forEach((_,r)=>{if(get(r,c)!==undefined)H.add(r+','+c)});anchor=[0,c];render()};hr.append(th)});tbl.append(hr);
 rows.forEach((R,r)=>{const tr=el('tr'),th=el('th','rh54',R.label);th.dataset.r54=r;th.title='Click: highlight the row. Right-click: select '+R.o.name+' in the scene (Shift adds)';
  th.onclick=e=>{if(!e.ctrlKey)H.clear();cols.forEach((_,c)=>{if(get(r,c)!==undefined)H.add(r+','+c)});anchor=[r,0];render()};
  th.oncontextmenu=e=>{e.preventDefault();if(!objs.includes(R.o))return;setSel(e.shiftKey?[...sels.filter(o=>o!==R.o),R.o]:[R.o]);changed();say('SpreadSheet: selected '+sels.map(o=>o.name).join(', '))};tr.append(th);
  cols.forEach((C,c)=>{const v=get(r,c),k=r+','+c,td=el('td',v===undefined?'x54':H.has(k)?'h54':'');td.dataset.k54=k;
   if(edit&&edit[0]===r&&edit[1]===c){const i=el('input');i.value=fmt(v);i.id='ss54in';let done=0;const fin=ok=>{if(done)return;done=1;if(ok)commit(r,c,i.value,edit&&edit[2]);else{edit=null;render()}};
    i.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')fin(1);else if(e.key==='Escape')fin(0)});i.addEventListener('blur',()=>fin(0));td.append(i)}
   else td.textContent=fmt(v);
   if(v!==undefined){td.onmousedown=e=>{if(edit)return;e.preventDefault();
     if(e.button!==0){edit=[r,c,1];render();return}
     if(e.shiftKey&&anchor){const r0=Math.min(anchor[0],r),r1=Math.max(anchor[0],r),c0=Math.min(anchor[1],c),c1=Math.max(anchor[1],c);for(let a=r0;a<=r1;a++)for(let z=c0;z<=c1;z++)if(get(a,z)!==undefined)H.add(a+','+z);render();return}
     if(e.ctrlKey){H.has(k)?H.delete(k):H.add(k);anchor=[r,c];render();return}
     if(H.has(k)){edit=[r,c,0];render();return}H.clear();H.add(k);anchor=[r,c];render()};td.oncontextmenu=e=>e.preventDefault()}
   tr.append(td)});tbl.append(tr)});
 {const i=tbl.querySelector('#ss54in');if(i){i.focus();i.select()}}
 if(!rows.length){const tr=el('tr'),td=el('td','',sels.length?'(no rows: the query found nothing on the selection)':'(select objects, then Execute)');td.colSpan=cols.length+1;tr.append(td);tbl.append(tr)}}
function open(){build();b.style.display='flex';execute()}
return{open,execute,render,commit,query(q){build();qs.value=q;execute()},get rows(){return rows.map(R=>R.label)},get cols(){return cols.map(C=>C.key)},get H(){return [...H].sort()},
 cell:(r,c)=>get(r,c),get shown(){return shown54(b)},get editing(){return edit},reset(){H.clear();anchor=null;edit=null;rows=[];cols=[];if(qs)qs.value='Object_Xfo_Selected'}}})();
unv54('SpreadSheet','two queries are offered (local SRT of the selected objects, as in the SDK\'s query example, and the selected objects\' properties); right-click on a row heading selects the element directly (Softimage opens a menu with Select Item)');
K40('View Shortcuts','SpreadSheet',()=>SS54.open());

KEYS.push('Alt+7 texture editor (UVs of the current projection: click / drag to select sample points, drag to move them, U/V boxes), Ctrl+] / Ctrl+[ next / previous OGL projection, Ctrl+7 material manager (highlight, Assign, double-click to rename), Alt+3 spreadsheet (click a highlighted cell to edit; Enter sets every highlighted cell), M in the explorer: materials');
