// ================================================================ engine60 (round 60, workspace a60): follow-ups from the m58 measurements
// (softimage-results24, tests24; compared by cmp60/compare60.py). Hand-written; what the data does not settle is left as it was.
const E60={};

// ---------------------------------------------------------------- 1. preset settings of the new cameras and lights (measured m58.cam.preset.*,
// m58.light.preset.*): read back from the camera / light primitive right after Get > Primitive. Only the values that differ from the new scene's
// own camera (defaults.Camera.camera) and light (defaults.light.light) are listed; interestdist is the camera-to-interest distance (20.0998 =
// |(0,2,20)|), kept up to date as the rig moves. The values are recorded on the object (o.cam60 / o.light60) and shown by E60.params(o);
// nothing in AfterImage draws or renders with them (the Camera view keeps using the scene camera). Flat was not measured (the scripted
// GetPrimLight "Flat" was refused), so it gets the Infinite values only for the light type it names in the menu.
E60.CAM={Camera:{},Perspective:{},Telephoto:{orthoheight:0.7583,fov:6.662,planewidth:4.0742,projplanedist:75.5981},
 'Wide Angle':{fov:115.62,planewidth:111.2012,projplanedist:2.7698},Orthographic:{proj:0,orthoheight:0.5687,planewidth:1.0111}};
E60.LIGHT={Spot:{Type:2,SelectiveInclusive:1},'Light Box':{Type:2,LightArea:true,LightAreaXformSX:4,LightAreaXformSY:4,SelectiveInclusive:1},
 Infinite:{Type:1,SelectiveInclusive:1},Point:{Type:0,SelectiveInclusive:1},
 Neon:{Type:0,LightArea:true,LightAreaXformSX:10,LightAreaXformSY:0.3,LightAreaSampU:10,ShadowMapRes:512,ShadowMapSoft:0.1,ShadowMapSamp:3,SelectiveInclusive:1}};
E60.defCam=()=>{try{return Object.fromEntries(DEF15['Camera.camera'].p)}catch(e){return{}}};
E60.defLight=()=>{try{return Object.fromEntries(DEF15['light.light'].p)}catch(e){return{}}};
E60.params=o=>{if(!o)return null;if(o.cam60){const g=gx20(o).pos,it=objs.find(q=>q.name===o.aim58),I=it?gx20(it).pos:null;
  return Object.assign(E60.defCam(),o.cam60,I?{interestdist:+Math.hypot(...g.map((x,k)=>x-I[k])).toFixed(4)}:{})}
 if(o.light60)return Object.assign(E60.defLight(),o.light60);return null};
{const _c60=cmd;cmd=function(P,label){const f=_c60.apply(this,arguments);if(!f||typeof P!=='string')return f;const L=String(label).replace(/^New Camera > /i,'');
 const cam=(/Primitive > Camera$/.test(P)||(P==='View Camera'&&/^New Camera > /i.test(label)))&&E60.CAM[L],lig=/Primitive > Light$/.test(P)&&E60.LIGHT[L];
 if(!cam&&!lig)return f;return function(){const before=new Set(objs);const r=f.apply(this,arguments);objs.forEach(o=>{if(before.has(o))return;
  if(cam&&o.kind==='camera')o.cam60=Object.assign({},cam);if(lig&&o.kind==='light')o.light60=Object.assign({},lig)});return r}}}

// ---------------------------------------------------------------- 2. Dice Polygons: the slice counts Grid-like writes back
// Measured (m58.dice.replay.*, plus dice22.*.sweepreplay): after Grid-like on, the operator's slice counts read 1 for a 1-unit-wide selection
// (grid polygon 0), 3 for 2 units (polygons 0,1 along their long side; 0,1,8,9 on both), 9 for the 8-unit cube / grid, with Grid Size 1. That is
// the odd count 2*floor(size / (2 * grid size)) + 1, not the number of cutting planes (floor(size / grid size) + 1 = 2, 3, 9) that round 22
// wrote. The cut itself is unchanged (it matched before). Measured only with Grid Size 1.
{const OPS=TOPO12.OPS,base=OPS.DicePolygons;OPS.DicePolygons=function(){const r=base.apply(this,arguments),w=TOPO22.diceWrite;
 if(w)Object.keys(w).forEach(k=>{w[k]=2*Math.floor((w[k]-1)/2)+1});return r}}

