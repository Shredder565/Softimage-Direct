// engine12
// ---------------------------------------------------------------- round 12: polygon tools matched to measurements of the original
// Every tool here is a plain function (v, f, target, settings) -> {v, f}; `topo12(name, settings)` runs one on the selected mesh with
// the lit component type (Object / Point / Edge / Polygon). The rules were worked out from results measured on a cube, a grid and a
// sphere; each tool says below which part of its rule is measured and which part is a guess.
const TOPO12=(()=>{
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),unit=a=>{const L=len(a);return L>1e-12?[a[0]/L,a[1]/L,a[2]/L]:[0,0,0]};
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],ek=(a,b)=>a<b?a+'_'+b:b+'_'+a,avg=ps=>mul(ps.reduce(add,[0,0,0]),1/(ps.length||1));
const fnrm=(v,l)=>{const q=[0,0,0];for(let i=0;i<l.length;i++){const a=v[l[i]],b=v[l[(i+1)%l.length]];q[0]+=(a[1]-b[1])*(a[2]+b[2]);q[1]+=(a[2]-b[2])*(a[0]+b[0]);q[2]+=(a[0]-b[0])*(a[1]+b[1])}return unit(q)};
const dmap=f=>{const m=new Map();f.forEach((l,fi)=>l.forEach((a,i)=>m.set(a+'_'+l[(i+1)%l.length],fi)));return m};
const rot=(l,first)=>{const i=l.indexOf(first);return l.slice(i).concat(l.slice(0,i))};
// edges in the original's numbering: walk the polygons in order and number each edge the first time it is met (measured: edges.Cube/Grid/Sphere)
const sedges=f=>{const m=new Set(),e=[];f.forEach(l=>l.forEach((a,i)=>{const b=l[(i+1)%l.length],k=ek(a,b);if(!m.has(k)){m.add(k);e.push([a,b])}}));return e};
// tidy up: drop repeated neighbours in a polygon, polygons with fewer than 3 corners, and points no polygon uses (the original deletes those too)
function finish(v,f){const nf=[];f.forEach(l=>{let m=l.filter((x,i)=>x!==l[(i+l.length-1)%l.length]);if(new Set(m).size>=3)nf.push(m)});
 const used=new Set(nf.flat()),map=new Map(),nv=[];v.forEach((p,i)=>{if(used.has(i)){map.set(i,nv.length);nv.push(p)}});return{v:nv,f:nf.map(l=>l.map(i=>map.get(i)))}}
const despur=l=>{let again=true;l=l.slice();while(again&&l.length>2){again=false;for(let i=0;i<l.length;i++){const n=l.length;if(l[(i+n-1)%n]===l[(i+1)%n]){const j=(i+1)%n;if(j>i){l.splice(i,2)}else{l.splice(i,1);l.splice(0,1)}again=true;break}}}return l};
const vfaces=(v,f)=>{const m=v.map(()=>[]);f.forEach((l,fi)=>l.forEach(a=>m[a].push(fi)));return m};
const vnormal=(v,f,vf,a)=>unit(vf[a].map(fi=>fnrm(v,f[fi])).reduce(add,[0,0,0]));
// groups of polygons joined across shared edges (the original's Merge: touching polygons act as one piece)
function islands(f,ids){const S=new Set(ids),own=new Map(),par=new Map(ids.map(i=>[i,i])),find=i=>{while(par.get(i)!==i)i=par.get(i);return i};
 ids.forEach(fi=>f[fi].forEach((a,i)=>own.set(a+'_'+f[fi][(i+1)%f[fi].length],fi)));own.forEach((fi,k)=>{const[a,b]=k.split('_'),g=own.get(b+'_'+a);if(g!=null&&find(g)!==find(fi))par.set(find(fi),find(g))});
 const m=new Map();ids.forEach(fi=>{const r=find(fi);(m.get(r)||m.set(r,[]).get(r)).push(fi)});return[...m.values()].map(fs=>{const o=new Map();fs.forEach(fi=>f[fi].forEach((a,i)=>o.set(a+'_'+f[fi][(i+1)%f[fi].length],fi)));
  const border=[];o.forEach((fi,k)=>{const[a,b]=k.split('_').map(Number);if(!o.has(b+'_'+a))border.push([a,b,fi])});return{fs,own:o,border}})}
// how far each outline point of a piece moves when the outline is pushed inwards by `d` inside its own polygons (measured: Inset 0.2, Offset 0.2)
function outlineMoves(v,f,isl,d){const ws=new Map(),mv=new Map();isl.border.forEach(([a,b,fi])=>{const w=cross(fnrm(v,f[fi]),unit(sub(v[b],v[a])));[a,b].forEach(i=>(ws.get(i)||ws.set(i,[]).get(i)).push(w))});
 ws.forEach((w,i)=>{const a=w[0],b=w[1]||w[0],k=1+dot(a,b);mv.set(i,k>1e-3?mul(add(a,b),d/k):mul(a,d))});return mv}
// the move that shifts every plane with normal n_i by L (the original's Along Normal keeps extruded polygons parallel to where they were: measured on two cube faces)
function offsetMove(ns,L){const u=[];ns.forEach(n=>{if(!u.some(m=>dot(m,n)>1-1e-6))u.push(n)});if(!u.length)return[0,0,0];if(u.length===1)return mul(u[0],L);
 if(u.length===2){const k=1+dot(u[0],u[1]);return k>1e-6?mul(add(u[0],u[1]),L/k):mul(u[0],L)}
 const det3=(a,b,c)=>dot(a,cross(b,c));let best=null,bd=0;for(let i=0;i<u.length;i++)for(let j=i+1;j<u.length;j++)for(let k=j+1;k<u.length;k++){const d=Math.abs(det3(u[i],u[j],u[k]));if(d>bd){bd=d;best=[u[i],u[j],u[k]]}}
 if(!best||bd<1e-4){const k=1+dot(u[0],u[1]);return mul(add(u[0],u[1]),L/k)}const[a,b,c]=best,d=det3(a,b,c);return mul(add(add(cross(b,c),cross(c,a)),cross(a,b)),L/d)}
