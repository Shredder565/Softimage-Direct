import os
SRC=os.environ.get('AI_SRC','/home/claude/preview-src')+'/'
OUT=os.environ.get('AI_OUT','/home/claude/afterimage.html')
e=open('/tmp/audit/engine.js').read()
def rep(a,b):
    global e
    assert a in e, a[:70]
    e=e.replace(a,b)
rep("let objs=[],sel=null,tool='select',comp='object',hot=-1,undoS=[],redoS=[];","let objs=[],sel=null,sels=[],cs=new Set(),tool='select',comp='object',hot=-1,undoS=[],redoS=[],picking=null,axm=[1,1,1],immed=false;\nconst on=t=>[...document.querySelectorAll('#right button')].some(b=>b.textContent===t&&b.classList.contains('on'));\nfunction setSel(l){sels=l.filter(Boolean);sel=sels[sels.length-1]||null;cs.clear();hot=-1}")
rep("const state=()=>JSON.stringify({objs,sel:objs.indexOf(sel)});","const state=()=>JSON.stringify({objs,sel:sels.map(o=>objs.indexOf(o))});")
rep("objs=d.objs;sel=objs[d.sel]||null;changed()","objs=d.objs;setSel(d.sel.map(i=>objs[i]));changed()")
rep("objs.push(o);sel=o;changed();say('Created '","objs.push(o);setSel([o]);changed();say('Created '")
rep("const isMesh=o=>o&&['polymsh','surfmsh','implicit'].includes(o.kind)&&o.f.length&&!o.open;","const isMesh=o=>o&&['polymsh','surfmsh','implicit'].includes(o.kind)&&o.f.length&&!o.open;\nconst kids=o=>objs.filter(x=>x.parent===o.name);")
rep("sel.stack.push({k:n,p});dirty(sel);changed();say(label+' on '+sel.name+': '+DEFS[n].params.map(d=>d.id+'='+d.v).join(', '))}","sel.stack.push({k:n,p});dirty(sel);if(immed){sel.v=ev(sel);sel.stack=[];dirty(sel)}changed();say(label+' on '+sel.name+(immed?' (immediate mode: applied and frozen)':': '+DEFS[n].params.map(d=>d.id+'='+d.v).join(', ')))}")
# subdivide respects polygon selection
rep("sel.f.forEach(l=>{const n=l.length,c=v.length;v.push([0,1,2].map(k=>l.reduce((s,i)=>s+v[i][k],0)/n));const e=l.map((a,i)=>m(a,l[(i+1)%n]));l.forEach((a,i)=>f.push([a,e[i],c,e[(i+n-1)%n]]))});",
    "const pick=comp==='polygon'&&cs.size?cs:null,rest=[];sel.f.forEach((l,fi)=>{if(pick&&!pick.has(fi)){rest.push(l);return}const n=l.length,c=v.length;v.push([0,1,2].map(k=>l.reduce((s,i)=>s+v[i][k],0)/n));const e=l.map((a,i)=>m(a,l[(i+1)%n]));l.forEach((a,i)=>f.push([a,e[i],c,e[(i+n-1)%n]]))});\n rest.forEach(l=>{const g=[];l.forEach((a,i)=>{const b=l[(i+1)%l.length],k=a<b?a+'_'+b:b+'_'+a;g.push(a);if(mid.has(k))g.push(mid.get(k))});f.push(g)});cs.clear();")
rep("function freeze(){if(!need(0))return;snap();sel.v=ev(sel);sel.stack=[];dirty(sel);changed();say('Froze the operator stack of '+sel.name)}","function freeze(){if(!need(0))return;snap();sels.forEach(o=>{o.v=ev(o);o.stack=[];dirty(o)});changed();say('Froze the operator stack of '+sels.map(o=>o.name).join(', '))}")
rep("function del(){if(!need(0))return;snap();const n=sel.name;objs=objs.filter(o=>o!==sel);sel=null;changed();say('Deleted '+n)}","function del(){if(!need(0))return;if(comp!=='object'&&cs.size)return delComp();snap();const n=sels.map(o=>o.name);objs=objs.filter(o=>!sels.includes(o));objs.forEach(o=>{if(n.includes(o.parent))o.parent=null;if(o.members)o.members=o.members.filter(m=>!n.includes(m))});setSel([]);changed();say('Deleted '+n.join(', '))}")
rep("if(t==='tweak'){comp='point';setComp()}","picking=null;hot=-1;if(t==='tweak'){cs.clear();setComp()}")
rep("function world(o){const R=rotM(o);return p=>{const q=R([p[0]*o.scl[0],p[1]*o.scl[1],p[2]*o.scl[2]]);return[q[0]+o.pos[0],q[1]+o.pos[1],q[2]+o.pos[2]]}}",
    "function world(o,d=0){const R=rotM(o),po=d<20&&o.parent&&objs.find(x=>x.name===o.parent),PW=po?world(po,d+1):null;return p=>{const q=R([p[0]*o.scl[0],p[1]*o.scl[1],p[2]*o.scl[2]]),r=[q[0]+o.pos[0],q[1]+o.pos[1],q[2]+o.pos[2]];return PW?PW(r):r}}")
