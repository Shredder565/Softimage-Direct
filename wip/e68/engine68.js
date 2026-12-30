// ================================================================ engine68.js: best-guess approximations for Model ledger entries whose exact
// Softimage rule is not known (round 68). Every constant below marked FITTED was fitted to the measurements named next to it; it is not an
// understood rule. Cases that matched before are kept matching (each part falls back to the earlier code outside the cases it changes).
const E68={};
// ---------------------------------------------------------------- 1. Wave: start-offset shift (measured m51.wave.start.10, m63.wave.*)
// engine53's envelope (rise by smoothstep over the first tenth of the span a..c, a = Startoffset x 30, c = End x 30 + 1, then 1 - smoothstep)
// matches the default start exactly. With a later start the measured curve is the same envelope moved EARLIER by s = (c - a) x k(a) frames.
// FITTED: k(a) from the measured shifts: a=1 -> 0 (default, exact), a=5 -> 0.0391/96 = 0.0004073, a=10 -> 0.0909/91 = 0.000999 (also End 1.6667 /
// 5: 0.0414/41, 0.1405/141), a=20 -> 0.1891/81 = 0.0023346; piecewise-linear between those starts, the last slope carried on past 20, 0 below 1.
// (engine63 used s = (a - 1) / 99, fitted to a = 10 alone.) k is a table of the three measured starts: other starts are interpolated guesses.
E68.waveK=a=>{const T=[[1,0],[5,.0004073],[10,.000999],[20,.0023346]];if(a<=1)return 0;for(let i=1;i<T.length;i++)if(a<=T[i][0]){const[x0,y0]=T[i-1],[x1,y1]=T[i];return y0+(y1-y0)*(a-x0)/(x1-x0)}
 const[x0,y0]=T[T.length-2],[x1,y1]=T[T.length-1];return y1+(y1-y0)*(a-x1)/(x1-x0)};
E68.env0=function(f,a,c,amp){a=Math.round(a*100)/100;if(f<=a+1e-9)return Math.abs(f-a)<1e-9?(+amp||0):0;if(f>=c)return 0;const b=a+.1*(c-a),ss=t=>t*t*(3-2*t);return f<b?ss((f-a)/(b-a)):1-ss((f-b)/(c-b))};
E53.env=function(f,a,c,amp){const a0=Math.round(a*100)/100;if(f<=a0-1)return E68.env0(f,a,c,amp);const d=(c-a0)*E68.waveK(a0);
 if(Math.abs(d)<1e-12)return E68.env0(f,a,c,amp);const g=f+d;if(g<=a0+1e-9)return f<a0-1e-9?E68.env0(f,a,c,amp):0;return E68.env0(g,a,c,amp)};
// (at the start frame itself the shifted curve is used when the shift is not 0: m63.wave.st20 frame 20 measured 0.0016 = smoothstep(0.189 / 8.1))
// The m63.wave.st10.end5 test sets the current frame to 140 and 151 by script with the timeline ending at 100: Softimage evaluated those frames
// (frame 140 and 151 differ), so a frame set by value is no longer held at 100. A one-frame step from the end (Next Frame, playback) still stops
// at the timeline end as before (what Softimage's Next Frame does there is NOT measured).
(()=>{const base=setFrame;setFrame=function(f){const r=Math.round(+f);if(!(r>100)||(frame>=100&&r===frame+1))return base.apply(this,arguments);
 frame=r;$('#frame').value=frame;$('#sf').textContent='frame '+frame;applyAnim();fields();draw()}})();
// ---------------------------------------------------------------- 2. Extend to Curve: the extension span snaps to 1 near 1 (m62.extend.*, m10 bndry)
// engine64 takes the extension span E = mean |L_j - B_j| / mean control-row length (exact for measured 0.25, 1.25, 0.2862, 0.8224, 1.2046), but the
// cases whose ratio is 0.9112, 0.9193, 1.0223, 1.0223 were measured with E exactly 1. FITTED: a ratio between 0.8668 and 1.1135 (the midpoints
// between the measured kept and snapped values) is taken as 1. The real rule (perhaps a tolerance on the curve-to-edge distance) is not known.
E68.EXT_LO=0.8668;E68.EXT_HI=1.1135;
(()=>{const base=E64.extendToCurve;E64.extendToCurve=function(o,b,crv,P){if(!o||(P&&P.E!=null))return base.apply(this,arguments);const keep=JSON.parse(JSON.stringify(o)),r=base.apply(this,arguments);
 const E=o.extend64&&o.extend64.E;if(!r||!(E>E68.EXT_LO&&E<E68.EXT_HI)||Math.abs(E-1)<1e-12)return r;
 Object.keys(o).forEach(k=>{if(!(k in keep))delete o[k]});Object.assign(o,keep);return base.call(this,o,b,crv,Object.assign({},P||{},{E:1}))}})();
// ---------------------------------------------------------------- 3. Unique UVs (polymesh): islands, flattening and packing (best guess)
// Measured (m16.prop.proj.UniqueUV(.sphere), m51.prop.uniqueuv.*, m63.uuv.*): one UV per polygon corner. What the measurements settle:
//  - a flat connected mesh is ONE island; the cube's faces are 6 islands; the cylinder's caps are one island each and its 8 side columns pair up
//    (7+0, 1+2, 3+4, 5+6): read here as merging neighbouring polygon groups in order of the angle between their normals (ties: the shared edge
//    with the lowest point numbers first), stopping above a limit. FITTED: the limit is 60 degrees (the cylinder needs 45 <= limit < 67.5).
//  - an island is projected on the plane of its mean (area-weighted) normal: u = -Z (or -X when Z is the normal's largest component) made
//    perpendicular to the normal, v = normal x u. This gives every cube face, the flat grids and three of the cylinder's four side islands as
//    measured. The island is then turned to its smallest bounding rectangle (the cylinder caps turn by -22.5 degrees, as measured); when no turn
//    is smaller it is not turned. NOT reproduced: the 3 x 1 / 3 x 3 grids and one cylinder side island come turned a further 90 degrees
//    (u' = v, v' = -u); no rule was found (square islands tie, so it may be rounding).
//  - packing: margin 0.0044 at the left / bottom, 0.0048 between islands (both measured), rows filled left to right (cube: 3 per row).
//    FITTED: the order of equal islands (cube: +Z, -Z, +Y, -Y, +X, -X, i.e. largest normal axis Z, Y, X, positive first), and the scale
//    s = 0.665 x n^0.033188 / sqrt(sum of island rectangle areas), n = number of islands (two constants through the two measured layouts:
//    one 8 x 8 island -> 0.665 wide, six 8 x 8 cube faces -> 0.2881 each). The cylinder / sphere layouts (mixed islands, some turned) are
//    NOT reproduced.
E68.UUV={limit:60,margin:.0044,gap:.0048,T:.665,alpha:.033188};
E68.uniqueUV=function(o){const P=ev(o),F=o.f;if(!P.length||!F.length)return null;const nf=F.length,D=E68.UUV;
 const nrm=l=>{let n=[0,0,0];for(let i=0;i<l.length;i++){const a=P[l[i]],b=P[l[(i+1)%l.length]];n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1])}return n};// area x 2 along the normal
 const pn=F.map(nrm),par=[...Array(nf).keys()],root=x=>{while(par[x]!==x)x=par[x]=par[par[x]];return x},sum=F.map((_,i)=>pn[i].slice()),unit=n=>{const L=Math.hypot(...n);return L>1e-15?n.map(x=>x/L):[0,1,0]};
 const ang=(a,b)=>{const A=unit(a),B=unit(b);return Math.acos(Math.max(-1,Math.min(1,A[0]*B[0]+A[1]*B[1]+A[2]*B[2])))*180/Math.PI};
 const E=new Map();F.forEach((l,fi)=>l.forEach((a,k)=>{const b=l[(k+1)%l.length],key=a<b?a+','+b:b+','+a;if(!E.has(key))E.set(key,{a:Math.min(a,b),b:Math.max(a,b),f:[]});E.get(key).f.push(fi)}));
 let ES=[...E.values()].filter(e=>e.f.length>1).sort((x,y)=>x.a-y.a||x.b-y.b);
 // neighbours in one plane first (same result as the ordered merge below, and quick on big meshes)
 ES.forEach(e=>{const r1=root(e.f[0]),r2=root(e.f[1]);if(r1!==r2&&ang(pn[e.f[0]],pn[e.f[1]])<1e-5&&ang(sum[r1],sum[r2])<1e-5){par[r2]=r1;sum[r1]=sum[r1].map((x,k)=>x+sum[r2][k])}});
 for(;;){let best=null;ES=ES.filter(e=>root(e.f[0])!==root(e.f[1]));for(const e of ES){const r1=root(e.f[0]),r2=root(e.f[1]);if(e.r1!==r1||e.r2!==r2||e.s1!==sum[r1]||e.s2!==sum[r2]){e.r1=r1;e.r2=r2;e.s1=sum[r1];e.s2=sum[r2];e.c=ang(sum[r1],sum[r2])}
   if(best===null||e.c<best.c-1e-9)best=e}
  if(!best||best.c>D.limit)break;const{r1,r2}=best;par[r2]=r1;sum[r1]=sum[r1].map((x,k)=>x+sum[r2][k])}
 const isl=new Map();F.forEach((_,i)=>{const r=root(i);if(!isl.has(r))isl.set(r,[]);isl.get(r).push(i)});
 const I=[...isl.values()].map(fs=>{const n=unit(fs.reduce((s,i)=>s.map((x,k)=>x+pn[i][k]),[0,0,0])),ax=[0,1,2].reduce((m,k)=>Math.abs(n[k])>Math.abs(n[m])+1e-12?k:m,0),
   a=ax===2?[1,0,0]:[0,0,1],d=a[0]*n[0]+a[1]*n[1]+a[2]*n[2],u=unit(a.map((x,k)=>-(x-d*n[k]))),v=[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]];
   const pts=new Map();fs.forEach(fi=>F[fi].forEach(i=>{if(!pts.has(i))pts.set(i,[P[i][0]*u[0]+P[i][1]*u[1]+P[i][2]*u[2],P[i][0]*v[0]+P[i][1]*v[1]+P[i][2]*v[2]])}));
   // smallest bounding rectangle over the hull's edge directions (no turn kept on a tie)
   const L=[...pts.values()],H=E68.hull(L),area=t=>{const c=Math.cos(t),s=Math.sin(t);let x0=1e30,x1=-1e30,y0=1e30,y1=-1e30;H.forEach(([x,y])=>{const X=x*c-y*s,Y=x*s+y*c;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)});return(x1-x0)*(y1-y0)};
   let t=0,At=area(0);for(let i=0;i<H.length;i++){const p=H[i],q=H[(i+1)%H.length];let g=Math.atan2(q[1]-p[1],q[0]-p[0]);g=((g%(Math.PI/2))+Math.PI/2)%(Math.PI/2);if(g<1e-9||Math.PI/2-g<1e-9)continue;const A=area(-g);if(A<At*(1-1e-9)-1e-12||(Math.abs(A-At)<=1e-9*At&&t!==0&&g<-t)){At=A;t=-g}}
   const c=Math.cos(t),s=Math.sin(t);pts.forEach((p,i)=>pts.set(i,[p[0]*c-p[1]*s,p[0]*s+p[1]*c]));let lo=[1e30,1e30],hi=[-1e30,-1e30];pts.forEach(p=>{for(let k=0;k<2;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k])}});
   return{fs,pts,lo,w:hi[0]-lo[0],h:hi[1]-lo[1],rank:(2-ax)*2+(n[ax]>=0?0:1),first:fs[0]}});
 const tot=I.reduce((s,q)=>s+q.w*q.h,0);if(!(tot>1e-15))return F.flatMap(l=>l.map(()=>[0,0,0]));
 const S=D.T*Math.pow(I.length,D.alpha)/Math.sqrt(tot);
 I.sort((a,b)=>(b.h-a.h>1e-9*Math.max(a.h,b.h,1e-12)?1:a.h-b.h>1e-9*Math.max(a.h,b.h,1e-12)?-1:0)||a.rank-b.rank||a.first-b.first);
 let x=D.margin,y=D.margin,rh=0;const at=new Map();I.forEach(q=>{const w=q.w*S,h=q.h*S;if(x>D.margin+1e-12&&x+w>1-D.margin+1e-12){y+=rh+D.gap;x=D.margin;rh=0}q.ox=x;q.oy=y;x+=w+D.gap;rh=Math.max(rh,h);q.fs.forEach(fi=>at.set(fi,q))});
 const r9=z=>Math.round(z*1e9)/1e9;return F.flatMap((l,fi)=>{const q=at.get(fi);return l.map(i=>{const p=q.pts.get(i);return[r9(q.ox+(p[0]-q.lo[0])*S),r9(q.oy+(p[1]-q.lo[1])*S),0]})})};
