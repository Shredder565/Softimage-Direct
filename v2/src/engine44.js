
// ================================================================ engine44: Model ledger, surface / mesh generators (round 44, workspace a44)
// Hand-written. Each block names the measurements it follows; rules that the measurements do not settle are left alone (see next_tests_44.py).
const E44={};

// ---------------------------------------------------------------- 1. Nurbs To Mesh on a surface closed in U (the NURBS sphere)
// Measured (m27.gen.NurbsToMesh.sphere, results7b): 58 points, 64 polygons. One point at every knot (8 around x 9 pole to pole); a row whose
// points all coincide (each pole) is ONE point. Numbering as the open grid (E34.borderOrder: border points first, row by row, then the inner
// points row by row), where for a surface closed in U the border of a middle row is only its first column (the seam): south pole 0, the seam
// 1..7, north pole 8, then each ring without its seam point (9..15, 16..22, ...). Polygons row by row [(r,c),(r,c+1),(r+1,c+1),(r+1,c)], the
// last column wrapping to the first; a repeated corner (at a pole) is dropped, so the pole rows are triangles [pole, (1,c+1), (1,c)].
// Surfaces closed in V, or both ways (torus), are NOT measured and keep the earlier behaviour.
E44.closedUMesh=function(name,G){const R=G.length,C=G[0].length,same=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<1e-9;
 const deg=G.map(row=>row.every(p=>same(p,row[0]))),id=[...Array(R)].map(()=>new Array(C)),v=[];
 const put=(r,c)=>{if(deg[r]&&c>0){id[r][c]=id[r][0];return}id[r][c]=v.length;v.push(G[r][c].slice())};
 for(let c=0;c<C;c++)put(0,c);for(let r=1;r<R-1;r++)put(r,0);if(R>1)for(let c=0;c<C;c++)put(R-1,c);
 for(let r=1;r<R-1;r++)for(let c=1;c<C;c++)put(r,c);
 const f=[];for(let r=0;r<R-1;r++)for(let c=0;c<C;c++){const q=[id[r][c],id[r][(c+1)%C],id[r+1][(c+1)%C],id[r+1][c]],out=[];
  q.forEach((x,i)=>{if(x!==q[(i+q.length-1)%q.length])out.push(x)});if(out.length>=3)f.push(out)}
 return add({kind:'polymsh',name:uniq(name),v,f})};
(()=>{const base=E34.nurbsToMesh;E34.nurbsToMesh=function(o){const c=o.cp;
 if(c&&c.u.closed&&!c.v.closed&&o.cpSig===sig11(o.v)){const R=[];for(let j=0;j<c.nv;j++)R.push(c.p.slice(j*c.nu,(j+1)*c.nu));const W=world(o);
  const G=G11.sample(R,{deg:c.u.deg,closed:true,knots:c.u.knots},{deg:c.v.deg,closed:false,knots:c.v.knots},1).map(r=>r.map(W));return E44.closedUMesh('polymsh',G)}
 return base.apply(this,arguments)}})();

