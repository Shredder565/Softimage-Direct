// engine62.js: round 62, NURBS generators of the Model ledger (Curve Fillet, Trim by Projection, Curve Net, ...). Written by hand from the measurements.
// ---------------------------------------------------------------- Create > Curve > Fillet Intersection (generator CrvFillet)
// Measured (softimage-results7a gen6.CrvFillet.* with their rad / inputreadregion sweeps and fil7.*):
//  1. the circle of radius Rad is found as before (engine22): tangent to the first curve before the crossing and to the second after it.
//  2. on a DEGREE-1 curve the end point does not stay at the circle's tangent point: it slides back (towards the curve's start) by Rad, measured
//     along the curve (straight corner: (-2r,0) and (0,0) instead of (-r,0) and (0,r); 60-degree corner: d+r and d-r with d = r / tan(angle/2);
//     crossing and skew lines alike; lines 2, 4, 6 and 8 long, 2 or 3 control points: always Rad). Curves of degree 3 (arcs, cubic lines) keep
//     the tangent points. A point slid off the start of its curve gives no fillet (the stand-in curve, measured: 60-degree corner, gaps).
//  3. the result is the Blend curve (engine32's rule) between the two points: P1 = P0 + k1 t1, P2 = P3 - k2 t2, k = 2|C| / (3 (1 + cos(t, C))),
//     C the chord P0 -> P3, t1 / t2 the curves' own directions there; at the very start of the first curve t1 is reversed (as Blend does at a start
//     boundary), so a point on that start gives a handle that grows without limit (measured: -96.06 on the skew lines with Rad 2) or, when the
//     reversed tangent runs straight along the chord, an infinite one (the measured NaN curves: corner Rad 2, short lines Rad 1).
//  4. two degree-1 curves: the circle is found on the lines carried on past their ends (the end points are then checked, after the slide:
//     measured cross.swap, where the circle touches the second line beyond its end but the slid point is back on it); skew lines: on the
//     second line moved across their gap.
//     For a fillet on the circle itself (degree 3) this rule is the usual (4/3) tan(angle/4) Rad arc handle, so the matched arc cases do not move.
(()=>{const{add:a3,sub:s3,mul:m3,dot:d3,cross:c3,len:l3,unit:u3}=TOPO16;
const _fil=TOPO22.fillet;
// points of a degree-1 curve beyond its ends: the end segments carried on straight
function ext(C,n,t){if(t>=0&&t<=n)return NC11.at(C,t);const e=t<0?0:n,p=NC11.at(C,e),q=NC11.at(C,t<0?Math.min(n,1e-3):Math.max(0,n-1e-3)),d=m3(s3(p,q),1/(t<0?-1e-3:1e-3));return a3(p,m3(d,t-e))}
// param reached by going back `dist` along the (extended) curve from param s
function slide(C,n,s,dist){const N=4000,h=Math.max(n,1)*4/N;let acc=0,prev=ext(C,n,s);for(let i=1;i<=N;i++){const t=s-i*h,p=ext(C,n,t),d=l3(s3(prev,p));if(acc+d>=dist-1e-12){const f=d>0?(dist-acc)/d:0;return s-(i-1)*h-f*h}acc+=d;prev=p}return null}
const near=(C,n,q)=>{let bt=0,bd=1e30;const S=400;for(let i=0;i<=S;i++){const d=l3(s3(NC11.at(C,n*i/S),q));if(d<bd){bd=d;bt=n*i/S}}let lo=Math.max(0,bt-n/S),hi=Math.min(n,bt+n/S);
 for(let it=0;it<80;it++){const m1=lo+(hi-lo)/3,m2=hi-(hi-lo)/3;if(l3(s3(NC11.at(C,m1),q))<l3(s3(NC11.at(C,m2),q)))hi=m2;else lo=m1}return(lo+hi)/2};
// two degree-1 curves: the circle is found on the curves carried on beyond their ends, and for curves that pass each other (skew) on the second
// curve moved across the gap of their closest approach (measured once: two perpendicular lines 1 apart, Rad 0.1 to 2)
function circle1(A,B,na,nb,r){const fa=t=>ext(A,na,t),fb=t=>ext(B,nb,t),der=(f,t)=>m3(s3(f(t+1e-5),f(t-1e-5)),1/2e-5);
 let best=[0,0,1e30];const S=96;for(let i=0;i<=S;i++)for(let j=0;j<=S;j++){const x=-na+3*na*i/S,y=-nb+3*nb*j/S,d=l3(s3(fa(x),fb(y)));if(d<best[2])best=[x,y,d]}
 let[ta,tb]=best;for(let it=0;it<60;it++){const da=der(fa,ta),db=der(fb,tb),w=s3(fa(ta),fb(tb)),aa=d3(da,da),ab=d3(da,db),bb=d3(db,db),r1=d3(w,da),r2=d3(w,db),det=aa*bb-ab*ab;if(Math.abs(det)<1e-14)return null;
  ta=ta-(bb*r1-ab*r2)/det;tb=tb+(-ab*r1+aa*r2)/det}
 const gap=s3(fa(ta),fb(tb)),N=u3(c3(der(fa,ta),der(fb,tb)));if(!(l3(N)>.5))return null;const nr=(f,t)=>u3(c3(N,der(f,t)));
 const F=(x,y)=>s3(a3(fa(x),m3(nr(fa,x),r)),a3(a3(fb(y),gap),m3(nr(fb,y),r)));let x=ta,y=tb;
 for(let it=0;it<60;it++){const F0=F(x,y),h=1e-6,Ja=m3(s3(F(x+h,y),F0),1/h),Jb=m3(s3(F(x,y+h),F0),1/h),aa=d3(Ja,Ja),ab=d3(Ja,Jb),bb=d3(Jb,Jb),r1=d3(Ja,F0),r2=d3(Jb,F0),det=aa*bb-ab*ab;if(Math.abs(det)<1e-16)return null;
  const dx=(bb*r1-ab*r2)/det,dy=(aa*r2-ab*r1)/det;x-=dx;y-=dy;if(Math.abs(dx)+Math.abs(dy)<1e-13)break}
 if(!(l3(F(x,y))<1e-7&&x<=ta+1e-9&&y>=tb-1e-9))return null;return[x,y]}
const nanCurve=()=>[0,1,2,3].map(()=>[NaN,NaN,NaN]);
TOPO22.fillet=function(ca,cb,rad){TOPO22.FILLET_NAN=false;const A=G11.world(ca),B=G11.world(cb),na=NC11.spans(A),nb=NC11.spans(B),r=+rad;let sa,sb;
 if(A.deg===1&&B.deg===1){const c=circle1(A,B,na,nb,r);if(!c)return null;[sa,sb]=c}
 else{const p=_fil(ca,cb,rad);if(!p)return null;sa=near(A,na,p[0]);sb=near(B,nb,p[3])}
 if(A.deg===1)sa=slide(A,na,sa,r);if(B.deg===1)sb=slide(B,nb,sb,r);if(sa==null||sb==null)return null;
 const tol=1e-7;if(sa<-tol||sa>na+tol||sb<-tol||sb>nb+tol)return null;
 sa=Math.max(0,Math.min(na,sa));sb=Math.max(0,Math.min(nb,sb));if(sa<tol)sa=0;if(sb<tol)sb=0;if(na-sa<tol)sa=na;if(nb-sb<tol)sb=nb;
 const P0=NC11.at(A,sa),P3=NC11.at(B,sb),t1=G11.tan(A,sa).map(x=>sa===0?-x:x),t2=G11.tan(B,sb).map(x=>sb===nb?-x:x),Cv=s3(P3,P0),L=l3(Cv);
 // curves that touch without crossing (an arc lying on a circle, measured gen.CrvFillet arc;circle) leave no room for a fillet: the stand-in
 if(L<1e-5)return null;const k=t=>2*L/(3*(1+d3(t,Cv)/L)),k1=k(t1),k2=k(t2),out=[P0,a3(P0,m3(t1,k1)),s3(P3,m3(t2,k2)),P3];
 // a handle that is infinite (reversed tangent straight along the chord) makes the whole curve NaN (measured: every point NaN). fillet()
 // then answers null with TOPO22.FILLET_NAN set (callers that know no NaN keep treating it as "no fillet"); filletObj makes the NaN curve.
 if(out.some(q=>q.some(v=>!isFinite(v)))){TOPO22.FILLET_NAN=true;return null}return out};
const _fo=TOPO22.filletObj;TOPO22.filletObj=function(ca,cb,rad){const o=_fo.apply(this,arguments);if(TOPO22.FILLET_NAN&&o){o.cp.p=nanCurve();o.v=o.v.map(()=>[NaN,NaN,NaN]);o.cpSig=sig11(o.v);
 o.nan62=true;changed();say('Fillet: the fillet point lies on the start of '+ca.name+' with its direction straight along the chord; the result is undefined (NaN), as in the original')}return o};
})();
// the menu entry (Create > Curve > Fillet Intersection) and the script form (ApplyGenOp "CrvFillet", "NurbsCurve", "a;b") now make this fillet
// (engine7's entry joined the first curve's end to the second's start with a parabola, which is not what the original does)
(()=>{const _c=cmd;cmd=function(P,label){const n=E39.cmdName(label),f=_c(P,label);
 if(/^Create > Curve$/.test(P)&&n==='fillet intersection')return()=>{const c=needCurve(2);if(!c)return;lastCmd=[P,label];snap();return E62.fillet(c[0],c[1],1)};return f}})();