E68.hull=function(L){const p=L.map(q=>q.slice()).sort((a,b)=>a[0]-b[0]||a[1]-b[1]),cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);if(p.length<3)return p;
 const lo=[],up=[];for(const q of p){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],q)<=1e-12)lo.pop();lo.push(q)}for(let i=p.length-1;i>=0;i--){const q=p[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],q)<=1e-12)up.pop();up.push(q)}
 lo.pop();up.pop();return lo.concat(up)};
(()=>{const base=E41.uvs;E41.uvs=function(o,type){if(type!=='uniqueuv')return base.apply(this,arguments);return o&&o.kind==='polymsh'?E68.uniqueUV(o):null}})();
// ---------------------------------------------------------------- 4. Chain Preferred Axis: effector moved afterwards (m63.prefaxis.bone1.moveeff)
// Measured: 3-bone chain 0,0,0 -> 3,4,0 -> 6,4,0 -> 8,6,0, Chain Preferred Axis on bone1 with the null at 2,3,4, then the effector moved to 7,4,1:
// the first bone stays exactly where it was (53.1301) and bone1 / bone2 are solved as a two-bone chain from bone1's start: bone lengths kept, bone1's
// Z axis = the direction to the null with its part along start -> target removed (measured Z = (-1,-1,4)/sqrt 18), the joint bent to the same side
// as before (bone2 local rz +90). Built as that: when a solve of such a chain (preferred-axis null on the second-to-last bone, not the first) moves
// the bones before it, they are put back and the last two bones are solved this way. Longer tails, a target out of the two bones' reach (left to the
// earlier solver here), and why the earlier bones are kept, are NOT known: a best guess from one measurement.
E68.tail2=function(r,before,T){const B=r.chain.bones.map(byName),e=byName(r.chain.eff),k=B.length-2,b=B[k],c=B[k+1],nl=byName(b.chain.pref63);if(!nl)return;
 let moved=false;for(let i=0;i<k;i++){const s=before[i];if(s.rot.some((x,j)=>Math.abs(x-B[i].rot[j])>1e-9)||s.pos.some((x,j)=>Math.abs(x-B[i].pos[j])>1e-9))moved=true}
 if(!moved)return;const sw=()=>{for(let i=0;i<k;i++){const q={rot:B[i].rot,pos:B[i].pos,ge:B[i].ge},s=before[i];B[i].rot=s.rot;B[i].pos=s.pos;if(s.ge)B[i].ge=s.ge;before[i]=Object.assign({},s,q)}};sw();
 const S=gx19(b).pos,L1=b.chain.length,L2=c.chain.length,dv=V19.sub(T,S),D=Math.hypot(...dv);if(!(D>1e-9)||!(L1>0)||!(L2>0)||D>L1+L2||D<Math.abs(L1-L2))return sw();
 const d=V19.mul(dv,1/D),t=V19.sub(gx19(nl).pos,S),Z=V19.un(V19.sub(t,V19.mul(d,V19.dot(t,d))));if(!Z)return sw();
 const a=(L1*L1-L2*L2+D*D)/(2*D),h=Math.sqrt(Math.max(0,L1*L1-a*a)),w=V19.cr(Z,d),sg=before[k+1].rz>=0?1:-1;
 const J=V19.add(V19.add(S,V19.mul(d,a)),V19.mul(w,-sg*h)),X1=V19.un(V19.sub(J,S)),X2=V19.un(V19.sub(T,J));if(!X1||!X2)return sw();
 const M1=cols19(X1,V19.cr(Z,X1),Z),M2=cols19(X2,V19.cr(Z,X2),Z),pb=byName(b.parent),Mp=pb?gx19(pb).M:[[1,0,0],[0,1,0],[0,0,1]],nz=q=>q.map(x=>Math.abs(x)<1e-10?0:x);
 b.rot=nz(eulC19(mm19(tr19(Mp),M1),b.rot));c.rot=nz(eulC19(mm19(tr19(M1),M2),c.rot));
 for(let j=k;j<B.length;j++)B[j].ge=eulC19(gx19(B[j]).M,B[j].ge||B[j].rot);
 e.rot=nz(eulC19(mm19(tr19(gx19(r).M),M2),e.rot));e.ge=B[B.length-1].ge.slice();if(r.chain.st){r.chain.st.effRot=e.rot.slice();r.chain.st.shown=e.ge.slice()}};
(()=>{const base=solveChain14;solveChain14=function(root){let before=null,T=null;
 if(root&&root.chain&&root.chain.bones){const B=root.chain.bones.map(byName),e=byName(root.chain.eff);if(B.length>=3&&B.every(Boolean)&&e&&B[B.length-2].chain&&B[B.length-2].chain.pref63){
   before=B.map(b=>({rot:b.rot.slice(),pos:b.pos.slice(),ge:b.ge?b.ge.slice():null,rz:b.rot[2]}));T=gx19(e).pos.slice()}}
 const out=base.apply(this,arguments);if(before)E68.tail2(root,before,T);return out}})();
// ---------------------------------------------------------------- 5. Intersect Surfaces on curved cuts (best guess of the fit)
// Measured (m10.intersect.*, m62.intersect.*, m27.crv.IntersectSurfaces.sphere): the result is a cubic curve (one per piece of the cut) whose
// control points come from a fit within the operator's tolerances (fitpostol 0.01). What the measurements show, and is built here:
//  - with enough spans the data points are where the cut crosses the FIRST surface's U knot lines (V lines are not used: sphere cut through
//    its axis has 5 control points per quarter although 3 V lines cross it; sphere with 8 / 12 U spans cut by a plane:
//    11 / 15 control points = crossings + 1 closing point + 2); the cut runs along (first normal) x (second normal) and is split at the seams of
//    both surfaces' closed directions (a cut crossing one seam once is one curve from seam to seam) and where it touches a surface's border;
//  - the curve interpolates them with knots spaced by length along the cut (measured spans 3.04 for 45 degrees of a radius 3.873 circle) and
//    its end tangents are the cut's own (first control point offset 1.013 = span / 3);
//  - with few spans (4-span sphere: 18 control points, uneven knots) more points are added: built as a GUESS - a span whose curve strays more
//    than fitpostol (0.01) from the cut gets the cut's point at its middle length, repeated until every span is within it.
//  NOT reproduced: the measured data points are not exactly on the knot lines (tolerance-fit noise up to ~0.025), the grid-first case uses
//  other points (11 control points where the grid's knot lines give many more).
E68.ISX={N:12,tol:.01};
// (the sampling lines are placed off the knot lines, so that a cut lying exactly on a knot line still crosses the triangles properly)
E68.tess=function(o,N){const S=E63.srfOf(o.cp),W=world(o),ln=n=>{const r=[0];for(let i=1;i<=n*N;i++)r.push((i-.37)/N);r.push(n);return r},U=ln(S.nu),V=ln(S.nv),G=V.map(t=>U.map(s=>W(S.at(s,t))));return{S,W,G,U,V,nu:U.length-1,nv:V.length-1}};
E68.segTri=function(a,b,A,B,C){const e1=sub(B,A),e2=sub(C,A),d=sub(b,a),p=cross(d,e2),det=dot(e1,p);if(Math.abs(det)<1e-14)return null;const f=1/det,s=sub(a,A),u=f*dot(s,p);if(u<-1e-12||u>1+1e-12)return null;
 const q=cross(s,e1),v=f*dot(d,q);if(v<-1e-12||u+v>1+1e-12)return null;const t=f*dot(e2,q);if(t<-1e-12||t>1+1e-12)return null;return{t,u,v,p:a.map((x,k)=>x+d[k]*t)}};