const OPS={};
// ---------------------------------------------------------------- Extrude Along Axis / Along Normal, Inset Polygons
// Polygons (measured): touching polygons go as one piece with one wall round the outside. Along Axis moves the piece along the average of its polygon
// normals; Along Normal moves every point so that each polygon stays parallel to itself, Length away. Inset moves the outline inwards by a distance.
// Subdivisions cut the wall into subdivs + 1 equal steps.
// Edges and points (measured): the piece is lifted along its normal and a skirt is cut round it: a new point a quarter of the way (Skirting Ratio 0.25)
// along every edge that leaves it; Inset has no effect. An edge on an open border instead grows a new polygon from the border.
function extrudePolys(v,f,ids,P){v=v.slice();f=f.map(l=>l.slice());const S=Math.max(0,P.subdivs|0)+1,L=P.length||0;
 islands(f,ids).forEach(isl=>{const N=unit(isl.fs.map(fi=>fnrm(v,f[fi])).reduce(add,[0,0,0])),pts=new Set(isl.fs.flatMap(fi=>f[fi])),ins=P.inset?outlineMoves(v,f,isl,P.inset):new Map(),vn=new Map();
  isl.fs.forEach(fi=>{const n=fnrm(v,f[fi]);f[fi].forEach(a=>(vn.get(a)||vn.set(a,[]).get(a)).push(n))});
  const rings=[new Map([...pts].map(a=>[a,a]))];for(let s=1;s<=S;s++){const r=new Map();pts.forEach(a=>{const d=P.mode==='normal'?offsetMove(vn.get(a),L):mul(N,L),m=ins.get(a)||[0,0,0];r.set(a,v.push(add(v[a],mul(add(d,m),s/S)))-1)});rings.push(r)}
  isl.fs.forEach(fi=>{f[fi]=f[fi].map(a=>rings[S].get(a))});
  for(let s=1;s<=S;s++)isl.border.forEach(([a,b])=>f.push([rings[s-1].get(a),rings[s-1].get(b),rings[s].get(b),rings[s].get(a)]))});return{v,f}}
function extrudeSkirt(v,f,T,P){v=v.slice();const ratio=P.skirtingratio==null?.25:P.skirtingratio,L=P.length||0,D=dmap(f),vf=vfaces(v,f),SE=new Set(),SV=new Set(),wall=[];
 if(T.type==='edge')T.edges.forEach(([a,b])=>{if(D.has(a+'_'+b)&&D.has(b+'_'+a)){SE.add(ek(a,b));SV.add(a);SV.add(b)}else if(D.has(a+'_'+b))wall.push([a,b]);else if(D.has(b+'_'+a))wall.push([b,a])});else T.ids.forEach(a=>{if(vf[a].length)SV.add(a)});
 // direction (measured): the normal of a point is the average of its polygons' normals, the normal of an edge the average of its two end points' normals; pieces that touch share one direction (Along Axis)
 const enrm=(a,b)=>unit(add(vnormal(v,f,vf,a),vnormal(v,f,vf,b))),par=new Map(),find=i=>{while(par.get(i)!==i)i=par.get(i);return i};
 const comps=T.type==='edge'?T.edges.map(e=>({pts:e,n:enrm(e[0],e[1])})):T.ids.map(a=>({pts:[a],n:vnormal(v,f,vf,a)}));comps.forEach(c=>c.pts.forEach(a=>par.set(a,a)));
 comps.forEach(c=>{if(c.pts.length>1)par.set(find(c.pts[0]),find(c.pts[1]))});if(T.type==='pnt')sedges(f).forEach(([a,b])=>{if(par.has(a)&&par.has(b))par.set(find(a),find(b))});
 const gN=new Map();comps.forEach(c=>{const r=find(c.pts[0]);gN.set(r,add(gN.get(r)||[0,0,0],c.n))});const first=new Map();comps.forEach(c=>c.pts.forEach(a=>{if(!first.has(a))first.set(a,c.n)}));
 const dir=a=>P.mode==='normal'?first.get(a):unit(gN.get(find(a)));
 // open-border edges: a new polygon from the border (measured on the grid)
 const nf=f.map(l=>l.slice());wall.forEach(([a,b])=>{const a2=v.push(add(v[a],mul(dir(a),L)))-1,b2=v.push(add(v[b],mul(dir(b),L)))-1;nf.push([b,a,a2,b2])});
 // the skirt
 const sk=new Map(),S=(s,x)=>{const k=s+'>'+x;if(!sk.has(k))sk.set(k,v.push(lerp(v[s],v[x],ratio))-1);return sk.get(k)},out=[];
 nf.forEach((l,fi)=>{if(fi>=f.length||!l.some(a=>SV.has(a))){out.push(l);return}const n=l.length,sel=l.map(a=>SV.has(a)),eS=l.map((a,i)=>SE.has(ek(a,l[(i+1)%n])));
  if(eS.every(x=>x)){const C=l.map((a,i)=>v.push(add(v[a],mul(add(sub(v[l[(i+n-1)%n]],v[a]),sub(v[l[(i+1)%n]],v[a])),ratio)))-1);out.push(C);l.forEach((a,i)=>out.push([a,l[(i+1)%n],C[(i+1)%n],C[i]]));return}
  let st=0;while(sel[st]&&eS[(st+n-1)%n])st++;const rest=[],pieces=[];
  for(let q=0;q<n;q++){const i=(st+q)%n,a=l[i];if(!sel[a===l[i]?i:i]){rest.push(a);continue}
   const run=[i];while(eS[run[run.length-1]]&&run.length<n){run.push((run[run.length-1]+1)%n);q++}
   const p=l[(run[0]+n-1)%n],nx=l[(run[run.length-1]+1)%n],K=run.map((ri,j)=>j===0&&j===run.length-1?null:j===0?S(l[ri],p):j===run.length-1?S(l[ri],nx):v.push(add(v[l[ri]],mul(add(sub(v[l[(ri+n-1)%n]],v[l[ri]]),sub(v[l[(ri+1)%n]],v[l[ri]])),ratio)))-1);
   if(run.length===1){const s=l[run[0]],A=S(s,p),B=S(s,nx);rest.push(A,B);pieces.push([A,s,B])}
   else{rest.push(...K);for(let j=0;j+1<run.length;j++)pieces.push([l[run[j]],l[run[j+1]],K[j+1],K[j]])}}
  if(new Set(rest).size>=3)out.push(rest);pieces.forEach(x=>out.push(x))});
 SV.forEach(a=>{v[a]=add(v[a],mul(dir(a),L))});return{v,f:out}}
OPS.ExtrudeComponentAxis=(v,f,T,P)=>{P=Object.assign({length:1,inset:0,subdivs:0,mode:'axis'},P);if(T.type==='obj')return null;return T.type==='poly'?extrudePolys(v,f,T.ids,P):extrudeSkirt(v,f,T,P)};
OPS.ExtrudeComponentNormal=(v,f,T,P)=>OPS.ExtrudeComponentAxis(v,f,T,Object.assign({mode:'normal'},P));
OPS.InsetPolygons=(v,f,T,P)=>OPS.ExtrudeComponentAxis(v,f,T,Object.assign({length:0,inset:.2},P));
// Offset Polygons Contour (measured): the outline of each piece grows by 0.2 inside its own polygons; no new points
OPS.OffsetPolygons=(v,f,T,P)=>{if(T.type!=='poly')return null;v=v.slice();const d=P&&P.offset!=null?P.offset:.2;islands(f,T.ids).forEach(isl=>outlineMoves(v,f,isl,-d).forEach((m,a)=>{v[a]=add(v[a],m)}));return{v,f}};
// ---------------------------------------------------------------- Delete, Dissolve, Collapse, Weld
// Delete (measured): the polygons that use the component go, and any point left unused goes with them
OPS.DeleteComponent=(v,f,T)=>{if(T.type==='obj')return null;let gone;if(T.type==='poly'){const S=new Set(T.ids);gone=(l,i)=>S.has(i)}else if(T.type==='pnt'){const S=new Set(T.ids);gone=l=>l.some(a=>S.has(a))}
 else{const S=new Set(T.edges.map(e=>ek(e[0],e[1])));gone=l=>l.some((a,i)=>S.has(ek(a,l[(i+1)%l.length])))}return{v,f:f.filter((l,i)=>!gone(l,i))}};
