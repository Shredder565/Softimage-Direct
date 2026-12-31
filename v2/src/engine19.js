// engine19
// ---------------------------------------------------------------- round 19: chains and inverse kinematics, second pass (measured: results3 ik2.* / ik3.*, 94 lines)
// Works with engine20 (pos / rot / scl of an object are LOCAL to its parent): root -> bone -> bone1 -> ..., effector child of the root.
// What the measurements showed (corrections to engine14's notes are marked *):
//  * Create2DSkeleton(rx,ry,rz, ex,ey,ez, nx,ny,nz, type): the three "normal" numbers end up as the ROOT'S ROTATION in degrees (normal 0,0,1 gives a root
//    turned 1 degree about Z); the bone is aimed at the end point with no roll (local rotation 0, ry, rz relative to its parent).  AppendBone puts the root
//    rotation back to 0 and aims every bone again the same way.  The normal has NO effect on solving.  Create3DSkeleton with ten numbers is refused
//    (Type mismatch); with six it makes the same chain.
//  * The plane of the chain: n = the ROOT'S Z axis with its part along the root->effector direction u removed (the joint's preferred axis prefx/y/z has no
//    measured effect, set by hand or relative to the root).  When u lies on the root's Z axis: n = u x (root's Y axis).
//    resplane=2: n = u x up (up = upx,upy,upz, global, or in the root's frame with upvct_relroot).  resplane=1 behaves as 0 here (no up-vector object).
//    roll (first bone's joint): n is turned by roll degrees about u.
//  * Bend side: decided by the second bone's preferred rotation prefrotz (its rest angle): > 0 puts the joint on the -(n x u) side, otherwise on +(n x u).
//    A chain drawn bent keeps its own side through every move (also moves to the other side of the root or out of the plane).
//  * Target nearer than |L1-L2|: folded flat, first bone along u, effector put at (L1-L2) u (behind the root when L1<L2).  Out of reach: straight, effector
//    put back on the tip.  Target on the root: last direction kept.  One bone: aims at the target, effector put on the tip.
//  * The effector is a child of the root, so moving / turning / scaling the root carries the solved chain with it (the bones scale too).
//  * Effector rotation: copies the last bone while effori is on; a Rotate of the effector is then ignored but its shown rotation is kept as the effector's
//    own one, which it shows when effori is switched off.
//  * Three bones and more (aim + least-change rule, found from the fresh-chain lines): the shape depends ONLY on the distance d to the target
//    (targets 7,3 / 7,-3 / -7,3 give the same bend); a small change of d moves the joints by the plain least-squares (pseudo-inverse) step of the
//    local angles, a sideways move only turns the whole chain.  So the rule is: start from the preferred (rest) angles every time, turn the chain to face
//    the target, and walk d from the rest reach to the target with least-squares steps, turning to face the target before every step.
//    The original's step size is NOT known; steps of 0.06 here (best fit) land within 0.001 of most measured joints, worse for folds past 180 degrees
//    (up to 0.03) and for chains that start straight (no first-order move exists; a small bend of 0.05 rad is given first: up to 0.6 degrees off).
//    Local angles of 3+ bone chains are not wrapped (198.36 was measured), those of two-bone chains are.
// Global angles: of the two sets for one rotation the smaller one is reported (sum of |angles|); at Y=+-90 X and Z share the turn equally.
// Joint settings (roll, resplane, prefrot..) act at the next move of the effector (setting roll alone moved nothing); effori acts at once.
// Not measured (chosen here): solver=1 and user thresholds only tighten the stopping tolerance; solverangles=2 starts from the current angles;
// a 3D chain (Create3DSkeleton) uses the same rules (the measured 3D chain stops 0.02-0.06 short of its targets; that rule was not found).
const V19={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cr:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(a[0],a[1],a[2]),un:a=>{const L=Math.hypot(a[0],a[1],a[2]);return L>1e-12?[a[0]/L,a[1]/L,a[2]/L]:null}};
const D19=Math.PI/180;
// rotation matrix (rows; columns = images of X, Y, Z) of X-then-Y-then-Z angles in degrees, as engine20's R20
const R19=r=>{const[a,b,c]=r.map(x=>x*D19),ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cc=Math.cos(c),sc=Math.sin(c);
 return[[cc*cb,cc*sb*sa-sc*ca,cc*sb*ca+sc*sa],[sc*cb,sc*sb*sa+cc*ca,sc*sb*ca-cc*sa],[-sb,cb*sa,cb*ca]]};