E68.isect=function(o1,o2,whole){// whole: the cut itself (for Fillet Intersection), not split at seams / borders
 const ok=o=>o&&o.kind==='surfmsh'&&o.cp&&o.cp.nu&&o.cpSig===sig11(o.v)&&!o.cp.subs41;if(!ok(o1)||!ok(o2))return null;const N=E68.ISX.N,T1=E68.tess(o1,N),T2=E68.tess(o2,N);
 // the second surface's triangles (with their parameters) in a grid of cells
 const tri2=[];for(let j=0;j<T2.nv;j++)for(let i=0;i<T2.nu;i++){const q=(a,b)=>[T2.G[b][a],[T2.U[a],T2.V[b]]],a=q(i,j),b=q(i+1,j),c=q(i+1,j+1),d=q(i,j+1);tri2.push([a,b,c],[a,c,d])}
 const bb=T=>[0,1,2].map(k=>[Math.min(T[0][k],T[1][k],T[2][k]),Math.max(T[0][k],T[1][k],T[2][k])]),B2=tri2.map(T=>bb(T.map(x=>x[0])));let cz=0;B2.forEach(b=>{cz=Math.max(cz,b[0][1]-b[0][0],b[1][1]-b[1][0],b[2][1]-b[2][0])});cz=cz||1;
 const cell=new Map(),fl=x=>Math.floor(x/cz),over=(b,fn)=>{for(let x=fl(b[0][0]);x<=fl(b[0][1]);x++)for(let y=fl(b[1][0]);y<=fl(b[1][1]);y++)for(let z=fl(b[2][0]);z<=fl(b[2][1]);z++)fn(x+','+y+','+z)};
 B2.forEach((b,ti)=>over(b,k=>{if(!cell.has(k))cell.set(k,[]);cell.get(k).push(ti)}));
 const segs=[],lerp=(a,b,t)=>a.map((x,k)=>x+(b[k]-x)*t),bary=(T,u,v)=>[0,1].map(k=>T[0][1][k]*(1-u-v)+T[1][1][k]*u+T[2][1][k]*v);
 for(let j=0;j<T1.nv;j++)for(let i=0;i<T1.nu;i++){const q=(a,b)=>[T1.G[b][a],[T1.U[a],T1.V[b]]],P=[q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1)];
  for(const tr of [[P[0],P[1],P[2]],[P[0],P[2],P[3]]]){const A=tr.map(x=>x[0]),b=bb(A),cand=new Set();over(b,k=>(cell.get(k)||[]).forEach(t=>cand.add(t)));
   for(const ti of cand){const u=B2[ti];if([0,1,2].some(k=>b[k][0]>u[k][1]||b[k][1]<u[k][0]))continue;const T=tri2[ti],B=T.map(x=>x[0]),pts=[];
    for(let e=0;e<3;e++){const f=(e+1)%3,r=E68.segTri(A[e],A[f],B[0],B[1],B[2]);if(r)pts.push({p:r.p,st:lerp(tr[e][1],tr[f][1],r.t),st2:bary(T,r.u,r.v)})}
    for(let e=0;e<3;e++){const f=(e+1)%3,r=E68.segTri(B[e],B[f],A[0],A[1],A[2]);if(r)pts.push({p:r.p,st:bary(tr,r.u,r.v),st2:lerp(T[e][1],T[f][1],r.t)})}
    const U=[];pts.forEach(w=>{if(!U.some(z=>Math.hypot(...sub(z.p,w.p))<1e-9))U.push(w)});
    if(U.length===2){const nA=cross(sub(A[1],A[0]),sub(A[2],A[0])),nB=cross(sub(B[1],B[0]),sub(B[2],B[0]));U.forEach(w=>{w.nA=nA;w.nB=nB});segs.push(U)}}}}
 if(!segs.length)return null;
 // join the pieces: end points within 1e-6 are one node
 const nodes=[],h=new Map(),key=p=>p.map(x=>Math.floor(x/1e-4)),node=w=>{const k=key(w.p);for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++){const L=h.get((k[0]+dx)+','+(k[1]+dy)+','+(k[2]+dz));if(L)for(const n of L)if(Math.hypot(...sub(nodes[n].p,w.p))<1e-6)return n}
  const n=nodes.push(Object.assign({nb:[]},w))-1,kk=k.join(',');if(!h.has(kk))h.set(kk,[]);h.get(kk).push(n);return n};
 segs.forEach(([a,b])=>{const x=node(a),y=node(b);if(x===y||nodes[x].nb.includes(y))return;nodes[x].nb.push(y);nodes[y].nb.push(x)});
 if(nodes.some(n=>n.nb.length>2))return null;   // branching: a cut along the tessellation (on knot lines); not handled
 const used=new Set(),chains=[];const walk=s0=>{const c=[s0];used.add(s0);let cur=s0;for(;;){const nx=nodes[cur].nb.find(x=>!used.has(x));if(nx==null)return{c,closed:c.length>2&&nodes[cur].nb.includes(s0)};used.add(nx);c.push(nx);cur=nx}};
 for(const g of [1,2])nodes.forEach((n,i)=>{if(!used.has(i)&&n.nb.length===g)chains.push(walk(i))});
 const S1=T1.S,S2=T2.S,out=[],WR=[['s',S1.cu,S1.nu],['t',S1.cv,S1.nv],['s2',S2.cu,S2.nu],['t2',S2.cv,S2.nv]];
 for(const ch of chains){const pts=ch.c.map(i=>{const n=nodes[i];return{p:n.p,s:n.st[0],t:n.st[1],s2:n.st2[0],t2:n.st2[1],nA:n.nA,nB:n.nB}});if(pts.length<3)continue;
  if(ch.closed)pts.push(Object.assign({},pts[0]));
  if(dot(sub(pts[1].p,pts[0].p),cross(pts[0].nA,pts[0].nB))<0)pts.reverse();
  for(let k=1;k<pts.length;k++)WR.forEach(([c,cl,n])=>{if(!cl)return;while(pts[k][c]-pts[k-1][c]>n/2)pts[k][c]-=n;while(pts[k-1][c]-pts[k][c]>n/2)pts[k][c]+=n});
  pts[0].a=0;for(let k=1;k<pts.length;k++)pts[k].a=pts[k-1].a+Math.hypot(...sub(pts[k].p,pts[k-1].p));const L=pts[pts.length-1].a;if(!(L>1e-9))continue;
  // how fast the point moves per unit of a parameter: where that is under a tenth of the chain's largest (next to a pole), its lines are not counted
  const spd={};WR.forEach(([c,cl,n],w)=>{const S=w<2?S1:S2,W=(w<2?T1:T2).W,a=w<2?'s':'s2',b=w<2?'t':'t2',wr=(x,cl2,m)=>cl2?((x%m)+m)%m:Math.max(0,Math.min(m,x));
   spd[c]=pts.map(q=>{const s=wr(q[a],S.cu,S.nu),t=wr(q[b],S.cv,S.nv),h=1e-3,u=c===a,lo=u?[Math.max(0,s-h),t]:[s,Math.max(0,t-h)],hi=u?[Math.min(S.nu,s+h),t]:[s,Math.min(S.nv,t+h)];return Math.hypot(...sub(W(S.at(...hi)),W(S.at(...lo))))/((hi[0]-lo[0])+(hi[1]-lo[1]))});spd[c].max=Math.max(...spd[c])});
  const lines=(c,step)=>{const X=[],nr=k=>{const m=Math.round(pts[k][c]/step)*step;return Math.abs(pts[k][c]-m)<5e-3?m:null},along=new Set();
   for(let k=0;k<pts.length;){const m=nr(k);let e=k;while(m!==null&&e+1<pts.length&&nr(e+1)===m)e++;if(e>k&&pts[e].a-pts[k].a>.02*L)for(let q=k+1;q<=e;q++)along.add(q);k=e+1}// running along a line is not crossing it
   for(let k=1;k<pts.length;k++){const A=pts[k-1],B=pts[k];if(A[c]===B[c]||along.has(k)||Math.min(spd[c][k-1],spd[c][k])<.1*spd[c].max)continue;const lo=Math.min(A[c],B[c]),hi=Math.max(A[c],B[c]);
    for(let m=Math.ceil((lo-1e-12)/step)*step;m<=hi+1e-12;m+=step){const f=Math.max(0,Math.min(1,(m-A[c])/(B[c]-A[c])));if(f<=1e-12&&k>1)continue;X.push({a:A.a+(B.a-A.a)*f,p:lerp(A.p,B.p,f)})}}return X};
  let hold=null;if(whole){const D={L,at:null,tan:null,par:g=>{let k=1;while(k<pts.length-1&&pts[k].a<g)k++;const A=pts[k-1],B=pts[k],f=B.a>A.a?Math.max(0,Math.min(1,(g-A.a)/(B.a-A.a))):0;return['s','t','s2','t2'].map(c=>A[c]+(B[c]-A[c])*f)}};out.push({D});hold=D}
  const knotX=lines('s',1),cuts=[];WR.forEach(([c,cl,n],w)=>{if(cl)lines(c,n).forEach(x=>cuts.push({a:x.a,first:w<2}))});
  const near=L*5e-3;
  // the cut touching the border of either surface (sphere of radius 4 and the 8 x 8 grid at its middle: 4 touching points) also ends a piece there
  [['s',S1.cu,S1.nu,T1,'s','t'],['t',S1.cv,S1.nv,T1,'s','t'],['s2',S2.cu,S2.nu,T2,'s2','t2'],['t2',S2.cv,S2.nv,T2,'s2','t2']].forEach(([c,cl,n,T,cs_,ct])=>{if(cl)return;for(const end of [0,n]){let best=null;const flush=()=>{if(best&&best.d<E68.ISX.tol){// the touching point: the bottom of a parabola through the chain points 4 before and 4 after
     let g=best.a;const n1=pts.length-1,nb=j=>pts[ch.closed?((j%n1)+n1)%n1:Math.max(0,Math.min(n1,j))],v=q=>Math.abs(q[c]-end),da=q=>{let x=q.a-best.a;if(ch.closed){if(x>L/2)x-=L;if(x<-L/2)x+=L}return x},A=nb(best.k-4),B=nb(best.k+4),x=da(A),y=da(B),fa=v(A)-v(pts[best.k]),fb=v(B)-v(pts[best.k]),q=(fb/y-fa/x)/(y-x),l=fa/x-q*x;
     if(q>1e-9&&Math.abs(l/(2*q))<Math.max(-x,y))g=((g-l/(2*q))%L+L)%L;const kx=knotX.find(z=>Math.abs(z.a-g)<near);cuts.push({a:kx?kx.a:g})}best=null};
   pts.forEach((q,qk)=>{if(Math.abs(q[c]-end)>.1){flush();return}const wr=(x,cl2,m)=>cl2?((x%m)+m)%m:Math.max(0,Math.min(m,x)),Sx=T.S,s=c===cs_?end:wr(q[cs_],Sx.cu,Sx.nu),t=c===ct?end:wr(q[ct],Sx.cv,Sx.nv),d=Math.hypot(...sub(T.W(Sx.at(s,t)),q.p));if(!best||d<best.d)best={a:q.a,d,k:qk}});flush()}});
  const at=g=>{g=Math.max(0,Math.min(L,g));let lo=0,hi=pts.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(pts[m].a<=g)lo=m;else hi=m}const A=pts[lo],B=pts[hi];return lerp(A.p,B.p,B.a>A.a?(g-A.a)/(B.a-A.a):0)};
  const piece=(g0,len)=>{const loc=g=>ch.closed?((g-g0)%L+L)%L:g-g0,go=q=>at(ch.closed&&g0+q>L?g0+q-L:g0+q),P=[{a:0,p:at(g0)}];
   knotX.map(x=>({a:loc(x.a),p:x.p})).sort((x,y)=>x.a-y.a).forEach(x=>{if(x.a>near&&x.a<len-near&&x.a-P[P.length-1].a>near)P.push(x)});P.push({a:len,p:go(len)});return{pts:P,at:go,L:len,tan:q=>tan(ch.closed&&g0+q>L?g0+q-L:g0+q)}};
  // the cut's direction from the two surfaces' own normals (the facets of the search are up to 2 degrees off)
  const nrmAt=(T,s,t)=>{const S=T.S,wr=(x,cl2,m)=>cl2?((x%m)+m)%m:Math.max(0,Math.min(m,x)),h=1e-4;s=wr(s,S.cu,S.nu);t=wr(t,S.cv,S.nv);const s0=Math.max(0,s-h),s1=Math.min(S.nu,s+h),t0=Math.max(0,t-h),t1=Math.min(S.nv,t+h),f=(a,b)=>T.W(S.at(a,b));return un13(cross(sub(f(s1,t),f(s0,t)),sub(f(s,t1),f(s,t0))))};
  const tan=g=>{let k=1;while(k<pts.length-1&&pts[k].a<g)k++;const A=pts[k-1],B=pts[k],f=B.a>A.a?Math.max(0,Math.min(1,(g-A.a)/(B.a-A.a))):0,z=c=>A[c]+(B[c]-A[c])*f,ch0=un13(sub(B.p,A.p)),n1=nrmAt(T1,z('s'),z('t')),n2=nrmAt(T2,z('s2'),z('t2')),u=n1&&n2&&un13(cross(n1,n2));return u&&ch0&&dot(u,ch0)>.98?u:ch0||[1,0,0]};
  if(whole){hold.at=at;hold.tan=tan;continue}
  const U=[];cuts.sort((x,y)=>x.a-y.a).forEach(x=>{const y=U.find(q=>Math.abs(q.a-x.a)<near||(ch.closed&&Math.abs(Math.abs(q.a-x.a)-L)<near));if(!y)U.push(x);else if(x.first)y.first=true});
  if(ch.closed){if(!U.length)U.push({a:knotX.length?knotX.sort((x,y)=>x.a-y.a)[0].a:0,first:true});const st=Math.max(0,U.findIndex(x=>x.first)),O=U.slice(st).concat(U.slice(0,st)),here=[];
   O.forEach((x,i)=>{const len=O.length===1?L:((O[(i+1)%O.length].a-x.a)%L+L)%L,f=E68.fitCut(piece(x.a,len),O.length===1);if(f)here.push(f)});out.push(...here.reverse())}// (several pieces of a closed cut are listed last first: measured on two cases, sphere.sphere and gridy0)
  else{const V=[0].concat(U.map(x=>x.a).filter(g=>g>near&&g<L-near),[L]);for(let i=0;i+1<V.length;i++){const f=E68.fitCut(piece(V[i],V[i+1]-V[i]),false);if(f)out.push(f)}}}
 return out.length?out:null};