// Dissolve (measured): an edge between two polygons is removed and the two become one; a point is removed with all its edges; selected polygons that
// touch are joined. An edge or point on an open border is left alone. A point left hanging on a single edge inside a polygon goes too.
function dissolveEdges(v,f,es){f=f.map(l=>l.slice());es.forEach(([a,b])=>{const D=dmap(f),A=D.get(a+'_'+b),B=D.get(b+'_'+a);if(A==null||B==null)return;
  if(A===B){f[A]=despur(f[A]);return}const la=rot(f[A],b),lb=rot(f[B],a),loop=despur(la.concat(lb.slice(1,-1)));f[A]=loop;f[B]=[]});return{v,f:f.filter(l=>l.length)}}
OPS.DissolveComponent=(v,f,T)=>{if(T.type==='obj')return null;const D=dmap(f);let es;
 if(T.type==='edge')es=T.edges;else if(T.type==='pnt'){const S=new Set(T.ids),bd=new Set();D.forEach((_,k)=>{const[a,b]=k.split('_');if(!D.has(b+'_'+a)){bd.add(+a);bd.add(+b)}});es=sedges(f).filter(([a,b])=>(S.has(a)&&!bd.has(a))||(S.has(b)&&!bd.has(b)))}
 else{const S=new Set(T.ids);es=sedges(f).filter(([a,b])=>S.has(D.get(a+'_'+b))&&S.has(D.get(b+'_'+a)))}return dissolveEdges(v,f,es)};
// Collapse (measured): polygons that touch shrink to one point, edges that touch shrink to one point, a point is removed and the hole it leaves is capped.
// Where the point goes: for edges, the average of the edge middles; for polygons, the average of the middles of the outline edges they share with
// unselected polygons (so a polygon on an open border is pulled away from the border: grid corner polygon -> (-3.25, -3.25), measured).
function mergeGroups(v,f,groups){v=v.slice();const to=new Map();groups.forEach(g=>{const id=v.push(g.pos)-1;g.pts.forEach(a=>to.set(a,id))});return{v,f:f.map(l=>l.map(a=>to.has(a)?to.get(a):a))}}
function groupsOf(sets){const par=new Map(),find=i=>{while(par.get(i)!==i)i=par.get(i);return i};sets.forEach(s=>s.forEach(a=>{if(!par.has(a))par.set(a,a)}));sets.forEach(s=>s.forEach(a=>par.set(find(a),find(s[0]))));
 const m=new Map();sets.forEach((s,i)=>{const r=find(s[0]);(m.get(r)||m.set(r,[]).get(r)).push(i)});return[...m.values()]}
OPS.Collapse=(v,f,T)=>{if(T.type==='obj')return null;
 if(T.type==='edge')return mergeGroups(v,f,groupsOf(T.edges).map(g=>({pts:[...new Set(g.flatMap(i=>T.edges[i]))],pos:avg(g.map(i=>lerp(v[T.edges[i][0]],v[T.edges[i][1]],.5)))})));
 if(T.type==='poly'){const D=dmap(f);return mergeGroups(v,f,groupsOf(T.ids.map(fi=>f[fi])).map(g=>{const fs=new Set(g.map(i=>T.ids[i])),pts=[...new Set(g.flatMap(i=>f[T.ids[i]]))],mids=[];
   fs.forEach(fi=>f[fi].forEach((a,i)=>{const b=f[fi][(i+1)%f[fi].length],o=D.get(b+'_'+a);if(o!=null&&!fs.has(o))mids.push(lerp(v[a],v[b],.5))}));return{pts,pos:mids.length?avg(mids):avg(pts.map(a=>v[a]))}}))}
 const R=new Set(T.ids),D0=dmap(f),nf=f.map(l=>l.filter(a=>!R.has(a))).filter(l=>l.length>=3),D1=dmap(nf),nx=new Map();
 D1.forEach((_,k)=>{const[a,b]=k.split('_');if(!D1.has(b+'_'+a)&&!(D0.has(k)&&!D0.has(b+'_'+a)))nx.set(+b,+a)});
 const seen=new Set();nx.forEach((_,s)=>{if(seen.has(s))return;const loop=[];let c=s;while(c!=null&&!seen.has(c)){seen.add(c);loop.push(c);c=nx.get(c)}if(c===s&&loop.length>=3)nf.push(loop)});return{v,f:nf}};
// Weld Points (measured): two or more selected points meet at their average
OPS.WeldPoints=(v,f,T)=>{if(T.type!=='pnt')return null;if(T.ids.length<2)return{v,f};return mergeGroups(v,f,[{pts:T.ids,pos:avg(T.ids.map(a=>v[a]))}])};
// Weld Boundary Points/Edges: joins open-border points of different borders that lie within Distance 1. Measured only where nothing changes (closed shapes, one border).
OPS.WeldEdges=(v,f,T,P)=>{if(T.type==='poly'||T.type==='edge')return null;const D=dmap(f),nx=new Map();D.forEach((_,k)=>{const[a,b]=k.split('_');if(!D.has(b+'_'+a))nx.set(+a,+b)});const loopOf=new Map();let n=0;
 nx.forEach((_,s)=>{if(loopOf.has(s))return;let c=s;while(c!=null&&!loopOf.has(c)){loopOf.set(c,n);c=nx.get(c)}n++});if(n<2)return{v,f};const d=P&&P.distance!=null?P.distance:1,S=T.type==='pnt'?new Set(T.ids):null,B=[...loopOf.keys()],groups=[],used=new Set();
 B.forEach(a=>{if(used.has(a)||(S&&!S.has(a)))return;let best=-1,bd=d;B.forEach(b=>{if(used.has(b)||loopOf.get(b)===loopOf.get(a))return;const q=len(sub(v[a],v[b]));if(q<=bd){bd=q;best=b}});if(best>=0){used.add(a);used.add(best);groups.push({pts:[a,best],pos:lerp(v[a],v[best],.5)})}});
 return mergeGroups(v,f,groups)};
