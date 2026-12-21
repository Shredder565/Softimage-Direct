// engine42
// Round 42 (workspace a42): the rules round 39 flagged as weak, settled with the m39.* measurements (softimage-results11, tests11).
// engine39 is not edited: its E39.* functions are replaced here, and its command wrappers call them at run time.

// ---------------------------------------------------------------- Curves To Mesh with two or more closed curves
// Measured: m39.ctm.radius (two circles at the same place, radius 4 and 2) and m39.ctm.moved (two equal circles 20 apart) both gave an
// EMPTY mesh, like m27.gen.CurvesToMesh.hole. So it is not "coincident contours cancel" (round 39's guess): with two or more closed curves
// the operator, at its default settings, makes nothing. One closed curve (+ open ones) still gives the polygon of the closed curve (results4).
{const _ctm=curvesToMesh27;curvesToMesh27=function(){const c=sels.filter(o=>o.kind==='crvlist'&&cpOf11(o).closed);
 if(c.length>=2){const o=add({kind:'polymsh',name:'polymsh',v:[],f:[]});say('Curves To Mesh: '+c.length+' closed curves ('+c.map(q=>q.name).join(', ')+'); like the original at its default settings, the new mesh '+o.name+' is empty');return o}
 return _ctm.apply(this,arguments)}}

// ---------------------------------------------------------------- Disconnect / Duplicate: the first-corner exception only away from the border
// Measured: m39.disconnect.grid.poly40 (grid polygon [45,46,55,54], corner 45 on the grid's border) gives the selection all four copies,
// numbered in increasing old number, and no exception; on closed meshes (m39 cube.poly3, cube.poly25, sphere.poly30 and the m27 cases) the
// selection keeps its first corner. Rule: the exception applies when the first corner is not on a border edge of the mesh.
// NOT explained: m39.duplicate.grid.poly40 numbers its copies 55,45,46,54 (and results topo.ExtrudeComponentAxis.Grid.poly0 10,9,0,1).
{const _split=E39.split;E39.split=function(v,f,ids,walls){const cnt=new Map();f.forEach(l=>l.forEach((a,i)=>{const b=l[(i+1)%l.length],k=Math.min(a,b)+'_'+Math.max(a,b);cnt.set(k,(cnt.get(k)||0)+1)}));
 const onBorder=a=>{for(const[k,n]of cnt)if(n===1){const[x,y]=k.split('_').map(Number);if(x===a||y===a)return true}return false};
 const sp=[...new Set(ids)].sort((a,b)=>a-b),first=f[sp[0]][0];if(!onBorder(first))return _split.apply(this,arguments);
 // border case: same as engine39's split but without the exception
 v=v.map(p=>p.slice());f=f.map(l=>l.slice());const S=new Set(sp),c2=new Map();sp.forEach(fi=>f[fi].forEach((a,i)=>{const b=f[fi][(i+1)%f[fi].length],k=Math.min(a,b)+'_'+Math.max(a,b);c2.set(k,(c2.get(k)||0)+1)}));
 const restUse=new Set();f.forEach((l,fi)=>{if(!S.has(fi))l.forEach(a=>restUse.add(a))});const outline=[];sp.forEach(fi=>f[fi].forEach((a,i)=>{const b=f[fi][(i+1)%f[fi].length];if(c2.get(Math.min(a,b)+'_'+Math.max(a,b))===1)outline.push([a,b])}));
 const pts=[...new Set(outline.flat())].filter(a=>walls||restUse.has(a)).sort((a,b)=>a-b),cp=new Map();pts.forEach(a=>cp.set(a,v.push(v[a].slice())-1));
 const selOf=a=>cp.has(a)?cp.get(a):a,restOf=a=>a,nf=f.map((l,fi)=>S.has(fi)?l.map(selOf):l.slice());if(walls)outline.forEach(([a,b])=>nf.push([a,b,selOf(b),selOf(a)]));return{v,f:nf,selOf,restOf,cp,outline}}}