// cubic interpolation of data points at lengths a_k with the cut's end tangents (unit length per unit length), then refinement by tolerance
E68.fitCut=function(D,closed){let P=D.pts.slice();const T0=D.tan(0),T1=closed?T0:D.tan(D.L);
 let res=null;for(let it=0;it<8;it++){res=E68.interp(P,T0,T1);if(!res)return null;const add=[];
  for(let k=0;k+1<P.length;k++){let worst=0;for(let q=1;q<8;q++){const g=P[k].a+(P[k+1].a-P[k].a)*q/8;worst=Math.max(worst,Math.hypot(...sub(E68.deBoor(res.C,res.K,g),D.at(g))))}if(worst>E68.ISX.tol){const g=(P[k].a+P[k+1].a)/2;add.push({a:g,p:D.at(g)})}}
  if(!add.length)break;P=P.concat(add).sort((x,y)=>x.a-y.a)}
 return res};
E68.interp=function(P,T0,T1){const m=P.length-1;if(m<1)return null;const u=P.map(q=>q.a),K=[u[0],u[0],u[0],u[0],...u.slice(1,m),u[m],u[m],u[m],u[m]],n=m+3,C=new Array(n);
 C[0]=P[0].p.slice();C[n-1]=P[m].p.slice();C[1]=P[0].p.map((x,k)=>x+T0[k]*(u[1]-u[0])/3);C[n-2]=P[m].p.map((x,k)=>x-T1[k]*(u[m]-u[m-1])/3);
 if(m>1){const A=[],B=[];for(let k=1;k<m;k++){const N=i=>E68.N3(K,i,u[k]);A.push([...Array(m-1).keys()].map(i=>N(i+2)));B.push(P[k].p.map((x,q)=>x-N(0)*C[0][q]-N(1)*C[1][q]-N(n-2)*C[n-2][q]-N(n-1)*C[n-1][q]))}
  const X=E68.solve(A,B);if(!X)return null;X.forEach((x,k)=>C[k+2]=x)}
 return{C,K:K.slice(1,K.length-1)}};// knots as Softimage lists them (n + degree - 1 values)
E68.N3=function(K,i,t){const e=K[K.length-1],N=(i,p)=>{if(p===0)return t===e?(K[i]<K[i+1]&&K[i+1]===e?1:0):(K[i]<=t&&t<K[i+1]?1:0);const d1=K[i+p]-K[i],d2=K[i+p+1]-K[i+1];return(d1>0?(t-K[i])/d1*N(i,p-1):0)+(d2>0?(K[i+p+1]-t)/d2*N(i+1,p-1):0)};return N(i,3)};
E68.deBoor=function(C,Ko,t){const K=[Ko[0],...Ko,Ko[Ko.length-1]];let p=[0,0,0];for(let i=0;i<C.length;i++){if(t<K[i]||t>K[i+4])continue;const b=E68.N3(K,i,t);if(b)p=p.map((x,k)=>x+b*C[i][k])}return p};
E68.solve=function(A,B){const n=A.length,M=A.map((r,i)=>r.concat(B[i]));for(let c=0;c<n;c++){let pv=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[pv][c]))pv=r;if(Math.abs(M[pv][c])<1e-14)return null;[M[c],M[pv]]=[M[pv],M[c]];
  for(let r=0;r<n;r++){if(r===c)continue;const f=M[r][c]/M[c][c];if(f)for(let k=c;k<M[r].length;k++)M[r][k]-=f*M[c][k]}}return M.map((r,i)=>r.slice(n).map(x=>x/r[i]))};
E68.mkCut=function(fits){// one curve object; several pieces keep every control point in order in cp.subs68 (Softimage: one crvlist with sub-curves)
 const v=[],f=[];fits.forEach(F=>{const lo=F.K[0],hi=F.K[F.K.length-1],n=Math.max(8,(F.C.length-3)*4),l=[];for(let i=0;i<=n;i++)l.push(v.push(E68.deBoor(F.C,F.K,i===n?hi:lo+(hi-lo)*i/n))-1);f.push(l)});
 const o=add({kind:'crvlist',name:uniq('crvlist'),v,f,open:true}),S=fits.map(F=>({p:F.C,deg:3,closed:false,knots:F.K}));
 if(S.length===1){o.cp=S[0];o.cpSig=sig11(o.v)}else o.subs68=S;return o};
(()=>{const _c=cmd;cmd=function(P,label){const fn=_c.apply(this,arguments),n=String(label).toLowerCase().replace(/[. ]+$/,'').trim();if(!/Create > Curve$/.test(P)||n!=='intersect surfaces'||!fn)return fn;
 return()=>{const ms=sels.filter(isMesh),before=new Set(objs);let fits=null;
  // engine34's straight cut stays; the earlier code runs first and decides that (it also refuses very dense pairs: then the fit is made directly)
  fn();const o=sel,made=o&&!before.has(o)&&o.kind==='crvlist';if(ms.length!==2||(made&&o.cp&&o.cpSig===sig11(o.v)))return;
  fits=E68.isect(ms[0],ms[1]);if(!fits)return;if(made)objs.splice(objs.indexOf(o),1);else snap();const c=E68.mkCut(fits);setSel([c]);changed();
  say('Intersect Surfaces: '+fits.length+' cubic curve'+(fits.length>1?'s':'')+' fitted through the cut ('+fits.map(F=>F.C.length).join(' + ')+' control points; a best guess of Softimage\'s fit)')}}})();
// ---------------------------------------------------------------- 6. Weld Points: the number kept when the welded edges close a loop
// engine46 joins the welded points edge by edge, the second point's group going to the first's. FITTED to m10.weld.cube.p0123 (cube polygon
// [0,2,3,1], edges 0-2, 2-3, 3-1, 1-0, measured to keep 1): when the edge that closes a loop runs INTO the point kept so far, its first point is kept
// instead. This changes no other measured case; cube 0,1,4,5 (keeps 4 or 5, here 1) still has no rule.
E46.weld=function(v,f,ids){const S=[...new Set(ids)].filter(i=>i>=0&&i<v.length);if(S.length<2)return null;const inS=new Set(S),cnt=new Map(),key=(a,b)=>a<b?a+','+b:b+','+a;
 f.forEach(l=>l.forEach((a,k)=>{const q=key(a,l[(k+1)%l.length]);cnt.set(q,(cnt.get(q)||0)+1)}));
 const all=edges({v,f}).filter(e=>inS.has(e[0])&&inS.has(e[1])),inner=all.filter(e=>cnt.get(key(e[0],e[1]))>1),es=inner.length?inner:all;
 const tgt=es.length?[0,1,2].map(k=>es.reduce((s,e)=>s+(v[e[0]][k]+v[e[1]][k])/2,0)/es.length):[0,1,2].map(k=>S.reduce((s,i)=>s+v[i][k],0)/S.length);
 const par=new Map(S.map(s=>[s,s])),root=x=>{while(par.get(x)!==x)x=par.get(x);return x};
 es.forEach(([a,b])=>{const ra=root(a),rb=root(b);if(ra!==rb)par.set(rb,ra);else if(b===rb){const g=S.filter(x=>root(x)===b);g.forEach(x=>par.set(x,a))}});
 const size=new Map();S.forEach(s=>{const r=root(s);size.set(r,(size.get(r)||0)+1)});let keep=null;[...size.keys()].sort((x,y)=>x-y).forEach(r=>{if(keep===null||size.get(r)>size.get(keep))keep=r});
 const rest=S.filter(x=>x!==keep),r=E46.baseWeld(v,f,ids,rest.map(x=>[keep,x]));if(!r)return null;
 const dead=new Set(rest),idx=E37.compact(v.map((_,i)=>i),dead),at=idx.indexOf(keep);if(at>=0)r.v[at]=tgt;return r};