const mm19=(A,B)=>A.map(r=>[0,1,2].map(j=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j])),tr19=A=>[0,1,2].map(i=>[0,1,2].map(j=>A[j][i])),mv19=(M,p)=>M.map(r=>r[0]*p[0]+r[1]*p[1]+r[2]*p[2]);
const cols19=(x,y,z)=>[[x[0],y[0],z[0]],[x[1],y[1],z[1]],[x[2],y[2],z[2]]];
const w180_19=x=>{let y=((x+180)%360+360)%360-180;if(Math.abs(y+180)<1e-9)y=180;return Math.abs(y)<1e-10?0:y};
const wpi19=x=>Math.atan2(Math.sin(x),Math.cos(x));
// angles of a rotation matrix; of the two (or, at Y = +-90, the many) sets of angles:
// (measured: of the two sets the one with the smaller angles, e.g. 90,-104.4479,0 rather than -90,-75.5521,180, and 90,-38.6822,-90 rather than
// -90,-141.3178,90; at Y=+-90 the X and Z angles share the turn equally: 0.5,-90,0.5 and 45,-90,45)
function eulC19(M){const prev=[0,0,0];const sb=Math.max(-1,Math.min(1,-M[2][0])),b=Math.asin(sb);let out;
 if(Math.abs(Math.cos(b))>1e-7){const a=Math.atan2(M[2][1],M[2][2]),c=Math.atan2(M[1][0],M[0][0]),s1=[a,b,c],s2=[a+Math.PI,Math.PI-b,c+Math.PI].map(wpi19),
   dist=s=>s.reduce((t,x,k)=>t+Math.abs(wpi19(x-prev[k])),0);out=dist(s2)<dist(s1)-1e-9?s2:s1}
 else if(sb<0){const S=Math.atan2(-M[0][1],M[1][1]);out=[S/2,-Math.PI/2,S/2]}
 else{const E=Math.atan2(M[0][1],M[1][1]);out=[E/2,Math.PI/2,-E/2]}
 return out.map(x=>w180_19(x/D19))}
// global transform of an object (engine20's shear-free one when present)
const gx19=o=>typeof gx20==='function'?gx20(o):{pos:o.pos.slice(),M:R19(o.rot),scl:o.scl.slice()};
const JOINTP19={prefx:0,prefy:0,prefz:1,prefrotx:0,prefroty:0,prefrotz:0,rotlim_active:false,rotminx:-180,rotminy:-180,rotminz:-180,rotmaxx:180,rotmaxy:180,rotmaxz:180,
 pseudoroot_active:false,pseudoroot_behavior:0,resplane:0,roll:0,prefrotx_as_roll:false,upx:0,upy:1,upz:0,upvct_relroot:false,pref_relroot:false,chntype:0,stiffness:0,stiffness_active:false};
