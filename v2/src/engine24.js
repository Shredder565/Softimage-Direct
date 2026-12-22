// engine24
// ---------------------------------------------------------------- round 24: the IK solver of chains of three or more bones, and the 3D chain
// Wraps engine19 (solveChain14 -> solveN19 / solve2_19).  What the original does (read in kinechain.dll, Skeleton Operator; only the rule is used here):
//  * Two solvers.  A 2D chain (Create2DSkeleton) is solved with ONE angle per joint (about the chain's normal); a 3D chain (Create3DSkeleton) with
//    three angles per joint (ball joints).  When the target lies in the chain's plane the extra angles of the 3D solver never move, so both reduce to
//    the same plane problem and differ only in their settings (below).
//  * Start: the preferred (rest) angles (solverangles=2: the current ones).  A joint whose angle is within 0.05 rad of 0 is bent to +-0.05 rad
//    (to the side of its sign, 0 counts as negative) - this is how a straight chain gets a side.  Then the whole chain is turned about the root
//    so that its tip lies on the line root -> target (the target is on +X of the solving frame).
//  * Target farther than the chain's length: straight chain (handled by engine19).  When the longest bone is longer than all the others together
//    a target nearer than (longest - the others) is pushed out to that distance.
//  * The iteration ("solve to goal g with tolerance t, depth k"): one least-squares step d(angles) = J+ (g - tip) (J+ = Moore-Penrose pseudo-inverse
//    of the 2 x n Jacobian of the tip; computed by Greville's method, which equals the usual pseudo-inverse here); if the tip then lies within t of g
//    the step is kept.  Otherwise the step is undone and the move is split in two: first solve to the midpoint of (tip, g) - with tolerance 2t in the
//    2D solver, t in the 3D one - reusing the same J+, then solve to g with t.  A step smaller than 1e-6 rad (2D) ends the solve where it stands.
//    Limits: depth 20 (2D) / 40 (3D), 1000 steps in all; when one is hit the solve stops where it stands (2D, and 3D at the step count) or the
//    chain keeps its previous pose (3D, depth).
//  * Tolerance: 2D chains 5e-5 x (sum of bone lengths); 3D chains 0.005 x (sum of bone lengths); a user threshold (defaultthreshold off) is used
//    as given.  This is why the effector stops 1e-4..6e-4 short on the 2D chains measured, and 0.02..0.06 short on the 3D one.
//  * A chain that is straight when the solve starts (tip within 0.0005 (2D) / 1e-5 (3D) of the full length) first approaches the target in
//    stages: goal = tip + 0.718 (target - tip), solved as above, repeated until within the tolerance; then the target itself.
//  * Results: local angles of bones after the first are written as they come out (not wrapped: -224.31 degrees was measured); the first bone's
//    angle is taken nearest to its preferred angle (198.36 measured), as engine19 already did.
// Not found: solver=1 (third solver, 180025fb0: the same halving iteration with 3-angle joints, depth 40, 500 steps, then a bounded optimiser
// (1800243c0: steepest-descent / active-set steps capped at 0.25 rad with a line search) that ends exactly on the target; the user threshold has
// no effect (ik24.solver1.*.t2 = default)).  Not reproduced: engine19's stand-in stays (2 of 6 targets match, the two nearest the rest pose).
// 3D chain: 4 of 5 chain3d stages; the last tip is 0.0048 off the root-target line in the original.
let CTX24=null;
function ikSolve24(L,th0,d,o){const n=L.length,tot=L.reduce((a,b)=>a+b,0),th=th0.slice();
 const tip=t=>{let a=0,x=0,y=0;for(let i=0;i<n;i++){a+=t[i];x+=L[i]*Math.cos(a);y+=L[i]*Math.sin(a)}return[x,y]};
 const jac=t=>{let a=0;const p=[[0,0]];for(let i=0;i<n;i++){a+=t[i];p.push([p[i][0]+L[i]*Math.cos(a),p[i][1]+L[i]*Math.sin(a)])}const E=p[n];return{E,J:p.slice(0,n).map(q=>[-(E[1]-q[1]),E[0]-q[0]])}};
 // pseudo-inverse of the 2 x n Jacobian (columns J[j]) times e
 const pinvMul=(J,e)=>{let A=0,B=0,C=0;J.forEach(c=>{A+=c[0]*c[0];B+=c[0]*c[1];C+=c[1]*c[1]});const det=A*C-B*B;
  if(Math.abs(det)>1e-14*Math.max(1,A*C)){const x=(C*e[0]-B*e[1])/det,y=(A*e[1]-B*e[0])/det;return J.map(c=>c[0]*x+c[1]*y)}
  const s=A+C;if(s<1e-300)return J.map(()=>0);const k=(J.reduce((t,c)=>t+(c[0]*e[0]+c[1]*e[1]),0))/s;  // rank one: project on the column direction
  const u=J.find(c=>Math.hypot(c[0],c[1])>1e-150)||[1,0],ul=Math.hypot(u[0],u[1]),w=[u[0]/ul,u[1]/ul],ew=e[0]*w[0]+e[1]*w[1];
  let q=0;J.forEach(c=>{const z=c[0]*w[0]+c[1]*w[1];q+=z*z});return J.map(c=>(c[0]*w[0]+c[1]*w[1])*ew/q)};
 // start: bend near-zero joints to +-0.05 rad, then turn the chain so its tip is on +X
 for(let i=o.fixFirst?0:1;i<n;i++)if(Math.abs(th[i])<0.05)th[i]=th[i]>0?0.05:-0.05;
 {const E=tip(th);th[0]-=Math.atan2(E[1],E[0])}
 // joint limits (2D solver, round 24b): lim[j] = [min, max] in the solving frame or null; w[j] = 1 - stiffness (stiffness above 0.8 counts as 0.8)
 const lim=o.lim,w=o.w,act=th.map(()=>true);
 const clampJ=(t,j)=>{const m=lim&&lim[j];if(!m)return t;const[a0,a1]=m;if(a0<a1)return t<a0?a0:t>a1?a1:t;return t};
 if(lim){for(let j=0;j<n;j++)th[j]=clampJ(th[j],j);
  // the tip turned onto the target line by joint 0; past its limit it stops 0.01 rad inside it and the next joints finish the turn, one by one
  const reaim=j=>{let a=0;const p=[[0,0]];for(let i=0;i<n;i++){a+=th[i];p.push([p[i][0]+L[i]*Math.cos(a),p[i][1]+L[i]*Math.sin(a)])}
   const E=p[n],q=p[j],dx=E[0]-q[0],dy=E[1]-q[1],r2=dx*dx+dy*dy-q[1]*q[1];if(r2<0)return false;
   let t=th[j]+Math.atan2(-q[1],Math.sqrt(r2))-Math.atan2(dy,dx);t=Math.atan2(Math.sin(t-th[j]),Math.cos(t-th[j]))+th[j];
   const m=lim[j];if(m&&m[0]<m[1]&&(t<m[0]||t>m[1])){th[j]=t<m[0]?m[0]+0.01:m[1]-0.01;return true}th[j]=t;return false};
  if(Math.abs(tip(th)[1])>1e-8&&reaim(0))for(let j=1;j<n&&Math.abs(tip(th)[1])>=1e-8;j++)reaim(j)}
 let dd=d;const mx=Math.max(...L);if(tot-mx<mx&&dd<=mx-(tot-mx))dd=mx-(tot-mx);
 const T=[dd,0],tol=o.tol,st={th,calls:0,P:null};
 const rec=(depth,recomp,g,t)=>{
  if(lim)for(let j=0;j<n;j++){const m=lim[j];if(!m||!act[j])continue;if(m[0]<m[1]&&!(m[0]<=st.th[j]-0.0087266&&st.th[j]+0.0087266<=m[1]))act[j]=false}
  st.calls++;if(st.calls>(o.maxcalls||1000))return 1;if(depth>o.maxdepth)return o.depthFail;
  const{E,J}=jac(st.th),idx=J.map((c,j)=>j).filter(j=>act[j]);if(recomp||!st.J)st.J=idx.map(j=>w?[J[j][0]*w[j],J[j][1]*w[j]]:J[j]);
  const dA=idx.length?pinvMul(st.J,[g[0]-E[0],g[1]-E[1]]):[],dt=st.th.map(()=>0);idx.forEach((j,k)=>dt[j]=dA[k]*(w&&!o.wNoStep?w[j]:1));
  const old=st.th.slice();st.th=st.th.map((x,i)=>x+dt[i]);if(lim)st.th=st.th.map((x,j)=>act[j]?clampJ(x,j):x);
  if(o.tinyStop&&Math.sqrt(dt.reduce((a,b)=>a+b*b,0))<1e-6)return 1;
  const E2=tip(st.th);if(Math.hypot(g[0]-E2[0],g[1]-E2[1])<=t)return 0;
  st.th=old;let r=rec(depth+1,!!o.midRecomp,[(E[0]+g[0])/2,(E[1]+g[1])/2],t*o.midf);if(r===0)r=rec(depth+1,true,g,t);return r};
 let E=tip(st.th),dist=Math.hypot(T[0]-E[0],T[1]-E[1]),r=0;
 if(o.straight&&dist>tol){
  for(;;){if(o.resetCalls)st.calls=0;const g=[0.282*E[0]+0.718*T[0],0.282*E[1]+0.718*T[1]];r=rec(0,true,g,tol);if(r)break;
   const E2=tip(st.th),mv=Math.hypot(E2[0]-E[0],E2[1]-E[1]);E=E2;dist=Math.hypot(T[0]-E[0],T[1]-E[1]);if(mv<1e-8||!(tol<dist))break}}
 if(r===0&&tol<dist){st.calls=0;r=rec(0,true,T,tol)}
 return{th:st.th,ok:r>=0}}
