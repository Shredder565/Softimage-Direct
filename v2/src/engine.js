let yaw=.62,pitch=.42,dist=30,frame=1,playing=null;
const DEFS=__DEFS__;
DEFS.smooth={file:'C3DSmoothOp',params:[{id:'strength',name:'Strength',lo:0,hi:1,v:.5},{id:'repeat',name:'Repeat (AfterImage)',lo:1,hi:10,v:2,int:1}]};
DEFS.relax={file:'relax',params:[{id:'strength',name:'Strength',lo:0,hi:1,v:.5},{id:'repeat',name:'Repeat (AfterImage)',lo:1,hi:10,v:4,int:1}]};
// ---------------------------------------------------------------- scene
let objs=[],sel=null,tool='select',comp='object',hot=-1,undoS=[],redoS=[];
const CA=new WeakMap(),TAU=6.283185307,cam=V[1],C=Math.cos,S=Math.sin;
const state=()=>JSON.stringify({objs,sel:objs.indexOf(sel)});
function snap(){undoS.push(state());if(undoS.length>80)undoS.shift();redoS=[]}
function restore(s){const d=JSON.parse(s);objs=d.objs;sel=objs[d.sel]||null;changed()}
function undo(){if(!undoS.length)return say('Nothing to undo');redoS.push(state());restore(undoS.pop());say('Undo')}
function redo(){if(!redoS.length)return say('Nothing to redo');undoS.push(state());restore(redoS.pop());say('Redo')}
const uniq=b=>{let n=b,i=0;while(objs.some(o=>o.name===n))n=b+(++i);return n};
function uv(nu,nv,fn,wu,wv){const v=[],f=[],cu=wu?nu:nu+1,cv=wv?nv:nv+1;for(let j=0;j<cv;j++)for(let i=0;i<cu;i++)v.push(fn(i/nu,j/nv));
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)f.push([j*cu+i,j*cu+(i+1)%cu,((j+1)%cv)*cu+(i+1)%cu,((j+1)%cv)*cu+i]);return[v,f]}
function weld(v,f){const m=new Map(),nv=[],id=v.map(p=>{const k=p.map(x=>Math.round(x*1e4)).join(',');if(!m.has(k)){m.set(k,nv.length);nv.push(p)}return m.get(k)});
 return[nv,f.map(l=>l.map(i=>id[i]).filter((x,i,a)=>x!==a[(i+1)%a.length])).filter(l=>l.length>2)]}
function ring(nu,row,rev){const r=[];for(let i=0;i<nu;i++)r.push(row*nu+i);return rev?r.reverse():r}
const ICO=(()=>{const t=(1+Math.sqrt(5))/2,k=3.2/Math.hypot(1,t);return[[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(p=>p.map(x=>x*k)),
 [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]]]})();
function dual([v,f]){const c=f.map(l=>{const s=[0,0,0];l.forEach(i=>{for(let k=0;k<3;k++)s[k]+=v[i][k]/l.length});const n=3.2/Math.hypot(...s);return s.map(x=>x*n)});
 const nf=v.map((p,i)=>{const fs=f.map((l,j)=>l.includes(i)?j:-1).filter(j=>j>=0),n=p.map(x=>x/Math.hypot(...p)),a=Math.abs(n[1])<.9?[0,1,0]:[1,0,0];
  const u=[n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]],w=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
  const ang=j=>Math.atan2(c[j][0]*w[0]+c[j][1]*w[1]+c[j][2]*w[2],c[j][0]*u[0]+c[j][1]*u[1]+c[j][2]*u[2]);return fs.sort((x,y)=>ang(x)-ang(y))});return[c,nf]}
