// engine34
// Model ledger, round 34 (workspace a27b): rules read off softimage-results7b (m27.* tests); compared by cmp27/compare27.py.
// Each block says what was measured and what is NOT measured. Original code; the rules are worked out from the measured numbers.

const E34={
 // weight of every control point of a curve at parameter u (AfterImage's own curve evaluation, so open / closed / knots follow NC11.at)
 basis(n,deg,closed,knots,u){const w=[];for(let c=0;c<n;c++){const e=[];for(let i=0;i<n;i++)e.push([i===c?1:0]);w.push(NC11.at({p:e,deg,closed,knots},u)[0])}return w},
 // solve A x = b (A square, b rows of 3) by Gauss-Jordan with pivoting
 solve(A,B){const n=A.length;A=A.map(r=>r.slice());B=B.map(r=>r.slice());
  for(let c=0;c<n;c++){let pv=c;for(let r=c+1;r<n;r++)if(Math.abs(A[r][c])>Math.abs(A[pv][c]))pv=r;[A[c],A[pv]]=[A[pv],A[c]];[B[c],B[pv]]=[B[pv],B[c]];const d=A[c][c]||1e-12;
   for(let r=0;r<n;r++){if(r===c)continue;const m=A[r][c]/d;if(!m)continue;for(let k=c;k<n;k++)A[r][k]-=m*A[c][k];B[r]=B[r].map((x,k)=>x-m*B[c][k])}}
  return B.map((r,c)=>r.map(x=>x/A[c][c]))},
 // least-squares cubic fit of N uniform spans to points Q[i] taken at the fit parameters U[i] (0..N);
 // open: the two end control points sit on the first and last point (clamped ends); closed: N control points round a closed curve
 lsq(Q,U,N,closed){const n=closed?N:N+3,W=U.map(u=>E34.basis(n,3,closed,null,u)),free=closed?[...Array(n).keys()]:[...Array(n).keys()].slice(1,-1),fix={};
  if(!closed){fix[0]=Q[0];fix[n-1]=Q[Q.length-1]}
  const m=free.length,A=[...Array(m)].map(()=>new Array(m).fill(0)),B=[...Array(m)].map(()=>[0,0,0]);
  W.forEach((w,s)=>{const r=Q[s].map((x,k)=>x-Object.entries(fix).reduce((a,[c,p])=>a+w[c]*p[k],0));
   free.forEach((ci,a)=>{if(!w[ci])return;free.forEach((cj,b)=>{A[a][b]+=w[ci]*w[cj]});B[a]=B[a].map((x,k)=>x+w[ci]*r[k])})});
  const X=E34.solve(A,B),P=[];for(let c=0;c<n;c++)P.push(fix[c]?fix[c].slice():X[free.indexOf(c)]);return P},
 // points of a curve object in world space at its own parameters (M samples over the whole curve)
 crvSamples(o,M){const cp=cpOf11(o),W=world(o),n=NC11.spans(cp),out=[];for(let s=0;s<(cp.closed?M:M+1);s++){const t=n*s/M;out.push({t,p:W(NC11.at(cp,t))})}return{cp,n,pts:out}},
 // a curve object from control points (drawn points: 4 per span)
 mkCrv(name,cp){const n=NC11.spans(cp),v=[];for(let i=0;i<(cp.closed?n*4:n*4+1);i++)v.push(NC11.at(cp,i/4));const o=add({kind:'crvlist',name:uniq(name),v,f:[v.map((_,i)=>i)],open:!cp.closed});o.cp=cp;o.cpSig=sig11(o.v);changed();return o},
 knotsU(N){return NC11.knotsOpen(N+3,3)}
};

// ---------------------------------------------------------------- Create > Curve > Fit on Curve (operator CrvFit; settings points=10, cont=3)
// Measured (m27.crv.FitOnCurve.arc / .circle, and their <<points=11>> lines): a cubic of `points` uniform spans fitted by least squares to the
// source curve sampled evenly in its own parameter; an open source keeps its two end points; a closed source gives a closed curve of `points`
// control points, the fit parameter being the source parameter scaled by points / source spans. Matches the arc within 0.0001 and the circle
// within 0.0008. Was: two Chaikin passes over the drawn points (128 / 68 points).
E34.fitCurve=function(o,N){N=N||10;const S=E34.crvSamples(o,40*Math.max(N,NC11.spans(cpOf11(o)))),U=S.pts.map(q=>q.t*N/S.n),Q=S.pts.map(q=>q.p);
 const P=E34.lsq(Q,U,N,S.cp.closed);return E34.mkCrv('crvlist',S.cp.closed?{p:P,deg:3,closed:true}:{p:P,deg:3,closed:false,knots:E34.knotsU(N)})};

// ---------------------------------------------------------------- Create > Surf. Mesh > Fit (operator SrfFit; upoints=vpoints=10, degree 3)
// Measured (m27.gen.SurfaceFit on the NURBS grid, and <<upoints=11>> 182 = 14 x 13): a bicubic surface of upoints x vpoints uniform spans,
// fitted by least squares to the source sampled evenly in its parameters, edges kept; rows in the source's order. On the flat grid this puts
// the control points at -4, -3.7333, -3.2, -2.4 ... (the Greville points). Only the flat grid is measured.
E34.surfEval=function(o){const c=o.cp,R=[];for(let j=0;j<c.nv;j++)R.push(c.p.slice(j*c.nu,(j+1)*c.nu));
 const U={deg:c.u.deg,closed:c.u.closed,knots:c.u.knots},V={deg:c.v.deg,closed:c.v.closed,knots:c.v.knots},nu=NC11.spans({p:R[0],...U}),nv=NC11.spans({p:R.map(r=>r[0]),...V});
 return{nu,nv,U,V,at(s,t){const col=R.map(r=>NC11.at({p:r,...U},s));return NC11.at({p:col,...V},t)}}};