// ---------------------------------------------------------------- Disconnect Components on points
// Measured: m27 cube point 0 (polygons 0,2 get copies 8,9; 1 keeps 0), m39 cube point 5 (polygons 1,5 get 8,9; 3 keeps), cube points 0,7
// (point 0 as before, then polygons 3,5 get 10,11; 4 keeps 7), sphere point 20. Rule: start at the LOWEST-numbered polygon using the point,
// go round it crossing, each time, the edge by which the current polygon leaves the point; every polygon but the last gets its own copy, in
// that order; points in increasing number. (Round 39 started at the polygon of the point's lowest edge: right for point 0 only.)
E39.splitPoint=function(v,f,ids){v=v.map(p=>p.slice());f=f.map(l=>l.slice());[...new Set(ids)].sort((a,b)=>a-b).forEach(p=>{const own=E39.dirOwner(f),all=f.map((l,i)=>l.includes(p)?i:-1).filter(i=>i>=0);if(all.length<2)return;
  const round=[];let fi=all[0];for(let n=0;n<all.length&&fi>=0&&!round.includes(fi);n++){round.push(fi);const l=f[fi],i=l.indexOf(p),w=l[(i+1)%l.length];fi=own.has(w+'>'+p)?own.get(w+'>'+p):-1}
  all.forEach(i=>{if(!round.includes(i))round.push(i)});round.slice(0,-1).forEach(fi=>{const k=v.push(v[p].slice())-1;f[fi]=f[fi].map(a=>a===p?k:a)})});return{v,f}};

// ---------------------------------------------------------------- Apply Thickness
// Measured: m39.thick.grid2 (3x3-point grid, every point and polygon printed) and m39.thick.cube. Each point moves so that every face around
// it moves 0.5 along its normal (cube corner: 0.5 on each axis, 4 -> 4.5; flat grid: 0.5 up); border points of an open mesh stay.
// Numbering: old points (moved, border ones staying), then copies of the border points 0.5 out in DECREASING old number, then copies of the
// other points at their old place in increasing number. Polygons: the old ones (outer side), then a wall [a, b, b', a'] on each border edge
// a->b, then the old polygons reversed on the inner side. Round 39 moved points along the averaged normal (cube corner 4.2887).
E39.thick=function(o,t){const v=o.v.map(p=>p.slice()),f=o.f.map(l=>l.slice()),n=v.length,cnt=new Map();f.forEach(l=>l.forEach((a,i)=>{const b=l[(i+1)%l.length],k=Math.min(a,b)+'_'+Math.max(a,b);cnt.set(k,(cnt.get(k)||0)+1)}));
 const bE=[];f.forEach(l=>l.forEach((a,i)=>{const b=l[(i+1)%l.length];if(cnt.get(Math.min(a,b)+'_'+Math.max(a,b))===1)bE.push([a,b])}));const border=new Set(bE.flat()),used=new Set(f.flat());
 const fn=f.map(l=>fn39(o.v,l)),nb=v.map(()=>[]);f.forEach((l,fi)=>l.forEach(a=>{if(!nb[a].some(q=>Math.abs(dot(q,fn[fi])-1)<1e-9))nb[a].push(fn[fi])}));
 const move=a=>{const N=nb[a];if(!N.length)return[0,0,0];const M=[[1e-9,0,0],[0,1e-9,0],[0,0,1e-9]],r=[0,0,0];N.forEach(q=>{for(let i=0;i<3;i++){r[i]+=q[i]*t;for(let j=0;j<3;j++)M[i][j]+=q[i]*q[j]}});
  const det=m=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]),D=det(M);
  return[0,1,2].map(k=>det(M.map((row,i)=>row.map((x,j)=>j===k?r[i]:x)))/D)};
 const up=a=>va39(o.v[a],move(a)),top=new Map(),bot=new Map();
 [...border].sort((a,b)=>b-a).forEach(a=>top.set(a,v.push(up(a))-1));
 for(let a=0;a<n;a++)if(used.has(a)&&!border.has(a)){top.set(a,a);v[a]=up(a)}
 for(let a=0;a<n;a++)if(used.has(a)&&!border.has(a))bot.set(a,v.push(o.v[a].slice())-1);
 border.forEach(a=>bot.set(a,a));const nf=f.map(l=>l.map(a=>top.get(a)));bE.forEach(([a,b])=>nf.push([bot.get(a),bot.get(b),top.get(b),top.get(a)]));f.forEach(l=>nf.push(l.slice().reverse().map(a=>bot.get(a))));return{v,f:nf}};
{const _P=POLY['apply thickness'];POLY['apply thickness']=function(){const o=sel;if(!o||!isMesh(o)||comp!=='object'&&cs.size)return _P&&_P.apply(this,arguments);snap();const r=E39.thick(o,.5);o.v=r.v;o.f=r.f;dirty(o);changed();say('Applied thickness 0.5 to '+o.name+': '+o.v.length+' points, '+o.f.length+' polygons')}}