# cmd additions
rep(" if(/^Edit/.test(P)){if(n==='undo')return undo;if(n==='redo')return redo;if(n==='delete selected')return del;if(n==='duplicate single'||n==='duplicate')return dup}",
    " if(/^Edit/.test(P)){if(n==='undo')return undo;if(n==='redo')return redo;if(n==='delete selected')return del;if(n==='duplicate single'||n==='duplicate')return dup;if(n==='select all')return()=>{setSel(objs.slice());changed();say('Selected all '+objs.length+' objects')}}\n"
    " if(/Modify > Poly\\. Mesh$/.test(P)){const m={'extrude along normal':()=>extrude(1,0,'n'),'extrude along axis':()=>extrude(1,0),'inset polygons':()=>extrude(0,.2),'duplicate polygons':()=>extrude(.5,0,null,1),'delete components':delComp,'invert polygons':invert,'collapse components':collapse,'symmetrize polygons':symmetrize}[n];if(m)return m}\n"
    " if(/Create > (Poly|Surf)\\. Mesh$/.test(P)){const k=/Poly/.test(P)?'polymsh':'surfmsh';if(n==='merge'&&k==='polymsh')return merge;if(n==='extrusion along axis')return()=>fromCurve(k,0);if(n==='revolution around axis')return()=>fromCurve(k,1)}\n"
    " if(/Modify > Curve$/.test(P)){if(n==='inverse')return()=>curveOp(0);if(n==='open/close')return()=>curveOp(1)}\n"
    " if(/Get > Material$/.test(P)&&MAT[n])return()=>material(label,MAT[n]);\n"
    " if(/Create > Model$/.test(P)&&n==='new model')return()=>group('Model');")