const CHAINP19={solver:0,effori:true,effori_offx:0,effori_offy:0,effori_offz:0,solverangles:1,forceik:false,blendik:1,muteikop:false,effori_blend:1,effori_link:false,userthreshold:0.01,defaultthreshold:true,ghostfkik:0};
const chainOf19=o=>{if(!o||!o.chain)return null;const r=o.chain.role==='root'?o:byName(o.chain.root);return r&&r.chain?r:null};
// ---------------------------------------------------------------- rest pose: J = global joint places (root first, tip last), rootRot = the root's rotation
function rest19(root,J,rootRot){const c=root.chain,bones=c.bones.map(byName),eff=byName(c.eff);root.rot=rootRot.slice();const G=gx19(root),sc=G.scl[0]||1;let Mp=G.M;
 c.cfg=Object.assign({},CHAINP19,c.cfg||{});
 bones.forEach((b,i)=>{const dW=V19.sub(J[i+1],J[i]),L=V19.len(dW),dl=V19.un(mv19(tr19(Mp),dW))||[1,0,0],by=-Math.asin(Math.max(-1,Math.min(1,dl[2])))/D19,
   cz=Math.hypot(dl[0],dl[1])<1e-12?0:Math.atan2(dl[1],dl[0])/D19,rot=[0,by,cz].map(x=>Math.abs(x)<1e-10?0:x);
  b.pos=i?[bones[i-1].chain.length,0,0]:mv19(tr19(G.M),V19.sub(J[0],G.pos)).map(x=>x/sc);b.rot=rot;b.scl=[1,1,1];b.chain.length=L/sc;b.v=[[0,0,0],[L/sc,0,0]];b.f=[[0,1]];
  b.chain.joint=Object.assign({},JOINTP19,b.chain.joint||{},{prefrotx:rot[0],prefroty:rot[1],prefrotz:rot[2],chntype:i?0:1});
  Mp=mm19(Mp,R19(rot));b.ge=eulC19(Mp,i?bones[i-1].ge:root.rot)});
 const last=bones[bones.length-1];eff.pos=mv19(tr19(G.M),V19.sub(J[J.length-1],G.pos)).map(x=>x/sc);eff.rot=eulC19(mm19(tr19(G.M),Mp),[0,0,0]);eff.scl=[1,1,1];eff.ge=last.ge.slice();
 c.st={T:eff.pos.slice(),tip:eff.pos.slice(),u:null,th:null,effRot:eff.rot.slice(),own:eff.ge.slice(),shown:eff.ge.slice(),dirty:false};c.rest=true}
// global joint places of a chain as it stands
function joints19(root){const c=root.chain;return[...c.bones.map(n=>gx19(byName(n)).pos),gx19(byName(c.eff)).pos]}
// ---------------------------------------------------------------- the solvers, in a flat frame: target at (d,0); returns joint places q and local angles th
function solve2_19(L,d,s){const[a,b]=L;let q1,q2;
 if(d>=a+b-1e-12){q1=[a,0];q2=[a+b,0]}else if(d<=Math.abs(a-b)+1e-12){q1=[a,0];q2=[a-b,0]}
 else{const c=Math.max(-1,Math.min(1,(a*a+d*d-b*b)/(2*a*d)));q1=[a*c,a*Math.sqrt(1-c*c)*s];q2=[d,0]}
 const t0=Math.atan2(q1[1],q1[0]),t1=Math.atan2(q2[1]-q1[1],q2[0]-q1[0]);return{q:[[0,0],q1,q2],th:[t0,wpi19(t1-t0)],wrap:true}}
