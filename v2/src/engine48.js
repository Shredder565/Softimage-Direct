
// ================================================================ engine48: Model ledger follow-ups from the m46 measurements (softimage-results15, workspace a48)
// Hand-written. Each block names the measurements it follows; what they do not settle is left as it was.
const E48={};

// ---------------------------------------------------------------- 1. Stitch: the second surface's knots too
// Measured (m46.stitch.second: grid.bndry[2] with grid1.bndry[0], grid1 at 9,0.5,0): grid1's U and V knots come out scaled to 0..1 as grid's do
// (0,0,0,.125,...,1,1,1 both ways); its points as round 44 (only the boundary column moves, to the middle).
E41.stitchSrf=function(a,ia,b,ib){const ok=s=>s&&s.kind==='surfmsh'&&s.cp&&s.cp.u&&s.cpSig===sig11(s.v)&&!s.cp.subs41;if(!ok(a)||!ok(b)||a===b)return 0;
 const A=E44.bnd(a,ia).map(world(a)),B0=E44.bnd(b,ib).map(world(b));if(A.length!==B0.length)return 0;
 const d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),rv=A.reduce((x,p,n)=>x+d(p,B0[B0.length-1-n]),0)<A.reduce((x,p,n)=>x+d(p,B0[n]),0)-1e-9,B=rv?B0.slice().reverse():B0;
 const M=A.map((p,n)=>p.map((x,q)=>(x+B[n][q])/2));snap();E44.setBnd(a,ia,M,true);E44.setBnd(b,ib,rv?M.slice().reverse():M,true);changed();return 1};

// ---------------------------------------------------------------- 2. Surface Merge of two surfaces with a gap
// Measured (m46.srfmerge.gap: grid and grid1 at 9,0,0, grid.bndry[2] with grid1.bndry[0]): as the touching case (round 44), but the shared
// column is the MIDDLE of the two boundary columns (x 4 and 5 -> 4.5); grid1's other columns stay (5.3333, 6, ...); the same knots (U 0..2 with
// a triple knot at 1, V 0..1). Built for the first surface's last U column with the second's first U column, as measured.
E44.merge=function(a,b){const p=E44.pairBnd(a,b);if(!p||p.i!==2||p.j!==0||p.rv)return null;const ca=a.cp,cb=b.cp;
 if(ca.u.closed||ca.v.closed||cb.u.closed||cb.v.closed||ca.nv!==cb.nv||ca.u.deg!==cb.u.deg||ca.v.deg!==cb.v.deg)return null;
 const Ka=E41.fullK(ca.u,ca.nu),Kb=E41.fullK(cb.u,cb.nu),Kva=E41.fullK(ca.v,ca.nv),Kvb=E41.fullK(cb.v,cb.nv),nz=K=>{const a0=K[0],r=K[K.length-1]-a0||1;return K.map(x=>(x-a0)/r)};
 if(Kva.length!==Kvb.length||nz(Kva).some((x,i)=>Math.abs(x-nz(Kvb)[i])>1e-9))return null;
 const Wa=world(a),Wb=world(b),RA=E41.srfRows(a).map(r=>r.map(Wa)),RB=E41.srfRows(b).map(r=>r.map(Wb));
 const R=RA.map((r,j)=>{const s=r[r.length-1],t=RB[j][0];return r.slice(0,-1).concat([s.map((x,q)=>(x+t[q])/2)],RB[j].slice(1))});
 const d=ca.u.deg,U=nz(Ka).concat(nz(Kb).slice(d).map(x=>x+1));
 lastGrid=null;const n=add({kind:'surfmsh',name:uniq('surfmsh'),v:[],f:[]});G11.surf(n,R,{deg:d,closed:false,knots:U},{deg:ca.v.deg,closed:false,knots:nz(Kva)});changed();return n};

// ---------------------------------------------------------------- 3. Bridge Boundary Points/Edges (operator WeldEdges with bridge=True)
// Measured: cube with polygons 0 and 5 deleted (two square holes), all 8 points (or the 8 border edges) given:
//  * size 8, distance 1 (m10.poly.BridgeBoundary.points / .edges / .twosets): nothing changes;
//  * size 0.8 (points scaled by 0.1), distance 1 (m46.bridge.near), and size 8 with distance 10 (m46.bridge.distance10.points / .edges): each
//    hole is closed by ONE polygon, the deleted face again (cube corners [0,2,3,1] and [4,5,7,6], other start corners); no tube between the holes.
// So: a 4-sided hole whose two pairs of opposite border edges are each no farther apart than the distance gets a polygon across it, wound as
// its neighbours; other holes are left. The two holes (8 or 0.8 apart, both within reach in the measured cases) are never joined to each other.
// Holes with other than 4 sides, and holes where only one pair of opposite edges is in reach: NOT measured (left open).
E48.bridgeDist=1;
E48.segDist=function(p,q,r,s){let best=1e9;const N=8;for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const a=p.map((x,k)=>x+(q[k]-x)*i/N),b=r.map((x,k)=>x+(s[k]-x)*j/N);best=Math.min(best,Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]))}
 // exact for parallel edges (the measured holes); the sampling only bounds other cases
 return best};
