// engine22
// ---------------------------------------------------------------- round 22: the polygon-tool settings round 16 left open
// Bevel Components: Distance Type 2, Units 2, Uniform Miter, Rounding Subdivisions (with Sharpness); Polygon Reduction: Cache Type 2.
// Worked out from softimage-results3 toposweep.* (each setting changed on its own from its starting value). What each rule rests on is noted
// beside it; several rest on one or two measurements and are marked as such (see next_tests.py in the workspace for the tests that settle them).
const TOPO22={};
(()=>{const{add,sub,mul,dot,cross,len,unit,lerp,ek,avg,fnrm,dmap,sedges}=TOPO16,OPS=TOPO12.OPS,prev=OPS.BevelComponent,mean=a=>a.reduce((s,x)=>s+x,0)/(a.length||1);
// ROUNDING PROFILE. With Rounding Subdivisions n, each end of a bevel strip, from the point on one side A to the point on the other side B, gets n
// points on a cubic Bezier curve A, A + k(C - A), B + k(C - B), B, where C is the old corner the strip cuts off (the old point) and k = 0.5304 x
// Sharpness. Measured with n = 1 on the cube (edge and polygon bevel, 90-degree corners): the middle point lies 0.3978 of the way from the middle of
// A-B to C (both the symmetric edge case and the lopsided polygon corner, where |CA| = 1 and |CB| = 0.707, which rules out tangents of equal length);
// 3k/4 = 0.3978. A true circular arc would give 0.4142 (k = 0.5523): the measured point is not on the circle. Where the two polygons on either side of
// the bevelled edge lie flat (or one side is an open border) the strip stays flat: the points divide A-B evenly (measured on the grid).
// NOT measured: n > 1, Sharpness other than 1, curved surfaces, so the curve type (cubic, or rational quadratic with weight 0.66) is open.
TOPO22.K=0.5304;
const bez=(A,B,C,k,u)=>{const P1=add(A,mul(sub(C,A),k)),P2=add(B,mul(sub(C,B),k)),w=1-u;return add(add(mul(A,w*w*w),mul(P1,3*w*w*u)),add(mul(P2,3*w*u*u),mul(B,u*u*u)))};
// BEVEL of edges (also used for the outline of bevelled polygons): round 16's construction (Center) with these additions:
//  Distance Type 2: each side is cut d^1.5 along its polygon, d = the type-1 distance (Ratio x nearby edge length / 8), whatever the angle between the
//   polygons. Measured: cube edge 8 (d = 0.5): 0.3536 (type 1: 0.7071); grid edge 1 (d = 0.0625): 0.0156 (type 1: 0.0625), on an open-border edge and on
//   inner flat edges alike. d^1.5 fits both; the other reading that fits (d x 0.7071 at 90 degrees, d x 0.25 flat) has no simple angle rule. As d^1.5 is
//   not scale-free this is marked as found from two sizes only.
//  Uniform Miter: where exactly two bevelled edges meet at a point that has two or more other edges, the other edges get one shared point instead of one
//   each: the corner of the two offset lines (measured on a grid cell's inner corner: (-3,-3) -> (-2.9375,-2.9375) instead of (-2.9375,-3) and
//   (-3,-2.9375) plus a triangle). Where one other edge leaves the point (cube corners) nothing changes (measured).
function bevel22(v,f,es,P,plus){const ratio=P&&P.ratio!=null?+P.ratio:.5,D=dmap(f),BE=new Set(es.map(e=>ek(e[0],e[1]))),BV=new Set(es.flat()),inc=v.map(()=>[]);sedges(f).forEach(([a,b])=>{const L=len(sub(v[a],v[b]));inc[a].push(L);inc[b].push(L)});
 const h=ratio/8*mean(es.map(([a,b])=>mean(inc[a].concat(inc[b])))),N=f.map(l=>fnrm(v,l)),nv=v.slice(),type2=+P.distancetype===2;
 const cc=+P.center||0,pOf=(a,b,fi)=>{const A=D.get(a+'_'+b),B=D.get(b+'_'+a),cn=A==null||B==null?1:Math.max(-1,Math.min(1,dot(N[A],N[B]))),s=fi==null||!plus?0:plus(a,b,A,B)===fi?1:-1;
  if(type2){const d=h*Math.sqrt(Math.max(0,h));return d*(1+s*cc)}
  if(!cc)return A==null||B==null?h:h/Math.max(.2,Math.cos(Math.acos(cn)/2));const k=2*h/Math.sqrt(2+2*cc*cc+2*(1-cc*cc)*cn);return k*(1+s*cc)};
 const corner=new Map(),onEdge=new Map(),caps=[],alias=new Map();
 BV.forEach(c=>{const fs=[];f.forEach((l,fi)=>{const i=l.indexOf(c);if(i>=0)fs.push({fi,prev:l[(i+l.length-1)%l.length],next:l[(i+1)%l.length]})});if(!fs.length)return;
  let start=fs.find(x=>!fs.some(y=>y.next===x.prev))||fs[0];const fan=[start],open=!fs.some(y=>y.next===start.prev);while(fan.length<fs.length){const n=fs.find(x=>x.prev===fan[fan.length-1].next&&!fan.includes(x));if(!n)break;fan.push(n)}
  const tOn=new Map(),isB=x=>BE.has(ek(c,x));
  fan.forEach(F=>{const up=unit(sub(v[F.prev],v[c])),un=unit(sub(v[F.next],v[c])),sn=Math.max(.05,len(cross(up,un))),bp=isB(F.prev),bn=isB(F.next);
   if(bp&&bn)corner.set(F.fi+'_'+c,nv.push(add(v[c],add(mul(up,pOf(c,F.next,F.fi)/sn),mul(un,pOf(c,F.prev,F.fi)/sn))))-1);
   else if(bp)(tOn.get(F.next)||tOn.set(F.next,[]).get(F.next)).push(pOf(c,F.prev,F.fi)/sn);else if(bn)(tOn.get(F.prev)||tOn.set(F.prev,[]).get(F.prev)).push(pOf(c,F.next,F.fi)/sn)});
  const known=[...tOn.values()].map(mean),dflt=known.length?mean(known):h,others=new Set();fan.forEach(F=>{[F.prev,F.next].forEach(x=>{if(!isB(x))others.add(x)})});
  others.forEach(x=>{const t=tOn.has(x)?mean(tOn.get(x)):dflt,L=len(sub(v[x],v[c]));onEdge.set(c+'>'+x,nv.push(add(v[c],mul(unit(sub(v[x],v[c])),Math.min(t,BV.has(x)?L/2:L))))-1)});
  // Uniform Miter: one shared point for the other edges where exactly two bevelled edges meet
  const bev=[...new Set(fan.flatMap(F=>[F.prev,F.next]).filter(isB))];
  if(P.miter&&bev.length===2&&others.size>=2){const sides=bev.map(y=>{const F=fan.find(F=>(F.prev===y&&!isB(F.next))||(F.next===y&&!isB(F.prev)));if(!F)return null;const x=F.prev===y?F.next:F.prev,e=unit(sub(v[y],v[c])),q=sub(nv[onEdge.get(c+'>'+x)],v[c]),pp=sub(q,mul(e,dot(q,e)));return{e,p:unit(pp),d:len(pp)}});
   if(sides.every(Boolean)&&Math.abs(dot(sides[0].e,sides[1].e))<.999){const[s1,s2]=sides,k1=dot(s2.e,s1.p),k2=dot(s1.e,s2.p);if(Math.abs(k1)>1e-6&&Math.abs(k2)>1e-6){
    const m=nv.push(add(v[c],add(mul(s1.e,s2.d/k2),mul(s2.e,s1.d/k1))))-1;others.forEach(x=>alias.set(onEdge.get(c+'>'+x),m))}}}
  const ring=[];if(open&&(isB(fan[0].prev)||isB(fan[fan.length-1].next)))ring.push(c);
  if(!isB(fan[0].prev))ring.push(onEdge.get(c+'>'+fan[0].prev));fan.forEach(F=>{if(isB(F.prev)&&isB(F.next))ring.push(corner.get(F.fi+'_'+c));if(!isB(F.next)){const id=onEdge.get(c+'>'+F.next);if(!ring.includes(id))ring.push(id)}});
  if(ring.length>=3)caps.push(ring.reverse())});
 const al=i=>alias.has(i)?alias.get(i):i,dedup=l=>{const m=l.map(al).filter((x,i,a)=>x!==a[(i+a.length-1)%a.length]);return m};
 const pt=(fi,c)=>{const l=f[fi],i=l.indexOf(c),p=l[(i+l.length-1)%l.length],n=l[(i+1)%l.length],bp=BE.has(ek(c,p)),bn=BE.has(ek(c,n));return bp&&bn?[corner.get(fi+'_'+c)]:bp?[onEdge.get(c+'>'+n)]:bn?[onEdge.get(c+'>'+p)]:[onEdge.get(c+'>'+p),onEdge.get(c+'>'+n)]};
 let out=f.map((l,fi)=>l.flatMap(c=>BV.has(c)?pt(fi,c):[c]));const strips=[];
 es.forEach(([a,b])=>{let A=D.get(a+'_'+b),B=D.get(b+'_'+a);if(A==null){[a,b]=[b,a];[A,B]=[B,A]}if(A==null)return;const one=(fi,c,x)=>{const q=pt(fi,c);return q.length===1?q[0]:q[x]};
  const q=B==null?[a,b,one(A,b,0),one(A,a,0)]:[one(B,a,0),one(B,b,0),one(A,b,0),one(A,a,0)];strips.push({q,a,b,flat:B==null||dot(N[A],N[B])>1-1e-6})});
 out=out.map(dedup);caps.forEach(c=>out.push(dedup(c)));strips.forEach(s=>{s.q=s.q.map(al)});
 // Rounding Subdivisions: each strip becomes n + 1 strips; the n points at each strip end are shared by every polygon that has that end as an edge
 const n=Math.max(0,Math.round(+P.nbsubdivs||0));
 if(n>0){const k=TOPO22.K*(P.tesselatesharpness==null?1:+P.tesselatesharpness),rows=new Map(),row=(p,q,c,flat)=>{const key=p<q?p+'_'+q:q+'_'+p;if(!rows.has(key)){const A=nv[p<q?p:q],B=nv[p<q?q:p],ids=[];
    for(let i=1;i<=n;i++){const u=i/(n+1);ids.push(nv.push(flat?lerp(A,B,u):bez(A,B,v[c],k,u))-1)}rows.set(key,ids)}const r=rows.get(key);return p<q?r:r.slice().reverse()};
  const sq=[];strips.forEach(s=>{const[p0,p1,p2,p3]=s.q;/* p0-p3 is the end at a, p1-p2 the end at b */const ra=[p0,...row(p0,p3,s.a,s.flat),p3],rb=[p1,...row(p1,p2,s.b,s.flat),p2];
   for(let i=0;i<=n;i++)sq.push([ra[i],rb[i],rb[i+1],ra[i+1]])});
  // the other polygons get the new points where they share a strip end
  out=out.map(l=>{const g=[];l.forEach((x,i)=>{g.push(x);const y=l[(i+1)%l.length],key=x<y?x+'_'+y:y+'_'+x;if(rows.has(key))g.push(...(x<y?rows.get(key):rows.get(key).slice().reverse()))});return g});
  return{v:nv,f:out.concat(sq)}}
 return{v:nv,f:out.concat(strips.map(s=>s.q))}}
TOPO22.bevel=bevel22;
// Units 2 (measured on the cube edge, cube polygon, grid edge and grid cell, where nothing is bevelled: the mesh is returned unchanged; and on the cube
// corner point, cut 2 instead of 4 from the corner, i.e. half the Units 1 distance). The original's documentation names two units (relative to the
// selection, Softimage units); what value 2 stands for is not known: this reproduces the measurements, it is not explained.
OPS.BevelComponent=(v,f,T,P)=>{P=Object.assign({},TOPO16.DEFS.BevelComponent.start,P||{});if(T.type==='obj')return null;const u2=+P.units===2;
 if(T.type==='pnt')return prev(v,f,T,u2?Object.assign({},P,{ratio:(+P.ratio)/2}):P);
 if(u2)return{v,f};
 const plain=+P.distancetype!==2&&!P.miter&&!(+P.nbsubdivs>0);if(plain)return prev(v,f,T,P);
 if(T.type==='edge'){const ES=new Map(T.edges.map(([a,b])=>[ek(a,b),[a,b]]));return bevel22(v,f,T.edges,P,(a,b,A,B)=>{const e=ES.get(ek(a,b));if(!e)return-1;return e[0]===a?B:A})}
 const S=new Set(T.ids),D=dmap(f),es=sedges(f).filter(([a,b])=>{const A=D.get(a+'_'+b),B=D.get(b+'_'+a);return S.has(A)!==S.has(B)});return es.length?bevel22(v,f,es,P,(a,b,A,B)=>S.has(A)?A:B):{v,f}};
TOPO16.USED.BevelComponent='ratio center units distancetype miter nbsubdivs tesselatesharpness';TOPO16.NOTBUILT.BevelComponent='';
})();
// ---------------------------------------------------------------- Polygon Reduction: Cache Type
// Measured (cube and grid, whole object): Cache Type 2 gives an EMPTY mesh (0 points). After it was put back to 1, the same operator stayed empty for
// every later setting of the sweep (Ratio 0, Use LOD off) on both objects, while Use LOD on still gave its usual 4 / 8 points. So the empty result is
// not a stray reading: Cache Type 2 empties the operator's stored reduction, and the operator keeps using that empty store until it is applied again
// (what else refreshes it is not measured). Here: Cache Type 2 -> empty; an operator that has had Cache Type 2 stays empty unless Use LOD is on.
// The store belongs to the live operator (TOPO16.live): a fresh ApplyTopoOp starts clean.
(()=>{const OPS=TOPO12.OPS,base=OPS.PolygonReduction;
OPS.PolygonReduction=(v,f,T,P)=>{P=Object.assign({},TOPO16.DEFS.PolygonReduction.start,P||{});if(T.type!=='obj')return base(v,f,T,P);
 if(!P.uselod&&(+P.cachetype===2||TOPO22.prEmpty))return{v:[],f:[]};return base(v,f,T,P)};
const _set=setTopo16;setTopo16=function(name,id,val){const L=TOPO16.live;if(!L||L.name.toLowerCase()!==String(name).toLowerCase()||L.name!=='PolygonReduction')return _set.apply(this,arguments);
 TOPO22.prEmpty=!!L.prEmpty;let ok;try{ok=_set.apply(this,arguments)}finally{TOPO22.prEmpty=false}if(ok&&+L.P.cachetype===2)L.prEmpty=true;return ok};
TOPO16.USED.PolygonReduction+=' cachetype';})();
// ---------------------------------------------------------------- Dice Polygons: Grid-like and Grid Size
// Not changed. The measured gridsize=1.5 lines (cube, cube face, grid: 10 equal parts where Grid Size 1 gives 8) and the disconnectedges=True lines
// after them (also 10 parts, with Grid Size back at 1) do not follow from the settings each line names: they come from the sweep's history. With
// 10 parts forced (Number of Slices 9) round 16's rules give exactly the measured counts, cut positions and opened edges (242/240, 125/105, 800/240,
// 368/105, 676/256). How Grid Size 1.5 leads to 10 parts is not found (round(8 / 1.5) = 5); see next_tests.py.