E34.fitSurf=function(o,Nu,Nv){Nu=Nu||10;Nv=Nv||10;const S=E34.surfEval(o),W=world(o),Mu=6*Math.max(Nu,S.nu),Mv=6*Math.max(Nv,S.nv),cu=S.U.closed,cv=S.V.closed;
 const su=[...Array(cu?Mu:Mu+1).keys()].map(i=>i/Mu),sv=[...Array(cv?Mv:Mv+1).keys()].map(i=>i/Mv);
 const rows=sv.map(b=>E34.lsq(su.map(a=>W(S.at(a*S.nu,b*S.nv))),su.map(a=>a*Nu),Nu,cu));       // fit along u for every sampled v
 const nU=rows[0].length,cols=[];for(let k=0;k<nU;k++)cols.push(E34.lsq(rows.map(r=>r[k]),sv.map(b=>b*Nv),Nv,cv));   // then along v
 const R=[];for(let j=0;j<cols[0].length;j++)R.push(cols.map(c=>c[j]));
 lastGrid=null;const n=add({kind:'surfmsh',name:uniq('surfmsh'),v:[],f:[]});G11.surf(n,R,{deg:3,closed:cu,knots:cu?null:E34.knotsU(Nu)},{deg:3,closed:cv,knots:cv?null:E34.knotsU(Nv)});changed();return n};

// ---------------------------------------------------------------- Create > Poly. Mesh / Surf. Mesh > Four-Sided (operator FourSided)
// Measured (m27.gen.FourSided.Mesh / .Nurbs: four straight lines round a 4 x 4 square, defaults subdivtype=0, subdivuperspan=subdivvperspan=1):
// the surface is the Coons patch of the four curves; the NURBS result is the Coons net of their control points (4 corners here), the mesh has
// one point per span end of each curve (2 x 2 here, 1 quad). Point order: the outer index runs along the first selected curve, the inner one
// along the curve that meets its start. The mesh lists its border points first (first column whole, then the two ends of each middle column,
// then the last column whole) and the inner points after, column by column; polygons column by column (corners as the measured F=4,0,1,3,2).
// (The <<subdivtype=1>> lines, 11 x 11 points, show the same orders.) Curved borders and unequal opposite curves are NOT measured.
E34.borderOrder=function(R,C){const id=[...Array(R)].map(()=>new Array(C)),seq=[];let k=0;const put=(r,c)=>{id[r][c]=k++;seq.push([r,c])};
 for(let c=0;c<C;c++)put(0,c);for(let r=1;r<R-1;r++){put(r,0);if(C>1)put(r,C-1)}if(R>1)for(let c=0;c<C;c++)put(R-1,c);
 for(let r=1;r<R-1;r++)for(let c=1;c<C-1;c++)put(r,c);return{id,seq}};
E34.gridMesh=function(name,G){const R=G.length,C=G[0].length,o=E34.borderOrder(R,C),v=o.seq.map(([r,c])=>G[r][c].slice()),f=[];
 for(let r=0;r<R-1;r++)for(let c=0;c<C-1;c++)f.push([o.id[r][c],o.id[r][c+1],o.id[r+1][c+1],o.id[r+1][c]]);return add({kind:'polymsh',name:uniq(name),v,f})};
E34.fourSided=function(kind){const cs=sels.filter(o=>o.kind==='crvlist');if(cs.length!==4)return 0;
 const C=cs.map(o=>{const cp=cpOf11(o),W=world(o);return{o,cp:{...cp,p:cp.p.map(W)},W}}),d=(a,b)=>Math.hypot(...sub(a,b));
 const ends=c=>[NC11.at(c.cp,0),NC11.at(c.cp,NC11.spans(c.cp))],rev=c=>{if(c.cp.closed)return null;const k=c.cp.knots,n=NC11.spans(c.cp);return{...c,cp:{...c.cp,p:c.cp.p.slice().reverse(),knots:k?k.slice().reverse().map(x=>n-x):k}}};
 const a=C[0],rest=C.slice(1),A=ends(a),take=pt=>{let bi=-1,bd=1e9,rv=false;rest.forEach((r,i)=>{const e=ends(r);[[e[0],false],[e[1],true]].forEach(([q,x])=>{const dd=d(q,pt);if(dd<bd){bd=dd;bi=i;rv=x}})});const r=rest.splice(bi,1)[0];return rv?rev(r):r};
 const l=take(A[0]),r=take(A[1]);let t=rest[0];if(!l||!r||!t)return 0;if(d(ends(t)[0],ends(l)[1])>d(ends(t)[1],ends(l)[1]))t=rev(t);if(!t)return 0;
 const su=NC11.spans(a.cp),sv=NC11.spans(l.cp);
 if(kind==='polymsh'){if(NC11.spans(t.cp)!==su||NC11.spans(r.cp)!==sv)return 0;
  const B=u=>NC11.at(a.cp,u*su),T=u=>NC11.at(t.cp,u*su),L=v=>NC11.at(l.cp,v*sv),Rr=v=>NC11.at(r.cp,v*sv),c00=B(0),c10=B(1),c01=T(0),c11=T(1),G=[];
  for(let i=0;i<=su;i++){const u=i/su,row=[];for(let j=0;j<=sv;j++){const v=j/sv;row.push([0,1,2].map(k=>(1-v)*B(u)[k]+v*T(u)[k]+(1-u)*L(v)[k]+u*Rr(v)[k]-((1-u)*(1-v)*c00[k]+u*(1-v)*c10[k]+(1-u)*v*c01[k]+u*v*c11[k])))}G.push(row)}
  return E34.gridMesh('polymsh',G)}
 const pa=a.cp.p,pt=t.cp.p,pl=l.cp.p,pr=r.cp.p;if(pa.length!==pt.length||pl.length!==pr.length||a.cp.deg!==t.cp.deg||l.cp.deg!==r.cp.deg)return 0;
 const nu=pa.length,nv=pl.length,G=[];
 for(let i=0;i<nu;i++){const u=nu>1?i/(nu-1):0,row=[];for(let j=0;j<nv;j++){const v=nv>1?j/(nv-1):0;
  row.push([0,1,2].map(k=>(1-v)*pa[i][k]+v*pt[i][k]+(1-u)*pl[j][k]+u*pr[j][k]-((1-u)*(1-v)*pa[0][k]+u*(1-v)*pa[nu-1][k]+(1-u)*v*pt[0][k]+u*v*pt[nu-1][k])))}G.push(row)}
 // rows of the NURBS = the outer index (along the first curve), each row running along the curve that meets its start
 lastGrid=null;const n=add({kind:'surfmsh',name:uniq('surfmsh'),v:[],f:[]});G11.surf(n,G,{deg:l.cp.deg,closed:false,knots:l.cp.knots||null},{deg:a.cp.deg,closed:false,knots:a.cp.knots||null});changed();return n};