// ---------------------------------------------------------------- 7. Duplicate Polygons: numbering of the copies and walls next to a mesh border
// Measured (m58.dup.grid.*, m39.duplicate.grid.poly40): away from a border the copies are numbered in increasing old number and the walls follow the
// selection's outline round from its first edge. When k of the outline's edges are border edges of the mesh, the last k copies come first, the highest
// first (grid polygon 0, k 2: copies of 10,9,0,1; polygon 40, k 1: 55,45,46,54; polygons 40 and 41: 56,45,46,47,54,55), and the walls are moved
// round the same way (polygon 0: 9-0, 10-9, 0-1, 1-10). One rule for all eight measured grid cases; why it is so is not known.
(()=>{const base=E39.split;E39.split=function(v,f,ids,walls){const r=base.apply(this,arguments);if(!walls||!r||!r.outline)return r;
 const n0=v.length,cnt=new Map(),key=(a,b)=>Math.min(a,b)+'_'+Math.max(a,b);f.forEach(l=>l.forEach((a,i)=>{const k=key(a,l[(i+1)%l.length]);cnt.set(k,(cnt.get(k)||0)+1)}));
 const k=r.outline.filter(([a,b])=>cnt.get(key(a,b))===1).length,pull=l=>{const a=l.slice(),h=[];for(let i=0;i<k&&a.length;i++)h.push(a.pop());return h.concat(a)};
 const left=r.outline.map((e,i)=>i),loop=[];while(left.length){let i=left.shift();loop.push(i);for(;;){const j=left.findIndex(q=>r.outline[q][0]===r.outline[i][1]);if(j<0)break;i=left.splice(j,1)[0];loop.push(i)}}
 const ord=pull(loop),olds=[...r.cp.entries()].sort((a,b)=>a[1]-b[1]).map(e=>e[0]),neu=pull(olds),to=new Map();neu.forEach((a,i)=>to.set(r.cp.get(a),n0+i));
 const mp=i=>to.has(i)?to.get(i):i,v2=r.v.slice(),nw=r.f.length-r.outline.length;r.v.forEach((p,i)=>{v2[mp(i)]=p});const F=r.f.map(l=>l.map(mp));
 return{v:v2,f:F.slice(0,nw).concat(ord.map(i=>F[nw+i])),selOf:a=>mp(r.selOf(a)),restOf:a=>mp(r.restOf(a)),cp:new Map([...r.cp].map(([a,b])=>[a,mp(b)])),outline:ord.map(i=>r.outline[i])}}})();
// ---------------------------------------------------------------- 8. Dice Polygons: numbering of points and polygons, one rule
// Worked out from all 31 fresh Dice measurements without Disconnect Edges (topo.DicePolygons.*, dice22.* cube / grid / sphere, whole object and
// polygons, Grid-like and slice counts): every listed point and polygon is reproduced by number. On top of engine60's rule (the piece with corner 0
// stays in the slot, the other goes to the end; polygons taken from the highest number down):
//  - between planes of one axis the work list carries on: the two pieces of each polygon just cut (slot piece, new piece), in the order they were
//    cut, then the polygons not cut; each new axis starts again from the highest number down (polygon selection: the selected ones, then the pieces);
//  - a polygon's new points are made in corner order, but on a piece made by an earlier cut the closing edge (last corner - first) comes first;
//  - a new point is entered at once in the neighbour polygons too (selected or not); a corner lying on the plane is used as a cut point as it is.
E68.dice=function(v,f,ids,obj,runs,tol){v=v.slice();f=f.map(l=>l.slice());const nf0=f.length,dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],use=new Map(),reg=fi=>f[fi].forEach(a=>{if(!use.has(a))use.set(a,new Set());use.get(a).add(fi)});f.forEach((_,i)=>reg(i));
 const own=ids.slice().sort((a,b)=>b-a);let made=[];
 for(const{n,cs:C}of runs){let ord=obj?f.map((_,i)=>i).reverse():own.concat(made.slice().sort((a,b)=>b-a));
  for(const c of C){const d=a=>{const x=dot3(v[a],n)-c;return Math.abs(x)<tol?0:x},cut=new Map(),pairs=[],work=ord.filter(fi=>{const s=f[fi].map(d);return s.some(x=>x>0)&&s.some(x=>x<0)});
   for(const fi of work){const l0=f[fi].slice(),m=l0.length;let X=[];for(let i=0;i<m;i++)if(d(l0[i])*d(l0[(i+1)%m])<0)X.push([l0[i],l0[(i+1)%m]]);
    if(fi>=nf0&&X.length>1&&d(l0[m-1])*d(l0[0])<0)X.unshift(X.pop());
    for(const[a,b]of X){const da=d(a),t=da/(da-d(b)),p=v.push(v[a].map((x,k)=>x+(v[b][k]-x)*t))-1;use.set(p,new Set());
     for(const g of use.get(a)){const l=f[g],i=l.findIndex((x,j)=>(x===a&&l[(j+1)%l.length]===b)||(x===b&&l[(j+1)%l.length]===a));if(i>=0){l.splice(i+1,0,p);use.get(p).add(g)}}}}
   for(const fi of work){const l=f[fi],z=[];l.forEach((a,i)=>{if(d(a)===0)z.push(i)});if(z.length!==2)return null;const[i,j]=z;if(j-i<2||(i===0&&j===l.length-1))continue;
    const nw=l.slice(i+1,j+1).concat([l[i]]);l.slice(i+1,j).forEach(a=>use.get(a).delete(fi));f[fi]=l.slice(0,i+1).concat(l.slice(j));const k=f.push(nw)-1;reg(k);pairs.push(fi,k);made.push(k)}
   const done=new Set(pairs);ord=pairs.concat(ord.filter(x=>!done.has(x)))}}
 return{v,f}};
{const OPS=TOPO12.OPS,base=OPS.DicePolygons;
 OPS.DicePolygons=function(v,f,T,P){const Q=Object.assign({},TOPO16.DEFS.DicePolygons.start,P||{}),r0=base.apply(this,arguments);// the earlier code still runs first: it writes the Grid-like slice counts, and is kept where this part does not apply
  if(!r0||Q.disconnectedges===true||String(Q.disconnectedges)==='true'||(T.type!=='poly'&&T.type!=='obj'))return r0;
  const obj=T.type==='obj',ids=obj?f.map((_,i)=>i):T.ids,fr=obj?[[1,0,0],[0,1,0],[0,0,1]]:TOPO12.localFrame(v,f,ids),pts=[...new Set(ids.flatMap(i=>f[i]))],dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],style=+Q.style,
   axes=style===3?[0,1,2]:style===2?[0,2]:style===1?[0,1]:[0],tol=+Q.tolerance||1e-3,nb=[Q.nbslicesx,Q.nbslicesy,Q.nbslicesz].map(x=>Math.max(0,x|0)),grid=Q.gridlike===true||String(Q.gridlike)==='true',runs=[];
  axes.forEach(k=>{let lo=1e30,hi=-1e30;pts.forEach(a=>{const c=dot3(v[a],fr[k]);lo=Math.min(lo,c);hi=Math.max(hi,c)});const size=hi-lo,C=[];if(size<1e-9)return;
   if(grid){const g=Math.max(1e-6,+Q.gridsize||1),n=Math.floor(size/g+1e-9)+1;for(let i=0;i<n;i++)C.push((lo+hi)/2+(i-(n-1)/2)*g)}else for(let i=1;i<nb[k]+1;i++)C.push(lo+size*i/(nb[k]+1));
   runs.push({n:fr[k],cs:C.filter(c=>c>lo+tol&&c<hi-tol)})});
  return E68.dice(v,f,ids,obj,runs,tol)||r0}}
