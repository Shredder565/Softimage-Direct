// engine16
// ---------------------------------------------------------------- round 16: the settings of the polygon tools
// Round 12 matched each polygon tool at its starting settings. Here every setting that changes the result in the measurements
// (softimage-results3 toposweep.*: each setting changed on its own from its starting value) follows the rule worked out from them.
// Settings keep their Softimage names. TOPO16.DEFS holds the starting value of each one; topo12(name, settings) fills in what is not given.
const TOPO16=(()=>{
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),unit=a=>{const L=len(a);return L>1e-12?[a[0]/L,a[1]/L,a[2]/L]:[0,0,0]};
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],ek=(a,b)=>a<b?a+'_'+b:b+'_'+a,avg=ps=>mul(ps.reduce(add,[0,0,0]),1/(ps.length||1));
const fnrm=(v,l)=>{const q=[0,0,0];for(let i=0;i<l.length;i++){const a=v[l[i]],b=v[l[(i+1)%l.length]];q[0]+=(a[1]-b[1])*(a[2]+b[2]);q[1]+=(a[2]-b[2])*(a[0]+b[0]);q[2]+=(a[0]-b[0])*(a[1]+b[1])}return unit(q)};
const dmap=f=>{const m=new Map();f.forEach((l,fi)=>l.forEach((a,i)=>m.set(a+'_'+l[(i+1)%l.length],fi)));return m};
const rot=(l,first)=>{const i=l.indexOf(first);return l.slice(i).concat(l.slice(0,i))};
const sedges=f=>{const m=new Set(),e=[];f.forEach(l=>l.forEach((a,i)=>{const b=l[(i+1)%l.length],k=ek(a,b);if(!m.has(k)){m.add(k);e.push([a,b])}}));return e};
const vfaces=(v,f)=>{const m=v.map(()=>[]);f.forEach((l,fi)=>l.forEach(a=>m[a].push(fi)));return m};
const vnormal=(v,f,vf,a)=>unit(vf[a].map(fi=>fnrm(v,f[fi])).reduce(add,[0,0,0]));
const border=f=>{const D=dmap(f),bv=new Set(),be=new Set();D.forEach((_,k)=>{const[a,b]=k.split('_').map(Number);if(!D.has(b+'_'+a)){bv.add(a);bv.add(b);be.add(ek(a,b))}});return{bv,be}};
const deg=Math.PI/180;
// a rotation in the frame's own axes: X first, then Y, then Z (right-handed, degrees)
function rmat(rx,ry,rz){const[a,b,c]=[rx*deg,ry*deg,rz*deg],X=[[1,0,0],[0,Math.cos(a),-Math.sin(a)],[0,Math.sin(a),Math.cos(a)]],Y=[[Math.cos(b),0,Math.sin(b)],[0,1,0],[-Math.sin(b),0,Math.cos(b)]],Z=[[Math.cos(c),-Math.sin(c),0],[Math.sin(c),Math.cos(c),0],[0,0,1]];
 const mm=(A,B)=>A.map(r=>[0,1,2].map(j=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j]));return mm(Z,mm(Y,X))}
const mv=(M,p)=>M.map(r=>r[0]*p[0]+r[1]*p[1]+r[2]*p[2]);
// a frame [X, Y, Z] as world vectors; local <-> world
const toL=(F,p)=>[dot(p,F[0]),dot(p,F[1]),dot(p,F[2])],toW=(F,q)=>add(add(mul(F[0],q[0]),mul(F[1],q[1])),mul(F[2],q[2]));
const frameOf=(Y,x)=>{x=sub(x,mul(Y,dot(x,Y)));if(len(x)<1e-6){x=Math.abs(Y[0])<.9?[1,0,0]:[0,0,1];x=sub(x,mul(Y,dot(x,Y)))}x=unit(x);return[x,Y,cross(x,Y)]};
const hasXf=P=>['sx','sy','sz'].some(k=>P[k]!=null&&P[k]!==1)||['rx','ry','rz','tx','ty','tz'].some(k=>P[k]);
// the transform of the Extrude operator's Transform tab: scale, then rotate, in the frame, round centre C; then move by T in the frame
function xform(P,F,C){const R=rmat(+P.rx||0,+P.ry||0,+P.rz||0),S=[P.sx==null?1:+P.sx,P.sy==null?1:+P.sy,P.sz==null?1:+P.sz],T=[+P.tx||0,+P.ty||0,+P.tz||0];
 return{pt:p=>{const q=toL(F,sub(p,C));return add(C,toW(F,add(mv(R,[q[0]*S[0],q[1]*S[1],q[2]*S[2]]),T)))},vec:d=>{const q=toL(F,d);return toW(F,mv(R,[q[0]*S[0],q[1]*S[1],q[2]*S[2]]))},T:toW(F,T)}}
return{add,sub,mul,dot,cross,len,unit,lerp,ek,avg,fnrm,dmap,rot,sedges,vfaces,vnormal,border,rmat,mv,toL,toW,frameOf,hasXf,xform,deg}})();
// remove the edges es, joining the two polygons on each side (as round 12's Dissolve)
TOPO16.dissolve=(v,f,es)=>{const{dmap,rot}=TOPO16,despur=l=>{let again=true;l=l.slice();while(again&&l.length>2){again=false;for(let i=0;i<l.length;i++){const n=l.length;if(l[(i+n-1)%n]===l[(i+1)%n]){const j=(i+1)%n;if(j>i){l.splice(i,2)}else{l.splice(i,1);l.splice(0,1)}again=true;break}}}return l};
 f=f.map(l=>l.slice());es.forEach(([a,b])=>{const D=dmap(f),A=D.get(a+'_'+b),B=D.get(b+'_'+a);if(A==null||B==null)return;if(A===B){f[A]=despur(f[A]);return}const la=rot(f[A],b),lb=rot(f[B],a);f[A]=despur(la.concat(lb.slice(1,-1)));f[B]=[]});return{v,f:f.filter(l=>l.length)}};
