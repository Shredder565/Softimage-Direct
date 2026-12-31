
// ================================================================ engine46: Model ledger follow-ups from the m44 measurements (softimage-results13, workspace a46)
// Hand-written. Each block names the measurements it follows; what they do not settle is left as it was (see next_tests_46.py).
const E46={};

// ---------------------------------------------------------------- 1. Weld Points: where the point goes and which number it keeps
// Measured (m44.weld.grid.p0_1_9_10: the grid's corner quad 0,1,10,9 welds to -3.25,0,-3.25, not to the middle -3.5,-3.5): of the edges between
// selected points only the INNER ones (each shared by two polygons) count when there are any: here 1-10 and 10-9, whose middles average to
// -3.25,-3.25; the border edges 0-1 and 9-0 do not. With no inner edge, all the edges count as before (grid 0,1,2 -> -4,0,-3; 0,9 -> -3.5,0,-4).
// Number kept: round 41's union of those edges, first edge first (each edge joins its second point's group to its first point's); the point
// kept is the root of the biggest group (grid 0,1,10,9 keeps 1; point 0, on no counted edge, is welded too). Fits 19 of the 21 measured cases
// (m10.weld.*, m44.weld.*, m27.poly.WeldPointTool). Not fitted: cube 0,1,2,3 (keeps 1, ours 0) and cube 0,1,4,5 (keeps 4, ours 1), both a
// whole polygon of the cube: that rule is NOT known (going through the edges last to first fits 18, missing other cases).
E46.baseWeld=E41.weld;
E46.weld=function(v,f,ids){const S=[...new Set(ids)].filter(i=>i>=0&&i<v.length);if(S.length<2)return null;const inS=new Set(S),cnt=new Map(),key=(a,b)=>a<b?a+','+b:b+','+a;
 f.forEach(l=>l.forEach((a,k)=>{const q=key(a,l[(k+1)%l.length]);cnt.set(q,(cnt.get(q)||0)+1)}));
 const all=edges({v,f}).filter(e=>inS.has(e[0])&&inS.has(e[1])),inner=all.filter(e=>cnt.get(key(e[0],e[1]))>1),es=inner.length?inner:all;
 const tgt=es.length?[0,1,2].map(k=>es.reduce((s,e)=>s+(v[e[0]][k]+v[e[1]][k])/2,0)/es.length):[0,1,2].map(k=>S.reduce((s,i)=>s+v[i][k],0)/S.length);
 const par=new Map(S.map(s=>[s,s])),root=x=>{while(par.get(x)!==x)x=par.get(x);return x};es.forEach(([a,b])=>{const ra=root(a),rb=root(b);if(ra!==rb)par.set(rb,ra)});
 const size=new Map();S.forEach(s=>{const r=root(s);size.set(r,(size.get(r)||0)+1)});let keep=null;[...size.keys()].sort((x,y)=>x-y).forEach(r=>{if(keep===null||size.get(r)>size.get(keep))keep=r});
 // the rest as round 41 (E41.weld): rebuild with the welded point at 'keep'; E41.weld with an edge list chosen so that its own choice is 'keep'
 const r=E46.baseWeld(v,f,ids,[[keep,...S.filter(x=>x!==keep)].slice(0,2)].concat(S.filter(x=>x!==keep).slice(1).map(x=>[keep,x])));if(!r)return null;
 const dead=new Set(S.filter(i=>i!==keep)),idx=E37.compact(v.map((_,i)=>i),dead),at=idx.indexOf(keep);if(at>=0)r.v[at]=tgt;return r};
E41.weld=function(v,f,ids,E){return E?E46.baseWeld(v,f,ids,E):E46.weld(v,f,ids)};   // the operator and the Weld Point Tool menu both call E41.weld

