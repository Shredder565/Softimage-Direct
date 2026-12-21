
// ================================================================ engine51.js (round 51, workspace a51): Model ledger UNMEASURED-BUILT / RECORDED-ONLY entries,
// fixed from the batch-16 measurements (golden/softimage-results16.txt, tests golden/tests16.txt). Hand-written; compared by cmp51/compare51.py.
window.E51={};

// ---------------------------------------------------------------- 1. Align Bezier handles (AlignBezierKnotsTangents), measured m16.bezier.*
// Measured on a Bezier cubic with the handles of knot 2 out of line (m16.bezier.broken / uneven):
//  mode 0 (siCurveKnotAlignFwdTangentWithBwd): the forward handle turns onto the line of the backward one (kept on the far side), keeping its length;
//  mode 1 (siCurveKnotAlignBwdTangentWithFwd): the backward handle onto the forward one's line;
//  mode 2 (siCurveKnotAlignFwdAndBwdTangentsTogether): both onto the mean of the two unit directions (unweighted), each keeping its length;
//  modes 3, 4, 5 as round 41 (segment after / before / both made straight); mode 6 with one knot: nothing;
//  mode 7 (siCurveKnotMakeCorner): each handle of the knot points at the other handle of its own segment (P[a+1] toward P[a+2], P[a-1] toward P[a-2]),
//  keeping its length. The 8 menu commands' defaults (m16.cmd.curve) name the modes; the menu labels map: Align Bezier Handles = together (2),
//  Back to Forward = 1, Forward to Back = 0, Make Bezier-Knots Corners = 7, Make Knot Segments Linear = 5 (both segments; NOT measured which of
//  5 / 6 that menu entry passes: two of the nine command definitions carry modes 5 and 6 and the labels are not printed).
Object.assign(E41.ALIGN,{AlignFwdTangentWithBwd:0,AlignBwdTangentWithFwd:1,AlignFwdAndBwdTangentsTogether:2});
(()=>{const base=E41.alignBezier;E41.alignBezier=function(o,idx,mode,quiet){if(!(mode<=2||mode===7))return base.apply(this,arguments);
 if(!o||o.kind!=='crvlist')return 0;const cp=cpOf11(o);if(cp.closed)return 0;const d=cp.deg,K=E41.knots(cp),M=E41.mults(K),P=cp.p.map(p=>p.slice());
 const first=x=>K.findIndex(k=>Math.abs(k-x)<1e-9),bez=i=>i>=0&&i<M.length&&(M[i][1]>=d||i===0||i===M.length-1),at=i=>i===0?0:i===M.length-1?P.length-1:first(M[i][0]);
 const unit=v=>{const l=Math.hypot(...v);return l>1e-12?v.map(x=>x/l):null},len=v=>Math.hypot(...v);
 [...new Set(idx)].filter(i=>i>0&&i<M.length-1&&bez(i)).sort((x,y)=>x-y).forEach(i=>{const a=at(i);if(a<=0||a>=P.length-1)return;const A=P[a],bk=sub(P[a-1],A),fw=sub(P[a+1],A),ub=unit(bk),uf=unit(fw);
  if(mode===7){const tf=a+2<P.length?unit(sub(P[a+2],A)):null,tb=a-2>=0?unit(sub(P[a-2],A)):null;if(tf)P[a+1]=A.map((x,k)=>x+tf[k]*len(fw));if(tb)P[a-1]=A.map((x,k)=>x+tb[k]*len(bk));return}
  if(!ub||!uf)return;const dir=mode===0?ub.map(x=>-x):mode===1?uf:unit(uf.map((x,k)=>x-ub[k]));if(!dir)return;
  if(mode!==1)P[a+1]=A.map((x,k)=>x+dir[k]*len(fw));if(mode!==0)P[a-1]=A.map((x,k)=>x-dir[k]*len(bk))});
 snap();E41.setCurve(o,{...cp,p:P,knots:K});changed();if(!quiet)say('Aligned Bezier handles of '+o.name+' (mode '+mode+')');return 1}})();
(()=>{const _c=cmd;cmd=function(P,label){const fn=_c.apply(this,arguments);if(!/Modify > Curve$/.test(P))return fn;const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim();
 const m={'align bezier handles':2,'align bezier handles back to forward':1,'align bezier handles forward to back':0}[n];if(m==null)return fn;
 return()=>{const o=sels.find(q=>q.kind==='crvlist'&&!cpOf11(q).loose);if(!o)return fn&&fn();lastCmd=[P,label];const c=cpOf11(o),M=E41.mults(E41.knots(c));
  let ks=null;if(comp==='point'&&cs.size){ks=[...new Set([...cs].map(i=>{const p=o.v[i];let best=0,bd=1e30;M.forEach(([x],k)=>{const dd=Math.hypot(...sub(p,NC11.at(c,x)));if(dd<bd){bd=dd;best=k}});return best}))]}
  return E41.alignBezier(o,ks||M.map((_,i)=>i),m)}}})();

// ---------------------------------------------------------------- 2. Curve Reparameterize (CrvReparam), measured m16.crv.reparam.knots / .arc
// The control points stay; the knot vector is replaced. reparam 2: each span between successive distinct knots gets a length proportional to the
// straight distance between the curve's points at those knots (chord length on the knot points); reparam 3: proportional to the square root of that
// distance (centripetal). The new knots run over the old range. reparam 0 and 1 left both measured curves unchanged (their knots were evenly spaced;
// 0 is taken here as "evenly spaced", 1 as "keep": NOT told apart by the measurements). The menu passes the default, reparam 1: no change.
E51.reparamKnots=function(cp,mode){const K=E41.knots(cp),M=E41.mults(K),lo=M[0][0],hi=M[M.length-1][0];if(mode===1||M.length<3)return K.slice();
 let w;if(mode===0)w=M.slice(1).map(()=>1);else{const pts=M.map(([x])=>NC11.at(cp,x));w=pts.slice(1).map((p,i)=>{const dd=Math.hypot(...sub(p,pts[i]));return mode===3?Math.sqrt(dd):dd})}
 const tot=w.reduce((a,b)=>a+b,0)||1;let acc=0;const X=[lo];w.forEach((x,i)=>{acc+=x;X.push(i===w.length-1?hi:lo+(hi-lo)*acc/tot)});
 const out=[];M.forEach(([,m],i)=>{for(let j=0;j<m;j++)out.push(X[i])});return out};
E51.reparamCrv=function(o,mode){const cp=cpOf11(o);if(!o||o.kind!=='crvlist'||cp.loose||cp.closed)return 0;const K=E51.reparamKnots(cp,mode==null?1:+mode);snap();E41.setCurve(o,{...cp,p:cp.p.map(p=>p.slice()),knots:K});changed();return 1};