// The +-0.05 rad bend of near-zero joints is written into the preferred angles themselves when the solve starts from them (measured: a straight 3D
// chain reports prefrot 0,0,-2.8648 on both bones after its first move).  2D: every joint's Z; 3D: Z, when X, Y and Z are all within 0.05 rad.
function prefFix24(c,o){if(!c||+c.cfg.solverangles===2)return;c.root.chain.bones.map(byName).forEach(b=>{const j=b&&b.chain&&b.chain.joint;if(!j)return;
  const z=(+j.prefrotz||0)*D19,small=Math.abs(z)<0.05&&(c.dim!==3||(Math.abs((+j.prefrotx||0)*D19)<0.05&&Math.abs((+j.prefroty||0)*D19)<0.05));
  if(small)j.prefrotz=(z>0?0.05:-0.05)/D19})}
function fk24(L,th){const p=[[0,0]];let a=0;L.forEach((l,i)=>{a+=th[i];p.push([p[i][0]+l*Math.cos(a),p[i][1]+l*Math.sin(a)])});return p}
function ikOpts24(L){const c=CTX24,tot=L.reduce((a,b)=>a+b,0),cfg=c?c.cfg:CHAINP19,dim3=c&&c.dim===3,user=cfg.defaultthreshold===false||cfg.defaultthreshold==='False';
 const cur=c&&c.st&&(c.st.tipReal||c.st.tip)?V19.len(c.st.tipReal||c.st.tip):tot;
 return dim3?ikJoint3Opts24(c,L,{tol:user?Math.max(1e-9,+cfg.userthreshold):0.005*tot,maxdepth:40,depthFail:-1,midf:1,tinyStop:false,fixFirst:true,resetCalls:false,straight:Math.abs(tot-cur)<1e-5})
  :ikJointOpts24(c,L,{tol:user?Math.max(1e-9,+cfg.userthreshold):5e-5*tot,maxdepth:20,depthFail:1,midf:2,tinyStop:true,fixFirst:false,resetCalls:true,straight:Math.abs(tot-cur)<0.0005})}