// ---------------------------------------------------------------- 2. NURBS boundary numbers 1 and 3
// Measured (m44.snap.vrows: SnapFace "grid.bndry[1];grid1.bndry[3]" moved grid's LAST V row (z=-4) onto grid1's FIRST V row; m44.snap.vrows2:
// bndry[3] -> bndry[1] moved grid's first V row onto grid1's last): 0 = first U column, 1 = last V row, 2 = last U column, 3 = first V row
// (round 44 had 1 and 3 the other way round, unmeasured). Used by Snap Boundary, Blend, Merge and Stitch.
E44.bnd=function(s,k){const R=E41.srfRows(s);return k===0?R.map(r=>r[0]):k===2?R.map(r=>r[r.length-1]):k===3?R[0]:R[R.length-1]};
(()=>{const base=E44.setBnd;E44.setBnd=function(s,k,pts,norm){return base.call(this,s,k===1?3:k===3?1:k,pts,norm)}})();
E44.snapBoundary=function(a,b,ka,kb){const p=ka==null&&kb==null?E44.pairBnd(a,b):(()=>{const A=E44.bnd(a,ka).map(world(a)),B=E44.bnd(b,kb).map(world(b));
  if(A.length!==B.length)return null;const d=(x,y)=>Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2]),s0=A.reduce((t,q,n)=>t+d(q,B[n]),0),s1=A.reduce((t,q,n)=>t+d(q,B[B.length-1-n]),0);
  return{i:ka,j:kb,A,B:s1<s0-1e-9?B.slice().reverse():B,s:Math.min(s0,s1)}})();if(!p)return 0;snap();E44.setBnd(a,p.i,p.B);changed();return p};
// ---------------------------------------------------------------- 3. Nurbs To Mesh on surfaces closed in U: cylinder, cone, torus
// Measured (m44.n2m.cylinder 42 points / 48 polygons, cone 26 / 32, torus 64 / 64): the cylinder and cone follow round 44's sphere rule (a row
// whose points coincide, the cap centres and the cone tip, is one point; triangles there). The torus (closed both ways): 8 x 8 points, the first
// row whole (0..7), then the seam point of every other row (8..14), then the other rows without their seam point; quads row by row, the last row
// wrapping to the first ([14,57,1,0]).
E46.closedMesh=function(name,G,vClosed){if(!vClosed)return E44.closedUMesh(name,G);const R=G.length,C=G[0].length,id=[...Array(R)].map(()=>new Array(C)),v=[];
 const put=(r,c)=>{id[r][c]=v.length;v.push(G[r][c].slice())};for(let c=0;c<C;c++)put(0,c);for(let r=1;r<R;r++)put(r,0);for(let r=1;r<R;r++)for(let c=1;c<C;c++)put(r,c);
 const f=[];for(let r=0;r<R;r++)for(let c=0;c<C;c++)f.push([id[r][c],id[r][(c+1)%C],id[(r+1)%R][(c+1)%C],id[(r+1)%R][c]]);return add({kind:'polymsh',name:uniq(name),v,f})};
(()=>{const base=E34.nurbsToMesh;E34.nurbsToMesh=function(o){const c=o.cp;
 if(c&&c.u&&c.u.closed&&c.v.closed&&o.cpSig===sig11(o.v)&&!c.subs41){const R=[];for(let j=0;j<c.nv;j++)R.push(c.p.slice(j*c.nu,(j+1)*c.nu));const W=world(o);
  const G=G11.sample(R,{deg:c.u.deg,closed:true,knots:c.u.knots},{deg:c.v.deg,closed:true,knots:c.v.knots},1).map(r=>r.map(W));
  if(G.length>c.nv-0&&G.length>1){const a=G[0],b=G[G.length-1];if(a.every((p,i)=>Math.hypot(...sub(p,b[i]))<1e-9))G.pop()}return E46.closedMesh('polymsh',G,true)}
 return base.apply(this,arguments)}})();

// ---------------------------------------------------------------- 4. by Lattice with a lattice that already exists
// Measured (m27.deform2.byLattice: GetPrim Lattice, its point 13 (-4,0,2) moved up 3, THEN ApplyOp Lattice "sphere;lattice"): the sphere is
// deformed by that move: the lattice's rest is its regular 5 x 5 x 5 grid (size 8), not its points at the time of applying. The blend is
// engine10's (uniform cubic B-spline per axis, rows continued straight past the ends): (-4,0,0) rises 3 x 1 x 2/3 x 1/6 = 0.3333 as measured.
// (m44.lattice.points: the default lattice's points are -4..4 step 2, numbered x, then y, then z fastest, as AfterImage's.)
(()=>{const base=driven;driven=function(k,label){if(k!=='bylattice')return base.apply(this,arguments);const L=sels.find(x=>x.kind==='lattice'&&x.subdiv),o=sels.find(x=>x!==L&&x.kind!=='lattice');
 if(!L||!o)return base.apply(this,arguments);const n=L.subdiv[0]+1;if(L.subdiv.some(s=>s+1!==n)||L.v.length!==n*n*n)return base.apply(this,arguments);
 const W=world(L),g=[...Array(n).keys()],c=i=>-4+8*i/(n-1),rest=[];g.forEach(i=>g.forEach(j=>g.forEach(m=>rest.push(W([c(i),c(j),c(m)])))));
 const lo=[0,1,2].map(q=>Math.min(...rest.map(p=>p[q]))),hi=[0,1,2].map(q=>Math.max(...rest.map(p=>p[q])));
 snap();o.stack.push({k:'bylattice',p:{ref:L.name,rest,lo,hi,n}});dirty(o);changed();say('by Lattice: '+L.name+' now deforms '+o.name+' (from its regular '+n+' x '+n+' x '+n+' grid)')}})();