function fk19(L,th){const p=[[0,0]];let a=0;L.forEach((l,i)=>{a+=th[i];p.push([p[i][0]+l*Math.cos(a),p[i][1]+l*Math.sin(a)])});return p}
function solveN19(L,th0,d,s,tol,step){const n=L.length,th=th0.slice(),tot=L.reduce((x,y)=>x+y,0);
 if(d>=tot-1e-12){const t=th.map(()=>0);return{q:fk19(L,t),th:t,out:true}}
 const aim=()=>{const p=fk19(L,th)[n];th[0]-=Math.atan2(p[1],p[0])};
 const newton=g=>{aim();const p=fk19(L,th),e=[g-p[n][0],-p[n][1]],J=[];for(let j=0;j<n;j++)J.push([-(p[n][1]-p[j][1]),p[n][0]-p[j][0]]);
  let A=0,B=0,C=0;J.forEach(c=>{A+=c[0]*c[0];B+=c[0]*c[1];C+=c[1]*c[1]});const det=A*C-B*B;if(Math.abs(det)<1e-18)return;
  const x=(C*e[0]-B*e[1])/det,y=(A*e[1]-B*e[0])/det;J.forEach((c,j)=>{th[j]+=c[0]*x+c[1]*y})};
 if(Math.hypot(...fk19(L,th)[n])>tot-1e-6)for(let i=1;i<n;i++)th[i]-=0.05*s;      // a straight chain has no first-order way in: bend it a little to its side
 aim();const d0=Math.hypot(...fk19(L,th)[n]),K=Math.max(1,Math.ceil(Math.abs(d-d0)/step));
 for(let k=1;k<=K;k++)newton(d0+(d-d0)*k/K);
 for(let i=0;i<60;i++){aim();const p=fk19(L,th)[n];if(Math.hypot(d-p[0],p[1])<tol)break;newton(d)}
 aim();return{q:fk19(L,th),th,out:false}}
// ---------------------------------------------------------------- solving one chain (called on every change; only works when the target or a setting changed)
function solveChain14(root){const c=root.chain;if(!c||!c.st)return;const bones=(c.bones||[]).map(byName),eff=byName(c.eff);if(!eff||!bones.length||bones.some(b=>!b||!b.chain))return;
 const st=c.st,cfg=c.cfg=Object.assign({},CHAINP19,c.cfg||{}),n=bones.length,L=bones.map(b=>b.chain.length),G=gx19(root);
 // a Rotate of the effector: ignored while it copies the last bone (its shown rotation becomes its own), kept as its own rotation otherwise
 if(st.effRot&&V19.len(V19.sub(eff.rot,st.effRot))>1e-9){st.own=cfg.effori?st.shown.slice():eulC19(gx19(eff).M,st.shown);st.dirty=true}
 const moved=V19.len(V19.sub(eff.pos,st.tip))>1e-9;
 if(!moved&&!st.dirty){refreshG19(root);return}
 const T=moved?eff.pos.slice():st.T.slice(),d=V19.len(T),j0=bones[0].chain.joint||JOINTP19;
 if(d<1e-9){eff.pos=st.tip.slice();refreshG19(root);return}
 let u=d>1e-9?V19.mul(T,1/d):st.u||V19.un(st.tip)||[1,0,0],nn=null;
 if(+j0.resplane===2){const up=[+j0.upx,+j0.upy,+j0.upz],upl=j0.upvct_relroot?up:mv19(tr19(G.M),up);nn=V19.un(V19.cr(u,upl))}
 if(!nn)nn=V19.un(V19.sub([0,0,1],V19.mul(u,u[2])));
 if(!nn)nn=V19.un(V19.cr(u,[0,1,0]))||[0,0,1];
 if(+j0.roll){const r=+j0.roll*D19,w=V19.cr(u,nn);nn=V19.add(V19.mul(nn,Math.cos(r)),V19.mul(w,Math.sin(r)))}
 const v=V19.cr(nn,u),side=n>1&&+bones[1].chain.joint.prefrotz>0?-1:1;
 let res;
 if(n===1)res={q:[[0,0],[L[0],0]],th:[0],wrap:true};
 else if(n===2)res=solve2_19(L,d,side);
 else{const start=+cfg.solverangles===2&&st.th?st.th:bones.map(b=>(+b.chain.joint.prefrotz||0)*D19);
  const tol=+cfg.solver===1?1e-7:(cfg.defaultthreshold===false||cfg.defaultthreshold==='False'?Math.max(1e-9,+cfg.userthreshold):1e-3);res=solveN19(L,start,d,side,tol,0.06)}
 const P=res.q.map(q=>V19.add(V19.mul(u,q[0]),V19.mul(v,q[1]))),planar=Math.abs(nn[2]-1)<1e-9;let Mp=G.M,Ml=[[1,0,0],[0,1,0],[0,0,1]];
 bones.forEach((b,i)=>{const X=V19.un(V19.sub(P[i+1],P[i]))||u,B=cols19(X,V19.cr(nn,X),nn);
  if(i===0){b.pos=[0,0,0];b.rot=planar?[0,0,(res.wrap?w180_19:x=>x)((Math.atan2(u[1],u[0])+res.th[0])/D19)]:eulC19(B,b.rot)}
  else{b.pos=[L[i-1],0,0];b.rot=[0,0,res.wrap?w180_19(res.th[i]/D19):res.th[i]/D19]}
  b.rot=b.rot.map(x=>Math.abs(x)<1e-10?0:x);Ml=B;Mp=mm19(G.M,B);b.ge=eulC19(Mp,i?bones[i-1].ge:root.rot)});
 eff.pos=P[n].map(x=>Math.abs(x)<1e-12?0:x);
 if(cfg.effori!==false&&cfg.effori!=='False'){eff.rot=eulC19(Ml,eff.rot);eff.ge=bones[n-1].ge.slice()}else{eff.ge=st.own.slice();eff.rot=eulC19(mm19(tr19(G.M),R19(st.own)),eff.rot)}
 Object.assign(st,{T,tip:eff.pos.slice(),u,th:res.th.slice(),effRot:eff.rot.slice(),shown:eff.ge.slice(),dirty:false})}