// Stiffness of a 3D chain (kinechain.dll 18001c1f0 / 18001aed0; measured ik25.3d.joint0): Jacobian column of joint j scaled by w = 1 - stiffness
// (no 0.8 cap here) but the step is NOT scaled back; tolerance x 10; depth 100.  (Joint limits on a 3D chain changed nothing measurable: ik25.3d.joint1.)
function ikJoint3Opts24(c,L,o){if(!c)return o;const J=c.root.chain.bones.map(byName).map(b=>(b&&b.chain&&b.chain.joint)||JOINTP19),on=v=>v===true||/^(true|1|-1)$/i.test(String(v));
 if(!J.some(j=>on(j.stiffness_active)))return o;o.tol*=10;o.maxdepth=100;o.w=J.map(j=>1-(on(j.stiffness_active)?+j.stiffness||0:0));o.wNoStep=true;return o}
// Stiffness and joint limits of a 2D chain (kinechain.dll; measured ik24.joint0-3).  Either one: tolerance x (2 x bones), depth 80 (800 with
// stiffness), the midpoint half is solved with HALF the tolerance and a fresh Jacobian, the step count is not reset between approach stages.
//  stiffness (stiffness_active): column j of the Jacobian and the step of joint j are both scaled by w = 1 - stiffness (stiffness above 0.8 -> 0.8),
//    and the chain always approaches in 0.718 stages.
//  limits (rotlim_active, rotminz/rotmaxz): angles clamped after every step; a joint within 0.5 degree of a limit drops out of the solve for the rest
//    of it; the first joint's limits are in the root's frame (shifted by the target's direction here).
function ikJointOpts24(c,L,o){if(!c)return o;const bones=c.root.chain.bones.map(byName),J=bones.map(b=>(b&&b.chain&&b.chain.joint)||JOINTP19),on=v=>v===true||/^(true|1|-1)$/i.test(String(v));
 const stiff=J.some(j=>on(j.stiffness_active)),lims=J.some(j=>on(j.rotlim_active));if(!stiff&&!lims)return o;
 const n=L.length;o.tol*=2*n;o.maxdepth=stiff?800:80;o.midf=0.5;o.midRecomp=true;o.resetCalls=false;
 if(stiff){o.w=J.map(j=>{let s=on(j.stiffness_active)?+j.stiffness||0:0;if(s>0.8&&s!==1)s=0.8;return 1-s});o.straight=true}
 if(lims)o.lim=J.map((j,i)=>{if(!on(j.rotlim_active))return null;const a=i?0:(c.uAng||0);return[(+j.rotminz)*D19-a,(+j.rotmaxz)*D19-a]});
 return o}
{const _sN24=solveN19;solveN19=function(L,th0,d,s,tol,step){const c=CTX24;if(c&&+c.cfg.solver===1)return _sN24.apply(this,arguments);
  const tot=L.reduce((a,b)=>a+b,0);if(d>=tot-1e-12)return _sN24.apply(this,arguments);
  const o=ikOpts24(L);prefFix24(c,o);const r=ikSolve24(L,th0,d,o);let th=r.th;if(!r.ok)th=c&&c.st&&c.st.th&&c.st.th.length===L.length?c.st.th.slice():th0.slice();
  return{q:fk24(L,th),th,out:false}}}
{const _s2_24=solve2_19;solve2_19=function(L,d,s){const c=CTX24;if(!c||c.dim!==3||+c.cfg.solver===1)return _s2_24.apply(this,arguments);
  const tot=L[0]+L[1];if(d>=tot-1e-12||d<=Math.abs(L[0]-L[1])+1e-12)return _s2_24.apply(this,arguments);
  const bones=c.root.chain.bones.map(byName),start=+c.cfg.solverangles===2&&c.st&&c.st.th?c.st.th:bones.map(b=>(+b.chain.joint.prefrotz||0)*D19);
  const o=ikOpts24(L);prefFix24(c,o);const r=ikSolve24(L,start,d,o);let th=r.th;if(!r.ok)th=c.st&&c.st.th&&c.st.th.length===2?c.st.th.slice():start;
  return{q:fk24(L,th),th,wrap:true}}}
{const _sc24=solveChain14;solveChain14=function(root){const c=root&&root.chain;
  CTX24=c?{root,cfg:Object.assign({},CHAINP19,c.cfg||{}),st:c.st,dim:c.dim||2}:null;
  if(CTX24){const e=byName(c.eff),T=e&&c.st&&V19.len(V19.sub(e.pos,c.st.tip))>1e-9?e.pos:c.st&&c.st.T;if(T&&V19.len(T)>1e-9)CTX24.uAng=Math.atan2(T[1],T[0])}
  try{return _sc24.apply(this,arguments)}finally{CTX24=null}}}
