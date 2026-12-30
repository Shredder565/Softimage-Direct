// ---------------------------------------------------------------- 1. a small box-modelling kit (all shapes below are drawn with it, by hand)
// Build67: tubes of 8-point rings along a path, limbs pulled out of single polygons, groups of polygons pulled out or pressed in, Catmull-Clark
// smoothing. Every operation keeps the mesh closed and made of quads.
const E67={};
const v67={add:(a,b)=>a.map((x,k)=>x+b[k]),sub:(a,b)=>a.map((x,k)=>x-b[k]),mul:(a,s)=>a.map(x=>x*s),dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 un:a=>{const L=Math.hypot(...a)||1;return a.map(x=>x/L)}};
E67.Build=class{
 constructor(){this.v=[];this.f=[]}
 pt(p){return this.v.push(p.slice())-1}
 // section frame: n along the path, B = "up" laid square to n, A to the side; a, b are half sizes along A and B
 frame(n,up){n=v67.un(n);const B=v67.un(v67.sub(up,v67.mul(n,v67.dot(up,n))));return[v67.cr(B,n),B,n]}
 dirs(S,p0){return S.map((s,i)=>s.n||v67.sub((S[i+1]||s).c,(S[i-1]||(p0?{c:p0}:s)).c))}
 // tube of 8-point rings. Section {c, w (half width), h (half height up), d (half height down, = h), t (width share of the top pair, .42), u (of the bottom pair), n}
 // ring points: 0 side/up, 1 top, 2 top, 3 side/up, 4 side/down, 5 bottom, 6 bottom, 7 side/down; polygons k..k+1 of segment i: this.seg(i,k)
 // (1 top, 5 bottom, 7 / 3 the sides, 0 / 2 the upper, 6 / 4 the lower slopes). Caps: three quads side by side.
 tube(S,up){const D=this.dirs(S);this.r0=this.v.length;S.forEach((s,i)=>{const[A,B]=this.frame(D[i],up),h=s.h,d=s.d==null?h:s.d,t=s.t==null?.42:s.t,u=s.u==null?.42:s.u,q=s.q||.42;
   [[1,q*h],[t,h],[-t,h],[-1,q*h],[-1,-q*d],[-u,-d],[u,-d],[1,-q*d]].forEach(([x,y])=>this.pt(s.c.map((c,k)=>c+A[k]*x*s.w+B[k]*y)))});
  this.s0=this.f.length;const R=(i,k)=>this.r0+i*8+(k%8);for(let i=0;i<S.length-1;i++)for(let k=0;k<8;k++)this.f.push([R(i,k),R(i,k+1),R(i+1,k+1),R(i+1,k)]);
  const C=[[6,7,0,1],[1,2,5,6],[2,3,4,5]];this.cap0=C.map(q=>this.f.push(q.map(k=>R(0,k)).reverse())-1);this.cap1=C.map(q=>this.f.push(q.map(k=>R(S.length-1,k)))-1);return this}
 seg(i,k){return this.s0+i*8+k}
 cen(l){return[0,1,2].map(k=>l.reduce((s,i)=>s+this.v[i][k],0)/l.length)}
 // pull a limb out of quad fi: rectangular sections {c, a, b, n}. Returns {side:[section][4] polygon numbers, end}; side k lies between base corners k and k+1
 limb(fi,S,up){let base=this.f[fi];const D=this.dirs(S,this.cen(base)),side=[];this.f[fi]=null;S.forEach((s,i)=>{const[A,B]=this.frame(D[i],s.up||up),c0=this.cen(base),
   P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>s.c.map((c,k)=>c+A[k]*x*s.a+B[k]*y*s.b));let best=0,bd=1e30;
   for(let r=0;r<4;r++){let e=0;for(let k=0;k<4;k++)e-=v67.dot(v67.un(v67.sub(this.v[base[k]],c0)),v67.un(v67.sub(P[(k+r)%4],s.c)));if(e<bd-1e-9){bd=e;best=r}}
   const top=[0,1,2,3].map(k=>this.pt(P[(k+best)%4]));side.push(top.map((_,k)=>this.f.push([base[k],base[(k+1)%4],top[(k+1)%4],top[k]])-1));base=top});
  return{side,end:this.f.push(base)-1}}
 // the polygon of a list whose outward normal points most along d
 facing(list,d){let b=-1,bd=-9;list.forEach(i=>{const l=this.f[i];if(!l)return;const n=v67.un(v67.cr(v67.sub(this.v[l[2]],this.v[l[0]]),v67.sub(this.v[l[3]],this.v[l[1]]))),q=v67.dot(n,d);if(q>bd){bd=q;b=i}});return b}
 // move a connected group of polygons, with a wall of quads round it; fn(point, group centre, its mean normal) -> new point
 region(ids,fn){const M=new Map(),E=new Map(),N=[0,0,0],all=new Set();ids.forEach(i=>{const l=this.f[i],n=v67.un(v67.cr(v67.sub(this.v[l[2]],this.v[l[0]]),v67.sub(this.v[l[3]],this.v[l[1]])));n.forEach((x,k)=>N[k]+=x);l.forEach((a,k)=>{all.add(a);E.set(a+'_'+l[(k+1)%4],[a,l[(k+1)%4]])})});
  const n=v67.un(N),c=this.cen([...all]);all.forEach(a=>M.set(a,this.pt(fn(this.v[a],c,n))));ids.forEach(i=>this.f[i]=this.f[i].map(a=>M.get(a)));
  E.forEach(([a,b])=>{if(!E.has(b+'_'+a))this.f.push([a,b,M.get(b),M.get(a)])});return ids}
 done(){this.f=this.f.filter(Boolean);const used=new Map();this.f=this.f.map(l=>l.map(i=>{if(!used.has(i))used.set(i,used.size);return used.get(i)}));const v=[];used.forEach((n,o)=>v[n]=this.v[o]);this.v=v;return this}
 smooth(n){this.done();for(let r=0;r<n;r++)[this.v,this.f]=E67.cc(this.v,this.f);return this}
 // push points near c (radii r) along d: weight falls off as a bell
 bump(c,r,d,both){const go=(c,d)=>{this.v=this.v.map(p=>{const e=((p[0]-c[0])/r[0])**2+((p[1]-c[1])/r[1])**2+((p[2]-c[2])/r[2])**2;if(e>9)return p;const w=Math.exp(-e);return p.map((x,k)=>x+d[k]*w)})};go(c,d);if(both)go([-c[0],c[1],c[2]],[-d[0],d[1],d[2]]);return this}
 fit(lo,hi){const a=[1/0,1/0,1/0],b=a.map(x=>-x);this.v.forEach(p=>p.forEach((x,k)=>{a[k]=Math.min(a[k],x);b[k]=Math.max(b[k],x)}));const T=p=>p.map((x,k)=>Math.round((lo[k]+(x-a[k])/(b[k]-a[k])*(hi[k]-lo[k]))*1e5)/1e5);this.v=this.v.map(T);if(this.marks)Object.keys(this.marks).forEach(m=>this.marks[m]=T(this.marks[m]));return this}};