// ---------------------------------------------------------------- Extrude / Duplicate Polygons Along Curve: rings on a curved path
// Measured: m39.extrude.arc (cube polygon 2 along the Arc primitive, 16 spans, moved up 4): 16 points, 14 polygons: Subdivisions + 1 = 2
// rings for the WHOLE curve (round 39 made 2 per span, 136 points), at the middle and the end of the curve, each turned by the smallest
// rotation from the polygon's normal to the curve's direction THERE (the middle ring is turned 135 degrees about Z, the end 90) and carried by
// (curve point - curve start). Numbering and walls as in engine39 (also checked by results7b's subdivs=4 sweep on the straight line).
{const _al=E39.alongCurve;E39.alongCurve=function(o,ids,c,S=1,dup=false){const W=G11.world(c),spans=NC11.spans(W),N=S+1,toL=unworld20(o),U=p=>{const l=Math.hypot(...p);return l?p.map(x=>x/l):p};
 const at=u=>toL(NC11.at(W,Math.min(spans,Math.max(0,u)))),tan=u=>{const h=1e-4*spans,a=at(Math.max(0,u-h)),b=at(Math.min(spans,u+h));return U(sub(b,a))};
 const sp=[...new Set(ids)].sort((a,b)=>a-b),capPts=[...new Set(sp.flatMap(fi=>o.f[fi]))],C=[0,1,2].map(k=>capPts.reduce((t,a)=>t+o.v[a][k],0)/capPts.length),
  n0=U(sp.map(fi=>fn39(o.v,o.f[fi])).reduce((s,n)=>va39(s,n),[0,0,0])),P0=at(0),place=(p,j)=>{const u=spans*j/N,R=E39.rotTo(n0,tan(u)),d=sub(at(u),P0);return va39(va39(C,R(sub(p,C))),d)};
 if(dup){const v=o.v.map(p=>p.slice()),f=o.f.map(l=>l.slice());for(let j=1;j<=N;j++){const m=new Map();sp.forEach(fi=>f.push(o.f[fi].map(a=>{if(!m.has(a))m.set(a,v.push(place(o.v[a],j))-1);return m.get(a)})))}return{v,f}}
 const r=E39.split(o.v,o.f,ids,false),v=r.v,f=r.f,outline=r.outline,ringPts=[...new Set(outline.flat())],last=new Map();ringPts.forEach(a=>last.set(a,r.selOf(a)));
 capPts.forEach(a=>{v[r.selOf(a)]=place(o.v[a],N)});const rings=[new Map(ringPts.map(a=>[a,r.restOf(a)]))];for(let j=1;j<N;j++)rings.push(new Map());rings.push(last);
 for(let j=1;j<=N;j++)outline.forEach(([a,b])=>{const R0=rings[j-1],R1=rings[j];[b,a].forEach(x=>{if(!R1.has(x))R1.set(x,v.push(place(o.v[x],j))-1)});f.push([R0.get(a),R0.get(b),R1.get(b),R1.get(a)])});
 return{v,f}}}

// ---------------------------------------------------------------- Cluster Center on edges: where the null goes
// Measured: m39.clsctr.edge (sphere edges 1 and 2, i.e. 2-0 and 0-9): null sphere_Edge_ClsCtr at (-0.6533,-3.8478,0.2706) = the average of
// the edges' MIDDLES (point 0, shared, counts twice), not of the distinct points. Polygon clusters keep the distinct-point average (not measured).
{const _d=driven;driven=function(k,label){if(k!=='center'||comp!=='edge'||!sel||!cs.size)return _d.apply(this,arguments);const o=sel,E=edges(o),ids=[...cs].filter(i=>E[i]);
 const r=_d.apply(this,arguments),N=sel,op=o.stack[o.stack.length-1];if(!N||N===o||!op||op.k!=='center'||!ids.length)return r;
 const W=world(o),e=ev(o),c=[0,1,2].map(j=>ids.reduce((s,i)=>s+(W(e[E[i][0]])[j]+W(e[E[i][1]])[j])/2,0)/ids.length);
 setG20(N,{pos:c});op.p.rest=c.slice();if(op.p.restL)op.p.restL=unworld20(o)(c);dirty(o);changed();return r}}
