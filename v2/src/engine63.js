
// ================================================================ engine63.js: Model ledger follow-ups (deformers by Surface / by Spine, Wave start offset,
// Chain Preferred Axis on a bone with bones after it, and the rest listed below). Hand-written; appended after the earlier engines.
const E63={};
// ---------------------------------------------------------------- 1. Chain Preferred Axis on any bone of a chain
// Measured: m44.prefaxis.bone1.up (last bone: it rolls about its own X axis until its Z axis points to the null), m46.prefaxis.mid.up (null already in
// the bone's Z direction: nothing changes) and m10.skel.ChainPreferredAxis.bone1 (3-bone chain 0,0,0 -> 3,4,0 -> 6,4,0 -> 8,6,0, null at 2,3,4 on the
// middle bone): the bone and every bone after it turn as one piece about the line from the bone's start to the effector (the effector and the bones
// before stay where they are; the later bones keep their local rotations) until the bone's Z axis lies in the plane through that line and the null, on
// the null's side. Measured: a 7.93 degree turn about (5,2,0)/sqrt 29: bone1 global rotation 7.3681, 2.9365, 0.1891, bone2 starts at 5.996, 4.0099,
// -0.1537. For the last bone the line is the bone itself, so this is engine46's roll. Applied after every solve of the chain, as engine46 does.
E63.swivel=function(r){const B=r.chain.bones.map(byName);if(B.some(b=>!b))return;const e=byName(r.chain.eff);if(!e)return;
 for(let i=0;i<B.length-1;i++){const b=B[i];if(!b.chain||!b.chain.pref63)continue;const nl=byName(b.chain.pref63);if(!nl)continue;
  const G=gx19(b),E=gx19(e).pos,a=V19.un(V19.sub(E,G.pos));if(!a)continue;const Z=[G.M[0][2],G.M[1][2],G.M[2][2]],t=V19.sub(gx19(nl).pos,G.pos);
  const perp=v=>V19.sub(v,V19.mul(a,V19.dot(v,a))),zp=V19.un(perp(Z)),tp=V19.un(perp(t));if(!zp||!tp)continue;
  const ang=Math.atan2(V19.dot(V19.cr(zp,tp),a),V19.dot(zp,tp));if(Math.abs(ang)<1e-12)continue;
  const c=Math.cos(ang),s=Math.sin(ang),k=a,K=[[0,-k[2],k[1]],[k[2],0,-k[0]],[-k[1],k[0],0]],KK=mm19(K,K),Ra=[0,1,2].map(p=>[0,1,2].map(q=>(p===q?1:0)+s*K[p][q]+(1-c)*KK[p][q]));
  const par=byName(b.parent),Mp=par?gx19(par).M:[[1,0,0],[0,1,0],[0,0,1]],M=mm19(Ra,G.M);
  b.rot=eulC19(mm19(tr19(Mp),M),b.rot).map(x=>Math.abs(x)<1e-10?0:x);
  let prev=par&&par.ge?par.ge:(r.rot||[0,0,0]);for(let j=i;j<B.length;j++){B[j].ge=eulC19(gx19(B[j]).M,j>i?B[j-1].ge:(b.ge||prev));}
  const L=B[B.length-1],Mr=gx19(r).M,ML=gx19(L).M;e.rot=eulC19(mm19(tr19(Mr),ML),e.rot).map(x=>Math.abs(x)<1e-10?0:x);e.ge=L.ge.slice();
  if(r.chain.st){r.chain.st.effRot=e.rot.slice();r.chain.st.shown=e.ge.slice()}}};
(()=>{const base=solveChain14;solveChain14=function(root){const out=base.apply(this,arguments);try{if(root&&root.chain&&root.chain.bones)E63.swivel(root)}catch(e){}return out}})();
(()=>{const base=E46.prefAxis;E46.prefAxis=function(b,nl){const r=chainOf19(b);if(!r||!b.chain||b.chain.role!=='bone')return 0;const B=r.chain.bones;
  if(B[B.length-1]===b.name)return base.apply(this,arguments);if(!B.includes(b.name))return 0;b.chain.pref63=nl.name;solveChain14(r);E63.swivel(r);changed();return 1}})();