// A target exactly on the root (round 24d, measured ik25.3d.axes*, ik25.2d.axes): the chain is solved toward the root along the root's X axis
// (the solving frame cannot be turned toward a zero target, so it stays the root's own).  A 3D chain folds to within its tolerance of the root
// (tip measured at (-0.0049, 0, 0) for bones 4 and 4) and the next one-axis set starts from that tip - this is the 0.0048 of ik2.chain3d.  A 2D
// chain folds flat along +X (measured bone 0, bone1 180 degrees).  Not on a chain that has never been solved (ik2.chain2.move8: no fold) - the
// engine19 rule (no move, effector shown on the tip) is kept there.  Only when the zero comes from setting ONE axis (the others taken from the tip,
// which in the original are then not exactly 0); a Translate to exactly (0,0,0) does not move the chain (ik24.3d.axisbyaxis).  2D chains: the fold
// was measured once (ik25.2d.axes) but MOVEEFF lines (ik3.unequal.*, ik3.onebone) keep engine19's rule, so 2D is left as it was.
{const _sc24b=solveChain14;solveChain14=function(root){const c=root&&root.chain,st=c&&c.st,eff=c&&byName(c.eff);
  if(st&&eff&&c.dim===3&&st.axisSet24&&V19.len(eff.pos)<1e-9&&V19.len(V19.sub(eff.pos,st.tipReal||st.tip))>1e-9)eff.pos=[2e-9,0,0];
  const moved=st&&eff&&V19.len(V19.sub(eff.pos,st.tip))>1e-9&&V19.len(eff.pos)>=1e-9;const r=_sc24b.apply(this,arguments);if(moved)st.solved24=true;return r}}