// ---------------------------------------------------------------- 3. NURBS surface knots: Open/Close, Insert Knot Curve, Snip (measured m16.srf.*)
E51.uniK=(n,deg)=>{const K=NC11.knotsOpen(n,deg);while(K.length<n+deg-1)K.push(K[K.length-1]);return K};
// the knot vector Softimage prints for a closed direction (n + 1 values): stored as k51 when Open/Close made it, else the primitive's 0..n
E51.closedK=(D,n)=>D.k51?D.k51.slice():[...Array(n+1).keys()];
// open -> closed: the clamped ends lose their extra multiplicity and the spans wrap: deg-1 knots before the first value (the last spans repeated
// backwards), the rest after the last (the first spans repeated); e.g. 0,0,0,1,..,8,8,8 -> -2,-1,0,..,9 and 0,0,0,1,2,2,2,3,4,4,4,5,6,6,6 ->
// -2,-1,0,1,2,2,2,3,4,4,4,5,6,7 (m16.srf.openclose.cylinder closev). closed -> open: evenly spaced clamped knots on the same control points
// (cylinder U 0..8 -> 0,0,0,1,2,3,4,5,5,5).
E51.closeK=function(K,n,deg){const M=E41.mults(K),core=[];M.forEach(([x,m],i)=>{const k=i===0||i===M.length-1?1:m;for(let j=0;j<k;j++)core.push(x)});
 const sp=core.slice(1).map((x,i)=>x-core[i]),before=[],after=[];let x=core[0];for(let i=0;i<deg-1;i++){x-=sp[(sp.length-1-i%sp.length+sp.length)%sp.length];before.unshift(x)}
 x=core[core.length-1];for(let i=0;before.length+core.length+after.length<n+1;i++){x+=sp[i%sp.length];after.push(x)}return before.concat(core,after)};
E51.srfOpenClose=function(s,cu,cv){const c=s&&s.cp;if(!c||!c.u||s.cpSig!==sig11(s.v)||c.subs41)return 0;const R=E41.srfRows(s);
 const flip=(D,n,on)=>{if(!on)return D.closed?{...D}:{...D,knots:E41.fullK(D,n)};if(D.closed)return{deg:D.deg,closed:false,knots:E51.uniK(n,D.deg)};return{deg:D.deg,closed:true,knots:null,k51:E51.closeK(E41.fullK(D,n),n,D.deg)}};
 const U=flip(c.u,c.nu,cu),V=flip(c.v,c.nv,cv);snap();lastGrid=null;G11.surf(s,R,U,V);if(U.k51)s.cp.u.k51=U.k51;if(V.k51)s.cp.v.k51=V.k51;changed();return 1};
// Insert Surface Knot (InsertSrfKnot on grid.knotcrvu[3] / knotcrvv[3]): the knot value of that knot curve gets `mult` more copies (multiplicity 1:
// 0,0,0,1,2,3,3,4,..; 2: three 3s); the surface keeps its shape. knotval / insdomain / SubSurfaceIndex changed nothing in the measurement.
E51.refit=function(s,dir,K,K2){const c=s.cp,D=dir==='u'?c.u:c.v;let R=E41.srfRows(s);const fit=row=>E41.reexpress({p:row,deg:D.deg,closed:false,knots:K},D.deg,K2).p;
 if(dir==='u')R=R.map(fit);else{const cols=R[0].map((_,k)=>fit(R.map(r=>r[k])));R=cols[0].map((_,j)=>cols.map(col=>col[j]))}return R};
E51.insertSrfKnot=function(s,dir,i,mult){const c=s&&s.cp;if(!c||!c.u||s.cpSig!==sig11(s.v)||c.subs41)return 0;const D=dir==='u'?c.u:c.v,n=dir==='u'?c.nu:c.nv;if(D.closed)return 0;
 const K=E41.fullK(D,n),M=E41.mults(K);if(!(i>0&&i<M.length-1))return 0;M[i][1]=Math.min(D.deg,M[i][1]+(mult||1));const K2=[];M.forEach(([x,k])=>{for(let j=0;j<k;j++)K2.push(x)});
 const R=E51.refit(s,dir,K,K2),U=dir==='u'?{deg:c.u.deg,closed:false,knots:K2}:{...c.u,knots:E41.fullK(c.u,c.nu)},V=dir==='v'?{deg:c.v.deg,closed:false,knots:K2}:{...c.v,knots:E41.fullK(c.v,c.nv)};
 snap();lastGrid=null;G11.surf(s,R,U,V);changed();return 1};
// Snip (SnipSrf, preset use1st=True snipall=False, on grid.knotcrvu[3] / knotcrvv[3]): the surface is cut at that knot curve and KEEPS ONLY THE FIRST
// PIECE in place (no new object: count 3->3; u: 6 x 11 control points, knots 0,0,0,1,2,3,3,3, x from -4 to -1).
E51.snipSrf=function(s,dir,i){const c=s&&s.cp;if(!c||!c.u||s.cpSig!==sig11(s.v)||c.subs41)return 0;const D=dir==='u'?c.u:c.v,n=dir==='u'?c.nu:c.nv;if(D.closed)return 0;
 const K=E41.fullK(D,n),M=E41.mults(K);if(!(i>0&&i<M.length-1))return 0;const x0=M[i][0];M[i][1]=D.deg;const K2=[];M.forEach(([x,k])=>{for(let j=0;j<k;j++)K2.push(x)});
 let R=E51.refit(s,dir,K,K2);const cut=K2.filter(x=>x<x0-1e-9).length+1;   // control points of the first piece
 const K3=K2.filter(x=>x<=x0+1e-9);if(dir==='u')R=R.map(r=>r.slice(0,cut));else R=R.slice(0,cut);
 const U=dir==='u'?{deg:c.u.deg,closed:false,knots:K3}:{...c.u,knots:E41.fullK(c.u,c.nu)},V=dir==='v'?{deg:c.v.deg,closed:false,knots:K3}:{...c.v,knots:E41.fullK(c.v,c.nv)};
 snap();lastGrid=null;G11.surf(s,R,U,V);changed();return 1};
// menu entries: Open/Close applies the operator with its defaults closeu=False closev=False, which change nothing (measured m10.srfmod.OpenClose.grid /
// .cylinder: points and knots kept; the cylinder stays closed in U); E51.srfOpenClose(o, closeu, closev) is the operator with those settings;
// Insert Knot Curve and Snip act on the middle u knot (the original asks for a knot curve to be picked: no selectable knot curves here).
(()=>{const _c=cmd;cmd=function(P,label){const fn=_c.apply(this,arguments);if(!/Modify > Surf\. Mesh$/.test(P))return fn;const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim();
 const S=()=>sels.find(o=>o.kind==='surfmsh'&&o.cp&&o.cp.u&&o.cpSig===sig11(o.v)&&!o.cp.subs41),mid=o=>Math.floor((E41.mults(E41.fullK(o.cp.u,o.cp.nu)||[0,1]).length-1)/2);
 if(n==='open/close')return()=>{const o=S();if(!o)return fn&&fn();lastCmd=[P,label];say('Open/Close on '+o.name+': the operator\'s defaults (closeu False, closev False) leave it as it is (measured); closing / opening a direction is its closeu / closev setting')};
 if(n==='insert knot curve')return()=>{const o=S();if(!o||o.cp.u.closed)return fn&&fn();lastCmd=[P,label];const i=mid(o);if(E51.insertSrfKnot(o,'u',i,1))say('Inserted a u knot curve in '+o.name+': '+o.cp.nu+' x '+o.cp.nv+' control points')};
 if(n==='snip')return()=>{const o=S();if(!o||o.cp.u.closed)return fn&&fn();lastCmd=[P,label];const i=mid(o);if(E51.snipSrf(o,'u',i))say('Snipped '+o.name+' at a u knot curve: the first piece is kept ('+o.cp.nu+' x '+o.cp.nv+' control points)')};
 return fn}})();

