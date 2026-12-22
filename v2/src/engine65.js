
// ================================================================ engine65.js: follow-ups from the m63 measurements (softimage-results26, tests26;
// compared by cmp65/compare65.py). Hand-written; appended after the earlier engines.
const E65={};
// ---------------------------------------------------------------- 1. by Spine: what a change of the spine does (m63.spine.*)
// The rest shape is the spine as it was when the operator was applied (engine63). Measured: moving the curve object 1 along X, turning it 30
// degrees about Z, or moving its last control point up 2 (radius 2 and 4) moves each point within Radius of the rest curve by w x (how far its
// nearest rest-curve point moved), with no turn of its offset (turn 30: 3.6955,-1.5307 -> 3.6293,-1.2837 = the end point's move (-0.5359, 2) x
// 0.1235); w = 1 - smoothstep(distance / Radius) (0.1235 at 1.5607 of 2, as engine63 assumed). Replaces engine63's carried-frame rule.
(()=>{const base=applyOp;applyOp=function(op,V0,o){if(!op||op.k!=='byspine63')return base.apply(this,arguments);const c=byName(op.p.ref);if(!c||!op.p.rest)return V0;
 const R=op.p.rest,P=E63.polyOf(c,op.p.M);if(P.length!==R.length)return V0;if(P.every((p,i)=>Math.abs(p[0]-R[i][0])+Math.abs(p[1]-R[i][1])+Math.abs(p[2]-R[i][2])<1e-12))return V0;
 const rad=+op.p.radius||0,Wo=world(o),UWo=unworld20(o),ss=x=>x*x*(3-2*x);
 return V0.map(q=>{const p=Wo(q);let bi=0,bd=1e30,bt=0;for(let i=0;i<R.length-1;i++){const a=R[i],d=sub(R[i+1],a),L=dot(d,d),t=L>0?Math.max(0,Math.min(1,dot(sub(p,a),d)/L)):0,x=a.map((v,k)=>v+d[k]*t),e=Math.hypot(...sub(p,x));if(e<bd){bd=e;bi=i;bt=t}}
  if(bd>=rad)return q;const w=1-ss(bd/rad),mv=[0,1,2].map(k=>(P[bi][k]-R[bi][k])*(1-bt)+(P[bi+1][k]-R[bi+1][k])*bt);return UWo(p.map((v,k)=>v+w*mv[k]))})}})();
// ---------------------------------------------------------------- 2. NURBS texture samples on closed surfaces (m63.tmapuv.nurbs.sphere / .cylinder)
// Measured: the NURBS sphere has 625 samples (25 x 25) and the cylinder 475 (25 x 19): a closed direction ALSO gets spans x 3 + 1 samples (the seam
// sample twice); the UV map is the planar XY projection of the sample points (sphere: v 0 at the bottom pole, u = x / 8 + 0.5).
E63.srfSamples=function(o){const c=o&&o.kind==='surfmsh'&&o.cp&&o.cp.nu&&o.cp.u&&o.cpSig===sig11(o.v)?o.cp:null;if(!c||c.subs41)return null;const S=E63.srfOf(c),W=3,
 nu=S.nu*W+1,nv=S.nv*W+1,P=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)P.push(S.at(Math.min(S.nu,i/W),Math.min(S.nv,j/W)));return P};