// ---------------------------------------------------------------- 2. Snap Boundary (operator SnapFace) on two NURBS surfaces
// Measured (m10.gen.SnapBoundary.bndry: ApplyOp SnapFace "grid.bndry[2];grid1.bndry[0]", grid1 moved to 8.5,0.5,0): the FIRST surface's
// boundary row of control points is moved onto the second surface's boundary control points (grid's x=4 column -> 4.5,0.5,z); only that row
// moves (the next column, x=3.6667, stays); the second surface is unchanged. Boundary numbers as measured: 0 = first U column, 2 = last U column
// (1 and 3, the V rows, are taken as first and last V row: NOT measured). With whole objects picked (the menu), the two boundaries used are the
// pair, one on each surface, whose control points are closest (sum of distances, either direction): a choice, not a measurement.
// Needs the two boundaries to have the same number of control points (other counts: NOT measured; the earlier behaviour is kept).
E44.bnd=function(s,k){const R=E41.srfRows(s);return k===0?R.map(r=>r[0]):k===2?R.map(r=>r[r.length-1]):k===1?R[0]:R[R.length-1]};
E44.snapBoundary=function(a,b,ka,kb){const ok=s=>s&&s.kind==='surfmsh'&&s.cp&&s.cp.u&&s.cpSig===sig11(s.v)&&!s.cp.subs41;if(!ok(a)||!ok(b))return 0;
 const Wa=world(a),Wb=world(b),d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);let best=null;
 const ks=k=>k==null?[0,1,2,3]:[k];ks(ka).forEach(i=>ks(kb).forEach(j=>{const A=E44.bnd(a,i).map(Wa),B=E44.bnd(b,j).map(Wb);if(A.length!==B.length)return;
  [false,true].forEach(rv=>{const BB=rv?B.slice().reverse():B,s=A.reduce((x,p,n)=>x+d(p,BB[n]),0);if(!best||s<best.s-1e-9)best={s,i,B:BB}})}));
 if(!best)return 0;const R=E41.srfRows(a),c=a.cp,toLoc=p=>toL(a,p);
 R.forEach((r,j)=>r.forEach((p,i)=>{let n=-1;if(best.i===0&&i===0)n=j;else if(best.i===2&&i===r.length-1)n=j;else if(best.i===1&&j===0)n=i;else if(best.i===3&&j===R.length-1)n=i;if(n>=0)r[i]=toLoc(best.B[n])}));
 const U={...c.u,knots:c.u.closed?null:E41.fullK(c.u,c.nu)},V={...c.v,knots:c.v.closed?null:E41.fullK(c.v,c.nv)};
 snap();lastGrid=null;G11.surf(a,R,U,V);changed();return best};
(()=>{const _c=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim(),fn=_c.apply(this,arguments);
 if(/Create > Surf\. Mesh$/.test(P)&&n==='snap boundary')return()=>{const S=sels.filter(o=>o.kind==='surfmsh');if(S.length===2){lastCmd=[P,label];const r=E44.snapBoundary(S[0],S[1]);
   if(r)return say('Snap Boundary: boundary '+r.i+' of '+S[0].name+' moved onto '+S[1].name+' ('+r.B.length+' control points)')}return fn&&fn()};
 return fn}})();

// ---------------------------------------------------------------- 3. Loft on closed curves, polygon mesh (Create > Poly. Mesh > Loft)
// Measured (m10.gen.Loft.Mesh.two / .comma: circles at y 0, 3 (scaled .5), 6): one ring of points per curve, each ring the curve's own points at
// its knots (16 on the circle, the first at 22.5 degrees as the circle's knot 0), numbered as Nurbs To Mesh on a surface closed in U (block 1):
// first ring whole, the first point of each middle ring, last ring whole, then the rest of the middle rings; quads ring by ring, wrapping.
// (A mesh point lies on the loft surface at the V knots, which pass through the curves, so the V knot values do not change the mesh.)
// Used when all picked curves are closed with the same number of spans; open curves keep the earlier loft (their numbering is NOT measured).
E44.loftMesh=function(cs){if(cs.length<2)return null;const C=cs.map(o=>{const c=cpOf11(o),W=world(o);return{...c,p:c.p.map(W)}});
 if(!C.every(c=>c.closed&&!c.loose)||new Set(C.map(c=>NC11.spans(c))).size!==1)return null;
 return E44.closedUMesh('loft',C.map(c=>G11.knotPts(c,1)))};

// ---------------------------------------------------------------- 4. Blend (Create > Surf. Mesh > Blend) between two NURBS surfaces
// Measured (m10.gen.Blend.Nurbs.bndry: grid.bndry[2] and grid1.bndry[0], grid1 at 12,3,0; startcont=endcont=0): 4 x 4 control points, the rows
// running across from the first boundary to the second at 0, 1/3, 2/3, 1 of the way (a straight cubic), each row along the boundary;
// U knots 0,0,0,1,1,1; V knots 0,0,0,L,L,L with L = 5, the distance between the boundaries (mean distance of matching control points).
// The straight 8-span boundary became ONE cubic span (4 evenly spaced points). Built only when both boundaries are straight lines with their
// control points matched end to end; curved boundaries are NOT measured (earlier behaviour kept). Boundaries chosen as in Snap Boundary.
E44.straight=P=>{const a=P[0],b=P[P.length-1],d=[0,1,2].map(k=>b[k]-a[k]),L=Math.hypot(...d);if(L<1e-9)return false;
 return P.every(p=>{const q=[0,1,2].map(k=>p[k]-a[k]),t=(q[0]*d[0]+q[1]*d[1]+q[2]*d[2])/L/L;return Math.hypot(...q.map((x,k)=>x-t*d[k]))<1e-6})};
