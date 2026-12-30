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