// ---------------------------------------------------------------- 9. Create > Surf. Mesh > Fillet Intersection (best guess)
// Measured (m27.gen.SurfaceFillet, m62.srffillet.*: two flat NURBS grids crossing at 90 degrees, Rad 0.1 / 0.5 / 1): a rolling-ball fillet on the side
// both surfaces' normals point to. Across: 3 control points - touching point on the second surface, corner, touching point on the first - with
// knots 0,0,2r,2r (a quarter circle); along the cut (direction first normal x second normal): a cubic whose inner knots are evenly spaced, 0.56 /
// 0.6667 / 0.8 for Rad 0.1 / 0.5 / 1, with odd short spans at the two ends.
// Built: the ball's centre is found from the surfaces themselves (so curved surfaces work too: NOT measured). FITTED: the inner spacing (8 + 4 Rad) / 15
// (exact on the three radii; the measured 2 x 2-span grids have 0.9333 instead) and floor(length / spacing) inner knots plus one near each end.
// GUESSED: where the even knots start (centred here; measured 0.5 / 0.1667 left at the ends for Rad 0.5), the end knots at 1/8 of the end gap, the
// corner's weight cos(half angle) (a true circle; the measurement does not list weights). Control points are stored in o.cp without weights: the drawn
// surface is the true arc, commands that read o.cp see the unweighted (slightly flatter) section.
E68.solveN=function(F,x){for(let it=0;it<30;it++){const f=F(x);if(Math.hypot(...f)<1e-10)return x;const h=1e-5,J=f.map(()=>[]);x.forEach((_,j)=>{const y=x.slice();y[j]+=h;const g=F(y);g.forEach((v,i)=>J[i][j]=(v-f[i])/h)});const d=E68.solve(J,f.map(v=>[-v]));if(!d)return null;let k=1;const m=Math.max(...d.map(q=>Math.abs(q[0])));if(m>.5)k=.5/m;x=x.map((v,i)=>v+d[i][0]*k)}return Math.hypot(...F(x))<1e-6?x:null};
E68.fillet=function(o1,o2,r){const fits=E68.isect(o1,o2,true);if(!fits)return null;const mk=o=>{const S=E63.srfOf(o.cp),W=world(o),cl=(x,c,n)=>c?((x%n)+n)%n:Math.max(0,Math.min(n,x)),at=(s,t)=>W(S.at(cl(s,S.cu,S.nu),cl(t,S.cv,S.nv))),h=1e-4;
   const N=(s,t)=>{const a=S.cu?s-h:Math.max(0,s-h),b=S.cu?s+h:Math.min(S.nu,s+h),c=S.cv?t-h:Math.max(0,t-h),d=S.cv?t+h:Math.min(S.nv,t+h);return un13(cross(sub(at(b,t),at(a,t)),sub(at(s,d),at(s,c))))||[0,1,0]};
   // past an open border the surface is carried on straight (the ball can touch just outside)
   const ext=(s,t)=>{const s0=cl(s,S.cu,S.nu),t0=cl(t,S.cv,S.nv),p=at(s,t),du=S.cu?0:s-s0,dv=S.cv?0:t-t0;if(!du&&!dv)return p;const a=Math.max(0,Math.min(S.nu-h,s0)),b=Math.max(0,Math.min(S.nv-h,t0)),Su=sub(at(a+h,t0),at(a,t0)).map(x=>x/h),Sv=sub(at(s0,b+h),at(s0,b)).map(x=>x/h);return p.map((x,k)=>x+du*Su[k]+dv*Sv[k])};return{at:ext,N}},A=mk(o1),B=mk(o2),out=[];
 for(const F of fits){const D=F.D,L=D.L,h=(8+4*r)/15,m=Math.max(1,Math.floor(L/h+1e-9)),e=(L-(m-1)*h)/2,K=[0,0,0,0];if(m>1||e<L/2){K.push(e/8);for(let i=0;i<m;i++)K.push(e+i*h);K.push(L-e/8)}else K.push(L/2);K.push(L,L,L,L);
  const n=K.length-4,G=[...Array(n).keys()].map(i=>i===n-1?L:i?(K[i+1]+K[i+2]+K[i+3])/3:0),rows=[];let x0=null;
  for(const g of G){const p=D.at(g),T=D.tan(g),q=D.par(g);const x=E68.solveN(x=>{const a=A.at(x[0],x[1]),na=A.N(x[0],x[1]),b=B.at(x[2],x[3]),nb=B.N(x[2],x[3]),c1=a.map((v,k)=>v+r*na[k]),c2=b.map((v,k)=>v+r*nb[k]);return[...sub(c1,c2),dot(sub(c1,p),T)]},q);if(!x)return null;
   const a=A.at(x[0],x[1]),b=B.at(x[2],x[3]),c=a.map((v,k)=>v+r*A.N(x[0],x[1])[k]),M=a.map((v,k)=>(v+b[k])/2),md=sub(M,c),mm=dot(md,md);if(mm<1e-12*r*r)return null;rows.push({b,k:c.map((v,k)=>v+md[k]*r*r/mm),a,w:Math.sqrt(mm)/r})}
  const Mx=G.map(g=>[...Array(n).keys()].map(i=>E68.N3(K,i,g))),X=E68.solve(Mx,rows.map(q=>[...q.b,...q.k.map(v=>v*q.w),...q.a,q.w]));if(!X)return null;
  out.push({K,L,R:X.map(x=>[x.slice(0,3),x.slice(3,6).map(v=>v/x[9]),x.slice(6,9)]),w:X.map(x=>x[9])})}
 return out};
E68.mkFillet=function(S,r){const F=S[0],n=F.R.length,Kv=F.K,at=(u,t)=>{const N=F.R.map((_,i)=>E68.N3(Kv,i,t)),b=[(1-u)*(1-u),2*u*(1-u),u*u];let p=[0,0,0],w=0;F.R.forEach((q,i)=>{if(!N[i])return;for(let k=0;k<3;k++){const c=N[i]*b[k]*(k===1?F.w[i]:1);w+=c;p=p.map((x,j)=>x+c*q[k][j])}});return p.map(x=>x/w)};
 const kn=[...new Set(Kv)],vs=[];kn.forEach((k,i)=>{vs.push(k);if(i+1<kn.length)vs.push((k+kn[i+1])/2)});const g=vs.map(t=>[0,.125,.25,.375,.5,.625,.75,.875,1].map(u=>at(u,t)));
 lastGrid=null;const o=add({kind:'surfmsh',name:uniq('surfmsh'),v:[],f:[]});setGrid(o,g,false,false);o.rest=o.v.map(p=>p.slice());
 o.cp={p:F.R.flat().map(p=>p.slice()),nu:3,nv:n,u:{deg:2,closed:false,knots:[0,0,2*r,2*r]},v:{deg:3,closed:false,knots:Kv.slice(1,-1)},w68:F.w.flatMap(w=>[1,w,1])};o.cpSig=sig11(o.v);dirty(o);return o};
(()=>{const _c=cmd;cmd=function(P,label){const fn=_c.apply(this,arguments);if(!/Create > Surf\. Mesh$/.test(P)||String(label).toLowerCase().replace(/[. ]+$/,'').trim()!=='fillet intersection'||!fn)return fn;
 return()=>{const g=sels.filter(o=>o.kind==='surfmsh'),r=.1,S=g.length===2?E68.fillet(g[0],g[1],r):null;if(!S)return fn();lastCmd=[P,label];snap();const os=S.map(F=>E68.mkFillet([F],r));setSel([os[0]]);changed();
  say('Fillet Intersection: '+os.map(o=>o.name+' (3 x '+o.cp.nv+' control points)').join(', ')+', radius '+r+' (a best guess of Softimage\'s rows)')}}})();
// ---------------------------------------------------------------- 10. Curve Net: three curved curves crossed by two straight lines
// Measured (m62.crvnet.curved3mid1 / curved3first / curved3.vfirst, m10.gen.CurveNet.*.curved): the result is a surface straight across the family that
// goes through the MIDDLE curve only. With v = 0, p, 1 for the three curves (p from the mean distance between paired control points: first - middle,
// middle - last; 0.5327 in curved3first) each control-point column is middle + (v - p) x D, D = the plain mean of its two chord slopes
// (middle - first) / p and (last - middle) / (1 - p). Gives every measured control point (3,1,2 high curves: heights 1.4301 / 0.6227, z -0.1398 /
// 3.8773). Across-knots 0..E: E = (sum of the two mean distances) / (mean control-polygon length of the FIRST TWO curves): fits 0.7808 (3 cases) and
// 0.7183; "first two" is a reading of those numbers (first and middle), not understood. Four or more curved curves: NOT measured, left as before.
(()=>{const base=E64.curveNet;E64.curveNet=function(A,B,kind){const W=c=>G11.world(c),st=c=>{const w=W(c);return w.deg===1&&w.p.length===2},poly=p=>p.reduce((s,q,i)=>i?s+Math.hypot(...sub(q,p[i-1])):0,0);
 const F=[A,B].find(g=>g.length===3&&!g.every(st)),O=F===A?B:A;if(!F||O.length!==2||!O.every(st))return base.apply(this,arguments);const c=F.map(W);
 if(c.some(q=>q.closed||q.deg!==c[0].deg||q.p.length!==c[0].p.length||JSON.stringify(q.knots||null)!==JSON.stringify(c[0].knots||null)))return base.apply(this,arguments);
 const dist=(a,b)=>a.p.reduce((s,p,i)=>s+Math.hypot(...sub(b.p[i],p)),0)/a.p.length,d0=dist(c[0],c[1]),d1=dist(c[1],c[2]);if(!(d0>1e-9&&d1>1e-9))return base.apply(this,arguments);
 const p=d0/(d0+d1),E=(d0+d1)/((poly(c[0].p)+poly(c[1].p))/2||1),row=v=>c[1].p.map((m,i)=>m.map((x,k)=>x+(v-p)*((x-c[0].p[i][k])/p+(c[2].p[i][k]-x)/(1-p))/2)),rows=[row(0),row(1)];
 const U={deg:c[0].deg,closed:false,knots:E64.norm(c[0].knots?c[0].knots.slice():NC11.knotsOpen(c[0].p.length,c[0].deg))},V={deg:1,closed:false,knots:[0,E]};
 if(kind==='polymsh'){const o=G11.make('polymsh','polymsh',rows,U,V);changed();return o}
 const o=add({kind:'surfmsh',name:uniq('surfmsh'),v:[],f:[]});G11.surf(o,rows,U,V);o.net64={a:A.map(c=>c.name),b:B.map(c=>c.name)};changed();return o};
 // the menu entry: with curved and straight curves selected, the straight ones are the other family (the pick order split them in half before)
 const _c=cmd;cmd=function(P,label){const f=_c.apply(this,arguments);if(!/^Create > (Surf|Poly)\. Mesh$/.test(P)||E39.cmdName(label)!=='curve net')return f;
  return()=>{const c=sels.filter(o=>o.kind==='crvlist'),s=o=>{const w=G11.world(o);return w.deg===1&&w.p.length===2},S=c.filter(s),C=c.filter(o=>!s(o));if(c.length!==5||S.length!==2||C.length!==3)return f&&f();
   snap();lastCmd=[P,label];const o=s(c[0])?E64.curveNet(S,C,/Poly/.test(P)?'polymsh':'surfmsh'):E64.curveNet(C,S,/Poly/.test(P)?'polymsh':'surfmsh');if(!o){undoS.pop();return f&&f()}say('Curve Net: '+o.name+' from '+C.map(x=>x.name).join(',')+' crossed by '+S.map(x=>x.name).join(','))}}})();
// ---------------------------------------------------------------- 11. Birail: the profile along climbing, turning and widening rails
// Worked out from gen5 / gen6.Birail.* and m62.birail.* (every NURBS control point of 11 rail / profile combinations, no fitted number): the profile
// is first turned (shortest turn) so that its chord lies along the first pair of rail points; after that it is NOT turned any more. In section j
// control point i goes to  A_j + t_i W_j + (|W_j| / |chord|) (p_i - t_i chord),  W_j = B_j - A_j, t_i = smoothstep(g_i), g_i the control point's knot
// average (0..1). (engine22 turned every section with its rail chord, which is the same only while the chord keeps its direction.)
// Snap off: no first turn and the end is not pulled to the second rail: A_j + k_j (p_i - p_0), k_j = W_j . chord / |chord|^2 - from ONE measurement
// (gen6.Birail.curved.arc.snap0, scale 0.5). A closed profile (circle) gives an unrelated 28-point shape in Softimage: not reproduced.
E68.birailRows=function(P,A,B,s0,u,lu,snap){if(snap===false)return A.p.map((ca,j)=>{const k=dot(sub(B.p[j],ca),u)/(lu*lu);return P.p.map(q=>ca.map((x,c)=>x+k*(q[c]-s0[c])))});const n=NC11.spans(P),g=G11.grev(P).map(x=>x/n),w0=sub(B.p[0],A.p[0]),l0=Math.hypot(...w0),un=u.map(x=>x/lu),d0=l0>1e-12?w0.map(x=>x/l0):un,R=G11.rot(un,d0);
 return A.p.map((ca,j)=>{const w=sub(B.p[j],ca),k=Math.hypot(...w)/lu;return P.p.map((q,i)=>{const t=g[i]*g[i]*(3-2*g[i]),o=sub(R(sub(q,s0)),d0.map(x=>x*lu*t));return ca.map((x,c)=>x+w[c]*t+k*o[c])})})};