// ---------------------------------------------------------------- 4. Break Chain at Bone (BreakChainAtBone), measured m16.skel.break.*
// The command flips three settings of the bone (what DSScripts BreakChainAtJointProc sets): joint.pseudoroot_active (False -> True), joint.chntype
// (0 -> 1) and kine.local.cnspos (True -> False); a second call flips them back (m16.skel.break.twice: all as before, the whole chain solves again).
// With the break on, dragging the effector solves only the bones from the broken one to the effector, from where that bone starts; the bones
// before it keep their angles (bone1 broken, effector to 6,1: bone1 at 3,4 turns to -86.7213, bone2 to -0.0995; bone2 broken: bone2 turns to -90
// and the effector stops 2.8284 from 6,4 at 6,1.1716). Built for planar (2D) chains whose root is not turned; 3D chains and turned roots keep
// solving the whole chain (NOT measured).
E51.breakChain=function(b){if(!b||!b.chain||b.chain.role!=='bone')return 0;const r=chainOf19(b);snap();const j=b.chain.joint=Object.assign({},JOINTP19,b.chain.joint||{});
 const on=!(j.pseudoroot_active===true||j.pseudoroot_active==='True');j.pseudoroot_active=on;j.chntype=on?1:(r&&r.chain.bones[0]===b.name?1:0);b.cnspos51=!on;
 if(r&&r.chain.st)r.chain.st.dirty=true;changed();return 1};
E51.jnt=n=>{const b=byName(n);const j=b&&b.chain&&b.chain.joint||{};return{pseudoroot_active:!!(j.pseudoroot_active===true||j.pseudoroot_active==='True'),chntype:+(j.chntype||0),cnspos:b&&b.cnspos51===false?false:true,resplane:+(j.resplane||0)}};
(()=>{const base=solveChain14;solveChain14=function(root){const c=root&&root.chain,st=c&&c.st;if(!st||!c.bones)return base.apply(this,arguments);
 const bones=c.bones.map(byName),eff=byName(c.eff);if(!eff||bones.some(b=>!b||!b.chain))return base.apply(this,arguments);
 let k=-1;bones.forEach((b,i)=>{const j=b.chain.joint;if(i>0&&j&&(j.pseudoroot_active===true||j.pseudoroot_active==='True'))k=i});
 if(k<0||(c.dim&&c.dim!==2)||root.rot.some(x=>Math.abs(x)>1e-9)||bones.some(b=>Math.abs(b.rot[0])>1e-9||Math.abs(b.rot[1])>1e-9))return base.apply(this,arguments);
 const moved=V19.len(V19.sub(eff.pos,st.tip))>1e-9;if(!moved){st.dirty=false;refreshG19(root);return}
 const L=bones.map(b=>b.chain.length),A=[];let a=0;bones.forEach((b,i)=>{a+=b.rot[2]*D19;A.push(a)});const p=[[0,0]];for(let i=0;i<k;i++)p.push([p[i][0]+L[i]*Math.cos(A[i]),p[i][1]+L[i]*Math.sin(A[i])]);
 const B=p[k],T=eff.pos.slice(),dv=[T[0]-B[0],T[1]-B[1]],d=Math.hypot(...dv);if(d<1e-9){eff.pos=st.tip.slice();refreshG19(root);return}
 const Ls=L.slice(k),nb=Ls.length,side=nb>1&&+bones[k+1].chain.joint.prefrotz>0?-1:1,ua=Math.atan2(dv[1],dv[0]);
 let res;if(nb===1)res={q:[[0,0],[Ls[0],0]],th:[0]};else if(nb===2)res=solve2_19(Ls,d,side);else res=solveN19(Ls,bones.slice(k).map(b=>(+b.chain.joint.prefrotz||0)*D19),d,side,1e-3,0.06);
 const prev=k>0?A[k-1]:0,g0=ua+res.th[0];bones[k].rot=[0,0,w180_19((g0-prev)/D19)];for(let i=1;i<nb;i++)bones[k+i].rot=[0,0,w180_19(res.th[i]/D19)];
 bones.forEach(b=>{b.rot=b.rot.map(x=>Math.abs(x)<1e-10?0:x)});const q=res.q[nb],cu=Math.cos(ua),su=Math.sin(ua);
 eff.pos=[B[0]+q[0]*cu-q[1]*su,B[1]+q[0]*su+q[1]*cu,0].map(x=>Math.abs(x)<1e-12?0:x);let g=0;bones.forEach(b=>g+=b.rot[2]);eff.rot=[0,0,w180_19(g)];
 Object.assign(st,{T:eff.pos.slice(),tip:eff.pos.slice(),effRot:eff.rot.slice(),dirty:false});refreshG19(root);st.shown=byName(c.eff).ge.slice()}})();

// ---------------------------------------------------------------- 5. Store / Apply Skeleton Pose on a bone chain (measured m16.skel.storepose.modes)
// Measured: the StoreAction menu entries' modes (Store Skeleton Pose passes mode 4); storing the bones' rotz values as static values (mode 1) and
// applying that source after the first bone was turned by 40 degrees put every bone and the effector back (bone 53.1301, bone1 0, bone2 45,
// effector 8,6). Here Store Skeleton Pose keeps each bone's local rotation in the chain, Apply Skeleton Pose puts them back and the effector on
// the tip again. (The mode-4 call itself, scripted on the three bones, returned no source in the measurement: what it stores is NOT measured.)
E51.storePose=function(o){const r=chainOf19(o);if(!r)return 0;r.chain.pose51=r.chain.bones.map(n=>{const b=byName(n);return b?b.rot.slice():null});return 1};
E51.applyPose=function(o){const r=chainOf19(o);if(!r||!r.chain.pose51)return 0;snap();const bones=r.chain.bones.map(byName);bones.forEach((b,i)=>{if(b&&r.chain.pose51[i])b.rot=r.chain.pose51[i].slice()});
 const e=byName(r.chain.eff),st=r.chain.st;if(e&&r.rot.every(x=>Math.abs(x)<1e-9)&&bones.every(b=>b&&Math.abs(b.rot[0])<1e-9&&Math.abs(b.rot[1])<1e-9)){let a=0,p=[0,0];bones.forEach(b=>{a+=b.rot[2]*D19;p=[p[0]+b.chain.length*Math.cos(a),p[1]+b.chain.length*Math.sin(a)]});
  e.pos=[p[0],p[1],0].map(x=>Math.abs(x)<1e-12?0:x);e.rot=[0,0,w180_19(a/D19)];if(st)Object.assign(st,{T:e.pos.slice(),tip:e.pos.slice(),effRot:e.rot.slice(),dirty:false})}
 refreshG19(r);changed();return 1};