// A Translate of a 3D chain's effector always solves again, toward where the effector now is - also when the axis set did not change the shown
// position: the shown position is the tip, which stops short, so setting x, y, z one at a time re-aims at the tip and the shortfall grows
// (measured: the 3D chain at (2,0,0) stops 0.031 short where one solve stops 0.020 short).
{const _run24=run;run=function(text){const t=String(text).trim(),m=t.match(/^Translate\s*\(?\s*"([^"]+)"/i);
  if(m){const e=find13(m[1]),root=e&&e.chain&&e.chain.role==='eff'?chainOf19(e):null,st=root&&root.chain.dim===3&&root.chain.st;
   if(st&&st.tip){st.tipReal=st.tip.slice();st.tip=st.tip.map(x=>x+1e6);
    try{return _run24.apply(this,arguments)}finally{if(st.tipReal){if(V19.len(V19.sub(st.tip,st.tipReal))>1e5){if(V19.len(V19.sub(e.pos,st.tip))<1e-6)e.pos=st.tipReal.slice();st.tip=st.tipReal;refreshG19(root)}delete st.tipReal}}}}
  return _run24.apply(this,arguments)}}
// ---------------------------------------------------------------- round 24b (results4, ik24.* lines)
// * A 3D chain's first bone has chain type 2 (2D chains: 1).
{const _r24c=rest19;rest19=function(root){const r=_r24c.apply(this,arguments);const c=root.chain;if(c&&c.dim===3){const b=byName(c.bones[0]);if(b&&b.chain&&b.chain.joint)b.chain.joint.chntype=2}return r}}
// * userthreshold: 1e-5 and up are taken, 5e-6 and below refused (the setting keeps 0.01) (ik24.thr*, ik25.minthr*).
{const _run24d=run;run=function(text){const m=String(text).trim().match(/^SetValue\s*\(?\s*"[^"]*\.userthreshold"\s*,\s*([-\d.e+]+)/i);
  if(m&&+m[1]<1e-5)return say("userthreshold "+m[1]+" refused (smallest 0.00001)");return _run24d.apply(this,arguments)}}
// ---------------------------------------------------------------- round 24c: solver = 1 (kinechain.dll: 2D chains 18002ade0 + 180029c80, 3D chains 180025fb0 +
// 1800268a0 + 1800243c0; the line search 18002c0e0 / 180027900; the quasi-Newton update 18002cd70 / 180028b00).  Read for the rule only.
//  * It minimises f = |tip - target|^2 over the joint angles with a quasi-Newton method (inverse-Hessian estimate H, BFGS update, H starts as the
//    identity and is made positive definite through its Cholesky factor when needed), from the preferred angles (+-0.05 rad rule) turned so the tip
//    is on the target line.  Step d = -H g, cut to length 0.25; stop when |d| <= 1e-6, when max_i |g_i| max(|x_i|,1) / max(f,1) < 1e-6, or after
//    300 steps.  Each step is a backtracking line search (Armijo 1e-4; first cut quadratic, then cubic; never below 0.1 of the last try; minimum
//    step 1e-6 / max_i |d_i|/max(|x_i|,1)).
//  * 2D chains: no halving iteration first; the gradient is scaled by pi/90 (as if the angles were degrees: 2 (pi/180) J'(tip - target)); every
//    line-search result is taken.  The tolerance settings play no part (measured: ik24.solver1.*.t2 = default).
//  * 3D chains: first the halving iteration (tolerance 0.005 x chain length or the user threshold, midpoint with 2x the tolerance, depth 40, 500
//    steps), then the minimiser with gradient 2 J'(tip - target); a line-search result is kept only when f went down by more than 1e-14 (else H is
//    reset), it stops as soon as f < 1e-8 (keeping the angles from BEFORE that step), and entries of H below 1e-8 are set to 0.  (3D: not measured.)
//  Joint limits / stiffness with solver = 1 (its active-set part) are not done here.
function ikMin24(L,th,dd,mode,wts,bnd){const n=L.length,T=[dd,0];
 const fg=t=>{let a=0;const p=[[0,0]];for(let i=0;i<n;i++){a+=t[i];p.push([p[i][0]+L[i]*Math.cos(a),p[i][1]+L[i]*Math.sin(a)])}const E=p[n],e=[E[0]-T[0],E[1]-T[1]],gs=mode==='2d'?Math.PI/90:2;
  return{f:e[0]*e[0]+e[1]*e[1],g:p.slice(0,n).map((q,j)=>gs*(e[0]*(-(E[1]-q[1]))+e[1]*(E[0]-q[0]))*(wts?wts[j]:1))}};
 const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),mv=(M,v)=>M.map(r=>dot(r,v));
 const lnsrch=(x,f0,g,p,smax)=>{const slope=dot(g,p);if(slope>=0)return null;let test=0;p.forEach((pi,i)=>{test=Math.max(test,Math.abs(pi)/Math.max(Math.abs(x[i]),1))});
  const amin=1e-6/test;let alam=smax,alam2=0,f2=0;if(!(amin<=smax))return{xn:x.slice(),fn:f0,a:smax,none:true};
  for(let it=0;it<200;it++){const a=Math.min(alam,smax),xn=x.map((xi,i)=>xi+a*p[i]),fn=fg(xn).f;
   if(smax<alam||a<amin||fn<=f0+1e-4*a*slope)return{xn,fn,a};let tmp;
   if(a===smax)tmp=-slope/(2*(fn-f0-slope));
   else{const r1=fn-f0-a*slope,r2=f2-f0-alam2*slope,A=(r1/(a*a)-r2/(alam2*alam2))/(a-alam2),B=(-alam2*r1/(a*a)+a*r2/(alam2*alam2))/(a-alam2);
    if(A===0)tmp=-slope/(2*B);else{const disc=B*B-3*A*slope;tmp=disc<0?0.5*a:B<=0?(-B+Math.sqrt(disc))/(3*A):-slope/(B+Math.sqrt(disc))}
    if(tmp>smax)tmp=smax}
   alam2=a;f2=fn;alam=Math.max(tmp,0.1*a)}return null};
 const cholfix=H=>{const Lm=H.map(r=>r.map(()=>0));let ok=true;
  for(let j=0;j<n;j++)for(let i=j;i<n;i++){let s=H[i][j];for(let k=0;k<j;k++)s-=Lm[i][k]*Lm[j][k];
   if(i===j){if(s<0){ok=false;s=1}Lm[j][j]=Math.sqrt(s)}else Lm[i][j]=Math.abs(Lm[j][j])>=1e-8?s/Lm[j][j]:0}
  return ok?H:Lm.map(r=>Lm.map(q=>dot(r,q)))};
 // bounds (joint limits, 2D solver = 1): active set of variables held on a bound; H is projected so they do not move
 const act=th.map(()=>0);    // 0 free, -1 on the lower bound, +1 on the upper bound
 const fix=(H,v)=>{const h=H.map(r=>r[v]),hv=h[v];const H2=H.map((r,i)=>r.map((x,j)=>hv>1e-300?x-h[i]*h[j]/hv:x));H2[v]=H2[v].map(()=>0);H2.forEach(r=>r[v]=0);return H2};
 let H=th.map((_,i)=>th.map((_,j)=>i===j?1:0));
 if(bnd){th=th.map((x,v)=>{const b=bnd[v];if(!b)return x;if(x<=b[0]+1e-8){act[v]=-1;return b[0]}if(x>=b[1]-1e-8){act[v]=1;return b[1]}return x});act.forEach((s,v)=>{if(s)H=fix(H,v)})}
 let{f:f0,g}=fg(th),xn=th.slice(),fn=f0;
 for(let k=0;k<300;k++){H=cholfix(H);let d=mv(H,g).map(x=>-x);const nd=Math.hypot(...d);if(nd>0.25)d=d.map(x=>x*0.25/nd);const ndc=Math.min(nd,0.25);
  // multipliers of the held variables: release the one the descent pushes hardest away from its bound
  let rel=-1,lam=0;act.forEach((s,v)=>{if(!s)return;const l=s<0?-g[v]:g[v];if(l>lam){lam=l;rel=v}});
  if(ndc<=1e-6&&rel<0)return th;
  if(rel>=0&&!(lam*0.5<ndc)){act[rel]=0;H[rel][rel]=1;k--;continue}
  let smax=1,hit=-1;if(bnd)d.forEach((dv,v)=>{const b=bnd[v];if(!b||act[v]||Math.abs(dv)<1e-8)return;const t=((dv<0?b[0]:b[1])-th[v])/dv;if(t>=0&&t<smax){smax=t;hit=v}});
  const r=lnsrch(th,f0,g,d,smax);if(r){xn=r.xn;fn=r.fn}else fn=f0;
  let y,s=xn.map((x,i)=>x-th[i]),imp=true;
  if(mode==='2d'){th=xn.slice();const q=fg(th);y=q.g.map((x,i)=>x-g[i]);g=q.g;f0=fn}
  else{if(Math.abs(fn)<1e-8)return th;imp=fn<f0&&Math.abs(f0-fn)>1e-14;if(imp){th=xn.slice();const q=fg(th);y=q.g.map((x,i)=>x-g[i]);g=q.g;f0=fn}}
  if(hit>=0&&r&&!r.none&&Math.abs(r.a-smax)<1e-8){act[hit]=d[hit]<0?-1:1;th[hit]=d[hit]<0?bnd[hit][0]:bnd[hit][1];H=fix(H,hit);continue}
  let test=0;g.forEach((gi,i)=>{test=Math.max(test,Math.abs(gi)*Math.max(Math.abs(th[i]),1))});if(test/Math.max(mode==='2d'?f0:fn,1)<1e-6)return th;
  if(!imp){H=th.map((_,i)=>th.map((_,j)=>i===j?1:0));continue}
  const Hy=mv(H,y),fac=dot(y,s),fae=dot(y,Hy),u=s.map((x,i)=>x/fac-Hy[i]/fae);
  H=H.map((row,i)=>row.map((h,j)=>{let v=h+s[i]*s[j]/fac-Hy[i]*Hy[j]/fae+fae*u[i]*u[j];if(mode!=='2d'&&Math.abs(v)<1e-8)v=0;return v}))}
 return th}