// ---------------------------------------------------------------- Create > Curve > Intersect Surfaces (operator SrfIntersect)
// Measured (m27.crv.IntersectSurfaces: the NURBS grid and a copy turned 90 degrees about X): ONE cubic curve of a single span, 4 control points
// evenly along the straight cut from (-4,0,0) to (4,0,0) (the direction of the first surface's rows). AfterImage finds the cut on the drawn
// faces; when all its pieces lie on one straight line the result is now that one-span cubic. A curved cut (m27.crv.IntersectSurfaces.sphere:
// 23 control points from a fit within the operator's tolerances) is NOT reproduced: AfterImage still gives the separate pieces.
E34.straightCut=function(o,first){const v=o.v;if(v.length<2)return null;let a=0,b=0,dm=-1;v.forEach((p,i)=>v.forEach((q,j)=>{const dd=Math.hypot(...sub(p,q));if(dd>dm){dm=dd;a=i;b=j}}));
 if(dm<1e-9)return null;const P=v[a],D=sub(v[b],P).map(x=>x/dm);if(v.some(p=>{const w=sub(p,P),t=dot(w,D);return Math.hypot(...w.map((x,k)=>x-t*D[k]))>1e-6}))return null;
 let ref=[1,0,0];if(first&&first.cp&&first.cp.p&&first.cp.nu>1){const W=world(first);ref=sub(W(first.cp.p[1]),W(first.cp.p[0]))}
 const s=dot(D,ref)<0?-1:1,p0=s>0?v[a]:v[b],p1=s>0?v[b]:v[a];return [0,1,2,3].map(k=>p0.map((x,q)=>x+(p1[q]-x)*k/3))};

// ---------------------------------------------------------------- Create > Poly. Mesh > Nurbs To Mesh (operator NurbsToMesh, stepu=stepv=1)
// Measured (m27.gen.NurbsToMesh.grid and its step sweeps): one mesh point at every knot of the surface (9 x 9 on the 8 x 8-span grid), border
// points first as Four-Sided above (first row whole, two ends of each middle row, last row whole, then the inner rows), quads row by row.
// Built for surfaces open both ways. Closed surfaces (m27.gen.NurbsToMesh.sphere: 58 points, poles merged) are NOT reproduced.
E34.nurbsToMesh=function(o){const c=o.cp;if(!c||c.u.closed||c.v.closed||o.cpSig!==sig11(o.v))return null;const R=[];for(let j=0;j<c.nv;j++)R.push(c.p.slice(j*c.nu,(j+1)*c.nu));
 const W=world(o),G=G11.sample(R,{deg:c.u.deg,closed:false,knots:c.u.knots},{deg:c.v.deg,closed:false,knots:c.v.knots},1).map(r=>r.map(W));return E34.gridMesh('polymsh',G)};

// ---------------------------------------------------------------- Create > Poly. Mesh > Subdivision (operator MeshSubdivide, one level)
// Measured (m27.gen.MeshSubdivide.cube / .grid): Catmull-Clark, points numbered: the original points first (moved), then one point per edge in
// the mesh's edge order, then one per polygon; each polygon a, b, c, ... gives the quads [face, edge ab, b, edge bc] starting at its first
// corner. Border: edge points at the middle, border points (n1 + 6p + n2) / 8, a corner (a point of only two edges) stays where it is.
// Used when the mesh has no hard / crease flags (those keep the earlier subdivision).
E34.cc=function(v,f){const E=edges({v,f}),key=(a,b)=>a<b?a+'_'+b:b+'_'+a,ei=new Map();E.forEach((e,i)=>ei.set(key(e[0],e[1]),i));
 const ef=E.map(()=>[]),vf=v.map(()=>[]),ve=v.map(()=>[]);f.forEach((l,fi)=>l.forEach((a,i)=>{const b=l[(i+1)%l.length];ef[ei.get(key(a,b))].push(fi);vf[a].push(fi)}));E.forEach((e,i)=>{ve[e[0]].push(i);ve[e[1]].push(i)});
 const avg=ps=>[0,1,2].map(k=>ps.reduce((s,p)=>s+p[k],0)/ps.length),fp=f.map(l=>avg(l.map(i=>v[i])));
 const ep=E.map((e,i)=>ef[i].length===2?avg([v[e[0]],v[e[1]],fp[ef[i][0]],fp[ef[i][1]]]):avg([v[e[0]],v[e[1]]]));
 const vp=v.map((p,i)=>{const es=ve[i],bd=es.filter(x=>ef[x].length===1);if(!es.length)return p.slice();
  if(bd.length){if(es.length<=2)return p.slice();const q=bd.slice(0,2).map(x=>v[E[x][0]===i?E[x][1]:E[x][0]]);return[0,1,2].map(k=>(q[0][k]+6*p[k]+q[1][k])/8)}
  const n=vf[i].length,F=avg(vf[i].map(x=>fp[x])),R=avg(es.map(x=>avg([v[E[x][0]],v[E[x][1]]])));return[0,1,2].map(k=>(F[k]+2*R[k]+(n-3)*p[k])/n)});
 const nv=v.length,ne=E.length,out=vp.concat(ep,fp),nf=[];
 f.forEach((l,fi)=>l.forEach((a,i)=>{const b=l[(i+1)%l.length],c=l[(i+2)%l.length];nf.push([nv+ne+fi,nv+ei.get(key(a,b)),b,nv+ei.get(key(b,c))])}));return[out,nf]};