(()=>{const _c=cmd;cmd=function(P,label){const fn=_c.apply(this,arguments);if(!/Create > Skeleton$/.test(P))return fn;const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim();
 const ch=()=>sels.find(o=>o.chain&&chainOf19(o));
 if(n==='break chain at bone')return()=>{const b=sels.find(o=>o.chain&&o.chain.role==='bone');if(!b)return fn&&fn();lastCmd=[P,label];E51.breakChain(b);
  say('Break Chain at Bone: '+b.name+(E51.jnt(b.name).pseudoroot_active?' now starts its own IK (the bones before it stay put when the effector moves)':' is joined to the chain again'))};
 if(n==='store skeleton pose')return()=>{const o=ch();if(!o)return fn&&fn();lastCmd=[P,label];E51.storePose(o);say('Stored the pose of '+chainOf19(o).name+"'s bones")};
 if(n==='apply skeleton pose')return()=>{const o=ch();if(!o)return fn&&fn();if(!chainOf19(o).chain.pose51)return say(chainOf19(o).name+' has no stored pose (Store Skeleton Pose first)');lastCmd=[P,label];E51.applyPose(o);say('Applied the stored pose to '+chainOf19(o).name)};
 return fn}})();

// ---------------------------------------------------------------- 6. Volume deform (Proportional Volume operator), measured m16.vol.*
// Measured: (a) SIGetPrimVolumeDeform on the 4-radius sphere (what Attach/Detach Volume Deform does with only the object selected) makes
// volume_deform at the origin and the operator; the sphere is unchanged; moving the volume by 3 moves EVERY point by 1.1547 = 3 x 0.3849.
// (b) GetPrim SphereVolume moved to 3 before ApplyOp (and InitPropVolume): nothing moves, then or after the volume moves on; with the profile
// FCurve set from (0:1, 100:0) to (0:0, 100:1) every point moves by the volume's whole offset from where it was made (3, then 4).
// Rule built: a point's weight = profile(100 x d / R), d = its distance from the volume's centre where the volume was made, R the volume's reach;
// the profile is the FCurve with flat tangents at its keys (two keys: 1 - (3x^2 - 2x^3) for the default; 0.3849 at d/R = 0.57735); beyond R the
// last key's value. The point follows the volume's motion since it was made (p + w (M_now M_made^-1 p - p)). R: for the fitted volume
// (SIGetPrimVolumeDeform) the half-diagonal of the object's bounding box (4 x sqrt 3 = 6.9282 here, which gives the measured 0.3849); for the
// plain SphereVolume primitive 1 (NOT measured: every measurement only shows R <= 4, the sphere's points all stayed outside it).
E51.herm=function(K,x){if(!K||!K.length)return 0;if(x<=K[0][0])return K[0][1];const l=K[K.length-1];if(x>=l[0])return l[1];let i=0;while(i<K.length-2&&x>K[i+1][0])i++;
 const [x0,y0]=K[i],[x1,y1]=K[i+1],t=(x-x0)/(x1-x0||1),s=t*t*(3-2*t);return y0+(y1-y0)*s};
E51.M=o=>{const W=world(o),c=W([0,0,0]);return{c,ax:[W([1,0,0]),W([0,1,0]),W([0,0,1])].map(p=>sub(p,c))}};
E51.volInfo=v=>{if(!v.vol51)v.vol51={R:1,made:{pos:v.pos.slice(),rot:v.rot.slice(),scl:v.scl.slice()}};return v.vol51};
(()=>{const base=applyOp;applyOp=function(op,V0,o){if(!op||op.k!=='byvol')return base.apply(this,arguments);const P=op.p,r=byName(P.ref);if(!r)return V0;
 const I=E51.volInfo(r),prof=P.profile51||[[0,1],[100,0]],pw=(P.power51==null?100:P.power51)/100,W=world(o);
 const tmp={pos:I.made.pos,rot:I.made.rot,scl:I.made.scl,parent:r.parent},Wm=world(tmp),now=world(r),c0=Wm([0,0,0]);
 // inverse of the made transform by solving with its axes (no shear in AfterImage transforms)
 const ax=[Wm([1,0,0]),Wm([0,1,0]),Wm([0,0,1])].map(p=>sub(p,c0)),inv=p=>{const d=sub(p,c0);return ax.map(a=>{const l2=a[0]*a[0]+a[1]*a[1]+a[2]*a[2]||1;return(d[0]*a[0]+d[1]*a[1]+d[2]*a[2])/l2})};
 return V0.map(q=>{const p=W(q),dd=Math.hypot(...sub(p,c0)),w=E51.herm(prof,100*Math.min(1,dd/(I.R||1)))*pw;if(Math.abs(w)<1e-12)return q;const m=now(inv(p));return toL(o,p.map((x,i)=>x+(m[i]-x)*w))})}})();
// Attach/Detach Volume Deform with only meshes selected: a volume fitted to them (SIGetPrimVolumeDeform), named volume_deform, at the centre of their
// bounding box, reach = its half-diagonal; the operator goes on each mesh.
E51.fitVolume=function(list){list=list.filter(o=>isMesh(o));if(!list.length)return null;const lo=[1e30,1e30,1e30],hi=[-1e30,-1e30,-1e30];
 list.forEach(o=>{const W=world(o);ev(o).forEach(q=>{const p=W(q);for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],p[k]);hi[k]=Math.max(hi[k],p[k])}})});
 const c=lo.map((x,k)=>(x+hi[k])/2),R=Math.hypot(...hi.map((x,k)=>(x-lo[k])/2));snap();act('Get > Primitive > Control Object','Volume Deform');const v=sel;if(!v)return null;
 v.pos=c.map(x=>Math.abs(x)<1e-12?0:x);v.vol51={R,made:{pos:v.pos.slice(),rot:v.rot.slice(),scl:v.scl.slice()}};list.forEach(o=>{o.stack.push({k:'byvol',p:{ref:v.name,ampl:.5}});dirty(o)});dirty(v);changed();return v};