// ---------------------------------------------------------------- 3. Quadrangulate: its corner-angle and polygon-angle settings act
// Measured (m58.quad.sphere.*): Max Corner Right Angle Deviation 44 or 44.9 joins none of the sphere's 8 pole pairs (their corners are 45 degrees
// off), 45.1, 46 and 60 join all 8, and Test Corner Angle off joins all 8. Rounds 12 / 32 used a fixed 45-degree limit and ignored both.
// At exactly 45 (the default) Softimage joins 7 of 8, which depends on its rounding; AfterImage still joins all 8 there (+0.01 tolerance).
{const OPS=TOPO12.OPS,base=OPS.Quadrangulate;
 OPS.Quadrangulate=function(v,f,T,P){const S0=Object.assign({},TOPO16.DEFS.Quadrangulate.start,P||{});
  if(+S0.maxcornerrightangledeviation===45&&S0.testcornerangle!==false&&String(S0.testcornerangle)!=='false'&&+S0.polygonanglethreshold===30)return base.apply(this,arguments);
  const X=typeof E32!=='undefined'?E32.ctx:null,H=new Set(X&&S0.preservehardedge?Object.keys(X.e).filter(k=>X.e[k]>=E32.HARD/2):[]);
  if(T.type!=='poly'&&T.type!=='obj')return null;const S=T.type==='obj'?null:new Set(T.ids),corner=!(S0.testcornerangle===false||String(S0.testcornerangle)==='false');
  const lim=(+S0.maxcornerrightangledeviation)+.01,ca=Math.cos(((+S0.polygonanglethreshold)+.01)*Math.PI/180);
  const d=(a,b)=>a.map((x,k)=>x-b[k]),u=a=>{const L=Math.hypot(...a)||1;return a.map(x=>x/L)},dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
   nr=l=>{const n=[0,0,0];l.forEach((a,i)=>{const p=v[a],q=v[l[(i+1)%l.length]];n[0]+=(p[1]-q[1])*(p[2]+q[2]);n[1]+=(p[2]-q[2])*(p[0]+q[0]);n[2]+=(p[0]-q[0])*(p[1]+q[1])});return u(n)},
   rt=(l,s)=>{const i=l.indexOf(s);return l.slice(i).concat(l.slice(0,i))},key=(a,b)=>typeof E32!=='undefined'&&E32.key?E32.key(a,b):(a<b?a+'_'+b:b+'_'+a);
  const ok=q=>!corner||q.every((a,i)=>{const c=dt(u(d(v[q[(i+3)%4]],v[a])),u(d(v[q[(i+1)%4]],v[a])));return Math.abs(Math.acos(Math.max(-1,Math.min(1,c)))*180/Math.PI-90)<=lim});
  f=f.map(l=>l.slice());const dead=new Set();
  for(let fi=0;fi<f.length;fi++){if(dead.has(fi)||f[fi].length!==3||(S&&!S.has(fi)))continue;const D=new Map();f.forEach((l,i)=>{if(!dead.has(i))l.forEach((a,k)=>D.set(a+'_'+l[(k+1)%l.length],i))});const l=f[fi];let best=null;
   for(let i=0;i<3;i++){const a=l[i],b=l[(i+1)%3],o=D.get(b+'_'+a);if(H.has(key(a,b))||o==null||o===fi||dead.has(o)||f[o].length!==3||(S&&!S.has(o))||dt(nr(l),nr(f[o]))<ca)continue;
    const q=rt(l,b).concat(rt(f[o],a).slice(1,-1));if(q.length===4&&ok(q)&&!best)best=[o,q]}
   if(best){f[fi]=best[1];dead.add(best[0])}}return{v,f:f.filter((_,i)=>!dead.has(i))}}}