// ---------------------------------------------------------------- 2. Create > Skeleton > Create Chain from Curve (CreateChainfromCurve curve, NbJoints, UseCns)
// Measured (m10.skel.CreateChainFromCurve.arc5 / .arc3cns on the Arc primitive, quarter circle of radius 4 from 0,4,0 to 4,0,0):
//  * UseCns False, 5 bones: the joints are the points that cut the curve into 5 pieces of equal length (0,4,0; 1.2361,3.8042,0; ...; eff on the end
//    4,0,0); bones aimed along the chords (-9, -27, ... -81 degrees), root at the curve's start with no rotation, effector turned as the last bone.
//  * UseCns True, 3 bones: every bone is curve length / 3 long (2.0944) and aims from its own start at the next of those equal-length points, so the
//    joints drift off the curve (2.023,3.4579; 3.4954,1.9684; eff 4.0155,-0.0604); a new curve <curve>_crv (4 points) is added at the scene root.
//    Its shape is NOT measured (here: a straight-sided curve through the joints) and the constraints that keep the chain on the curve afterwards
//    (Deform by Curve and Path constraints, per the command's documentation) are NOT built.
E63.curveLen=function(c){const cp=cpOf11(c),W=world(c),N=cp.closed?cp.p.length:NC11.spans(cp),M=Math.max(64,N*256),P=[];
 for(let i=0;i<=M;i++)P.push(W(NC11.at(cp,N*i/M)));const L=[0];for(let i=1;i<=M;i++)L.push(L[i-1]+Math.hypot(...sub(P[i],P[i-1])));
 return{P,L,total:L[M],at(s){s=Math.max(0,Math.min(L[M],s));let lo=0,hi=M;while(hi-lo>1){const m=(lo+hi)>>1;if(L[m]<=s)lo=m;else hi=m}const d=L[hi]-L[lo],a=d>0?(s-L[lo])/d:0;return P[lo].map((x,k)=>x+(P[hi][k]-x)*a)}}};
E63.chainFromCurve=function(c,n,cns){n=Math.max(1,Math.round(+n||5));if(!c||c.kind!=='crvlist')return null;const C=E63.curveLen(c),Q=[];for(let k=0;k<=n;k++)Q.push(C.at(C.total*k/n));
 let J=Q;if(cns){const L=C.total/n;J=[Q[0]];for(let k=1;k<=n;k++){const a=J[k-1],u=un13(sub(Q[k],a))||[1,0,0];J.push(a.map((x,j)=>x+u[j]*L))}}
 let nrm=[0,0,1];for(let k=2;k<=n;k++){const m=un13(cr13(sub(J[1],J[0]),sub(J[k],J[0])));if(m){nrm=m[2]<0||(m[2]===0&&m[1]<0)?m.map(x=>-x):m;break}}
 const f=x=>+x.toFixed(10),before=new Set(objs);run('Create2DSkeleton '+J[0].map(f).join(',')+','+J[1].map(f).join(',')+','+nrm.map(f).join(',')+',0');
 const root=objs.find(o=>!before.has(o)&&o.chain&&o.chain.role==='root');if(!root)return null;root.chain.nrm=nrm.slice();
 for(let k=2;k<=n;k++)run('AppendBone "'+root.chain.eff+'",'+J[k].map(f).join(','));
 if(n===1){root.rot=[0,0,0];const b=byName(root.chain.bones[0]);if(b){b.rot=boneRot13(J[0],J[1],nrm);dirty(b)}const e=byName(root.chain.eff);if(e&&b)e.rot=b.rot.slice()}
 if(typeof solveChain14==='function'){try{const st=root.chain.st;if(st)st.dirty=false}catch(e){}}
 if(cns){const v=J.map(p=>p.slice());add({kind:'crvlist',name:c.name+'_crv',v,f:[v.map((_,i)=>i)],open:true});}
 setSel([root]);changed();return root};
