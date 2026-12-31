// engine22
// ---------------------------------------------------------------- round 22: the polygon-tool settings round 16 left open
// Bevel Components: Distance Type 2, Units 2, Uniform Miter, Rounding Subdivisions (with Sharpness); Polygon Reduction: Cache Type 2.
// Worked out from softimage-results3 toposweep.* (each setting changed on its own from its starting value). What each rule rests on is noted
// beside it; several rest on one or two measurements and are marked as such (see next_tests.py in the workspace for the tests that settle them).
const TOPO22={};
(()=>{const{add,sub,mul,dot,cross,len,unit,lerp,ek,avg,fnrm,dmap,sedges}=TOPO16,OPS=TOPO12.OPS,prev=OPS.BevelComponent,mean=a=>a.reduce((s,x)=>s+x,0)/(a.length||1);
// ROUNDING PROFILE (confirmed by results4: n = 1, 2, 3 and Sharpness 0, 0.5, 2 on the cube, octahedron, grid, cylinder: the cubic Bezier fits every
// point; a rational quadratic or circle does not). Where the strip is flat the control point is the old point when it lies inside A-B (cylinder,
// Center 0.5) and the middle of A-B when the old point is A or B itself (open border). Extrapolation Amount: see the row code.
// With Rounding Subdivisions n, each end of a bevel strip, from the point on one side A to the point on the other side B, gets n
// points on a cubic Bezier curve A, A + k(C - A), B + k(C - B), B, where C is the old corner the strip cuts off (the old point) and k = 0.5304 x
// Sharpness. Measured with n = 1 on the cube (edge and polygon bevel, 90-degree corners): the middle point lies 0.3978 of the way from the middle of
// A-B to C (both the symmetric edge case and the lopsided polygon corner, where |CA| = 1 and |CB| = 0.707, which rules out tangents of equal length);
// 3k/4 = 0.3978. A true circular arc would give 0.4142 (k = 0.5523): the measured point is not on the circle. Where the two polygons on either side of
// the bevelled edge lie flat (or one side is an open border) the strip stays flat: the points divide A-B evenly (measured on the grid).
// NOT measured: n > 1, Sharpness other than 1, curved surfaces, so the curve type (cubic, or rational quadratic with weight 0.66) is open.
TOPO22.K=0.5304;TOPO22.JT=0.574;
const bez=(A,B,C,k,u)=>{const P1=add(A,mul(sub(C,A),k)),P2=add(B,mul(sub(C,B),k)),w=1-u;return add(add(mul(A,w*w*w),mul(P1,3*w*w*u)),add(mul(P2,3*w*u*u),mul(B,u*u*u)))};
// BEVEL of edges (also used for the outline of bevelled polygons): round 16's construction (Center) with these additions:
//  Units (measured results4 bevel22.units*): 0 = Softimage units, the bevel width is Distance (h = Distance / 2); 1 = relative, h = Distance x mean
//   nearby edge length / 8; 2: see OPS.BevelComponent below. Distance Type (bevel22.dtype*, cube 4/8/16, grid 8/16, grid cell, octahedron, sphere):
//   0 = along adjacent polygons: each side is cut h, square to the edge, inside its polygon; 1 = bevel width (round 12 / 16: h / cos(half the angle
//   between the normals)); 2 = along bisectors: (h/2) / sin(half that angle), one value for the whole selection (the smallest over its edges; an
//   open-border edge counts h/4, an edge between flat polygons has no limit). Round 22's first reading of type 2 (d^1.5) is replaced: it fitted the
//   two sizes then measured only by chance.
//  Uniform Miter: where exactly two bevelled edges meet at a point that has two or more other edges, the other edges get one shared point instead of one
//   each: the corner of the two offset lines (measured on a grid cell's inner corner: (-3,-3) -> (-2.9375,-2.9375) instead of (-2.9375,-3) and
//   (-3,-2.9375) plus a triangle). Where one other edge leaves the point (cube corners) nothing changes (measured).
function bevel22(v,f,es,P,plus){const ratio=P&&P.ratio!=null?+P.ratio:.5,D=dmap(f),BE=new Set(es.map(e=>ek(e[0],e[1]))),BV=new Set(es.flat()),inc=v.map(()=>[]);sedges(f).forEach(([a,b])=>{const L=len(sub(v[a],v[b]));inc[a].push(L);inc[b].push(L)});
 const h=+P.units===0?ratio/2:ratio/8*mean(es.map(([a,b])=>mean(inc[a].concat(inc[b])))),N=f.map(l=>fnrm(v,l)),nv=v.slice(),dt=+P.distancetype,type2=dt===2;
 // Distance Type 2 (along bisectors): one offset for the whole selection, the smallest over its edges of (h/2) / sin(half the angle between the
 // two polygons' normals); an open-border edge counts h/4; an edge between flat polygons gives no limit (the points then run to the far end).
 const p2=type2?Math.min(...es.map(([a,b])=>{const A=D.get(a+'_'+b),B=D.get(b+'_'+a);if(A==null||B==null)return h/4;const sn=Math.sqrt(Math.max(0,(1-Math.max(-1,Math.min(1,dot(N[A],N[B]))))/2));return sn<1e-6?1e9:h/2/sn})):0;
 const cc=+P.center||0,pOf=(a,b,fi)=>{const A=D.get(a+'_'+b),B=D.get(b+'_'+a),cn=A==null||B==null?1:Math.max(-1,Math.min(1,dot(N[A],N[B]))),s=fi==null||!plus?0:plus(a,b,A,B)===fi?1:-1;
  if(type2)return p2*(1+s*cc);if(dt===0)return h*(1+s*cc);
  if(!cc)return A==null||B==null?h:h/Math.max(.2,Math.cos(Math.acos(cn)/2));const k=2*h/Math.sqrt(2+2*cc*cc+2*(1-cc*cc)*cn);return k*(1+s*cc)};
 const corner=new Map(),onEdge=new Map(),caps=[],alias=new Map(),weld=new Map();
 BV.forEach(c=>{const fs=[];f.forEach((l,fi)=>{const i=l.indexOf(c);if(i>=0)fs.push({fi,prev:l[(i+l.length-1)%l.length],next:l[(i+1)%l.length]})});if(!fs.length)return;
  let start=fs.find(x=>!fs.some(y=>y.next===x.prev))||fs[0];const fan=[start],open=!fs.some(y=>y.next===start.prev);while(fan.length<fs.length){const n=fs.find(x=>x.prev===fan[fan.length-1].next&&!fan.includes(x));if(!n)break;fan.push(n)}
  const tOn=new Map(),isB=x=>BE.has(ek(c,x));
  fan.forEach(F=>{const up=unit(sub(v[F.prev],v[c])),un=unit(sub(v[F.next],v[c])),sn=Math.max(.05,len(cross(up,un))),bp=isB(F.prev),bn=isB(F.next);
   if(bp&&bn)corner.set(F.fi+'_'+c,nv.push(add(v[c],add(mul(up,pOf(c,F.next,F.fi)/sn),mul(un,pOf(c,F.prev,F.fi)/sn))))-1);
   else if(bp)(tOn.get(F.next)||tOn.set(F.next,[]).get(F.next)).push(pOf(c,F.prev,F.fi)/sn);else if(bn)(tOn.get(F.prev)||tOn.set(F.prev,[]).get(F.prev)).push(pOf(c,F.next,F.fi)/sn)});
  const known=[...tOn.values()].map(mean),dflt=known.length?mean(known):h,others=new Set();fan.forEach(F=>{[F.prev,F.next].forEach(x=>{if(!isB(x))others.add(x)})});
  // a slide longer than its edge (Distance Type 2 between flat polygons has no limit) stops at the far point and is welded to it (Manage
  // Collisions; measured on the cylinder cap); one that only reaches it exactly is not welded (measured: grid edge, Units 0, Distance 2)
  others.forEach(x=>{const t=tOn.has(x)?mean(tOn.get(x)):dflt,L=len(sub(v[x],v[c])),lim=BV.has(x)?L/2:L;onEdge.set(c+'>'+x,nv.push(add(v[c],mul(unit(sub(v[x],v[c])),Math.min(t,lim))))-1);
   if(t>lim*(1+1e-6)&&P.managecollisions!==false&&!BV.has(x))weld.set(onEdge.get(c+'>'+x),x)});
  // Uniform Miter: one shared point for the other edges where exactly two bevelled edges meet
  const bev=[...new Set(fan.flatMap(F=>[F.prev,F.next]).filter(isB))];
  if(P.miter&&bev.length===2&&others.size>=2){
   // the shared point: where the two offset lines meet (each runs through the new point on the far side of its bevelled edge, parallel to that
   // edge); in 3D the middle of their closest approach (measured exactly on the grid; within 0.002 at the sphere's corners)
   const sides=bev.map(y=>{const F=fan.find(F=>(F.prev===y&&!isB(F.next))||(F.next===y&&!isB(F.prev)));if(!F)return null;const x=F.prev===y?F.next:F.prev;return{q:nv[onEdge.get(c+'>'+x)],e:unit(sub(v[y],v[c]))}});
   if(sides.every(Boolean)){const[a1,a2]=sides,w=sub(a1.q,a2.q),b=dot(a1.e,a2.e),d=dot(a1.e,w),e=dot(a2.e,w),den=1-b*b;if(den>1e-6){const s1=(b*e-d)/den,t1=(e-b*d)/den;
    const m=nv.push(mul(add(add(a1.q,mul(a1.e,s1)),add(a2.q,mul(a2.e,t1))),.5))-1;others.forEach(x=>alias.set(onEdge.get(c+'>'+x),m))}}}
  const ring=[];if(open&&(isB(fan[0].prev)||isB(fan[fan.length-1].next)))ring.push(c);
  if(!isB(fan[0].prev))ring.push(onEdge.get(c+'>'+fan[0].prev));fan.forEach(F=>{if(isB(F.prev)&&isB(F.next))ring.push(corner.get(F.fi+'_'+c));if(!isB(F.next)){const id=onEdge.get(c+'>'+F.next);if(!ring.includes(id))ring.push(id)}});
  if(ring.length>=3)caps.push(ring.reverse())});
 // slides that run onto the same far point together are welded to each other, not to it (measured once: the cylinder cap's centre keeps its
 // point and gets one more where the two slides from the bevelled edge's ends meet)
 {const byT=new Map();weld.forEach((x,id)=>(byT.get(x)||byT.set(x,[]).get(x)).push(id));byT.forEach(ids=>{if(ids.length>1)ids.forEach(id=>weld.set(id,ids[0]))})}
 const al=i=>alias.has(i)?alias.get(i):weld.has(i)?weld.get(i):i,dedup=l=>{const m=l.map(al).filter((x,i,a)=>x!==a[(i+a.length-1)%a.length]);return m};
 const pt=(fi,c)=>{const l=f[fi],i=l.indexOf(c),p=l[(i+l.length-1)%l.length],n=l[(i+1)%l.length],bp=BE.has(ek(c,p)),bn=BE.has(ek(c,n));return bp&&bn?[corner.get(fi+'_'+c)]:bp?[onEdge.get(c+'>'+n)]:bn?[onEdge.get(c+'>'+p)]:[onEdge.get(c+'>'+p),onEdge.get(c+'>'+n)]};
 let out=f.map((l,fi)=>l.flatMap(c=>BV.has(c)?pt(fi,c):[c]));const strips=[];
 es.forEach(([a,b])=>{let A=D.get(a+'_'+b),B=D.get(b+'_'+a);if(A==null){[a,b]=[b,a];[A,B]=[B,A]}if(A==null)return;const one=(fi,c,x)=>{const q=pt(fi,c);return q.length===1?q[0]:q[x]};
  const q=B==null?[a,b,one(A,b,0),one(A,a,0)]:[one(B,a,0),one(B,b,0),one(A,b,0),one(A,a,0)];strips.push({q,a,b,flat:B==null||dot(N[A],N[B])>1-1e-6})});
 out=out.map(dedup).filter(l=>new Set(l).size>=3);const cap0=out.length;caps.forEach(c=>{const d=dedup(c);if(new Set(d).size>=3)out.push(d)});strips.forEach(s=>{s.q=s.q.map(al)});
 // Rounding Subdivisions: each strip becomes n + 1 strips; the n points at each strip end are shared by every polygon that has that end as an edge
 const n=Math.max(0,Math.round(+P.nbsubdivs||0));
 if(n>0){const Cover=new Map(),noEx=new Set(),ex=+P.roundingextrapolation||0,k=TOPO22.K*(P.tesselatesharpness==null?1:+P.tesselatesharpness),rows=new Map(),row=(p,q,c,flat)=>{const key=p<q?p+'_'+q:q+'_'+p;if(!rows.has(key)){const A=nv[p<q?p:q],B=nv[p<q?q:p],ids=[];
    for(let i=1;i<=n;i++){const u=i/(n+1),M=lerp(A,B,.5);const Cf=Cover.has(key)?Cover.get(key):flat&&(len(sub(v[c],A))<1e-9||len(sub(v[c],B))<1e-9)?M:v[c];let q=bez(A,B,Cf,k,u);
     // Extrapolation Amount e: the point's offset from the chord A-B, taken along the line from the chord's middle to the corner, is scaled by
     // 1 + e (measured on the cube edge and corner: e = -1 puts the points on the chord, e = 0.5 moves them 1.5 times as far)
     if(ex&&!flat&&!noEx.has(key)){const w=unit(sub(Cf,M)),ab=sub(B,A),m11=dot(ab,ab),m12=dot(ab,w),m22=1,r=sub(q,A),b1=dot(r,ab),b2=dot(r,w),det=m11*m22-m12*m12;
      if(Math.abs(det)>1e-12){const t=(m11*b2-m12*b1)/det,f0=add(q,mul(w,-t)),uu=Math.min(u,1-u),wt=P.tangentroundingextrapolation?uu*(3-4*uu)/(1-uu):1;q=add(f0,mul(sub(q,f0),1+ex*wt))}}
     // Keep Tangency: the extra offset is scaled by w(u) = u(3 - 4u) / (1 - u) for u <= 1/2 (mirrored above): 0 at the ends, 1 in the middle
     // (measured on the cube edge with n = 1, 2, 3, 4 and e = -0.5, 0.5, 1: w = 0.55, 0.667, 0.833, 0.933, 1 at u = 0.2, 0.25, 1/3, 0.4, 0.5)
     ids.push(nv.push(q)-1)}rows.set(key,ids)}const r=rows.get(key);return p<q?r:r.slice().reverse()};
  // ROUNDED JUNCTIONS (Tesselate Junctions on, n = 1; measured on grid cells, the octahedron and the sphere): a corner triangle (outer points O1, O2,
  // inner corner I) left between two strips becomes three quads round a middle point.
  //  - its two strip ends bend with the control V + t_i e_i, where I - V = t1 e1 + t2 e2 splits the inner corner along the two bevelled edges
  //    (grid, octahedron with Center 0 and 0.5, sphere: all exact);
  //  - its outer edge O1-O2 bends with the control where its end tangents meet: each strip's edge direction laid into the polygon the outer edge
  //    lies in (grid: the miter corner; octahedron: 1/3 of the way from the outer edge's middle to the old point); at an open-border point
  //    (one of the outer points is the old point itself) the control is the old point;
  //  - the middle point lies 0.574 of the way from the middle of the two strip-end points r1, r2 to where the strips' middle rows meet (the lines
  //    through r1, r2 along the bevelled edges). Exact on the octahedron (3 sizes / distance types) and the grid's 4-edge corner, 0.003 off on the
  //    sphere; NOT right at an open-border point (grid cell corner on the border): there the rule is not found.
  const ends=new Map(),eKey=(p,q)=>p<q?p+'_'+q:q+'_'+p;strips.forEach(s=>{const[p0,p1,p2,p3]=s.q;const far=new Map([[p0,p1],[p3,p2],[p1,p0],[p2,p3]]);ends.set(eKey(p0,p3),{c:s.a,o:s.b,far});ends.set(eKey(p1,p2),{c:s.b,o:s.a,far})});
  const junc=[],closest=(p1,d1,p2,d2)=>{const w=sub(p1,p2),b=dot(d1,d2),dd=dot(d1,w),ee=dot(d2,w),den=1-b*b;if(den<1e-9)return null;const s1=(b*ee-dd)/den,t1=(ee-b*dd)/den;return mul(add(add(p1,mul(d1,s1)),add(p2,mul(d2,t1))),.5)};
  if(n===1&&P.tesselatejunctions!==false)for(let ci=cap0;ci<out.length;ci++){const l=out[ci],L=l.length;
   // the inner corner I: the point both of whose cap edges are strip ends
   const ii=l.findIndex((x,i)=>ends.has(eKey(x,l[(i+1)%L]))&&ends.has(eKey(l[(i+L-1)%L],x)));if(ii<0)continue;
   const I=l[ii],chain=[];for(let q=1;q<L;q++)chain.push(l[(ii+q)%L]);if([...Array(L).keys()].filter(i=>ends.has(eKey(l[i],l[(i+1)%L]))).length!==2)continue;
   const O1=chain[0],O2=chain[chain.length-1],E1=ends.get(eKey(O1,I)),E2=ends.get(eKey(O2,I));if(!E1||!E2||E1.c!==E2.c)continue;const c=E1.c,V=v[c];
   const e1=unit(sub(v[E1.o],V)),e2=unit(sub(v[E2.o],V));// strip-end controls: the inner corner split along the two bevelled edges, I - V = t1 e1 + t2 e2 (least squares); strip i's control is V + ti ei
   {const Ir=sub(nv[I],V),g=dot(e1,e2),b1=dot(Ir,e1),b2=dot(Ir,e2),dt=1-g*g,t1=dt>1e-9?(b1-g*b2)/dt:b1,t2=dt>1e-9?(b2-g*b1)/dt:b2;
    [[O1,e1,t1],[O2,e2,t2]].forEach(([O,e,t])=>{if(len(sub(nv[O],V))>1e-9)Cover.set(eKey(O,I),add(V,mul(e,t)))})}
   // the outer chain: each edge bends with the control where its end tangents meet (at O1 / O2 the strip's bevelled-edge direction laid into the plane of
   // the old point and the edge: fits the grid and octahedron, not the cylinder cap's fan or the sphere's 4-edge corners; at a point inside the chain the direction from its previous to its next point). Edges with both ends inside the
   // chain stay straight (measured at the sphere's pole: the ring's edges keep their middles). The first and last edge of a longer chain
   // (sphere pole) and the outer edge at the sphere's 4-edge corners are NOT reproduced (off by 0.04-0.08).
   const t1d=e1,t2d=e2;
   const tan=(j,a,b)=>{const x=chain[j];let t=j===0?t1d:j===chain.length-1?t2d:sub(nv[chain[j+1]],nv[chain[j-1]]);const nF=cross(sub(nv[a],V),sub(nv[b],V));if(len(nF)>1e-12){const u=unit(nF);t=sub(t,mul(u,dot(t,u)))}return unit(t)};
   for(let j=0;j+1<chain.length;j++){const a=chain[j],b=chain[j+1];let Ct=null;
    if(len(sub(nv[a],V))<1e-9)Ct=V;else if(len(sub(nv[b],V))<1e-9)Ct=V;else if(j>0&&j+2<chain.length)Ct=null;else Ct=closest(nv[a],tan(j,a,b),nv[b],tan(j+1,a,b));
    Cover.set(eKey(a,b),Ct||lerp(nv[a],nv[b],.5));noEx.add(eKey(a,b))}  // the outer edge does not take the Extrapolation Amount (measured, octahedron)
   junc.push({ci,O1,O2,I,c,e1,e2,chain})}
  junc.forEach(J=>{for(let j=0;j+1<J.chain.length;j++)row(J.chain[j],J.chain[j+1],J.c,false)});
  const sq=[];strips.forEach(s=>{const[p0,p1,p2,p3]=s.q;/* p0-p3 is the end at a, p1-p2 the end at b */const ra=[p0,...row(p0,p3,s.a,s.flat),p3],rb=[p1,...row(p1,p2,s.b,s.flat),p2];
   for(let i=0;i<=n;i++)sq.push([ra[i],rb[i],rb[i+1],ra[i+1]])});
  // the other polygons get the new points where they share a strip end
  out=out.map(l=>{const g=[];l.forEach((x,i)=>{g.push(x);const y=l[(i+1)%l.length],key=x<y?x+'_'+y:y+'_'+x;if(rows.has(key))g.push(...(x<y?rows.get(key):rows.get(key).slice().reverse()))});return g});
  junc.forEach(J=>{const r1=row(J.O1,J.I,J.c,false)[0],r2=row(J.O2,J.I,J.c,false)[0],rb=lerp(nv[r1],nv[r2],.5),X=closest(nv[r1],J.e1,nv[r2],J.e2);
   let cpt=X?lerp(rb,X,TOPO22.JT*(P.tesselatesharpness==null?1:+P.tesselatesharpness)):rb;const Vc=v[J.c],Kb=[J.O1,J.O2].find(x=>len(sub(nv[x],Vc))<1e-9);
   // at an open-border point (one outer point is the old point itself) the middle point is, with s the slide along the border and (-a, b) the inner
   // corner in the frame (border direction, inward): old point + (s/6 - a/4) along the border + 5b/12 inward. Fitted on grid border corners
   // (2x2, 3x3 and 8x8 grids, Distance 0.25 / 0.5 / 1, Center 0 and 0.5; 90-degree corners only)
   if(Kb!=null){const Sx=Kb===J.O1?J.O2:J.O1,es=unit(sub(nv[Sx],Vc)),Ir=sub(nv[J.I],Vc),en=unit(sub(Ir,mul(es,dot(Ir,es)))),sl=len(sub(nv[Sx],Vc)),a=-dot(Ir,es),b=dot(Ir,en);
    cpt=add(Vc,add(mul(es,sl/6-a/4),mul(en,5*b/12)))}
   const mid=nv.push(cpt)-1,h=out[J.ci],q=[];
   // h is the corner triangle with its three new edge points inserted: corner, edge point, corner, edge point, ...
   for(let i=0;i<h.length;i++){const x=h[i];if(x===J.I||J.chain.includes(x))q.push([x,h[(i+1)%h.length],mid,h[(i+h.length-1)%h.length]])}out[J.ci]=null;out.push(...q)});
  out=out.filter(Boolean);
  return{v:nv,f:out.concat(sq)}}
 return{v:nv,f:out.concat(strips.map(s=>s.q))}}
TOPO22.bevel=bevel22;
// Units 2 (measured on cube, cube 4, grid and sphere edges, polygons and points, Distance 0.1 / 0.5 / 2, Type 2): edge and polygon bevels leave
// the mesh unchanged; a point bevel uses half the Units 0/1 distance. Not explained (the documentation names two units), but every case agrees.
OPS.BevelComponent=(v,f,T,P)=>{P=Object.assign({},TOPO16.DEFS.BevelComponent.start,P||{});if(T.type==='obj')return null;const u2=+P.units===2;
 // points: Distance is a fraction of the shortest edge, at most 1 (Units 0 and 1 alike; Units 2 half of it); at 1 the new points fall on the
 // neighbours and are welded to them (Manage Collisions; measured: cube corner -> 7 points 7 polygons, sphere pole -> 57 / 57)
 if(T.type==='pnt'){const r=Math.max(0,Math.min(1,+P.ratio)),res=prev(v,f,T,Object.assign({},P,{ratio:u2?r/2:r}));if(!res||P.managecollisions===false)return res;
  const to=res.v.map((p,i)=>{if(i<v.length)return i;const j=v.findIndex(q=>len(sub(p,q))<1e-6);return j>=0?j:i});return{v:res.v,f:res.f.map(l=>l.map(i=>to[i]))}}
 if(u2)return{v,f};
 if(T.type==='edge'){const ES=new Map(T.edges.map(([a,b])=>[ek(a,b),[a,b]]));return bevel22(v,f,T.edges,P,(a,b,A,B)=>{const e=ES.get(ek(a,b));if(!e)return-1;return e[0]===a?B:A})}
 const S=new Set(T.ids),D=dmap(f),es=sedges(f).filter(([a,b])=>{const A=D.get(a+'_'+b),B=D.get(b+'_'+a);return S.has(A)!==S.has(B)});return es.length?bevel22(v,f,es,P,(a,b,A,B)=>S.has(A)?A:B):{v,f}};
TOPO16.USED.BevelComponent='ratio center units distancetype miter nbsubdivs tesselatesharpness roundingextrapolation';TOPO16.NOTBUILT.BevelComponent='';
})();
// ---------------------------------------------------------------- Polygon Reduction: Cache Type
// Measured (softimage-results4 reduce22.*, settings read back after each change): setting Cache Type to 2 WRITES Ratio = 100 into the operator
// (read back: ratio=100 nbpts=1 nbtris=0) and the result is empty (0 points). Putting Cache Type back to 1 leaves Ratio at 100, so the mesh stays
// empty, until Ratio is changed (25 -> 6 points, 50 -> 4 on the cube, as a fresh operator). Use LOD on ignores Ratio. This replaces round 22's
// first reading (an emptied cache that stays empty): the round-16 sweep never changed Ratio after Cache Type, which is why it stayed empty.
// Here: Ratio 100 (or more) with Use LOD off gives an empty mesh; Cache Type 2 sets Ratio to 100. (engine26 reads TOPO22.prEmpty.)
(()=>{const OPS=TOPO12.OPS,base=OPS.PolygonReduction;
OPS.PolygonReduction=(v,f,T,P)=>{P=Object.assign({},TOPO16.DEFS.PolygonReduction.start,P||{});if(T.type!=='obj')return base(v,f,T,P);
 if(!P.uselod&&(+P.cachetype===2||+P.ratio>=100||TOPO22.prEmpty))return{v:[],f:[]};return base(v,f,T,P)};
const _t=topo12;topo12=function(name,P){const full=name==='PolygonReduction'?Object.assign({},TOPO16.DEFS.PolygonReduction.start,P||{}):null;
 if(full&&+full.cachetype===2&&P)P.ratio=100;TOPO22.prEmpty=!!(full&&!full.uselod&&(+full.cachetype===2||+full.ratio>=100));try{return _t.apply(this,arguments)}finally{TOPO22.prEmpty=false}};
const _set=setTopo16;setTopo16=function(name,id,val){const L=TOPO16.live;if(!L||L.name!=='PolygonReduction'||String(name).toLowerCase()!=='polygonreduction')return _set.apply(this,arguments);
 const ok=_set.apply(this,arguments);if(ok&&String(id).toLowerCase()==='cachetype'&&+L.P.cachetype===2)L.P.ratio=100;return ok};
TOPO16.USED.PolygonReduction+=' cachetype';})();
// ---------------------------------------------------------------- Dice Polygons: Grid-like and Grid Size
// Not changed. The measured gridsize=1.5 lines (cube, cube face, grid: 10 equal parts where Grid Size 1 gives 8) and the disconnectedges=True lines
// after them (also 10 parts, with Grid Size back at 1) do not follow from the settings each line names: they come from the sweep's history. With
// 10 parts forced (Number of Slices 9) round 16's rules give exactly the measured counts, cut positions and opened edges (242/240, 125/105, 800/240,
// 368/105, 676/256). How Grid Size 1.5 leads to 10 parts is not found (round(8 / 1.5) = 5); see next_tests.py.
// ---------------------------------------------------------------- re-running a live tool after SetValue: the edge list of the restored mesh
// setTopo16 puts the mesh back as it was before the tool and re-runs it; the cached edge list still belonged to the result, so an edge-based tool
// (Bevel / Split / Subdivide on edges) picked the wrong edges or failed. The cache is cleared first.
(()=>{const _t=topo12;topo12=function(){if(TOPO16.replaying&&sel)dirty(sel);return _t.apply(this,arguments)}})();
// ---------------------------------------------------------------- Dice Polygons: Grid-like (measured in softimage-results4, dice22.*, fresh operators)
// Grid-like cuts every axis the Style cuts with planes Grid Size apart, centred on the selection's box (cube, Grid Size 1.5: cuts at +-0.75,
// +-2.25, +-3.75; Grid Size 3: -3, 0, 3), and it WRITES the number of planes, floor(box size / Grid Size) + 1, into Number of Slices of those
// axes (read back: 0.5 -> 17, 0.8 -> 11, 1 -> 9, 1.5 -> 6, 2 -> 5, 3 -> 3). Planes on the box's edge cut nothing. Turning Grid-like off keeps the
// written counts, so the mesh is then diced into count + 1 equal parts (Grid Size 1 -> 9 slices -> 10 parts of 0.8): this is the round-16 sweep
// line "gridsize=1.5" (and the lines after it), which showed 10 parts. Grid Size alone (Grid-like off) changes nothing (measured).
(()=>{const{add,sub,mul,dot,lerp,ek}=TOPO16,OPS=TOPO12.OPS,base=OPS.DicePolygons;
function cut(v,f,S,o,n,tol){v=v.slice();const cutm=new Map(),d=a=>{const x=dot(sub(v[a],o),n);return Math.abs(x)<tol?0:x},out=[],map=[];
 const X=(a,b)=>{const k=ek(a,b);if(!cutm.has(k)){const da=d(a),db=d(b);cutm.set(k,v.push(lerp(v[a],v[b],da/(da-db)))-1)}return cutm.get(k)};
 f.forEach((l,fi)=>{if(S&&!S.has(fi))return;const s=l.map(d);if(s.every(x=>x>=0)||s.every(x=>x<=0))return;l.forEach((a,i)=>{if(s[i]*s[(i+1)%l.length]<0)X(a,l[(i+1)%l.length])})});
 f.forEach((l,fi)=>{const s=l.map(d),m=l.length;if(S&&!S.has(fi)||s.every(x=>x>=0)||s.every(x=>x<=0)){const g=[];l.forEach((a,i)=>{g.push(a);const c=cutm.get(ek(a,l[(i+1)%m]));if(c!=null)g.push(c)});map.push([out.push(g)-1]);return}
  const A=[],B=[];l.forEach((a,i)=>{const b=l[(i+1)%m];if(s[i]>=0)A.push(a);if(s[i]<=0)B.push(a);if(s[i]*s[(i+1)%m]<0){const c=X(a,b);A.push(c);B.push(c)}});const ids=[];if(A.length>2)ids.push(out.push(A)-1);if(B.length>2)ids.push(out.push(B)-1);map.push(ids)});return{v,f:out,map}}
function opened(v,f,S,planes,tol){const open=new Set();f.forEach((l,fi)=>{if(S&&!S.has(fi))return;l.forEach((a,i)=>{const b=l[(i+1)%l.length];if(planes.some(([o,n])=>Math.abs(dot(sub(v[a],o),n))<tol&&Math.abs(dot(sub(v[b],o),n))<tol))open.add(ek(a,b))})});
 if(!open.size)return{v,f};v=v.slice();f=f.map(l=>l.slice());const pts=new Set([...open].flatMap(k=>k.split('_').map(Number)));
 pts.forEach(p=>{const fs=[];f.forEach((l,fi)=>{if(l.includes(p))fs.push(fi)});const par=new Map(fs.map(x=>[x,x])),find=x=>{while(par.get(x)!==x)x=par.get(x);return x};
  fs.forEach((x,i)=>fs.slice(i+1).forEach(y=>{const lx=f[x],ly=f[y],ix=lx.indexOf(p);[lx[(ix+1)%lx.length],lx[(ix+lx.length-1)%lx.length]].forEach(q=>{if(ly.includes(q)&&!open.has(ek(p,q)))par.set(find(y),find(x))})}));
  const groups=new Map();fs.forEach(x=>{const r=find(x);(groups.get(r)||groups.set(r,[]).get(r)).push(x)});[...groups.values()].slice(1).forEach(g=>{const id=v.push(v[p].slice())-1;g.forEach(x=>{f[x]=f[x].map(a=>a===p?id:a)})})});return{v,f}}
OPS.DicePolygons=(v,f,T,P)=>{P=Object.assign({},TOPO16.DEFS.DicePolygons.start,P||{});TOPO22.diceWrite=null;if(!P.gridlike||(T.type!=='poly'&&T.type!=='obj'))return base(v,f,T,P);
 const ids=T.type==='obj'?f.map((_,i)=>i):T.ids,fr=T.type==='obj'?[[1,0,0],[0,1,0],[0,0,1]]:TOPO12.localFrame(v,f,ids),pts=[...new Set(ids.flatMap(i=>f[i]))];
 const style=+P.style,axes=style===3?[0,1,2]:style===2?[0,2]:style===1?[0,1]:[0],tol=+P.tolerance||1e-3,g=Math.max(1e-6,+P.gridsize||1),planes=[],write={};
 axes.forEach(k=>{let lo=1e30,hi=-1e30;pts.forEach(a=>{const c=dot(v[a],fr[k]);lo=Math.min(lo,c);hi=Math.max(hi,c)});const size=hi-lo,n=Math.floor(size/g+1e-9)+1,mid=(lo+hi)/2;write['nbslices'+'xyz'[k]]=n;
  for(let i=0;i<n;i++){const c=mid+(i-(n-1)/2)*g;if(c>lo+tol&&c<hi-tol)planes.push([mul(fr[k],c),fr[k]])}});
 let S=T.type==='obj'?null:new Set(ids),r={v,f};planes.forEach(([o,n])=>{const q=cut(r.v,r.f,S,o,n,tol);if(S){const S2=new Set();S.forEach(i=>q.map[i].forEach(j=>S2.add(j)));S=S2}r={v:q.v,f:q.f}});
 TOPO22.diceWrite=write;return P.disconnectedges?opened(r.v,r.f,S,planes,tol):r};
const _t=topo12;topo12=function(name){TOPO22.diceWrite=null;const ok=_t.apply(this,arguments);if(ok&&name==='DicePolygons'&&TOPO22.diceWrite&&TOPO16.live&&TOPO16.live.name==='DicePolygons')Object.assign(TOPO16.live.P,TOPO22.diceWrite);return ok};
})();
// SetValue stores its own copy of the settings after re-running; the written slice counts are put back into it
(()=>{const _s=setTopo16;setTopo16=function(name){const ok=_s.apply(this,arguments),L=TOPO16.live;if(ok&&L&&L.name==='DicePolygons'&&TOPO22.diceWrite)Object.assign(L.P,TOPO22.diceWrite);return ok}})();
// ---------------------------------------------------------------- NOT BUILT: rounded junctions (Tesselate Junctions on), measured in results4
// Where two bevelled edges meet with a corner triangle between their strips (grid cell corners, octahedron face corners), Softimage fills the
// triangle with a "plus": n = 1 -> a middle point and 3 quads; n = 2 -> 6 quads and a middle triangle. Found so far (grid and octahedron):
//  - each strip end that borders the triangle bends: its Bezier control is old point + (foot of the inner point - foot of the outer point) on the
//    bevelled edge's line (grid: 0.0625 along, octahedron: 0.5 along); with Tesselate Junctions off it is the old point (built, and matches);
//  - the outer edge of the triangle bends with a control where its two end tangents meet; each tangent is the bevelled edge's direction laid into
//    the polygon the outer edge lies in (grid: the miter corner; octahedron: 1/3 of the way from the outer edge's middle to the old point); at an
//    open-border point the control is the old point;
//  - the middle point is NOT found: grid (I + outer middle) / 2 fits, the octahedron and the grid border point do not.
// Without it every rounded junction differs, so none of this is switched on.
// ---------------------------------------------------------------- Birail (Create > Surf. Mesh / Poly. Mesh > Birail), measured softimage-results5 gen5.Birail.*
// Inputs in selection / connection order: the FIRST curve is the profile, the second and third are the rails (measured in five orders: with
// "arc;rail1;rail2" the arc is swept along the two straight rails; with "rail1;rail2;arc" or "rail1;arc;rail2" the straight rail1 is the profile).
//  - each rail is paired with the profile end it lies nearest (the pairing with the smaller total distance) and runs from its end nearest that
//    profile end; the profile runs from the end paired with the first rail to the end paired with the second (measured: rail2 then runs from z=4)
//  - the two rails are put on one control-point layout: the rail with fewer control points is re-expressed on the other's knots (its points read
//    at the other's knot averages; exact for a straight rail, the only case measured)
//  - for each rail control point j the profile's control points are moved, turned (the shortest turn) and scaled uniformly so that its ends land on
//    rail A's and rail B's j-th control points (measured: the arc, chord 2.83, stretched 1.414 to span the rails 4 apart: height 0.8284)
//  - NURBS surface: those control points, one row per rail control point; polygon mesh: that surface read at every knot of the profile (once per
//    span) and of the rails, row after row, quads (i, i+1, i+1+n, i+n).
// Not measured: curved rails (how the profile turns along them), rails of different structure that are both curved, closed curves, Align / Snap.
(()=>{const{add:a3,sub:s3,mul:m3,dot:d3,len:l3}=TOPO16;
function compat(A,B){// re-express the rail with fewer control points on the other's layout (rails of the same layout are kept as they are)
 if(A.p.length===B.p.length&&A.deg===B.deg&&JSON.stringify(A.knots||null)===JSON.stringify(B.knots||null))return[A,B];
 const big=A.p.length>=B.p.length?A:B,small=big===A?B:A,g=G11.grev(big),n=NC11.spans(big),ns=NC11.spans(small);const p=g.map(t=>NC11.at(small,t/n*ns));const R={p,deg:big.deg,closed:big.closed,knots:big.knots};return big===A?[A,R]:[R,B]}
function rev(c){if(c.closed)return c;const K=c.knots;return{p:c.p.slice().reverse(),deg:c.deg,closed:false,knots:K?K.map(x=>K[K.length-1]-x).reverse():K}}
TOPO22.birail=function(kind,prof,railA,railB,opt){let P=G11.world(prof),A=G11.world(railA),B=G11.world(railB);const ends=c=>[NC11.at(c,0),NC11.at(c,NC11.spans(c))],[p0,p1]=ends(P),ea=ends(A),eb=ends(B),dist=(e,q)=>Math.min(l3(s3(e[0],q)),l3(s3(e[1],q)));
 const straight=dist(ea,p0)+dist(eb,p1)<=dist(ea,p1)+dist(eb,p0)+1e-9,qa=straight?p0:p1,qb=straight?p1:p0;
 if(l3(s3(ea[1],qa))<l3(s3(ea[0],qa))-1e-9)A=rev(A);if(l3(s3(eb[1],qb))<l3(s3(eb[0],qb))-1e-9)B=rev(B);if(!straight)P=rev(P);
 [A,B]=compat(A,B);const s0=NC11.at(P,0),u=s3(NC11.at(P,NC11.spans(P)),s0),lu=l3(u)||1;
 const rows=A.p.map((ca,j)=>{const cb=B.p[j],w=s3(cb,ca),lw=l3(w),R=G11.rot(m3(u,1/lu),lw>1e-12?m3(w,1/lw):m3(u,1/lu)),k=lw/lu;return P.p.map(q=>a3(ca,m3(R(s3(q,s0)),k)))});
 const U={deg:P.deg,closed:P.closed,knots:P.knots},V={deg:A.deg,closed:A.closed,knots:A.knots};
 if(kind!=='polymsh')return G11.make(kind,'birail',rows,U,V);
 // polygon mesh: Subdivision Type 0 reads the surface Subdivisions U / V per span at every span (starting values 1 and 1); type 1 reads it at
 // Subdivisions U / V equal steps over the whole curve (measured on curved rails: 121, 55, 20 points for 10x10, 4x10, 4x3; 66 and 132 for 2 and 3 per span)
 const S=Object.assign({subdivtype:0,subdivu:10,subdivv:10,subdivuperspan:1,subdivvperspan:1},opt||{}),pars=(c,per,tot)=>{const n=NC11.spans(c),k=+S.subdivtype===1?Math.max(1,tot|0):n*Math.max(1,per|0);return[...Array(k+1).keys()].map(i=>n*i/k)};
 const UC={p:rows[0],deg:U.deg,closed:U.closed,knots:U.knots},VC={p:rows.map(r=>r[0]),deg:V.deg,closed:V.closed,knots:V.knots},us=pars(UC,S.subdivuperspan,S.subdivu),vs=pars(VC,S.subdivvperspan,S.subdivv);
 const cols=rows.map(r=>us.map(t=>NC11.at({p:r,deg:U.deg,closed:U.closed,knots:U.knots},t))),grid=vs.map(t=>us.map((_,k)=>NC11.at({p:cols.map(c=>c[k]),deg:V.deg,closed:V.closed,knots:V.knots},t)));
 // point order (measured with 11 x 11 and 17 x 2 grids): the first row, then each inner row's first and last point, then the last row, then the
 // inner points row by row; quads (j,k) (j,k+1) (j+1,k+1) (j+1,k)
 const nu=grid[0].length,nvv=grid.length,id=grid.map(r=>r.map(()=>-1)),v=[],put=(j,k)=>{if(id[j][k]<0)id[j][k]=v.push(grid[j][k].slice())-1};
 for(let k=0;k<nu;k++)put(0,k);for(let j=1;j<nvv-1;j++){put(j,0);put(j,nu-1)}for(let k=0;k<nu;k++)put(nvv-1,k);for(let j=1;j<nvv-1;j++)for(let k=0;k<nu;k++)put(j,k);
 const f=[];for(let j=0;j+1<nvv;j++)for(let i=0;i+1<nu;i++)f.push([id[j][i],id[j][i+1],id[j+1][i+1],id[j+1][i]]);
 const o=add({kind:'polymsh',name:'birail',v,f});changed();return o};
birail=function(kind){const c=needCurve(3);if(!c)return;const o=TOPO22.birail(kind,c[0],c[1],c[2]);say('Birail: '+c[0].name+' swept along '+c[1].name+' and '+c[2].name+' into '+o.name);return o};
})();
// ---------------------------------------------------------------- Curve Fillet (Create > Curve > Fillet), measured softimage-results5/6 gen5/gen6.CrvFillet.*
// Two curves a, b that cross (or meet). A circle of radius Rad is put tangent to a before the crossing and to b after it, on the side the path
// a -> b turns to; the result is a single cubic Bezier from a's tangent point to b's, its handles along the curves' directions, each
// (4/3) tan(angle / 4) x Rad long (the usual circular-arc cubic). Measured exactly on two arcs crossing (Rad 0.25, 0.5, 1, 2, 3).
// NOT matched: two straight (degree 1) curves. There the original's end points sit Rad further back along each line than the circle's tangent
// points (corner case: (-2r, 0) and (0, 0) instead of (-r, 0) and (0, r); crossing case likewise) and its handles are not the arc's
// (2r/3 and 4r/3 at a right angle); that rule is not found. When the result would leave a curve the original returns a stand-in curve (measured).
(()=>{const{add:a3,sub:s3,mul:m3,dot:d3,cross:c3,len:l3,unit:u3}=TOPO16;
TOPO22.fillet=function(ca,cb,rad){const A=G11.world(ca),B=G11.world(cb),na=NC11.spans(A),nb=NC11.spans(B),at=t=>NC11.at(A,Math.max(0,Math.min(na,t))),bt=t=>NC11.at(B,Math.max(0,Math.min(nb,t)));
 const der=(f,t,n)=>{const h=1e-5*Math.max(1,n),t0=Math.max(0,t-h),t1=Math.min(n,t+h);return m3(s3(f(t1),f(t0)),1/(t1-t0))};
 // where the curves cross (closest approach)
 let best=[0,0,1e30];const S=64;for(let i=0;i<=S;i++)for(let j=0;j<=S;j++){const d=l3(s3(at(na*i/S),bt(nb*j/S)));if(d<best[2])best=[na*i/S,nb*j/S,d]}
 let[ta,tb]=best;for(let it=0;it<60;it++){const da=der(at,ta,na),db=der(bt,tb,nb),w=s3(at(ta),bt(tb)),aa=d3(da,da),ab=d3(da,db),bb=d3(db,db),r1=d3(w,da),r2=d3(w,db),det=aa*bb-ab*ab;if(Math.abs(det)<1e-14)break;
  ta=Math.max(0,Math.min(na,ta-(bb*r1-ab*r2)/det));tb=Math.max(0,Math.min(nb,tb+(-ab*r1+aa*r2)/det))}
 const N=u3(c3(der(at,ta,na),der(bt,tb,nb)));if(!l3(N))return null;const nrm=(f,t,n)=>u3(c3(N,der(f,t,n)));
 // the circle: a(sa) + r na(sa) = b(sb) + r nb(sb), sa before the crossing on a, sb after it on b
 const F=(x,y)=>s3(a3(at(x),m3(nrm(at,x,na),rad)),a3(bt(y),m3(nrm(bt,y,nb),rad)));let sa=null,sb=null;
 for(const fr of[.02,.05,.1,.2,.3,.45,.6,.8]){let x=Math.max(0,ta-fr*na),y=Math.min(nb,tb+fr*nb);
  for(let it=0;it<100;it++){const F0=F(x,y),h=1e-6,Ja=m3(s3(F(x+h,y),F0),1/h),Jb=m3(s3(F(x,y+h),F0),1/h),aa=d3(Ja,Ja),ab=d3(Ja,Jb),bb=d3(Jb,Jb),r1=d3(Ja,F0),r2=d3(Jb,F0),det=aa*bb-ab*ab;if(Math.abs(det)<1e-16)break;
   const dx=(bb*r1-ab*r2)/det,dy=(aa*r2-ab*r1)/det;x=Math.max(-1e-3,Math.min(na+1e-3,x-dx));y=Math.max(-1e-3,Math.min(nb+1e-3,y-dy));if(Math.abs(dx)+Math.abs(dy)<1e-12)break}
  if(l3(F(x,y))<1e-7&&x<=ta+1e-9&&y>=tb-1e-9&&x>=-1e-9&&y<=nb+1e-9){sa=x;sb=y;break}}
 if(sa==null)return null;
 const Ta=at(sa),Tb=bt(sb),c=a3(Ta,m3(nrm(at,sa,na),rad)),th=Math.acos(Math.max(-1,Math.min(1,d3(u3(s3(Ta,c)),u3(s3(Tb,c)))))),h=4/3*Math.tan(th/4)*rad;
 return[Ta,a3(Ta,m3(u3(der(at,sa,na)),h)),s3(Tb,m3(u3(der(bt,sb,nb)),h)),Tb]};
// when no fillet can be made the original outputs a fixed stand-in curve (four control points round the origin at radius 1.5; measured in 30
// failed cases: lines that do not cross, a fillet that would leave a curve, a line with an arc); a fillet point exactly on a curve end gives NaN
TOPO22.FILLET_STANDIN=[[1.5,0,0],[0,-1.5,0],[-1.5,0,0],[0,1.5,0]];
TOPO22.filletObj=function(ca,cb,rad){const p=TOPO22.fillet(ca,cb,rad==null?1:+rad)||TOPO22.FILLET_STANDIN.map(q=>q.slice());const cp={p,deg:3,closed:false},v=[];for(let s=0;s<=8;s++)v.push(NC11.at(cp,s/8));
 const o=add({kind:'crvlist',name:'crvlist',v,f:[v.map((_,i)=>i)],open:true});o.cp=cp;o.cpSig=sig11(o.v);changed();return o};
})();