(()=>{const _c=cmd;cmd=function(P,label){const fn=_c.apply(this,arguments);const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim();
 if(/Modify > Component$/.test(P)&&n==='attach/detach volume deform')return()=>{if(sels.length&&sels.every(o=>isMesh(o))&&!sels.some(o=>o.stack.some(s=>s.k==='byvol'))){lastCmd=[P,label];const v=E51.fitVolume(sels.slice());if(v)return say('Attach/Detach Volume Deform: '+v.name+' fitted to '+sels.length+' object(s) (reach '+(+v.vol51.R.toFixed(4))+'); move it to deform them')}return fn&&fn()};
 return fn}})();
// the volume primitive remembers where it was made (the place its motion is measured from)
(()=>{const _c=cmd;cmd=function(P,label){const fn=_c.apply(this,arguments);if(!fn||!/Get > Primitive > Control Object$/.test(P)||!/^volume deform$/i.test(String(label).trim()))return fn;
 return function(){const n0=objs.length,r=fn.apply(this,arguments);objs.slice(n0).forEach(o=>{if(!o.vol51)o.vol51={R:1,made:{pos:o.pos.slice(),rot:o.rot.slice(),scl:o.scl.slice()}}});return r}}})();

// ---------------------------------------------------------------- 7. Referenced model resolutions (measured m16.zzref.*)
// A model exported and referenced back has two resolutions: 0 Offloaded and 1 (res1, active). SetResolutionOfRefModels 0 (OffLoaded entry)
// unloads it (active_resolution 0, its cube no longer listed); 1 loads it again; 2 and 3 (Second / Third Resolution entries: Medium / High in the
// command definitions) leave it as it is: the model has no such resolution (active_resolution stays 1). Make Referenced Model Local: kind 0,
// referenced_model False, the cube kept. Update / Commit / Add Empty Delta printed the model unchanged.
(()=>{const _c=cmd;cmd=function(P,label){const fn=_c.apply(this,arguments);if(!/^Modify > Model/.test(P))return fn;const n=String(label).toLowerCase().replace(/[. ]+$/,'').trim();
 const res={offloaded:0,'first resolution':1,'second resolution':2,'third resolution':3}[n];if(res==null||!fn)return fn;
 return function(){const g=sels.find(o=>o.kind==='group')||objs.find(o=>o.kind==='group'&&sels.some(s=>(o.members||[]).includes(s.name)));
  if(g&&g.refd&&res>=(g.refd.nres||2)){lastCmd=[P,label];return say(g.name+' has no '+label.toLowerCase()+' (its resolutions: Offloaded, res1): left at '+(g.refd.res?'res1':'Offloaded'))}return fn.apply(this,arguments)}}})();

// ---------------------------------------------------------------- 8. Get > Property entries that were recorded only (measured m16.prop.*)
// Each property is made with the name, type and settings Softimage gave it in the measurement (AddProp / the menu command's preset on a cube).
// An object's property list is then Softimage's six defaults (Kinematics, Visibility, Ambient Lighting, Scene_Material, Geometry Approximation,
// Display: a default made local moves to the end) followed by the added properties in order. Settings are kept for the property pages; nothing in
// the preview draws them.
E51.kv=s=>{const o={};String(s).replace(/(\w+)=(.*?)(?= \w+=|$)/g,(m,k,v)=>{o[k]=v==='True'?true:v==='False'?false:v!==''&&isFinite(+v)?+v:v;return''});return o};
E51.PROPS={
 rendermap:{name:'RenderMap',type:'rendermap',p:'attribute=0 considerbump=True maptype=0 uvprop= resolutionx=256 resolutiony=256 supersampling=1 imagefile=RenderMap.pic red=0 green=0 blue=0 alpha=1 partial=0 cav= illum=True shadows=False reflection=True refraction=True camdist=0 camdir=1 jitter=True frontfacing=True backfacing=True sampmethod=1 covinalpha=False covinfile=False covimagefile=RenderMap_cov.pic spill=1 overwritecavalpha=True vertaveraging=False squaretex=True ccmode=0 ccgamma=1 cccontrast=0.5 cchue=0 ccsaturation=0 cclevel=0 addownernm=False fgsmooth=30 rvinset=0.0045 imageformat=pic imagedatatype=RGBA imagebitdepth=3 covimageformat=pic covimagedatatype=RGBA covimagebitdepth=3 nrmimagefile=RenderMap_nrm.pic nrmimageformat=pic nrmimagedatatype=RGBA nrmimagebitdepth=3 basisimageformat=pic basisimagedatatype=RGBA basisimagebitdepth=3 ubasisimagefile=RenderMap_u.pic vbasisimagefile=RenderMap_v.pic posimagefile=RenderMap_pos.ct posimageformat=ct posimagedatatype=RGBA posimagebitdepth=21 surf_enabled=True nrm_enabled=False ubasis_enabled=False vbasis_enabled=False pos_enabled=False dpth_enabled=False nrmtype=0 basisspace=0 nrmspace=2 basisuvprop= positionspace=0 perpbasis=True autobasis=True userbasis= nrmcav= ubasiscav= vbasiscav= poscav= dpthcav= ignoreobjs=False bidirtrace=False _spacer_= ambient=False diffuse=False specular=False dpthimagefile=RenderMap_dpth.ct dpthimageformat=ct dpthimagedatatype=RGBA dpthimagebitdepth=21 occdarkcolorr=0 occdarkcolorg=0 occdarkcolorb=0 occdarkcolora=1 occbrightcolorr=1 occbrightcolorg=1 occbrightcolorb=1 occbrightcolora=1 occspread=1 occsamples=100 precisiondatatype=0 occmaxdistance=0 occreflective=False occoutputmode=0 occocclusioninalpha=False occlusion_interaction=0'},
 annotation:{name:'Annotation',type:'customparamset',p:'title= text=<type your comments here>  <Enter allows to change line> keyword= flag1=False flag2=False'},
 attrdisplay:{name:'AttributeDisplay',type:'attributedisplay',p:"attrname= attrtype=-1 attrstructure=0 attrcontext=0 enable=True displaymodecombo=Numeric displaymode=0 displaylabel= position=0 offsetx=0 offsety=0 scale=1 userange=False rangestart=0 rangeend=10000 rangestep=1 subarray=False arraystart=0 arrayend=10 usecolor=True colorr=0.62 colorg=1 colorb=0.62 colora=1 skipdefault=False global=False selectedonly=False lastposition=0 drawontop=True percentage=100"},
 display:{name:'Display',type:'display',local:1,p:'staticsel=8 intsel=8 playbacksel=8 staticunselnear=8 intunselnear=8 playbackunselnear=8 staticunselfar=8 intunselfar=8 playbackunselfar=8 wirecol=0 neardist=100 wirecolorrgb=0 wirecolorr=0 wirecolorg=0 wirecolorb=0 xray=1'},
 geomapprox:{name:'Geometry Approximation',type:'geomapprox',local:1,p:'gapproxvwparam=0 gapproxvwustep=3 gapproxvwvstep=3 gapproxvwcustep=6 gapproxvwscustep=6 gapproxrsangdep=0 gapproxrsstpmin=0 gapproxrsstpmax=3 gapproxrsvwdep=False gapproxrslgth=0 gapproxrsdist=0 gapproxrsangle=30 gapproxsu=3 gapproxsv=3 gapproxrsany=False gapproxrsfinelgth=0.5 gapproxrsfinestpmin=0 gapproxrsfinestpmax=7 gapproxrsfinevwdep=False gapproxrsfinesharp=0 gapproxrdangdep=0 gapproxrdstpmin=0 gapproxrdstpmax=3 gapproxrdvwdep=False gapproxrdlgth=0 gapproxrddist=0 gapproxrdangle=0 gapproxdu=0 gapproxmaxdisp=2 gapproxrdany=False gapproxrdfinelgth=0.5 gapproxrdfinestpmin=0 gapproxrdfinestpmax=7 gapproxrdfinevwdep=False gapproxrdfinesharp=0 gapproxrtangdep=0 gapproxrtstpmin=0 gapproxrtstpmax=3 gapproxrtvwdep=False gapproxrtlgth=0 gapproxrtdist=0 gapproxrtangle=30 gapproxtu=3 gapproxrtany=False gapproxrtfinelgth=0.5 gapproxrtfinestpmin=0 gapproxrtfinestpmax=7 gapproxrtfinevwdep=False gapproxrtfinesharp=0 gapproxmoqn=False gapproxmoad=True gapproxmoan=60 gapproxmote=False gapproxmosl=0 gapproxmosr= gapproxmopt=3 gapproxmordrsl=0 gapproxhocrvdeg=1 gapproxhocrvosl=0 gapproxhocrvrsl=0'},
 // made on a cube moved to 1,2,3 and turned 30 about Y: the stored state is still the identity (measured)
 statickine:{name:'Static_KineState',type:'StaticKineState',p:'sclx=1 scly=1 sclz=1 posx=0 posy=0 posz=0 orix=0 oriy=0 oriz=0'},
 synoptic:{name:'Synoptic_Property',type:'synoptic',p:'displayname= path='},
 xfsetup:{name:'Transform Setup',type:'transformsetup',p:'tool=0 xaxis=True yaxis=True zaxis=True cog=False scale=0 rotate=3 translate=2'},
 override:{name:'Override',type:'#Override',p:''},
 material:{name:'Material',type:'material',local:1,p:''},
 mappingtemplate:{name:'MappingTemplate',type:'MixerProp',p:'Active=True'}};