// Catmull-Clark on a closed mesh
E67.cc=(v,f)=>{const n=v.length,out=v.map(()=>[0,0,0]),val=v.map(()=>0),fp=f.map(l=>[0,1,2].map(k=>l.reduce((s,i)=>s+v[i][k],0)/l.length)),E=new Map();
 f.forEach((l,i)=>l.forEach((a,k)=>{const b=l[(k+1)%l.length],key=a<b?a*1e6+b:b*1e6+a;if(!E.has(key))E.set(key,{a,b,F:[],id:0});E.get(key).F.push(i)}));
 const nv=[...out],F=v.map(()=>[0,0,0]),R=v.map(()=>[0,0,0]);f.forEach((l,i)=>l.forEach(a=>{val[a]++;fp[i].forEach((x,k)=>F[a][k]+=x)}));
 fp.forEach(p=>nv.push(p));E.forEach(e=>{const m=v[e.a].map((x,k)=>(x+v[e.b][k])/2);[e.a,e.b].forEach(a=>m.forEach((x,k)=>R[a][k]+=x));e.id=nv.push(m.map((x,k)=>(x*2+fp[e.F[0]][k]+fp[e.F[1]][k])/4))-1});
 v.forEach((p,i)=>{const m=val[i];nv[i]=p.map((x,k)=>(F[i][k]/m+2*R[i][k]/m+(m-3)*x)/m)});
 const nf=[];f.forEach((l,i)=>l.forEach((a,k)=>{const b=l[(k+1)%l.length],z=l[(k+l.length-1)%l.length],id=(p,q)=>E.get(p<q?p*1e6+q:q*1e6+p).id;nf.push([a,id(a,b),n+i,id(z,a)])}));return[nv,nf]};
// closed shape of rows of points (each row nu points round an axis, nu even); both ends closed by quads that meet in one point
E67.rows=(rows,lo,hi)=>{const B=new E67.Build(),nu=rows[0].length;rows.forEach(r=>r.forEach(p=>B.pt(p)));for(let j=0;j<rows.length-1;j++)for(let i=0;i<nu;i++)B.f.push([j*nu+i,j*nu+(i+1)%nu,(j+1)*nu+(i+1)%nu,(j+1)*nu+i]);
 const a=B.pt(lo),b=B.pt(hi),t=(rows.length-1)*nu;for(let i=0;i<nu;i+=2){B.f.push([a,(i+2)%nu,i+1,i]);B.f.push([b,t+i,t+i+1,t+(i+2)%nu])}return B};