E44.pairBnd=function(a,b){const ok=s=>s&&s.kind==='surfmsh'&&s.cp&&s.cp.u&&s.cpSig===sig11(s.v)&&!s.cp.subs41;if(!ok(a)||!ok(b))return null;
 const Wa=world(a),Wb=world(b),d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);let best=null;
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){const A=E44.bnd(a,i).map(Wa),B=E44.bnd(b,j).map(Wb);if(A.length!==B.length)continue;
  [false,true].forEach(rv=>{const BB=rv?B.slice().reverse():B,s=A.reduce((x,p,n)=>x+d(p,BB[n]),0);if(!best||s<best.s-1e-9)best={s,i,j,A,B:BB,rv}})}
 return best};
E44.blend=function(a,b){const p=E44.pairBnd(a,b);if(!p||!E44.straight(p.A)||!E44.straight(p.B))return null;
 const four=P=>[0,1,2,3].map(k=>P[0].map((x,q)=>x+(P[P.length-1][q]-x)*k/3)),A=four(p.A),B=four(p.B),L=p.s/p.A.length;
 const R=[0,1,2,3].map(j=>A.map((x,i)=>x.map((c,q)=>c+(B[i][q]-c)*j/3)));
 lastGrid=null;const n=add({kind:'surfmsh',name:uniq('blend'),v:[],f:[]});G11.surf(n,R,{deg:3,closed:false,knots:[0,0,0,1,1,1]},{deg:3,closed:false,knots:[0,0,0,L,L,L]});changed();return n};

// ---------------------------------------------------------------- 5. Merge (Create > Surf. Mesh > Merge) of two NURBS surfaces that touch
// Measured (m10.gen.SurfaceMerge.comma: grid and grid1 at 8,0,0, grid.bndry[2] with grid1.bndry[0]): one surface of 21 x 11 control points:
// each row the first surface's row, then the second's without its first point (the shared one); U knots: each surface's U range scaled to
// length 1 and laid end to end, the join a knot of multiplicity 3 (0,0,0,.125..,.875,1,1,1,1.125..,2,2,2); V knots scaled to 0..1.
// Built when the first surface's last U column lies on the second's first U column (as measured); other boundary pairs, and surfaces that do not
// touch, are NOT measured (earlier behaviour kept).
E44.merge=function(a,b){const p=E44.pairBnd(a,b);if(!p||p.i!==2||p.j!==0||p.rv||p.s/p.A.length>1e-6)return null;const ca=a.cp,cb=b.cp;
 if(ca.u.closed||ca.v.closed||cb.u.closed||cb.v.closed||ca.nv!==cb.nv||ca.u.deg!==cb.u.deg||ca.v.deg!==cb.v.deg)return null;
 const Ka=E41.fullK(ca.u,ca.nu),Kb=E41.fullK(cb.u,cb.nu),Kva=E41.fullK(ca.v,ca.nv),Kvb=E41.fullK(cb.v,cb.nv),nz=K=>{const a0=K[0],r=K[K.length-1]-a0||1;return K.map(x=>(x-a0)/r)};
 if(Kva.length!==Kvb.length||nz(Kva).some((x,i)=>Math.abs(x-nz(Kvb)[i])>1e-9))return null;
 const Wa=world(a),Wb=world(b),RA=E41.srfRows(a).map(r=>r.map(Wa)),RB=E41.srfRows(b).map(r=>r.map(Wb)),R=RA.map((r,j)=>r.concat(RB[j].slice(1)));
 const d=ca.u.deg,U=nz(Ka).concat(nz(Kb).slice(d).map(x=>x+1));
 lastGrid=null;const n=add({kind:'surfmsh',name:uniq('surfmsh'),v:[],f:[]});G11.surf(n,R,{deg:d,closed:false,knots:U},{deg:ca.v.deg,closed:false,knots:nz(Kva)});changed();return n};