// ---------------------------------------------------------------- Modify > Poly. Mesh > Triangulate (operator TriangulatePolygons)
// Measured (m27.poly.Triangulate.Cube.obj / Cube.poly0 / Grid.poly01): only the selected polygons (all when none is selected); a quad a,b,c,d
// becomes [a,c,d] in its own place and [b,c,a] added after the last polygon (in the order of the quads). Triangles stay. Polygons of more than
// four corners: a fan in place (NOT measured).
E34.triangulate=function(o,ids){const S=ids&&ids.size?ids:null,f=o.f.map(l=>l.slice()),extra=[];f.forEach((l,i)=>{if(S&&!S.has(i))return;
 if(l.length===4){f[i]=[l[0],l[2],l[3]];extra.push([l[1],l[2],l[0]])}else if(l.length>4){f[i]=[l[0],l[1],l[2]];for(let k=2;k<l.length-1;k++)extra.push([l[0],l[k],l[k+1]])}});o.f=f.concat(extra)};

// ---------------------------------------------------------------- Modify > Curve > Raise Degree (operator RaiseNurbsCrvDegree, Degree=3)
// Measured (m27.crvmod.RaiseDegree: a degree-1 curve of 5 points): exact degree raising, every segment becomes a cubic of its own (control
// points at 1/3 and 2/3 of it, each inner knot three times): 13 control points. Built for degree-1 curves; other degrees keep the earlier code.
E34.raiseLinear=function(o){const cp=cpOf11(o);if(cp.deg!==1||cp.closed)return 0;const P=cp.p,n=P.length,segs=n-1,Q=[];
 for(let s=0;s<segs;s++){const a=P[s],b=P[s+1];Q.push(a.slice(),a.map((x,k)=>x+(b[k]-x)/3),a.map((x,k)=>x+2*(b[k]-x)/3))}Q.push(P[n-1].slice());
 const knots=[0,0,0];for(let s=1;s<segs;s++)knots.push(s,s,s);knots.push(segs,segs,segs);
 const W=o,v=[];const c={p:Q,deg:3,closed:false,knots};for(let i=0;i<=segs*4;i++)v.push(NC11.at(c,i/4));snap();W.v=v;W.f=[v.map((_,i)=>i)];W.open=true;W.cp=c;W.cpSig=sig11(W.v);dirty(W);changed();return 1};

// ---------------------------------------------------------------- Modify > Surf. Mesh > Invert Normals / Swap UV (operators SrfInverse, SrfSwap)
// Measured (m27.srfmod.InvertNormals / SwapUV on the NURBS grid): both keep the 121 control points and exchange the two directions; Invert
// Normals lists them column by column (-4,0,4; -4,0,3.6667; ...), Swap UV column by column with each column reversed (-4,0,-4; -4,0,-3.6667; ...),
// so the normal turns over with Invert and keeps its side with Swap. Was: drawn points (289) and only the order of rows changed.
E34.swapSurf=function(o,invert){const c=o.cp;if(!c||o.cpSig!==sig11(o.v))return 0;const R=[];for(let j=0;j<c.nv;j++)R.push(c.p.slice(j*c.nu,(j+1)*c.nu));
 let T=[];for(let i=0;i<c.nu;i++)T.push(R.map(r=>r[i].slice()));if(!invert)T=T.map(r=>r.slice().reverse());
 const vv=invert?c.v:{...c.v,knots:c.v.knots?c.v.knots.slice().reverse().map(x=>c.v.knots[c.v.knots.length-1]-x):c.v.knots};snap();lastGrid=null;
 G11.surf(o,T,{deg:vv.deg,closed:vv.closed,knots:vv.knots},{deg:c.u.deg,closed:c.u.closed,knots:c.u.knots});changed();return 1};

// ---------------------------------------------------------------- Create > Skeleton > Duplicate Symmetry on objects (not chains)
// Measured (m27.skel.DuplicateSymmetry.cube: cube at (3,1,2) turned (10,20,30)): the copy cube1 at (3,1,-2) turned (-10,-20,30), i.e. mirrored
// across the XY plane (the default plane), selected. Was: mirrored across YZ. On a chain root (m27.skel.DuplicateSymmetry.chain) Softimage made
// no copy in the scripted test (it selected the chain); AfterImage keeps its chain mirror there (not matched).
E34.mirrorXY=function(src){const made=[];src.forEach(o=>{const q=JSON.parse(JSON.stringify(o));
  // a mirror is S R S with S = mirror in z: the local points mirrored in z (polygons turned round), the z position and the x / y turns change sign
  q.v=o.v.map(p=>[p[0],p[1],-p[2]]);q.f=o.f.map(l=>l.slice().reverse());q.pos=[o.pos[0],o.pos[1],-o.pos[2]];q.rot=[-o.rot[0],-o.rot[1],o.rot[2]];delete q.parent;q.name=o.name.replace(/\d+$/,'');made.push(add(q))});
 setSel(made);changed();return made};

