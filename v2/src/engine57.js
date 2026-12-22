
// ================================================================ engine57.js: Curve Clean's knot choice, Delete / Add Point rules, user normals created on a part
// (hand-written; measured by the m55 tests of softimage-results23, compared by cmp57/compare57.py)
const E57={};

// ---------------------------------------------------------------- curve evaluation (de Boor) on a full knot vector
E57.at=function(P,T,p,u){const n=P.length;let k=p;while(k<n-1&&u>=T[k+1])k++;const d=[];for(let j=0;j<=p;j++)d.push(P[k-p+j].slice());
 for(let r=1;r<=p;r++)for(let j=p;j>=r;j--){const i=k-p+j,den=T[i+p-r+1]-T[i],a=den>0?(u-T[i])/den:0;d[j]=d[j].map((x,c)=>(1-a)*d[j-1][c]+a*x)}return d[p]};
// how far a candidate curve strays from the original: the largest distance at 160 even steps of the knot range
E57.dev=function(P0,T0,P,T,p){const lo=T0[p],hi=T0[T0.length-p-1];let m=0;for(let s=0;s<=160;s++){const u=lo+(hi-lo)*s/160,a=E57.at(P0,T0,p,u),b=E57.at(P,T,p,u);m=Math.max(m,E55.dist(a,b))}return m};

// ---------------------------------------------------------------- 1. Clean (CrvClean / SrfClean): which knots go, and the new points
// Measured (m27.crvmod.Clean, m55.crvclean.arc.tol0_005 .. tol0_07 on the arc, m55.crvclean.wave.tol0_01 / 0_05 / 0_2 on an uneven cubic):
// arc 0.005 and 0.01 keep knots 7 and 12; 0.02 .. 0.06 keep knot 7; 0.07 keeps none; wave 0.01 keeps all, 0.05 drops knot 3, 0.2 drops 3 and 2.
// Rule that gives all nine: repeatedly try every remaining interior knot, remove the one whose removal leaves the curve closest to the ORIGINAL
// curve (largest distance, compared at 160 steps), the higher knot when two are equally close (within 1e-9); stop when even that one strays
// more than the tolerance. The points are then rebuilt from the original by removing the dropped knots in increasing order (the arc's 0.005
// points (2.4803,3.4376), (3.7659,1.7012) and 0.02 points (3.0015,3.2502) come only from that order; the order of the search gives 3.4342 /
// 3.2456). Was (engine55): smallest single-step error first with spread-out error bookkeeping (kept knot 8 on the arc).
// A surface cleans its rows (u) or columns (v) together: the distance is the largest over them.
E57.cleanFamily=function(rows,T,p,tol){const R0=rows.map(R=>R.map(q=>q.slice())),T0=T.slice();let cur=R0,Tc=T0.slice();const dropped=[];
 for(let guard=0;guard<1000;guard++){const ks=[...new Set(Tc.slice(p+1,Tc.length-p-1))];if(!ks.length)break;let best=null;
  ks.forEach(u=>{let d=0,nr=[],T2=null;for(const R of cur){const r=E55.removeOnce(R,Tc,p,u);if(!r){d=Infinity;break}nr.push(r.P);T2=r.T}
   if(isFinite(d))cur.forEach((_,j)=>{d=Math.max(d,E57.dev(R0[j],T0,nr[j],T2,p))});
   if(!best||d<best.d-1e-9||(Math.abs(d-best.d)<=1e-9&&u>best.u))best={u,d,nr,T2}});
  if(!best||!isFinite(best.d)||best.d>tol)break;cur=best.nr;Tc=best.T2;dropped.push(best.u)}
 let out=R0,To=T0.slice();dropped.slice().sort((a,b)=>a-b).forEach(u=>{const nr=[];let T2=To;out.forEach(R=>{const r=E55.removeOnce(R,To,p,u);nr.push(r.P);T2=r.T});out=nr;To=T2});
 return{rows:out,T:To}};
E55.cleanFamily=E57.cleanFamily;

// ---------------------------------------------------------------- 2. Delete Point: which knot goes
// Measured (m27.crvmod.DeletePoint, m55.delpt.arc.0 / 1 / 17 / 18, m55.delpt.deg1.2, m55.delpt.deg2.2): deleting control point i removes the
// knot K[i+1] of Softimage's knot list (n + d - 1 values), kept within the interior knots: arc point 0 or 1 -> knot 1, 17 or 18 -> knot 15,
// point 3 -> knot 2; degree 1 point 2 -> knot 3 (0,1,2,4,..,8); degree 2 point 2 -> knot 2 (0,0,1,3,..,7,7). The other points stay.
// Was (engine55): the middle knot of the point's support (right for the cubic, one knot early for degree 1).
E55.deletePoint=function(o,i){const c=E55.cpOk(o);if(!c)return 0;const p=c.deg,n=c.p.length;if(!(i>=0&&i<n)||n<=p+1)return 0;const T=E55.full(E41.knots(c));
 if(T.length-2*(p+1)<=0)return 0;let k=i+2;k=Math.max(p+1,Math.min(T.length-p-2,k));snap();T.splice(k,1);E55.put(o,c.p.filter((_,j)=>j!==i),T,p);changed();return 1};

