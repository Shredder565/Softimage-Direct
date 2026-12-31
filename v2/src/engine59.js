// ---------------------------------------------------------------- engine59: Boolean Union / Difference / Intersect like Softimage's Boolean Surface / Boolean Generator
// Softimage (m27.gen.Boolean.*, m27.poly.Boolean.*) does not triangulate: every polygon of either mesh that the other mesh crosses is cut along the
// intersection lines into regions, each region stays ONE polygon (with every crossing point on its border, so there are no T-junctions), and a region is kept
// or dropped by whether it is inside the other mesh:
//   union: A outside B + B outside A; intersect: A inside B + B inside A; difference (A - B): A outside B + B inside A, the B parts inverted
//   (inverted the way Invert Polygons does: corner i -> corner (1-i) mod n, as the measured uncut sphere polygons show).
// Uncut polygons keep their corners and start corner. Points are numbered in the order the output polygons first use them (as measured).
// Not known from the measurements: the order Softimage lists the output polygons in, and the start corner of a cut region (see the report).
const B59={};
B59.sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];B59.dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
B59.cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
B59.newell=P=>{const n=[0,0,0];P.forEach((p,i)=>{const q=P[(i+1)%P.length];n[0]+=(p[1]-q[1])*(p[2]+q[2]);n[1]+=(p[2]-q[2])*(p[0]+q[0]);n[2]+=(p[0]-q[0])*(p[1]+q[1])});
 const l=Math.hypot(...n);return l>0?n.map(x=>x/l):null};
// one mesh's polygon planes and 2D frames
B59.prep=function(M){return M.f.map(l=>{const P=l.map(i=>M.v[i]),n=B59.newell(P);if(!n)return null;const c=[0,1,2].map(k=>P.reduce((s,p)=>s+p[k],0)/P.length);
 const ax=Math.abs(n[0])<.6?[1,0,0]:[0,1,0],u=(()=>{const x=B59.cross(ax,n),l=Math.hypot(...x);return x.map(q=>q/l)})(),w=B59.cross(n,u);
 const lo=[0,1,2].map(k=>Math.min(...P.map(p=>p[k]))),hi=[0,1,2].map(k=>Math.max(...P.map(p=>p[k])));
 return{l,P,n,c,u,w,lo,hi,to2:p=>{const d=B59.sub(p,c);return[B59.dot(d,u),B59.dot(d,w)]}}})};
// 2D point in polygon (even-odd) and distance to its border
B59.inPoly=(q,Q)=>{let r=false;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const a=Q[i],b=Q[j];if((a[1]>q[1])!==(b[1]>q[1])&&q[0]<(b[0]-a[0])*(q[1]-a[1])/(b[1]-a[1])+a[0])r=!r}return r};
B59.segD=(q,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,((q[0]-a[0])*dx+(q[1]-a[1])*dy)/L)):0;return Math.hypot(q[0]-a[0]-t*dx,q[1]-a[1]-t*dy)};
B59.onBorder=(q,Q,tol)=>Q.some((a,i)=>B59.segD(q,a,Q[(i+1)%Q.length])<tol);
// a point strictly inside a 2D polygon (cycle of points), by a horizontal scan line between two distinct corner heights
B59.inner=function(Q){const ys=[...new Set(Q.map(p=>p[1]))].sort((a,b)=>a-b);let best=null,bw=-1;
 for(let k=0;k+1<ys.length;k++){const y=(ys[k]+ys[k+1])/2,xs=[];Q.forEach((a,i)=>{const b=Q[(i+1)%Q.length];if((a[1]>y)!==(b[1]>y))xs.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))});
  xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2){const wd=(xs[i+1]-xs[i])*(ys[k+1]-ys[k]);if(wd>bw){bw=wd;best=[(xs[i]+xs[i+1])/2,y]}}}
 return best||Q[0]};