// ---------------------------------------------------------------- Modify > Component > Set Edge/Vertex Crease Value: start value
// Measured (m27.comp.SetEdgeCreaseValue.edge / .pnt): the operator's CreaseValue starts at 0 and the edges then report no crease
// (AfterImage's menu entry already leaves no crease without a value; nothing changed here).

// ---------------------------------------------------------------- Create > Curve > Draw Cubic by CVs / by Knot Points (tool; SICreateCurve 3,0 / 3,1)
// Measured (m27.crv.DrawCubicByCVs / DrawCubicByKnotPoints, five points (-4,0,0) (-2,3,0) (0,0,0) (2,-3,0) (4,0,0)): by CVs the clicked points ARE the
// control points of a cubic (knots 0,0,0,1,2,2,2); by knot points the cubic passes through them, one span between neighbours (knots 0,0,0,1,2,3,4,4,4,
// 7 control points), leaving each end along the parabola through the first (last) three points: end slope (-3 p0 + 4 p1 - p2) / 2. Was: two Chaikin passes over the clicks.
E34.drawEnd=function(t){const p=t.pts.map(q=>q.slice());if(p.length<2)return null;
 if(/cvs/i.test(t.label||'')){const cp=p.length<4?{p,deg:p.length-1,closed:false}:{p,deg:3,closed:false};return E34.mkCrv('crvlist',cp)}
 if(/knot points/i.test(t.label||'')&&!/bezier/i.test(t.label||'')){const N=p.length-1,h0=N<2?sub(p[1],p[0]).map(x=>x/3):p[0].map((x,k)=>(-3*x+4*p[1][k]-p[2][k])/6),h1=N<2?sub(p[N],p[N-1]).map(x=>x/3):p[N].map((x,k)=>(3*x-4*p[N-1][k]+p[N-2][k])/6);return E34.mkCrv('crvlist',NC11.fit(p,h0,h1))}
 return null};
{const _endDraw34=endDraw;endDraw=function(){const t=tmp;if(t&&t.mode==='cubic'&&!t.target&&t.pts.length>=2){tmp=null;tool='select';setTool('select');const o=E34.drawEnd(t);if(o){say('Drew '+o.name+' with '+o.cp.p.length+' control points');return}tmp=t}
 return _endDraw34.apply(this,arguments)}}

// ---------------------------------------------------------------- menu hooks
(()=>{const _cmd34=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').replace(/[. ]+$/,'').trim(),f=_cmd34(P,label);
 const crv=()=>sels.filter(o=>o.kind==='crvlist');
 if(/Create > Curve$/.test(P)&&n==='fit on curve')return()=>{lastCmd=[P,label];const c=crv()[0];if(!c)return say('Fit on Curve: select a curve first');const o=E34.fitCurve(c,10);say('Fit on Curve: '+o.name+' has '+o.cp.p.length+' control points (10 spans fitted to '+c.name+')')};
 if(/Create > Surf\. Mesh$/.test(P)&&n==='fit')return()=>{lastCmd=[P,label];const s=sels.find(o=>o.kind==='surfmsh'&&o.cp);if(!s)return f&&f();const o=E34.fitSurf(s,10,10);say('Fit: '+o.name+' has '+o.cp.nu+' x '+o.cp.nv+' control points (10 x 10 spans fitted to '+s.name+')')};
 if(/Create > (Poly|Surf)\. Mesh$/.test(P)&&n==='four-sided')return()=>{lastCmd=[P,label];const o=E34.fourSided(/Poly/.test(P)?'polymsh':'surfmsh');if(o)return say('Four-Sided: '+o.name+' from the four curves ('+(o.cp?o.cp.nu+' x '+o.cp.nv+' control points':o.v.length+' points')+')');return f&&f()};
 if(/Create > Curve$/.test(P)&&n==='intersect surfaces'&&f)return()=>{const first=sels.filter(isMesh)[0],before=new Set(objs);f();const o=sel;if(!o||before.has(o)||o.kind!=='crvlist')return;
  const p=E34.straightCut(o,first);if(!p)return;const at=objs.indexOf(o);objs.splice(at,1);const c=E34.mkCrv('crvlist',{p,deg:3,closed:false});objs.splice(objs.indexOf(c),1);objs.splice(at,0,c);setSel([c]);changed();say('Intersect Surfaces: a straight cut, one cubic span ('+c.name+')')};
 if(/Create > Poly\. Mesh$/.test(P)&&n==='nurbs to mesh')return()=>{lastCmd=[P,label];const s=sel;if(s&&s.kind==='surfmsh'){const o=E34.nurbsToMesh(s);if(o){changed();return say('Nurbs To Mesh: '+o.name+' has a point at every knot of '+s.name+' ('+o.v.length+' points)')}}return f&&f()};
 if(/Create > Poly\. Mesh$/.test(P)&&n==='subdivision')return()=>{lastCmd=[P,label];const s=sel;if(!s||s.kind!=='polymsh'||(typeof E32!=='undefined'&&E32.has(s)))return f&&f();
  const W=world(s),r=E34.cc(ev(s).map(W),s.f.map(l=>l.slice())),o=add({kind:'polymsh',name:uniq('polymsh'),v:r[0],f:r[1]});changed();say('Subdivision: '+o.name+' ('+o.v.length+' points, '+o.f.length+' polygons; one Catmull-Clark level of '+s.name+')')};
 if(/Modify > Poly\. Mesh$/.test(P)&&n==='triangulate')return()=>{lastCmd=[P,label];const o=sel;if(!o||o.kind!=='polymsh')return f&&f();snap();E34.triangulate(o,comp==='polygon'?cs:null);cs.clear();dirty(o);changed();say('Triangulated '+o.name+': '+o.f.length+' polygons')};
 if(/Modify > Curve$/.test(P)&&n==='raise degree')return()=>{const c=crv()[0];if(c&&cpOf11(c).deg===1&&!cpOf11(c).closed&&E34.raiseLinear(c)){lastCmd=[P,label];return say('Raised '+c.name+' to degree 3: '+c.cp.p.length+' control points')}return f&&f()};
 if(/Modify > Surf\. Mesh$/.test(P)&&(n==='invert normals'||n==='swap uv'))return()=>{const s=sel;if(s&&s.kind==='surfmsh'&&E34.swapSurf(s,n==='invert normals')){lastCmd=[P,label];return say(label+' on '+s.name+': '+s.cp.nu+' x '+s.cp.nv+' control points')}return f&&f()};
 if(/Create > Skeleton$/.test(P)&&n==='duplicate symmetry')return()=>{const src=sels.slice();if(src.length&&src.every(o=>!o.chain&&o.kind!=='null')){lastCmd=[P,label];snap();const m=E34.mirrorXY(src);return say('Duplicate Symmetry: '+m.map(o=>o.name).join(', ')+' mirrored across the XY plane')}return f&&f()};
 return f}})();