// ---------------------------------------------------------------- 4. Dice Polygons: numbering of the cut pieces and of the new points
// Measured (topo.DicePolygons.Grid.poly0, every point and polygon listed; m58.dice.replay.* after Grid-like off): each cutting plane splits a
// polygon whose corners lie strictly on both sides at its two crossing edges i (l[i] -> l[i+1]) and j (l[j] -> l[j+1]), i < j, with new points ci
// and cj. The piece [l[0..i], ci, cj, l[j+1..]] stays in the polygon's own slot; the other piece [l[i+1..j], cj, ci] goes to the END of the polygon
// list (earlier rounds put both pieces in the slot and shifted every later polygon). New points are made walking the polygons in list order and
// each polygon's edges in corner order (grid polygon 0: 81 on 0-1, 82 on 10-9, then 83 middle, 84 on 9-0, 85 on 1-10). For each plane the polygons are walked
// in DECREASING number: the whole object's polygons (topo.DicePolygons.Cube.obj: the pieces appended by the first plane come first), or for a
// polygon selection the selected polygons, then the pieces made so far, each group from the highest number down (m58.dice.replay.gridpoly01
// / 0189: polygon 8 before 0, 9 before 1, piece 65 before 64). Tried and worse: pieces in the order made, one list for all (cmp60
// dice.strict 13, 12, 10, 12 of 34 against 15 for this one). Not fitted: the Grid-like cuts of the cube (obj and polygon 0) and Sphere polygon 0. A polygon with a corner
// exactly on the plane, and Disconnect Edges, keep the earlier code (their numbering is not measured).
E60.cut=function(v,f,ord,o,n,tol){v=v.slice();const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],d=a=>{const x=dot(v[a].map((q,k)=>q-o[k]),n);return Math.abs(x)<tol?0:x},ek=(a,b)=>a<b?a+'_'+b:b+'_'+a,cut=new Map();
 const X=(a,b)=>{const k=ek(a,b);if(!cut.has(k)){const da=d(a),db=d(b),t=da/(da-db);cut.set(k,v.push(v[a].map((q,c)=>q+(v[b][c]-q)*t))-1)}return cut.get(k)};
 const crosses=l=>{const s=l.map(d);return s.some(x=>x>0)&&s.some(x=>x<0)};let bad=false;
 ord.forEach(fi=>{const l=f[fi];if(!crosses(l))return;const s=l.map(d);if(s.some(x=>x===0))bad=true;l.forEach((a,i)=>{const b=l[(i+1)%l.length];if(s[i]*s[(i+1)%l.length]<0)X(a,b)})});
 if(bad)return null;const out=f.map(l=>l.slice()),inS=new Set(ord),ord2=ord.slice();
 out.forEach((l,fi)=>{if(inS.has(fi)&&crosses(l))return;const m=l.length,g=[];l.forEach((a,i)=>{g.push(a);const c=cut.get(ek(a,l[(i+1)%m]));if(c!=null)g.push(c)});out[fi]=g});
 for(const fi of ord){const l=f[fi],m=l.length;if(!crosses(l))continue;const s=l.map(d),ch=[];for(let i=0;i<m;i++)if(s[i]*s[(i+1)%m]<0)ch.push(i);if(ch.length!==2)return null;
  const[i,j]=ch,ci=cut.get(ek(l[i],l[(i+1)%m])),cj=cut.get(ek(l[j],l[(j+1)%m]));out[fi]=[...l.slice(0,i+1),ci,cj,...l.slice(j+1)];ord2.push(out.push([...l.slice(i+1,j+1),cj,ci])-1)}
 return{v,f:out,ord:ord2}};
{const OPS=TOPO12.OPS,base=OPS.DicePolygons;
 OPS.DicePolygons=function(v,f,T,P){const Q=Object.assign({},TOPO16.DEFS.DicePolygons.start,P||{});
  const fall=()=>base.apply(this,arguments);if(Q.disconnectedges===true||String(Q.disconnectedges)==='true'||(T.type!=='poly'&&T.type!=='obj'))return fall();
  const r0=fall();const W=TOPO22.diceWrite;   // the earlier code still runs first: it writes the Grid-like slice counts (part 2 adjusts them)
  const ids=T.type==='obj'?f.map((_,i)=>i):T.ids,fr=T.type==='obj'?[[1,0,0],[0,1,0],[0,0,1]]:TOPO12.localFrame(v,f,ids),pts=[...new Set(ids.flatMap(i=>f[i]))],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const style=+Q.style,axes=style===3?[0,1,2]:style===2?[0,2]:style===1?[0,1]:[0],tol=+Q.tolerance||1e-3,nb=[Q.nbslicesx,Q.nbslicesy,Q.nbslicesz].map(x=>Math.max(0,x|0)),planes=[],grid=Q.gridlike===true||String(Q.gridlike)==='true';
  axes.forEach(k=>{let lo=1e30,hi=-1e30;pts.forEach(a=>{const c=dot(v[a],fr[k]);lo=Math.min(lo,c);hi=Math.max(hi,c)});const size=hi-lo;if(size<1e-9)return;
   if(grid){const g=Math.max(1e-6,+Q.gridsize||1),n=Math.floor(size/g+1e-9)+1,mid=(lo+hi)/2;for(let i=0;i<n;i++){const c=mid+(i-(n-1)/2)*g;if(c>lo+tol&&c<hi-tol)planes.push([fr[k].map(x=>x*c),fr[k]])}}
   else{const n=nb[k]+1;for(let i=1;i<n;i++){const c=lo+size*i/n;planes.push([fr[k].map(x=>x*c),fr[k]])}}});
  const own=ids.slice().sort((a,b)=>b-a);let made=[],r={v,f};
  for(const[o,n]of planes){const ord=T.type==='obj'?r.f.map((_,i)=>i).reverse():own.concat(made.slice().sort((a,b)=>b-a)),q=E60.cut(r.v,r.f,ord,o,n,tol);if(!q){TOPO22.diceWrite=W;return r0}
   made=made.concat(q.ord.slice(ord.length));r={v:q.v,f:q.f}}
  TOPO22.diceWrite=W;return r}}