const MESH={
 Sphere:n=>weld(...uv(8*n,8*n,(u,v)=>{const a=u*TAU,b=(v-.5)*Math.PI;return[4*C(b)*C(a),4*S(b),4*C(b)*S(a)]},true,false)),
 Cube:n=>n>1?weld(...[0,1,2].flatMap(a=>[-1,1].map(sg=>uv(2*n,2*n,(u,v)=>{const q=[0,0,0];q[a]=sg*4;q[(a+1)%3]=(u-.5)*8;q[(a+2)%3]=(v-.5)*8;return q}))).reduce((A,[v,f])=>[A[0].concat(v),A[1].concat(f.map(l=>l.map(i=>i+A[0].length)))],[[],[]]))
   :[[[-4,-4,-4],[4,-4,-4],[4,-4,4],[-4,-4,4],[-4,4,-4],[4,4,-4],[4,4,4],[-4,4,4]],[[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]]],
 Cylinder:n=>{const nu=8*n,[v,f]=uv(nu,4*n,(u,w)=>[2*C(u*TAU),(w-.5)*4,2*S(u*TAU)],true,false);return[v,f.concat([ring(nu,0),ring(nu,4*n,true)])]},
 Cone:n=>{const nu=8*n,[v,f]=uv(nu,4*n,(u,w)=>[2*(1-w)*C(u*TAU),(w-.5)*4,2*(1-w)*S(u*TAU)],true,false);return weld(v,f.concat([ring(nu,0)]))},
 Disc:n=>uv(8*n,2*n,(u,w)=>[(1+3*w)*C(u*TAU),0,(1+3*w)*S(u*TAU)],true,false),
 Grid:n=>uv(8*n,8*n,(u,w)=>[(u-.5)*8,0,(w-.5)*8]),
 Torus:n=>uv(12*n,8*n,(u,w)=>{const r=3+C(w*TAU);return[r*C(u*TAU),S(w*TAU),r*S(u*TAU)]},true,true),
 Octahedron:()=>[[[3.2,0,0],[-3.2,0,0],[0,3.2,0],[0,-3.2,0],[0,0,3.2],[0,0,-3.2]],[[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]]],
 Tetrahedron:()=>[[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(p=>p.map(x=>x*1.85)),[[0,1,2],[0,3,1],[0,2,3],[1,3,2]]],
 Icosahedron:()=>ICO,Dodecahedron:()=>dual(ICO),Empty:()=>[[],[]]};
const line=(n,fn)=>{const v=[];for(let i=0;i<=n;i++)v.push(fn(i/n));return v};
const CRV={Circle:()=>[line(31,u=>[4*C(u*TAU*31/32),0,4*S(u*TAU*31/32)]),false],Arc:()=>[line(16,u=>[4*C(u*Math.PI),0,4*S(u*Math.PI)]),true],
 Spiral:()=>[line(72,u=>[(1+3*u)*C(u*TAU*3),u*4,(1+3*u)*S(u*TAU*3)]),true],Square:()=>[[[-4,0,-4],[4,0,-4],[4,0,4],[-4,0,4]],false]};
function add(o){snap();o={pos:[0,0,0],rot:[0,0,0],scl:[1,1,1],stack:[],...o,name:uniq(o.name)};objs.push(o);sel=o;changed();say('Created '+o.name+(o.note?' ('+o.note+')':''));return o}
function prim(label,kind,n){if(CRV[label]){const[v,open]=CRV[label]();return add({kind:kind==='implicit'?'implicit':'crvlist',name:label.toLowerCase(),v,f:[v.map((_,i)=>i)],open})}
 const[v,f]=MESH[label](n);add({kind,name:label==='Empty'?'polymsh':label.toLowerCase(),v,f,note:kind==='surfmsh'?'drawn as its hull lines':kind==='implicit'?'implicit shape, drawn as a wire':''})}
function icon(name,segs,pos,kind){const v=[],f=[];segs.forEach(s=>{f.push(s.map(p=>v.push(p)-1))});const o=add({kind,name,v,f,open:true});o.pos=pos;changed()}
const nullIcon=()=>icon('null',[[[-1,0,0],[1,0,0]],[[0,-1,0],[0,1,0]],[[0,0,-1],[0,0,1]]],[0,0,0],'null');
function lattice(){const s=[],g=[-4,0,4];for(const a of g)for(const b of g){s.push([[a,b,-4],[a,b,0],[a,b,4]],[[a,-4,b],[a,0,b],[a,4,b]],[[-4,a,b],[0,a,b],[4,a,b]])}icon('lattice',s,[0,0,0],'lattice')}
function camIcon(n){const b=[[-.6,-.4,0],[.6,-.4,0],[.6,.4,0],[-.6,.4,0]],t=[0,0,1.4];icon(n,[[...b,b[0]],[b[0],t,b[1]],[b[2],t,b[3]],[[-.6,-.4,1.4],[.6,-.4,1.4],[.6,.4,1.4],[-.6,.4,1.4],[-.6,-.4,1.4]]],[8,5,12],'camera')}
function lightIcon(n){const s=[];for(let i=0;i<6;i++){const a=i/6*Math.PI;s.push([[C(a)*.9,S(a)*.9,0],[-C(a)*.9,-S(a)*.9,0]])}s.push([[0,0,-.9],[0,0,.9]]);icon(n,s,[0,7,0],'light')}
// ---------------------------------------------------------------- evaluation
function edges(o){let c=CA.get(o)||{};CA.set(o,c);if(!c.e){const m=new Set();c.e=[];o.f.forEach(l=>{const n=l.length,end=o.open?n-1:n;for(let i=0;i<end;i++){const a=l[i],b=l[(i+1)%n],k=a<b?a+'_'+b:b+'_'+a;if(!m.has(k)){m.add(k);c.e.push([a,b])}}})}return c.e}
function normals(v,f){const n=v.map(()=>[0,0,0]);f.forEach(l=>{if(l.length<3)return;const q=[0,0,0];for(let i=0;i<l.length;i++){const a=v[l[i]],b=v[l[(i+1)%l.length]];q[0]+=(a[1]-b[1])*(a[2]+b[2]);q[1]+=(a[2]-b[2])*(a[0]+b[0]);q[2]+=(a[0]-b[0])*(a[1]+b[1])}const L=Math.hypot(...q)||1;l.forEach(i=>{for(let k=0;k<3;k++)n[i][k]+=q[k]/L})});
 return n.map(q=>{const d=Math.hypot(...q)||1;return q.map(x=>x/d)})}  // each polygon counts equally, as measured in the original
function rnd(seed){let x=seed*9301+49297;return()=>{x=(x*9301+49297)%233280;return x/233280*2-1}}
function applyOp(op,V0,o){const P=op.p,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];V0.forEach(q=>{for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],q[k]);hi[k]=Math.max(hi[k],q[k])}});
 const ax=Math.min(2,P.axis|0),[u,v]=[0,1,2].filter(k=>k!==ax),t=q=>(q[ax]-lo[ax])/Math.max(1e-9,hi[ax]-lo[ax]),R=rnd(P.seed||1);
 if(op.k==='smooth'||op.k==='relax'){let W=V0;const nb=V0.map(()=>[]);edges(o).forEach(([a,b])=>{nb[a].push(b);nb[b].push(a)});
  for(let it=0;it<(P.repeat|0||1);it++)W=W.map((q,i)=>nb[i].length?q.map((x,k)=>x+(nb[i].reduce((s,j)=>s+W[j][k],0)/nb[i].length-x)*P.strength):q);return W}
 const N=op.k==='push'?normals(V0,o.f):null,turn=(P.dir||0)*Math.PI/180,rot=(q,s)=>{const r=q.slice();r[u]=q[u]*C(turn)-s*q[v]*S(turn);r[v]=s*q[u]*S(turn)+q[v]*C(turn);return r};
 return V0.map((q0,i)=>{let q=q0;let r=q.slice();
  // Twist, Taper, Bulge and Shear follow the original (deformop.dll): the position along the axis, as a share of the
  // object's extent, is fed to a profile curve; the factory curves are in the install's operator presets.
  const ss=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},U=t(q),bz=(x,p)=>{let lo=0,hi=1;for(let i=0;i<40;i++){const u=(lo+hi)/2,w=1-u;if(p[0]*w*w*w+3*p[1]*u*w*w+3*p[2]*u*u*w+p[3]*u*u*u<x)lo=u;else hi=u}return(lo+hi)/2};
  if(op.k==='twist'){const a=P.angle*Math.PI/180*(P.dotwist===false?1:ss(U))*(ax===1?1:-1);r[u]=q[u]*C(a)-q[v]*S(a);r[v]=q[u]*S(a)+q[v]*C(a)}
  else if(op.k==='taper'||op.k==='bulge'){const pr=op.k==='taper'?-ss((U-.5)/.15):U<.5?ss(bz(U*100,[0,16.6667,29.1667,50])):1-ss(bz(U*100,[50,70.8333,83.3333,100])),k=1+P.ampl*pr;['defx','defy','defz'].forEach((d,i)=>{if(P[d])r[i]=q[i]*k})}
  else if(op.k==='shear'){const o2=P.ampl*Math.max(0,Math.min(1,U));['defx','defy','defz'].forEach((d,i)=>{if(P[d])r[i]=q[i]+o2})}
  else if(op.k==='bend'){// as the original: only the side above the centre bends (below it with Bend Bottom); the bent part follows an arc of
   // the given radius until Angle is used up and runs straight after that; radius 0 is a plain hinge; Direction turns the bend about the axis
   const rad=(ax+2)%3,rotAx=(p,a)=>{const i=(ax+1)%3,j=(ax+2)%3,o=p.slice();o[i]=p[i]*C(a)-p[j]*S(a);o[j]=p[i]*S(a)+p[j]*C(a);return o};
   if(P.bottom?q[ax]<0:q[ax]>0){const dr=(P.dir||0)*Math.PI/180,a=(P.angle||0)*Math.PI/180,p=rotAx(q,-dr),x=p[ax],y=p[rad],R0=P.radius==null?2:P.radius;
    if(!R0){p[ax]=x*C(a)-y*S(a);p[rad]=x*S(a)+y*C(a)}else{const Rs=a<0?-R0:R0,mx=Math.abs(a),th=Math.max(-mx,Math.min(mx,x/Rs)),left=x-Rs*th;p[ax]=(Rs-y)*S(th)+left*C(th);p[rad]=Rs-(Rs-y)*C(th)+left*S(th)}
    r=rotAx(p,dr)}}
  else if(op.k==='push'){for(let k=0;k<3;k++)r[k]=q[k]+N[i][k]*P.ampl}
  else if(op.k==='randomize'){r[0]+=R()*P.amplx;r[1]+=R()*P.amply;r[2]+=R()*P.amplz}
  ['defx','defy','defz'].forEach((d,k)=>{if(P[d]===false)r[k]=q0[k]});return r})}
