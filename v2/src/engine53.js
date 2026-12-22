
// ================================================================ engine53.js (round 53, workspace a53): the m51 follow-up measurements
// (golden/softimage-results21.txt, tests golden/tests21.txt), compared by cmp53/compare53.py. Hand-written.
window.E53={};

// ---------------------------------------------------------------- 1. SphereVolume reach (measured m51.vol.reach / .scaled3)
// The plain SphereVolume (Get > Primitive > Control Object > Volume Deform) reaches 4 units: grid points at 0,1,2,3,4 from it move by
// 1, 0.8438, 0.5, 0.1562, 0 of its motion (1 - smoothstep(d/4)). Scaled by 3 BEFORE the operator was applied, the weights are the same (taken from
// where and how big the volume was made) and the points follow the whole scaling since then (x -2 -> -4 at weight 0.5): engine51's rule, with R = 4.
E51.volInfo=v=>{if(!v.vol51)v.vol51={R:4,made:{pos:v.pos.slice(),rot:v.rot.slice(),scl:v.scl.slice()}};return v.vol51};
(()=>{const _c=cmd;cmd=function(P,label){const fn=_c.apply(this,arguments);if(!fn||!/Get > Primitive > Control Object$/.test(P)||!/^volume deform$/i.test(String(label).trim()))return fn;
 return function(){const n0=objs.length,r=fn.apply(this,arguments);objs.slice(n0).forEach(o=>{if(o.vol51&&!o.fit51)o.vol51.R=4});return r}}})();
(()=>{const base=E51.fitVolume;E51.fitVolume=function(){const v=base.apply(this,arguments);if(v)v.fit51=1;return v}})();

// ---------------------------------------------------------------- 2. Wave envelope, operator amplitude, planar band (measured m51.wave.*)
// Envelope over the operator's span, a = Startoffset x 30 (frames), c = End x 30 + 1: rising (smoothstep) from a to b = a + 0.1 (c - a), falling
// (1 - smoothstep) from b to c, 0 outside. Measured exactly with the default span (frames 2, 3, 4, 6, 11, 21, 95, 100: 0.028 .. 0.0004, 0 at 101 and
// 110) and End 1.6667 (rise over 5 frames, 0.7408 at 21, 0 at 51). With Startoffset 0.3333 the measured values fit a = 9.9, c = 101.85 instead of
// 10 / 101 (within 0.004 here; NOT understood). At the start frame itself the operator's own ampl setting is the amplitude (ampl 0.5 / 1 gave
// 0.5 / 1 at frame 1, nothing changed from frame 2 on). Planar (type 1) band: points within 1.5 x the wave object's Z scale of its X axis move
// (measured: |z| <= 1 moves and 2 does not at scale 1, |z| <= 3 moves and 4 does not at scale 2: the factor is somewhere in [1.5, 2)).
E53.env=function(f,a,c,amp){a=Math.round(a*100)/100;if(f<=a+1e-9)return Math.abs(f-a)<1e-9?(+amp||0):0;if(f>=c)return 0;const b=a+.1*(c-a),ss=t=>t*t*(3-2*t);return f<b?ss((f-a)/(b-a)):1-ss((f-b)/(c-b))};
(()=>{const base=applyOp;applyOp=function(op,V0,o){if(!op||op.k!=='wave'||!op.p||!op.p.ref51)return base.apply(this,arguments);const W=byName(op.p.ref51);if(!W)return V0;
 const S=Object.assign({type:0,vel:10,dir:0},(W.ctl34&&W.ctl34.p)||{}),f=typeof frame==='number'?frame:1,st=op.p.Startoffset51==null?1/30:+op.p.Startoffset51,en=op.p.End51==null?10/3:+op.p.End51;
 const A=E53.env(f,st*30,en*30+1,op.p.ampl);if(Math.abs(A)<1e-12)return V0;const c=world(W)([0,0,0]),Wo=world(o),s=(+S.vel)*f/30,hw=1.5*Math.abs(W.scl[2]||1);
 return V0.map(q=>{const p=Wo(q),dx=p[0]-c[0],dz=p[2]-c[2];let r;if(+S.type===1){if(Math.abs(dz)>hw+1e-9)return q;r=dx}else r=Math.hypot(dx,dz);
  const d=A*E51.waveF(30*(r-s));if(Math.abs(d)<1e-12)return q;let p2;if(+S.dir===1){const h=+S.type===1?[Math.sign(dx)||1,0]:(Math.hypot(dx,dz)>1e-12?[dx/Math.hypot(dx,dz),dz/Math.hypot(dx,dz)]:[0,0]);p2=[p[0]+d*h[0],p[1],p[2]+d*h[1]]}else p2=[p[0],p[1]+d,p[2]];
  return toL(o,p2)})}})();