// ---------------------------------------------------------------- Create > Skeleton > Set Minimum / Maximum Rotation Limit
// Measured (m27.skel.SetMinRotLimit / SetMaxRotLimit: bone turned 0,0,20 in its own space, then SetBoneMinRotLimit / SetBoneMaxRotLimit):
// the Kinematic Joint gets rotlim_active=True and its minimum (maximum) angles = the bone's current local rotation (0,0,20); the other side
// keeps its start value (-180 / 180). Was: the menu entries only spoke about the IK tool.
E34.rotLimit=function(bones,side){bones.forEach(b=>{const j=b.chain.joint=Object.assign({},JOINTP19,b.chain.joint||{});j.rotlim_active=true;['x','y','z'].forEach((a,k)=>{j['rot'+side+a]=+(+b.rot[k]).toFixed(6)})});changed()};

// ---------------------------------------------------------------- Create > Skeleton > Set Neutral Pose / Remove Neutral Pose
// Measured (m27.skel.SetRemoveNeutralPose: cube at (1,2,3) turned (10,20,30), SetNeutralPose): the object stays where it is (global values
// unchanged) and its local values read zero: the current local transform becomes a neutral pose between the object and its parent.
// Was: the transform was baked into the points (global values zero). Remove Neutral Pose puts the neutral pose back into the local values
// (Softimage refused the scripted RemoveNeutralPose call in the test, so that half is NOT measured).
E34.compose=function(N,L){const RN=R20(N.rot),M=mm20(RN,R20(L.rot));return{pos:mv20(RN,L.pos.map((x,k)=>x*N.scl[k])).map((x,k)=>x+N.pos[k]),rot:eul20(M,L.rot),scl:L.scl.map((x,k)=>x*N.scl[k])}};
{const _gx34=gx20;gx20=function(o,d){if(!o||!o.np34)return _gx34.apply(this,arguments);const T=E34.compose(o.np34,o);return _gx34({...o,pos:T.pos,rot:T.rot,scl:T.scl,np34:null},d)}}
E34.setNeutral=function(list){list.forEach(o=>{o.np34=o.np34?E34.compose(o.np34,o):{pos:o.pos.slice(),rot:o.rot.slice(),scl:o.scl.slice()};o.pos=[0,0,0];o.rot=[0,0,0];o.scl=[1,1,1];dirty(o)});changed()};
E34.removeNeutral=function(list){let n=0;list.forEach(o=>{if(!o.np34)return;const T=E34.compose(o.np34,o);o.pos=T.pos;o.rot=T.rot;o.scl=T.scl;delete o.np34;dirty(o);n++});changed();return n};

// ---------------------------------------------------------------- point numbering after a delete
// Measured (m27.poly.DeleteComponent.Grid.edge, m27.poly.DissolveClean.Grid.pnt40, m27.poly.WeldPointTool, m27.poly.DissolveClean.Cube.pnt0):
// when points go, Softimage fills each hole with the LAST point, holes taken from the lowest index up (grid point 36 removed: the old point 80
// takes number 36; cube points 0,1,2,4 removed: 7,6,5,3 remain in that order). AfterImage closed the gaps keeping the order. Applied to
// Delete Components and Dissolve and Clean Adjacent Vertices when the result keeps the surviving points in their old order.
E34.swapRenumber=function(o,oldV){const n=oldV.length,m=o.v.length;if(m>=n)return false;const key=p=>p.map(x=>x.toFixed(6)).join(',');
 // survivors in old order: map new index -> old index (by position, in order)
 const map=[];let j=0;for(let i=0;i<n&&j<m;i++)if(key(oldV[i])===key(o.v[j])){map.push(i);j++}if(map.length!==m)return false;
 const keep=new Set(map),gone=[...Array(n).keys()].filter(i=>!keep.has(i)),L=[...Array(n).keys()];
 gone.forEach(r=>{const at=L.indexOf(r),last=L.pop();if(at>=0&&at<L.length)L[at]=last});
 const oldToNew=new Map(map.map((oi,ni)=>[oi,ni])),perm=L.map(oi=>oldToNew.get(oi));if(perm.some(x=>x===undefined))return false;
 const inv=new Map(perm.map((ni,k)=>[ni,k]));o.v=perm.map(ni=>o.v[ni]);o.f=o.f.map(l=>l.map(i=>inv.get(i)));dirty(o);return true};