E67.ball=(nu,nv,r)=>{const R=[];for(let j=1;j<nv;j++){const b=(j/nv-.5)*Math.PI;R.push(Array.from({length:nu},(_,i)=>{const a=i/nu*2*Math.PI;return[r*Math.cos(b)*Math.sin(a),r*Math.sin(b),r*Math.cos(b)*Math.cos(a)]}))}return E67.rows(R,[0,-r,0],[0,r,0])};
const s67=(y,z,w,h,o)=>Object.assign({c:[0,y,z],w,h},o||{}),m67=(s,x)=>s*x;
// ---------------------------------------------------------------- 2. people. Standing on y = 0, facing +Z
// o: arms 'T' (straight out) or 'A' (hanging), woman, hair, level (smoothing)
E67.person=function(o){const W=o.woman?1:0,B=new E67.Build(),Y=[0,1,0],Z=[0,0,1],sh=W?1.62:1.95,k=W?.88:1;
 B.tube([{c:[0,9.35,-.05],w:1.62+.1*W,h:.72,d:.8,t:.2,u:.2},{c:[0,10.5,-.05],w:1.8+.14*W,h:.95,d:1.3},{c:[0,11.6,.0],w:1.62-.02*W,h:.95,d:.98},{c:[0,12.9,.05],w:1.42-.24*W,h:.9-.08*W,d:.78},{c:[0,14.2,.05],w:1.66-.24*W,h:1.12-.14*W,d:1},
  {c:[0,15.5,0],w:sh,h:1.28-.15*W,d:1.12,q:.5},{c:[0,16.85,-.1],w:sh*.95,h:.85,d:.95,q:.5},{c:[0,17.35,-.12],w:1.08*k,h:.6,d:.68},{c:[0,17.75,-.05],w:.62*k,h:.6,d:.62},{c:[0,18.3,.05],w:.6*k,h:.62,d:.7},
  {c:[0,18.42,.2],w:.72-.06*W,h:.92,d:.75,n:[0,1,.35]},{c:[0,18.95,.2],w:.86-.06*W,h:.92,d:1.05},{c:[0,19.55,.15],w:.9-.04*W,h:.88,d:1.15},{c:[0,20.15,.1],w:.84,h:.82,d:1.05},{c:[0,20.6,.02],w:.5,h:.5,d:.66}],Z);
 const cap=B.cap0.slice(),capR=B.cen(B.f[cap[0]])[0]>0,sideR=B.cen(B.f[B.seg(5,7)])[0]>0;
 for(const s of[1,-1]){const x=q=>s*q,leg=B.limb((s>0)===capR?cap[0]:cap[2],[{c:[x(.98),8.6,.02],a:.86+.03*W,b:1.02},{c:[x(1.02),7.1,.05],a:.76*k+.06*W,b:.88},{c:[x(1.02),5.55,.08],a:.52*k,b:.6},{c:[x(1.02),4.9,.02],a:.5*k,b:.56},
    {c:[x(1.06),3.8,-.16],a:.54*k,b:.62},{c:[x(1.05),2.2,-.14],a:.38*k,b:.44},{c:[x(1.05),1.1,-.12],a:.34*k,b:.44},{c:[x(1.05),.55,-.12],a:.4*k,b:.56},{c:[x(1.05),0,-.12],a:.44*k,b:.62,n:[0,-1,0]}],Z);
  // the foot comes out of the front of the last piece
  B.limb(B.facing(leg.side[8],Z),[{c:[x(1.1),.36,.95],a:.5*k,b:.36},{c:[x(1.16),.26,1.75],a:.54*k,b:.26},{c:[x(1.14),.18,2.25],a:.4*k,b:.18}],Y);
  const face=B.seg(5,(s>0)===sideR?7:3),q=W?.82:1,A=o.arms==='A'
   ?[{c:[x(sh+.55),16.35,-.1],a:.72*q,b:.62*q,n:[s*.75,-.6,0]},{c:[x(sh+.95),15.4,-.1],a:.62*q,b:.6*q},{c:[x(sh+1.3),14,-.12],a:.54*q,b:.54*q},{c:[x(sh+1.62),12.85,-.12],a:.44*q,b:.44*q},{c:[x(sh+1.9),11.9,-.02],a:.48*q,b:.46*q},{c:[x(sh+2.4),10.2,.18],a:.32*q,b:.25*q},{c:[x(sh+2.52),9.75,.24],a:.4*q,b:.24*q},{c:[x(sh+2.68),9.1,.32],a:.46*q,b:.22*q},{c:[x(sh+2.8),8.5,.36],a:.42*q,b:.18*q},{c:[x(sh+2.84),7.95,.38],a:.3*q,b:.13*q}]
   :[{c:[x(sh+.55),16.35,-.1],a:.78*q,b:.72*q},{c:[x(sh+1.35),16.4,-.1],a:.64*q,b:.64*q},{c:[x(sh+2.4),16.4,-.12],a:.56*q,b:.56*q},{c:[x(sh+3.4),16.38,-.14],a:.45*q,b:.45*q},{c:[x(sh+4.2),16.38,-.12],a:.5*q,b:.46*q},{c:[x(sh+5.7),16.38,-.06],a:.33*q,b:.25*q},{c:[x(sh+6.1),16.38,-.05],a:.42*q,b:.24*q},{c:[x(sh+6.75),16.36,-.04],a:.48*q,b:.22*q},{c:[x(sh+7.35),16.34,-.04],a:.44*q,b:.17*q},{c:[x(sh+7.95),16.3,-.04],a:.3*q,b:.12*q}],
   arm=B.limb(face,A,A[1].c[1]<16?Z:Y),th=B.facing(arm.side[7],Z);
  if(o.arms==='A')B.limb(th,[{c:[x(sh+2.5),9.35,.92],a:.17*q,b:.17*q,n:[0,-.6,1]},{c:[x(sh+2.5),8.85,1.12],a:.14*q,b:.14*q},{c:[x(sh+2.52),8.45,1.18],a:.1*q,b:.1*q}],[1,0,0]);
  else B.limb(th,[{c:[x(sh+6.62),16.3,.6],a:.2*q,b:.17*q,n:[s*.6,-.05,1]},{c:[x(sh+6.98),16.26,.88],a:.16*q,b:.14*q},{c:[x(sh+7.3),16.22,1.02],a:.1*q,b:.1*q}],Y)}
 if(o.hair){const H=[];for(let i=11;i<14;i++)for(let j=0;j<8;j++)if(i>=13||(j!==1&&j!==0&&j!==2))H.push(B.seg(i,j));B.cap1.forEach(i=>H.push(i));B.region(H,(p,c,n)=>{const d=v67.un(v67.sub(p,[0,19.4,-.05]));return v67.add(p,v67.mul(d,o.hair))})}
 B.done().smooth(o.level||1);
 // face and chest, pushed out of the smoothed shape
 const g=B.v.reduce((s,p)=>Math.max(s,p[1]>18.2&&p[1]<20&&Math.abs(p[0])<.2?p[2]:-9),-9);
 B.bump([0,19.12,g],[.16,.24,.45],[0,-.04,.3]).bump([0,18.98,g],[.2,.12,.4],[0,0,.14]).bump([.33,19.42,g-.12],[.2,.14,.35],[0,0,-.17],1).bump([0,19.72,g],[.6,.12,.5],[0,0,.07]).bump([0,18.72,g],[.26,.08,.4],[0,0,.09]).bump([0,18.45,g],[.26,.14,.4],[0,0,.12]);
 B.bump([.86,19.2,0],[.2,.28,.16],[.13,0,-.05],1);
 if(W)B.bump([.68,15.05,1.1],[.62,.6,.8],[0,-.02,.5],1).bump([.75,10.4,-1.2],[.7,.7,.8],[0,0,-.18],1);else B.bump([.75,15.6,1.1],[.7,.45,.6],[0,0,.14],1).bump([.7,10.4,-1.2],[.6,.6,.7],[0,0,-.12],1);
 B.marks={eye:[.36,19.42,Math.max(...B.v.filter(p=>Math.abs(p[0]-.36)<.14&&Math.abs(p[1]-19.42)<.14).map(p=>p[2]))]};return B};