window.E62=window.E62||{};
E62.fillet=function(a,b,rad){const o=TOPO22.filletObj(a,b,rad);o.fillet62={a:a.name,b:b.name,rad:+rad};changed();
 if(!o.nan62)say(TOPO22.FILLET_LAST_STANDIN?'Fillet: '+a.name+' and '+b.name+' give no fillet of radius '+rad+'; like the original, a stand-in curve (radius 1.5 round the origin) is made':'Fillet '+o.name+' (radius '+rad+') from '+a.name+' into '+b.name);return o};
(()=>{const _f=TOPO22.fillet;TOPO22.fillet=function(){const r=_f.apply(this,arguments);TOPO22.FILLET_LAST_STANDIN=!r&&!TOPO22.FILLET_NAN;return r}})();
(()=>{const _r=run;run=function(text){const m=String(text).trim().match(/^(?:Set\s+\w+\s*=\s*)?ApplyGenOp\s*\(?\s*"CrvFillet"\s*,\s*"[^"]*"\s*,\s*"([^";,]+)[;,]([^"]+)"/i);
 if(m){const f=n=>objs.find(o=>o.name.toLowerCase()===n.trim().toLowerCase()),a=f(m[1]),b=f(m[2]);if(!a||!b)return say('ApplyGenOp "CrvFillet": no curve named '+(a?m[2]:m[1]));snap();return E62.fillet(a,b,1)}
 return _r.apply(this,arguments)}})();
// ---------------------------------------------------------------- Modify > Surf. Mesh > Trim by Projection: the projection direction
// Softimage's documentation: curves are mapped onto surfaces by a parallel projection that follows the normal of the curve's average plane
// and extends infinitely in both directions. engine7 projected straight down (Y) whatever the curve; measured (m10.srfmod.TrimByProjection):
// a circle lying in the XY plane through the XZ grid DOES trim it (projected along Z its disc covers the grid's centre line), the same circle
// 3 above does not, and a circle turned flat 3 above does. The trim itself stays engine7's (whole faces whose centre falls inside).
(()=>{const _trim=trim;trim=function(del){if(del)return _trim.apply(this,arguments);
 const o=sels.find(isMesh),c=sels.find(q=>q!==o&&!isMesh(q)&&q.f.length===1);if(!o||!c)return _trim.apply(this,arguments);
 const poly=wc(c),n=[0,0,0];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1])}
 let N=Math.hypot(...n)>1e-9?unit(n):[0,1,0];const e1=unit(Math.abs(N[0])<.9?cross(N,[1,0,0]):cross(N,[0,1,0])),e2=cross(N,e1),to2=p=>[dot(p,e1),dot(p,e2)],P2=poly.map(to2);
 const inside=q=>{let r=false;for(let i=0,j=P2.length-1;i<P2.length;j=i++){const A=P2[i],B=P2[j];if((A[1]>q[1])!==(B[1]>q[1])&&q[0]<(B[0]-A[0])*(q[1]-A[1])/(B[1]-A[1])+A[0])r=!r}return r};
 const W=world(o),e=ev(o).map(W);snap();const out=[],keep=[];o.f.forEach(l=>{const cen=[0,1,2].map(k=>l.reduce((s,i)=>s+e[i][k],0)/l.length);(inside(to2(cen))?out:keep).push(l)});
 if(!out.length){undoS.pop();return say('The curve, projected along the normal of its own plane, does not cover any part of '+o.name)}
 o.trim=(o.trim||[]).concat(out);o.f=keep;dirty(o);changed();say('Trimmed '+out.length+' faces of '+o.name+' under '+c.name+', projected along the normal of the curve\'s plane (whole faces; the cut edge is stepped)')}})();