// ---------------------------------------------------------------- Split / Subdivide
// Subdivide Edge, Split Edge (measured): a new point in the middle of each selected edge; new points that sit on the same polygon are joined (Connect)
OPS.SubdivideEdge=(v,f,T,P)=>{if(T.type!=='edge')return null;v=v.slice();const n=Math.max(2,P&&P.subdivisions||2),ts=P&&P.ratio!=null?[P.ratio]:[...Array(n-1).keys()].map(i=>(i+1)/n),M=new Map(),connect=!P||P.connect!==false;
 T.edges.forEach(([a,b])=>M.set(ek(a,b),{a,ids:ts.map(t=>v.push(lerp(v[a],v[b],t))-1)}));const out=[];
 f.forEach(l=>{const g=[],cut=[];l.forEach((a,i)=>{const b=l[(i+1)%l.length],m=M.get(ek(a,b));g.push(a);if(m){const ids=m.a===a?m.ids:m.ids.slice().reverse();if(ids.length===1)cut.push(g.length);g.push(...ids)}});
  if(!connect||cut.length<2||ts.length!==1){out.push(g);return}
  if(cut.length===2){const[i,j]=cut;out.push(g.slice(i,j+1),g.slice(j).concat(g.slice(0,i+1)));return}
  cut.forEach((i,q)=>{const j=cut[(q+1)%cut.length],piece=[];for(let k=i;;k=(k+1)%g.length){piece.push(g[k]);if(k===j)break}out.push(piece)});out.push(cut.map(i=>g[i]))});return{v,f:out}};
OPS.SplitEdge=(v,f,T,P)=>OPS.SubdivideEdge(v,f,T,{subdivisions:2,ratio:P&&P.ratioedge!=null?P.ratioedge/100:.5,connect:!P||P.connect!==false});
// Split Polygon (measured): a point in the middle, joined to every corner
OPS.SplitPolygon=(v,f,T)=>{if(T.type!=='poly')return null;v=v.slice();const S=new Set(T.ids),keep=f.filter((_,i)=>!S.has(i)),tri=[];T.ids.forEach(fi=>{const l=f[fi],c=v.push(avg(l.map(a=>v[a])))-1;l.forEach((a,i)=>tri.push([a,l[(i+1)%l.length],c]))});return{v,f:keep.concat(tri)}};
// Subdivide Polygon (measured): every selected polygon becomes quads through its edge middles and its centre; nothing is rounded; neighbours get the new edge points
OPS.SubdividePolygon=(v,f,T)=>{if(T.type!=='poly'&&T.type!=='obj')return null;v=v.slice();const S=T.type==='obj'?null:new Set(T.ids),inS=i=>!S||S.has(i),M=new Map(),mid=(a,b)=>{const k=ek(a,b);if(!M.has(k))M.set(k,v.push(lerp(v[a],v[b],.5))-1);return M.get(k)},out=[];
 f.forEach((l,fi)=>{if(inS(fi))l.forEach((a,i)=>mid(a,l[(i+1)%l.length]))});
 f.forEach((l,fi)=>{const n=l.length;if(inS(fi)){const c=v.push(avg(l.map(a=>v[a])))-1;l.forEach((a,i)=>out.push([a,mid(a,l[(i+1)%n]),c,mid(l[(i+n-1)%n],a)]))}else{const g=[];l.forEach((a,i)=>{g.push(a);const m=M.get(ek(a,l[(i+1)%n]));if(m!=null)g.push(m)});out.push(g)}});return{v,f:out}};
// Local Subdivision Refinement (measured): the Catmull-Clark rule inside the selection: an edge between two selected polygons gets the rounded edge point,
// the outline of the selection is only halved, and corner points that touch an unselected polygon stay where they are
OPS.MeshLocalSubdivision=(v,f,T)=>{if(T.type!=='poly')return null;const r=catmullClark(v,f,new Set(T.ids)),val=v.map(()=>0);sedges(f).forEach(e=>e.forEach(a=>val[a]++));
 // measured on the grid: a corner point that has only two edges stays where it is
 v.forEach((p,i)=>{if(val[i]===2)r[0][i]=p.slice()});return{v:r[0],f:r[1]}};
// ---------------------------------------------------------------- Slice, Dice, Symmetrize, Invert
// cut the chosen polygons with a plane; polygons next to them get the new points on the shared edges
function cutPlane(v,f,S,o,n,tol){v=v.slice();tol=tol==null?1e-3:tol;const cut=new Map(),d=a=>{const x=dot(sub(v[a],o),n);return Math.abs(x)<tol?0:x},out=[],map=[];
 const X=(a,b)=>{const k=ek(a,b);if(!cut.has(k)){const da=d(a),db=d(b);cut.set(k,v.push(lerp(v[a],v[b],da/(da-db)))-1)}return cut.get(k)};
 f.forEach((l,fi)=>{if(S&&!S.has(fi))return;const s=l.map(d);if(s.every(x=>x>=0)||s.every(x=>x<=0))return;l.forEach((a,i)=>{if(s[i]*s[(i+1)%l.length]<0)X(a,l[(i+1)%l.length])})});
 f.forEach((l,fi)=>{const s=l.map(d),n2=l.length;if(S&&!S.has(fi)||s.every(x=>x>=0)||s.every(x=>x<=0)){const g=[];l.forEach((a,i)=>{g.push(a);const m=cut.get(ek(a,l[(i+1)%n2]));if(m!=null)g.push(m)});map.push([out.push(g)-1]);return}
  const A=[],B=[];l.forEach((a,i)=>{const b=l[(i+1)%n2];if(s[i]>=0)A.push(a);if(s[i]<=0)B.push(a);if(s[i]*s[(i+1)%n2]<0){const c=X(a,b);A.push(c);B.push(c)}});const ids=[];if(A.length>2)ids.push(out.push(A)-1);if(B.length>2)ids.push(out.push(B)-1);map.push(ids)});return{v,f:out,map}}
const bboxOf=(v,ids,axes)=>{const lo=[1e30,1e30,1e30],hi=[-1e30,-1e30,-1e30];ids.forEach(a=>axes.forEach((x,k)=>{const c=dot(v[a],x);lo[k]=Math.min(lo[k],c);hi[k]=Math.max(hi[k],c)}));return lo.map((x,k)=>(x+hi[k])/2)};
// Slice Polygons (measured): one cut across X through the middle of the selection's bounding box; only the selected polygons are cut
OPS.SlicePolygons=(v,f,T)=>{if(T.type!=='poly'&&T.type!=='obj')return null;const S=T.type==='obj'?null:new Set(T.ids),pts=S?[...new Set(T.ids.flatMap(i=>f[i]))]:v.map((_,i)=>i),ax=[[1,0,0],[0,1,0],[0,0,1]],c=bboxOf(v,pts,ax),r=cutPlane(v,f,S,[c[0],0,0],ax[0]);return{v:r.v,f:r.f}};
// the selection's own frame, as the original's Dice uses it (measured on one polygon, two polygons, the object): Y is the average normal, X the average of the
// polygons' first edges laid flat against it. For the whole object the frame is the object's own axes.
function localFrame(v,f,ids){const N=unit(ids.map(fi=>fnrm(v,f[fi])).reduce(add,[0,0,0]));if(len(N)<.5)return[[1,0,0],[0,1,0],[0,0,1]];let x=ids.map(fi=>unit(sub(v[f[fi][1]],v[f[fi][0]]))).reduce(add,[0,0,0]);x=sub(x,mul(N,dot(x,N)));
 if(len(x)<1e-6){x=Math.abs(N[0])<.9?[1,0,0]:[0,0,1];x=sub(x,mul(N,dot(x,N)))}x=unit(x);return[x,N,cross(x,N)]}