if(typeof E41!=='undefined')E41.chainFromCurve=(c,n,cns)=>E63.chainFromCurve(c,n,cns);
(()=>{const _c=cmd;cmd=function(P,label){const fn=_c.apply(this,arguments);if(!/Create > Skeleton$/.test(P)||String(label).toLowerCase().replace(/\.\.\.$/,'').trim()!=='create chain from curve')return fn;
 return()=>{const c=sels.find(o=>o.kind==='crvlist');if(!c)return fn&&fn();snap();const r=E63.chainFromCurve(c,5,false);if(!r)return fn&&fn();lastCmd=[P,label];
  say('Create Chain from Curve: '+r.name+' with 5 bones along '+c.name+' (joints cut the curve into equal lengths)')}}})();
// ---------------------------------------------------------------- 3. Modify > Deform > by Surface (ApplyOp SrfDeform "mesh;surface")
// Measured (m27.deform2.bySurface): sphere (radius 4) and a NURBS grid (8 x 8, 11 x 11 control points) whose control point 40 (u 7, v 3: 2,0,2) was
// moved up 3 BEFORE the operator was applied. The sphere is deformed at once: each point keeps its place relative to the surface as first created
// (the point on that surface nearest to it, and its offset along that surface's normal and tangents) and is put back at the same place relative
// to the surface as it now is. Checked by hand: 2,2.8284,2 -> 2,4.1618,2 (bump of 3 x (2/3)^2 under it, normal still vertical there);
// 1.0824,-3.6955,1.0824 -> 2.2736,-3.1557,2.2736 (3.6955 below a tilted part of the bump, so it swings out). Only points over the part of the grid that
// the moved control point reaches (0 < x < 4, 0 < z < 4) move; the rest stay. The reference is the surface as created (its control points before any
// were moved); a surface without stored control points keeps the earlier engine6 rule.
// NOT built: the operator's own transform (sclx/y/z, rotx/y/z, posx/y/z: measured as a scale / turn / move of the deformed object before the mapping)
// and the cns2deformer / cns2deformee switches (no measured effect on this scene).
(()=>{const base=prim;prim=function(){const before=new Set(objs),r=base.apply(this,arguments),o=sel;
 if(o&&!before.has(o)&&o.kind==='surfmsh'&&o.cp&&o.cp.p)o.cp063=JSON.parse(JSON.stringify(o.cp));return r}})();
E63.srfOf=function(cp){const R=[];for(let j=0;j<cp.nv;j++)R.push(cp.p.slice(j*cp.nu,(j+1)*cp.nu));const U={deg:cp.u.deg,closed:cp.u.closed,knots:cp.u.knots},V={deg:cp.v.deg,closed:cp.v.closed,knots:cp.v.knots},
 nu=NC11.spans({p:R[0],...U}),nv=NC11.spans({p:R.map(r=>r[0]),...V}),at=(s,t)=>{const col=R.map(r=>NC11.at({p:r,...U},s));return NC11.at({p:col,...V},t)};
 const h=1e-5,frame=(s,t)=>{const s0=Math.max(0,s-h),s1=Math.min(nu,s+h),t0=Math.max(0,t-h),t1=Math.min(nv,t+h),Su=sub(at(s1,t),at(s0,t)).map(x=>x/(s1-s0)),Sv=sub(at(s,t1),at(s,t0)).map(x=>x/(t1-t0)),
  N=un13(cr13(Su,Sv))||[0,1,0],T1=un13(Su)||[1,0,0],T2=cr13(N,T1);return{Su,Sv,N,T1,T2}};
 return{nu,nv,at,frame,cu:!!U.closed,cv:!!V.closed}};