function ev(o){let c=CA.get(o)||{};CA.set(o,c);if(!c.v){let v=o.v;o.stack.forEach(op=>v=applyOp(op,v,o));c.v=v}return c.v}
const dirty=o=>CA.delete(o);
function rotM(o){const[a,b,c]=o.rot.map(x=>x*Math.PI/180);return p=>{let[x,y,z]=p;[y,z]=[y*C(a)-z*S(a),y*S(a)+z*C(a)];[x,z]=[x*C(b)+z*S(b),-x*S(b)+z*C(b)];[x,y]=[x*C(c)-y*S(c),x*S(c)+y*C(c)];return[x,y,z]}}
function world(o){const R=rotM(o);return p=>{const q=R([p[0]*o.scl[0],p[1]*o.scl[1],p[2]*o.scl[2]]);return[q[0]+o.pos[0],q[1]+o.pos[1],q[2]+o.pos[2]]}}
function toLocal(o,d){const[a,b,c]=o.rot.map(x=>-x*Math.PI/180);let[x,y,z]=d;[x,y]=[x*C(c)-y*S(c),x*S(c)+y*C(c)];[x,z]=[x*C(b)+z*S(b),-x*S(b)+z*C(b)];[y,z]=[y*C(a)-z*S(a),y*S(a)+z*C(a)];return[x/o.scl[0],y/o.scl[1],z/o.scl[2]]}
// ---------------------------------------------------------------- commands
const isMesh=o=>o&&['polymsh','surfmsh','implicit'].includes(o.kind)&&o.f.length&&!o.open;
function need(mesh){if(!sel){say('Select an object first');return 0}if(mesh&&!isMesh(sel)){say(sel.name+' is not a mesh');return 0}return 1}
function deform(n,label){if(!need(0))return;snap();const p={};DEFS[n].params.forEach(d=>p[d.id]=d.v);sel.stack.push({k:n,p});dirty(sel);changed();say(label+' on '+sel.name+': '+DEFS[n].params.map(d=>d.id+'='+d.v).join(', '))}
function subdivide(){if(!need(1))return;snap();const v=sel.v.slice(),mid=new Map(),f=[];const m=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(!mid.has(k)){mid.set(k,v.length);v.push(v[a].map((x,i)=>(x+v[b][i])/2))}return mid.get(k)};
 sel.f.forEach(l=>{const n=l.length,c=v.length;v.push([0,1,2].map(k=>l.reduce((s,i)=>s+v[i][k],0)/n));const e=l.map((a,i)=>m(a,l[(i+1)%n]));l.forEach((a,i)=>f.push([a,e[i],c,e[(i+n-1)%n]]))});
 sel.v=v;sel.f=f;dirty(sel);changed();say('Subdivided '+sel.name+': '+f.length+' polygons')}