// Dice Polygons (measured): one cut across the frame's X and one across its Z, each through the middle of the selection's bounding box in that frame
OPS.DicePolygons=(v,f,T)=>{if(T.type!=='poly'&&T.type!=='obj')return null;const ids=T.type==='obj'?f.map((_,i)=>i):T.ids,fr=T.type==='obj'?[[1,0,0],[0,1,0],[0,0,1]]:localFrame(v,f,ids),pts=[...new Set(ids.flatMap(i=>f[i]))],c=bboxOf(v,pts,fr);
 let S=T.type==='obj'?null:new Set(ids),r={v,f};for(const k of[0,2]){const q=cutPlane(r.v,r.f,S,mul(fr[k],c[k]),fr[k]);if(S){const S2=new Set();S.forEach(i=>q.map[i].forEach(j=>S2.add(j)));S=S2}r={v:q.v,f:q.f}}return r};
// Symmetrize Polygons (measured): the polygons are copied across the YZ plane, facing the other way. On the cube, grid and sphere nothing is welded, even
// grid points lying on the plane; only open-border edges that lie in the plane (both ends within 0.1) are shared here, which is a guess the measurements do not test.
OPS.SymmetrizePolygon=(v,f,T,P)=>{if(T.type!=='poly'&&T.type!=='obj')return null;v=v.slice();const ids=T.type==='obj'?f.map((_,i)=>i):T.ids,tol=P&&P.weldtolerance!=null?P.weldtolerance:.1,D=dmap(f),keep=new Set();
 ids.forEach(fi=>f[fi].forEach((a,i)=>{const b=f[fi][(i+1)%f[fi].length];if(!D.has(b+'_'+a)&&Math.abs(v[a][0])<tol&&Math.abs(v[b][0])<tol){keep.add(a);keep.add(b)}}));keep.forEach(a=>{v[a]=[0,v[a][1],v[a][2]]});
 const map=new Map(),m=a=>{if(keep.has(a))return a;if(!map.has(a))map.set(a,v.push([-v[a][0],v[a][1],v[a][2]])-1);return map.get(a)};ids.forEach(fi=>f[fi].forEach(m));return{v,f:f.concat(ids.map(fi=>f[fi].map(m).reverse()))}};
OPS.InvertPolygon=(v,f,T)=>{if(T.type!=='poly'&&T.type!=='obj')return null;const S=T.type==='obj'?null:new Set(T.ids);return{v,f:f.map((l,i)=>!S||S.has(i)?l.slice().reverse():l)}};
// ---------------------------------------------------------------- Bridge, Add Edge, Spin Edge
// Bridge Polygons: measured only where it does nothing (one polygon, or two that touch). Two separate polygons with equal corner counts are joined by a tube.
OPS.BridgePolygon=(v,f,T)=>{if(T.type!=='poly')return null;const ids=T.ids;if(ids.length!==2||f[ids[0]].length!==f[ids[1]].length||f[ids[0]].some(a=>f[ids[1]].includes(a)))return{v,f};
 const A=f[ids[0]],B=f[ids[1]].slice().reverse(),n=A.length;let bk=0,bd=1e30;for(let k=0;k<n;k++){const d=A.reduce((s,a,i)=>s+len(sub(v[a],v[B[(i+k)%n]])),0);if(d<bd){bd=d;bk=k}}
 return{v,f:f.filter((_,i)=>!ids.includes(i)).concat(A.map((a,i)=>[A[(i+1)%n],a,B[(i+bk)%n],B[(i+1+bk)%n]]))}};
// Add Edge: measured only where it does nothing (one point; two points already joined). Two points of one polygon that are not neighbours are joined.
OPS.AddEdge=(v,f,T)=>{if(T.type!=='pnt')return null;if(T.ids.length!==2)return{v,f};const[a,b]=T.ids,fi=f.findIndex(l=>l.includes(a)&&l.includes(b));if(fi<0)return{v,f};const r=rot(f[fi],a),k=r.indexOf(b);if(k<2||k>r.length-2)return{v,f};
 const nf=f.slice();nf.splice(fi,1,r.slice(0,k+1),r.slice(k).concat([a]));return{v,f:nf}};
// Spin Edge: the operator's Spin setting starts at 0 and leaves the mesh as it is (measured). Each step of Spin turns the edge one corner on.
OPS.SpinEdge=(v,f,T,P)=>{if(T.type!=='edge')return null;let n=P&&P.spin||0;f=f.map(l=>l.slice());T.edges.forEach(([a,b])=>{for(let s=0;s<Math.abs(n);s++){const D=dmap(f),A=D.get(a+'_'+b),B=D.get(b+'_'+a);if(A==null||B==null||A===B)return;
   const L=rot(f[A],b).concat(rot(f[B],a).slice(1,-1));if(L.length<4)return;const ia=L.indexOf(a),na=L[(ia+1)%L.length],nb=L[1],r=rot(L,nb),k=r.indexOf(na);f[A]=r.slice(0,k+1);f[B]=r.slice(k).concat([r[0]]);a=nb;b=na}});return{v,f}};
// ---------------------------------------------------------------- Filters, Quadrangulate
// Filter Points (measured: no change on clean shapes): points closer than Distance 0.01 are welded
OPS.FilterPoints=(v,f,T,P)=>{if(T.type!=='pnt'&&T.type!=='obj')return null;const d=P&&P.distance!=null?P.distance:.01,S=T.type==='obj'?v.map((_,i)=>i):T.ids,to=new Map(),groups=[];
 S.forEach((a,i)=>{if(to.has(a))return;const g=[a];for(let j=i+1;j<S.length;j++){const b=S[j];if(!to.has(b)&&len(sub(v[a],v[b]))<=d){g.push(b);to.set(b,a)}}if(g.length>1)groups.push({pts:g,pos:avg(g.map(x=>v[x]))})});return groups.length?mergeGroups(v,f,groups):{v,f}};
// Filter Edges (measured: no change): its thresholds start at 0, so no edge is short enough to remove
OPS.FilterEdge=(v,f,T,P)=>{if(T.type!=='edge'&&T.type!=='obj')return null;const d=P&&P.EdgeLengthThreshold||0,es=(T.type==='obj'?sedges(f):T.edges).filter(([a,b])=>len(sub(v[a],v[b]))<d);
 return es.length?mergeGroups(v,f,groupsOf(es).map(g=>({pts:[...new Set(g.flatMap(i=>es[i]))],pos:avg(g.map(i=>lerp(v[es[i][0]],v[es[i][1]],.5)))}))):{v,f}};