// ---------------------------------------------------------------- 5. Chain Preferred Axis on the last bone
// Measured (m44.prefaxis.bone1.up: 2D chain 0,0,0 -> 4,0,0 -> 6,3,0, null at 0,0,5, ApplyOp SkeletonPrefAxis "bone1;null"): bone1 turns about its
// own X axis so that its Z axis points to the null (the null's offset with its part along the bone removed): local / global rotation
// -33.6493, 0, 56.3099; the effector shows the same rotation; nothing moves. (m27.skel.ChainPreferredAxis on the first bone, null already in its
// Z direction: nothing changed, as this gives.) A bone with bones after it (m10.skel.ChainPreferredAxis.bone1: the rest of the chain is solved
// again) is NOT built here.
E46.prefAxis=function(b,nl){const r=chainOf19(b);if(!r||!b.chain||b.chain.role!=='bone')return 0;const B=r.chain.bones;if(B[B.length-1]!==b.name)return 0;
 b.chain.pref46=nl.name;solveChain14(r);E46.applyPref(r);changed();return 1};
E46.applyPref=function(r){const B=r.chain.bones.map(byName),b=B[B.length-1];if(!b||!b.chain.pref46)return;const nl=byName(b.chain.pref46);if(!nl)return;
 const G=gx19(b),X=[G.M[0][0],G.M[1][0],G.M[2][0]],t=V19.sub(gx19(nl).pos,G.pos),pp=V19.sub(t,V19.mul(X,V19.dot(t,X))),Z=V19.un(pp);if(!Z)return;
 const Y=V19.cr(Z,X),M=cols19(X,Y,Z),par=byName(b.parent),Mp=par?gx19(par).M:[[1,0,0],[0,1,0],[0,0,1]];
 b.rot=eulC19(mm19(tr19(Mp),M),b.rot).map(x=>Math.abs(x)<1e-10?0:x);b.ge=eulC19(M,b.ge||b.rot);
 const e=byName(r.chain.eff);if(e){const Mr=gx19(r).M;e.rot=eulC19(mm19(tr19(Mr),M),e.rot).map(x=>Math.abs(x)<1e-10?0:x);e.ge=b.ge.slice();if(r.chain.st){r.chain.st.effRot=e.rot.slice();r.chain.st.shown=e.ge.slice()}}};
(()=>{const base=solveChain14;solveChain14=function(root){const out=base.apply(this,arguments);try{if(root&&root.chain&&root.chain.bones)E46.applyPref(root)}catch(e){}return out}})();
(()=>{const _c=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim(),fn=_c.apply(this,arguments);
 if(/Create > Skeleton$/.test(P)&&n==='chain preferred axis')return()=>{const b=sels.find(o=>o.chain&&o.chain.role==='bone'),nl=sels.find(o=>o!==b&&!(o.chain));
   if(b&&nl){snap();if(E46.prefAxis(b,nl)){lastCmd=[P,label];return say('Chain Preferred Axis: '+b.name+"'s Z axis now points to "+nl.name)}undoS.pop()}return fn&&fn()};
 return fn}})();

// ---------------------------------------------------------------- 6. Volume deform: nothing moves, before or after the volume is moved
// Measured (m44.volume.moveafter: sphere volume at 3,0,0, ApplyOp PropVolume, then the volume moved to 4,0,0 and then to 4,0,5): the sphere is
// printed unchanged every time. Round 44 moved points by the volume's displacement after applying (unmeasured); that is withdrawn: the operator
// is kept on the stack and moves nothing. What makes the original's volume deform act is NOT known (next_tests_46.py).
(()=>{const base=applyOp;applyOp=function(op,V0,o){if(op&&op.k==='byvol')return V0;return base.apply(this,arguments)}})();