// ---------------------------------------------------------------- 3. Add Point at the end: curves still being drawn
// Measured (m55.addpt.deg1 / deg2: curves built point by point with SICreateCurve + SIAddPointOnCurveAtEnd, as POLY7 does): the points stay as
// they are, the new point is appended, and the knots go on evenly: the end knot rises by 1 (degree 1: 0..8 -> 0..9; degree 2: 0,0,1,..,7,7 ->
// 0,0,1,..,8,8). The same tests' cubic curves (m55.crvclean.wave 'before') came out with knots 0,0,0,1,..,6,6,6 the same way. Primitives (the
// arc: m27.crvmod.AddPointByCVs, m55.addpt.arc.twice, m55.addpt.arc.start) take engine55's extension instead (always at the END, even when the
// new point is nearer the start: arc.start). In AfterImage the curves of Draw Cubic by CVs / Draw Linear carry the mark crvCreate57 (the
// drawing operator still in their history) and take the even rule; every other curve the extension.
{const _de=E34.drawEnd;E34.drawEnd=function(t){const o=_de.apply(this,arguments);if(o&&/cvs/i.test(t.label||''))o.crvCreate57=1;return o}}
E57.addPointEven=function(o,Q){const c=cpOf11(o);if(!c||c.loose||c.closed)return 0;const n=c.p.length,P=c.p.map(q=>q.slice()).concat([Q.slice()]);
 if(c.deg<3&&!c.knots&&n<4&&o.kind==='crvlist'&&o.crvCreate57){E55.put(o,P,E55.full(NC11.knotsOpen(P.length,P.length-1)),P.length-1);return 1}
 const p=c.deg,K=E41.knots(c),hi=K[K.length-1],T=E55.full(K.slice(0,K.length-(p-1)).concat(Array(p).fill(hi+1)));E55.put(o,P,T,p);return 1};
{const _a=E55.addPointEnd;E55.addPointEnd=function(o,Q){if(o&&o.crvCreate57)return E57.addPointEven(o,Q);return _a.apply(this,arguments)}}
// Draw Linear keeps the mark too (degree 1, drawn point by point)
{const _e=endDraw;endDraw=function(){const t=tmp,n0=objs.length,r=_e.apply(this,arguments);if(t&&!t.target&&/draw (cubic by cvs|linear)/i.test(t.label||''))objs.slice(n0).forEach(o=>{if(o.kind==='crvlist')o.crvCreate57=1});return r}}

// ---------------------------------------------------------------- 4. User normals created on a part
// Measured (m55.unrm.CreateOnPoints: CreateUserNormals "cube.pnt[0,1]" on a cube with none): the cluster holds only the chosen points' samples,
// in sample order (6: samples 0,3,4,5,8,12), each its computed normal. m55.unrm.AutoThenPolygon: after Auto took points 0,1 out, Polygon on point 0
// appends point 0's three samples at the end (21 elements) -- engine55 already did that. Average after an Invert (m55.unrm.AverageAfterInvert)
// averages the CURRENT user normals ((-0.5774,-0.5774,0.5774)); Vertex (VertexAfterInvert) the polygon normals: both as engine55.
// So a command that sets normals on an object with none starts an EMPTY cluster and adds the chosen samples (was: the whole object).
// Invert / Normalize / Reset on an object with none: the chosen samples with their computed normals, then the command (NOT measured).
{const _u=E55.unCmd;E55.unCmd=function(name,label){const o=sel,n=String(name).toLowerCase();
 if(o&&o.kind==='polymsh'&&o.f.length&&!E55.store(o)){
  if(['user','vertex','average','polygon','set value','paste'].includes(n)&&!(n==='paste'&&!SC.unClip)){o.uns34=[];o.unsIx55=[];o.unsSig55=E55.sig(o)}
  else if(['invert','normalize','reset'].includes(n)){const C=E55.chosen(o),A=E55.autoS(o);o.uns34=C.ids.map(s=>A[s].slice());o.unsIx55=C.ids.slice();o.unsSig55=E55.sig(o)}}
 const r=_u.apply(this,arguments);const st=E55.store(o);if(st&&!st.ix.length){delete o.uns34;delete o.unsIx55;delete o.unsSig55}return r}}

// ---------------------------------------------------------------- 5. The computed normals CreateUserNormals stores: discontinuity by connection
// Measured (m55.unrm.sphere.User: 4 x 3 sphere, 40 samples, all equal to the plain average of the unit normals of every polygon at the point;
// m27.unrm.User: cube, every sample its own polygon's normal). Default geometry approximation: automatic discontinuity on, 60 degrees. The sphere
// has 90 degree edges between its side quads yet stays smooth, so the rule is not "drop polygons more than 60 degrees from this one": around a
// point, polygons are joined across the edges they share at that point when those two polygons are within 60 degrees, and a sample averages its
// polygon's whole joined group (the side quads join through the triangles: 50.8 and 53.1 degrees). The cube's polygons meet at 90: each alone.
// Was (engine55): polygons within 60 degrees of the sample's own polygon.
E55.autoS=function(o,ang){const cosA=Math.cos((ang==null?60:ang)*Math.PI/180),FN=o.f.map(l=>l.length>=3?faceN(o.v,l):[0,0,0]),around=o.v.map(()=>[]);
 o.f.forEach((l,fi)=>l.forEach(p=>around[p].push(fi)));const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const nb=(l,p)=>{const k=l.indexOf(p);return[l[(k+l.length-1)%l.length],l[(k+1)%l.length]]};
 const group={};o.v.forEach((_,p)=>{const F=around[p],par=F.map((_,i)=>i),find=i=>par[i]===i?i:(par[i]=find(par[i]));
  for(let a=0;a<F.length;a++)for(let b=a+1;b<F.length;b++){const A=nb(o.f[F[a]],p),B=nb(o.f[F[b]],p);if(A.some(x=>B.includes(x))&&dot(FN[F[a]],FN[F[b]])>=cosA-1e-9)par[find(a)]=find(b)}
  F.forEach((f,i)=>{const acc=[0,0,0];F.forEach((g,j)=>{if(find(j)===find(i))for(let k=0;k<3;k++)acc[k]+=FN[g][k]});group[f+':'+p]=E55.unit(acc)})});
 return E55.samples(o).map(s=>group[s.f+':'+s.p].slice())};