(()=>{const _c=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim(),fn=_c.apply(this,arguments);
 if(/Create > Poly\. Mesh$/.test(P)&&n==='loft')return()=>{const cs=sels.filter(o=>o.kind==='crvlist');const r=cs.length>=2&&E44.loftMesh(cs);
   if(r){lastCmd=[P,label];setSel([r]);changed();return say('Loft: '+r.name+' through '+cs.length+' curves ('+r.v.length+' points, '+r.f.length+' polygons)')}return fn&&fn()};
 if(/Create > Surf\. Mesh$/.test(P)&&(n==='blend'||n==='merge'))return()=>{const S=sels.filter(o=>o.kind==='surfmsh');
   if(S.length===2){const r=n==='blend'?E44.blend(S[0],S[1]):E44.merge(S[0],S[1]);if(r){lastCmd=[P,label];setSel([r]);changed();
    return say((n==='blend'?'Blend: ':'Merge: ')+r.name+' from '+S[0].name+' and '+S[1].name+' ('+r.cp.nu+' x '+r.cp.nv+' control points)')}}return fn&&fn()};
 return fn}})();

// ---------------------------------------------------------------- 6. Create > Skeleton > Chain Up-Vector (operator SkeletonUpVector) on the first bone
// Measured (m27.skel.ChainUpVector: 2D chain 0,0,0 -> 4,0,0 -> 6,3,0, null at 0,0,5, ApplyOp SkeletonUpVector "bone;null"): the chain is solved again
// in the plane that holds the root, the effector and the null: plane normal n = u x (null - root) (u = root->effector), exactly engine19's
// resplane=2 rule with the up vector taken from the null (bone -> 90,26.5651,26.5651; bone1 global 3.2,1.6,-1.7889; local angles kept).
// Here the first bone's joint gets resplane=1 and remembers the null; while it does, the solver uses the null's position (moving the null turns
// the chain at the next solve). Applied to a later bone (a sub-chain): NOT measured, not built.
(()=>{const base=solveChain14;solveChain14=function(root){const c=root&&root.chain,b0=c&&c.bones&&byName(c.bones[0]),j=b0&&b0.chain&&b0.chain.joint;
 const up=j&&+j.resplane===1&&j.upobj44&&byName(j.upobj44);if(!up)return base.apply(this,arguments);
 const G=gx19(root),U=gx19(up).pos,w=V19.sub(U,G.pos);if(c.st&&(!j.upw44||V19.len(V19.sub(j.upw44,w))>1e-9)){c.st.dirty=true;j.upw44=w.slice()}
 const keep=[j.resplane,j.upx,j.upy,j.upz,j.upvct_relroot];Object.assign(j,{resplane:2,upx:w[0],upy:w[1],upz:w[2],upvct_relroot:false});
 try{return base.apply(this,arguments)}finally{[j.resplane,j.upx,j.upy,j.upz,j.upvct_relroot]=keep}}})();
E44.chainUpVector=function(b,nl){const r=chainOf19(b);if(!r||!nl||nl===b||!b.chain||b.chain.role!=='bone'||r.chain.bones[0]!==b.name)return 0;
 snap();b.chain.joint=Object.assign({},JOINTP19,b.chain.joint||{});Object.assign(b.chain.joint,{resplane:1,upobj44:nl.name});delete b.chain.joint.upw44;
 if(r.chain.st)r.chain.st.dirty=true;solveChain14(r);changed();return 1};
(()=>{const _c=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim(),fn=_c.apply(this,arguments);
 if(/Create > Skeleton$/.test(P)&&(n==='chain up-vector'||n==='chain up vector'))return()=>{const b=sels.find(o=>o.chain&&o.chain.role==='bone'),nl=sels.find(o=>o!==b&&!(o.chain));
   if(b&&nl&&E44.chainUpVector(b,nl)){lastCmd=[P,label];return say('Chain Up-Vector: '+nl.name+' now sets the plane of '+chainOf19(b).name+"'s chain")}return fn&&fn()};
 return fn}})();