B59.area=Q=>{let s=0;Q.forEach((a,i)=>{const b=Q[(i+1)%Q.length];s+=a[0]*b[1]-b[0]*a[1]});return s/2};
// generalized winding number of point q against a closed mesh (signed solid angles of fan triangles)
B59.wind=function(q,M){let s=0;M.f.forEach(l=>{const a=B59.sub(M.v[l[0]],q);for(let i=1;i+1<l.length;i++){const b=B59.sub(M.v[l[i]],q),c=B59.sub(M.v[l[i+1]],q);
  const la=Math.hypot(...a),lb=Math.hypot(...b),lc=Math.hypot(...c),num=B59.dot(a,B59.cross(b,c)),den=la*lb*lc+B59.dot(a,b)*lc+B59.dot(a,c)*lb+B59.dot(b,c)*la;s+=2*Math.atan2(num,den)}});
 return s/(4*Math.PI)};

// A, B: {v,f} in one space. mode: 'union' | 'difference' | 'intersect'. Returns {v,f} or null when the result is empty.
B59.run=function(A,B,mode){
 const all=A.v.concat(B.v),lo=[0,1,2].map(k=>Math.min(...all.map(p=>p[k]))),hi=[0,1,2].map(k=>Math.max(...all.map(p=>p[k]))),scale=Math.hypot(...B59.sub(hi,lo))||1;
 const EPS=1e-7*scale,TOL=1e-5*scale;
 // ---- the point pool: positions merged within TOL (a crossing that lands on a corner IS that corner)
 const pts=[],grid=new Map(),cell=TOL*4,gk=(a,b,c)=>a+','+b+','+c;
 const find=p=>{const g=p.map(x=>Math.floor(x/cell));for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){const L=grid.get(gk(g[0]+a,g[1]+b,g[2]+c));if(L)for(const i of L){const q=pts[i];if(Math.abs(q[0]-p[0])<TOL&&Math.abs(q[1]-p[1])<TOL&&Math.abs(q[2]-p[2])<TOL)return i}}return -1};
 const put=(p,force)=>{if(!force){const i=find(p);if(i>=0)return i}const i=pts.length;pts.push(p);const g=p.map(x=>Math.floor(x/cell)),k=gk(...g);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(i);return i};
 const idA=A.v.map(p=>put(p,true)),idB=B.v.map(p=>put(p));
 const M=[{m:A,id:idA,pl:B59.prep(A)},{m:B,id:idB,pl:B59.prep(B)}];
 M.forEach(X=>{X.segs=X.m.f.map(()=>[]);X.cop=X.m.f.map(()=>[])});
 // the points of polygon (plane data G, ids I, signed distances d) on the line t -> (t along L) of the other plane, as sorted {t,id}; with intervals inside the polygon
 const onLine=(G,I,d,L,O)=>{const r=[],n=G.P.length;
  for(let i=0;i<n;i++){const j=(i+1)%n;if(d[i]===0)r.push(I[i]);if(d[i]*d[j]<0){const s=d[i]/(d[i]-d[j]),p=G.P[i].map((x,k)=>x+(G.P[j][k]-x)*s);r.push(put(p))}}
  const u=[...new Set(r)].map(id=>({id,t:B59.dot(B59.sub(pts[id],O),L)})).sort((a,b)=>a.t-b.t),iv=[];
  const Q=G.P.map(G.to2);
  for(let k=0;k+1<u.length;k++){if(u[k+1].t-u[k].t<TOL)continue;const m=pts[u[k].id].map((x,c)=>(x+pts[u[k+1].id][c])/2),q=G.to2(m);if(B59.inPoly(q,Q)||B59.onBorder(q,Q,TOL))iv.push([u[k],u[k+1]])}
  return iv};
 const pa=M[0].pl,pb=M[1].pl,ov=(g,h)=>[0,1,2].every(k=>g.lo[k]<=h.hi[k]+TOL&&h.lo[k]<=g.hi[k]+TOL);
 pa.forEach((ga,ia)=>{if(!ga)return;pb.forEach((gb,ib)=>{if(!gb||!ov(ga,gb))return;
  const da=ga.P.map(p=>{const x=B59.dot(B59.sub(p,gb.c),gb.n);return Math.abs(x)<EPS*10?0:x}),db=gb.P.map(p=>{const x=B59.dot(B59.sub(p,ga.c),ga.n);return Math.abs(x)<EPS*10?0:x});
  if(da.every(x=>x===0)){M[0].cop[ia].push(ib);M[1].cop[ib].push(ia);return}
  if(da.every(x=>x>0)||da.every(x=>x<0)||db.every(x=>x>0)||db.every(x=>x<0))return;
  let L=B59.cross(ga.n,gb.n);const ll=Math.hypot(...L);if(ll<1e-12)return;L=L.map(x=>x/ll);
  const IA=ga.l.map(i=>idA[i]),IB=gb.l.map(i=>idB[i]),O=ga.c;
  const ia1=onLine(ga,IA,da,L,O),ib1=onLine(gb,IB,db,L,O);
  ia1.forEach(([p,q])=>ib1.forEach(([r,s])=>{const a=p.t>r.t?p:r,b=q.t<s.t?q:s;if(b.t-a.t>TOL&&a.id!==b.id){M[0].segs[ia].push([a.id,b.id]);M[1].segs[ib].push([a.id,b.id])}}))})});
 // coplanar pairs: each polygon's border, clipped to the other, cuts it
 const clipEdges=(X,i,Y,j)=>{const G=X.pl[i],H=Y.pl[j],Q=H.P.map(G.to2),I=H.l.map(k=>Y.id[k]),P2=G.P.map(G.to2),IX=G.l.map(k=>X.id[k]);
  Q.forEach((a,k)=>{const b=Q[(k+1)%Q.length],ids=[I[k],I[(k+1)%Q.length]],cut=[{t:0,id:ids[0]},{t:1,id:ids[1]}],dx=b[0]-a[0],dy=b[1]-a[1];
   P2.forEach((c,m)=>{const e=P2[(m+1)%P2.length],ex=e[0]-c[0],ey=e[1]-c[1],den=dx*ey-dy*ex;if(Math.abs(den)<1e-14)return;
    const s=((c[0]-a[0])*ey-(c[1]-a[1])*ex)/den,r=((c[0]-a[0])*dy-(c[1]-a[1])*dx)/den;if(s>0&&s<1&&r>=0&&r<=1){const P=pts[ids[0]].map((x,z)=>x+(pts[ids[1]][z]-x)*s);cut.push({t:s,id:put(P)})}});
   cut.sort((p,q)=>p.t-q.t);for(let z=0;z+1<cut.length;z++){const p=cut[z],q=cut[z+1];if(p.id===q.id)continue;const mq=G.to2(pts[p.id].map((x,c)=>(x+pts[q.id][c])/2));
    if(B59.inPoly(mq,P2)||B59.onBorder(mq,P2,TOL))X.segs[i].push([p.id,q.id])}})};
 M[0].cop.forEach((L,i)=>L.forEach(j=>{clipEdges(M[0],i,M[1],j);clipEdges(M[1],j,M[0],i)}));
 // ---- points on each polygon edge (shared by both polygons on the edge); extras = points added where a holed region is split (below)
 const extras=[],onSeg3=(p,a,b)=>{const d=B59.sub(b,a),L=B59.dot(d,d),t=B59.dot(B59.sub(p,a),d)/L;if(t<=0||t>=1)return false;return Math.hypot(...B59.sub(p,a.map((x,c)=>x+d[c]*t)))<TOL*2};
 const reg=()=>M.forEach(X=>{X.ep=new Map();const ek=(a,b)=>a<b?a+'_'+b:b+'_'+a;X.edgeKey=ek;
  X.xn=X.segs.map(S=>extras.filter(id=>S.some(([a,b])=>onSeg3(pts[id],pts[a],pts[b]))));
  X.m.f.forEach((l,fi)=>{const G=X.pl[fi];if(!G)return;const I=l.map(k=>X.id[k]),cand=new Set(extras);X.segs[fi].forEach(sg=>sg.forEach(id=>cand.add(id)));
   cand.forEach(id=>{if(I.includes(id))return;const p=pts[id];
    for(let k=0;k<I.length;k++){const a=pts[I[k]],b=pts[I[(k+1)%I.length]],d=B59.sub(b,a),L=B59.dot(d,d),s=B59.dot(B59.sub(p,a),d)/L;if(s<=0||s>=1)continue;
     const e=B59.sub(p,a.map((x,c)=>x+d[c]*s));if(Math.hypot(...e)<TOL*2){const K=ek(l[k],l[(k+1)%I.length]);if(!X.ep.has(K))X.ep.set(K,new Map());X.ep.get(K).set(id,l[k]<l[(k+1)%I.length]?s:1-s);break}}})})});
 // ---- split each polygon into regions
 const regions=(X,bridge)=>{X.holes=[];return X.m.f.map((l,fi)=>{const G=X.pl[fi];if(!G)return[{ids:l.map(k=>X.id[k]),cut:false,orig:true}];
  const I=l.map(k=>X.id[k]),bnd=[];l.forEach((a,k)=>{const b=l[(k+1)%l.length],m=X.ep.get(X.edgeKey(a,b));bnd.push(I[k]);
   if(m){const fw=a<b;[...m.entries()].map(([id,s])=>[id,fw?s:1-s]).sort((p,q)=>p[1]-q[1]).forEach(([id])=>bnd.push(id))}});
  const S=X.segs[fi];if(!S.length&&bnd.length===I.length)return[{ids:I,cut:false,orig:true}];
  // planar graph
  const nodes=new Set(bnd);S.forEach(([a,b])=>{nodes.add(a);nodes.add(b)});X.xn[fi].forEach(id=>nodes.add(id));const N=[...nodes],P2=new Map(N.map(id=>[id,G.to2(pts[id])]));
  const E=new Set(),ek=(a,b)=>a<b?a+'_'+b:b+'_'+a,addE=(a,b)=>{if(a!==b)E.add(ek(a,b))};
  bnd.forEach((a,k)=>addE(a,bnd[(k+1)%bnd.length]));
  S.forEach(([a,b])=>{const A2=P2.get(a),B2=P2.get(b),dx=B2[0]-A2[0],dy=B2[1]-A2[1],L=dx*dx+dy*dy,on=[[a,0],[b,1]];
   N.forEach(id=>{if(id===a||id===b)return;const q=P2.get(id),s=((q[0]-A2[0])*dx+(q[1]-A2[1])*dy)/L;if(s>0&&s<1&&Math.hypot(q[0]-A2[0]-s*dx,q[1]-A2[1]-s*dy)<TOL*2)on.push([id,s])});
   on.sort((p,q)=>p[1]-q[1]);for(let k=0;k+1<on.length;k++)addE(on[k][0],on[k+1][0])});
  const adj=new Map(N.map(id=>[id,new Set()]));E.forEach(k=>{const[a,b]=k.split('_').map(Number);adj.get(a).add(b);adj.get(b).add(a)});
  const onB=new Set(bnd);let pr=true;while(pr){pr=false;adj.forEach((s,id)=>{if(s.size===1&&!onB.has(id)){const o=[...s][0];adj.get(o).delete(id);s.delete(id);pr=true}})}
  const out=new Map();adj.forEach((s,id)=>{const p=P2.get(id);out.set(id,[...s].sort((x,y)=>{const a=P2.get(x),b=P2.get(y);return Math.atan2(a[1]-p[1],a[0]-p[0])-Math.atan2(b[1]-p[1],b[0]-p[0])}))});
  const used=new Set(),faces=[];
  out.forEach((L,a)=>L.forEach(b=>{if(used.has(a+'>'+b))return;const cyc=[];let p=a,q=b,guard=0;
   while(!used.has(p+'>'+q)&&guard++<10000){used.add(p+'>'+q);cyc.push(p);const Lq=out.get(q),k=Lq.indexOf(p),r=Lq[(k-1+Lq.length)%Lq.length];p=q;q=r}
   faces.push(cyc)}));
  const pos=[],neg=[];faces.forEach(c=>{const ar=B59.area(c.map(id=>P2.get(id)));if(ar>TOL*TOL)pos.push({c,ar});else if(ar<-TOL*TOL)neg.push({c,ar})});
  // the outer border cycle is the most negative one when it holds the polygon border; other negative cycles are holes of the smallest positive face around them
  const outerIdx=neg.findIndex(h=>h.c.some(id=>onB.has(id)));
  neg.forEach((h,k)=>{if(k===outerIdx||h.c.some(id=>onB.has(id)))return;const q=P2.get(h.c[0]);let best=null;
   const hs=new Set(h.c);pos.forEach(f=>{if(!f.c.some(id=>hs.has(id))&&B59.inPoly(q,f.c.map(id=>P2.get(id)))&&(!best||f.ar<best.ar))best=f});if(!best)return;
   if(!bridge){let H=X.holes.find(z=>z.fi===fi&&z.f===best);if(!H)X.holes.push(H={fi,f:best,hs:[],P2});H.hs.push(h.c);return}
   let bi=0,bj=0,bd=Infinity;best.c.forEach((x,i)=>h.c.forEach((y,j)=>{const a=P2.get(x),b=P2.get(y),d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d<bd){bd=d;bi=i;bj=j}}));
   const hc=h.c.slice(bj).concat(h.c.slice(0,bj));best.c=best.c.slice(0,bi+1).concat(hc,[hc[0]],best.c.slice(bi))});
  return pos.map(f=>{// start at the first original corner (in the polygon's own order) that the region has
   const k=I.findIndex(id=>f.c.includes(id));let c=f.c;if(k>=0){const z=c.indexOf(I[k]);c=c.slice(z).concat(c.slice(0,z))}return{ids:c,cut:true,P2:f.c.map(id=>P2.get(id))}})})};
 // a region with a hole: Softimage leaves it split along the polygon's own diagonal(s) from corner 0 (old si_boolean_mesh_golden: the holed cube
 // face comes out as two 13-gons cut along its corner 0 - corner 2 diagonal, with the two points where that diagonal crosses the hole border added,
 // also to the other mesh's polygons along that border). Fan diagonals 0-k for polygons with more corners (not measured). If no diagonal reaches the
 // hole, the hole is bridged to the nearest corner instead (not measured).
 const diag=(X,H)=>{const G=X.pl[H.fi],I=G.l.map(k=>X.id[k]),cyc=[H.f.c,...H.hs],P2=H.P2,two=id=>P2.get(id)||G.to2(pts[id]);let added=false;
  const inside=q=>B59.inPoly(q,H.f.c.map(two))&&!H.hs.some(h=>B59.inPoly(q,h.map(two)));
  for(let k=2;k<=I.length-2;k++){const A2=two(I[0]),B2=two(I[k]),dx=B2[0]-A2[0],dy=B2[1]-A2[1],cr=[{s:0,id:I[0]},{s:1,id:I[k]}];
   cyc.forEach(c=>c.forEach((u,i)=>{const v=c[(i+1)%c.length],U=two(u),V=two(v),ex=V[0]-U[0],ey=V[1]-U[1],den=dx*ey-dy*ex;if(Math.abs(den)<1e-14)return;
    const sa=((U[0]-A2[0])*ey-(U[1]-A2[1])*ex)/den,r=((U[0]-A2[0])*dy-(U[1]-A2[1])*dx)/den;if(sa<-1e-9||sa>1+1e-9||r<-1e-9||r>1+1e-9)return;
    let id;if(r<1e-7)id=u;else if(r>1-1e-7)id=v;else{const n0=pts.length;id=put(pts[u].map((x,z)=>x+(pts[v][z]-x)*r));if(id>=n0)extras.push(id)}cr.push({s:sa,id})}));
   cr.sort((p,q)=>p.s-q.s);for(let z=0;z+1<cr.length;z++){const p=cr[z],q=cr[z+1];if(p.id===q.id||q.s-p.s<1e-9)continue;const m=[A2[0]+dx*(p.s+q.s)/2,A2[1]+dy*(p.s+q.s)/2];
    if(inside(m)){X.segs[H.fi].push([p.id,q.id]);added=true}}}
  return added};
 reg();let RA=regions(M[0],false),RB=regions(M[1],false);
 if(M.some(X=>X.holes.length)){M.forEach(X=>X.holes.forEach(H=>diag(X,H)));reg();RA=regions(M[0],true);RB=regions(M[1],true)}
 // ---- inside / outside
 const coplanarState=(X,Y,fi,p)=>{for(const j of X.cop[fi]){const H=Y.pl[j];if(!H)continue;const q=H.to2(p),Q=H.P.map(H.to2);if(B59.inPoly(q,Q)&&!B59.onBorder(q,Q,TOL))return B59.dot(X.pl[fi].n,H.n)>0?'same':'opp'}return null};
 const classify=(X,Y,R,other)=>R.forEach((rs,fi)=>rs.forEach(r=>{const G=X.pl[fi];let p;
  if(!G){p=pts[r.ids[0]]}else{const Q=r.P2||r.ids.map(id=>G.to2(pts[id])),q=B59.inner(Q);p=[0,1,2].map(k=>G.c[k]+G.u[k]*q[0]+G.w[k]*q[1])}
  r.cop=G?coplanarState(X,Y,fi,p):null;r.inside=r.cop?null:Math.abs(B59.wind(p,other))>.5}));
 classify(M[0],M[1],RA,B);classify(M[1],M[0],RB,A);
 if(B59.debug)B59.debug={RA,RB,pts,M};
 const keepA=r=>r.cop?(r.cop==='same'?mode!=='difference':mode==='difference'):(mode==='intersect'?r.inside:!r.inside);
 const keepB=r=>r.cop?false:(mode==='union'?!r.inside:r.inside);
 const inv=l=>l.map((_,i)=>l[(1-i+l.length)%l.length]);
 const F=[];RA.forEach(rs=>rs.forEach(r=>{if(keepA(r))F.push(r.ids)}));RB.forEach(rs=>rs.forEach(r=>{if(keepB(r))F.push(mode==='difference'?inv(r.ids):r.ids)}));
 // a diagonal-split point stays only where the split polygons are kept (used by 3+ polygons); elsewhere it is an in-line point and goes
 if(extras.length){const ex=new Set(extras),cnt=new Map();F.forEach(l=>l.forEach(id=>{if(ex.has(id))cnt.set(id,(cnt.get(id)||0)+1)}));
  F.forEach((l,i)=>{F[i]=l.filter(id=>!ex.has(id)||cnt.get(id)>2)})}
 const F2=F.filter(l=>l.length>=3);if(!F2.length)return null;
 const map=new Map(),v=[];const f=F2.map(l=>l.map(id=>{if(!map.has(id)){map.set(id,v.length);v.push(pts[id].slice())}return map.get(id)}));
 return{v,f}};