// head for the Face models: rows round a vertical axis, ears (and hair) pulled out, smoothed, then the features pushed in and out
E67.head=function(woman){const W=woman?1:0,K=[ // height, half width, front, back
  [-4.6,1.8-.35*W,1.0,2.2],[-3.6,1.5-.25*W,1.0,2.0],[-2.8,1.62-.2*W,1.9,2.05],[-2.35,1.9-.3*W,2.98,2.15],[-1.5,2.22-.27*W,3.02,2.5],[-.5,2.42-.17*W,3.05,2.95],[.6,2.52-.1*W,3.08,3.35],[1.7,2.55-.07*W,3.0,3.45],[2.7,2.4,2.7,3.2],[3.5,1.95,2.05,2.6],[4.05,1.3,1.25,1.75],[4.3,.7,.6,.9]],
  nu=28,nv=26,at=t=>{const x=t*(K.length-1),i=Math.min(K.length-2,Math.floor(x)),u=x-i,P=j=>K[Math.max(0,Math.min(K.length-1,j))];return K[0].map((_,q)=>{const[a,b,c,d]=[P(i-1)[q],P(i)[q],P(i+1)[q],P(i+2)[q]];return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u*u*u)})};
 const rows=[];for(let j=0;j<=nv;j++){const[y,w,f,b]=at(j/nv);rows.push(Array.from({length:nu},(_,i)=>{const a0=i/nu*2*Math.PI,a=a0-.28*Math.sin(a0)*(1+Math.cos(a0))/2,c=Math.cos(a),s=Math.sin(a),e=.88,cs=Math.sign(c)*Math.abs(c)**e,sn=Math.sign(s)*Math.abs(s)**e;return[w*sn,y,(c>0?f:b)*cs]}))}
 const B=E67.rows(rows,[0,-4.7,-.4],[0,4.4,-.15]),n=1-.2*W,cen=B.f.map(l=>B.cen(l));
 for(const s of[1,-1]){const ids=[];cen.forEach((c,i)=>{if(c[0]*s>1.8&&c[2]>-.95&&c[2]<.1&&c[1]>-.7&&c[1]<.8)ids.push(i)});
  const sh=(sy,sz,dx,dz)=>B.region(ids,(p,c)=>[p[0]+s*dx,c[1]+(p[1]-c[1])*sy,c[2]+(p[2]-c[2])*sz+dz]);sh(.95,.7,.16,-.05);sh(1.3,1.35,.3,-.28);sh(1,1,.12,-.05);sh(.62,.6,-.02,0);sh(.8,.8,-.2,.05)}
 if(W){const ids=[];cen.forEach((c,i)=>{if(i<nu*nv){const j=Math.floor(i/nu),k=Math.min(i%nu,nu-1-i%nu);if(j>=(k<2?21:k<5?20:k<7?18:k<9?17:5))ids.push(i)}else if(c[1]>0)ids.push(i)});
  B.region(ids,(p,c)=>{const d=v67.un([p[0],Math.max(0,p[1])*.7,p[2]]);return v67.add(p,v67.mul(d,.3))});B.region(ids,(p,c)=>{const d=v67.un([p[0],Math.max(0,p[1])*.7,p[2]]);return v67.add([p[0],p[1]-(p[1]<-1?.35:0),p[2]],v67.mul(d,.14))})}
 B.smooth(1)
  .bump([.98,.62,2.9],[.55,.36,.8],[0,0,-.6],1).bump([.98,1.18,2.85],[.7,.2,.8],[0,-.04,.2-.12*W],1).bump([0,1.2,3],[.45,.3,.8],[0,0,.12])          // sockets, brow
  .bump([0,.55,3.1],[.2,.55,1.1],[0,0,.34*n]).bump([0,.0,3.2],[.23,.42,1.1],[0,0,.42*n]).bump([0,-.42,3.4],[.27,.24,1.1],[0,-.04,.58*n])               // nose
  .bump([.34,-.5,3.1],[.17,.17,.8],[.05,0,.3*n],1).bump([0,-.84,3.1],[.5,.14,.8],[0,0,-.06])                                                      // nostril wings
  .bump([0,-1.24,3],[.52+.04*W,.15,.8],[0,.02,.1+.06*W]).bump([0,-1.45,3],[.7,.08,.8],[0,0,-.16]).bump([0,-1.66,3],[.44+.05*W,.17,.8],[0,-.02,.09+.06*W])  // lips
  .bump([0,-1.98,2.9],[.5,.13,.8],[0,0,-.1]).bump([0,-2.4,2.7],[.6-.1*W,.34,.8],[0,-.03,.34-.1*W]).bump([1.45,-.3,2.2],[.5,.4,.7],[.05,0,.16],1).bump([1.45,-1.3,2],[.45,.45,.7],[-.08,0,-.1],1);
 B.marks={eye:[.95,.6,2.36]};return B};
