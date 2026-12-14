// engine14
// ---------------------------------------------------------------- round 14: inverse kinematics for chains made by Create2DSkeleton / Create3DSkeleton / AppendBone
// Worked out from the measured ik.2D.move0-8 lines (two bones of length 4 along X, plane normal 0,0,1, effector moved to nine places):
//  1. The chain always lies in one plane through the root and the effector. That plane holds the root-to-effector line and is as square as it can be to the
//     chain's preferred axis N (the normal given when the chain was made; the original reports it as prefx/prefy/prefz = 0,0,1 on the joint):
//     plane normal n = N with its part along the root-to-effector direction u removed, then made unit length.
//     For an effector inside the drawing plane this is N itself; for (5,1,3) it gives the measured tilted plane, so a 2D chain is NOT kept in its drawing plane,
//     the first joint turns freely and only the bend stays flat.
//  2. Two bones: the joint is the triangle solution on the side v = n x u, i.e. the first bone is turned by +acos((L1^2+d^2-L2^2)/(2 L1 d)) about n from u
//     and the second bone bends back (its angle to the first is negative about n). All nine measurements have the joint on this side,
//     also for effectors below the X axis and behind the root.
//  3. Out of reach (12,0,0): the chain is straight towards the target and the EFFECTOR IS PUT BACK on the tip (measured eff@8,0,0).
//  4. Every bone has X along the bone and Z = n; the effector reports the last bone's rotation (measured on all nine lines; the chain has effori=True).
// Not measured, chosen here (see the report): a rest pose that is already bent keeps its own bend side (sign of the second bone's rest angle about N);
// a target nearer than |L1-L2| folds the chain flat and puts the effector on the tip; a target exactly on the root keeps the last direction;
// a target straight along N keeps the bend side of the last solve; a 3D chain uses the same rule (every 3D measurement came back as ERROR).
// Three bones and more: ONE measurement (ik.2D.bent) and its rule was NOT found; solveN14 is a stand-in, see its comment.
const add14=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub14=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul14=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],len14=a=>Math.hypot(a[0],a[1],a[2]);
const perp14=(a,u)=>un13(sub14(a,mul14(u,dot13(a,u))));          // a with its part along the unit vector u removed, unit length (null if nothing is left)
// plane of the chain for a target direction u: [n, v] with v = n x u
function plane14(N,u,prevV){let n=perp14(N,u);if(!n&&prevV)n=un13(cr13(u,prevV));if(!n)n=perp14([0,0,1],u)||perp14([0,1,0],u);return[n,cr13(n,u)]}
// two bones, exact. Returns the joint places relative to the root.
function solve2_14(L,sgn,u,v,d){const[a,b]=L,dd=Math.min(a+b,Math.max(Math.abs(a-b),d));let c=dd>1e-12?(a*a+dd*dd-b*b)/(2*a*dd):0;c=Math.max(-1,Math.min(1,c));const s=Math.sqrt(1-c*c)*sgn;
 return[[0,0,0],add14(mul14(u,a*c),mul14(v,a*s)),mul14(u,dd)]}
// three bones and more. NOT the original's rule: the single measurement (ik.2D.bent: rest 33.69 / -33.69 / 18.43 degrees, effector to 7,3 gave 64.7587 / -36.1821 / 36.1913
// with the effector at 6.9998,3, so the original iterates and stops near the target) could not be reproduced by any rule tried
// (least-squares steps with equal or length weights, transpose steps, cyclic descent from either end, a common factor on the rest angles, least change of the angles, of the bones or of the joints).
// What is done here: start from the rest angles every time (so the answer does not depend on the path dragged), walk the tip along a straight line to the target with
// least-squares steps in which the first joint turns twice as easily as the others. This lands about 0.4 degrees from that one measurement; the factor 2 is a fit to it, nothing more.
function solveN14(L,rest2,t2){const n=L.length,th=[];let pa=0;for(let i=0;i<n;i++){const a=Math.atan2(rest2[i+1][1]-rest2[i][1],rest2[i+1][0]-rest2[i][0]);th.push(a-pa);pa=a}
 const fk=()=>{const p=[[0,0]];let a=0;for(let i=0;i<n;i++){a+=th[i];p.push([p[i][0]+L[i]*Math.cos(a),p[i][1]+L[i]*Math.sin(a)])}return p};
 const step=(tg,lam)=>{const p=fk(),e=[tg[0]-p[n][0],tg[1]-p[n][1]],err=Math.hypot(e[0],e[1]);if(err<1e-11)return err;
   const J=[];for(let j=0;j<n;j++)J.push([-(p[n][1]-p[j][1]),p[n][0]-p[j][0]]);const w=J.map((_,j)=>j?1:2);
   let A=lam,B=0,D=lam;J.forEach((c,j)=>{A+=w[j]*c[0]*c[0];B+=w[j]*c[0]*c[1];D+=w[j]*c[1]*c[1]});const det=A*D-B*B;if(Math.abs(det)<1e-14)return err;
   const x=(D*e[0]-B*e[1])/det,y=(A*e[1]-B*e[0])/det;J.forEach((c,j)=>{th[j]+=Math.max(-.5,Math.min(.5,w[j]*(c[0]*x+c[1]*y)))});return err};
 const s=rest2[n],K=48;for(let k=1;k<=K;k++){const tg=[s[0]+(t2[0]-s[0])*k/K,s[1]+(t2[1]-s[1])*k/K];for(let i=0;i<4;i++)step(tg,1e-6)}
 for(let i=0;i<60;i++)if(step(t2,1e-9)<1e-10)break;return fk()}
