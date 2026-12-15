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
TOPO22.K=0.5304;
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
  if(P.miter&&bev.length===2&&others.size>=2){
   // the shared point: where the two offset lines meet (each runs through the new point on the far side of its bevelled edge, parallel to that
   // edge); in 3D the middle of their closest approach (measured exactly on the grid; within 0.002 at the sphere's corners)
   const sides=bev.map(y=>{const F=fan.find(F=>(F.prev===y&&!isB(F.next))||(F.next===y&&!isB(F.prev)));if(!F)return null;const x=F.prev===y?F.next:F.prev;return{q:nv[onEdge.get(c+'>'+x)],e:unit(sub(v[y],v[c]))}});
   if(sides.every(Boolean)){const[a1,a2]=sides,w=sub(a1.q,a2.q),b=dot(a1.e,a2.e),d=dot(a1.e,w),e=dot(a2.e,w),den=1-b*b;if(den>1e-6){const s1=(b*e-d)/den,t1=(e-b*d)/den;
    const m=nv.push(mul(add(add(a1.q,mul(a1.e,s1)),add(a2.q,mul(a2.e,t1))),.5))-1;others.forEach(x=>alias.set(onEdge.get(c+'>'+x),m))}}}
  const ring=[];if(open&&(isB(fan[0].prev)||isB(fan[fan.length-1].next)))ring.push(c);
  if(!isB(fan[0].prev))ring.push(onEdge.get(c+'>'+fan[0].prev));fan.forEach(F=>{if(isB(F.prev)&&isB(F.next))ring.push(corner.get(F.fi+'_'+c));if(!isB(F.next)){const id=onEdge.get(c+'>'+F.next);if(!ring.includes(id))ring.push(id)}});
  if(ring.length>=3)caps.push(ring.reverse())});
 const al=i=>alias.has(i)?alias.get(i):i,dedup=l=>{const m=l.map(al).filter((x,i,a)=>x!==a[(i+a.length-1)%a.length]);return m};
 const pt=(fi,c)=>{const l=f[fi],i=l.indexOf(c),p=l[(i+l.length-1)%l.length],n=l[(i+1)%l.length],bp=BE.has(ek(c,p)),bn=BE.has(ek(c,n));return bp&&bn?[corner.get(fi+'_'+c)]:bp?[onEdge.get(c+'>'+n)]:bn?[onEdge.get(c+'>'+p)]:[onEdge.get(c+'>'+p),onEdge.get(c+'>'+n)]};
 let out=f.map((l,fi)=>l.flatMap(c=>BV.has(c)?pt(fi,c):[c]));const strips=[];
 es.forEach(([a,b])=>{let A=D.get(a+'_'+b),B=D.get(b+'_'+a);if(A==null){[a,b]=[b,a];[A,B]=[B,A]}if(A==null)return;const one=(fi,c,x)=>{const q=pt(fi,c);return q.length===1?q[0]:q[x]};
  const q=B==null?[a,b,one(A,b,0),one(A,a,0)]:[one(B,a,0),one(B,b,0),one(A,b,0),one(A,a,0)];strips.push({q,a,b,flat:B==null||dot(N[A],N[B])>1-1e-6})});
 out=out.map(dedup).filter(l=>new Set(l).size>=3);caps.forEach(c=>{const d=dedup(c);if(new Set(d).size>=3)out.push(d)});strips.forEach(s=>{s.q=s.q.map(al)});
 // Rounding Subdivisions: each strip becomes n + 1 strips; the n points at each strip end are shared by every polygon that has that end as an edge
 const n=Math.max(0,Math.round(+P.nbsubdivs||0));
 if(n>0){const ex=+P.roundingextrapolation||0,k=TOPO22.K*(P.tesselatesharpness==null?1:+P.tesselatesharpness),rows=new Map(),row=(p,q,c,flat)=>{const key=p<q?p+'_'+q:q+'_'+p;if(!rows.has(key)){const A=nv[p<q?p:q],B=nv[p<q?q:p],ids=[];
    for(let i=1;i<=n;i++){const u=i/(n+1),M=lerp(A,B,.5);const Cf=flat&&(len(sub(v[c],A))<1e-9||len(sub(v[c],B))<1e-9)?M:v[c];let q=bez(A,B,Cf,k,u);
     // Extrapolation Amount e: the point's offset from the chord A-B, taken along the line from the chord's middle to the corner, is scaled by
     // 1 + e (measured on the cube edge and corner: e = -1 puts the points on the chord, e = 0.5 moves them 1.5 times as far)
     if(ex&&!flat){const w=unit(sub(v[c],M)),ab=sub(B,A),m11=dot(ab,ab),m12=dot(ab,w),m22=1,r=sub(q,A),b1=dot(r,ab),b2=dot(r,w),det=m11*m22-m12*m12;
      if(Math.abs(det)>1e-12){const t=(m11*b2-m12*b1)/det,f0=add(q,mul(w,-t));q=add(f0,mul(sub(q,f0),1+ex))}}
     ids.push(nv.push(q)-1)}rows.set(key,ids)}const r=rows.get(key);return p<q?r:r.slice().reverse()};
  const sq=[];strips.forEach(s=>{const[p0,p1,p2,p3]=s.q;/* p0-p3 is the end at a, p1-p2 the end at b */const ra=[p0,...row(p0,p3,s.a,s.flat),p3],rb=[p1,...row(p1,p2,s.b,s.flat),p2];
   for(let i=0;i<=n;i++)sq.push([ra[i],rb[i],rb[i+1],ra[i+1]])});
  // the other polygons get the new points where they share a strip end
  out=out.map(l=>{const g=[];l.forEach((x,i)=>{g.push(x);const y=l[(i+1)%l.length],key=x<y?x+'_'+y:y+'_'+x;if(rows.has(key))g.push(...(x<y?rows.get(key):rows.get(key).slice().reverse()))});return g});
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