# pick + views: replace cam identity
e=e.replace("v===cam","v.n==='Camera'")
rep("function proj(v,w,h){if(v.n==='Camera'){","function proj(v,w,h){if(v.n==='Camera'){const cy0=C(yaw),sy0=S(yaw),cp0=C(pitch),sp0=S(-pitch);")
rep("right:[cy,0,sy],up:[sy*sp,cp,-cy*sp],k:dist/f,axis:1}}","right:[cy,0,sy],up:[sy*sp,cp,-cy*sp],k:dist/f,axis:1,D:p=>p[1]*sp0+(-p[0]*sy0+p[2]*cy0)*cp0+dist}}")
rep("k:1/s,axis:{Top:1,Front:2,Right:0}[v.n]}}","k:1/s,axis:{Top:1,Front:2,Right:0}[v.n],D:p=>-p[{Top:1,Front:2,Right:0}[v.n]]}}")
# mouse handlers: replace from 'let drag=null;' to 'function draw(){'
a=e.index("let drag=null;"); b=e.index("function draw(){")
mouse=r'''let drag=null;
function pickEdge(v,x,y){const w=v.c.clientWidth,h=v.c.clientHeight,{P}=proj(v,w,h),W=world(sel),pv=ev(sel).map(p=>P(W(p)));let best=-1,bd=7;edges(sel).forEach(([a,b],i)=>{const A=pv[a],B=pv[b];if(!A||!B)return;
  const dx=B[0]-A[0],dy=B[1]-A[1],t=Math.max(0,Math.min(1,((x-A[0])*dx+(y-A[1])*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(x-A[0]-t*dx,y-A[1]-t*dy);if(d<bd){bd=d;best=i}});return best}
function pickFace(v,x,y){if(!isMesh(sel))return-1;const w=v.c.clientWidth,h=v.c.clientHeight,{P,D}=proj(v,w,h),W=world(sel),wv=ev(sel).map(W),pv=wv.map(P);let best=-1,bd=1e9;
 sel.f.forEach((l,fi)=>{let inside=false;for(let i=0,j=l.length-1;i<l.length;j=i++){const A=pv[l[i]],B=pv[l[j]];if(!A||!B)return;if((A[1]>y)!==(B[1]>y)&&x<(B[0]-A[0])*(y-A[1])/(B[1]-A[1])+A[0])inside=!inside}
  if(inside){const d=l.reduce((s,i)=>s+D(wv[i]),0)/l.length;if(d<bd){bd=d;best=fi}}});return best}
function twPick(v,x,y,go){if(comp==='object'){const o=pickObj(v,x,y)||pickObjFace(v,x,y);if(!o)return-1;if(go&&o!==sel){setSel([o]);changed()}return go||o===sel?0:-1}
 const f=comp==='point'?pickVert:comp==='edge'?pickEdge:pickFace;let i=sel?f(v,x,y):-1;if(i<0&&go){const o=pickObj(v,x,y)||pickObjFace(v,x,y);if(o&&o!==sel){setSel([o]);changed();i=f(v,x,y)}}return i}
function twIds(i){return new Set(comp==='point'?[i]:comp==='edge'?edges(sel)[i]||[]:comp==='polygon'?sel.f[i]||[]:[])}
function hl(){return tool==='tweak'&&hot>=0&&comp!=='object'?new Set([...cs,hot]):cs}
function cverts(){const s=new Set();if(!sel)return s;if(comp==='point')cs.forEach(i=>s.add(i));else if(comp==='edge')cs.forEach(i=>{const e=edges(sel)[i];if(e){s.add(e[0]);s.add(e[1])}});else if(comp==='polygon')cs.forEach(i=>(sel.f[i]||[]).forEach(j=>s.add(j)));return s}
function spread(o,ids,fn){const done=new Set(ids),base=[...ids].map(i=>o.v[i].slice());ids.forEach(i=>{o.v[i]=fn(o.v[i],1)});
 if(on('Prop')){const PR=window.propR||3;o.v.forEach((p,i)=>{if(done.has(i))return;const d=Math.min(...base.map(b=>Math.hypot(p[0]-b[0],p[1]-b[1],p[2]-b[2])));if(d<PR)o.v[i]=fn(p,(1-d/PR)**2)})}
 if(on('Sym')){[...ids].forEach((i,n)=>{const b=base[n],j=o.v.findIndex((p,k)=>!done.has(k)&&Math.abs(p[0]+b[0])<1e-3&&Math.abs(p[1]-b[1])<1e-3&&Math.abs(p[2]-b[2])<1e-3);if(j>=0&&Math.abs(b[0])>1e-3){const q=fn([-o.v[j][0],o.v[j][1],o.v[j][2]],1);o.v[j]=[-q[0],q[1],q[2]]}})}dirty(o)}
function frameDelta(o,wd){const ref=[...document.querySelectorAll('[data-grp=ref]')].find(b=>b.classList.contains('on'))?.textContent||'Global';
 if(ref==='View')return wd;if(ref==='Local'){const l=toLocal({rot:o.rot,scl:[1,1,1]},wd).map((x,k)=>x*axm[k]),R=rotM(o);return R(l)}
 const m=axm.slice();if(ref==='Plane'||ref==='Ref')m[1]=0;return wd.map((x,k)=>x*m[k])}
V.forEach(v=>{v.c.oncontextmenu=e=>e.preventDefault();
 v.c.onmousedown=e=>{V.forEach(q=>q.d.classList.remove('act'));v.d.classList.add('act');drag={v,x:e.clientX,y:e.clientY,moved:0,orbit:e.button===2||e.altKey,vi:tool==='tweak'&&!e.altKey&&e.button===0&&!navKey?twPick(v,e.offsetX,e.offsetY,1):-1,snapped:0};if(tool==='tweak'){hot=comp==='object'?-1:drag.vi;draw()}};
 v.c.addEventListener('mousemove',e=>{if(drag||tool!=='tweak')return;const h=comp==='object'?-1:twPick(v,e.offsetX,e.offsetY);if(h!==hot){hot=h;draw()}});
 v.c.onwheel=e=>{e.preventDefault();const k=e.deltaY>0?1.1:.9;if(v.n==='Camera')dist=Math.max(4,Math.min(160,dist*k));else v.zoom/=k;draw()}});
window.onmousemove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;const v=drag.v,pr=proj(v,v.c.clientWidth,v.c.clientHeight);
 const wd=[0,1,2].map(k=>(pr.right[k]*dx-pr.up[k]*dy)*pr.k),once=()=>{if(!drag.snapped){snap();drag.snapped=1}};
 if(drag.orbit||(!sel||tool==='select'||(tool==='tweak'&&drag.vi<0))){if(v.n==='Camera'){yaw+=dx*.008;pitch=Math.max(-1.5,Math.min(1.5,pitch+dy*.008));draw()}return}
 if(tool==='tweak'&&comp==='object'){once();sels.forEach(o=>o.pos=o.pos.map((x,k)=>x+wd[k]));fields();draw();return}
 if(tool==='tweak'){once();const d=toLocal(sel,wd);spread(sel,twIds(drag.vi),(p,w)=>[p[0]+d[0]*w,p[1]+d[1]*w,p[2]+d[2]*w]);draw();return}
 once();const one=axm.reduce((s,x)=>s+x,0)===1?axm.indexOf(1):pr.axis,ids=comp!=='object'?cverts():new Set();
 if(ids.size){const o=sel,c=[0,1,2].map(k=>[...ids].reduce((s,i)=>s+o.v[i][k],0)/ids.size);
  if(tool==='t'){const d=toLocal(o,frameDelta(o,wd));spread(o,ids,(p,w)=>[p[0]+d[0]*w,p[1]+d[1]*w,p[2]+d[2]*w])}
  else if(tool==='r'){const a=dx*.6*Math.PI/180*(one===1?-1:1),[u,w2]=[0,1,2].filter(k=>k!==one);spread(o,ids,(p,w)=>{const q=p.slice(),A=a*w,x=p[u]-c[u],y=p[w2]-c[w2];q[u]=c[u]+x*C(A)-y*S(A);q[w2]=c[w2]+x*S(A)+y*C(A);return q})}
  else{const k=1+dx*.01;spread(o,ids,(p,w)=>p.map((x,i)=>axm[i]?c[i]+(x-c[i])*(1+(k-1)*w):x))}draw();return}
 const cog=on('COG')&&sels.length>1,cc=[0,1,2].map(k=>sels.reduce((s,o)=>s+o.pos[k],0)/sels.length);
 sels.forEach(o=>{if(tool==='t'){const d=frameDelta(o,wd);o.pos=o.pos.map((x,k)=>x+d[k]);if(on('Center')){const l=toLocal(o,d);o.v=o.v.map(p=>[p[0]-l[0],p[1]-l[1],p[2]-l[2]]);dirty(o)}if(on('ChldComp'))kids(o).forEach(c=>c.pos=c.pos.map((x,k)=>x-d[k]))}
  else if(tool==='r'){o.rot[one]+=dx*.6;if(cog){const a=dx*.6*Math.PI/180*(one===1?-1:1),[u,w2]=[0,1,2].filter(k=>k!==one),x=o.pos[u]-cc[u],y=o.pos[w2]-cc[w2];o.pos[u]=cc[u]+x*C(a)-y*S(a);o.pos[w2]=cc[w2]+x*S(a)+y*C(a)}}
  else if(tool==='s'){const k=1+dx*.01;o.scl=o.scl.map((x,i)=>axm[i]?Math.max(.01,x*k):x);if(cog)o.pos=o.pos.map((x,i)=>cc[i]+(x-cc[i])*k)}});fields();draw()};
window.onmouseup=e=>{if(!drag)return;const d=drag;drag=null;const r=d.v.c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 if(d.moved<4&&e.button===0&&tool==='tweak'&&d.vi>=0&&comp!=='object'){const i=d.vi;if(!e.shiftKey&&!e.ctrlKey)cs.clear();cs.has(i)&&e.shiftKey?cs.delete(i):cs.add(i);say(cs.size+' '+comp+(cs.size===1?'':'s')+' selected on '+sel.name);draw();return}
 if(d.moved<4&&e.button===0&&!(tool==='tweak'&&d.vi>=0)){
  if(picking==='parent'){const o=pickObj(d.v,x,y);if(o&&o!==sel&&sel){snap();const W=world(o)([0,0,0]),PW=world(sel)([0,0,0]);o.parent=sel.name;o.pos=o.pos.map((_,k)=>W[k]-PW[k]);changed();say(o.name+' is now a child of '+sel.name+'. Pick another, or press Esc')}else say('Pick an object to make it a child of '+(sel?sel.name:'the selection'));return}
  if(comp!=='object'&&sel&&tool!=='tweak'){const i=comp==='point'?pickVert(d.v,x,y):comp==='edge'?pickEdge(d.v,x,y):pickFace(d.v,x,y);
   if(i>=0){if(!e.shiftKey&&!e.ctrlKey)cs.clear();cs.has(i)&&e.shiftKey?cs.delete(i):cs.add(i);say(cs.size+' '+comp+(cs.size===1?'':'s')+' selected on '+sel.name);draw();return}
   if(cs.size&&!e.shiftKey){cs.clear();say('Component selection cleared');draw();return}}
  const o=pickObj(d.v,x,y);if(e.shiftKey&&o){setSel(sels.includes(o)?sels.filter(q=>q!==o):[...sels,o]);changed();say(sels.length+' objects selected')}
  else if(o!==sel||sels.length>1){setSel([o]);changed();say(o?'Selected '+o.name:'Nothing selected')}}
 else if(d.snapped){if(on('ON')){if(tool==='t'&&comp==='object'&&on('#')){sels.forEach(o=>o.pos=o.pos.map(Math.round));say('Snapped to the grid')}
   if(tool==='tweak'&&comp==='point'&&on('•')&&d.vi>=0){const W=world(sel),me=W(ev(sel)[d.vi]);let best=null,bd=.7;objs.forEach(o=>{const Wo=world(o);ev(o).forEach((p,i)=>{if(o===sel&&i===d.vi)return;const q=Wo(p),dd=Math.hypot(q[0]-me[0],q[1]-me[1],q[2]-me[2]);if(dd<bd){bd=dd;best=q}})});
    if(best){const l=toLocal(sel,best.map((x,k)=>x-me[k])),p=sel.v[d.vi];sel.v[d.vi]=[p[0]+l[0],p[1]+l[1],p[2]+l[2]];dirty(sel);say('Snapped to a point')}}}
  if(document.querySelector('#bot [data-tog]').classList.contains('on')&&comp==='object'&&tool!=='tweak')setKey(1);changed();if(tool==='tweak')say(comp==='object'?'Moved '+sel.name:'Moved '+comp+' '+d.vi+' of '+sel.name)}};
'''
e=e[:a]+mouse+e[b:]
# draw: objects part with display modes, hidden, comps
a=e.index(" objs.forEach(o=>{const W=world(o),pv=ev(o).map(p=>P(W(p)));g.strokeStyle=o===sel?'#fff'"); b=e.index(" [['#d04040',[1,0,0]]")
drawobjs=r''' const mode=v.mode||'Wireframe',vis=objs.filter(o=>!o.hidden),data=new Map(vis.map(o=>{const W=world(o),wv=ev(o).map(W);return[o,{wv,pv:wv.map(P)}]}));
 if(mode!=='Wireframe'){const F=[];vis.forEach(o=>{if(!isMesh(o))return;const{wv,pv}=data.get(o);o.f.forEach(l=>{if(l.some(i=>!pv[i]))return;const q=[0,0,0];for(let i=0;i<l.length;i++){const a=wv[l[i]],b=wv[l[(i+1)%l.length]];q[0]+=(a[1]-b[1])*(a[2]+b[2]);q[1]+=(a[2]-b[2])*(a[0]+b[0]);q[2]+=(a[0]-b[0])*(a[1]+b[1])}
   const n=Math.hypot(...q)||1,lit=.35+.65*Math.abs((q[0]*.35+q[1]*.8+q[2]*.48)/n);F.push({d:l.reduce((s,i)=>s+D(wv[i]),0)/l.length,p:l.map(i=>pv[i]),c:o.color||[154,163,173],lit})})});
  F.sort((a,b)=>b.d-a.d).forEach(f=>{g.beginPath();f.p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fillStyle=mode==='Hidden Line Removal'?'#6e6e6e':'rgb('+f.c.map(x=>Math.round(x*(mode==='Constant'?1:f.lit))).join(',')+')';g.fill();
   if(mode!=='Shaded'){g.strokeStyle=mode==='Constant'?'rgba(0,0,0,.25)':'#101010';g.stroke()}})}
 vis.forEach(o=>{const{pv}=data.get(o),S_=sels.includes(o);if(mode==='Hidden Line Removal'&&isMesh(o)&&!S_)return;if((mode==='Shaded'||mode==='Constant')&&isMesh(o)&&!S_)return;
  g.strokeStyle=S_?(o===sel?'#fff':'#d8d8d8'):({null:'#0a5a0a',camera:'#1a1a8a',light:'#8a6a00',lattice:'#5a2a7a',crvlist:'#0b0b0b',implicit:'#4a1010',group:'#333'})[o.kind]||'#101010';g.globalAlpha=S_&&mode!=='Wireframe'&&isMesh(o)?.55:1;g.beginPath();
  edges(o).forEach(([a,b])=>{const A=pv[a],B=pv[b];if(A&&B){g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1])}});g.stroke();g.globalAlpha=1;
  if(o===sel&&comp==='polygon'&&hl().size){g.fillStyle='rgba(255,60,40,.5)';hl().forEach(fi=>{const l=o.f[fi];if(!l||l.some(i=>!pv[i]))return;g.beginPath();l.forEach((i,k)=>k?g.lineTo(pv[i][0],pv[i][1]):g.moveTo(pv[i][0],pv[i][1]));g.closePath();g.fill()})}
  if(o===sel&&comp==='edge'&&hl().size){g.strokeStyle='#ff3020';g.lineWidth=2;g.beginPath();hl().forEach(i=>{const e2=edges(o)[i];if(!e2)return;const A=pv[e2[0]],B=pv[e2[1]];if(A&&B){g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1])}});g.stroke();g.lineWidth=1}
  if(o===sel&&(comp==='point'||(v.show&&v.show.Points))){pv.forEach((q,i)=>{if(!q)return;const hit=comp==='point'&&((tool==='tweak'&&i===hot)||cs.has(i));g.fillStyle=hit?'#ff3020':'#2b63ff';const s=hit?3:2;g.fillRect(q[0]-s,q[1]-s,2*s+1,2*s+1)})}
  if(v.show&&v.show.Names&&o.v.length){const q=P(world(o)([0,0,0]));if(q){g.fillStyle='#fff';g.font='10px sans-serif';g.fillText(o.name,q[0]+5,q[1]-5)}}});
 if(v.show&&v.show.Axes===false)return;
'''
e=e[:a]+drawobjs+e[b:]
rep("const g=c.getContext('2d'),{P,right,up}=proj(v,w,h);","const g=c.getContext('2d'),{P,right,up,D}=proj(v,w,h);")
rep(" g.lineWidth=1;g.strokeStyle='#5e5e5e';g.beginPath();const G=v.n==='Camera'?20:10;"," g.lineWidth=1;g.strokeStyle=v.show&&v.show.Grid===false?'transparent':'#5e5e5e';g.beginPath();const G=v.n==='Camera'?20:10;")
rep("g.stroke();g.strokeStyle='#2c2c2c';g.beginPath();","g.stroke();g.strokeStyle=v.show&&v.show.Grid===false?'transparent':'#2c2c2c';g.beginPath();")
# key ticks on timeline
rep(" const x=6+(w-12)*(frame-1)/99;g.strokeStyle='#d43a2a'"," if(sel&&sel.keys)Object.keys(sel.keys).forEach(f=>{g.fillStyle='#e8a23a';g.fillRect(6+(w-12)*(f-1)/99-1,12,3,8)});\n const x=6+(w-12)*(frame-1)/99;g.strokeStyle='#d43a2a'")
# pickObj skip hidden
rep("let best=null,bd=7;objs.forEach(o=>{const W=world(o),pv=ev(o).map(p=>P(W(p)));","let best=null,bd=7;objs.forEach(o=>{if(o.hidden)return;const W=world(o),pv=ev(o).map(p=>P(W(p)));")
e+=open('/tmp/audit/engine2.js').read()+open('/tmp/audit/engine3.js').read()+open('/tmp/audit/engine4.js').read()+open('/tmp/audit/engine5.js').read()+open(SRC+'engine6.js').read().replace('__MODELS__',open(SRC+'models.json').read()).replace('__FONT__',open(SRC+'font.json').read())+open(SRC+'engine7.js').read()+open(SRC+'engine8.js').read()+open(SRC+'engine9.js').read()+open(SRC+'engine10.js').read()+''.join(open(SRC+f).read() for f in ('engine11.js','engine12.js','engine13.js','engine14.js','engine15.js','engine16.js','engine17.js') if os.path.exists(SRC+f))
s=open('/home/claude/afterimage.html').read()
a=s.index("let yaw="); b=s.index("function setFrame(")
s=s[:a]+e.replace('__DEFS__',open('/tmp/audit/defs.json').read())+s[b:]
def reps(a,b):
    global s
    if a not in s:
        return
    s=s.replace(a,b)