const refG19=o=>{const p=byName(o.parent);if(!p)return[0,0,0];if(o.chain&&o.chain.role==='eff'){const r=chainOf19(o),l=r&&byName(r.chain.bones[r.chain.bones.length-1]);if(l&&l.ge)return l.ge}return p.parent?(p.ge||refG19(p)):p.rot};
// global angles kept in step after the root was moved / turned
function refreshG19(root){const c=root.chain;[...c.bones,c.eff].map(byName).forEach(o=>{if(o)o.ge=eulC19(gx19(o).M,refG19(o))});const e=byName(c.eff);if(e)c.st.shown=e.ge.slice()}
// ---------------------------------------------------------------- what the original reports
// global pos / rot / scl (angles chosen as eulC19 does), local pos / rot / scl
function ikRep19(name){const o=typeof name==='string'?find13(name):name;if(!o)return null;const G=gx19(o),g=o.parent?eulC19(G.M,refG19(o)):o.rot.slice();
 return{g:[...G.pos,...g,...G.scl].map(x=>Math.abs(x)<1e-10?0:x),l:[...o.pos,...o.rot,...o.scl]}}
function ikLocal14(name){const o=typeof name==='string'?find13(name):name;if(!o)return null;const rot=o.rot.slice(),h=rot.map(x=>x*Math.PI/360),cx=Math.cos(h[0]),sx=Math.sin(h[0]),cy=Math.cos(h[1]),sy=Math.sin(h[1]),cz=Math.cos(h[2]),sz=Math.sin(h[2]);
 return{pos:o.pos.slice(),rot,quat:[cx*cy*cz+sx*sy*sz,sx*cy*cz-cx*sy*sz,cx*sy*cz+sx*cy*sz,cx*cy*sz-sx*sy*cz]}}
function chainSettings14(name){const o=typeof name==='string'?find13(name):name;if(!o||!o.chain)return null;const root=chainOf19(o),j=(o.chain.joint)||JOINTP19,cf=(root&&root.chain.cfg)||CHAINP19;
 return{role:o.chain.role,length:o.chain.length,prefx:j.prefx,prefy:j.prefy,prefz:j.prefz,effori:cf.effori!==false,bones:root?root.chain.bones.length:0,dim:root?root.chain.dim:2}}