// ---------------------------------------------------------------- 7. Stitch (Modify > Surf. Mesh > Stitch, operator SrfStitch) of two NURBS surfaces
// Measured (m10.srfmod.Stitch.bndry: grid.bndry[2] with grid1.bndry[0], grid1 at 9,0.5,0; seam=2 cont=0): BOTH boundary rows of control points
// move to their middle (grid's x=4 column and grid1's x=-4 column, at world 4,0 and 5,0.5, both go to 4.5,0.25); nothing else moves.
// The first surface's U and V knots come out scaled to 0..1 (measured: 0,0,0,.125,..,1,1,1 both ways); the second's knots are not printed
// by the test and are left as they were. Only this setting (seam=2, cont=0) with equal control point counts is built; boundary numbers as Snap Boundary (block 2).
E44.nzK=K=>{if(!K)return K;const a=K[0],r=K[K.length-1]-a||1;return K.map(x=>+((x-a)/r).toFixed(12))};
E44.setBnd=function(s,k,pts,norm){const R=E41.srfRows(s),c=s.cp;R.forEach((r,j)=>r.forEach((p,i)=>{let n=-1;if(k===0&&i===0)n=j;else if(k===2&&i===r.length-1)n=j;else if(k===1&&j===0)n=i;else if(k===3&&j===R.length-1)n=i;if(n>=0)r[i]=toL(s,pts[n])}));
 const f=K=>norm?E44.nzK(K):K;lastGrid=null;G11.surf(s,R,{...c.u,knots:c.u.closed?null:f(E41.fullK(c.u,c.nu))},{...c.v,knots:c.v.closed?null:f(E41.fullK(c.v,c.nv))})};
E41.stitchSrf=function(a,ia,b,ib){const ok=s=>s&&s.kind==='surfmsh'&&s.cp&&s.cp.u&&s.cpSig===sig11(s.v)&&!s.cp.subs41;if(!ok(a)||!ok(b)||a===b)return 0;
 const A=E44.bnd(a,ia).map(world(a)),B0=E44.bnd(b,ib).map(world(b));if(A.length!==B0.length)return 0;
 const d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),rv=A.reduce((x,p,n)=>x+d(p,B0[B0.length-1-n]),0)<A.reduce((x,p,n)=>x+d(p,B0[n]),0)-1e-9,B=rv?B0.slice().reverse():B0;
 const M=A.map((p,n)=>p.map((x,q)=>(x+B[n][q])/2));snap();E44.setBnd(a,ia,M,true);E44.setBnd(b,ib,rv?M.slice().reverse():M);changed();return 1};
(()=>{const _c=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim(),fn=_c.apply(this,arguments);
 if(/Modify > Surf\. Mesh$/.test(P)&&n==='stitch')return()=>{const S=sels.filter(o=>o.kind==='surfmsh');if(S.length===2){const p=E44.pairBnd(S[0],S[1]);
   if(p&&E41.stitchSrf(S[0],p.i,S[1],p.j)){lastCmd=[P,label];return say('Stitch: '+S[0].name+' and '+S[1].name+' meet half-way along their facing boundaries')}}return fn&&fn()};
 return fn}})();

// ---------------------------------------------------------------- 8. Volume deform (Proportional Volume operator, Attach/Detach Volume Deform, by Volume)
// Measured (m27.deform2.byVolume and m10.comp.AttachVolumeDeform.propvolume.points: sphere volume moved to 3,0,0 BEFORE ApplyOp PropVolume on the
// sphere or its points): the sphere is printed unchanged, every point. So a volume placed before the operator is applied does not move anything:
// the volume's place at that moment is its rest place. Here (engine6's own deform, kept for the part after): points move only by the volume's
// displacement since then, each by (1 - L/reach) of it (L = distance to the volume's rest centre, reach 4 x its largest scaling). How the original
// moves points when the volume is moved afterwards is NOT measured (next_tests_44.py asks).
(()=>{const base=applyOp;applyOp=function(op,V0,o){if(!op||op.k!=='byvol')return base.apply(this,arguments);const P=op.p,r=byName(P.ref);if(!r)return V0;
 const c=world(r)([0,0,0]);if(!P.rest44)P.rest44=c.slice();const D=sub(c,P.rest44);if(Math.hypot(...D)<1e-12)return V0;
 const W=world(o),rad=4*Math.max(...r.scl);return V0.map(q=>{const p=W(q),L=Math.hypot(...sub(p,P.rest44));if(L>=rad)return q;const f=1-L/rad;return toL(o,p.map((x,i)=>x+D[i]*f))})}})();