function triangulate(){if(!need(1))return;snap();sel.f=sel.f.flatMap(l=>l.slice(1,-1).map((b,i)=>[l[0],b,l[i+2]]));dirty(sel);changed();say('Triangulated '+sel.name+': '+sel.f.length+' triangles')}
function freeze(){if(!need(0))return;snap();sel.v=ev(sel);sel.stack=[];dirty(sel);changed();say('Froze the operator stack of '+sel.name)}
function del(){if(!need(0))return;snap();const n=sel.name;objs=objs.filter(o=>o!==sel);sel=null;changed();say('Deleted '+n)}
function dup(){if(!need(0))return;const o=JSON.parse(JSON.stringify(sel));o.name=sel.name.replace(/\d+$/,'');add(o)}
function setTool(t){tool=t;hot=-1;const lab={select:'↖',s:'s',r:'r',t:'t'}[t];document.querySelectorAll('[data-grp=tool]').forEach(b=>b.classList.toggle('on',b.textContent===lab));
 if(t==='tweak'){comp='point';setComp()}say({select:'Object Select Tool: click an object to select it; drag in the Camera view to orbit',t:'Translate Tool: drag in any view to move the selection (Alt-drag orbits)',r:'Rotate Tool: drag left / right to turn the selection about the view axis',s:'Scaling Tool: drag left / right to scale the selection',tweak:'Tweak Component Tool: drag a point of the selected object to move it'}[t]);draw()}