(()=>{const _cmd34b=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').replace(/[. ]+$/,'').trim(),f=_cmd34b(P,label);
 if(/Create > Skeleton$/.test(P)&&(n==='set minimum rotation limit'||n==='set maximum rotation limit'))return()=>{const b=sels.filter(o=>o.chain&&o.chain.role==='bone');if(!b.length)return f&&f();lastCmd=[P,label];snap();
  E34.rotLimit(b,n.includes('minimum')?'min':'max');say((n.includes('minimum')?'Minimum':'Maximum')+' rotation limit of '+b.map(o=>o.name).join(', ')+' set to its current rotation (limits on)')};
 if(/Create > Skeleton$/.test(P)&&n==='set neutral pose')return()=>{if(!sels.length)return say('Select the objects first');lastCmd=[P,label];snap();E34.setNeutral(sels.slice());say('Neutral pose set on '+sels.map(o=>o.name).join(', ')+': it stays where it is and its local values read zero')};
 if(/Create > Skeleton$/.test(P)&&n==='remove neutral pose')return()=>{lastCmd=[P,label];snap();const k=E34.removeNeutral(sels.slice());say(k?'Neutral pose removed from '+k+' object(s): the local values hold the whole transform again':'The selection has no neutral pose')};
 if(/Modify > Poly\. Mesh$/.test(P)&&(n==='delete components'||n==='dissolve and clean adjacent vertices')&&f)return()=>{const o=sel,old=o&&o.v?o.v.map(p=>p.slice()):null;f();if(o&&old&&o.v.length<old.length&&E34.swapRenumber(o,old))changed()};
 return f}})();

// ---------------------------------------------------------------- Create > Curve > Extract Segment (operator CrvExtractSeg)
// Measured (m27.crv.ExtractSegment: arc, knots 3 and 8 picked): the piece of the curve between the two parameters, exactly: knots inserted
// until each end has the curve's degree, then the control points between them (8 control points, knots 3,3,3,4,5,6,7,8,8,8). AfterImage picks
// the ends as two points of the curve; on a curve whose drawn points sit on its knots (the primitives), point k is parameter k.
// Was: the drawn points between the two (6 points). Curves whose drawn points are not on knots keep the earlier copy of drawn points.
E34.fullKnots=cp=>{const K=cp.knots||NC11.knotsOpen(cp.p.length,cp.deg);return[K[0]].concat(K,[K[K.length-1]])};
E34.insertKnot=function(U,P,p,t){let k=p;while(k<P.length-1&&U[k+1]<=t)k++;const Q=[];for(let i=0;i<=P.length;i++){
  if(i<=k-p)Q.push(P[i].slice());else if(i>k)Q.push(P[i-1].slice());else{const d=U[i+p]-U[i],a=d?(t-U[i])/d:0;Q.push(P[i].map((x,q)=>(1-a)*P[i-1][q]+a*x))}}
 const V=U.slice(0,k+1).concat([t],U.slice(k+1));return[V,Q]};
E34.segment=function(cp,a,b){const p=cp.deg;let U=E34.fullKnots(cp),P=cp.p.map(q=>q.slice());const mult=t=>U.filter(x=>Math.abs(x-t)<1e-9).length;
 for(const t of [a,b]){while(mult(t)<p){[U,P]=E34.insertKnot(U,P,p,t)}}
 const s=U.findIndex(x=>Math.abs(x-a)<1e-9),e=U.findIndex(x=>Math.abs(x-b)<1e-9);const C=P.slice(s-1,e);const K=U.slice(s,e+p).map(x=>+x.toFixed(9));return{p:C,deg:p,closed:false,knots:K}};

// ---------------------------------------------------------------- Modify > Poly. Mesh > Weld Point Tool on two selected points
// Measured (m27.poly.WeldPointTool: ApplyTopoOp WeldPoints on cube points 0 and 1): the two become one point at their middle, numbered as the
// higher of the two; the lower one's number goes to the last point (see the delete numbering above); polygons drop the repeated corner and
// all stay (a quad becomes a triangle). Only this two-point case is measured; more points keep the earlier collapse.
E34.weldTwo=function(o,a,b){const hi=Math.max(a,b),lo=Math.min(a,b),old=o.v.map(p=>p.slice());o.v[hi]=old[a].map((x,k)=>(x+old[b][k])/2);
 o.f=o.f.map(l=>{const m=l.map(i=>i===lo?hi:i),out=[];m.forEach((i,j)=>{if(i!==m[(j+m.length-1)%m.length])out.push(i)});return out}).filter(l=>l.length>=3);
 const n=o.v.length,last=n-1;if(lo!==last){o.v[lo]=o.v[last];o.f=o.f.map(l=>l.map(i=>i===last?lo:i))}o.v.pop();dirty(o)};

