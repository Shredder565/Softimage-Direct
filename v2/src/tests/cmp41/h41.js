// helpers for compare41.py (hand-written; loaded after cmp27/h27.js)
window.H41 = {
 // H27.G plus the knot vectors: k (curve), u / v (NURBS surface), as Softimage prints them (n + degree - 1 values for an open curve)
 G(o){const g=H27.G(o);if(!g)return g;
  if(o.kind==='crvlist'){const c=cpOf11(o);g.k=c.knots?c.knots.slice():(c.closed?null:NC11.knotsOpen(c.p.length,c.deg));g.deg=c.deg;g.closed=!!c.closed}
  if(o.kind==='surfmsh'&&o.cp&&o.cp.subs41&&o.cpSig===sig11(o.v)){const s=o.cp.subs41[0];g.v=o.cp.subs41.flatMap(x=>x.p.map(p=>p.slice()));g.ku=s.u.knots.slice();g.kv=s.v.knots.slice()}
  else if(o.kind==='surfmsh'&&o.cp&&o.cp.u&&o.cpSig===sig11(o.v)){const kn=(d,n)=>{if(d.closed)return null;const K=d.knots?d.knots.slice():NC11.knotsOpen(n,d.deg);while(K.length<n+d.deg-1)K.push(K[K.length-1]);return K};g.ku=kn(o.cp.u,o.cp.nu);g.kv=kn(o.cp.v,o.cp.nv)}
  return g},
 newest(n0){return H41.G(objs[n0]||null)},
 by(n){return H41.G(H27.by(n))},
 // a curve through control points like CURVE3 (degree 3, 4 points) / LINE3 / POLY7 (degree d)
 crv(n,deg,pts){return H27.crv(n,deg,pts)},
 subdivAll(o,lvl){setSel([o]);comp='polygon';cs=new Set(o.f.map((_,i)=>i));topo12('MeshLocalSubdivision',lvl==null?{}:{subdivisionlevel:lvl})}
};