// the joint / chain settings of one chain element (Kinematic Joint of a bone, Kinematic Chain of the chain)
function ikParams19(name){const o=find13(name);if(!o||!o.chain)return null;const root=chainOf19(o);return{joint:o.chain.joint?Object.assign({},o.chain.joint):null,chain:root?Object.assign({},CHAINP19,root.chain.cfg):null}}
function ikSet19(name,param,val){const o=find13(name),root=chainOf19(o);if(!root)return say('No chain element named '+name),false;const p=String(param).toLowerCase();
 const coerce=(v,like)=>typeof like==='boolean'?(v===true||/^(true|1|-1)$/i.test(String(v))):+v;
 if(o.chain.joint&&p in JOINTP19){o.chain.joint[p]=coerce(val,JOINTP19[p])}else if(p in CHAINP19){root.chain.cfg=Object.assign({},CHAINP19,root.chain.cfg);root.chain.cfg[p]=coerce(val,CHAINP19[p])}
 else return say(name+' has no chain setting '+param),false;
 if(root.chain.st&&!(o.chain.joint&&p in JOINTP19))root.chain.st.dirty=true;solveChain14(root);return true}
// ---------------------------------------------------------------- commands
{const _run19=run;run=function(text){const t=String(text).trim(),w=(t.match(/^\w+/)||[''])[0].toLowerCase(),nums=[...t.replace(/^\w+/,'').replace(/"[^"]*"/g,'').matchAll(/-?\d+\.?\d*(?:e-?\d+)?/gi)].map(m=>+m[0]);
 let m=t.match(/^(Set|Get)Value\s*\(?\s*"([^".]+)\.([^"]*\.)?(\w+)"\s*(?:,\s*(.*?))?\s*\)?\s*$/i);
 if(m){const o=find13(m[2]),p=m[4].toLowerCase();if(o&&o.chain&&(p in JOINTP19||p in CHAINP19)){const root=chainOf19(o),isChain=/chain/i.test(m[3]||'')||!(p in JOINTP19)||!o.chain.joint;
   if(m[1].toLowerCase()==='get'){const v=isChain?(Object.assign({},CHAINP19,root.chain.cfg))[p]:o.chain.joint[p];say(m[2]+'.'+(m[3]||'')+m[4]+' = '+v);return v}
   snap();if(isChain&&p in CHAINP19){root.chain.cfg=Object.assign({},CHAINP19,root.chain.cfg);root.chain.cfg[p]=typeof CHAINP19[p]==='boolean'?/^(true|1|-1)$/i.test(m[5]):+m[5];root.chain.st&&(root.chain.st.dirty=true);solveChain14(root)}
   else ikSet19(m[2],p,m[5].replace(/^"(.*)"$/,'$1'));changed();return say(m[2]+'.'+(m[3]||'')+m[4]+' = '+m[5])}}
 if(w==='create3dskeleton'&&nums.length>6)return say('Create3DSkeleton: Type mismatch (the original takes no normal here: Create3DSkeleton rootx, rooty, rootz, effx, effy, effz)');
 if(w==='appendbone'){const s=(t.match(/"([^"]*)"/)||[])[1],e=find13(s||'eff')||objs.find(q=>q.chain&&q.chain.role==='eff'),root=e&&chainOf19(e);
  if(!root||!root.chain.st||nums.length<3)return _run19.apply(this,arguments);const J=joints19(root),r=_run19.apply(this,arguments);if(root.chain.bones.length===J.length-1)return r;
  rest19(root,[...J,nums.slice(-3)],[0,0,0]);changed();return r}
 const r=_run19.apply(this,arguments);
 if((w==='create2dskeleton'||w==='create3dskeleton')&&nums.length>=6){const root=objs.filter(o=>o.chain&&o.chain.role==='root').pop();
  if(root&&!root.chain.st){root.pos=nums.slice(0,3);rest19(root,[nums.slice(0,3),nums.slice(3,6)],w==='create2dskeleton'&&nums.length>=9?nums.slice(6,9):[0,0,0]);changed()}}
 return r}}