// Filter Polygons (measured: the whole grid becomes one four-point polygon; cube, sphere and single polygons do not change): neighbouring polygons that lie
// in one plane (angle threshold 0) are joined, then points left in the middle of a straight edge are removed
OPS.FilterPolygon=(v,f,T,P)=>{if(T.type!=='poly'&&T.type!=='obj')return null;const S=T.type==='obj'?null:new Set(T.ids),D=dmap(f),thr=Math.cos(((P&&P.polygonanglethreshold||0)+.01)*Math.PI/180),N=f.map(l=>fnrm(v,l));
 const es=sedges(f).filter(([a,b])=>{const A=D.get(a+'_'+b),B=D.get(b+'_'+a);return A!=null&&B!=null&&(!S||(S.has(A)&&S.has(B)))&&dot(N[A],N[B])>=thr});if(!es.length)return{v,f};
 const r=dissolveEdges(v,f,es),val=new Map();sedges(r.f).forEach(e=>e.forEach(a=>val.set(a,(val.get(a)||0)+1)));const touched=new Set(es.flat());
 return{v:r.v,f:r.f.map(l=>l.filter((a,i)=>{if(!touched.has(a)||val.get(a)!==2)return true;const p=l[(i+l.length-1)%l.length],n=l[(i+1)%l.length];return dot(unit(sub(v[a],v[p])),unit(sub(v[n],v[a])))<1-1e-6}))}};
// Quadrangulate (measured: cube and grid unchanged; on the sphere the triangles at the poles pair up into quads): two triangles are joined when their planes differ
// by at most 30 degrees and every corner of the quad is within 45 degrees of a right angle. On the sphere those corners are exactly 45 degrees off, so in the
// original rounding decides: it joined 7 of the 8 possible pairs. Here all 8 are joined.
OPS.Quadrangulate=(v,f,T,P)=>{if(T.type!=='poly'&&T.type!=='obj')return null;const S=T.type==='obj'?null:new Set(T.ids);f=f.map(l=>l.slice());const dead=new Set(),ca=Math.cos(30.01*Math.PI/180);
 const ok=q=>q.every((a,i)=>{const p=q[(i+3)%4],n=q[(i+1)%4],c=dot(unit(sub(v[p],v[a])),unit(sub(v[n],v[a])));return Math.abs(Math.acos(Math.max(-1,Math.min(1,c)))*180/Math.PI-90)<=45.01});
 for(let fi=0;fi<f.length;fi++){if(dead.has(fi)||f[fi].length!==3||(S&&!S.has(fi)))continue;const D=dmap(f.map((l,i)=>dead.has(i)?[]:l)),l=f[fi];let best=null,bs=1e9;
  for(let i=0;i<3;i++){const a=l[i],b=l[(i+1)%3],o=D.get(b+'_'+a);if(o==null||o===fi||dead.has(o)||f[o].length!==3||(S&&!S.has(o))||dot(fnrm(v,l),fnrm(v,f[o]))<ca)continue;const q=rot(l,b).concat(rot(f[o],a).slice(1,-1));if(q.length===4&&ok(q)&&!best)best=[o,q]}
  if(best){f[fi]=best[1];dead.add(best[0])}}return{v,f:f.filter((_,i)=>!dead.has(i))}};
// ---------------------------------------------------------------- Bevel Components
// Measured (Ratio 0.5): a bevelled POINT is cut off half-way along its edges (a quarter of the way when the point at the other end is bevelled too).
// A bevelled EDGE is replaced by a flat strip: on each side the edge moves into its polygon, and the strip is one eighth of a nearby edge length wide
// (cube edge 8 -> 1, grid edge 1 -> 0.125). Every other edge that reaches a bevelled point gets a new point too and the corner is closed with a small polygon.
// Bevelling POLYGONS bevels the outline edges of the selection. An edge on an open border keeps its old points on the open side.
// Not pinned down: which lengths set the strip width when edges differ (sphere: measured 0.1708 for one edge, 0.1822 for a triangle; here 0.1708 and 0.1816).
function bevelEdges(v,f,es,P){const ratio=P&&P.ratio!=null?P.ratio:.5,D=dmap(f),BE=new Set(es.map(e=>ek(e[0],e[1]))),BV=new Set(es.flat()),inc=v.map(()=>[]);sedges(f).forEach(([a,b])=>{const L=len(sub(v[a],v[b]));inc[a].push(L);inc[b].push(L)});
 const mean=a=>a.reduce((s,x)=>s+x,0)/(a.length||1),h=ratio/8*mean(es.map(([a,b])=>mean(inc[a].concat(inc[b])))),N=f.map(l=>fnrm(v,l)),nv=v.slice();
 const pOf=(a,b)=>{const A=D.get(a+'_'+b),B=D.get(b+'_'+a);if(A==null||B==null)return h;const c=Math.max(-1,Math.min(1,dot(N[A],N[B])));return h/Math.max(.2,Math.cos(Math.acos(c)/2))};
 // per bevelled point: the fan of polygons round it, and one new point per polygon corner / per other edge
 const corner=new Map(),onEdge=new Map(),caps=[],keepOld=new Set();
 BV.forEach(c=>{const fs=[];f.forEach((l,fi)=>{const i=l.indexOf(c);if(i>=0)fs.push({fi,prev:l[(i+l.length-1)%l.length],next:l[(i+1)%l.length]})});if(!fs.length)return;
  let start=fs.find(x=>!fs.some(y=>y.next===x.prev))||fs[0];const fan=[start],open=!fs.some(y=>y.next===start.prev);while(fan.length<fs.length){const n=fs.find(x=>x.prev===fan[fan.length-1].next&&!fan.includes(x));if(!n)break;fan.push(n)}
  const tOn=new Map(),isB=x=>BE.has(ek(c,x));
  fan.forEach(F=>{const up=unit(sub(v[F.prev],v[c])),un=unit(sub(v[F.next],v[c])),sn=Math.max(.05,len(cross(up,un))),bp=isB(F.prev),bn=isB(F.next);
   if(bp&&bn)corner.set(F.fi+'_'+c,nv.push(add(v[c],add(mul(up,pOf(c,F.next)/sn),mul(un,pOf(c,F.prev)/sn))))-1);
   else if(bp)(tOn.get(F.next)||tOn.set(F.next,[]).get(F.next)).push(pOf(c,F.prev)/sn);else if(bn)(tOn.get(F.prev)||tOn.set(F.prev,[]).get(F.prev)).push(pOf(c,F.next)/sn)});
  const known=[...tOn.values()].map(mean),dflt=known.length?mean(known):h,others=new Set();fan.forEach(F=>{[F.prev,F.next].forEach(x=>{if(!isB(x))others.add(x)})});
  others.forEach(x=>{const t=tOn.has(x)?mean(tOn.get(x)):dflt,L=len(sub(v[x],v[c]));onEdge.set(c+'>'+x,nv.push(add(v[c],mul(unit(sub(v[x],v[c])),Math.min(t,BV.has(x)?L/2:L))))-1)});
  // the corner polygon: walk the fan backwards
  const ring=[];if(open&&(isB(fan[0].prev)||isB(fan[fan.length-1].next))){ring.push(c);keepOld.add(c)}
  if(!isB(fan[0].prev))ring.push(onEdge.get(c+'>'+fan[0].prev));fan.forEach(F=>{if(isB(F.prev)&&isB(F.next))ring.push(corner.get(F.fi+'_'+c));if(!isB(F.next)&&(open||F!==fan[fan.length-1]||true)){const id=onEdge.get(c+'>'+F.next);if(!ring.includes(id))ring.push(id)}});
  if(ring.length>=3)caps.push(ring.reverse())});
 const pt=(fi,c)=>{const l=f[fi],i=l.indexOf(c),p=l[(i+l.length-1)%l.length],n=l[(i+1)%l.length],bp=BE.has(ek(c,p)),bn=BE.has(ek(c,n));return bp&&bn?[corner.get(fi+'_'+c)]:bp?[onEdge.get(c+'>'+n)]:bn?[onEdge.get(c+'>'+p)]:[onEdge.get(c+'>'+p),onEdge.get(c+'>'+n)]};
 const out=f.map((l,fi)=>l.flatMap(c=>BV.has(c)?pt(fi,c):[c]));
 es.forEach(([a,b])=>{let A=D.get(a+'_'+b),B=D.get(b+'_'+a);if(A==null){[a,b]=[b,a];[A,B]=[B,A]}if(A==null)return;const one=(fi,c,x)=>{const q=pt(fi,c);return q.length===1?q[0]:q[x]};
  out.push(B==null?[a,b,one(A,b,0),one(A,a,0)]:[one(B,a,0),one(B,b,0),one(A,b,0),one(A,a,0)])});caps.forEach(c=>out.push(c));return{v:nv,f:out}}