(()=>{const{add:a3,sub:s3,mul:m3,dot:d3,len:l3}=TOPO16;
function compat(A,B){// re-express the rail with fewer control points on the other's layout (rails of the same layout are kept as they are)
 if(A.p.length===B.p.length&&A.deg===B.deg&&JSON.stringify(A.knots||null)===JSON.stringify(B.knots||null))return[A,B];
 const big=A.p.length>=B.p.length?A:B,small=big===A?B:A,g=G11.grev(big),n=NC11.spans(big),ns=NC11.spans(small);const p=g.map(t=>NC11.at(small,t/n*ns));const R={p,deg:big.deg,closed:big.closed,knots:big.knots};return big===A?[A,R]:[R,B]}
function rev(c){if(c.closed)return c;const K=c.knots;return{p:c.p.slice().reverse(),deg:c.deg,closed:false,knots:K?K.map(x=>K[K.length-1]-x).reverse():K}}
TOPO22.birail=function(kind,prof,railA,railB,opt){let P=G11.world(prof),A=G11.world(railA),B=G11.world(railB);const ends=c=>[NC11.at(c,0),NC11.at(c,NC11.spans(c))],[p0,p1]=ends(P),ea=ends(A),eb=ends(B),dist=(e,q)=>Math.min(l3(s3(e[0],q)),l3(s3(e[1],q)));
 const straight=dist(ea,p0)+dist(eb,p1)<=dist(ea,p1)+dist(eb,p0)+1e-9,qa=straight?p0:p1,qb=straight?p1:p0;
 if(l3(s3(ea[1],qa))<l3(s3(ea[0],qa))-1e-9)A=rev(A);if(l3(s3(eb[1],qb))<l3(s3(eb[0],qb))-1e-9)B=rev(B);if(!straight)P=rev(P);
 [A,B]=opt&&opt.fixk68?(E68.railPair(A,B)||compat(A,B)):compat(A,B);const s0=NC11.at(P,0),u=s3(NC11.at(P,NC11.spans(P)),s0),lu=l3(u)||1;
 const rows=opt&&opt.fixk68?E68.e2pRows(P,A,B,s0,u,lu):E68.birailRows(P,A,B,s0,u,lu,!(opt&&opt.snap!=null&&(opt.snap===false||String(opt.snap)==='False'||String(opt.snap)==='false'||+opt.snap===0)));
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
})();
// ---------------------------------------------------------------- 12. Extrusion - 2 Profiles (operator ExtrusionTwoProfiles)
// Worked out from m62.e2p.* and m10.gen.Extrusion2Profiles.*.forms (every listed control point, no fitted number). The FIRST curve is the shape that is
// moved, the THIRD curve the first rail (A), the SECOND curve the second rail (B). The shape is turned and sized once, so that its chord spans the first
// pair of rail points; then each end is carried by its own rail, turning with that rail's direction but not changing size, and the two are blended:
//   control point i in section j = (1 - t)(A_j + Ra_j (p_i - p_0)) + t (B_j + Rb_j (p_i - p_n)),   t = smoothstep(knot average of i),
// Ra / Rb = the turn of the rail's tangent from its start to the section (carried along the rail). The rails are put on one knot vector (union; a
// closed rail is opened at its start by knot insertion). Points of the mesh form that fall together are one point.
E68.railPair=function(A,B){const line=c=>c.deg===1&&!c.closed&&c.p.length===2;if(line(A)&&line(B))return null;if([A,B].some(c=>!line(c)&&c.deg!==3))return null;const S=new Set();
 [A,B].forEach(c=>{if(line(c))return;const n=NC11.spans(c);let k=[];if(c.closed||!c.knots)for(let i=1;i<n;i++)k.push(i/n);else{const e=c.knots[c.knots.length-1],s0=c.knots[0];k=[...new Set(c.knots)].filter(x=>x>s0&&x<e).map(x=>(x-s0)/(e-s0))}k.forEach(x=>S.add(+x.toFixed(9)))});
 const I=[...S].sort((a,b)=>a-b),K=[0,0,0,0,...I,1,1,1,1],n=K.length-4,g=[...Array(n).keys()].map(i=>i===n-1?1:(K[i+1]+K[i+2]+K[i+3])/3),M=g.map(t=>[...Array(n).keys()].map(i=>E68.N3(K,i,t)));
 const out=[A,B].map(c=>{const m=NC11.spans(c),X=E68.solve(M,g.map(t=>NC11.at(c,E68.spanAt(c,t))));return X&&{p:X,deg:3,closed:false,knots:K.slice(1,-1).map(x=>+(x*(I.length+1)).toFixed(9))}});return out[0]&&out[1]?out:null};
E68.spanAt=(c,t)=>t*NC11.spans(c);// a curve's parameter runs over its knot values, 0 to the last knot
E68.turns=function(c,g){const n=NC11.spans(c),T=t=>{const h=1e-4,a=Math.max(0,t-h),b=Math.min(1,t+h);return un13(sub(NC11.at(c,E68.spanAt(c,b)),NC11.at(c,E68.spanAt(c,a))))||[1,0,0]};let M=[[1,0,0],[0,1,0],[0,0,1]],t=0,u=T(0);const out=[];
 for(const x of g){const m=Math.max(1,Math.ceil((x-t)*n*8));for(let q=1;q<=m;q++){const w=T(t+(x-t)*q/m),r=G11.rot(u,w);M=M.map(row=>r(row));u=w}t=x;out.push(M)}return out};// M's rows are the turned axes
E68.e2pRows=function(P,A,B,s0,u,lu){const n=NC11.spans(P),t=G11.grev(P).map(x=>{const g=x/n;return g*g*(3-2*g)}),w0=sub(B.p[0],A.p[0]),l0=Math.hypot(...w0),un=u.map(x=>x/lu),d0=l0>1e-12?w0.map(x=>x/l0):un,Rt=G11.rot(un,d0),k=l0/lu,e1=NC11.at(P,n);
 const X0=P.p.map(q=>Rt(sub(q,s0)).map(x=>x*k)),X1=P.p.map(q=>Rt(sub(q,e1)).map(x=>x*k)),gv=c=>{const m=NC11.spans(c);return G11.grev(c).map(x=>x/m)},ga=gv(A),Ra=E68.turns(A,ga),Rb=E68.turns(B,gv(B)),ap=(M,x)=>[0,1,2].map(c=>x[0]*M[0][c]+x[1]*M[1][c]+x[2]*M[2][c]);
 return A.p.map((a,j)=>P.p.map((_,i)=>{const x=ap(Ra[j],X0[i]),y=ap(Rb[j],X1[i]);return a.map((v,c)=>(1-t[i])*(v+x[c])+t[i]*(B.p[j][c]+y[c]))}))};
E68.e2p=function(kind,c1,c2,c3){const o=TOPO22.birail(kind,c1,c3,c2,{fixk68:1});if(!o)return o;o.name=uniq(kind==='polymsh'?'polymsh':'surfmsh');
 if(kind==='polymsh'){const v=[],to=o.v.map(p=>{const i=v.findIndex(q=>Math.hypot(...sub(p,q))<1e-6);return i>=0?i:v.push(p)-1});if(v.length<o.v.length){o.v=v;o.f=o.f.map(l=>l.map(i=>to[i]).filter((x,i,a)=>x!==a[(i+a.length-1)%a.length])).filter(l=>l.length>2);dirty(o)}}changed();return o};
(()=>{const _c=cmd;cmd=function(P,label){const f=_c.apply(this,arguments);if(!/^Create > (Surf|Poly)\. Mesh$/.test(P)||!/^extrusion - 2 profiles/i.test(String(label).trim()))return f;
 return()=>{const c=sels.filter(o=>o.kind==='crvlist');if(c.length!==3)return f&&f();lastCmd=[P,label];snap();const o=E68.e2p(/Poly/.test(P)?'polymsh':'surfmsh',...c);if(!o)return;setSel([o]);say('Extrusion - 2 Profiles: '+c[0].name+' along '+c[2].name+' and '+c[1].name+' into '+o.name)}}})();
// ---------------------------------------------------------------- 13. Get > Primitive > Polygon Mesh > Soccer Ball (best guess)
// Measured (m27.prim.Mesh.SoccerBall): 542 points, 540 polygons, box about +-9.4; 100 points listed, no polygons. A hand-shaped ball (its radii vary by up
// to 0.07 between points that would be equal by symmetry), so it cannot be reproduced exactly. Built from the football pattern itself: 12 pentagon axes
// (one pair on Y, turned 18 degrees), 20 hexagons between them; every face = its centre, a ring of its corners and edge middles set in from the seam,
// and the seam ring: 32 + 180 + 180 + 60 + 90 points, 3 quads per face corner - the counts measured. FITTED: the angles from the pentagon axis
// (seam middle 13.52, seam corner 16.99, inner corners 16.53 and 17.28 / 1.69) and mean radii (seam 9.157 / 9.165, inner corners 9.372, centre 9.436).
// GUESSED (never listed): radii of the seam corners, inner edge middles and hexagon centres; the point and polygon order.
E68.ball=function(){const D=Math.PI/180,sm=(a,k)=>a.map(x=>x*k),ad=(...v)=>v.reduce((s,q)=>s.map((x,i)=>x+q[i])),A=[[0,1,0],[0,-1,0]],th=Math.atan(2);
 for(let k=0;k<5;k++){const a=(18+72*k)*D,b=[Math.sin(th)*Math.cos(a),Math.cos(th),Math.sin(th)*Math.sin(a)];A.push(b,sm(b,-1))}
 const nb=A.map((a,i)=>{const n=A.map((b,j)=>j).filter(j=>j!==i&&dot(a,A[j])>.3),e=un13(sub(A[n[0]],sm(a,dot(a,A[n[0]])))),f=cr13(a,e);return n.map(j=>[Math.atan2(dot(A[j],f),dot(A[j],e)),j]).sort((x,y)=>x[0]-y[0]).map(x=>x[1])});// counter-clockwise from outside
 const v=[],key=new Map(),put=(k,p,r)=>{if(!key.has(k))key.set(k,v.push(sm(un13(p),r))-1);return key.get(k)},dir=(i,j,t,ph)=>{const a=A[i],e=un13(sub(A[j],sm(a,dot(a,A[j])))),f=cr13(a,e),s=Math.sin(t*D);return ad(sm(a,Math.cos(t*D)),sm(e,s*Math.cos(ph*D)),sm(f,s*Math.sin(ph*D)))};
 const corner=(i,j)=>put('c'+i+'_'+j,dir(i,j,16.99,0),9.157),midP=(i,j,k)=>put('p'+i+'_'+Math.min(j,k)+'_'+Math.max(j,k),dir(i,j,13.52,36),9.157),midH=(i,j)=>put('h'+Math.min(i,j)+'_'+Math.max(i,j),ad(A[i],A[j]),9.165),f=[];
 const face=(id,cen,rc,S,N)=>{const c=put('o'+id,cen,rc),n=S.length;for(let k=0;k<n;k++){const p=(k+n-1)%n,I=N[k],Ip=N[p];// S[k]: [seam corner, seam middle after it]; N[k]: [inner corner, inner middle after it]
   f.push([c,Ip[1],I[0],I[1]],[Ip[1],S[p][1],S[k][0],I[0]],[I[0],S[k][0],S[k][1],I[1]])}};
 A.forEach((a,i)=>{const n=nb[i];face('p'+i,a,9.436,n.map((j,k)=>[corner(i,j),midP(i,j,n[(k+1)%5])]),n.map((j,k)=>[put('ip'+i+'_'+j,dir(i,j,16.53,0),9.379),put('iq'+i+'_'+k,dir(i,j,13.145,36),9.39)]))});
 A.forEach((a,i)=>nb[i].forEach((j,k)=>{const l=nb[i][(k+1)%5];if(i>j||i>l)return;const T=[i,j,l],S=[],N=[],id='x'+T.join('_');// hexagon between the pentagons i, j, l (counter-clockwise)
  T.forEach((p,q)=>{const x=T[(q+1)%3],y=T[(q+2)%3];// round the hexagon: seam p-y corner, along pentagon p's edge, corner towards x, then the hexagon-hexagon seam p-x
   S.push([corner(p,y),midP(p,x,y)],[corner(p,x),midH(p,x)]);N.push([put(id+'a'+q,dir(p,y,17.284,-1.69),9.368),put(id+'b'+q,dir(p,x,14.02,36),9.39)],[put(id+'c'+q,dir(p,x,17.284,1.69),9.368),put(id+'d'+q,ad(sm(un13(ad(A[p],A[x])),Math.cos(.5*D)),sm(un13(sub(A[y],sm(un13(ad(A[p],A[x])),dot(A[y],un13(ad(A[p],A[x])))))),Math.sin(.5*D))),9.39)])});
  face(id,ad(...T.map(q=>A[q])),9.42,S,N)}));
 // every polygon facing out
 f.forEach((l,i)=>{const n=cross(sub(v[l[1]],v[l[0]]),sub(v[l[2]],v[l[0]]));if(dot(n,v[l[0]])<0)f[i]=l.slice().reverse()});return{v,f}};
// engine67's own stand-in ball (same counts, another pose) gives way to this one, which was fitted to the listed points
if(typeof E67!=='undefined'&&E67.soccer)E67.soccer=()=>{const b=E68.ball();return[b.v,b.f]};
(()=>{const base=prim;prim=function(n,k){const before=new Set(objs),r=base.apply(this,arguments),o=sel;if(/^soccer ?ball$/i.test(String(n))&&o&&!before.has(o)&&o.kind==='polymsh'){const b=E68.ball();o.v=b.v;o.f=b.f;if(o.rest)o.rest=b.v.map(p=>p.slice());dirty(o);changed()}return r}})();
// ---------------------------------------------------------------- 14. Create Chain from Curve with constraints: the chain follows the curve (best guess)
// Measured once (m63.chaincrv.arc3cns.crv: Arc, 3 bones, the arc's last control point then moved up 2): the first bone stays, bone1 turns to -45.4172
// (from -45.3332), bone2 to -69.0354. The last target is the point of the CHANGED curve at the ORIGINAL curve's length (6.2831 of 7.6329: found to
// 0.0002). Built: the points of <curve>_crv sit at k x original length / bones along the curve as it is now, and every bone keeps its length and is
// aimed at the next of them. NOT explained: the middle target lies 0.012 further along than that (bone1 0.084 degree off, later joints 0.003).
E68.follow=()=>{for(const r of objs){const q=r.chain&&r.chain.role==='root'&&r.chain.follow68;if(!q)continue;const c=byName(q.curve),k=byName(q.crv);if(!c||c.kind!=='crvlist'||r.chain.bones.some(b=>!byName(b)))continue;
 const sg=JSON.stringify([c.pos,c.rot,c.scl,c.parent||0,cpOf11(c).p]);if(sg===q.sig)continue;q.sig=sg;const C=E63.curveLen(c),n=r.chain.bones.length,Q=[];for(let i=0;i<=n;i++)Q.push(C.at(q.len*i/n));
 const J=[Q[0]];for(let i=1;i<=n;i++){const a=J[i-1],u=un13(sub(Q[i],a))||[1,0,0],L=byName(r.chain.bones[i-1]).chain.length;J.push(a.map((x,j)=>x+u[j]*L))}
 if(!r.parent)r.pos=J[0].slice();rest19(r,J,r.rot);[r,...r.chain.bones.map(byName),byName(r.chain.eff)].forEach(o=>o&&dirty(o));if(k){const T=unworld20(k);k.v=Q.map(T);dirty(k)}}};
(()=>{const base=E63.chainFromCurve;E63.chainFromCurve=function(c,n,cns){const r=base.apply(this,arguments);if(r&&cns&&r.chain.bones.length>1){r.chain.follow68={curve:c.name,crv:c.name+'_crv',len:E63.curveLen(c).total,sig:JSON.stringify([c.pos,c.rot,c.scl,c.parent||0,cpOf11(c).p])}}return r};
 E41.chainFromCurve=(c,n,cns)=>E63.chainFromCurve(c,n,cns);const ch=changed;changed=function(){E68.follow();return ch.apply(this,arguments)}})();
// ---------------------------------------------------------------- 15. Deform by Cage (measured m27.deform2.byCage, m10.deform.byCage.*, m63.cage.*)
// Worked out from the 58-point sphere and 25-point grid under a moved cage cube (one corner moved in X, in Y, in X/Y/Z, the whole cage widened):
//  - the cage's polygons are cut into triangles from their first corner;
//  - each point is tied to EVERY cage triangle in its rest shape: the place of its projection in the triangle's plane (edge coordinates) and its height
//    above it. The moved triangle gives the point back at the same edge coordinates and the SAME height (not scaled) along the moved normal;
//  - the results are averaged with weights 1 / (d + 1)^4, d = the distance from the point to the rest triangle (the triangle itself, not its plane).
// The form 1 / (d + c)^p was fitted: p 3.9998 and c 0.9996 with every printed point within 0.00006, so p = 4 and c = 1 are taken as exact. They are
// presumably the Strength / Falloff starting values of the Automatic Cage Assignment (4 and 1): other values are NOT measured to act.
E68.triClosest=function(p,a,b,c){const ab=sub(b,a),ac=sub(c,a),ap=sub(p,a),d1=dot(ab,ap),d2=dot(ac,ap),at=(v,w)=>Math.hypot(...p.map((x,k)=>x-a[k]-v*ab[k]-w*ac[k]));if(d1<=0&&d2<=0)return at(0,0);
 const bp=sub(p,b),d3=dot(ab,bp),d4=dot(ac,bp);if(d3>=0&&d4<=d3)return at(1,0);const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0)return at(d1/(d1-d3),0);
 const cp=sub(p,c),d5=dot(ab,cp),d6=dot(ac,cp);if(d6>=0&&d5<=d6)return at(0,1);const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0)return at(0,d2/(d2-d6));
 const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0){const w=(d4-d3)/((d4-d3)+(d5-d6));return at(1-w,w)}const q=1/(va+vb+vc);return at(vb*q,vc*q)};