// starting values of every setting, as measured right after the tool is applied (softimage-results topo.*). Counts the original reports back
// (nbpoints, nbpolygons, nbtris, ...) are left out: they are results, not settings. skirtingratio null: 0 for a border edge, 0.25 otherwise (measured).
TOPO16.DEFS={"BevelComponent":{"title":"Bevel Op","start":{"ratio":0.5,"units":1,"distancetype":1,"center":0,"miter":false,"managecollisions":true,"nbsubdivs":0,"tesselatejunctions":true,"minangleforjunctionmitering":180,"junctionparaterization":0,"roundingextrapolation":0,"tangentroundingextrapolation":false,"tesselatesharpness":1,"markcontourshard":false,"markjunctionshard":false,"minangleforjunctionhardedges":180}},
 "BridgePolygon":{"title":"Bridge Op","start":{}},
 "Collapse":{"title":"Collapse Op","start":{}},
 "DicePolygons":{"title":"Dice Polygons Op","start":{"planeref":2,"merge":1,"style":2,"tolerance":0.001,"nbslicesx":1,"nbslicesy":1,"nbslicesz":1,"gridlike":false,"gridsize":1,"disconnectedges":false}},
 "DissolveComponent":{"title":"DissolveComponent Op","start":{}},
 "ExtrudeComponentAxis":{"title":"Extrude Op","start":{"duplicate":false,"length":1,"inset":0,"insetlocked":false,"insetangle":45,"x":false,"y":true,"z":false,"frame":1,"merge":true,"skirtingratio":null,"subdivs":0,"persubdiv":true,"sx":1,"sy":1,"sz":1,"rx":0,"ry":0,"rz":0,"tx":0,"ty":0,"tz":0,"orthogonal":true}},
 "ExtrudeComponentNormal":{"title":"Extrude Normal Op","start":{"duplicate":false,"length":1,"inset":0,"insetlocked":false,"insetangle":45,"skirtingratio":null,"subdivs":0,"orthogonal":true,"alongvertex":false}},
 "FilterEdge":{"title":"Edge Filter Op","start":{"EdgeAngleThreshold":0,"EdgeLengthThreshold":0,"FilterEdgeAngles":0,"ExcludeBorderEdge":false}},
 "FilterPoints":{"title":"FilterPointsByDistance Op","start":{"distance":0.01,"maxnormalangledifference":90,"usemaxnormalangledifference":false,"autogrouptype":0,"collapsedoubleedges":true,"deletedoublepolygons":true,"borderpointsonly":false,"usertargetcluster":0}},
 "FilterPolygon":{"title":"Polygon Filter Op","start":{"polygonareathreshold":0,"polygonanglethreshold":0,"filterpolygonareas":0,"collapsecomponents":false,"dissolvebypair":false,"collapsesplitedges":true}},
 "InsetPolygons":{"title":"Extrude Op","start":{"duplicate":false,"length":0,"inset":0.2,"insetlocked":false,"insetangle":45,"x":false,"y":true,"z":false,"frame":1,"merge":true,"skirtingratio":null,"subdivs":0,"persubdiv":true,"sx":1,"sy":1,"sz":1,"rx":0,"ry":0,"rz":0,"tx":0,"ty":0,"tz":0,"orthogonal":true}},
 "MeshLocalSubdivision":{"title":"Mesh Local Subdivision Op","start":{"subdivisionlevel":1,"subdivisionrule":0}},
 "OffsetPolygons":{"title":"Offset Polygons Op","start":{"offset":0.2}},
 "PolygonReduction":{"title":"Polygon Reduction Op","start":{"ratiomethod":0,"ratio":50,"wmapmultiplicator":1,"metric":0,"geomorph":false,"quadlineweight":0,"enforcesymmetry":true,"symmetrytolerancelevel":6,"usesymmetrymap":true,"fullquadloopcollapse":false,"preserveboundaries":true,"preserveclusterboundaries":true,"preservehardedges":true,"preservecreases":true,"preservematerialboundaries":true,"preservescalarattributes":true,"preservevertexcluster":true,"cachetype":1,"uselod":false,"lodratio":50,"lodviewstage":false,"lodstagenumber":0,"lodminratio":90,"lodtransitionsize":1,"sharpnessratio":0.5,"preservevolumeamount":0,"boundariesweight":1,"clusterboundariesweight":1,"hardedgesweight":1,"creasesweight":1,"materialboundariesweight":1,"scalarattributesweight":1,"vertexclusterweight":1,"uvweight":0,"colorweight":0,"weightmapweight":0,"usernormalsweight":0,"invertweightmap":true,"useexistingvertexposition":false}},
 "Quadrangulate":{"title":"Quadrangulate Op","start":{"polygonanglethreshold":30,"testcornerangle":true,"maxcornerrightangledeviation":45,"testquadalignment":true,"maxalignmentangle":30,"projectionplane":3,"preservehardedge":true,"preserveproperties":true}},
 "SlicePolygons":{"title":"Slice Polygons Op","start":{"planeref":0,"syncwithtransfo":false,"sliceplane":0,"planeoffset":0,"planeoffsetbboxpercentage":50,"tolerance":0.001,"nbslices":1,"slicespacing":0.5,"slicescoverbbox":false,"usebbox":true,"planeposx":0,"planeposy":0,"planeposz":0,"planerotx":0,"planeroty":0,"planerotz":0,"planenormal":1,"sliceaction":0}},
 "SpinEdge":{"title":"SpinEdge Op","start":{"spin":0}},
 "SplitEdge":{"title":"SplitEdge Op","start":{"ratioedge":50,"paralleledgeloop":false,"connect":true,"continuity":0}},
 "SplitPolygon":{"title":"SplitPolygon Op","start":{"tanx":0,"tany":0,"tanz":0,"splittype":0}},
 "SubdivideEdge":{"title":"SubdivideEdge Op","start":{"subdivisions":2,"paralleledgeloop":false,"connect":true,"continuity":0}},
 "SubdividePolygon":{"title":"SubdividePolygon Op","start":{"subdivisions":1,"subdivtype":0,"tile":true}},
 "SymmetrizePolygon":{"title":"Symmetrize Polygon Op","start":{"symmetryreference":0,"symmetryplane":0,"planeoffset":0,"planeposx":0,"planeposy":0,"planeposz":0,"planerotx":0,"planeroty":0,"planerotz":0,"planenormal":0,"weld":true,"weldonlysym":false,"weldbridge":false,"welddo90degreescheck":false,"weldtolerance":0.1}},
 "WeldEdges":{"title":"WeldEdges Op","start":{"distance":1,"target":0,"oppositedirection":true,"growselection":false,"bridge":false}},
 "WeldPoints":{"title":"WeldPoints Op","start":{"distance":0.01,"usedistance":false,"collapsedoubleedges":true}},
 "DeleteComponent":{"title":"DeleteComponent Op","start":{}},
 "InvertPolygon":{"title":"InvertPolygon Op","start":{}},
 "AddEdge":{"title":"AddEdge Op","start":{"ratioedge":50}}};