E67.car=function(){const B=new E67.Build(),S=[]; // half ring: floor, sill, door, shoulder, roof edge as [x,y]
 const add=(z,a)=>S.push([z,a]),arch=(z0,dir)=>{};
 const body=(z,fl,x,bl,ro,xr)=>add(z,[[x*.72,fl],[x*.97,fl+.12],[x,Math.max((fl+bl)/2,fl+.35)],[x*.94,bl],[xr,ro]]);
 // z (rear to front), floor height, half width, shoulder height, top height, half width of the top
 body(-21.4,3.6,7.4,7.2,7.9,5.8);body(-20.9,2.3,8.8,7.9,8.7,6.3);body(-19.2,2,9.4,8.2,9.05,6.6);body(-16.7,2,9.65,8.3,9.15,6.6);body(-15.6,5.4,9.65,8.35,9.2,6.6);body(-13.8,6.9,9.65,8.4,9.3,6.5);body(-11.9,6.9,9.65,8.4,9.8,6.3);body(-10.1,5.4,9.6,8.4,10.8,6.05);body(-9,1.6,9.55,8.4,11.35,6);
 body(-5.5,1.4,9.5,8.35,12.15,5.95);body(-1.5,1.4,9.5,8.3,12.28,5.95);body(2.2,1.4,9.5,8.2,12,5.9);body(5.2,1.4,9.55,8.1,10.6,6.15);body(8.6,1.6,9.6,8,8.75,6.7);body(9.7,5.4,9.65,7.95,8.6,6.7);body(11.4,6.9,9.65,7.85,8.45,6.6);body(14.9,6.6,9.65,7.5,8.1,6.4);body(16.7,5.2,9.6,7.2,7.8,6.3);
 body(17.7,2,9.45,6.95,7.5,6.1);body(20.6,2,9.1,6.2,6.8,5.7);body(23,2.1,8.2,5.5,6,5.1);body(24.1,3,6.9,4.8,5.2,4.4);
 S.forEach(([z,h])=>{h.forEach(p=>B.pt([p[0],p[1],z]));h.slice().reverse().forEach(p=>B.pt([-p[0],p[1],z]))});
 const R=(i,k)=>i*10+k%10,seg=(i,k)=>i*10+k;for(let i=0;i<S.length-1;i++)for(let k=0;k<10;k++)B.f.push([R(i,k),R(i,k+1),R(i+1,k+1),R(i+1,k)]);
 const n=S.length-1;for(let k=0;k<4;k++){B.f.push([R(0,k),R(0,9-k),R(0,8-k),R(0,k+1)]);B.f.push([R(n,k),R(n,k+1),R(n,8-k),R(n,9-k)])}
 // smoothed first; polygon i of the cage is then polygons 4i .. 4i+3, and the glass, lamps and grille are pressed in with sharp edges
 const FR=[1,2].map(k=>B.f.length-8+k*2+1);B.smooth(1);const inset=(ids,s,d)=>B.region(ids.flatMap(i=>[0,1,2,3].map(q=>i*4+q)),(p,c,m)=>p.map((x,k)=>c[k]+(x-c[k])*s-m[k]*d));
 for(const k of[3,5]){inset([seg(10,k),seg(11,k)],.93,.2);inset([seg(8,k),seg(9,k)],.9,.2)}
 inset([seg(12,4)],.94,.16);inset([seg(6,4),seg(7,4)],.94,.16);
 for(const k of[2,6]){inset([seg(20,k)],.72,.2);inset([seg(0,k)],.72,.15)}inset([FR[0]],.86,.35);
 return B.done()};
// wheel: a turned profile about the X axis, outer side at +X, with five spokes left between pressed-in windows
E67.wheel=function(){const P=[[-1.5,.55],[-1.5,1.7],[-1.25,2.05],[-1.6,2.3],[-1.9,2.8],[-1.7,3.15],[-.9,3.28],[.9,3.28],[1.7,3.15],[1.95,2.8],[1.75,2.35],[1.35,2.15],[1.15,2],[1.2,.75],[1.45,.62],[1.5,.35]],nu=30,
  rows=P.map(([x,r])=>Array.from({length:nu},(_,i)=>{const a=i/nu*2*Math.PI;return[x,r*Math.cos(a),r*Math.sin(a)]})),B=E67.rows(rows,[-1.5,0,0],[1.52,0,0]);
 for(let s=0;s<5;s++)B.region([1,2,3,4].map(i=>12*nu+s*6+i),(p,c)=>[p[0]-.7,c[1]+(p[1]-c[1])*.86,c[2]+(p[2]-c[2])*.86]);return B.done()};
// ---------------------------------------------------------------- 3. animals. Head towards +Z, standing on y = 0
const Y67=[0,1,0],Z67=[0,0,1];
E67.both=(B,i,pair,fn)=>{const a=B.seg(i,pair[0]),b=B.seg(i,pair[1]),r=B.cen(B.f[a])[0]>0;fn(1,r?a:b);fn(-1,r?b:a)};
const LOW67=[6,4],SIDE67=[7,3],HIGH67=[0,2];
E67.horse=function(){const B=new E67.Build();
 B.tube([s67(15.6,-8.7,1.2,1.3),s67(15.7,-7.9,2.3,2.5,{d:2.6}),s67(15.6,-5.8,2.95,2.95,{d:3.2}),s67(15.2,-3.4,2.85,2.85,{d:3.1}),s67(14.8,-.6,2.75,2.7,{d:3.1}),s67(14.6,2,2.8,2.9,{d:3.6}),s67(14.7,4.5,2.6,3.5,{d:3.6,t:.3}),s67(15.4,6.6,2.2,3.1,{d:3.4,n:[0,.35,1],t:.3}),
  s67(17.2,8.6,1.45,2.35,{d:2.6,n:[0,.9,.8],t:.3}),s67(19.6,10.2,1.1,2,{d:1.9,n:[0,1,.6],t:.35}),s67(21.6,11.3,.95,1.6,{d:1.6,n:[0,1,.6],t:.4}),s67(22.4,12.35,1.05,1.2,{d:1.95,n:[0,.2,1]}),
  s67(21.6,13.3,1.25,1.2,{d:2.5,n:[0,-.8,1]}),s67(20.4,14.2,1.1,1,{d:2.1,n:[0,-1,.9]}),s67(18.9,15.2,.8,.85,{d:1.15,n:[0,-1,.75]}),s67(17.7,16,.95,1.05,{d:1.2,n:[0,-1,.7]}),s67(16.9,16.45,.95,.95,{d:1.15,n:[0,-1,.6]}),s67(16.5,16.6,.7,.6,{d:.75,n:[0,-1,.6]})],Y67);
 E67.both(B,2,LOW67,(s,f)=>{const L=B.limb(f,[{c:[s*1.85,11.6,-4.4],a:1.05,b:1.75},{c:[s*1.85,9.9,-4.7],a:.8,b:1.25},{c:[s*1.8,8.2,-5.9],a:.58,b:.82},{c:[s*1.8,6.7,-7],a:.46,b:.66},{c:[s*1.8,5.9,-7.1],a:.4,b:.5},{c:[s*1.8,3.3,-6.7],a:.33,b:.38},{c:[s*1.8,2.1,-6.5],a:.4,b:.46},{c:[s*1.8,1.35,-6.1],a:.34,b:.38},{c:[s*1.8,.85,-5.9],a:.52,b:.6},{c:[s*1.8,0,-5.6],a:.64,b:.78,n:[0,-1,0]}],Z67)});
 E67.both(B,5,LOW67,(s,f)=>{B.limb(f,[{c:[s*1.7,11.2,4.7],a:.9,b:1.2},{c:[s*1.65,9.6,4.8],a:.66,b:.86},{c:[s*1.6,7.4,5.1],a:.46,b:.54},{c:[s*1.6,6.4,5.15],a:.48,b:.54},{c:[s*1.6,5.6,5.05],a:.38,b:.42},{c:[s*1.6,3.3,4.95],a:.33,b:.37},{c:[s*1.6,2.1,4.95],a:.4,b:.46},{c:[s*1.6,1.35,5.3],a:.34,b:.38},{c:[s*1.6,.85,5.5],a:.52,b:.6},{c:[s*1.6,0,5.75],a:.64,b:.78,n:[0,-1,0]}],Z67)});
 B.limb(B.cap0[1],[{c:[0,16.6,-9.4],a:.42,b:.42,n:[0,.1,-1]},{c:[0,15.7,-10.15],a:.5,b:.45,n:[0,-1,-.4]},{c:[0,13.4,-10.5],a:.72,b:.62},{c:[0,10.6,-10.6],a:.78,b:.7},{c:[0,8,-10.3],a:.55,b:.5},{c:[0,6.4,-10],a:.2,b:.2}],Z67);
 E67.both(B,10,HIGH67,(s,f)=>B.limb(f,[{c:[s*.55,22.9,11.5],a:.3,b:.24,n:[s*.15,1,.05]},{c:[s*.68,23.5,11.6],a:.3,b:.2},{c:[s*.7,24.4,11.75],a:.08,b:.07}],Z67));
 B.region([7,8,9,10].map(i=>B.seg(i,1)),p=>{const n=v67.un([0,.62,-.78]),h=Math.max(.12,Math.min(1.25,(p[2]-6.2)*.55));return[p[0]*.35,p[1]+n[1]*h,p[2]+n[2]*h]});
 return B.done().smooth(1).bump([1,21.8,13.2],[.4,.35,.5],[.16,0,0],1).bump([2.3,12.6,-5.6],[1.2,2.4,1.9],[.45,0,-.25],1).bump([1.9,11.6,-6.6],[1.2,1.8,1.4],[0,0,-.7],1).bump([2,12.6,4.8],[1,2,1.5],[.35,0,.2],1).bump([.62,17.2,17],[.22,.25,.3],[-.1,0,-.12],1)};