E63.nearest=function(S,q,grid){let best=null,bd=1e30;grid.forEach(g=>{const d=(g.p[0]-q[0])**2+(g.p[1]-q[1])**2+(g.p[2]-q[2])**2;if(d<bd){bd=d;best=g}});let s=best.s,t=best.t;
 for(let it=0;it<30;it++){const p=S.at(s,t),F=S.frame(s,t),d=sub(q,p),a11=dot(F.Su,F.Su),a12=dot(F.Su,F.Sv),a22=dot(F.Sv,F.Sv),b1=dot(d,F.Su),b2=dot(d,F.Sv),det=a11*a22-a12*a12;if(Math.abs(det)<1e-14)break;
  let ds=(b1*a22-b2*a12)/det,dt=(a11*b2-a12*b1)/det;const ns=S.cu?((s+ds)%S.nu+S.nu)%S.nu:Math.max(0,Math.min(S.nu,s+ds)),nt=S.cv?((t+dt)%S.nv+S.nv)%S.nv:Math.max(0,Math.min(S.nv,t+dt));
  const moved=Math.abs(ns-s)+Math.abs(nt-t);s=ns;t=nt;if(moved<1e-11)break}return{s,t}};
E63.srfCache=new WeakMap();
(()=>{const base=applyOp;applyOp=function(op,V0,o){if(!op||op.k!=='bysurf')return base.apply(this,arguments);const r=byName(op.p.ref);
 if(!r||r.kind!=='surfmsh'||!r.cp||!r.cp.nu||r.cpSig!==sig11(r.v))return base.apply(this,arguments);
 const c0=r.cp063&&r.cp063.nu===r.cp.nu&&r.cp063.nv===r.cp.nv&&r.cp063.p.length===r.cp.p.length?r.cp063:null,rest=c0||op.p.rest63||(op.p.rest63=JSON.parse(JSON.stringify(r.cp)));
 const Wo=world(o),Wr=world(r),UWr=unworld20(r),UWo=unworld20(o),S0=E63.srfOf(rest),S1=E63.srfOf(r.cp);
 const key=JSON.stringify([V0.length,sig11(V0),Wo([0,0,0]),Wo([1,1,1]),Wr([0,0,0]),Wr([1,1,1]),sig11(rest.p)]);let C=E63.srfCache.get(op);
 if(!C||C.key!==key){const M=8,grid=[];for(let j=0;j<=S0.nv*M;j++)for(let i=0;i<=S0.nu*M;i++){const s=i/M,t=j/M;grid.push({s,t,p:S0.at(s,t)})}
  const data=V0.map(q=>{const p=UWr(Wo(q)),{s,t}=E63.nearest(S0,p,grid),F=S0.frame(s,t),d=sub(p,S0.at(s,t));return{s,t,a:dot(d,F.T1),b:dot(d,F.T2),h:dot(d,F.N)}});
  C={key,data};E63.srfCache.set(op,C)}
 return C.data.map(m=>{const F=S1.frame(m.s,m.t),p=S1.at(m.s,m.t);return UWo(Wr(p.map((x,k)=>x+m.a*F.T1[k]+m.b*F.T2[k]+m.h*F.N[k])))})}})();