// ---------------------------------------------------------------- Extrude Along Axis / Along Normal, Inset Polygons: every setting
(()=>{const{add,sub,mul,dot,cross,len,unit,lerp,ek,avg,fnrm,dmap,sedges,vfaces,vnormal,border,frameOf,hasXf,xform,deg}=TOPO16;
// groups of polygons joined across shared edges, with their outline
function islands(f,ids){const par=new Map(ids.map(i=>[i,i])),find=i=>{while(par.get(i)!==i)i=par.get(i);return i},own=new Map();
 ids.forEach(fi=>f[fi].forEach((a,i)=>own.set(a+'_'+f[fi][(i+1)%f[fi].length],fi)));own.forEach((fi,k)=>{const[a,b]=k.split('_'),g=own.get(b+'_'+a);if(g!=null&&find(g)!==find(fi))par.set(find(fi),find(g))});
 const m=new Map();ids.forEach(fi=>{const r=find(fi);(m.get(r)||m.set(r,[]).get(r)).push(fi)});return[...m.values()].map(fs=>{const o=new Map();fs.forEach(fi=>f[fi].forEach((a,i)=>o.set(a+'_'+f[fi][(i+1)%f[fi].length],fi)));
  const bd=[];o.forEach((fi,k)=>{const[a,b]=k.split('_').map(Number);if(!o.has(b+'_'+a))bd.push([a,b,fi])});return{fs,border:bd}})}
function outlineMoves(v,f,isl,d){const ws=new Map(),mv=new Map();isl.border.forEach(([a,b,fi])=>{const w=cross(fnrm(v,f[fi]),unit(sub(v[b],v[a])));[a,b].forEach(i=>(ws.get(i)||ws.set(i,[]).get(i)).push(w))});
 ws.forEach((w,i)=>{const a=w[0],b=w[1]||w[0],k=1+dot(a,b);mv.set(i,k>1e-3?mul(add(a,b),d/k):mul(a,d))});return mv}
function offsetMove(ns,L){const u=[];ns.forEach(n=>{if(!u.some(m=>dot(m,n)>1-1e-6))u.push(n)});if(!u.length)return[0,0,0];if(u.length===1)return mul(u[0],L);
 if(u.length===2){const k=1+dot(u[0],u[1]);return k>1e-6?mul(add(u[0],u[1]),L/k):mul(u[0],L)}
 const det3=(a,b,c)=>dot(a,cross(b,c));let best=null,bd=0;for(let i=0;i<u.length;i++)for(let j=i+1;j<u.length;j++)for(let k=j+1;k<u.length;k++){const d=Math.abs(det3(u[i],u[j],u[k]));if(d>bd){bd=d;best=[u[i],u[j],u[k]]}}
 if(!best||bd<1e-4){const k=1+dot(u[0],u[1]);return mul(add(u[0],u[1]),L/k)}const[a,b,c]=best,d=det3(a,b,c);return mul(add(add(cross(b,c),cross(c,a)),cross(a,b)),L/d)}
// the direction picked by the X / Y / Z switches of Along Axis, in the piece's own frame (measured: each switch adds Length along its axis; none on: no move)
const axisDisp=(P,F,L)=>{let d=[0,0,0];if(P.x)d=add(d,F[0]);if(P.y!==false)d=add(d,F[1]);if(P.z)d=add(d,F[2]);return mul(d,L)};
// POLYGONS (measured on one cube face and one grid cell):
//  frame: Y the piece's average normal, X its first edge laid flat, Z = X x Y. Length moves the piece along the switched-on axes (Along Axis) or keeps each polygon
//  parallel to itself (Along Normal; Along Vertex Normal instead moves each point along its own normal, as far as makes the polygon move Length).
//  Inset Locked: the inset is Length x tan(Inset Angle) (cube: 1 x tan 45 = 1). The inset is not limited: past the middle the outline turns over (grid cell, inset 1).
//  Scale / Rotation / Translation act on the moved piece round its centre, in its frame. Duplicate keeps the original polygons and adds the moved copy with no walls.
//  Subdivisions: the walls go in equal steps from the old outline to the new one.
function extrudePolys(v,f,ids,P,mode){v=v.slice();f=f.map(l=>l.slice());const S=Math.max(0,P.subdivs|0)+1,L=+P.length||0,ins=P.insetlocked?L*Math.tan((P.insetangle==null?45:+P.insetangle)*deg):+P.inset||0;
 const vfA=vfaces(v,f),f0=f.map(l=>l.slice()),groups=P.merge===false?ids.map(i=>islands(f0,[i])[0]):islands(f0,ids),newF=[];
 groups.forEach(isl=>{const N=unit(isl.fs.map(fi=>fnrm(v,f0[fi])).reduce(add,[0,0,0])),F=frameOf(N,isl.fs.map(fi=>unit(sub(v[f0[fi][1]],v[f0[fi][0]]))).reduce(add,[0,0,0])),pts=[...new Set(isl.fs.flatMap(fi=>f0[fi]))];
  const im=ins?outlineMoves(v,f0,isl,ins):new Map(),vn=new Map();isl.fs.forEach(fi=>{const n=fnrm(v,f0[fi]);f0[fi].forEach(a=>(vn.get(a)||vn.set(a,[]).get(a)).push(n))});
  const disp=a=>{if(mode!=='normal')return axisDisp(P,F,L);if(P.alongvertex){const n=vnormal(v,f0,vfA,a),m=unit(vn.get(a).reduce(add,[0,0,0])),k=dot(n,m);return mul(n,Math.abs(k)>1e-6?L/k:L)}return offsetMove(vn.get(a),L)};
  const q=new Map();pts.forEach(a=>q.set(a,add(add(v[a],disp(a)),im.get(a)||[0,0,0])));
  if(TOPO16.hasXf(P)){const C=avg([...q.values()]),X=xform(P,F,C);q.forEach((p,a)=>q.set(a,X.pt(p)))}
  const rings=[new Map(pts.map(a=>[a,a]))];for(let s=1;s<=S;s++){const r=new Map();pts.forEach(a=>r.set(a,v.push(lerp(v[a],q.get(a),s/S))-1));rings.push(r)}
  if(P.duplicate){isl.fs.forEach(fi=>newF.push(f0[fi].map(a=>rings[S].get(a))));return}
  isl.fs.forEach(fi=>{f[fi]=f0[fi].map(a=>rings[S].get(a))});
  for(let s=1;s<=S;s++)isl.border.forEach(([a,b])=>newF.push([rings[s-1].get(a),rings[s-1].get(b),rings[s].get(b),rings[s].get(a)]))});return{v,f:f.concat(newF)}}
// EDGES and POINTS (measured on a cube edge / corner and a grid border edge / corner):
//  the piece is lifted and a skirt is cut round it a Skirting Ratio of the way along every edge that leaves it. A border edge with Skirting Ratio 0 grows a wall
//  instead (the original sets the ratio to 0 when the selection has a border edge, 0.25 otherwise). Frame: Y the normal, X the edge (for a point: its first edge).
//  Subdivisions: each step k of S adds a ring of points a Skirting Ratio of the way from (old point + k/S of the lift) to its skirt point (cube corner:
//  ratio 0.25, one step -> 0.25 of the skirt offset and 0.375 of the lift). Along Normal with Subdivisions lifts the piece one more step: Length x (1 + (S-1)/S).
//  Transform: an edge piece turns and scales round its middle. A lifted POINT moves by (scale/rotation - 1) applied to the vector from the point's old place to the
//  object centre (measured on the cube corner and the grid corner, which are 6.93 and 5.66 from the centre), and its skirt points turn and scale round their own
//  middle, without the move. This is what the measurements show; it is not explained.
function extrudeSkirt(v,f,T,P,mode){v=v.slice();const L=+P.length||0,S=Math.max(0,P.subdivs|0)+1,D=dmap(f),vf=vfaces(v,f),{be}=border(f);
 let ratio=P.skirtingratio;if(ratio==null)ratio=T.type==='edge'&&T.edges.some(([a,b])=>be.has(ek(a,b)))?0:.25;ratio=+ratio;
 const SE=new Set(),SV=new Set(),wall=[];
 if(T.type==='edge')T.edges.forEach(([a,b])=>{const ab=D.has(a+'_'+b),ba=D.has(b+'_'+a);if((ab&&ba)||((ab||ba)&&ratio>0)){SE.add(ek(a,b));SV.add(a);SV.add(b)}else if(ab)wall.push([a,b]);else if(ba)wall.push([b,a])});else T.ids.forEach(a=>{if(vf[a].length)SV.add(a)});
 const enrm=(a,b)=>unit(add(vnormal(v,f,vf,a),vnormal(v,f,vf,b))),par=new Map(),find=i=>{while(par.get(i)!==i)i=par.get(i);return i},E0=sedges(f);
 const comps=T.type==='edge'?T.edges.map(e=>({pts:e,n:enrm(e[0],e[1]),x:sub(v[e[1]],v[e[0]])})):T.ids.map(a=>{const e=E0.find(e=>e[0]===a||e[1]===a)||[a,a];return{pts:[a],n:vnormal(v,f,vf,a),x:sub(v[e[0]===a?e[1]:e[0]],v[a])}});
 comps.forEach(c=>c.pts.forEach(a=>par.set(a,a)));comps.forEach(c=>{if(c.pts.length>1)par.set(find(c.pts[0]),find(c.pts[1]))});if(T.type==='pnt')E0.forEach(([a,b])=>{if(par.has(a)&&par.has(b))par.set(find(a),find(b))});
 const gN=new Map(),gX=new Map(),gP=new Map();comps.forEach(c=>{const r=find(c.pts[0]);gN.set(r,add(gN.get(r)||[0,0,0],c.n));if(!gX.has(r))gX.set(r,c.x);c.pts.forEach(a=>{const s=gP.get(r)||gP.set(r,new Set()).get(r);s.add(a)})});
 const first=new Map();comps.forEach(c=>c.pts.forEach(a=>{if(!first.has(a))first.set(a,c.n)}));const frame=new Map();gN.forEach((n,r)=>frame.set(r,frameOf(unit(n),gX.get(r))));
 // the lift of one step (unit k = 1 of S) and the full lift of the moved point
 const lift=a=>mode==='normal'?mul(first.get(a),L):axisDisp(P,frame.get(find(a)),L),topOf=a=>add(v[a],mode==='normal'?mul(lift(a),1+(S-1)/S):lift(a));
 const xf=TOPO16.hasXf(P)&&mode!=='normal',top=new Map();
 // moved points (and wall tops)
 const movedOf=new Map();SV.forEach(a=>movedOf.set(a,topOf(a)));wall.forEach(e=>e.forEach(a=>{if(!movedOf.has(a))movedOf.set(a,topOf(a))}));
 if(xf){const byG=new Map();movedOf.forEach((p,a)=>{const r=find(a);(byG.get(r)||byG.set(r,[]).get(r)).push(a)});
  byG.forEach((as,r)=>{const F=frame.get(r);if(T.type==='pnt')as.forEach(a=>{const X=xform(P,F,[0,0,0]),o=mul(v[a],-1);movedOf.set(a,add(add(movedOf.get(a),X.T),sub(X.vec(o),o)))});
   else{const X=xform(P,F,avg(as.map(a=>movedOf.get(a))));as.forEach(a=>movedOf.set(a,X.pt(movedOf.get(a))))}})}
 // border walls
 const nf=f.map(l=>l.slice()),wallF=[],wtop=new Map(),wring=(a,k)=>{const key=a+':'+k;if(!wtop.has(key))wtop.set(key,v.push(k===S?movedOf.get(a):mode==='normal'?add(v[a],mul(lift(a),k/S)):lerp(v[a],movedOf.get(a),k/S))-1);return wtop.get(key)};
 wall.forEach(([a,b])=>{for(let k=1;k<=S;k++)wallF.push([k===1?b:wring(b,k-1),k===1?a:wring(a,k-1),wring(a,k),wring(b,k)])});
 // the skirt; origin of every skirt point (for the rings)
 const org=new Map(),sk=new Map(),SKP=(s,x)=>{const k=s+'>'+x;if(!sk.has(k)){const id=v.push(lerp(v[s],v[x],ratio))-1;sk.set(k,id);org.set(id,s)}return sk.get(k)},out=[],pieces=[];
 const inner=(l,ri)=>{const n=l.length,a=l[ri],id=v.push(add(v[a],mul(add(sub(v[l[(ri+n-1)%n]],v[a]),sub(v[l[(ri+1)%n]],v[a])),ratio)))-1;org.set(id,a);return id};
 nf.forEach(l=>{if(!l.some(a=>SV.has(a))){out.push(l);return}const n=l.length,sel=l.map(a=>SV.has(a)),eS=l.map((a,i)=>SE.has(ek(a,l[(i+1)%n])));
  if(eS.every(x=>x)){const C=l.map((a,i)=>inner(l,i));out.push(C);l.forEach((a,i)=>pieces.push([a,l[(i+1)%n],C[(i+1)%n],C[i]]));return}
  let st=0;while(sel[st]&&eS[(st+n-1)%n])st++;const rest=[];
  for(let q=0;q<n;q++){const i=(st+q)%n,a=l[i];if(!sel[i]){rest.push(a);continue}
   const run=[i];while(eS[run[run.length-1]]&&run.length<n){run.push((run[run.length-1]+1)%n);q++}
   const p=l[(run[0]+n-1)%n],nx=l[(run[run.length-1]+1)%n],K=run.map((ri,j)=>j===0&&j===run.length-1?null:j===0?SKP(l[ri],p):j===run.length-1?SKP(l[ri],nx):inner(l,ri));
   if(run.length===1){const s=l[run[0]],A=SKP(s,p),B=SKP(s,nx);rest.push(A,B);pieces.push([A,s,B])}
   else{rest.push(...K);for(let j=0;j+1<run.length;j++)pieces.push([l[run[j]],l[run[j+1]],K[j+1],K[j]])}}
  if(new Set(rest).size>=3)out.push(rest)});
 // a lifted point's skirt turns and scales round its own middle (measured on the cube and grid corners)
 if(xf&&T.type==='pnt'){const bySrc=new Map();org.forEach((a,id)=>(bySrc.get(a)||bySrc.set(a,[]).get(a)).push(id));
  bySrc.forEach((ids,a)=>{const X=xform(Object.assign({},P,{tx:0,ty:0,tz:0}),frame.get(find(a)),avg(ids.map(i=>v[i])));ids.forEach(i=>{v[i]=X.pt(v[i])})})}
 // subdivision rings between the skirt and the lifted piece
 const ring=new Map(),R=(id,k)=>{if(k===0)return id;const key=id+':'+k;if(!ring.has(key)){const a=org.get(id),qk=add(v[a],mul(lift(a),k/S));ring.set(key,v.push(lerp(qk,v[id],ratio))-1)}return ring.get(key)};
 const walls=[];pieces.forEach((pc,pi)=>{if(S>1)pc.forEach((a,i)=>{const b=pc[(i+1)%pc.length];if(org.has(a)&&org.has(b))for(let k=1;k<S;k++)walls.push([R(a,k-1),R(b,k-1),R(b,k),R(a,k)])});
  pieces[pi]=pc.map(a=>org.has(a)?R(a,S-1):a)});
 SV.forEach(a=>{v[a]=movedOf.get(a)});return{v,f:out.concat(pieces,walls,wallF)}}
const OPS=TOPO12.OPS;
OPS.ExtrudeComponentAxis=(v,f,T,P)=>{P=Object.assign({},TOPO16.DEFS.ExtrudeComponentAxis.start,P);if(T.type==='obj')return null;return T.type==='poly'?extrudePolys(v,f,T.ids,P,'axis'):extrudeSkirt(v,f,T,P,'axis')};
OPS.ExtrudeComponentNormal=(v,f,T,P)=>{P=Object.assign({},TOPO16.DEFS.ExtrudeComponentNormal.start,P);if(T.type==='obj')return null;return T.type==='poly'?extrudePolys(v,f,T.ids,P,'normal'):extrudeSkirt(v,f,T,P,'normal')};
OPS.InsetPolygons=(v,f,T,P)=>OPS.ExtrudeComponentAxis(v,f,T,Object.assign({},TOPO16.DEFS.InsetPolygons.start,P))})();
// topo12 fills in the starting value of every setting not given
(()=>{const _t12=topo12;topo12=function(name,P,quiet){const D=TOPO16.DEFS[name],full=Object.assign({},D?D.start:{},P||{});return _t12.call(this,name,full,quiet)}})();
// ---------------------------------------------------------------- Split / Subdivide settings
(()=>{const{add,sub,mul,dot,cross,len,unit,lerp,ek,avg,fnrm,dmap,rot,sedges}=TOPO16,OPS=TOPO12.OPS,base={};['SplitPolygon','SubdividePolygon','MeshLocalSubdivision','SubdivideEdge','SplitEdge','WeldPoints','SymmetrizePolygon'].forEach(k=>base[k]=OPS[k]);
const st=(n,P)=>Object.assign({},TOPO16.DEFS[n].start,P||{});
// the polygons that came out of the selected ones: at most one of their corners is an old point
const derived=(n0,f)=>f.map((l,i)=>l.filter(a=>a<n0).length<=1?i:-1).filter(i=>i>=0);
// Subdivide Polygons: Subdivisions repeats the split on the new polygons (measured: 2 -> each cube face / grid cell in 16). Type 1 (measured) cuts each corner
// off through the edge middles and keeps the middle polygon made of the edge middles; neighbours get the edge middles.
function subdivOnce(v,f,S,type){v=v.slice();const inS=i=>!S||S.has(i),M=new Map(),mid=(a,b)=>{const k=ek(a,b);if(!M.has(k))M.set(k,v.push(lerp(v[a],v[b],.5))-1);return M.get(k)},out=[];
 f.forEach((l,fi)=>{if(inS(fi))l.forEach((a,i)=>mid(a,l[(i+1)%l.length]))});
 f.forEach((l,fi)=>{const n=l.length;if(inS(fi)){if(type===1){l.forEach((a,i)=>out.push([a,mid(a,l[(i+1)%n]),mid(l[(i+n-1)%n],a)]));out.push(l.map((a,i)=>mid(a,l[(i+1)%n])))}
   else{const c=v.push(avg(l.map(a=>v[a])))-1;l.forEach((a,i)=>out.push([a,mid(a,l[(i+1)%n]),c,mid(l[(i+n-1)%n],a)]))}}
  else{const g=[];l.forEach((a,i)=>{g.push(a);const m=M.get(ek(a,l[(i+1)%n]));if(m!=null)g.push(m)});out.push(g)}});return{v,f:out}}
OPS.SubdividePolygon=(v,f,T,P)=>{P=st('SubdividePolygon',P);if(T.type!=='poly'&&T.type!=='obj')return null;let S=T.type==='obj'?null:new Set(T.ids),r={v,f};
 for(let k=0;k<Math.max(1,P.subdivisions|0);k++){const n0=r.v.length;r=subdivOnce(r.v,r.f,S,+P.subdivtype===1?1:0);if(S)S=new Set(derived(n0,r.f))}return r};
// Local Subdivision Refinement: Level repeats the refinement on the new polygons (measured: level 2 on a cube face / grid cell). Rule 1 (measured on flat
// polygons only): each polygon becomes a 3 x 3 pattern: edge points a quarter from each end, inner points half-way between each corner and the centre.
// On curved surfaces the original's rule 1 may also round the shape (Doo-Sabin); that is not measured.
function dooOnce(v,f,S){v=v.slice();const E=new Map(),ep=(a,b)=>{const k=a+'>'+b;if(!E.has(k))E.set(k,v.push(lerp(v[a],v[b],.25))-1);return E.get(k)};
 const D=dmap(f),res=[];f.forEach((l,fi)=>{const n=l.length;if(!S.has(fi)){const g=[];l.forEach((a,i)=>{const b=l[(i+1)%n],o=D.get(b+'_'+a);g.push(a);if(o!=null&&S.has(o))g.push(ep(a,b),ep(b,a))});res.push(g);return}
  const c=avg(l.map(a=>v[a])),inn=l.map(a=>v.push(lerp(v[a],c,.5))-1);res.push(inn.slice());
  l.forEach((a,i)=>{const b=l[(i+1)%n],p=l[(i+n-1)%n];res.push([ep(a,b),ep(b,a),inn[(i+1)%n],inn[i]]);res.push([a,ep(a,b),inn[i],ep(a,p)])})});return{v,f:res}}
OPS.MeshLocalSubdivision=(v,f,T,P)=>{P=st('MeshLocalSubdivision',P);if(T.type!=='poly')return null;let r={v,f},ids=T.ids;
 for(let k=0;k<Math.max(1,P.subdivisionlevel|0);k++){const n0=r.v.length;r=+P.subdivisionrule===1?dooOnce(r.v,r.f,new Set(ids)):base.MeshLocalSubdivision(r.v,r.f,{type:'poly',ids},{});ids=derived(n0,r.f)}return r};
// Split Polygon: Tangent X / Y / Z move the new middle point in the polygon's frame (measured on a cube face and a grid cell, both 0.5 in object units):
// Z is the normal, Y the polygon plane's direction nearest to (0, -1, 0.1) (straight down, tipped slightly towards +Z: this fits both measured faces; the
// original's exact reference direction is not known), X = Y x Z. Split Type 1 (measured) splits through the edge middles instead, like Subdivide Polygons.
OPS.SplitPolygon=(v,f,T,P)=>{P=st('SplitPolygon',P);if(T.type!=='poly')return null;const r=+P.splittype===1?subdivOnce(v,f,new Set(T.ids),0):base.SplitPolygon(v,f,T,{});
 if(!(+P.tanx||+P.tany||+P.tanz))return r;const W=unit([0,-1,.1]),nv=r.v.slice(),n0=+P.splittype===1?v.length:v.length;
 // the middle points are the new points that every new polygon of one old polygon shares
 T.ids.forEach((fi,k)=>{const l=f[fi],N=fnrm(v,l),c=avg(l.map(a=>v[a]));const id=nv.findIndex((p,i)=>i>=n0&&len(sub(p,c))<1e-9);if(id<0)return;
  let Y=sub(W,mul(N,dot(W,N)));Y=len(Y)<1e-6?[0,0,1]:unit(Y);const X=cross(Y,N);nv[id]=add(c,add(add(mul(X,+P.tanx||0),mul(Y,+P.tany||0)),mul(N,+P.tanz||0)))});return{v:nv,f:r.f}};
// Parallel Edge Loop (Subdivide Edges / Split Edges, measured on a cube edge and a grid edge): the selection grows along its ring of four-sided polygons
// (each step crosses a quad to its opposite edge) until the ring closes or reaches a border or a polygon that is not four-sided.
const ringOf=(f,T)=>{const D=dmap(f),r=[];const seen=new Set();T.edges.forEach(e=>{const both=[];let[x,y]=e;
  const go=(x,y,acc)=>{for(let g=0;g<100000;g++){const k=ek(x,y);if(seen.has(k))return;seen.add(k);acc.push([x,y]);const F=D.get(y+'_'+x);if(F==null||f[F].length!==4)return;const l=rot(f[F],y);/* l = [y, x, r, s]: the opposite edge r -> s is parallel to x -> y */x=l[2];y=l[3]}};
  // across the polygon on one side (where the edge runs y -> x) and then the other (where it runs x -> y)
  go(x,y,both);seen.delete(ek(x,y));both.shift();const back=[];go(y,x,back);back.forEach(([p,q])=>both.push([q,p]));r.push(...both)});return r};
OPS.SubdivideEdge=(v,f,T,P)=>{P=st('SubdivideEdge',P);if(T.type!=='edge')return null;const es=P.paralleledgeloop?ringOf(f,T):T.edges;return base.SubdivideEdge(v,f,{type:'edge',edges:es},{subdivisions:P.subdivisions,ratio:P.ratio,connect:P.connect})};
OPS.SplitEdge=(v,f,T,P)=>{P=st('SplitEdge',P);if(T.type!=='edge')return null;const es=P.paralleledgeloop?ringOf(f,T):T.edges;return base.SubdivideEdge(v,f,{type:'edge',edges:es},{subdivisions:2,ratio:P.ratioedge/100,connect:P.connect!==false})};
// Weld Points: with Use Distance on, only selected points within Distance of each other are welded (measured: two cube corners 8 apart stay apart)
OPS.WeldPoints=(v,f,T,P)=>{P=st('WeldPoints',P);if(T.type!=='pnt')return null;if(!P.usedistance)return base.WeldPoints(v,f,T,P);
 const ids=T.ids,par=new Map(ids.map(a=>[a,a])),find=a=>{while(par.get(a)!==a)a=par.get(a);return a};ids.forEach((a,i)=>ids.slice(i+1).forEach(b=>{if(len(sub(v[a],v[b]))<=+P.distance)par.set(find(b),find(a))}));
 const g=new Map();ids.forEach(a=>{const r=find(a);(g.get(r)||g.set(r,[]).get(r)).push(a)});const to=new Map(),nv=v.slice();g.forEach(as=>{if(as.length<2)return;const id=nv.push(avg(as.map(a=>v[a])))-1;as.forEach(a=>to.set(a,id))});
 return{v:nv,f:f.map(l=>l.map(a=>to.has(a)?to.get(a):a))}};
// Symmetrize Polygons: Symmetry Plane 0 YZ, 1 XZ, 2 XY (measured 0 and 1); Plane Offset shifts the mirror: c' = offset - c (measured: cube face x -4 -> 4.5).
// Open-border edges lying in the mirror (c = offset/2, within Weld Tolerance) are shared, as in round 12.
OPS.SymmetrizePolygon=(v,f,T,P)=>{P=st('SymmetrizePolygon',P);if(T.type!=='poly'&&T.type!=='obj')return null;const k=Math.max(0,Math.min(2,+P.symmetryplane|0)),off=+P.planeoffset||0,m=off/2;
 v=v.slice();const ids=T.type==='obj'?f.map((_,i)=>i):T.ids,tol=P.weldtolerance!=null?+P.weldtolerance:.1,D=dmap(f),keep=new Set();
 ids.forEach(fi=>f[fi].forEach((a,i)=>{const b=f[fi][(i+1)%f[fi].length];if(!D.has(b+'_'+a)&&Math.abs(v[a][k]-m)<tol&&Math.abs(v[b][k]-m)<tol){keep.add(a);keep.add(b)}}));keep.forEach(a=>{v[a]=v[a].slice();v[a][k]=m});
 const map=new Map(),mp=a=>{if(keep.has(a))return a;if(!map.has(a)){const p=v[a].slice();p[k]=off-p[k];map.set(a,v.push(p)-1)}return map.get(a)};ids.forEach(fi=>f[fi].forEach(mp));return{v,f:f.concat(ids.map(fi=>f[fi].map(mp).reverse()))}};
})();
// ---------------------------------------------------------------- Slice, Dice, Filter Polygons settings
(()=>{const{add,sub,mul,dot,cross,len,unit,lerp,ek,avg,fnrm,dmap,sedges}=TOPO16,OPS=TOPO12.OPS,st=(n,P)=>Object.assign({},TOPO16.DEFS[n].start,P||{});
// cut the chosen polygons (S: set of indices, null = all) with the plane through o with normal n; neighbours get the new points on shared edges.
// map[i] lists the polygons polygon i became.
function cutPlane(v,f,S,o,n,tol){v=v.slice();const cut=new Map(),d=a=>{const x=dot(sub(v[a],o),n);return Math.abs(x)<tol?0:x},out=[],map=[];
 const X=(a,b)=>{const k=ek(a,b);if(!cut.has(k)){const da=d(a),db=d(b);cut.set(k,v.push(lerp(v[a],v[b],da/(da-db)))-1)}return cut.get(k)};
 f.forEach((l,fi)=>{if(S&&!S.has(fi))return;const s=l.map(d);if(s.every(x=>x>=0)||s.every(x=>x<=0))return;l.forEach((a,i)=>{if(s[i]*s[(i+1)%l.length]<0)X(a,l[(i+1)%l.length])})});
 f.forEach((l,fi)=>{const s=l.map(d),n2=l.length;if(S&&!S.has(fi)||s.every(x=>x>=0)||s.every(x=>x<=0)){const g=[];l.forEach((a,i)=>{g.push(a);const m=cut.get(ek(a,l[(i+1)%n2]));if(m!=null)g.push(m)});map.push([out.push(g)-1]);return}
  const A=[],B=[];l.forEach((a,i)=>{const b=l[(i+1)%n2];if(s[i]>=0)A.push(a);if(s[i]<=0)B.push(a);if(s[i]*s[(i+1)%n2]<0){const c=X(a,b);A.push(c);B.push(c)}});const ids=[];if(A.length>2)ids.push(out.push(A)-1);if(B.length>2)ids.push(out.push(B)-1);map.push(ids)});return{v,f:out,map}}
// Disconnect (Slice Action 1 / Disconnect Edges, measured): the edges of the cut polygons that lie on a cut plane are opened. A point on them gets one copy
// per group of its polygons that still hang together across edges that were not opened (a point whose polygons stay joined through a neighbour keeps one).
function disconnect(v,f,S,planes,tol){const onP=a=>planes.some(([o,n])=>Math.abs(dot(sub(v[a],o),n))<tol),open=new Set();
 f.forEach((l,fi)=>{if(S&&!S.has(fi))return;l.forEach((a,i)=>{const b=l[(i+1)%l.length];if(planes.some(([o,n])=>Math.abs(dot(sub(v[a],o),n))<tol&&Math.abs(dot(sub(v[b],o),n))<tol))open.add(ek(a,b))})});
 if(!open.size)return{v,f};v=v.slice();f=f.map(l=>l.slice());const pts=new Set([...open].flatMap(k=>k.split('_').map(Number)));
 pts.forEach(p=>{const fs=[];f.forEach((l,fi)=>{if(l.includes(p))fs.push(fi)});const par=new Map(fs.map(x=>[x,x])),find=x=>{while(par.get(x)!==x)x=par.get(x);return x};
  fs.forEach((x,i)=>fs.slice(i+1).forEach(y=>{const lx=f[x],ly=f[y],ix=lx.indexOf(p);[lx[(ix+1)%lx.length],lx[(ix+lx.length-1)%lx.length]].forEach(q=>{if(ly.includes(q)&&!open.has(ek(p,q)))par.set(find(y),find(x))})}));
  const groups=new Map();fs.forEach(x=>{const r=find(x);(groups.get(r)||groups.set(r,[]).get(r)).push(x)});[...groups.values()].slice(1).forEach(g=>{const id=v.push(v[p].slice())-1;g.forEach(x=>{f[x]=f[x].map(a=>a===p?id:a)})})});return{v,f}}
const bbox=(v,ids,ax)=>{let lo=1e30,hi=-1e30;ids.forEach(a=>{const c=dot(v[a],ax);lo=Math.min(lo,c);hi=Math.max(hi,c)});return[lo,hi]};
// Slice Polygons: Slice Plane 0 / 1 / 2 cuts across X / Y / Z (measured 0, 1). With Use Bounding Box the plane sits Plane Offset (%) of the way across the
// selection's box (measured 50, 75), otherwise at Plane Offset in object units (only measured where it cuts nothing). Number of Slices n spreads n planes
// Slice Spacing % of the box apart, centred on that position (measured: 2 slices 0.5% apart). Slice Action 1 opens the cut (see Disconnect).
OPS.SlicePolygons=(v,f,T,P)=>{P=st('SlicePolygons',P);if(T.type!=='poly'&&T.type!=='obj')return null;const S=T.type==='obj'?null:new Set(T.ids),pts=S?[...new Set(T.ids.flatMap(i=>f[i]))]:v.map((_,i)=>i);
 const k=Math.max(0,Math.min(2,+P.sliceplane|0)),n=[0,0,0];n[k]=1;const[lo,hi]=bbox(v,pts,n),size=hi-lo,c=P.usebbox!==false?lo+size*(+P.planeoffsetbboxpercentage)/100:+P.planeoffset||0,tol=+P.tolerance||1e-3;
 const ns=Math.max(1,P.nbslices|0),planes=[];for(let i=0;i<ns;i++)planes.push([mul(n,c+(i-(ns-1)/2)*(+P.slicespacing)/100*size),n]);
 let r={v,f},Sx=S;planes.forEach(([o,nn])=>{const q=cutPlane(r.v,r.f,Sx,o,nn,tol);if(Sx){const S2=new Set();Sx.forEach(i=>q.map[i].forEach(j=>S2.add(j)));Sx=S2}r={v:q.v,f:q.f}});
 return +P.sliceaction===1?disconnect(r.v,r.f,Sx,planes,tol):r};
// Dice Polygons (in the selection's own frame, as in round 12): Style 2 cuts across X and Z, Style 3 across X, Y and Z (measured); styles 0 and 1 are not
// measured: here 0 cuts across X only and 1 across X and Y. Number of Slices X / Y / Z: n planes dividing the box into n+1 equal parts (measured 2).
// Grid-like: cuts dividing the box into round(size / Grid Size) equal parts (measured with Grid Size 1: cube 8 x 8, grid cell not cut).
// Disconnect Edges opens the cuts (see Disconnect; measured on a grid cell).
OPS.DicePolygons=(v,f,T,P)=>{P=st('DicePolygons',P);if(T.type!=='poly'&&T.type!=='obj')return null;const ids=T.type==='obj'?f.map((_,i)=>i):T.ids,fr=T.type==='obj'?[[1,0,0],[0,1,0],[0,0,1]]:TOPO12.localFrame(v,f,ids),pts=[...new Set(ids.flatMap(i=>f[i]))];
 const style=+P.style,axes=style===3?[0,1,2]:style===2?[0,2]:style===1?[0,1]:[0],tol=+P.tolerance||1e-3,nb=[P.nbslicesx,P.nbslicesy,P.nbslicesz].map(x=>Math.max(0,x|0)),planes=[];
 axes.forEach(k=>{const[lo,hi]=bbox(v,pts,fr[k]),size=hi-lo;if(size<1e-9)return;let n;if(P.gridlike){n=Math.max(1,Math.round(size/Math.max(1e-6,+P.gridsize||1)))}else n=nb[k]+1;for(let i=1;i<n;i++)planes.push([mul(fr[k],lo+size*i/n),fr[k]])});
 let S=T.type==='obj'?null:new Set(ids),r={v,f};planes.forEach(([o,n])=>{const q=cutPlane(r.v,r.f,S,o,n,tol);if(S){const S2=new Set();S.forEach(i=>q.map[i].forEach(j=>S2.add(j)));S=S2}r={v:q.v,f:q.f}});
 return P.disconnectedges?disconnect(r.v,r.f,S,planes,tol):r};
// Filter Polygons: Filter Polygon Areas 1 switches from joining flat neighbours to the area filter, which with its starting threshold 0 removes nothing
// (measured). Removing polygons smaller than a threshold above 0 is not measured and not built. Dissolve By Pair (measured on the grid): each polygon,
// in order, is joined only to its first neighbour (in its edge order) that is not yet taken and lies flat with it.
const base=OPS.FilterPolygon;
OPS.FilterPolygon=(v,f,T,P)=>{P=st('FilterPolygon',P);if(T.type!=='poly'&&T.type!=='obj')return null;if(+P.filterpolygonareas===1)return{v,f};if(!P.dissolvebypair)return base(v,f,T,P);
 const S=T.type==='obj'?null:new Set(T.ids),D=dmap(f),thr=Math.cos(((+P.polygonanglethreshold||0)+.01)*Math.PI/180),N=f.map(l=>fnrm(v,l)),taken=new Set(),es=[];
 f.forEach((l,fi)=>{if(taken.has(fi)||(S&&!S.has(fi)))return;for(let i=0;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length],o=D.get(b+'_'+a);if(o==null||o===fi||taken.has(o)||(S&&!S.has(o))||dot(N[fi],N[o])<thr)continue;
   taken.add(fi);taken.add(o);l.forEach((x,j)=>{const y=l[(j+1)%l.length];if(D.get(y+'_'+x)===o)es.push([x,y])});break}});
 if(!es.length)return{v,f};
 // join the pairs, then drop points left in the middle of a straight edge (as round 12 does after joining)
 const r=TOPO16.dissolve(v,f,es);if(!P.collapsesplitedges)return r;const val=new Map();sedges(r.f).forEach(e=>e.forEach(a=>val.set(a,(val.get(a)||0)+1)));const touched=new Set(es.flat());
 return{v:r.v,f:r.f.map(l=>l.filter((a,i)=>{if(!touched.has(a)||val.get(a)!==2)return true;const p=l[(i+l.length-1)%l.length],n=l[(i+1)%l.length];return dot(unit(sub(v[a],v[p])),unit(sub(v[n],v[a])))<1-1e-6}))}};
})();
// ---------------------------------------------------------------- Bevel: Center
// Measured (cube edge and face, grid border edge and cell): Center c moves the strip sideways. The polygon on the "plus" side is cut k(1 + c) from the edge,
// the other k(1 - c), where k keeps the strip as wide as at c = 0 (2h): k = 2h / sqrt(2 + 2c^2 + 2(1 - c^2) cos(angle between the normals)); an open border
// edge counts as flat. Plus side: for polygons, the selected side; for edges, the polygon in which the edge runs backwards (cube edge 0: 0.3162 / 0.9487).
// Not built (changing them gives the measured results listed in the report, whose rule is not found): Units 2, Distance Type 2, Rounding Subdivisions, Miter.
(()=>{const{add,sub,mul,dot,cross,len,unit,lerp,ek,avg,fnrm,dmap,sedges}=TOPO16,OPS=TOPO12.OPS,base=OPS.BevelComponent;
function bevelEdges(v,f,es,P,plus){const ratio=P&&P.ratio!=null?P.ratio:.5,D=dmap(f),BE=new Set(es.map(e=>ek(e[0],e[1]))),BV=new Set(es.flat()),inc=v.map(()=>[]);sedges(f).forEach(([a,b])=>{const L=len(sub(v[a],v[b]));inc[a].push(L);inc[b].push(L)});
 const mean=a=>a.reduce((s,x)=>s+x,0)/(a.length||1),h=ratio/8*mean(es.map(([a,b])=>mean(inc[a].concat(inc[b])))),N=f.map(l=>fnrm(v,l)),nv=v.slice();
 const cc=+(P&&P.center)||0,pOf=(a,b,fi)=>{const A=D.get(a+'_'+b),B=D.get(b+'_'+a),cn=A==null||B==null?1:Math.max(-1,Math.min(1,dot(N[A],N[B]))),s=fi==null?0:plus(a,b,A,B)===fi?1:-1;
  // c = 0: h / cos(half the angle between the two normals), as in round 12; Center c: the two sides get k(1 + c) and k(1 - c), the strip keeping its width 2h
  if(!cc)return A==null||B==null?h:h/Math.max(.2,Math.cos(Math.acos(cn)/2));const k=2*h/Math.sqrt(2+2*cc*cc+2*(1-cc*cc)*cn);return k*(1+s*cc)};
 // per bevelled point: the fan of polygons round it, and one new point per polygon corner / per other edge
 const corner=new Map(),onEdge=new Map(),caps=[],keepOld=new Set();
 BV.forEach(c=>{const fs=[];f.forEach((l,fi)=>{const i=l.indexOf(c);if(i>=0)fs.push({fi,prev:l[(i+l.length-1)%l.length],next:l[(i+1)%l.length]})});if(!fs.length)return;
  let start=fs.find(x=>!fs.some(y=>y.next===x.prev))||fs[0];const fan=[start],open=!fs.some(y=>y.next===start.prev);while(fan.length<fs.length){const n=fs.find(x=>x.prev===fan[fan.length-1].next&&!fan.includes(x));if(!n)break;fan.push(n)}
  const tOn=new Map(),isB=x=>BE.has(ek(c,x));
  fan.forEach(F=>{const up=unit(sub(v[F.prev],v[c])),un=unit(sub(v[F.next],v[c])),sn=Math.max(.05,len(cross(up,un))),bp=isB(F.prev),bn=isB(F.next);
   if(bp&&bn)corner.set(F.fi+'_'+c,nv.push(add(v[c],add(mul(up,pOf(c,F.next,F.fi)/sn),mul(un,pOf(c,F.prev,F.fi)/sn))))-1);
   else if(bp)(tOn.get(F.next)||tOn.set(F.next,[]).get(F.next)).push(pOf(c,F.prev,F.fi)/sn);else if(bn)(tOn.get(F.prev)||tOn.set(F.prev,[]).get(F.prev)).push(pOf(c,F.next,F.fi)/sn)});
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
OPS.BevelComponent=(v,f,T,P)=>{P=Object.assign({},TOPO16.DEFS.BevelComponent.start,P||{});if(T.type==='obj')return null;if(T.type==='pnt'||!+P.center)return base(v,f,T,P);
 if(T.type==='edge'){const ES=new Map(T.edges.map(([a,b])=>[ek(a,b),[a,b]]));return bevelEdges(v,f,T.edges,P,(a,b,A,B)=>{const e=ES.get(ek(a,b));if(!e)return-1;return e[0]===a?B:A})}
 const S=new Set(T.ids),D=dmap(f),es=sedges(f).filter(([a,b])=>{const A=D.get(a+'_'+b),B=D.get(b+'_'+a);return S.has(A)!==S.has(B)});return es.length?bevelEdges(v,f,es,P,(a,b,A,B)=>S.has(A)?A:B):{v,f}};
})();
// ---------------------------------------------------------------- Polygon Reduction settings
// Ratio: the points kept are n x (1 - Ratio/100) rounded half up (round 12 rounded up; the two differ only when the product is not k - 0.5 or k: measured
// with Use LOD on the grid: 81 x 0.1 = 8.1 -> 8 points). Use LOD: the reduction runs at LOD Min Ratio (90) instead of Ratio (measured: cube -> 4 points,
// grid -> 8 points; which 8 is not reproduced, see the order note in round 12). Every other setting changed nothing in the measurements (most were measured
// at Ratio 0, where nothing is removed) and is kept but not used; Ratio Method 1 (by point count) is not built.
(()=>{const OPS=TOPO12.OPS,base=OPS.PolygonReduction;
OPS.PolygonReduction=(v,f,T,P)=>{P=Object.assign({},TOPO16.DEFS.PolygonReduction.start,P||{});if(T.type==='poly')return{v,f};if(T.type!=='obj')return null;
 const n=new Set(f.flat()).size||v.length,r=P.uselod?+P.lodminratio:+P.ratio,keep=Math.max(4,Math.floor(n*(1-r/100)+.5+1e-9));return base(v,f,T,Object.assign({},P,{ratio:100*(1-keep/n)}))}})();
// ---------------------------------------------------------------- the tools' settings page and command line
// A polygon tool stays "live" after it is applied, as the original's operator does: its page lists every setting under its Softimage name and changing one
// re-runs the tool on the mesh as it was before the tool, with the same components. Command line:
//   ApplyTopoOp "ExtrudeComponentAxis", "cube.poly[0,1]"     apply a tool (the target is optional: the current selection is used)
//   SetValue "ExtrudeComponentAxis.length", 2                 change a setting of the last application of that tool and re-run it
//   GetValue "ExtrudeComponentAxis.length"                    read it back       InspectObj "ExtrudeComponentAxis"   open its page
// kinds: used = followed by AfterImage (rule from the measurements); stored = changed nothing in the measurements, kept only; notbuilt = changes the
// original's result but its rule is not found (see the notes above)
TOPO16.USED={ExtrudeComponentAxis:'duplicate length inset insetlocked insetangle x y z merge skirtingratio subdivs sx sy sz rx ry rz tx ty tz',ExtrudeComponentNormal:'duplicate length inset insetlocked insetangle skirtingratio subdivs alongvertex',
 InsetPolygons:'duplicate length inset insetlocked insetangle x y z merge skirtingratio subdivs sx sy sz rx ry rz tx ty tz',BevelComponent:'ratio center',DicePolygons:'style tolerance nbslicesx nbslicesy nbslicesz gridlike gridsize disconnectedges',
 SlicePolygons:'sliceplane planeoffset planeoffsetbboxpercentage tolerance nbslices slicespacing usebbox sliceaction',SubdividePolygon:'subdivisions subdivtype',MeshLocalSubdivision:'subdivisionlevel subdivisionrule',
 SplitPolygon:'tanx tany tanz splittype',SplitEdge:'ratioedge paralleledgeloop connect',SubdivideEdge:'subdivisions paralleledgeloop connect',SymmetrizePolygon:'symmetryplane planeoffset weldtolerance',WeldPoints:'distance usedistance',
 WeldEdges:'distance',FilterPoints:'distance',FilterEdge:'EdgeLengthThreshold',FilterPolygon:'polygonanglethreshold filterpolygonareas dissolvebypair collapsesplitedges',PolygonReduction:'ratio uselod lodminratio',SpinEdge:'spin',OffsetPolygons:'offset'};
TOPO16.NOTBUILT={BevelComponent:'units distancetype nbsubdivs miter',DicePolygons:'',PolygonReduction:'ratiomethod'};
TOPO16.kind=(name,id)=>{const has=(m,x)=>((m[name]||'').split(' ').includes(x));return has(TOPO16.USED,id)?'used':has(TOPO16.NOTBUILT,id)?'notbuilt':'stored'};
TOPO16.live=null;
(()=>{const _t12=topo12;topo12=function(name,P,quiet){if(!sel||!isMesh(sel))return _t12.apply(this,arguments);const o=sel,before={v:o.v.map(p=>p.slice()),f:o.f.map(l=>l.slice())},c=comp,ids=[...cs],full=Object.assign({},(TOPO16.DEFS[name]||{}).start||{},P||{});
 const ok=_t12.call(this,name,full,quiet);if(ok&&!TOPO16.replaying){TOPO16.live={o,name,before,comp:c,ids,P:full};if(!quiet&&TOPO16.DEFS[name])page16()}else if(ok&&TOPO16.live)TOPO16.live.P=full;return ok}})();
// re-run the live tool with one setting changed
function setTopo16(name,id,val){const L=TOPO16.live;if(!L||L.name.toLowerCase()!==String(name).toLowerCase()){say('SetValue: '+name+' has not been applied yet (apply it first, e.g. ApplyTopoOp "'+name+'")');return false}
 const D=TOPO16.DEFS[L.name],key=Object.keys(D.start).find(k=>k.toLowerCase()===String(id).toLowerCase());if(!key){say('SetValue: '+L.name+' has no setting named '+id+'. Its settings: '+Object.keys(D.start).join(', '));return false}
 const like=D.start[key];let v=val;if(typeof like==='boolean'||key==='skirtingratio'&&typeof v==='boolean'){const s=String(v).trim().toLowerCase();v=typeof v==='boolean'?v:['true','1','yes','on','-1'].includes(s)?true:['false','0','no','off',''].includes(s)?false:null;if(v==null){say('SetValue: '+L.name+'.'+key+' needs True or False');return false}}
 else{v=Number(String(v).trim());if(String(val).trim()===''||!isFinite(v)){say('SetValue: '+L.name+'.'+key+' needs a number, not "'+val+'"');return false}}
 const P=Object.assign({},L.P,{[key]:v});if(!objs.includes(L.o)){say(L.name+': its object was deleted');return false}
 setSel([L.o]);L.o.v=L.before.v.map(p=>p.slice());L.o.f=L.before.f.map(l=>l.slice());comp=L.comp;cs.clear();L.ids.forEach(i=>cs.add(i));TOPO16.replaying=1;let ok;try{ok=topo12(L.name,P,1)}finally{TOPO16.replaying=0}
 if(ok){L.P=P;say(L.name+'.'+key+' = '+v+(TOPO16.kind(L.name,key)==='stored'?' (recorded only: changing it made no difference in the measurements)':TOPO16.kind(L.name,key)==='notbuilt'?' (recorded only: its rule is not known yet)':'')+': '+L.o.v.length+' points, '+L.o.f.length+' polygons');if($('#topo16')&&$('#topo16').style.display!=='none')page16()}return ok}
function page16(){const L=TOPO16.live;let b=$('#topo16');if(!b){b=el('div');b.id='topo16';b.style.cssText='position:absolute;right:12px;top:60px;z-index:26;background:var(--base);border:1px solid var(--accent);border-radius:3px;width:330px;max-height:80vh;display:none;flex-direction:column;box-shadow:0 4px 14px #0009';document.body.append(b);
  b.addEventListener('keydown',e=>e.stopPropagation());b.addEventListener('mousedown',e=>e.stopPropagation())}
 if(!L)return say('No polygon tool has been applied yet');const D=TOPO16.DEFS[L.name],top=b.querySelector('.b16')?b.querySelector('.b16').scrollTop:0;b.innerHTML='';b.style.display='flex';
 const h=el('div');h.style.cssText='background:var(--header);color:var(--onh);padding:4px 8px;font-weight:bold;display:flex';const ht=el('span','',L.o.name+' : '+L.name.replace(/([a-z])([A-Z])/g,'$1 $2')+' ('+D.title+')');ht.style.flex='1';const x=el('button','','×');x.onclick=()=>b.style.display='none';h.append(ht,x);b.append(h);
 const lg=el('div');lg.style.cssText='padding:3px 8px;font-size:11px;border-bottom:1px solid var(--edge)';lg.innerHTML='<span style="display:inline-block;width:6px;height:6px;border-radius:3px;background:var(--accent);margin-right:4px"></span>works &nbsp; <i style="opacity:.65">italic: recorded only</i>. Changing a setting re-runs the tool on the mesh as it was before it.';b.append(lg);
 const body=el('div','b16');body.style.cssText='overflow-y:auto;padding:2px 0 6px';b.append(body);
 Object.keys(D.start).forEach(id=>{const k=TOPO16.kind(L.name,id),val=L.P[id],r=el('div','r16');r.style.cssText='display:flex;gap:6px;padding:1px 8px;align-items:center';r.dataset.name=id;r.dataset.kind=k;
  const dot=el('span');dot.style.cssText='flex:none;width:6px;height:6px;border-radius:3px;background:'+(k==='used'?'var(--accent)':'transparent');const lb=el('label','',id);lb.style.cssText='flex:1'+(k!=='used'?';font-style:italic;opacity:.65':'');
  r.title=k==='used'?id+': works in AfterImage':k==='notbuilt'?id+': changes the original\'s result, but its rule is not known yet: recorded only':id+': changed nothing in the measurements: recorded only';
  let i=el('input');if(typeof D.start[id]==='boolean'){i.type='checkbox';i.checked=!!val;i.onchange=()=>setTopo16(L.name,id,i.checked)}else{i.value=val==null?'auto':String(+(+val).toFixed(4));i.style.width='90px';i.onchange=()=>setTopo16(L.name,id,i.value)}
  r.append(dot,lb,i);body.append(r)});body.scrollTop=top;return b}
if(typeof FLOATS!=='undefined'&&!FLOATS.includes('#topo16'))FLOATS.push('#topo16');
(()=>{const _run16=run;run=function(text){const t=String(text).trim();let m=t.match(/^ApplyTopoOp\s*\(?\s*"(\w+)"\s*(?:,\s*"([^"]*)")?\s*\)?\s*$/i);
 if(m){const name=Object.keys(TOPO16.DEFS).find(k=>k.toLowerCase()===m[1].toLowerCase());if(!name||!TOPO12.OPS[name])return say('ApplyTopoOp: '+m[1]+' is not one of the polygon tools AfterImage has: '+Object.keys(TOPO16.DEFS).join(', '));
  if(m[2]){const q=m[2].match(/^([^.]+)(?:\.(pnt|edge|poly)\[([\d,\s-]*)\])?$/i),o=q&&objs.find(z=>z.name.toLowerCase()===q[1].toLowerCase());if(!o)return say('ApplyTopoOp: no object named '+(q?q[1]:m[2]));setSel([o]);
   if(q[2]){const ids=[];q[3].split(',').forEach(s=>{const r=s.split('-').map(Number);if(r.length===2)for(let i=r[0];i<=r[1];i++)ids.push(i);else if(s.trim()!=='')ids.push(r[0])});comp={pnt:'point',edge:'edge',poly:'polygon'}[q[2].toLowerCase()];cs.clear();ids.forEach(i=>cs.add(i))}else{comp='object';cs.clear()}}
  return topo12(name)}
 m=t.match(/^(Set|Get)Value\s*\(?\s*"(\w+)\.(\w+)"\s*(?:,\s*(.*?))?\s*\)?\s*$/i);
 if(m){const name=Object.keys(TOPO16.DEFS).find(k=>k.toLowerCase()===m[2].toLowerCase());if(name){if(/^set/i.test(m[1]))return setTopo16(name,m[3],(m[4]||'').replace(/^"(.*)"$/,'$1'));
   const L=TOPO16.live;if(!L||L.name!==name)return say('GetValue: '+name+' has not been applied yet');const key=Object.keys(L.P).find(k=>k.toLowerCase()===m[3].toLowerCase());if(!key)return say('GetValue: '+name+' has no setting named '+m[3]);say(name+'.'+key+' = '+L.P[key]);return L.P[key]}}
 m=t.match(/^InspectObj\s*\(?\s*"?(\w+)"?\s*\)?\s*$/i);if(m&&Object.keys(TOPO16.DEFS).some(k=>k.toLowerCase()===m[1].toLowerCase())){const L=TOPO16.live;if(!L||L.name.toLowerCase()!==m[1].toLowerCase())return say(m[1]+' has not been applied yet');return page16()}
 return _run16.apply(this,arguments)}})();
// ---------------------------------------------------------------- Polygon Reduction: order among equal costs
// Round 12's reduction with two changes found from the one-point-at-a-time measurements (reduce.steps.*): each polygon adds its plane ONCE to the error
// of each of its corners, weighted by its area (round 12 added each triangle of the split polygon, which made the cube's corners unequal), and among
// collapses of equal error the edge met first in the original's edge numbering goes first. This reproduces the cube's whole sequence (edge 0-2, then 1-3,
// 4-5, 6-7) and the octahedron's. The new point is always the middle of the edge (measured in every step of all six sequences).
// NOT found: the original's order among edges of equal error on the sphere, grid, torus and icosahedron (it is neither the edge numbering nor a simple
// shape measure), why on the grid border edges go before inner ones (both have zero error), and why some steps remove two points at once
// (icosahedron, sphere, torus, grid: the count then stays one above the target for a step).
(()=>{const{add,sub,mul,dot,cross,len,unit,lerp,ek,dmap}=TOPO16,OPS=TOPO12.OPS;
const reduce16=(v,f,T,P)=>{const EI=new Map();TOPO16.sedges(f).forEach(([x,y],i)=>EI.set(TOPO16.ek(x,y),i));if(T.type==='poly')return{v,f};if(T.type!=='obj')return null;const ratio=P&&P.ratio!=null?P.ratio:50,target=Math.max(4,Math.ceil(v.length*(1-ratio/100)-1e-9));
 v=v.slice();let tr=[],qo=[];f.forEach((l,fi)=>{for(let i=1;i<l.length-1;i++){tr.push([l[0],l[i],l[i+1]]);qo.push(l.length===4?fi:-1)}});let alive=new Set(f.flat()).size;
 const D0=dmap(f),bd=new Set(),be=new Set(),cnt=v.map(()=>0);f.forEach(l=>l.forEach(a=>cnt[a]++));D0.forEach((_,k)=>{const[a,b]=k.split('_').map(Number);if(!D0.has(b+'_'+a)){bd.add(a);bd.add(b);be.add(ek(a,b))}});
 const Q=v.map(()=>new Float64Array(10)),addQ=(q,t)=>{const a=v[t[0]],n0=cross(sub(v[t[1]],a),sub(v[t[2]],a)),ar=len(n0);if(ar<1e-12)return;const n=mul(n0,1/ar),pl=[n[0],n[1],n[2],-dot(n,a)],w=ar/2;let k=0;for(let i=0;i<4;i++)for(let j=i;j<4;j++)q[k++]+=pl[i]*pl[j]*w};
 /* one plane per polygon (not per triangle), weighted by the polygon's area */f.forEach(l=>{const ts=[];for(let i=1;i<l.length-1;i++)ts.push([l[0],l[i],l[i+1]]);const n=TOPO16.fnrm(v,l),ar=ts.reduce((s,t)=>s+len(cross(sub(v[t[1]],v[t[0]]),sub(v[t[2]],v[t[0]])))/2,0);if(ar<1e-12)return;const pl=[n[0],n[1],n[2],-dot(n,v[l[0]])];l.forEach(a=>{let k=0;for(let i=0;i<4;i++)for(let j=i;j<4;j++)Q[a][k++]+=pl[i]*pl[j]*ar})});const err=(q,p)=>{const h=[p[0],p[1],p[2],1];let k=0,s=0;for(let i=0;i<4;i++)for(let j=i;j<4;j++)s+=q[k++]*h[i]*h[j]*(i===j?1:2);return s};
 while(alive>target){const seen=new Set(),nbr=new Map();tr.forEach(t=>t.forEach(a=>{const s=nbr.get(a)||nbr.set(a,new Set()).get(a);t.forEach(x=>{if(x!==a)s.add(x)})}));let best=null,bc=1e30,bi=1e9;
  tr.forEach(t=>t.forEach((a0,i)=>{const b0=t[(i+1)%3],a=Math.min(a0,b0),b=Math.max(a0,b0),k=a+'_'+b;if(seen.has(k))return;seen.add(k);const onB=be.has(k);
   if(bd.has(a)||bd.has(b)){if(!onB||cnt[a]===1||cnt[b]===1)return}let common=0;nbr.get(a).forEach(x=>{if(nbr.get(b).has(x))common++});if(common!==(onB?1:2))return;
   const m=lerp(v[a],v[b],.5);
   // a step that would turn a surviving triangle over is not taken
   if(tr.some(u=>{const ha=u.includes(a),hb=u.includes(b);if(ha===hb)return false;const n0=cross(sub(v[u[1]],v[u[0]]),sub(v[u[2]],v[u[0]])),w=u.map(x=>x===a||x===b?m:v[x]),n1=cross(sub(w[1],w[0]),sub(w[2],w[0]));return dot(n0,n1)<=1e-9*len(n0)*len(n0)}))return;
   {const keys=new Set();if(tr.some(u=>{if(u.includes(a)&&u.includes(b))return false;const k=u.map(x=>x===b?a:x).sort((x,y)=>x-y).join();if(keys.has(k))return true;keys.add(k);return false}))return} // nor one that would leave two triangles back to back
   {const loc=[];tr.forEach(u=>{const ha=u.includes(a),hb=u.includes(b);if(ha===hb)return;const w=u.map(x=>x===b?a:x),p3=w.map(x=>x===a?m:v[x]);loc.push([w,unit(cross(sub(p3[1],p3[0]),sub(p3[2],p3[0])))])});
    // nor one that folds the surface flat onto itself
    if(loc.some((x,i)=>loc.some((y,j)=>j>i&&x[0].filter(z=>y[0].includes(z)).length===2&&dot(x[1],y[1])<-.999)))return}
   const q=Q[a].map((x,j)=>x+Q[b][j]),c=err(q,m),ei=EI.has(k)?EI.get(k):1e9;if(c<bc-1e-6||(Math.abs(c-bc)<=1e-6&&ei<bi)){bc=c;bi=ei;best=[a,b,m]}}));
  if(!best)break;const[a,b,m]=best;v[a]=m;Q[a]=Q[a].map((x,j)=>x+Q[b][j]);cnt[a]=Math.max(2,cnt[a]);[...be].forEach(k=>{const[x,y]=k.split('_').map(Number);if(x===b||y===b){be.delete(k);const o=x===b?y:x;if(o!==a)be.add(ek(a,o))}});
  const nt=[],nq=[];tr.forEach((t,i)=>{const u=t.map(x=>x===b?a:x);if(new Set(u).size===3){nt.push(u);nq.push(qo[i])}});tr=nt;qo=nq;alive--}
 const out=[],half=new Map();tr.forEach((t,i)=>{if(qo[i]<0){out.push(t);return}if(!half.has(qo[i])){half.set(qo[i],t);return}const h=half.get(qo[i]);half.delete(qo[i]);const tn=x=>unit(cross(sub(v[x[1]],v[x[0]]),sub(v[x[2]],v[x[0]])));if(h[0]===t[0]&&h[2]===t[1]&&dot(tn(h),tn(t))>.7071)out.push([h[0],h[1],h[2],t[2]]);else out.push(h,t)});half.forEach(t=>out.push(t));return{v,f:out}};
OPS.PolygonReduction=(v,f,T,P)=>{P=Object.assign({},TOPO16.DEFS.PolygonReduction.start,P||{});if(T.type==='poly')return{v,f};if(T.type!=='obj')return null;
 const n=new Set(f.flat()).size||v.length,r=P.uselod?+P.lodminratio:+P.ratio,keep=Math.max(4,Math.floor(n*(1-r/100)+.5+1e-9));return reduce16(v,f,T,Object.assign({},P,{ratio:100*(1-keep/n)}))}})();