E67.bull=function(){const B=new E67.Build();
 B.tube([s67(10.2,-10.7,1.2,1.4),s67(10.1,-9.9,2.3,2.5,{d:2.8}),s67(9.9,-7.4,2.9,2.7,{d:3.3}),s67(9.5,-4,2.95,2.6,{d:3.6}),s67(9.3,-.5,3.15,2.8,{d:4.1}),s67(9.4,2.8,3.25,3.6,{d:4.4}),s67(9.7,5.6,3.05,4.3,{d:4.5,t:.36}),s67(10,7.6,2.4,3.6,{d:3.9,n:[0,.05,1]}),
  s67(10.4,9.1,1.8,2.7,{d:2.7,n:[0,.1,1]}),s67(10.9,10.1,1.45,1.7,{d:1.9,n:[0,-.1,1]}),s67(10.5,11.1,1.4,1.45,{d:1.75,n:[0,-.6,1]}),s67(9.4,12.1,1.2,1.25,{d:1.5,n:[0,-.9,1]}),s67(8.2,13.1,1.25,1.1,{d:1.2,n:[0,-1,1]}),s67(7.6,13.6,1,.85,{d:.95,n:[0,-1,1]})],Y67);
 E67.both(B,2,LOW67,(s,f)=>{B.limb(f,[{c:[s*2,6.8,-6.1],a:1,b:1.7},{c:[s*1.95,5.4,-6.6],a:.72,b:1.1},{c:[s*1.9,4.1,-7.8],a:.52,b:.72},{c:[s*1.9,3.4,-7.9],a:.46,b:.58},{c:[s*1.9,2,-7.6],a:.4,b:.46},{c:[s*1.9,1.2,-7.4],a:.5,b:.56},{c:[s*1.9,.7,-7.1],a:.56,b:.66},{c:[s*1.9,0,-6.9],a:.66,b:.82,n:[0,-1,0]}],Z67)});
 E67.both(B,5,LOW67,(s,f)=>{B.limb(f,[{c:[s*2,6,4.6],a:.95,b:1.3},{c:[s*1.95,4.9,4.7],a:.72,b:.92},{c:[s*1.9,3.7,4.9],a:.55,b:.64},{c:[s*1.9,3,4.9],a:.48,b:.54},{c:[s*1.9,1.9,4.8],a:.42,b:.47},{c:[s*1.9,1.2,4.9],a:.5,b:.56},{c:[s*1.9,.7,5.1],a:.56,b:.66},{c:[s*1.9,0,5.3],a:.66,b:.82,n:[0,-1,0]}],Z67)});
 B.limb(B.cap0[1],[{c:[0,11.6,-11.3],a:.3,b:.3,n:[0,.1,-1]},{c:[0,10.6,-12],a:.24,b:.24,n:[0,-1,-.3]},{c:[0,7.5,-12.4],a:.2,b:.2},{c:[0,5,-12.5],a:.2,b:.2},{c:[0,4.2,-12.5],a:.5,b:.45},{c:[0,3.2,-12.5],a:.5,b:.45},{c:[0,2.4,-12.4],a:.12,b:.12}],Z67);
 E67.both(B,9,HIGH67,(s,f)=>{B.limb(f,[{c:[s*1.5,12.4,10.7],a:.42,b:.42,n:[s,.35,0]},{c:[s*2.5,12.7,10.9],a:.38,b:.38,n:[s,.3,.2]},{c:[s*3.35,13.3,11.4],a:.3,b:.3,n:[s*.5,.9,.4]},{c:[s*3.5,14.3,11.8],a:.2,b:.2},{c:[s*3.35,15.1,12],a:.06,b:.06}],Y67)});
 E67.both(B,8,SIDE67,(s,f)=>{B.limb(f,[{c:[s*1.95,11.3,9.5],a:.22,b:.38,n:[s,.05,-.2]},{c:[s*2.6,11.2,9.3],a:.2,b:.5},{c:[s*3.2,11,9.1],a:.08,b:.14}],Y67)});
 return B.done().smooth(1).bump([0,5.3,6],[.5,1.6,2.6],[0,-.5,0]).bump([2.3,7.8,-7],[1.2,2,1.8],[.4,0,-.4],1).bump([2.3,7.6,4.8],[1,1.8,1.6],[.3,0,.2],1).bump([.95,8.6,13],[.4,.4,.4],[.12,0,.05],1).bump([1.15,10.9,11.3],[.4,.35,.45],[.2,0,.05],1)};