reps("function setFrame(f){frame=Math.max(1,Math.min(100,Math.round(f)));$('#frame').value=frame;$('#sf').textContent='frame '+frame;draw()}","function setFrame(f){frame=Math.max(1,Math.min(100,Math.round(f)));$('#frame').value=frame;$('#sf').textContent='frame '+frame;applyAnim();fields();draw()}")
reps("playing=setInterval(()=>setFrame(frame>=100?1:frame+1),33)","playing=setInterval(()=>{const[a,b]=range();if(frame>=b){if(loop)setFrame(a);else play(false)}else setFrame(frame+1)},33)")
reps("document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>({first:()=>setFrame(1),","document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>({first:()=>setFrame(range()[0]),")
reps("last:()=>setFrame(100)})","last:()=>setFrame(range()[1])})")
reps('<button class="rec">Group</button>','<button>Group</button>'); reps('<button class="rec">Clusters</button>','<button>Clusters</button>'); reps('<button class="rec">Sym</button>','<button data-tog>Sym</button>')
reps('<button class="rec">ChldComp</button>','<button data-tog>ChldComp</button>'); reps('<button class="rec">Immed</button>','<button data-tog>Immed</button>')
reps('<button class="t">◂</button><button class="t">▸</button><button style="width:36px">Key</button>','<button class="t" id="pk">◂</button><button class="t" id="nk">▸</button><button style="width:36px" id="key">Key</button>')
reps('<button class="mb" style="width:64px;flex:none">Playback</button>','<button class="mb" id="pbm" style="width:64px;flex:none">Playback</button>')
reps('<button class="mb" style="width:70px;flex:none">Animation</button>','<button class="mb" id="anm" style="width:70px;flex:none">Animation</button>')
reps("</style>",".xyz i{cursor:pointer} .xyz i.off{opacity:.3} .mem.on{background:var(--accent)} #exp{position:absolute;right:120px;top:60px;z-index:7;background:var(--base);border:1px solid var(--accent);border-radius:3px;min-width:200px;max-height:70vh;overflow-y:auto;box-shadow:0 4px 14px #0009;display:none}\n#exp h4{margin:0;background:var(--header);color:var(--onh);padding:3px 6px;display:flex} #exp h4 span{flex:1} #exp div.o{padding:2px 8px;cursor:pointer;white-space:nowrap} #exp div.o:hover{background:var(--hover)} #exp div.o.s{background:var(--select,#e8a23a);color:var(--ona)} #exp small{opacity:.6}\n#alt{padding:6px;display:none;overflow-y:auto;flex:1} #alt label{display:flex;gap:4px;align-items:center;padding:1px 0} #alt b{color:var(--onh);display:block;margin:6px 0 2px}\n</style>")
reps('<div id="ppg"></div>','<div id="ppg"></div><div id="exp"></div>')
reps("new ResizeObserver(draw).observe($('#views'));prim('Sphere','polymsh',1);undoS=[];setTool('select');","new ResizeObserver(draw).observe($('#views'));wire();prim('Sphere','polymsh',1);undoS=[];setTool('select');")
i=s.index('<div id="note">'); j=s.index('</div>',i)
s=s[:i]+'<div id="note">Preview of AfterImage 0.47. Every button on this screen now responds. In menus, an amber dot means the entry works here; dimmed entries work in AfterImage but are not built into the preview; italic ones are recorded only. Shift-click adds to the selection. Keys: V move, C rotate, X scale, M tweak, Space select, T / E / Y points / edges / polygons, K key, Delete, Ctrl+Z, Ctrl+D. Click to hide.'+s[j:]
if 'DATA.modules.Simulate]=[' not in s:
    reps('// cascading menus:','[DATA.modules.Animate,DATA.modules.Simulate]=[DATA.modules.Simulate,DATA.modules.Animate];\n// cascading menus:')
s=s.replace("wire();prim('Sphere'","wire();syncPass();prim('Sphere'") if 'syncPass();prim' not in s else s
open(OUT,'w').write(s)