function setComp(){document.querySelectorAll('[data-grp=comp]').forEach(b=>b.classList.toggle('on',b.textContent.toLowerCase()===comp))}
function cmd(P,label){const n=label.toLowerCase().replace(/[. ]+$/,'');
 if(/Primitive > Polygon Mesh$/.test(P)&&MESH[label])return()=>prim(label,'polymsh',1);
 if(/Primitive > Surface$/.test(P)&&MESH[label])return()=>prim(label,'surfmsh',2);
 if(/Primitive > Implicit$/.test(P)&&(MESH[label]||CRV[label]))return()=>prim(label,'implicit',1);
 if(/Primitive > Curve$/.test(P)&&CRV[label])return()=>prim(label,'crvlist',1);
 if(/Primitive$/.test(P)&&label==='Null')return nullIcon;
 if(/Primitive$/.test(P)&&label==='Lattice')return lattice;
 if(/Primitive > Camera$/.test(P)&&n!=='more')return()=>camIcon(label.replace(/\s/g,'_'));
 if(/Primitive > Light$/.test(P)&&['infinite','light box','neon','point','spot','flat'].includes(n))return()=>lightIcon(label.replace(/\s/g,'_'));
 if(/Modify > Deform$/.test(P)&&DEFS[n])return()=>deform(n,label);
 if(/Modify > Component$/.test(P)&&(n==='tweak component tool'||n==='move point tool'))return()=>setTool('tweak');
 if(/Modify > Poly\. Mesh$/.test(P)&&(n==='subdivide polygons/edges'||n==='local subdivision refinement'))return subdivide;
 if(/Modify > Poly\. Mesh$/.test(P)&&n==='triangulate')return triangulate;
 if(/^Edit/.test(P)){if(n==='undo')return undo;if(n==='redo')return redo;if(n==='delete selected')return del;if(n==='duplicate single'||n==='duplicate')return dup}
 return null}