function bevelPoints(v,f,ids,P){const ratio=P&&P.ratio!=null?P.ratio:.5,S=new Set(ids),nb=v.map(()=>new Set());sedges(f).forEach(([a,b])=>{nb[a].add(b);nb[b].add(a)});const D=dmap(f),bd=new Set();D.forEach((_,k)=>{const[a,b]=k.split('_');if(!D.has(b+'_'+a)){bd.add(+a);bd.add(+b)}});
 const act=ids.filter(a=>nb[a].size>=3&&!bd.has(a));if(!act.length)return{v,f};const A=new Set(act);let room=1e30;act.forEach(a=>nb[a].forEach(b=>{room=Math.min(room,len(sub(v[a],v[b]))*(A.has(b)?.5:1))}));
 const t=ratio*room,nv=v.slice(),on=new Map(),P2=(a,b)=>{const k=a+'>'+b;if(!on.has(k))on.set(k,nv.push(add(v[a],mul(unit(sub(v[b],v[a])),t)))-1);return on.get(k)},out=[];
 f.forEach(l=>{const g=[];l.forEach((a,i)=>{if(A.has(a))g.push(P2(a,l[(i+l.length-1)%l.length]),P2(a,l[(i+1)%l.length]));else g.push(a)});out.push(g)});
 act.forEach(c=>{const fs=[];f.forEach(l=>{const i=l.indexOf(c);if(i>=0)fs.push({prev:l[(i+l.length-1)%l.length],next:l[(i+1)%l.length]})});const fan=[fs[0]];while(fan.length<fs.length){const n=fs.find(x=>x.prev===fan[fan.length-1].next&&!fan.includes(x));if(!n)break;fan.push(n)}
  out.push(fan.map(F=>P2(c,F.prev)).reverse())});return{v:nv,f:out}}
OPS.BevelComponent=(v,f,T,P)=>{if(T.type==='obj')return null;if(T.type==='pnt')return bevelPoints(v,f,T.ids,P);if(T.type==='edge')return bevelEdges(v,f,T.edges,P);
 const S=new Set(T.ids),D=dmap(f),es=sedges(f).filter(([a,b])=>{const A=D.get(a+'_'+b),B=D.get(b+'_'+a);return S.has(A)!==S.has(B)});return es.length?bevelEdges(v,f,es,P):{v,f}};