// joint places (relative to the root) and the plane normal for a chain: L bone lengths, rest = rest joint places relative to the root, N preferred axis, T target relative to the root
function ikSolve14(L,rest,N,T,mem){const n=L.length,tot=L.reduce((a,b)=>a+b,0),d=len14(T);N=un13(N)||[0,0,1];
 const restDir=un13(rest[n])||un13(rest[1])||[1,0,0],u=d>1e-9?mul14(T,1/d):(mem&&mem.u)||restDir,[pn,v]=plane14(N,u,mem&&mem.v);let pts;
 if(n===1)pts=[[0,0,0],mul14(u,L[0])];
 else if(d>=tot-1e-12){pts=[[0,0,0]];let a=0;L.forEach(l=>{a+=l;pts.push(mul14(u,a))})}
 else if(n===2){const b0=sub14(rest[1],rest[0]),b1=sub14(rest[2],rest[1]),turn=dot13(cr13(b0,b1),N);pts=solve2_14(L,turn>1e-9?-1:1,u,v,d)}
 else{const x0=perp14(sub14(rest[1],rest[0]),N)||perp14([1,0,0],N)||[0,1,0],y0=cr13(N,x0),r2=rest.map(p=>[dot13(p,x0),dot13(p,y0)]);
   let tp=[dot13(T,x0),dot13(T,y0)],tl=Math.hypot(tp[0],tp[1]);if(tl<1e-9){tp=r2[n];tl=Math.hypot(tp[0],tp[1])||1}const td=[tp[0]/tl,tp[1]/tl],g=solveN14(L,r2,[td[0]*d,td[1]*d]);
   // the flat answer is laid into the chain's plane: the flat target direction goes onto u, its left-hand side onto v
   pts=g.map(q=>add14(mul14(u,q[0]*td[0]+q[1]*td[1]),mul14(v,-q[0]*td[1]+q[1]*td[0])))}
 return{pts,n:pn,u,v}}
const rotMat14=rot=>{const R=rotM({rot});return[R([1,0,0]),R([0,1,0]),R([0,0,1])]};      // axes of a rotation given in degrees X,Y,Z
const near14=(a,b,e)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])<=(e||1e-9);
function solveChain14(root){const c=root.chain,bones=(c.bones||[]).map(byName),eff=byName(c.eff);if(!eff||!bones.length||bones.some(b=>!b||!b.chain))return;
 const L=bones.map(b=>b.chain.length),n=bones.length;
 if(!c.rest||c.rest.length!==n+1||!c.lr){c.rest=[...bones.map(b=>sub14(b.pos,root.pos)),sub14(eff.pos,root.pos)];c.lr=root.pos.slice();c.lq=root.rot.slice();c.le=eff.pos.slice();c.mem=null}
 // the root carries the chain: when the root was moved or turned and the effector was not moved by the same edit, the effector goes with it
 const effFree=near14(eff.pos,c.le);
 if(!near14(root.rot,c.lq)&&effFree){const A=rotMat14(c.lq),B=rotMat14(root.rot),p=sub14(eff.pos,c.lr),l=A.map(a=>dot13(a,p));eff.pos=add14(c.lr,ap13(B,l))}
 if(!near14(root.pos,c.lr)&&effFree)eff.pos=add14(eff.pos,sub14(root.pos,c.lr));
 const r=ikSolve14(L,c.rest,c.nrm||[0,0,1],sub14(eff.pos,root.pos),c.mem);let rot=[0,0,0];
 bones.forEach((b,i)=>{const X=un13(sub14(r.pts[i+1],r.pts[i]))||[1,0,0];rot=eul13([X,cr13(r.n,X),r.n]).map(x=>Math.abs(x)<1e-10?0:x);b.pos=add14(root.pos,r.pts[i]);b.rot=rot.slice()});
 eff.pos=add14(root.pos,r.pts[n]);eff.rot=rot.slice();c.mem={u:r.u,v:r.v};c.lr=root.pos.slice();c.lq=root.rot.slice();c.le=eff.pos.slice()}