E48.bridge=function(o,ids,dist){if(!o||o.kind!=='polymsh')return null;dist=dist==null?E48.bridgeDist:+dist;const W=world(o),P=ev(o).map(W),half=new Set();
 o.f.forEach(l=>l.forEach((a,k)=>half.add(a+'_'+l[(k+1)%l.length])));const nx=new Map();o.f.forEach(l=>l.forEach((a,k)=>{const b=l[(k+1)%l.length];if(!half.has(b+'_'+a))nx.set(a,b)}));
 const seen=new Set(),loops=[];nx.forEach((_,s)=>{if(seen.has(s))return;const L=[];let x=s;while(x!=null&&!seen.has(x)){seen.add(x);L.push(x);x=nx.get(x)}if(L.length>=3&&x===s)loops.push(L)});
 const S=ids&&ids.length?new Set(ids):null,caps=[];
 loops.forEach(L=>{if(S&&!L.some(i=>S.has(i)))return;if(L.length!==4)return;const q=L.map(i=>P[i]);
  if(E48.segDist(q[0],q[1],q[2],q[3])<=dist+1e-9&&E48.segDist(q[1],q[2],q[3],q[0])<=dist+1e-9)caps.push(L.slice().reverse())});
 return caps};
(()=>{const _c=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim(),fn=_c.apply(this,arguments);
 if(/Modify > Poly\. Mesh$/.test(P)&&n==='bridge boundary points/edges')return()=>{const o=sel;if(!o||o.kind!=='polymsh'||(o.stack&&o.stack.length))return fn&&fn();lastCmd=[P,label];
   let ids=null;if(comp==='point')ids=[...cs];else if(comp==='edge'){const E=edges(o);ids=[...cs].flatMap(i=>E[i]||[])}
   const caps=E48.bridge(o,ids,E48.bridgeDist);if(!caps||!caps.length)return say('Bridge Boundary Points/Edges: no hole of '+o.name+' has its opposite border edges within '+E48.bridgeDist+' of each other; nothing bridged (as the original)');
   snap();o.f=o.f.concat(caps);dirty(o);changed();say('Bridge Boundary Points/Edges: closed '+caps.length+' hole(s) of '+o.name+' (opposite border edges within '+E48.bridgeDist+')')};
 return fn}})();

// ---------------------------------------------------------------- 4. Weld Points: edges inside the welded region do not count for the place
// Measured (m46.weld.grid.p0_1_2_9_10_11, the grid's two corner quads [0,1,10,9] and [1,2,11,10]): the point goes to -3.1667,0,-2.6667, the mean
// of the middles of 9-10, 10-11 and 2-11 only: the edge 1-10, between the two welded polygons, does not count (nor do the grid-border edges
// 0-1, 1-2, 0-9, as round 46). Rule: of the edges between selected points, the inner ones (two polygons) that do not lie between two polygons
// whose corners are all selected; if there are none, the inner ones; if none, all (the earlier cases all give the same as before).
E48.weld=function(v,f,ids){const S=[...new Set(ids)].filter(i=>i>=0&&i<v.length);if(S.length<2)return null;const inS=new Set(S),key=(a,b)=>a<b?a+','+b:b+','+a,cnt=new Map(),full=new Map();
 f.forEach(l=>{const all=l.every(i=>inS.has(i));l.forEach((a,k)=>{const q=key(a,l[(k+1)%l.length]);cnt.set(q,(cnt.get(q)||0)+1);if(all)full.set(q,(full.get(q)||0)+1)})});
 const all=edges({v,f}).filter(e=>inS.has(e[0])&&inS.has(e[1])),inner=all.filter(e=>cnt.get(key(e[0],e[1]))>1),outl=inner.filter(e=>(full.get(key(e[0],e[1]))||0)<2);
 const es=outl.length?outl:inner.length?inner:all,tgt=es.length?[0,1,2].map(k=>es.reduce((s,e)=>s+(v[e[0]][k]+v[e[1]][k])/2,0)/es.length):null;
 const r=E46.weld(v,f,ids);if(!r||!tgt)return r;
 // the welded point: the one point of r not among the unselected originals, found as round 46 does (E37.compact numbering)
 const S2=new Set(S);let keep=null;const idxs=v.map((_,i)=>i);
 for(const k of S){const dead=new Set(S.filter(i=>i!==k)),idx=E37.compact(idxs,dead);if(idx.length===r.v.length&&idx.every((o,n)=>S2.has(o)?o===k:Math.hypot(...sub(v[o],r.v[n]))<1e-12)){keep=idx.indexOf(k);break}}
 if(keep!=null)r.v[keep]=tgt;return r};