E68.cageBind=function(P,rest,T){return P.map(p=>{let s=0;const b=T.map(([i,j,k])=>{const a=rest[i],e=sub(rest[j],a),f=sub(rest[k],a),n=un13(cross(e,f)),o=sub(p,a);if(!n)return[0,0,0,0];const ee=dot(e,e),ff=dot(f,f),ef=dot(e,f),oe=dot(o,e),of=dot(o,f),D=ee*ff-ef*ef,w=Math.pow(E68.triClosest(p,rest[i],rest[j],rest[k])+1,-4);s+=w;return[(oe*ff-of*ef)/D,(of*ee-oe*ef)/D,dot(o,n),w]});b.forEach(q=>q[3]/=s);return b})};
E68.cageCache=new Map();
(()=>{const base=applyOp;applyOp=function(op,V0,o){if(!op||op.k!=='bycage'||!op.p||!op.p.rest)return base.apply(this,arguments);const c=byName(op.p.ref);if(!c||!c.f||!V0.length)return base.apply(this,arguments);const cur=ev(c).map(world(c)),rest=op.p.rest;if(cur.length!==rest.length)return V0;
 const T=c.f.flatMap(l=>l.slice(1,-1).map((_,i)=>[l[0],l[i+1],l[i+2]]));if(!T.length)return V0;const Wo=world(o),P=V0.map(Wo),sum=A=>A.reduce((s,q,i)=>s+q[0]*(i+1)+q[1]*(i*3+2)+q[2]*(i*7+3),0),key=o.name+'|'+op.p.ref+'|'+P.length+'|'+T.length+'|'+sum(P)+'|'+sum(rest);
 let B=E68.cageCache.get(key);if(!B){if(E68.cageCache.size>12)E68.cageCache.clear();B=E68.cageBind(P,rest,T);E68.cageCache.set(key,B)}
 const F=T.map(([i,j,k])=>{const a=cur[i],e=sub(cur[j],a),f=sub(cur[k],a);return[a,e,f,un13(cross(e,f))||[0,0,0]]}),toL=unworld20(o);
 return B.map(b=>{const q=[0,0,0];for(let t=0;t<F.length;t++){const[u,v,h,w]=b[t],[a,e,f,n]=F[t];for(let k=0;k<3;k++)q[k]+=w*(a[k]+u*e[k]+v*f[k]+h*n[k])}return toL(q)})}})();