// ---------------------------------------------------------------- 4. Modify > Deform > by Spine (ApplyDeformBySpine "mesh;curve")
// Measured (m27.deform2.bySpine: sphere radius 4 and the Arc, which runs through the sphere's surface): applying it changes nothing (also with
// radius 3). As the documentation says, the curve's shape when the operator is applied is its REST shape and only changes of the curve after that
// move the object, so a just-applied spine deforms nothing. Built here: points within Radius (default 2) of the rest curve follow the curve's change
// (their offset from the nearest rest-curve point kept in a frame carried along the curve), weighted by an amplitude falling from 1 on the curve to 0
// at Radius. NOT measured: everything after the curve is changed (the amplitude / radius profiles are FCurves in the original; their default shape
// is not known; 1 - smoothstep is used here).
DEFS.byspine63={file:'deformbyspineop2',params:[{id:'radius',name:'Radius',lo:0,hi:100,v:2}]};
E63.polyOf=function(c,M){const cp=cpOf11(c),W=world(c),N=cp.closed?cp.p.length:NC11.spans(cp),n=Math.max(16,N*(M||32)),P=[];for(let i=0;i<=n;i++)P.push(W(NC11.at(cp,N*i/n)));return P};
E63.frames=function(P){const F=[];let nrm=null;for(let i=0;i<P.length;i++){const T=un13(sub(P[Math.min(P.length-1,i+1)],P[Math.max(0,i-1)]))||(F[i-1]?F[i-1].T:[1,0,0]);
 if(!nrm){nrm=un13(cr13(T,[0,0,1]))||un13(cr13(T,[0,1,0]))}else{nrm=un13(sub(nrm,T.map(x=>x*dot(nrm,T))))||nrm}F.push({T,N:nrm,B:cr13(T,nrm)})}return F};
(()=>{const base=applyOp;applyOp=function(op,V0,o){if(!op||op.k!=='byspine63')return base.apply(this,arguments);const c=byName(op.p.ref);if(!c||!op.p.rest)return V0;
 const R=op.p.rest,P=E63.polyOf(c,op.p.M);if(P.length!==R.length)return V0;if(P.every((p,i)=>Math.abs(p[0]-R[i][0])+Math.abs(p[1]-R[i][1])+Math.abs(p[2]-R[i][2])<1e-9))return V0;
 const FR=E63.frames(R),FP=E63.frames(P),rad=+op.p.radius||0,Wo=world(o),UWo=unworld20(o),ss=x=>x*x*(3-2*x);
 return V0.map(q=>{const p=Wo(q);let bi=0,bd=1e30,bt=0;for(let i=0;i<R.length-1;i++){const a=R[i],d=sub(R[i+1],a),L=dot(d,d),t=L>0?Math.max(0,Math.min(1,dot(sub(p,a),d)/L)):0,x=a.map((v,k)=>v+d[k]*t),e=Math.hypot(...sub(p,x));if(e<bd){bd=e;bi=i;bt=t}}
  if(bd>=rad)return q;const w=1-ss(bd/rad),lerp=(A,B)=>A.map((v,k)=>v+(B[k]-v)*bt),x0=lerp(R[bi],R[bi+1]),x1=lerp(P[bi],P[bi+1]),f0=FR[bi],f1=FP[bi],off=sub(p,x0),
   a=dot(off,f0.T),b=dot(off,f0.N),cc=dot(off,f0.B),m=x1.map((v,k)=>v+a*f1.T[k]+b*f1.N[k]+cc*f1.B[k]);return UWo(p.map((v,k)=>v+(m[k]-v)*w))})}})();
(()=>{const _c=cmd;cmd=function(P,label){const fn=_c.apply(this,arguments);if(!/Modify > Deform$/.test(P)||String(label).toLowerCase().replace(/\.\.\.$/,'').trim()!=='by spine')return fn;
 return()=>{const o=sels.find(isMesh),c=sels.find(q=>q!==o&&q.kind==='crvlist');if(!o||!c)return say(label+': select the object to deform and the spine curve (Shift-click), then choose this again');
  lastCmd=[P,label];snap();const M=32;o.stack.push({k:'byspine63',p:{ref:c.name,radius:2,M,rest:E63.polyOf(c,M)}});dirty(o);setSel([o]);changed();
  say(label+': '+o.name+' follows changes of '+c.name+' from its present (rest) shape; points within radius 2 of it move')}}})();
