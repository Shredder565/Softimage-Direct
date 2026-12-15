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
// Not found: solver=1 (a third solver in the same file with its own Jacobian, not read) keeps engine19's stand-in.  3D chain: 4 of 5 measured stages
// match with the rules here plus the two Translate rules at the end of this file; the last one's tip is 0.0048 off the root-target line in the
// original and on it here (equal bones keep the tip on the line in this model) - see next_tests.py.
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
 let dd=d;const mx=Math.max(...L);if(tot-mx<mx&&dd<=mx-(tot-mx))dd=mx-(tot-mx);
 const T=[dd,0],tol=o.tol,st={th,calls:0,P:null};
 const rec=(depth,recomp,g,t)=>{st.calls++;if(st.calls>1000)return 1;if(depth>o.maxdepth)return o.depthFail;
  const{E,J}=jac(st.th);if(recomp||!st.J)st.J=J;const dt=pinvMul(st.J,[g[0]-E[0],g[1]-E[1]]),old=st.th.slice();st.th=st.th.map((x,i)=>x+dt[i]);
  if(o.tinyStop&&Math.sqrt(dt.reduce((a,b)=>a+b*b,0))<1e-6)return 1;
  const E2=tip(st.th);if(Math.hypot(g[0]-E2[0],g[1]-E2[1])<=t)return 0;
  st.th=old;let r=rec(depth+1,false,[(E[0]+g[0])/2,(E[1]+g[1])/2],t*o.midf);if(r===0)r=rec(depth+1,true,g,t);return r};
 let E=tip(st.th),dist=Math.hypot(T[0]-E[0],T[1]-E[1]),r=0;
 if(o.straight&&dist>tol){
  for(;;){if(o.resetCalls)st.calls=0;const g=[0.282*E[0]+0.718*T[0],0.282*E[1]+0.718*T[1]];r=rec(0,true,g,tol);if(r)break;
   const E2=tip(st.th),mv=Math.hypot(E2[0]-E[0],E2[1]-E[1]);E=E2;dist=Math.hypot(T[0]-E[0],T[1]-E[1]);if(mv<1e-8||!(tol<dist))break}}
 if(r===0&&tol<dist){st.calls=0;r=rec(0,true,T,tol)}
 return{th:st.th,ok:r>=0}}
function fk24(L,th){const p=[[0,0]];let a=0;L.forEach((l,i)=>{a+=th[i];p.push([p[i][0]+l*Math.cos(a),p[i][1]+l*Math.sin(a)])});return p}
function ikOpts24(L){const c=CTX24,tot=L.reduce((a,b)=>a+b,0),cfg=c?c.cfg:CHAINP19,dim3=c&&c.dim===3,user=cfg.defaultthreshold===false||cfg.defaultthreshold==='False';
 const cur=c&&c.st&&(c.st.tipReal||c.st.tip)?V19.len(c.st.tipReal||c.st.tip):tot;
 return dim3?{tol:user?Math.max(1e-9,+cfg.userthreshold):0.005*tot,maxdepth:40,depthFail:-1,midf:1,tinyStop:false,fixFirst:true,resetCalls:false,straight:Math.abs(tot-cur)<1e-5}
  :{tol:user?Math.max(1e-9,+cfg.userthreshold):5e-5*tot,maxdepth:20,depthFail:1,midf:2,tinyStop:true,fixFirst:false,resetCalls:true,straight:Math.abs(tot-cur)<0.0005}}
{const _sN24=solveN19;solveN19=function(L,th0,d,s,tol,step){const c=CTX24;if(c&&+c.cfg.solver===1)return _sN24.apply(this,arguments);
  const tot=L.reduce((a,b)=>a+b,0);if(d>=tot-1e-12)return _sN24.apply(this,arguments);
  const o=ikOpts24(L),r=ikSolve24(L,th0,d,o);let th=r.th;if(!r.ok)th=c&&c.st&&c.st.th&&c.st.th.length===L.length?c.st.th.slice():th0.slice();
  return{q:fk24(L,th),th,out:false}}}
{const _s2_24=solve2_19;solve2_19=function(L,d,s){const c=CTX24;if(!c||c.dim!==3||+c.cfg.solver===1)return _s2_24.apply(this,arguments);
  const tot=L[0]+L[1];if(d>=tot-1e-12||d<=Math.abs(L[0]-L[1])+1e-12)return _s2_24.apply(this,arguments);
  const bones=c.root.chain.bones.map(byName),start=+c.cfg.solverangles===2&&c.st&&c.st.th?c.st.th:bones.map(b=>(+b.chain.joint.prefrotz||0)*D19);
  const o=ikOpts24(L),r=ikSolve24(L,start,d,o);let th=r.th;if(!r.ok)th=c.st&&c.st.th&&c.st.th.length===2?c.st.th.slice():start;
  return{q:fk24(L,th),th,wrap:true}}}
{const _sc24=solveChain14;solveChain14=function(root){const c=root&&root.chain;
  CTX24=c?{root,cfg:Object.assign({},CHAINP19,c.cfg||{}),st:c.st,dim:c.dim||2}:null;
  try{return _sc24.apply(this,arguments)}finally{CTX24=null}}}
// A target exactly on the root: the solver gives up (no move).  2D chains: the effector is shown back on the tip (engine19; measured in ik3.onebone,
// ik3.unequal.*).  3D chain: the effector stays on the root (measured once: the 3D chain moved one axis at a time (2,0,0) -> (0,0,0) -> (0,5,0) ->
// (0,5,5) ends with the tip at x = -0.0048; had the effector gone back to the tip, the next moves would have kept x = 1.97).
{const _sc24b=solveChain14;solveChain14=function(root){const c=root&&root.chain,st=c&&c.st,eff=c&&byName(c.eff);
  if(c&&c.dim===3&&st&&eff&&V19.len(eff.pos)<1e-9&&V19.len(V19.sub(eff.pos,st.tip))>1e-9){st.T=eff.pos.slice();st.tip=eff.pos.slice();refreshG19(root);return}
  return _sc24b.apply(this,arguments)}}
// A Translate of a 3D chain's effector always solves again, toward where the effector now is - also when the axis set did not change the shown
// position: the shown position is the tip, which stops short, so setting x, y, z one at a time re-aims at the tip and the shortfall grows
// (measured: the 3D chain at (2,0,0) stops 0.031 short where one solve stops 0.020 short).
{const _run24=run;run=function(text){const t=String(text).trim(),m=t.match(/^Translate\s*\(?\s*"([^"]+)"/i);
  if(m){const e=find13(m[1]),root=e&&e.chain&&e.chain.role==='eff'?chainOf19(e):null,st=root&&root.chain.dim===3&&root.chain.st;
   if(st&&st.tip){st.tipReal=st.tip.slice();st.tip=st.tip.map(x=>x+1e6);
    try{return _run24.apply(this,arguments)}finally{if(st.tipReal){if(V19.len(V19.sub(st.tip,st.tipReal))>1e5)st.tip=st.tipReal;delete st.tipReal}}}}
  return _run24.apply(this,arguments)}}