// ---------------------------------------------------------------- 3. bone rest rotations after the first bone (m63.chaincrv.spiral4)
// Measured on Create Chain from Curve on the Spiral (4 bones, turns of 122, 143 and 177 degrees between bones): joints as engine63 puts them,
// but the second and fourth bones are turned over (global 178.33,-2.43,-87.22 and -0.02,-174.62,53.10; Z axes alternate -Z, +Z, -Z): a bone after the
// first is aimed with local rotation (0, ry, rz) whose rz stays within -90..90 (ry goes past 90 instead); the first bone keeps the full rz
// (150.74 measured). Chains drawn with smaller turns (every earlier measured chain) are unchanged by this.
(()=>{const base=rest19;rest19=function(root,J,rootRot){const out=base.apply(this,arguments);try{const c=root.chain,B=c.bones.map(byName),eff=byName(c.eff);if(B.length<2||B.some(b=>!b))return out;
 let changedAny=false,Mp=mm19(gx19(root).M,R19(B[0].rot));
 for(let i=1;i<B.length;i++){const b=B[i],dW=V19.sub(J[i+1],J[i]),dl=V19.un(mv19(tr19(Mp),dW))||[1,0,0];let rz=Math.hypot(dl[0],dl[1])<1e-12?0:Math.atan2(dl[1],dl[0])/D19,ry=-Math.asin(Math.max(-1,Math.min(1,dl[2])))/D19;
  if(Math.abs(rz)>90+1e-9){rz=rz>0?rz-180:rz+180;ry=180-ry;if(ry>180)ry-=360;changedAny=true}
  const rot=[0,ry,rz].map(x=>Math.abs(x)<1e-10?0:x);b.rot=rot;if(b.chain.joint)Object.assign(b.chain.joint,{prefrotx:rot[0],prefroty:rot[1],prefrotz:rot[2]});Mp=mm19(Mp,R19(rot));b.ge=eulC19(Mp,B[i-1].ge)}
 if(changedAny&&eff){const G=gx19(root);eff.rot=eulC19(mm19(tr19(G.M),Mp),[0,0,0]);eff.ge=B[B.length-1].ge.slice();if(c.st){c.st.effRot=eff.rot.slice();c.st.own=eff.ge.slice();c.st.shown=eff.ge.slice()}}}catch(e){}return out}})();
// ---------------------------------------------------------------- 4. Create Chain from Curve: one bone, and the <curve>_crv curve (m63.chaincrv.arc1 / arc3cns.crv)
// One bone: root at the start with no rotation, the bone aimed at the end (-45 on the Arc), effector on the end turned as the bone. With UseCns True the
// new <curve>_crv has 4 points (3 bones) = the points cutting the curve into equal lengths (0,4,0; 2,3.4641,0; 3.4641,2,0; 4,0,0), not the joints;
// what it and the chain do when the curve changes afterwards (Deform by Curve on _crv, measured once: m63.chaincrv.arc3cns.crv) is NOT built.
(()=>{const base=E63.chainFromCurve;E63.chainFromCurve=function(c,n,cns){const N=Math.max(1,Math.round(+n||5)),root=base.apply(this,arguments);if(!root)return root;
 const C=E63.curveLen(c),Q=[];for(let k=0;k<=N;k++)Q.push(C.at(C.total*k/N));
 if(N===1){const b=byName(root.chain.bones[0]),e=byName(root.chain.eff);root.rot=[0,0,0];if(b){const d=sub(Q[1],Q[0]),r=[0,-Math.asin(Math.max(-1,Math.min(1,(un13(d)||[1,0,0])[2])))/D19,Math.atan2(d[1],d[0])/D19].map(x=>Math.abs(x)<1e-10?0:x);b.rot=r;b.ge=r.slice();dirty(b);
   if(e){e.pos=sub(Q[1],Q[0]);e.rot=r.slice();e.ge=r.slice();if(root.chain.st){Object.assign(root.chain.st,{T:e.pos.slice(),tip:e.pos.slice(),effRot:e.rot.slice(),own:e.ge.slice(),shown:e.ge.slice(),dirty:false})}}}}
 if(cns){const k=objs.find(o=>o.name===c.name+'_crv');if(k){k.v=Q.map(p=>p.slice());k.f=[k.v.map((_,i)=>i)];dirty(k)}}changed();return root};
 if(typeof E41!=='undefined')E41.chainFromCurve=(c,n,cns)=>E63.chainFromCurve(c,n,cns)})();