(()=>{const _ev=ev;ev=function(o){if(o&&o.stack&&o.stack.some(q=>q.k==='byspine63'||q.k==='bysurf')&&typeof CA!=='undefined'){const c=CA.get(o);if(c)c.v=null}return _ev.apply(this,arguments)}})();
// ---------------------------------------------------------------- 5. Wave envelope with a later start (measured m51.wave.start.10)
// engine53's envelope (rise by smoothstep over the first tenth of the span from a = Startoffset x 30 to c = End x 30 + 1, then 1 - smoothstep) is
// exact for the default start (a = 1). With Startoffset 0.3333 (a = 10) the measured amplitudes at frames 11 / 16 / 21 / 31 (0.03966, 0.74431,
// 0.99823, 0.94196, taken from every printed point) fit the same curve moved earlier by 0.0909 frame as a whole (a 9.909, c 100.91; free fit
// 9.9092 / 100.90, residuals under 3e-5). Used here: the curve moved earlier by (a - 1) / 99 frames, which is 0 at the default start and 1/11 at
// a = 10. This is a FIT to one start value, not an understood rule; next_tests_63.py measures other start / end values.
(()=>{const base=E53.env;E53.env=function(f,a,c,amp){const a0=Math.round(a*100)/100;if(Math.abs(f-a0)<1e-9||f<=a0-1)return base.apply(this,arguments);const d=(a0-1)/99;
 if(Math.abs(d)<1e-12)return base.apply(this,arguments);const g=f+d;if(g<=a0+1e-9)return f<=a0?base.call(this,f,a,c,amp):0;return base.call(this,g,a,c,amp)}})();
// ---------------------------------------------------------------- 6. Texture samples of a NURBS surface (measured m16.prop.tmap.UV.nurbsgrid)
// Get > Property > Texture Map > UV on the NURBS grid (8 x 8 spans): Softimage's sample cluster has 625 samples = 25 x 25, one per point of the
// surface cut 3 times per span in U and V (the geometry approximation's step of 3 per knot span, per its documentation), U running fastest; the UVs
// printed (the first 49: 0, 1/24, 2/24 .. 1 at v 0.5, then the next row) are the planar XY projection of those points. Built: a surface with its
// control points gets spans x 3 + 1 samples per open direction (spans x 3 per closed one; NOT measured), and planar / spatial projections are taken
// on those points. Other projection types on surfaces keep the earlier per-polygon-corner rule (NOT measured on surfaces).
E63.srfSamples=function(o){const c=o&&o.kind==='surfmsh'&&o.cp&&o.cp.nu&&o.cp.u&&o.cpSig===sig11(o.v)?o.cp:null;if(!c||c.subs41)return null;const S=E63.srfOf(c),W=3,
 nu=S.nu*W+(S.cu?0:1),nv=S.nv*W+(S.cv?0:1),P=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)P.push(S.at(i/W,j/W));return P};
(()=>{const base=E32.samples;E32.samples=o=>{const P=E63.srfSamples(o);return P?P.length:base(o)}})();
(()=>{const base=E41.uvs;E41.uvs=function(o,type){if(!['planarxy','planarxz','planaryz','spatial'].includes(type))return base.apply(this,arguments);const P0=E63.srfSamples(o);if(!P0)return base.apply(this,arguments);
 const G=o.stack&&o.stack.length?null:P0;if(!G)return base.apply(this,arguments);
 const lo=[0,1,2].map(k=>Math.min(...G.map(p=>p[k]))),hi=[0,1,2].map(k=>Math.max(...G.map(p=>p[k]))),c=lo.map((x,k)=>(x+hi[k])/2),sz=lo.map((x,k)=>hi[k]-x>1e-9?hi[k]-x:1),q=p=>p.map((x,k)=>(x-c[k])/sz[k]);
 return G.map(p=>{const Q=q(p);return type==='planarxy'?[Q[0]+.5,Q[1]+.5,0]:type==='planarxz'?[Q[0]+.5,Q[2]+.5,0]:type==='planaryz'?[Q[2]+.5,Q[1]+.5,0]:p.map((x,k)=>x-c[k])})}})();