function solveChains14(){for(const o of objs)if(o.chain&&o.chain.role==='root')try{solveChain14(o)}catch(e){}}
const hasChain14=()=>objs.some(o=>o.chain&&o.chain.role==='root');
{const _chg14=changed;changed=function(){if(hasChain14())solveChains14();return _chg14.apply(this,arguments)};
 const _draw14=draw;draw=function(){if(hasChain14())solveChains14();return _draw14.apply(this,arguments)}}
// ---------------------------------------------------------------- command line
// Translate "name", x, y, z, siAbsolute [, siGlobal]: puts the object AT x,y,z (the older layer always added the numbers). Positions are global in this program.
{const _run14=run;run=function(text){const t=String(text).trim(),w=(t.match(/^\w+/)||[''])[0].toLowerCase();
 if(w==='translate'&&/\bsiAbsolute\b/i.test(t)){const s=(t.match(/"([^"]*)"/)||[])[1],nums=[...t.replace(/^\w+/,'').replace(/"[^"]*"/g,'').matchAll(/-?\d+\.?\d*(?:e-?\d+)?/gi)].map(m=>+m[0]);
   const o=s?find13(s):null;if(s&&!o)return say('Translate: no object named '+s);if(o)setSel([o]);if(!sels.length||nums.length<3)return say('Translate "name", x, y, z, siAbsolute, siGlobal');
   snap();sels.forEach(q=>{q.pos=nums.slice(0,3)});changed();return say(t)}
 const r=_run14.apply(this,arguments);
 if(w==='create2dskeleton'||w==='create3dskeleton'||w==='appendbone'){const root=objs.filter(o=>o.chain&&o.chain.role==='root').pop();if(root){root.chain.rest=null;solveChains14();
   say((w==='appendbone'?'Added a bone to ':'Created chain ')+root.name+' ('+root.chain.bones.length+' bone'+(root.chain.bones.length>1?'s':'')+'): move '+root.chain.eff+' to pose it, move '+root.name+' to move the whole chain')}}
 return r}}
// ---------------------------------------------------------------- what the original reports for a chain element (used by compare.py and the property page)
// local transform = the object seen from its parent (scaling left out, chains are not scaled here), with the rotation also as a quaternion w,x,y,z
function ikLocal14(name){const o=typeof name==='string'?find13(name):name;if(!o)return null;const p=o.parent&&byName(o.parent),A=p?rotMat14(p.rot):[[1,0,0],[0,1,0],[0,0,1]],B=rotMat14(o.rot),
  M=B.map(b=>A.map(a=>dot13(a,b))),d=sub14(o.pos,p?p.pos:[0,0,0]),pos=A.map(a=>dot13(a,d)),rot=eul13(M).map(x=>Math.abs(x)<1e-10?0:x);
 // quaternion straight from the three angles (X first, then Y, then Z), which is what the measured quatw..quatz agree with, signs included
 const h=rot.map(x=>x*Math.PI/360),cx=Math.cos(h[0]),sx=Math.sin(h[0]),cy=Math.cos(h[1]),sy=Math.sin(h[1]),cz=Math.cos(h[2]),sz=Math.sin(h[2]),
  q=[cx*cy*cz+sx*sy*sz,sx*cy*cz-cx*sy*sz,cx*sy*cz+sx*cy*sz,cx*cy*sz-sx*sy*cz];
 return{pos,rot,quat:q}}
// settings of a chain element that this program really uses: bone length, the preferred axis and "effector takes the last bone's rotation"
function chainSettings14(name){const o=typeof name==='string'?find13(name):name;if(!o||!o.chain)return null;const root=o.chain.role==='root'?o:byName(o.chain.root),N=(root&&root.chain.nrm)||[0,0,1];
 return{role:o.chain.role,length:o.chain.length,prefx:N[0],prefy:N[1],prefz:N[2],effori:true,bones:root?root.chain.bones.length:0,dim:root?root.chain.dim:2}}