function act(P,label){const f=cmd(P,label);if(f){f();return 1}return 0}
// ---------------------------------------------------------------- property box and right-hand panel
function ppg(){const b=$('#ppg');b.innerHTML='';b.style.display=sel&&sel.stack.length?'block':'none';if(!sel)return;sel.stack.forEach((op,i)=>{const D=DEFS[op.k],h=el('h4');h.innerHTML='<span>'+sel.name+' : '+op.k[0].toUpperCase()+op.k.slice(1)+' ('+D.file.toLowerCase()+')</span>';
  const x=el('button','','Remove');x.onclick=()=>{snap();sel.stack.splice(i,1);dirty(sel);changed()};h.append(x);b.append(h);const o=sel,go=()=>{dirty(o);draw()};
  D.params.forEach(d=>{const r=el('div','r');r.append(el('label','',d.name));
   if(d.bool){const c=el('input');c.type='checkbox';c.checked=op.p[d.id]!==false;c.onchange=()=>{op.p[d.id]=c.checked;go()};r.append(c,el('span'))}
   else if(d.id==='axis'){const c=el('select');['X','Y','Z'].forEach((t,k)=>{const q=el('option','',t);q.value=k;c.append(q)});c.value=op.p.axis;c.onchange=()=>{op.p.axis=+c.value;go()};r.append(c,el('span'))}
   else{const lo=d.lo??(d.id==='seed'?1:-2),hi=d.hi??(d.id==='seed'?50:2),c=el('input'),nb=el('input'),st=d.int||d.id==='seed'?1:(hi-lo)/400;c.type='range';c.min=lo;c.max=hi;c.step=st;c.value=op.p[d.id];nb.type='number';nb.value=op.p[d.id];nb.step=st;
    const set=v=>{op.p[d.id]=+v;c.value=v;nb.value=Math.round(v*100)/100;go()};c.oninput=()=>set(c.value);nb.onchange=()=>set(nb.value);r.append(c,nb)}
   r.append(el('small','',d.id+(d.stated?' — starting value from your install':d.stated===false&&!d.bool&&d.id!=='seed'&&d.id!=='dir'?' — starting value is AfterImage\'s; your install states none':'')));b.append(r)})})}
const XF=[...R.querySelectorAll('.xyz input')],NAME=R.querySelectorAll('.body input.w');
const fmt=x=>String(Math.round(x*1000)/1000);
function fields(){XF.forEach((f,i)=>{if(document.activeElement!==f)f.value=sel?fmt(sel[['scl','rot','pos'][i/3|0]][i%3]):''});if(document.activeElement!==NAME[0])NAME[0].value=sel?sel.name:'';NAME[1].value=(sel?1:0)+' of '+objs.length}
XF.forEach((f,i)=>f.onchange=()=>{if(!sel)return;const x=parseFloat(f.value);if(isNaN(x))return fields();snap();sel[['scl','rot','pos'][i/3|0]][i%3]=x;changed()});
NAME[0].onchange=()=>{const t=NAME[0].value.trim();const o=objs.find(q=>q.name.toLowerCase()===t.toLowerCase());if(o){sel=o;changed();say('Selected '+o.name)}else if(sel&&t){snap();sel.name=uniq(t);changed();say('Renamed to '+sel.name)}};
R.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const t=b.textContent;
 if(b.dataset.grp==='tool')setTool({'↖':'select',s:'s',r:'r',t:'t'}[t]);else if(b.dataset.grp==='comp'){comp=t.toLowerCase();draw()}
 else if(t==='Freeze'||t==='Freeze M')freeze()});