E51.DEFAULTS=[['Kinematics','kine'],['Visibility','visibility'],['Ambient Lighting','AmbientLighting'],['Scene_Material','material'],['Geometry Approximation','geomapprox'],['Display','display']];
E51.addProp=function(o,key,quiet){const D=E51.PROPS[key];if(!o||!D)return null;o.pp51=o.pp51||[];
 if(D.local){const had=o.pp51.find(q=>q.key===key);if(had)return had}
 let name=D.name;if(!D.local){let i=0;while(o.pp51.some(q=>q.name===name))name=D.name+(++i)}
 const P={key,name,type:D.type,local:!!D.local,params:Object.assign({Name:name},E51.kv(D.p))};o.pp51.push(P);(o.props=o.props||[]).push(name+(D.local?' (local)':''));return P};
E51.propList=o=>{const loc=new Set((o.pp51||[]).filter(q=>q.local).map(q=>q.key==='material'?'Scene_Material':q.name));
 return E51.DEFAULTS.filter(([n])=>!loc.has(n)).map(([n,t])=>n+'/'+t).concat((o.pp51||[]).map(q=>q.name+'/'+q.type))};
E51.delOverride=function(o){if(!o||!o.pp51)return 0;const n=o.pp51.length;o.pp51=o.pp51.filter(q=>q.key!=='override');o.props=(o.props||[]).filter(x=>!/^Override\d*$/.test(x));return n-o.pp51.length};
// Polygon Cluster Visibility (AddProp "Component Visibility" on cube.poly[0,1]): a polygon cluster named Polygon holding the selected polygons,
// with a Visibility property (type clsvisibility: viewvis, rendvis, selectability all True); the cluster also lists Ambient Lighting and
// Scene_Material (as measured).
E51.polyVis=function(o,ids){if(!o||o.kind!=='polymsh'||!ids.length)return null;o.clusters=o.clusters||[];const nm=E32.ucl(o,'Polygon');
 const c={name:nm,comp:'polygon',ids:[...ids].sort((a,b)=>a-b),props:['Ambient Lighting','Scene_Material','Visibility'],vis51:{viewvis:true,rendvis:true,selectability:true}};o.clusters.push(c);E32.listProp(o,nm+'.Visibility');return c};
// User data map (UserDataMap on a point cluster, measured m16.prop.udmap.om): one value per point, empty until set; a text value has a size of
// 2 bytes per character (hello16: 14).
E51.userDataMap=function(o,ids,name){if(!o||!isMesh(o))return null;o.clusters=o.clusters||[];const nm=E32.ucl(o,'udmcls');
 const c={name:nm,comp:'point',ids:(ids&&ids.length?ids:o.v.map((_,i)=>i)).slice().sort((a,b)=>a-b),props:[name||'UDM'],udm51:{}};o.clusters.push(c);E32.listProp(o,nm+'.'+(name||'UDM'));return c};
E51.udmSet=(c,i,val)=>{c.udm51[i]=String(val);return 1};
E51.udmItem=(c,i)=>{const v=c.udm51[i];return v==null?{empty:true,size:0}:{empty:false,value:v,size:2*v.length}};
// Create2DMap (Texture Map > Texture Map, measured m16.prop.tmap.TextureMap.*): a TextureProp named Texture_Map on the object; when the object has a
// texture projection it also goes on the projection's cluster, with UVReference = that projection and BindUV True; on a bare object UVReference
// is empty and BindUV False.
E51.TMAPP='RepeatU=1 RepeatV=1 RepeatW=1 UAlternate=False VAlternate=False WAlternate=False RemapMinU=0 RemapMinV=0 RemapMinW=0 RemapMaxU=1 RemapMaxV=1 RemapMaxW=1 ImageClipName=Clips.noIcon_pic';
E51.textureMap=function(o,name,bind){if(!o||!isMesh(o))return null;const c=(o.clusters||[]).find(q=>q.name==='Texture_Coordinates_AUTO'&&q.comp==='sample'),proj=c&&c.props.find(p=>c.proj32&&c.proj32[p]);
 const nm=E32.uprop((o.props||[]).filter(x=>!x.includes('.')),name||'Texture_Map');E32.listProp(o,nm);if(c)c.props.push(nm);
 (o.tmap51=o.tmap51||{})[nm]=Object.assign({Name:nm,UVReference:proj||''},E51.kv(E51.TMAPP),{BindUV:bind==null?!!proj:!!bind});return nm};