// the menu commands (Create > Poly. Mesh > Boolean = generator, new object; Modify > Poly. Mesh > Boolean = on the first mesh, in its own space)
boolean=function(kind,inPlace){const ms=sels.filter(isMesh);if(ms.length!==2)return say('Boolean needs exactly two meshes selected (Shift-click the second)');
 const[a,b]=ms,Wa=world(a),Wb=world(b),ea=ev(a),eb=ev(b);
 let A,Bm;
 if(inPlace){// B in A's local space: B's world points through the inverse of A's world transform (affine, solved with Cramer's rule)
  const o=Wa([0,0,0]),X=B59.sub(Wa([1,0,0]),o),Y=B59.sub(Wa([0,1,0]),o),Z=B59.sub(Wa([0,0,1]),o),det=B59.dot(X,B59.cross(Y,Z)),
   toA=p=>{const d=B59.sub(p,o);return[B59.dot(d,B59.cross(Y,Z))/det,B59.dot(X,B59.cross(d,Z))/det,B59.dot(X,B59.cross(Y,d))/det]};
  A={v:ea.map(p=>p.slice()),f:a.f.map(l=>l.slice())};Bm={v:eb.map(Wb).map(toA),f:b.f.map(l=>l.slice())}}
 else{A={v:ea.map(Wa),f:a.f.map(l=>l.slice())};Bm={v:eb.map(Wb),f:b.f.map(l=>l.slice())}}
 const r=B59.run(A,Bm,kind);if(!r)return say('The '+kind+' of '+a.name+' and '+b.name+' is empty');
 if(inPlace){snap();a.v=r.v;a.f=r.f;a.stack=[];b.hidden=true;dirty(a);setSel([a]);changed();say('Boolean '+kind+' applied to '+a.name+' ('+b.name+' is hidden): '+r.v.length+' points, '+r.f.length+' polygons')}
 else{add({kind:'polymsh',name:'polymsh',v:r.v,f:r.f});say('Boolean '+kind+' of '+a.name+' and '+b.name+' made '+sel.name+' ('+r.v.length+' points, '+r.f.length+' polygons; the originals are kept)')}};