document.addEventListener('keydown',e=>{if(/INPUT|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase();
 if(e.ctrlKey&&k==='z'){e.preventDefault();undo()}else if(e.ctrlKey&&k==='y'){e.preventDefault();redo()}else if(e.ctrlKey&&k==='d'){e.preventDefault();dup()}
 else if(k==='delete')del();else if(k==='v')setTool('t');else if(k==='c')setTool('r');else if(k==='x')setTool('s');else if(k===' '){e.preventDefault();setTool('select')}else if(k==='m')setTool('tweak')});
function changed(){fields();$('#selc').textContent=sel?sel.name:'';$('#cnt').textContent=objs.length+' objects';ppg();draw()}
// ---------------------------------------------------------------- views
function proj(v,w,h){if(v===cam){const cy=C(yaw),sy=S(yaw),cp=C(pitch),sp=S(-pitch),f=h*1.1;
  return{P:p=>{const x=p[0]*cy+p[2]*sy,z=-p[0]*sy+p[2]*cy,y=p[1]*cp-z*sp,zz=p[1]*sp+z*cp+dist;return zz<.5?null:[w/2+x*f/zz,h/2-y*f/zz]},right:[cy,0,sy],up:[sy*sp,cp,-cy*sp],k:dist/f,axis:1}}
 const s=Math.min(w,h)/26*v.zoom,a={Top:[0,2,1],Front:[0,1,-1],Right:[2,1,-1]}[v.n],r=[0,0,0],u=[0,0,0];r[a[0]]=1;u[a[1]]=-a[2];
 return{P:p=>[w/2+p[a[0]]*s,h/2+p[a[1]]*s*a[2]],right:r,up:u,k:1/s,axis:{Top:1,Front:2,Right:0}[v.n]}}
function pickObj(v,x,y){const w=v.c.clientWidth,h=v.c.clientHeight,{P}=proj(v,w,h);let best=null,bd=7;objs.forEach(o=>{const W=world(o),pv=ev(o).map(p=>P(W(p)));edges(o).forEach(([a,b])=>{const A=pv[a],B=pv[b];if(!A||!B)return;
  const dx=B[0]-A[0],dy=B[1]-A[1],t=Math.max(0,Math.min(1,((x-A[0])*dx+(y-A[1])*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(x-A[0]-t*dx,y-A[1]-t*dy);if(d<bd){bd=d;best=o}})});return best}
function pickVert(v,x,y){if(!sel)return-1;const w=v.c.clientWidth,h=v.c.clientHeight,{P}=proj(v,w,h),W=world(sel);let best=-1,bd=9;ev(sel).forEach((p,i)=>{const q=P(W(p));if(q){const d=Math.hypot(q[0]-x,q[1]-y);if(d<bd){bd=d;best=i}}});return best}
let drag=null;
V.forEach(v=>{v.c.oncontextmenu=e=>e.preventDefault();
 v.c.onmousedown=e=>{drag={v,x:e.clientX,y:e.clientY,moved:0,orbit:e.button===2||e.altKey,vi:tool==='tweak'&&!e.altKey&&e.button===0?pickVert(v,e.offsetX,e.offsetY):-1,snapped:0}};
 v.c.addEventListener('mousemove',e=>{if(drag||tool!=='tweak')return;const h=pickVert(v,e.offsetX,e.offsetY);if(h!==hot){hot=h;draw()}});
 v.c.onwheel=e=>{e.preventDefault();const k=e.deltaY>0?1.1:.9;if(v===cam)dist=Math.max(4,Math.min(160,dist*k));else v.zoom/=k;draw()}});
window.onmousemove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;const v=drag.v,pr=proj(v,v.c.clientWidth,v.c.clientHeight);
 const wd=[0,1,2].map(k=>(pr.right[k]*dx-pr.up[k]*dy)*pr.k),once=()=>{if(!drag.snapped){snap();drag.snapped=1}};
 if(drag.orbit||(!sel||tool==='select'||(tool==='tweak'&&drag.vi<0))){if(v===cam){yaw+=dx*.008;pitch=Math.max(-1.5,Math.min(1.5,pitch+dy*.008));draw()}return}
 if(tool==='tweak'){once();const d=toLocal(sel,wd),p=sel.v[drag.vi];sel.v[drag.vi]=[p[0]+d[0],p[1]+d[1],p[2]+d[2]];dirty(sel);draw();return}
 once();if(tool==='t')sel.pos=sel.pos.map((x,k)=>x+wd[k]);else if(tool==='r')sel.rot[pr.axis]+=dx*.6;else if(tool==='s')sel.scl=sel.scl.map(x=>Math.max(.01,x*(1+dx*.01)));fields();draw()};
window.onmouseup=e=>{if(!drag)return;const d=drag;drag=null;if(d.moved<4&&e.button===0&&!(tool==='tweak'&&d.vi>=0)){const r=d.v.c.getBoundingClientRect(),o=pickObj(d.v,e.clientX-r.left,e.clientY-r.top);
  if(o!==sel){sel=o;hot=-1;changed();say(o?'Selected '+o.name:'Nothing selected')}}else if(d.snapped){changed();if(tool==='tweak')say('Moved point '+d.vi+' of '+sel.name)}};
function draw(){V.forEach(v=>{const c=v.c,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;c.width=w;c.height=h;const g=c.getContext('2d'),{P,right,up}=proj(v,w,h);
 const ln=(a,b)=>{a=P(a);b=P(b);if(a&&b){g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1])}};
 g.lineWidth=1;g.strokeStyle='#5e5e5e';g.beginPath();const G=v===cam?20:10;
 for(let i=-G;i<=G;i++){if(v===cam||v.n==='Top'){ln([i,0,-G],[i,0,G]);ln([-G,0,i],[G,0,i])}else if(v.n==='Front'){ln([i,-G,0],[i,G,0]);ln([-G,i,0],[G,i,0])}else{ln([0,-G,i],[0,G,i]);ln([0,i,-G],[0,i,G])}}
 g.stroke();g.strokeStyle='#2c2c2c';g.beginPath();
 if(v===cam||v.n==='Top'){ln([0,0,-G],[0,0,G]);ln([-G,0,0],[G,0,0])}else if(v.n==='Front'){ln([0,-G,0],[0,G,0]);ln([-G,0,0],[G,0,0])}else{ln([0,-G,0],[0,G,0]);ln([0,0,-G],[0,0,G])}g.stroke();
 objs.forEach(o=>{const W=world(o),pv=ev(o).map(p=>P(W(p)));g.strokeStyle=o===sel?'#fff':({null:'#0a5a0a',camera:'#1a1a8a',light:'#8a6a00',lattice:'#5a2a7a',crvlist:'#0b0b0b',implicit:'#4a1010'})[o.kind]||'#101010';g.beginPath();
  edges(o).forEach(([a,b])=>{const A=pv[a],B=pv[b];if(A&&B){g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1])}});g.stroke();
  if(o===sel&&(comp==='point'||tool==='tweak')){pv.forEach((q,i)=>{if(!q)return;g.fillStyle=i===hot?'#ff3020':'#2b63ff';const s=i===hot?3:2;g.fillRect(q[0]-s,q[1]-s,2*s+1,2*s+1)})}});
 [['#d04040',[1,0,0]],['#40b040',[0,1,0]],['#4060d0',[0,0,1]]].forEach(([col,d])=>{const qx=d[0]*right[0]+d[1]*right[1]+d[2]*right[2],qy=d[0]*up[0]+d[1]*up[1]+d[2]*up[2];g.strokeStyle=col;g.beginPath();g.moveTo(22,h-22);g.lineTo(22+qx*14,h-22-qy*14);g.stroke()})});
 const t=$('#tl'),w=t.clientWidth;t.width=w;t.height=20;const g=t.getContext('2d');g.font='9px sans-serif';
 for(let f=2;f<=100;f+=2){const x=6+(w-12)*(f-1)/99;g.strokeStyle='#2e2e2e';g.beginPath();g.moveTo(x,13);g.lineTo(x,20);g.stroke();if(w>700||f%10==0){g.fillStyle='#d0d0d0';g.fillText(f,x+2,10)}}
 const x=6+(w-12)*(frame-1)/99;g.strokeStyle='#d43a2a';g.lineWidth=2;g.beginPath();g.moveTo(x,0);g.lineTo(x,20);g.stroke()}