// ---------------------------------------------------------------- Get > Primitive > Implicit > Bone: its length
// Measured (m27.prim.Implicit.Bone): the bone's length setting is 1. AfterImage drew it 3 long; the drawn bone is now scaled to length 1.
(()=>{const _cmd34c=cmd;cmd=function(P,label){const n=String(label).toLowerCase().trim(),f=_cmd34c(P,label);
 if(/Primitive > Implicit$/.test(P)&&n==='bone'&&f)return()=>{const before=new Set(objs);f();const o=sel;if(!o||before.has(o)||!o.v||!o.v.length)return;const xs=o.v.map(p=>p[0]),L=Math.max(...xs)-Math.min(...xs);if(L>1e-9&&Math.abs(L-1)>1e-9){o.v=o.v.map(p=>p.map(x=>x/L));o.rest&&(o.rest=o.v.map(p=>p.slice()));dirty(o);changed()}};
 if(/Create > Curve$/.test(P)&&n==='extract segment'&&f)return()=>{const c=sel,ids=[...cs].sort((x,y)=>x-y);
  if(c&&c.kind==='crvlist'&&comp==='point'&&ids.length===2&&c.cp&&c.cpSig===sig11(c.v)&&!c.cp.closed&&c.cp.deg>1&&c.v.length===NC11.spans(c.cp)+1&&!c.pos.some(x=>x)&&!c.rot.some(x=>x)&&!c.scl.some(x=>x!==1)){
   lastCmd=[P,label];const cp=E34.segment(c.cp,ids[0],ids[1]);cs.clear();const o=E34.mkCrv('crvlist',cp);return say('Extracted '+c.name+' from parameter '+ids[0]+' to '+ids[1]+': '+o.name+' ('+cp.p.length+' control points)')}return f()};
 if(/Modify > Poly\. Mesh$/.test(P)&&n==='weld point tool'&&f)return()=>{const o=sel,ids=[...cs];if(o&&o.kind==='polymsh'&&comp==='point'&&ids.length===2){lastCmd=[P,label];snap();E34.weldTwo(o,ids[0],ids[1]);cs.clear();changed();return say('Welded points '+ids.join(' and ')+' of '+o.name+' at their middle: '+o.v.length+' points, '+o.f.length+' polygons')}return f()};
 return f}})();

// ---------------------------------------------------------------- Create > Poly. Mesh > Curves To Mesh: open curves
// Measured (m27.gen.CurvesToMesh.arc: one open arc): an EMPTY mesh (0 points, 0 polygons); with a circle and an arc (results4) only the circle
// was used. So open curves are left out, and with no closed curve the new mesh is empty. (Two closed circles, m27.gen.CurvesToMesh.hole, also
// gave an empty mesh in Softimage; that case is not explained and AfterImage still makes the outer polygon.)
{const _ctm34=curvesToMesh27;curvesToMesh27=function(){const c=sels.filter(o=>o.kind==='crvlist');if(c.length&&c.every(o=>!cpOf11(o).closed)){const o=add({kind:'polymsh',name:'polymsh',v:[],f:[]});say('Curves To Mesh: '+c.map(q=>q.name).join(', ')+' '+(c.length>1?'are':'is')+' open; the new mesh '+o.name+' is empty (as the original)');return o}
 if(c.some(o=>!cpOf11(o).closed))setSel(c.filter(o=>cpOf11(o).closed));return _ctm34.apply(this,arguments)}}

// ---------------------------------------------------------------- Create > Surf. Mesh > Assemble (two NURBS surfaces)
// Measured (m27.gen.Assemble: the NURBS grid and a copy moved 10 along X): one surface holding the first surface's control rows and then the
// second's (11 + 11 rows of 11, 242 control points), i.e. joined across the rows (last row of the first to the first row of the second), even
// though the two grids lie side by side the other way (only this case is measured; surfaces with rows of unequal length keep the old merge);
// the new object sits at the middle of their control points' box (5,0,0 here; the middle of the two objects' centres would give the same
// number) and holds the points relative to it. The knots across the join (the shape between the two borders) are NOT measured: AfterImage uses
// even knots there. Was: a mesh merge of the drawn points (578).
E34.rowsOf=o=>{const c=o.cp,W=world(o),R=[];for(let j=0;j<c.nv;j++)R.push(c.p.slice(j*c.nu,(j+1)*c.nu).map(W));return R};
E34.assemble=function(a,b){if(!a.cp||!b.cp||a.cpSig!==sig11(a.v)||b.cpSig!==sig11(b.v)||a.cp.u.closed||b.cp.u.closed||a.cp.v.closed||b.cp.v.closed)return null;
 const A=E34.rowsOf(a),B=E34.rowsOf(b),d=(p,q)=>Math.hypot(...sub(p,q)),colGap=(X,Y)=>X.reduce((s,r,j)=>s+d(r[r.length-1],Y[j][0]),0)/X.length,rowGap=(X,Y)=>X[X.length-1].reduce((s,p,i)=>s+d(p,Y[0][i]),0)/X[0].length;
 if(A[0].length!==B[0].length||a.cp.u.deg!==b.cp.u.deg)return null;const R=A.concat(B);
 const all=R.flat(),lo=[0,1,2].map(k=>Math.min(...all.map(p=>p[k]))),hi=[0,1,2].map(k=>Math.max(...all.map(p=>p[k]))),c=lo.map((x,k)=>(x+hi[k])/2);
 lastGrid=null;const o=add({kind:'surfmsh',name:uniq('surfmsh'),v:[],f:[]});o.pos=c.slice();G11.surf(o,R.map(r=>r.map(p=>sub(p,c))),{deg:3,closed:false,knots:null},{deg:3,closed:false,knots:null});changed();return o};
(()=>{const _cmd34d=cmd;cmd=function(P,label){const n=String(label).toLowerCase().trim(),f=_cmd34d(P,label);
 if(/Create > Surf\. Mesh$/.test(P)&&n==='assemble')return()=>{const s=sels.filter(o=>o.kind==='surfmsh');if(s.length===2){const o=E34.assemble(s[0],s[1]);if(o){lastCmd=[P,label];return say('Assembled '+s[0].name+' and '+s[1].name+' into '+o.name+' ('+o.cp.nu+' x '+o.cp.nv+' control points)')}}return f&&f()};
 return f}})();
