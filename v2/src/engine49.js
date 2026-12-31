
// engine49: pivots, from the k47 measurements (golden/softimage-results17.txt; tests from a47/next_tests_47.py; compared by cmp49/compare49.py).
// Confirmed without change (engine45/47 already gave them): pivot rotation with pivot scaling (k47.rotscl.*: the centre's offset uses
// Rp Sp R S Sp^-1 Rp^-1 in that order, and the pair never scales or shears the object), the compensation values for a pivot scaling or rotation
// set on a turned object (k47.comp.*), TranslatePivot on objects with their own or a parent's scaling (k47.tp.*: the point is taken into the
// object's frame with the scaling divided out), relative Rotate in Parent and Global mode (k47.rot.par*, k47.rot.global), a pivot set after a
// neutral pose (k47.np.pivotafter), a pivot on a chain root or effector (k47.ik.rootpivot, .effpivot).
// Fixed here:
//  * Rotate ABSOLUTE in Local / Parent mode sets the effective rotation (Rp R Rp^-1) and keeps the object's centre where it was: k47.rot.abslocal
//    (protz 45, pposx 4, Rotate 0,30,0 siAbsolute siLocal) -> global rotation 30 Y at the origin, local position -0.5359,0,-2.
//  * Set Neutral Pose takes the EFFECTIVE local transform into the neutral pose (k47.np.set: centre at 8,0,0 turned -90 Z with pivot 4,-4 ->
//    nposx 8, nrotz -90, local zeroed, the pivot and compensation kept, nothing moves); rotating afterwards still turns about the pivot
//    (k47.np.set.rotate).
//  * Constraints and IK set the EFFECTIVE pose: the centre goes where the constraint / solver puts it, and the local values are solved back
//    (k47.cns.pos: centre at the null, local position -3,1,0; k47.cns.ori: the centre stays, local position -4,4,0; k47.cns.pose; k47.ik.bonepivot:
//    the bone stays on the chain start, local position -2,2,0). AfterImage's constraint and IK code knows no pivots, so while it runs every
//    object with a pivot is presented to it by its effective local values; whatever it changes is turned back into the object's own values.
//  * The interactive Rotate tool in Par mode now turns the effective rotation as the script Rotate in Parent mode does.
{const nearA=(a,b)=>a.every((x,k)=>Math.abs(x-b[k])<1e-9);
 const effMode=fn=>function(){const L=objs.filter(o=>PV45.act(o));if(!L.length)return fn.apply(this,arguments);
  const S=L.map(o=>{const E=PV45.eff(o),raw={pos:o.pos.slice(),rot:o.rot.slice(),scl:o.scl.slice()},P=o.piv45;o.pos=E.pos.slice();o.rot=E.rot.slice();o.scl=E.scl.slice();o.piv45=null;return[o,P,raw,E]});
  try{return fn.apply(this,arguments)}finally{S.forEach(([o,P,raw,E])=>{const N={pos:o.pos.slice(),rot:o.rot.slice(),scl:o.scl.slice()},ch=!(nearA(N.pos,E.pos)&&nearA(N.rot,E.rot)&&nearA(N.scl,E.scl));
   o.piv45=P;o.pos=raw.pos;o.rot=raw.rot;o.scl=raw.scl;if(ch)PV45.setFromEff(o,{M:R20(N.rot),scl:N.scl,pos:N.pos})})}};
 applyCns=effMode(applyCns);solveChains14=effMode(solveChains14);
 const _sn=E34.setNeutral;E34.setNeutral=function(list){const L=(list||[]).filter(o=>PV45.act(o)),S=L.map(o=>{const E=PV45.eff(o),P=o.piv45;o.pos=E.pos;o.rot=E.rot;o.scl=E.scl;o.piv45=null;return[o,P]});
  try{return _sn.apply(this,arguments)}finally{S.forEach(([o,P])=>{o.piv45=P;if(typeof dirty==='function')dirty(o)});if(S.length)changed()}};
 const _x=xformObj20;xformObj20=function(o,op,v,abs,ref){if(op!=='rotate'||!abs||!PV45.act(o)||!(ref==='Local'||ref==='Par'))return _x.apply(this,arguments);
  const E=PV45.eff(o),r=v.map((x,k)=>x==null?E.rot[k]:x);PV45.setFromEff(o,{M:R20(r),pos:E.pos})};
 // interactive Rotate in Par mode: engine20 writes the rotation it wants straight into the local values; for an object with a pivot that
 // rotation is the effective one
 const _mm=window.onmousemove;window.onmousemove=function(e){const live=typeof drag!=='undefined'&&drag&&!drag.orbit&&tool==='r'&&comp==='object'&&refNow()==='Par';
  const B=live?sels.filter(o=>PV45.act(o)).map(o=>[o,o.rot.slice()]):[];const r=_mm.apply(this,arguments);
  B.forEach(([o,r0])=>{if(!nearA(o.rot,r0))PV45.setFromEff(o,{M:R20(o.rot)})});if(B.length)draw();return r}}