E67.trex=function(){const B=new E67.Build();
 B.tube([s67(20.4,-47.2,.25,.3),s67(20.2,-40,.8,.95),s67(20.2,-31,1.5,1.8),s67(20.6,-22,2.4,3),s67(21.4,-13,3.5,4.5),s67(22.2,-5.5,4.4,5.7,{d:6}),s67(22.4,1,4.6,5.9,{d:6.6}),s67(22.5,7.5,4.4,5.3,{d:6.3}),s67(23.6,12.5,3.6,4.6,{d:5,n:[0,.5,1]}),s67(26.3,15.8,2.6,3.7,{d:3.7,n:[0,1,.8]}),s67(29.2,17.8,2.3,3.1,{d:3,n:[0,.9,1]}),
  s67(30.9,20.2,3.1,3.7,{d:3.2,n:[0,.2,1]}),s67(31.3,23.5,3.7,4.3,{d:3}),s67(31.1,26.8,3.1,3.9,{d:2.3,n:[0,-.1,1]}),s67(30.8,30.2,2.5,3.5,{d:1.9,n:[0,-.1,1]}),s67(30.5,33.6,2.1,2.9,{d:1.7,n:[0,-.1,1]}),s67(30.3,35,1.3,1.8,{d:1.2,n:[0,-.1,1]})],Y67);
 E67.both(B,5,LOW67,(s,f)=>{const x=s*4.9,L=B.limb(f,[{c:[s*4.3,18.8,-.8],a:2.1,b:4,n:[s*.35,-1,.2]},{c:[x,15.6,1.4],a:1.9,b:3.2},{c:[x,12.6,3],a:1.5,b:2.2},{c:[x,9.6,.6],a:1.15,b:1.7},{c:[x,6.8,-2],a:.85,b:1.15},{c:[x,4.4,-1.6],a:.8,b:.95},{c:[x,2.1,-.4],a:.95,b:1.05},{c:[x,0,-.1],a:1.15,b:1.25,n:[0,-1,0]}],Z67),q=L.side[7];
  const toe=(d,l)=>{const u=v67.un(d),o=[x,0,-.1],P=(t,y)=>[o[0]+u[0]*t,y,o[2]+u[2]*t];B.limb(B.facing(q,d),[{c:P(2.3,.85),a:.72,b:.75},{c:P(2.3+l*.55,.6),a:.62,b:.55},{c:P(2.3+l*.8,.45),a:.42,b:.4},{c:P(2.3+l,.15),a:.1,b:.12}],Y67)};
  toe([0,0,1],3.8);toe([s,0,.75],2.6);toe([-s,0,.75],2.6);toe([0,0,-1],1)});
 E67.both(B,8,LOW67,(s,f)=>B.limb(f,[{c:[s*3.1,21,15.4],a:.75,b:.75,n:[s*.2,-.6,.7]},{c:[s*3.3,19.2,16.3],a:.55,b:.55,n:[0,-.6,.8]},{c:[s*3.2,18.9,18],a:.42,b:.42,n:[0,.1,1]},{c:[s*3.1,18.5,19.2],a:.42,b:.3},{c:[s*3,17.7,20.1],a:.1,b:.1}],Y67));
 // lower jaw, open
 B.limb(B.seg(11,5),[{c:[0,26.8,23],a:2.9,b:1.7,n:[0,-.5,1]},{c:[0,25.4,26],a:2.7,b:1.5,n:[0,-.4,1]},{c:[0,24.4,29.4],a:2.2,b:1.25},{c:[0,23.7,32.4],a:1.7,b:1.05},{c:[0,23.6,33.6],a:1,b:.6}],Y67);
 return B.done().smooth(1).bump([4,18.5,0],[2,4.5,3.6],[1.1,0,0],1).bump([4.5,18,-3],[2,4,2.4],[0,0,-1.6],1).bump([4.5,17,3.4],[2,3.4,2.4],[0,0,1.2],1).bump([1.9,34.2,25.2],[.8,.8,1.5],[.3,1,0],1).bump([.8,32.6,32.4],[.5,.5,.8],[0,.35,0],1)};
