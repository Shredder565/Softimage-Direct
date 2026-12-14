// engine18
// ---------------------------------------------------------------- round 18: constraints checked against the follow-up measurements (cns2.* in softimage-results3.txt)
// Rules changed here (old rule in engine13 in brackets):
// 1. Which of the two equal Euler triples is reported: the one with the smaller sum of squared angles (nearest to 0,0,0), and at Y = +-90 the
//    free X/Z pair is split evenly (measured -10.34,-90,-10.34). [engine13: the triple nearer the object's previous angles; it agreed on every case
//    before, but the gimbal split and the Rotate readings of cns2.TwoPoints.euler* only fit the new rule.]
// 2. Direction without an up vector: the orientation at the moment of applying (A, with X on the direction d0 to the driver) is kept, and later the
//    object takes the shortest turn from d0 to the new direction applied to A. Moving the driver back gives back A. [engine13: the shortest turn
//    from the X axis of the start rotation straight to the driver, which only agreed at the moment of applying.]
// 3. Symmetry compensated: the position offset is a plain world offset from the mirrored driver position; turning or scaling the driver does not
//    move the object. [engine13: the offset was turned with the mirrored driver rotation.]
// 4. 2 Points: the line from the first driver to the second is stretched by the first driver's scaling along the WORLD axes; the drivers'
//    rotations play no part, the second driver's scaling neither. [engine13: along the first driver's own axes.]
// 5. Pose compensated: the offset matrix N = (driver R S)^-1 (object R S) is split into a turn Q and a stretch (polar decomposition, stretch on the
//    object side); the object then gets rotation = driver rotation * Q and scaling = driver scaling * stretch factors, factor by factor.
//    Which stretch factor sits on which axis: each goes to the driver axis its direction lies along; when two are equal the odd one goes to Z.
//    [engine13: rotation driver^T * object (not the polar turn) and factors sorted largest first.] The Z rule for ties fits the two tied cases only.
// 6. Trajectory: the curve's own parameter, one span per frame (the frame rounded to a whole number), clamped to the curve's ends; a closed curve
//    starts beside its last control point, so the end of the range is its start again. [engine13: drawn points, one per frame, no rounding.]
// 7. Object to Cluster with several points: the mean of the midpoints of consecutive listed points (points 0,1,5 weigh 1/4, 1/2, 1/4).
//    [engine13: plain mean.] Fitted to the one three-point case.
// 8. ParentPose: ApplyCns makes one constraint and the object follows the driver as if parented (measured: it moved with the driver).
//    Built as a Pose constraint that is always compensated. [engine13: nothing made.]
{
const wr18=x=>{x=((x+180)%360+360)%360-180;return Math.abs(x+180)<1e-9?180:x};
function minNorm18(rot){let a=rot.map(wr18);const b=[wr18(a[0]+180),wr18(180-a[1]),wr18(a[2]+180)],n=r=>r.reduce((s,x)=>s+x*x,0);if(n(b)+1e-9<n(a))a=b;
 if(Math.abs(Math.cos(a[1]*Math.PI/180))<1e-5){if(a[1]<0){const S=wr18(a[0]+a[2]);a=[S/2,-90,S/2]}else{const D=wr18(a[0]-a[2]);a=[D/2,90,-D/2]}}return a}
near13=function(rot){return minNorm18(rot)};
// Euler angles of axis columns that stay exact at Y = +-90 (only X+Z, or X-Z, is defined there; it is read from the Y column)
function eulG18(M){const e=eul13(M);if(Math.abs(M[0][2])>1-1e-9){const Y=M[1];if(M[0][2]>0){const S=Math.atan2(-Y[0],Y[1])*180/Math.PI;return[S/2,-90,S/2]}const D=Math.atan2(Y[0],Y[1])*180/Math.PI;return[D/2,90,-D/2]}return e}
// eigen pairs of a symmetric 3 x 3 matrix (rows), Jacobi turns; returns [values, vectors as columns]
function eig18(A){A=A.map(r=>r.slice());const V=[[1,0,0],[0,1,0],[0,0,1]];
 for(let sw=0;sw<60;sw++){let off=0;for(const[p,q]of[[0,1],[0,2],[1,2]]){off+=Math.abs(A[p][q]);if(Math.abs(A[p][q])<1e-15)continue;const th=.5*Math.atan2(2*A[p][q],A[q][q]-A[p][p]),c=Math.cos(th),s=Math.sin(th);
   for(let k=0;k<3;k++){const a=A[k][p],b=A[k][q];A[k][p]=c*a-s*b;A[k][q]=s*a+c*b}for(let k=0;k<3;k++){const a=A[p][k],b=A[q][k];A[p][k]=c*a-s*b;A[q][k]=s*a+c*b}
   for(let k=0;k<3;k++){const a=V[k][p],b=V[k][q];V[k][p]=c*a-s*b;V[k][q]=s*a+c*b}}if(off<1e-14)break}
 return[[A[0][0],A[1][1],A[2][2]],[0,1,2].map(j=>[V[0][j],V[1][j],V[2][j]])]}
// Pose offset from N (columns): turn Q and stretch factors placed on axes
function poseOff18(N,want){const NtN=[0,1,2].map(i=>[0,1,2].map(j=>dot13(N[i],N[j]))),[lam,Vc]=eig18(NtN),s=lam.map(x=>Math.sqrt(Math.max(0,x)));
 // Q = N V diag(1/s) V^T
 const NV=Vc.map(v=>ap13(N,v)),Q=[0,1,2].map(j=>[0,1,2].map(i=>[0,1,2].reduce((acc,k)=>acc+NV[k][i]/(s[k]||1)*Vc[k][j],0)));
 const U=NV.map((u,k)=>u.map(x=>x/(s[k]||1))),slot=[-1,-1,-1],used=[0,0,0];
 const pairs=[];for(let k=0;k<3;k++)for(let i=0;i<3;i++)pairs.push([Math.abs(U[k][i]),k,i]);pairs.sort((a,b)=>b[0]-a[0]);
 for(const[,k,i]of pairs)if(slot[k]<0&&!used[i]){slot[k]=i;used[i]=1}
 const ps=[1,1,1];s.forEach((x,k)=>ps[slot[k]]=x);
 const eq=(a,b)=>Math.abs(a-b)<1e-6*Math.max(1,a,b);let out=ps;
 if(want){let best=1e9;for(const pm of[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){const c=pm.map(k=>s[k]),e=c.reduce((a,x,i)=>a+Math.abs(Math.log(Math.max(x,1e-12)/Math.max(want[i],1e-12))),0);if(e<best-1e-9){best=e;out=c}}}
 if(!(eq(out[0],out[1])&&eq(out[1],out[2]))){const o2=out;if(eq(o2[0],o2[1]))out=o2;else if(eq(o2[0],o2[2]))out=[o2[0],o2[2],o2[1]];else if(eq(o2[1],o2[2]))out=[o2[1],o2[2],o2[0]]}
 return{Q,ps:out}}
const _comp13=compensate13;
compensate13=function(o,c,pre){const r=_comp13.apply(this,arguments),ts=c.refs.map(byName).filter(Boolean),t=ts[0];if(!t)return r;
 if(c.t==='Pose'&&c.pp){const L=mul13(tr13(R13(t.rot)),R13(pre.rot)).map((col,j)=>col.map((x,i)=>x*pre.scl[j]/(t.scl[i]||1))),P=poseOff18(L,pre.scl.map((x,k)=>x/(t.scl[k]||1)));c.pr=P.Q;c.ps=P.ps}
 if(c.t==='Symmetry'&&c.sym)c.sym.w=pre.pos.map((x,k)=>x-[-t.pos[0],t.pos[1],t.pos[2]][k]);
 return r};
const _core13=solveCore13;
solveCore13=function(o,c){_core13.apply(this,arguments);const ts=c.refs.map(byName).filter(Boolean);if(!ts.length||c.off)return;const t=ts[0],T=c.t,d=c.d||[0,0,0];
 if(T==='Pose'&&c.pp18){o.pos=world(t)(c.pp18);o.rot=eul13(mul13(R13(t.rot),c.pr18));o.scl=t.scl.map((x,k)=>x*c.ps18[k])}
 if(T==='Symmetry'&&c.sym&&c.sym.w)o.pos=[-t.pos[0],t.pos[1],t.pos[2]].map((x,k)=>x+c.sym.w[k]);
 if(T==='Direction'&&!c.up){const dv=un13(t.pos.map((x,k)=>x-o.pos[k]));if(dv){if(!c.A18){c.A18=R13(o.rot);c.d18=dv}else o.rot=eulG18(mul13(arc13(c.d18,dv),c.A18))}}
 if(T==='2 Points'&&ts[1]&&t.scl.some(x=>Math.abs(x-1)>1e-9)){const X=un13(sub(ts[1].pos,t.pos).map((x,k)=>x*t.scl[k])),up=c.up==null?true:c.up,uo=c.upRef&&byName(c.upRef);
  if(X){let M=null;if(up){let Y=null;if(uo){const u=sub(uo.pos,o.pos);Y=un13(u.map((x,k)=>x-X[k]*dot13(u,X)))}if(!Y)Y=un13([-X[1]*X[0],1-X[1]*X[1],-X[1]*X[2]]);if(Y)M=[X,Y,cr13(X,Y)]}else M=arc13([1,0,0],X);if(M)o.rot=eul13(M)}}
 if(T==='Trajectory'&&t.v&&t.v.length>1&&t.kind!=='polymsh'&&typeof cpOf11==='function'){const cp=G11.world(t),n=NC11.spans(cp),f=Math.round(typeof frame==='number'?frame:1)-(c.startframe||0),u=Math.max(0,Math.min(n,f));
  o.pos=NC11.at(cp,cp.closed&&u>=n?0:u).map((x,k)=>x+d[k])}
 if(T==='Object to Cluster'&&c.pts&&c.pts.length>2){const P=ev(t),W=world(t),ids=c.pts.filter(i=>P[i]);if(ids.length>2){const s=[0,0,0],m=ids.length-1;
   for(let j=0;j<m;j++){const a=W(P[ids[j]]),b=W(P[ids[j+1]]);for(let k=0;k<3;k++)s[k]+=(a[k]+b[k])/2/m}o.pos=s.map((x,k)=>x+d[k])}}};
// ParentPose: an always-compensated Pose constraint
const _acc13=applyCnsCmd13;
applyCnsCmd13=function(text){const strs=[...text.matchAll(/"([^"]*)"/g)].map(m=>m[1]);
 if(strs.length>=3&&strs[0].replace(/[\s_]/g,'').toLowerCase()==='parentpose'){const o0=find13(strs[1]),pre=o0&&state13(o0),r=_acc13(text.replace(/"[^"]*"/,'"Pose"').replace(/\b(true|false)\b\s*\)?\s*$/i,'').replace(/,\s*$/,'')+', True');
  const o=find13(strs[1]);if(o&&o.cns&&o.cns.length){const c=o.cns[o.cns.length-1],t=find13(strs[2].split(',')[0]);c.parentPose=true;if(t){put13(o,pre);c.pp18=toLocal(t,sub(pre.pos,t.pos));c.pr18=mul13(tr13(R13(t.rot)),R13(pre.rot));c.ps18=pre.scl.map((x,k)=>x/(t.scl[k]||1));applyCns()}}say('ApplyCns ParentPose: '+strs[1]+' now follows '+strs[2]+' as if parented (a Pose constraint that keeps the present offset)');return r}
 return _acc13.apply(this,arguments)};
}