// Vertex colours start at 0.7529 (192/255) in R, G and B and 1 in alpha on every sample (measured m16.prop.cav), the property's datatype 0.
(()=>{const base=E32.vertexColor;E32.vertexColor=function(o,name){const r=base.apply(this,arguments);if(!r)return r;const last=(o.props||[])[o.props.length-1]||'',cn=last.split('.')[0],c=(o.clusters||[]).find(q=>q.name===cn);if(!c)return r;const p=last.split('.')[1];
 (c.cav51=c.cav51||{})[p]=c.ids.map(()=>[0.7529,0.7529,0.7529,1]);say('Vertex color property '+o.name+'.'+c.name+'.'+p+' on '+c.ids.length+' sample(s): every colour starts at 0.7529 grey, alpha 1 (not drawn in the preview)');return r}})();
// GATOR (Gator preset, ApplyGenOp "cube;sphere"): a TransferAttributes operator on the target with the measured settings; from a source with no
// texture / colour properties nothing is transferred (uv[] stayed empty). The preview records the operator and its settings.
E51.GATOR='inputreadregion=3 planeref=1 planenormal=0 mirrorproperties=False method=2 relativesurfaceinversion=0 preservediscontinuities=True pointoverlaptolerance=0.01 shouldtransferenvelope=True';
E51.gator=function(t,s){if(!t||!s||!isMesh(t)||!isMesh(s))return 0;snap();(t.gator51=t.gator51||[]).push(Object.assign({source:s.name},E51.kv(E51.GATOR)));changed();return 1};
(()=>{const _c=cmd;cmd=function(P,label){const fn=_c.apply(this,arguments);if(!/^Get > Property/.test(P))return fn;const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim(),sub=P.replace(/^Get > Property( > )?/,'').toLowerCase();
 const objsSel=()=>sels.filter(o=>o.kind!=='group'),one=(key,msg)=>()=>{const L=objsSel();if(!L.length)return say('Select an object first');snap();lastCmd=[P,label];const got=L.map(o=>E51.addProp(o,key)).filter(Boolean);changed();say(msg+' on '+L.map(o=>o.name).join(', ')+': '+got[0].name+(got[0].local?' (made local)':''))};
 if(sub===''){const k={'render map':'rendermap','annotation':'annotation','attribute display':'attrdisplay','display':'display','geometry approximation':'geomapprox','static kinestate':'statickine','synoptic':'synoptic','transform setup':'xfsetup','override':'override'}[n];
  if(k)return one(k,label+' property');
  if(n==='delete override')return()=>{const L=objsSel();snap();lastCmd=[P,label];const k2=L.reduce((s,o)=>s+E51.delOverride(o),0);changed();say(k2?'Deleted the Override property of '+L.map(o=>o.name).join(', '):'Delete Override: the selection has no Override')};
  if(n==='polygon cluster visibility')return()=>{const o=sel;if(!o||o.kind!=='polymsh'||comp!=='polygon'||!cs.size)return say('Polygon Cluster Visibility: select polygons of a polygon mesh first');snap();lastCmd=[P,label];const c=E51.polyVis(o,[...cs]);changed();say('Cluster '+c.name+' ('+c.ids.length+' polygons) with a Visibility property (view, render, selectable: on)')};
  if(n==='gator')return()=>{if(sels.length<2)return say('GATOR: select the target, then Shift-click the source object');lastCmd=[P,label];E51.gator(sels[0],sels[1]);say('GATOR on '+sels[0].name+' from '+sels[1].name+': TransferAttributes operator (inputreadregion=3, method=2); nothing to transfer is drawn in the preview')}}
 if(sub==='store in override'){const mk=(o,extra)=>{if(extra)E51.addProp(o,extra);if(!(o.pp51||[]).some(q=>q.key==='override'))E51.addProp(o,'override')};
  const extra={materials:'material','geometry approximation':'geomapprox'}[n];if(['materials','visibility','geometry approximation','selected properties'].includes(n))return()=>{const L=objsSel();if(!L.length)return say('Select an object first');snap();lastCmd=[P,label];L.forEach(o=>mk(o,extra));changed();say('Store in Override > '+label+': Override property on '+L.map(o=>o.name).join(', ')+(extra?' ('+label.toLowerCase()+' made local first)':''))}}
 if(sub==='user data map'){
  if(n==='new template')return one('mappingtemplate','New Template');
  if(n==='set user data value')return()=>{const o=sel;if(!o||!isMesh(o))return say('Set User Data Value: select points of a mesh first');const ids=comp==='point'&&cs.size?[...cs]:null;
   ask('User data value',[['Value','']],([v])=>{snap();lastCmd=[P,label];let c=(o.clusters||[]).find(q=>q.udm51&&(!ids||ids.every(i=>q.ids.includes(i))));if(!c)c=E51.userDataMap(o,ids);(ids||c.ids).forEach(i=>E51.udmSet(c,i,v));changed();say('User data '+JSON.stringify(v)+' on '+(ids||c.ids).length+' point(s) of '+o.name+' ('+c.name+'.'+c.props[0]+')')})};
  if(n==='edit user data value')return()=>{const o=sel,c=o&&(o.clusters||[]).find(q=>q.udm51);if(!c)return say('Edit User Data Value: the selection has no user data map');const set=Object.keys(c.udm51);say(c.name+'.'+c.props[0]+': '+set.length+' of '+c.ids.length+' values set'+(set.length?' ('+set.slice(0,5).map(i=>i+'='+JSON.stringify(c.udm51[i])).join(', ')+')':''))}}
 if(sub==='texture map'){
  if(n==='texture map')return()=>{const o=sel;if(!o||!isMesh(o))return say('Texture Map: select a mesh first');snap();lastCmd=[P,label];const m=E51.textureMap(o);changed();say('Texture map '+m+' on '+o.name+(o.tmap51[m].UVReference?' using '+o.tmap51[m].UVReference:' (no projection to use yet)'))};
  if(n==='camera')return()=>{const o=sel;if(!o||!isMesh(o))return say('Texture Map > Camera: select a mesh first');lastCmd=[P,label];E32.projection(o,'uv',0,1);snap();const m=E51.textureMap(o,'_6',false);changed();say('Texture map '+m+' with a camera (UV) projection on '+o.name)}}
 if(sub==='texture projection'&&n==='create new projection')return()=>{const o=sel;if(!o||!isMesh(o))return say('Create New Projection: select a mesh first');lastCmd=[P,label];E32.projection(o,'uv',0)};
 return fn}})();