// ---------------------------------------------------------------- 5. Modify > Poly. Mesh > Apply Slice Between Two Vertices (menu, two points selected)
// The install's script (DSScripts/operators.vbs ApplySliceBetweenTwoVerticesProc) puts a null "Slice_Up_Vector" under the object, 2 below the
// middle of the two points (object space), and applies the ICE slice with the two point numbers. Measured (m27 cube 0,3; m58.slice2v.* cube
// 0,7 / 0,5 / 2,5, grid 0,80 / 4,76 / 9,17, sphere 20,40; the null's place is in the m58 scene listings):
//  - the slicing plane holds both points and the object's Y axis (normal = (B - A) x Y). Points 0,3 of the cube give the plane of its bottom face:
//    nothing changes; 0,7, 0,5 and 2,5 all give the plane x = z, which runs through corners only: the bottom and top faces are split along
//    their diagonals (8 polygons, no new point); on the grid 0,80 the 8 diagonal cells are split, 4,76 and 9,17 run along grid lines (no change).
//  - a polygon is split when the plane crosses it; a corner on the plane is a cut point as it is; an edge the plane crosses gets a new point
//    ONLY on the null's side of the line through the two points (sphere 20,40: the plane meets 11 edges, the 6 below the line are cut, the 5
//    above are not; polygons with a single cut point stay whole).
//  - pieces numbered as Dice Polygons (part 4): [l[0]..first cut, second cut..] stays in the polygon's slot, [after the first cut..second cut,
//    first cut] goes to the end of the polygon list, polygons taken in increasing number (all 8 sphere pieces and both cube pairs measured).
//  - NOT fitted: the numbering of the new points (sphere: measured 58 on 12-19, 59 on 23-24, 60 on 17-24, then 61 on 32-39, 62 on 31-38, 63 on
//    30-31; here they are made in increasing polygon order, giving 61 on 30-31 and 63 on 32-39). The null is made, but moving it does not re-slice
//    (the operator is not kept live); the Add Edge tool keeps its own one-polygon split.
E60.slice2v=function(o,a,b){const v=o.v,A=v[a],B=v[b];if(!A||!B||a===b)return'pick two different points';const d=B.map((x,k)=>x-A[k]),n=[-d[2],0,d[0]];
 const L=Math.hypot(...n);if(L<1e-9)return'the two points are straight above each other: no plane';const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],nn=n.map(x=>x/L);
 const sc=Math.max(1e-9,...v.map(p=>Math.hypot(...p))),tol=1e-7*sc,s=p=>{const x=dot(p.map((q,k)=>q-A[k]),nn);return Math.abs(x)<tol?0:x};
 const dl=Math.hypot(...d),dh=d.map(x=>x/dl),u=[0,-1,0],uu=u.map((x,k)=>x-dot(u,dh)*dh[k]),side=p=>{const w=p.map((q,k)=>q-A[k]),wp=w.map((x,k)=>x-dot(w,dh)*dh[k]);return dot(wp,uu)>1e-9};
 const V=v.map(p=>p.slice()),F=o.f.map(l=>l.slice()),ek=(x,y)=>x<y?x+'_'+y:y+'_'+x,cut=new Map(),S=V.map(s);
 const cr=l=>l.some(i=>S[i]>0)&&l.some(i=>S[i]<0);
 // new points: polygons in increasing number, edges in corner order; only crossings on the null's side
 F.forEach(l=>{if(!cr(l))return;l.forEach((p,i)=>{const q=l[(i+1)%l.length],k=ek(p,q);if(S[p]*S[q]<0&&!cut.has(k)){const t=S[p]/(S[p]-S[q]),c=V[p].map((x,m)=>x+(V[q][m]-x)*t);cut.set(k,side(c)?V.push(c)-1:-1)}})});
 const seq=l=>{const r=[],ev=[];l.forEach((p,i)=>{r.push(p);if(S[p]===0)ev.push(r.length-1);const c=cut.get(ek(p,l[(i+1)%l.length]));if(c!=null&&c>=0&&S[p]*S[l[(i+1)%l.length]]<0){r.push(c);ev.push(r.length-1)}});return[r,ev]};
 const out=F.map(l=>l.slice()),tail=[];let n0=0;
 F.forEach((l,fi)=>{const[r,ev]=seq(l);if(!cr(l)){out[fi]=r;return}if(ev.length!==2){out[fi]=r;return}const[p1,p2]=ev;
  out[fi]=r.slice(0,p1+1).concat(r.slice(p2));tail.push(r.slice(p1+1,p2+1).concat([r[p1]]));n0++});
 if(!n0&&V.length===v.length)return null;o.v=V;o.f=out.concat(tail);return n0};
{const _c=cmd;cmd=function(P,label){const f=_c.apply(this,arguments);if(!/Modify > Poly\. Mesh$/.test(String(P))||String(label).toLowerCase().trim()!=='apply slice between two vertices')return f;
 return()=>{const o=sel;if(!o||!isMesh(o)||comp!=='point'||cs.size!==2)return f&&f();lastCmd=[P,label];const[a,b]=[...cs];snap();
  const r=E60.slice2v(o,a,b);if(typeof r==='string')return say('Apply Slice Between Two Vertices: '+r);
  const m=o.v[a].map((x,k)=>(x+o.v[b][k])/2);m[1]-=2;const nl={kind:'null',name:'Slice_Up_Vector',v:[[-.5,0,0],[.5,0,0],[0,-.5,0],[0,.5,0],[0,0,-.5],[0,0,.5]],f:[[0,1],[2,3],[4,5]],open:true,pos:m,rot:[0,0,0],scl:[1,1,1],stack:[],parent:o.name};
  let nm='Slice_Up_Vector',i=0;while(objs.some(q=>q.name===nm))nm='Slice_Up_Vector'+(++i);nl.name=nm;objs.push(nl);
  cs.clear();dirty(o);changed();say('Apply Slice Between Two Vertices on '+o.name+': '+(r?r+' polygon(s) split':'the plane does not cross any polygon')+'; '+nm+' made under '+o.name+' (moving it does not re-slice)')}}}