E41.weld=function(v,f,ids,E){return E?E46.baseWeld(v,f,ids,E):E48.weld(v,f,ids)};

// ---------------------------------------------------------------- 5. Loft (NURBS) through two curves
// Measured (m46.loft.*, m10.gen.Loft.Nurbs.two): through two curves with the same control points the surface has 4 rows of control points:
// the first curve, 1/3 and 2/3 of the way, the second curve (world places); U knots the curves' own scaled to 0..1 (circle 0,1/16,..,1; line 0,1);
// V knots 0,0,0,L,L,L. L: the mean distance between matching control points fits two equal circles 3 apart (3), two lines 3 apart (3) and a
// slanted pair (3 and 3.6056 -> 3.3028); it does NOT fit sections of different size: circle r4 -> r2 3 above (measured 3.6296, mean 3.6347),
// r4 -> r8 (5.069 / 5.0832), r4 -> r2 3 to the side in its plane (3.2888 / 3.3626). That rule is NOT known; the mean is used (off by up to 0.3%).
// Three or more curves keep the earlier loft.
E48.loft2=function(a,b){const A=cpOf11(a),B=cpOf11(b);if(A.loose||B.loose||!!A.closed!==!!B.closed||A.p.length!==B.p.length||A.deg!==B.deg)return null;
 const Wa=world(a),Wb=world(b),PA=A.p.map(Wa),PB=B.p.map(Wb),L=PA.reduce((s,p,i)=>s+Math.hypot(...sub(p,PB[i])),0)/PA.length;if(L<1e-9)return null;
 const R=[0,1,2,3].map(j=>PA.map((p,i)=>p.map((x,q)=>x+(PB[i][q]-x)*j/3)));
 let U;if(A.closed)U={deg:A.deg,closed:true,knots:null};else{const K=E41.fullK({deg:A.deg,closed:false,knots:A.knots},A.p.length),k0=K[0],r=K[K.length-1]-k0||1;U={deg:A.deg,closed:false,knots:K.map(x=>(x-k0)/r)}}
 lastGrid=null;const n=add({kind:'surfmsh',name:uniq('loft'),v:[],f:[]});G11.surf(n,R,U,{deg:3,closed:false,knots:[0,0,0,L,L,L]});changed();return n};
(()=>{const _c=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim(),fn=_c.apply(this,arguments);
 if(/Create > Surf\. Mesh$/.test(P)&&n==='loft')return()=>{const cs_=sels.filter(o=>o.kind==='crvlist');const r=cs_.length===2&&E48.loft2(cs_[0],cs_[1]);
   if(r){lastCmd=[P,label];setSel([r]);changed();return say('Loft: '+r.name+' through '+cs_[0].name+' and '+cs_[1].name+' ('+r.cp.nu+' x '+r.cp.nv+' control points)')}return fn&&fn()};
 return fn}})();

// ---------------------------------------------------------------- 6. Stitch: the second surface's U range follows the first's
// Measured (m46.stitch.second): grid1 (stitched by its first U column to grid's last) prints U knots 1,1,1,1.125,..,2,2,2 and V knots 0..1:
// its U range is scaled to length 1 and put after grid's 0..1. (Other boundary pairs: knots scaled to 0..1 only; NOT measured.)
(()=>{const base=E41.stitchSrf;E41.stitchSrf=function(a,ia,b,ib){const r=base.apply(this,arguments);if(r&&ia===2&&ib===0&&b.cp&&!b.cp.u.closed){const c=b.cp;
  const K=E41.fullK(c.u,c.nu).map(x=>x+1);lastGrid=null;G11.surf(b,E41.srfRows(b),{...c.u,knots:K},{...c.v,knots:c.v.closed?null:E41.fullK(c.v,c.nv)});changed()}return r}})();