// Planar YZ / XZ projections (CreateProjection siTxtPlanarYZ / siTxtPlanarXZ, measured m16.prop.proj.*): seen from +X / +Y the box's far side is
// u = 0 / v = 0: YZ u = 0.5 - z, v = y + 0.5; XZ u = x + 0.5, v = 0.5 - z (box-normalised; round 41 had z + 0.5 for both, not measured then).
(()=>{const base=E41.uvs;E41.uvs=function(o,type){const r=base.apply(this,arguments);if(!r||(type!=='planaryz'&&type!=='planarxz'))return r;const k=type==='planaryz'?0:1;return r.map(q=>{const w=q.slice();w[k]=1-w[k];return w})}})();
// Create New Projection with no type given (CreateProjection "cube") and Texture Map > Camera (Create2DMapWithProjection siTxtCamera): UV-type
// projections whose UVs on the cube are those of Planar XY (measured, sample for sample); the support sits at the box centre.
E51.uvAsXY=o=>{const c=(o.clusters||[]).find(q=>q.name==='Texture_Coordinates_AUTO'),p=c&&c.props.filter(x=>c.proj32&&c.proj32[x]).pop();if(!p)return;const uv=E41.uvs(o,'planarxy');if(uv){c.uv41=c.uv41||{};c.uv41[p]=uv}};
(()=>{const _c=cmd;cmd=function(P,label){const fn=_c.apply(this,arguments);if(!fn||!/^Get > Property > (Texture Projection|Texture Map)$/.test(P)||!/^(create new projection\.\.\.|camera)$/i.test(String(label).trim()))return fn;
 return function(){const o=sel,r=fn.apply(this,arguments);if(o&&isMesh(o))E51.uvAsXY(o);return r}}})();
// weight / symmetry map display settings (measured): Weight_Map red 0 green 255 blue 255, wmax 1, wmin 0; Symmetry_Map red 0 green 255 blue 0
(()=>{const bw=E32.weightMap,bs=E32.symmetryMap;
 E32.weightMap=function(o){const r=bw.apply(this,arguments);if(r){const c=(o.clusters||[]).filter(q=>q.wmap32).pop();if(c)c.par51={red:0,green:255,blue:255,wmax:1,wmin:0}}return r};
 E32.symmetryMap=function(o){const r=bs.apply(this,arguments);if(r){const c=(o.clusters||[]).filter(q=>q.sym32).pop();if(c)c.par51={red:0,green:255,blue:0}}return r}})();

// ---------------------------------------------------------------- 9. Wave deform driven by a Wave control object (measured m16.wave.grid.*)
// Measured on a flat 9 x 9 grid with Get > Primitive > Control Object > Wave at the origin and ApplyOp Wave, frames 1 / 6 / 11 / 21 (30 fps):
//  displacement = A(frame) x F(30 (r - vel x frame / 30)), r = horizontal distance from the wave object (type 0, circular) or the signed X distance
//  (type 1, planar: only points within 1 of the wave's X axis in Z move); F = the amplitude profile (keys -60:0, -30:1, 30:-1, 60:0) with flat
//  tangents, repeating every 120 (period True): one wave every 4 units. A = an envelope over the operator's span (Startoffset 0.0333 s = frame 1,
//  End 3.3333 s = 100 frames): rising (smoothly, flat ends) over the first 10 frames, then falling to 0 at frame 101 (0 / 0.5 / 1 / 0.9657 at
//  frames 1 / 6 / 11 / 21). dir 0: along Y; dir 1: horizontally, away from the wave object. Fits every printed point of the default, vel 5, type 1,
//  dir 1 and moved-wave tests to 0.005 (frame 11 values print to 4 places). NOT built: the operator's own ampl setting (ampl 1 printed a full wave at
//  frame 1, unchanged later frames), acc, vert_start / vert_end, time_period, the horizontal profile, a turned or scaled wave object; the rise over
//  10 frames vs 10% of the span is not told apart.
E51.WAVEK=[[-60,0],[-30,1],[30,-1],[60,0]];
E51.waveF=x=>{x=((x+60)%120+120)%120-60;return E51.herm(E51.WAVEK,x)};
E51.waveA=(f,f0,D)=>{const rise=10;if(f<=f0||f>=f0+D)return 0;const ss=t=>t*t*(3-2*t);if(f<f0+rise)return ss((f-f0)/rise);return 1-ss((f-f0-rise)/(D-rise))};
(()=>{const base=applyOp;applyOp=function(op,V0,o){if(!op||op.k!=='wave'||!op.p||!op.p.ref51)return base.apply(this,arguments);const W=byName(op.p.ref51);if(!W)return V0;
 const S=Object.assign({type:0,vel:10,dir:0},(W.ctl34&&W.ctl34.p)||{}),f=typeof frame==='number'?frame:1,A=E51.waveA(f,(op.p.Startoffset51==null?0.0333:op.p.Startoffset51)*30,(op.p.End51==null?3.3333:op.p.End51)*30);
 if(Math.abs(A)<1e-12)return V0;const c=world(W)([0,0,0]),Wo=world(o),s=(+S.vel)*f/30;
 return V0.map(q=>{const p=Wo(q),dx=p[0]-c[0],dz=p[2]-c[2];let r;if(+S.type===1){if(Math.abs(dz)>1+1e-9)return q;r=dx}else r=Math.hypot(dx,dz);
  const d=A*E51.waveF(30*(r-s));if(Math.abs(d)<1e-12)return q;let p2;if(+S.dir===1){const h=+S.type===1?[Math.sign(dx)||1,0]:(Math.hypot(dx,dz)>1e-12?[dx/Math.hypot(dx,dz),dz/Math.hypot(dx,dz)]:[0,0]);p2=[p[0]+d*h[0],p[1],p[2]+d*h[1]]}else p2=[p[0],p[1]+d,p[2]];
  return toL(o,p2)})}})();
(()=>{const _ev=ev;ev=function(o){if(o&&o.stack&&o.stack.some(q=>q.k==='wave'&&q.p&&q.p.ref51)&&typeof CA!=='undefined'){const c=CA.get(o);if(c)c.v=null}return _ev.apply(this,arguments)}})();
// Modify > Deform > Wave: with a Wave control object selected (Shift-click), the Wave operator goes on the other selected objects and follows that
// object (ApplyOp Wave "grid;wave"); with none selected the entry keeps its earlier form (an operator of amplitude 0: no motion; what the
// original menu does without a wave object is NOT measured).
(()=>{const _c=cmd;cmd=function(P,label){const fn=_c.apply(this,arguments);if(!/Modify > Deform$/.test(P)||String(label).trim().toLowerCase()!=='wave')return fn;
 return()=>{let W=sels.find(o=>o.ctl34&&/wave/i.test(o.ctl34.title||o.name));const T=sels.filter(o=>o!==W&&isMesh(o)&&!o.ctl34);if(!T.length||!W)return fn&&fn();lastCmd=[P,label];
  if(!W)return fn&&fn();snap();T.forEach(o=>{o.stack.push({k:'wave',p:{ampl:0,wavelength:4,phase:0,axis:0,ref51:W.name}});dirty(o)});changed();
  say('Wave on '+T.map(o=>o.name).join(', ')+': follows '+W.name+' (circular wave, 1 wave every 4 units, travelling at vel '+((W.ctl34&&W.ctl34.p&&W.ctl34.p.vel)||10)+'; it rises from frame 1 to 11 and fades by frame 101)')}}})();