E67.lizard=function(){const B=new E67.Build(),S=[[.05,-3.82,.015,.015],[.07,-3.1,.045,.04],[.1,-2.4,.08,.07],[.15,-1.75,.125,.11],[.22,-1.25,.18,.15],[.27,-.95,.235,.175],[.3,-.6,.25,.185],[.33,-.15,.3,.2],[.36,.25,.285,.2],[.42,.5,.22,.185]];
 B.tube([...S.map(([y,z,w,h])=>s67(y,z,w,h)),s67(.52,.72,.145,.15,{n:[0,.6,1]}),s67(.62,.88,.165,.14,{n:[0,.4,1]}),s67(.665,1.05,.235,.145,{n:[0,0,1]}),s67(.65,1.22,.2,.125,{n:[0,-.1,1]}),s67(.63,1.42,.12,.085,{n:[0,-.1,1]}),s67(.62,1.57,.06,.05,{n:[0,-.1,1]})],Y67);
 const leg=(i,z,dir)=>E67.both(B,i,SIDE67,(s,f)=>{const L=B.limb(f,[{c:[s*.36,.33,z],a:.1,b:.09,n:[s,.1,0]},{c:[s*.58,.38,z+dir*.14],a:.075,b:.075,n:[s,-.2,dir*.4]},{c:[s*.68,.24,z+dir*.12],a:.055,b:.055,n:[s*.35,-1,-dir*.2]},{c:[s*.72,.1,z+dir*.02],a:.05,b:.05,n:[s*.3,-1,0]},{c:[s*.73,0,z+dir*.02],a:.075,b:.075,n:[0,-1,0]}],Z67),q=L.side[4],
   toe=(d,l)=>{const u=v67.un(d),o=[s*.73,.0,z+dir*.02];B.limb(B.facing(q,d),[{c:[o[0]+u[0]*.12,.035,o[2]+u[2]*.12],a:.035,b:.03},{c:[o[0]+u[0]*l,.02,o[2]+u[2]*l],a:.012,b:.014}],Y67)};toe([s,0,.35],.27);toe([.3*s,0,1],.27);toe([.3*s,0,-1],.2)});
 leg(5,-.78,-1);leg(8,.38,1);
 return B.done().smooth(1).bump([.17,.77,1.1],[.07,.06,.08],[.03,.05,0],1)};
E67.fish=function(){const B=new E67.Build();
 B.tube([s67(0,-.98,.035,.1),s67(0,-.86,.06,.115),s67(0,-.6,.11,.2),s67(0,-.3,.165,.31),s67(0,.0,.2,.37),s67(0,.28,.2,.35),s67(0,.52,.17,.27),s67(-.01,.72,.115,.17),s67(-.02,.86,.055,.075),s67(-.02,.9,.03,.04)],Y67);
 // tail: the end quad spreads into two lobes
 const T=B.limb(B.cap0[1],[{c:[0,0,-1.07],a:.022,b:.13},{c:[0,0,-1.16],a:.018,b:.22}],Y67);
 for(const s of[1,-1])B.limb(B.facing(T.side[1],[0,s,0]),[{c:[0,s*.36,-1.27],a:.014,b:.075,n:[0,s,-.8]},{c:[0,s*.52,-1.4],a:.006,b:.03,n:[0,s,-.8]}],[0,0,1]);
 // back fin, belly fins
 const fin=(ids,h,back,s)=>{B.region(ids,p=>[p[0]*.3,p[1]+s*h*.12,p[2]]);B.region(ids,(p,c)=>[p[0]*.6,p[1]+s*h*(.45+.35*(p[2]-c[2])/.45),p[2]-back*.5]);B.region(ids,(p,c)=>[p[0]*.35,p[1]+s*h*.4,c[2]+(p[2]-c[2])*.75-back*.5])};
 fin([3,4,5].map(i=>B.seg(i,1)),.46,.3,1);fin([1,2].map(i=>B.seg(i,5)),.17,.12,-1);
 E67.both(B,5,LOW67,(s,f)=>B.limb(f,[{c:[s*.2,-.16,.3],a:.075,b:.02,n:[s,-.35,-.4]},{c:[s*.34,-.22,.18],a:.12,b:.012,n:[s,-.3,-.9]},{c:[s*.47,-.27,-.02],a:.05,b:.006,n:[s,-.3,-1]}],Y67));
 return B.done().smooth(1).bump([.12,.05,.68],[.05,.05,.06],[.035,0,0],1)};
// ---------------------------------------------------------------- 4. Soccer Ball: our own layout with the measured 542 points / 540 polygons
// A truncated icosahedron (60 corners, 90 edges, 32 panels). Each edge gets a middle point; each panel a ring of 2n points just inside its seam and one
// middle point: 60 + 90 + 360 + 32 = 542 points; 2n seam quads + n inner quads per panel: 360 + 180 = 540 quads. Seams lie a little lower.
E67.soccer=function(R){const v=[],f=[],[iv,jf]=ICO,I=iv.map(v67.un),id=new Map(),seam=R*.965,put=(p,r)=>v.push(v67.mul(v67.un(p),r))-1,
  cor=(a,b)=>{const k=a+'_'+b;if(!id.has(k))id.set(k,put(I[a].map((x,q)=>x*2/3+I[b][q]/3),seam));return id.get(k)},mid=(a,b)=>{const k='m'+Math.min(a,b)+'_'+Math.max(a,b);if(!id.has(k))id.set(k,put(v67.add(v[a],v[b]),seam));return id.get(k)},P=[];
 jf.forEach(l=>P.push(l.flatMap((a,i)=>{const b=l[(i+1)%3];return[cor(a,b),cor(b,a)]})));
 I.forEach((n,a)=>{const nb=[...new Set(jf.filter(l=>l.includes(a)).flat())].filter(b=>b!==a),u=v67.un(v67.cr(n,Math.abs(n[1])<.9?[0,1,0]:[1,0,0])),w=v67.cr(n,u);P.push(nb.sort((x,y)=>Math.atan2(v67.dot(I[x],w),v67.dot(I[x],u))-Math.atan2(v67.dot(I[y],w),v67.dot(I[y],u))).map(b=>cor(a,b)))});
 P.forEach(l=>{const c=[0,1,2].map(k=>l.reduce((s,i)=>s+v[i][k],0)/l.length),nn=v67.cr(v67.sub(v[l[1]],v[l[0]]),v67.sub(v[l[2]],v[l[1]]));if(v67.dot(nn,c)<0)l.reverse();
  const o=l.flatMap((a,i)=>[a,mid(a,l[(i+1)%l.length])]),m=o.length,uc=v67.un(c),r=o.map(i=>put(v67.un(v[i]).map((x,k)=>x+(uc[k]-x)*.17),R)),z=put(uc,R);
  o.forEach((a,i)=>f.push([a,o[(i+1)%m],r[(i+1)%m],r[i]]));for(let i=0;i<m;i+=2)f.push([z,r[(i+m-1)%m],r[i],r[i+1]])});return[v,f]};