// ---------------------------------------------------------------- Polygon Reduction
// Measured: Ratio is the share of POINTS removed, rounded so that ceil(points x (1 - Ratio/100)) stay (sphere 58 -> 44, 29, 15, 6 for Ratio 25, 50, 75, 90;
// grid 81 -> 41; cube 8 -> 4). Each step joins the two ends of one edge at the edge's middle, and a higher Ratio simply carries the same sequence further.
// A four-sided polygon stays four-sided while both of its halves survive (and have not folded more than 45 degrees, which is this program's own limit), otherwise what is left of it is triangles. Border points stay on the border and
// corners stay put. A polygon selection changes nothing. NOT known: the order in which the original picks its edges. Here the edge whose removal moves the
// surface least goes first (sum of squared distances to the planes of the polygons round its two ends), so the surviving points differ from the original's.
OPS.PolygonReduction=(v,f,T,P)=>{if(T.type==='poly')return{v,f};if(T.type!=='obj')return null;const ratio=P&&P.ratio!=null?P.ratio:50,target=Math.max(4,Math.ceil(v.length*(1-ratio/100)-1e-9));
 v=v.slice();let tr=[],qo=[];f.forEach((l,fi)=>{for(let i=1;i<l.length-1;i++){tr.push([l[0],l[i],l[i+1]]);qo.push(l.length===4?fi:-1)}});let alive=new Set(f.flat()).size;
 const D0=dmap(f),bd=new Set(),be=new Set(),cnt=v.map(()=>0);f.forEach(l=>l.forEach(a=>cnt[a]++));D0.forEach((_,k)=>{const[a,b]=k.split('_').map(Number);if(!D0.has(b+'_'+a)){bd.add(a);bd.add(b);be.add(ek(a,b))}});
 const Q=v.map(()=>new Float64Array(10)),addQ=(q,t)=>{const a=v[t[0]],n0=cross(sub(v[t[1]],a),sub(v[t[2]],a)),ar=len(n0);if(ar<1e-12)return;const n=mul(n0,1/ar),pl=[n[0],n[1],n[2],-dot(n,a)],w=ar/2;let k=0;for(let i=0;i<4;i++)for(let j=i;j<4;j++)q[k++]+=pl[i]*pl[j]*w};
 tr.forEach(t=>t.forEach(a=>addQ(Q[a],t)));const err=(q,p)=>{const h=[p[0],p[1],p[2],1];let k=0,s=0;for(let i=0;i<4;i++)for(let j=i;j<4;j++)s+=q[k++]*h[i]*h[j]*(i===j?1:2);return s};
 while(alive>target){const seen=new Set(),nbr=new Map();tr.forEach(t=>t.forEach(a=>{const s=nbr.get(a)||nbr.set(a,new Set()).get(a);t.forEach(x=>{if(x!==a)s.add(x)})}));let best=null,bc=1e30;
  tr.forEach(t=>t.forEach((a0,i)=>{const b0=t[(i+1)%3],a=Math.min(a0,b0),b=Math.max(a0,b0),k=a+'_'+b;if(seen.has(k))return;seen.add(k);const onB=be.has(k);
   if(bd.has(a)||bd.has(b)){if(!onB||cnt[a]===1||cnt[b]===1)return}let common=0;nbr.get(a).forEach(x=>{if(nbr.get(b).has(x))common++});if(common!==(onB?1:2))return;
   const m=lerp(v[a],v[b],.5);
   // a step that would turn a surviving triangle over is not taken
   if(tr.some(u=>{const ha=u.includes(a),hb=u.includes(b);if(ha===hb)return false;const n0=cross(sub(v[u[1]],v[u[0]]),sub(v[u[2]],v[u[0]])),w=u.map(x=>x===a||x===b?m:v[x]),n1=cross(sub(w[1],w[0]),sub(w[2],w[0]));return dot(n0,n1)<=1e-9*len(n0)*len(n0)}))return;
   {const keys=new Set();if(tr.some(u=>{if(u.includes(a)&&u.includes(b))return false;const k=u.map(x=>x===b?a:x).sort((x,y)=>x-y).join();if(keys.has(k))return true;keys.add(k);return false}))return} // nor one that would leave two triangles back to back
   {const loc=[];tr.forEach(u=>{const ha=u.includes(a),hb=u.includes(b);if(ha===hb)return;const w=u.map(x=>x===b?a:x),p3=w.map(x=>x===a?m:v[x]);loc.push([w,unit(cross(sub(p3[1],p3[0]),sub(p3[2],p3[0])))])});
    // nor one that folds the surface flat onto itself
    if(loc.some((x,i)=>loc.some((y,j)=>j>i&&x[0].filter(z=>y[0].includes(z)).length===2&&dot(x[1],y[1])<-.999)))return}
   const q=Q[a].map((x,j)=>x+Q[b][j]),c=err(q,m);if(c<bc-1e-9){bc=c;best=[a,b,m]}}));
  if(!best)break;const[a,b,m]=best;v[a]=m;Q[a]=Q[a].map((x,j)=>x+Q[b][j]);cnt[a]=Math.max(2,cnt[a]);[...be].forEach(k=>{const[x,y]=k.split('_').map(Number);if(x===b||y===b){be.delete(k);const o=x===b?y:x;if(o!==a)be.add(ek(a,o))}});
  const nt=[],nq=[];tr.forEach((t,i)=>{const u=t.map(x=>x===b?a:x);if(new Set(u).size===3){nt.push(u);nq.push(qo[i])}});tr=nt;qo=nq;alive--}
 const out=[],half=new Map();tr.forEach((t,i)=>{if(qo[i]<0){out.push(t);return}if(!half.has(qo[i])){half.set(qo[i],t);return}const h=half.get(qo[i]);half.delete(qo[i]);const tn=x=>unit(cross(sub(v[x[1]],v[x[0]]),sub(v[x[2]],v[x[0]])));if(h[0]===t[0]&&h[2]===t[1]&&dot(tn(h),tn(t))>.7071)out.push([h[0],h[1],h[2],t[2]]);else out.push(h,t)});half.forEach(t=>out.push(t));return{v,f:out}};
return{OPS,sedges,finish,localFrame}})();
// run one tool on the selected mesh with the lit component type; returns false when the original refuses that kind of selection
function topo12(name,P,quiet){if(!need(1)||!isMesh(sel))return false;const o=sel,E=TOPO12.sedges(o.f),ids=[...cs].filter(i=>i>=0);
 const T=comp==='object'||!ids.length?{type:'obj'}:comp==='polygon'?{type:'poly',ids:ids.filter(i=>i<o.f.length)}:comp==='point'?{type:'pnt',ids:ids.filter(i=>i<o.v.length)}:{type:'edge',edges:ids.map(i=>edges(o)[i]).filter(Boolean)};
 const r=TOPO12.OPS[name](o.v.map(p=>p.slice()),o.f.map(l=>l.slice()),T,P||{});if(!r){if(!quiet)say(name+' does not work on '+(T.type==='obj'?'a whole object: select points, edges or polygons first':'this kind of component'));return false}
 snap();const m=TOPO12.finish(r.v,r.f),same=m.v.length===o.v.length&&m.f.length===o.f.length&&JSON.stringify(m.f)===JSON.stringify(o.f)&&JSON.stringify(m.v)===JSON.stringify(o.v);o.v=m.v;o.f=m.f;cs.clear();dirty(o);changed();
 if(!quiet)say(name.replace(/([a-z])([A-Z])/g,'$1 $2')+' on '+o.name+(same?': nothing to change':': '+o.v.length+' points, '+o.f.length+' polygons'));return true}
// the menu commands now run the measured rules
(()=>{const M={'extrude along axis':['ExtrudeComponentAxis'],'extrude along normal':['ExtrudeComponentNormal'],'inset polygons':['InsetPolygons'],'offset polygons contour':['OffsetPolygons'],'bevel components':['BevelComponent'],
  'delete components':['DeleteComponent'],'dissolve components':['DissolveComponent'],'collapse components':['Collapse'],'weld points to target':['WeldPoints'],'weld boundary points/edges':['WeldEdges'],
  'split edges (with split control)':['SplitEdge'],'subdivide polygons/edges':null,'local subdivision refinement':null,'bridge polygons':['BridgePolygon'],'dice polygons':['DicePolygons'],'slice polygons':['SlicePolygons'],
  'symmetrize polygons':['SymmetrizePolygon'],'invert polygons':['InvertPolygon'],'spin edges':['SpinEdge',{spin:1}],'filter edges':['FilterEdge'],'filter points':['FilterPoints'],'filter polygons':['FilterPolygon'],
  'polygon reduction':['PolygonReduction'],'quadrangulate':['Quadrangulate']};
 const _cmd12=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').replace(/[. ]+$/,'').trim();if(/Modify > Poly\. Mesh$/.test(P)&&n in M){
   if(n==='subdivide polygons/edges')return()=>topo12(comp==='edge'&&cs.size?'SubdivideEdge':'SubdividePolygon');
   if(n==='local subdivision refinement')return()=>{if(comp==='polygon'&&cs.size)topo12('MeshLocalSubdivision');else localSubdiv()};
   const m=M[n];return()=>topo12(m[0],m[1])}return _cmd12(P,label)};
 if(typeof POLY!=='undefined')Object.keys(M).forEach(n=>{if(M[n])POLY[n]=()=>topo12(M[n][0],M[n][1])});
 const _ex12=extrude;extrude=function(dist,inset,axis,keep){if(keep||Array.isArray(axis))return _ex12.apply(this,arguments);return topo12(axis==='n'?'ExtrudeComponentNormal':'ExtrudeComponentAxis',{length:dist||0,inset:inset||0})};
 delComp=function(){return topo12('DeleteComponent')};invert=function(){return topo12('InvertPolygon')};collapse=function(){return topo12('Collapse')}})();