function ikSolve1_24(L,th0,d,c){const n=L.length,tot=L.reduce((a,b)=>a+b,0),th=th0.slice(),dim3=c&&c.dim===3;
 for(let i=0;i<n;i++)if(Math.abs(th[i])<0.05)th[i]=th[i]>0?0.05:-0.05;
 {let a=0,x=0,y=0;for(let i=0;i<n;i++){a+=th[i];x+=L[i]*Math.cos(a);y+=L[i]*Math.sin(a)}th[0]-=Math.atan2(y,x)}
 let dd=d;const mx=Math.max(...L);if(tot-mx<mx&&dd<=mx-(tot-mx))dd=mx-(tot-mx);
 const on=v=>v===true||/^(true|1|-1)$/i.test(String(v)),JJ=c?c.root.chain.bones.map(byName).map(b=>(b&&b.chain&&b.chain.joint)||JOINTP19):[];
 const wts=JJ.some(j=>on(j.stiffness_active))?JJ.map(j=>1-(on(j.stiffness_active)?+j.stiffness||0:0)):null;  // stiffness: gradient of joint j x (1 - stiffness) (18002ccc0, 18002b820)
 // joint limits: bounds on the angles (rotminz/rotmaxz; the first joint's measured in the solving frame - ik25.solver1.joint2 stopped at 50 degrees from the target line)
 const bnd=JJ.some(j=>on(j.rotlim_active))?JJ.map(j=>on(j.rotlim_active)?[(+j.rotminz)*D19,(+j.rotmaxz)*D19]:null):null;
 if(!dim3)return ikMin24(L,th,dd,'2d',wts,bnd);
 const cfg=c.cfg,user=cfg.defaultthreshold===false||cfg.defaultthreshold==='False',cur=c.st&&(c.st.tipReal||c.st.tip)?V19.len(c.st.tipReal||c.st.tip):tot;
 const r=ikSolve24(L,th,d,{tol:user?Math.max(1e-9,+cfg.userthreshold):0.005*tot,maxdepth:40,depthFail:-1,midf:2,tinyStop:false,fixFirst:true,resetCalls:false,straight:Math.abs(tot-cur)<0.0005,maxcalls:500});
 return ikMin24(L,r.th,dd,'3d')}
{const _sN24c=solveN19;solveN19=function(L,th0,d,s,tol,step){const c=CTX24;if(!c||+c.cfg.solver!==1)return _sN24c.apply(this,arguments);
  const tot=L.reduce((a,b)=>a+b,0);if(d>=tot-1e-12)return _sN24c.apply(this,arguments);
  prefFix24(c,{});const th=ikSolve1_24(L,th0,d,c);return{q:fk24(L,th),th,out:false}}}
{const _s2_24c=solve2_19;solve2_19=function(L,d,s){const c=CTX24;if(!c||c.dim!==3||+c.cfg.solver!==1)return _s2_24c.apply(this,arguments);
  const tot=L[0]+L[1];if(d>=tot-1e-12||d<=Math.abs(L[0]-L[1])+1e-12)return _s2_24c.apply(this,arguments);
  const bones=c.root.chain.bones.map(byName),start=+c.cfg.solverangles===2&&c.st&&c.st.th?c.st.th:bones.map(b=>(+b.chain.joint.prefrotz||0)*D19);
  prefFix24(c,{});const th=ikSolve1_24(L,start,d,c);return{q:fk24(L,th),th,wrap:true}}}
// (round 24d) marks a Translate that sets only some axes of a chain effector (see the root rule above)
{const _run24ax=run;run=function(text){const t=String(text).trim(),m=t.match(/^Translate\s*\(?\s*"([^"]+)"\s*,([^,]*),([^,]*),([^,]*),(.*)$/i);
  const e=m&&find13(m[1]),root=e&&e.chain&&e.chain.role==='eff'?chainOf19(e):null,st=root&&root.chain.st;
  if(st)st.axisSet24=/siAbsolute/i.test(m[5])&&[m[2],m[3],m[4]].some(x=>!x.trim());
  try{return _run24ax.apply(this,arguments)}finally{if(st)st.axisSet24=false}}}
