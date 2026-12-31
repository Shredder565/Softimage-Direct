// engine17
// ---------------------------------------------------------------- round 17: every deformer setting and every primitive setting, matched one at a time
// against the original's settings sweeps (softimage-results3: deformsweep.*, primsweep.*). Script names are the original's where AfterImage had none.
(()=>{const add=(k,list)=>{const D=DEFS[k];if(!D)return;list.forEach(q=>{const p=D.params.find(x=>x.id===q.id);if(p){Object.assign(p,q);return}D.params.push(Object.assign({stated:true},q))})};
 const B=(id,name,v)=>({id,name,bool:true,v}),N=(id,name,v,lo,hi,int)=>Object.assign({id,name,v,lo,hi},int?{int:1}:{});
 const mute=B('mute','Mute',false),centre=[B('usebbox','Use Bounding Box Center',false),N('offx','Center Offset X',0,-10,10),N('offy','Center Offset Y',0,-10,10),N('offz','Center Offset Z',0,-10,10)];
 ['bend','fold','push','qstretch','randomize','relax','smooth','jitter'].forEach(k=>add(k,[mute]));
 ['twist','taper','bulge','shear'].forEach(k=>add(k,[mute].concat(centre)));
 add('twist',[B('dotwist','Twist (angle grows along the axis)',true),B('dovortex','Vortex (less turn away from the axis)',false)]);
 add('randomize',[N('nbofrepeat','Number of Repeats',1,1,10),N('srctype','Source Type (1 reverses the moves)',0,0,1,1)]);
 const sm=[N('extrapolation','Extrapolation',0,-1,2),N('restrictnormalvalue','Restrict Normal',0,0,1),N('restrictcurvaturevalue','Restrict Curvature',0,0,1),
  N('restrictdisplacementminvalue','Restrict Displacement Min',0,0,10),B('restrictdir','Restrict Direction',false),N('restrictdirx','Direction X',0,-1,1),N('restrictdiry','Direction Y',1,-1,1),N('restrictdirz','Direction Z',0,-1,1),
  B('customfilter','Custom Filter',false),N('customfilterdistance','Custom Filter Distance',2,0,20),B('preserveborder','Preserve Border Vertices',null),B('reproject','Reproject',null)];
 add('relax',sm.map(p=>p.id==='preserveborder'||p.id==='reproject'?Object.assign({},p,{v:true}):p));
 add('smooth',sm.map(p=>p.id==='preserveborder'||p.id==='reproject'?Object.assign({},p,{v:false}):p));
 add('jitter',[N('groupby','Group By',1,0,3,1),N('Startoffset','Start Offset',1/30,0,10),N('End','End',10/3,0,100)])})();
// ---------------------------------------------------------------- Twist, Taper, Bulge, Shear with their Deformation Center (measured):
// the centre is the object's own centre (or its bounding box centre with Use Bounding Box Center) plus the offset. Points turn and scale about it, and the
// offset along the deformer's axis slides the profile: the position fed to the profile is (point - box minimum - offset) / box length along the axis.
// Twist: with Twist off the whole angle applies everywhere; Vortex scales the angle by 1 - d/2, d = the distance from the axis over the box's half diagonal across it.
const PR17={ss:x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},
 bz(x,p){let lo=0,hi=1;for(let i=0;i<40;i++){const u=(lo+hi)/2,w=1-u;if(p[0]*w*w*w+3*p[1]*u*w*w+3*p[2]*u*u*w+p[3]*u*u*u<x)lo=u;else hi=u}return(lo+hi)/2},
 box(V){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];V.forEach(q=>{for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],q[k]);hi[k]=Math.max(hi[k],q[k])}});return[lo,hi]},
 centre(P,lo,hi){const off=[+P.offx||0,+P.offy||0,+P.offz||0];return{off,c:(P.usebbox?lo.map((x,k)=>(x+hi[k])/2):[0,0,0]).map((x,k)=>x+off[k])}}};
const _ap17d=applyOp;applyOp=function(op,V0,o){const k=op.k;if(!['twist','taper','bulge','shear'].includes(k)||!V0.length)return _ap17d.apply(this,arguments);
 const P=op.p,[lo,hi]=PR17.box(V0),ax=Math.max(0,Math.min(2,P.axis|0)),[u,v]=[0,1,2].filter(q=>q!==ax),{off,c}=PR17.centre(P,lo,hi),ext=Math.max(1e-9,hi[ax]-lo[ax]),U=q=>(q[ax]-lo[ax]-off[ax])/ext,ss=PR17.ss;
 const Rmax=Math.hypot((hi[u]-lo[u])/2,(hi[v]-lo[v])/2)||1;
 return V0.map(q=>{const r=q.slice(),t=U(q);
  if(k==='twist'){let f=P.dotwist===false?1:ss(t);if(P.dovortex===true)f*=1-.5*Math.min(1,Math.hypot(q[u]-c[u],q[v]-c[v])/Rmax);const a=(+P.angle||0)*Math.PI/180*f*(ax===1?1:-1),x=q[u]-c[u],y=q[v]-c[v];
   r[u]=c[u]+x*Math.cos(a)-y*Math.sin(a);r[v]=c[v]+x*Math.sin(a)+y*Math.cos(a)}
  else if(k==='taper'||k==='bulge'){const pr=k==='taper'?-ss((t-.5)/.15):t<.5?ss(PR17.bz(Math.max(0,t)*100,[0,16.6667,29.1667,50])):1-ss(PR17.bz(Math.min(1,t)*100,[50,70.8333,83.3333,100])),m=1+(+P.ampl||0)*pr;
   ['defx','defy','defz'].forEach((d,i)=>{if(P[d])r[i]=c[i]+(q[i]-c[i])*m})}
  else{const s=(+P.ampl||0)*Math.max(0,Math.min(1,t));['defx','defy','defz'].forEach((d,i)=>{if(P[d])r[i]=q[i]+s})}
  return r})};
// ---------------------------------------------------------------- Fold: the centre's position along the fold's normal does not move the points (measured: Center Offset
// along the normal changes nothing); the fold is worked out with that part of the centre left at the object's own level.
const _ap17f=applyOp;applyOp=function(op,V0,o){if(op.k!=='fold')return _ap17f.apply(this,arguments);const P=op.p,B=Math.max(0,Math.min(2,P.normal|0)),q=Object.assign({},P);
 let shift=0;if(P.usebbox&&V0.length){const[lo,hi]=PR17.box(V0);shift=(lo[B]+hi[B])/2}shift+=+P['off'+'xyz'[B]]||0;if(!shift)return _ap17f.apply(this,arguments);
 q['off'+'xyz'[B]]=(+P['off'+'xyz'[B]]||0)-shift;return _ap17f.call(this,Object.assign({},op,{p:q}),V0,o)};
// ---------------------------------------------------------------- Randomize: Number of Repeats and Source Type (measured)
// Each point draws (Number of Repeats, rounded) sets of three numbers and moves by the sum of (number - 0.5) x amplitude; Source Type 1 reverses every move.
const _ap17r=applyOp;applyOp=function(op,V0,o){if(op.k!=='randomize')return _ap17r.apply(this,arguments);const P=op.p,r=rnd11(P.seed==null?17:P.seed|0),A=[+P.amplx||0,+P.amply||0,+P.amplz||0],
 n=Math.max(1,Math.round(P.nbofrepeat==null?1:+P.nbofrepeat)),sg=(P.srctype|0)===1?-1:1;
 return V0.map(p=>{const d=[0,0,0];for(let j=0;j<n;j++)for(let k=0;k<3;k++)d[k]+=r()-.5;return p.map((x,k)=>x+sg*d[k]*A[k])})};
// ---------------------------------------------------------------- Shape Jitter: Group By, Start Offset, End, Cumulative (measured at frame 1)
// Start Offset and End are times in seconds (the factory 0.0333 and 3.3333 are frames 1 and 100 at 30 frames a second). One table is drawn per frame
// from Start Offset to End, plus two, before the per-point picks, so End changes which entries the points pick. Group By n: points go in runs of n
// (0 and 1: every point on its own) that share one pick. Cumulative: the tables are not centred on zero and each adds to the one before
// (measured: at the first frame every point moves by an extra half amplitude). Start Offset also delays the keys (before the first key the first key holds). The count of frames is rounded down.
function jitTables17(seed,N,nT,nG,cum){const key=['17',seed,N,nT,nG,!!cum].join(',');let c=jit11.get(key);if(c)return c;const r=msRand(seed),T=[];
 for(let j=0;j<nT;j++){const t=new Float64Array(N);for(let s=0;s<N;s++)t[s]=cum?r()/32767+(j?T[j-1][s]:0):r()/32767-.5;T.push(t)}
 const picks=new Int32Array(nG*3);for(let i=0;i<picks.length;i++)picks[i]=Math.min(N-1,Math.floor(r()*N/32768));c={T,picks};if(jit11.size>40)jit11.clear();jit11.set(key,c);return c}
const _ap17j=applyOp;applyOp=function(op,V0,o){if(op.k!=='jitter')return _ap17j.apply(this,arguments);const P=op.p,rate=(typeof S15!=='undefined'&&S15.v&&S15.v.PlayControl&&+S15.v.PlayControl.Rate)||30;
 const st=P.Startoffset==null?(range()[0])/rate:+P.Startoffset,en=P.End==null?range()[1]/rate:+P.End,f0=st*rate,nT=Math.max(1,Math.floor((en-st)*rate+1e-6))+1+2;
 const g=Math.max(1,P.groupby==null?1:Math.round(+P.groupby)),nG=Math.ceil(V0.length/g),N=Math.max(1,P.streams|0||29),{T,picks}=jitTables17(P.seed==null?17:P.seed|0,N,nT,nG,P.cumulative===true);
 const fq=Math.max(1e-6,P.frequency==null?.1:+P.frequency),ten=P.tension==null?.5:+P.tension,t=Math.max(0,(frame-f0)*fq),k=Math.floor(t),u=t-k,key=j=>T[Math.max(0,Math.min(nT-1,Math.round(Math.max(0,j)/fq)))];
 const K0=key(k-1),K1=key(k),K2=key(k+1),K3=key(k+2),c=(1-ten)/2,u2=u*u,u3=u2*u,h00=2*u3-3*u2+1,h10=u3-2*u2+u,h01=-2*u3+3*u2,h11=u3-u2;
 const val=s=>h00*K1[s]+h01*K2[s]+h10*c*(K2[s]-K0[s])+h11*c*(K3[s]-K1[s]),A=[P.amplx,P.amply,P.amplz].map(x=>x==null?(P.ampl==null?.1:P.ampl):+x);
 return V0.map((p,i)=>{const q=Math.floor(i/g)*3;return[p[0]+val(picks[q])*A[0],p[1]+val(picks[q+1])*A[1],p[2]+val(picks[q+2])*A[2]]})};
// ---------------------------------------------------------------- Smooth and Relax: one routine with the original's settings (measured on the sphere and the cube)
// Strength counts passes (the whole part; the rest is a last, partial pass). In a pass every point is moved half-way to the average of the points it shares
// an edge with; with Custom Filter on it is moved instead to a weighted average of itself (weight 1) and the points 1, 2, ... edges away (weight
// 1 - spans / Custom Filter Distance, so the factory distance 2 uses the direct neighbours at weight 0.5). Within a pass: Restrict Normal (0-1) takes that share
// of the move's sideways part away, leaving the part along the point's normal; Restrict Curvature leaves points whose curvature (1 - the cosine of the widest
// angle between the point's normal and its polygons' normals) is below the value where they are; Restrict Displacement Min leaves points whose move in the
// pass is shorter than the value. Reproject (Relax's default) then puts the point back on the surface as it was before the pass, along its normal.
// After all passes: the whole move is scaled by 1 + Extrapolation, and Restrict Direction keeps only its part along the direction (X, Y, Z).
// Points on an open border stay put with Preserve Border Vertices.
function smooth17(V0,o,P,relax){const st=Math.max(0,P.strength==null?(relax?20:1):+P.strength),n=Math.floor(st),fr=st-n,F=o.f,nb=V0.map(()=>[]);edges(o).forEach(([a,b])=>{if(nb[a]&&nb[b]){nb[a].push(b);nb[b].push(a)}});
 const border=new Set();if(P.preserveborder===true||(relax&&P.preserveborder==null)){const cnt=new Map();F.forEach(l=>l.forEach((a,i)=>{const b=l[(i+1)%l.length],k=a<b?a+'_'+b:b+'_'+a;cnt.set(k,(cnt.get(k)||0)+1)}));cnt.forEach((c,k)=>{if(c===1)k.split('_').forEach(x=>border.add(+x))})}
 const reproj=P.reproject==null?relax:P.reproject!==false,rn=Math.max(0,Math.min(1,+P.restrictnormalvalue||0)),rc=+P.restrictcurvaturevalue||0,rmin=+P.restrictdisplacementminvalue||0;
 // custom filter: weights by number of edges away
 let CW=null;if(P.customfilter===true){const Dd=Math.max(1e-6,P.customfilterdistance==null?2:+P.customfilterdistance),span=P.customfilterrestricttopospan===false?1e9:Math.max(0,(P.customfilterrestricttopospandist==null?5:+P.customfilterrestricttopospandist)|0),
   cap=P.customfilterrestrictnbneighbor===false?1e9:Math.max(0,(P.customfilterrestrictnbneighbor_nb==null?50:+P.customfilterrestrictnbneighbor_nb)|0),maxD=Math.min(span,Math.ceil(Dd)-1);
  CW=V0.map((_,i)=>{const seen=new Map([[i,0]]),list=[];let front=[i];for(let d=1;d<=maxD&&front.length;d++){const nx=[];front.forEach(a=>nb[a].forEach(b=>{if(!seen.has(b)){seen.set(b,d);nx.push(b);if(list.length<cap)list.push([b,1-d/Dd])}}));front=nx}return list})}
 const tris=[],vf=V0.map(()=>[]);F.forEach(l=>{if(l.length<3)return;for(let i=1;i<l.length-1;i++){tris.push([l[0],l[i],l[i+1]]);const ti=tris.length-1;l.forEach(a=>vf[a].push(ti))}});
 const near=vf.map((ts,i)=>{const s=new Set(ts);nb[i].forEach(j=>vf[j].forEach(t=>s.add(t)));return[...s]}),all=tris.map((_,i)=>i);
 const hit=(O,d,A,B,Cc)=>{const e1=sub(B,A),e2=sub(Cc,A),p=cross(d,e2),det=dot(e1,p);if(Math.abs(det)<1e-12)return null;const t=sub(O,A),u=dot(t,p)/det,q=cross(t,e1),v=dot(d,q)/det;if(u<-1e-7||v<-1e-7||u+v>1+1e-7)return null;return dot(e2,q)/det};
 const curv=W=>{if(!(rc>0))return null;const N=normals(W,F),fn=F.map(l=>faceN(W,l));const c=W.map(()=>0);F.forEach((l,fi)=>l.forEach(a=>{c[a]=Math.max(c[a],1-dot(N[a],fn[fi]))}));return c};
 const pass=(W,k)=>{const N=normals(W,F),cv=curv(W);return W.map((q,i)=>{if(!nb[i].length||border.has(i))return q;let d;
   if(CW){let sw=1;const s=q.slice();CW[i].forEach(([j,w])=>{if(w<=0)return;sw+=w;for(let c=0;c<3;c++)s[c]+=W[j][c]*w});d=s.map((x,c)=>(x/sw-q[c])*k*2)}
   else d=q.map((x,c)=>(nb[i].reduce((s,j)=>s+W[j][c],0)/nb[i].length-x)*k);
   if(rn>0){const dn=dot(d,N[i]);d=d.map((x,c)=>x-rn*(x-dn*N[i][c]))}
   if(cv&&cv[i]<rc)return q;if(rmin>0&&Math.hypot(...d)<rmin)return q;
   const m=q.map((x,c)=>x+d[c]);if(!reproj)return m;
   let best=null;const scan=list=>{for(const ti of list){const T=tris[ti],t=hit(m,N[i],W[T[0]],W[T[1]],W[T[2]]);if(t!=null&&(best==null||Math.abs(t)<Math.abs(best)))best=t}};scan(near[i]);if(best==null)scan(all);
   if(best==null){const dd=sub(m,q),dn=dot(dd,N[i]);return m.map((x,c)=>x-N[i][c]*dn)}return m.map((x,c)=>x+N[i][c]*best)})};
 let W=V0;for(let i=0;i<n;i++)W=pass(W,.5);if(fr>1e-9)W=pass(W,.5*fr);
 const e=1+(+P.extrapolation||0),dir=P.restrictdir===true?[+P.restrictdirx||0,P.restrictdiry==null?1:+P.restrictdiry,+P.restrictdirz||0]:null,dl=dir?Math.hypot(...dir):0,u=dl>1e-12?dir.map(x=>x/dl):null;
 if(e===1&&!dir)return W;return W.map((q,i)=>{let t=q.map((x,c)=>(x-V0[i][c])*e);if(dir){const k=u?dot(t,u):0;t=u?u.map(x=>x*k):[0,0,0]}return V0[i].map((x,c)=>x+t[c])})}
const _ap17s=applyOp;applyOp=function(op,V0,o){if(op.k!=='smooth'&&op.k!=='relax')return _ap17s.apply(this,arguments);if(!o||!o.f||!V0.length)return V0;return smooth17(V0,o,op.p,op.k==='relax')};
// ---------------------------------------------------------------- primitives: every setting of Get > Primitive (polygon mesh and curve), matched to the original's sweeps.
// A primitive remembers its settings (o.gen17) and is rebuilt when one changes, keeping the original's point and polygon order:
// shapes turned about Y (sphere, cylinder, cone, disc, torus): poles first (bottom, then top, whichever exist), then each meridian's points from the bottom
// up; meridian i sits at Start U + i x (End U - Start U) / Subdivisions U. When the turn is less than a full 360 the shape is open and has one more meridian.
// Sphere rows lie at Start V + j x (End V - Start V) / Subdivisions V degrees from the bottom pole; a row at 0 or 180 is a pole.
// Cylinder: Close V Min / Close V Max take away the bottom / top cap (pole and cap rings), cone: Close Bottom likewise.
const PRIM17={
 ang:(a0,a1)=>{const sp=a1-a0;return{closed:Math.abs(Math.abs(sp)-360)<1e-9||Math.abs(sp)>360,sp}},
 rev(prof,bot,top,U,a0,a1,o={}){const{closed,sp}=PRIM17.ang(a0,a1),cols=closed?U:U+1,v=[],f=[],m=prof.length,r=Math.PI/180;let bi=-1,ti=-1;
  if(bot!=null)bi=v.push([0,bot,0])-1;if(top!=null)ti=v.push([0,top,0])-1;const st=v.length;
  for(let i=0;i<cols;i++){const a=(a0+i*sp/U)*r;prof.forEach(([q,y])=>v.push([-q*Math.cos(a),y,q*Math.sin(a)]))}
  for(let i=0;i<U;i++){const c=st+i*m,n=st+((i+1)%cols)*m;if(bi>=0)f.push([n,c,bi]);const J=o.vclosed?m:m-1;
   for(let j=0;j<J;j++){const j2=(j+1)%m;f.push(o.disc?[c+j,c+j2,n+j2,n+j]:[c+j,n+j,n+j2,c+j2])}if(ti>=0)f.push([c+m-1,n+m-1,ti])}return{v,f}},
 Sphere(p){const R=+p.radius,V=Math.max(1,p.subdivv|0),v0=+p.startvangle,v1=+p.endvangle,prof=[];let bot=null,top=null;
  for(let j=0;j<=V;j++){const b=(v0+j*(v1-v0)/V)*Math.PI/180,q=R*Math.sin(b),y=-R*Math.cos(b);if(Math.abs(q)<1e-9*Math.max(1,R)){if(j===0)bot=y;else if(j===V)top=y;continue}prof.push([q,y])}
  return PRIM17.rev(prof,bot,top,Math.max(1,p.subdivu|0),+p.startuangle,+p.enduangle)},
 Cylinder(p){const r=+p.radius,h=+p.height,V=Math.max(1,p.subdivv|0),B=Math.max(1,p.subdivbase|0),prof=[],lo=p.closevmin!==false,hi=p.closevmax!==false;
  if(lo)for(let k=1;k<=B;k++)prof.push([r*k/B,-h/2]);else prof.push([r,-h/2]);for(let j=1;j<=V;j++)prof.push([r,-h/2+h*j/V]);if(hi)for(let k=B-1;k>=1;k--)prof.push([r*k/B,h/2]);
  return PRIM17.rev(prof,lo?-h/2:null,hi?h/2:null,Math.max(1,p.subdivu|0),+p.startuangle,+p.enduangle)},
 Cone(p){const r=+p.radius,h=+p.height,y0=-h/3,V=Math.max(1,p.subdivv|0),B=Math.max(1,p.subdivbase|0),prof=[],cb=p.closebottom!==false;
  if(cb)for(let k=1;k<=B;k++)prof.push([r*k/B,y0]);else prof.push([r,y0]);for(let j=1;j<V;j++)prof.push([r*(1-j/V),y0+h*j/V]);
  return PRIM17.rev(prof,cb?y0:null,y0+h,Math.max(1,p.subdivu|0),+p.startuangle,+p.enduangle)},
 Disc(p){const ri=+p.innerradius,ro=+p.outerradius,V=Math.max(1,p.subdivv|0),prof=[];for(let j=0;j<=V;j++)prof.push([ri+(ro-ri)*j/V,0]);return PRIM17.rev(prof,null,null,Math.max(1,p.subdivu|0),+p.startuangle,+p.enduangle,{disc:1})},
 // torus: the section starts on the outside (Start V = 0) and turns upwards
 Torus(p){const R=+p.radius,r=+p.sectionradius,V=Math.max(1,p.subdivv|0),{closed,sp}=PRIM17.ang(+p.startvangle,+p.endvangle),prof=[];
  for(let j=0;j<(closed?V:V+1);j++){const b=(+p.startvangle+j*sp/V)*Math.PI/180;prof.push([R+r*Math.cos(b),r*Math.sin(b)])}return PRIM17.rev(prof,null,null,Math.max(1,p.subdivu|0),+p.startuangle,+p.enduangle,{vclosed:closed})},
 Grid(p){return P11.Grid(+p.ulength,+p.vlength,Math.max(1,p.subdivu|0),Math.max(1,p.subdivv|0))},
 // cube: Subdivisions U, V, Base cut it along X, Y, Z. Points are counted layer by layer along Z (each layer row by row along Y, X fastest; layers inside
 // hold only their outline), then stored with both end layers first. Each polygon starts at its lowest point in that layer count, and the polygons are sorted
 // by that point (ties: bottom, -Y, -X, +X, +Y, top). Measured with one of the three at 2.
 Cube(p){const L=+p.length,h=L/2,nx=Math.max(1,p.subdivu|0),ny=Math.max(1,p.subdivv|0),nz=Math.max(1,p.subdivbase|0),id=new Map(),pts=[],key=(i,j,k)=>i+'_'+j+'_'+k;
  for(let k=0;k<=nz;k++)for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){if(k>0&&k<nz&&i>0&&i<nx&&j>0&&j<ny)continue;id.set(key(i,j,k),pts.length);pts.push([i,j,k])}
  const P=(i,j,k)=>id.get(key(i,j,k)),F=[];let ord=0;const q=(l,g)=>{let m=0;l.forEach((x,t)=>{if(x<l[m])m=t});F.push({l:l.slice(m).concat(l.slice(0,m)),g,o:ord++})};
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)q([P(i,j,0),P(i,j+1,0),P(i+1,j+1,0),P(i+1,j,0)],0);
  for(let k=0;k<nz;k++)for(let i=0;i<nx;i++)q([P(i,0,k),P(i+1,0,k),P(i+1,0,k+1),P(i,0,k+1)],1);
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)q([P(0,j,k),P(0,j,k+1),P(0,j+1,k+1),P(0,j+1,k)],2);
  for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)q([P(nx,j,k),P(nx,j+1,k),P(nx,j+1,k+1),P(nx,j,k+1)],3);
  for(let k=0;k<nz;k++)for(let i=0;i<nx;i++)q([P(i,ny,k),P(i,ny,k+1),P(i+1,ny,k+1),P(i+1,ny,k)],4);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)q([P(i,j,nz),P(i+1,j,nz),P(i+1,j+1,nz),P(i,j+1,nz)],5);
  F.sort((a,b)=>a.l[0]-b.l[0]||a.g-b.g||a.o-b.o);
  const order=pts.map((_,n)=>n).sort((a,b)=>{const ka=pts[a][2],kb=pts[b][2],ea=ka===0?0:ka===nz?1:2,eb=kb===0?0:kb===nz?1:2;return ea-eb||a-b}),re=new Map();order.forEach((n,t)=>re.set(n,t));
  return{v:order.map(n=>{const[i,j,k]=pts[n];return[-h+L*i/nx,-h+L*j/ny,-h+L*k/nz]}),f:F.map(x=>x.l.map(n=>re.get(n)))}},
 // regular solids: Frequency n cuts every triangle into n x n, the new points pushed out to the radius. New points are made face by face (edge a-b, b-c, c-a,
 // then the inside), and each face's small triangles follow row by row from its first corner (measured at frequency 2).
 solid(base,p){const R=+p.radius,n=Math.max(1,p.freq|0),s=R/4,v=base.v.map(q=>q.map(x=>x*s));if(n===1)return{v,f:base.f.map(l=>l.slice())};const f=[],E=new Map(),push=q=>{const L=Math.hypot(...q)||1;return v.push(q.map(x=>x*R/L))-1};
  const edge=(a,b)=>{const k=a+'_'+b;if(E.has(k))return E.get(k);const r=E.get(b+'_'+a);if(r){const c=r.slice().reverse();E.set(k,c);return c}const l=[];for(let t=1;t<n;t++)l.push(push(v[a].map((x,c)=>x+(v[b][c]-x)*t/n)));E.set(k,l);return l};
  base.f.forEach(([a,b,c])=>{const ab=edge(a,b),bc=edge(b,c),ca=edge(c,a),G=(i,j)=>{if(i===0&&j===0)return a;if(i===n&&j===0)return b;if(i===0&&j===n)return c;if(j===0)return ab[i-1];if(i===0)return ca[n-j-1];if(i+j===n)return bc[j-1];
    const k=i+'_'+j;if(!G.m.has(k))G.m.set(k,push([0,1,2].map(q=>v[a][q]+(v[b][q]-v[a][q])*i/n+(v[c][q]-v[a][q])*j/n)));return G.m.get(k)};G.m=new Map();
   for(let j=1;j<n;j++)for(let i=1;i+j<n;i++)G(i,j);
   for(let j=0;j<n;j++)for(let i=0;i+j<n;i++){f.push([G(i,j),G(i+1,j),G(i,j+1)]);if(i+j<n-1)f.push([G(i,j+1),G(i+1,j),G(i+1,j+1)])}});return{v,f}},
 Icosahedron:p=>PRIM17.solid(P11.Icosahedron(4),p),Octahedron:p=>PRIM17.solid(P11.Octahedron(4),p),Tetrahedron:p=>PRIM17.solid(P11.Tetrahedron(4),p),Dodecahedron:p=>{const m=P11.Dodecahedron(4),s=+p.radius/4;return{v:m.v.map(q=>q.map(x=>x*s)),f:m.f}},
 // curves (control points): Arc angles are measured from +X towards +Y and the curve runs from End Angle back to Start Angle; Spiral control point k
 // (0 to Subdivisions + 2) sits at k / Subdivisions of the way in angle, radius and height; Square has Subdivisions + 2 control points a side.
 crv:{Arc:p=>NC11.Arc(+p.radius,90-p.endangle,90-p.startangle,Math.max(1,p.subdivu|0)),Circle:p=>NC11.Circle(+p.radius,Math.max(3,p.subdivu|0)),
  Spiral(p){const N=Math.max(1,p.subdivu|0),P=[],r=Math.PI/180;for(let k=0;k<N+3;k++){const t=k/N,q=+p.startradius+(p.endradius-p.startradius)*t,a=(+p.startangle+(p.endangle-p.startangle)*t)*r;P.push([q*Math.cos(a),q*Math.sin(a),+p.height*t])}return{p:P,deg:3,closed:false}},
  Square:p=>NC11.Square(+p.length,Math.max(1,p.subdivu|0)+2)},
 defs:{Cone:{radius:1,height:4,subdivu:8,subdivv:2,subdivbase:2,startuangle:0,enduangle:360,closebottom:true},Cube:{length:8,subdivu:1,subdivv:1,subdivbase:1},
  Cylinder:{radius:1,height:4,subdivu:8,subdivv:2,subdivbase:2,startuangle:0,enduangle:360,closevmin:true,closevmax:true},Disc:{innerradius:2,outerradius:4,subdivu:8,subdivv:8,startuangle:0,enduangle:360},
  Grid:{ulength:8,vlength:8,subdivu:8,subdivv:8},Icosahedron:{radius:4,freq:1,method:false},Octahedron:{radius:4,freq:1,method:false},Tetrahedron:{radius:4,freq:1,method:false},
  Sphere:{radius:4,subdivu:8,subdivv:8,startuangle:0,enduangle:360,startvangle:0,endvangle:180},Torus:{sectionradius:1,radius:3,subdivu:8,subdivv:8,startuangle:0,enduangle:360,startvangle:0,endvangle:360},Dodecahedron:{radius:4},
  Arc:{radius:4,startangle:0,endangle:90,subdivu:16},Circle:{radius:4,subdivu:16},Spiral:{height:1,startangle:0,endangle:540,startradius:4,endradius:2,subdivu:16},Square:{length:8,subdivu:16}},
 // settings that change no geometry in the original (measured): the subdivision rule and loop of a mesh's smooth display; Method of the regular solids at frequency 1
 stored:{subdrule:0,subdloop:false},
 names:{radius:'Radius',height:'Height',length:'Length',subdivu:'Subdivisions U',subdivv:'Subdivisions V',subdivbase:'Subdivisions Base',startuangle:'Start Angle U',enduangle:'End Angle U',startvangle:'Start Angle V',endvangle:'End Angle V',
  closebottom:'Close Bottom',closevmin:'Close V Min (bottom cap)',closevmax:'Close V Max (top cap)',innerradius:'Inner Radius',outerradius:'Outer Radius',ulength:'Length U (X)',vlength:'Length V (Z)',freq:'Frequency',method:'Method (recorded only)',
  sectionradius:'Section Radius',startangle:'Start Angle',endangle:'End Angle',startradius:'Start Radius',endradius:'End Radius',subdrule:'Subdivision Rule (recorded only)',subdloop:'Subdivision Loop (recorded only)'},
 build(o){const g=o.gen17;if(g.kind==='crvlist'){const cp=PRIM17.crv[g.type](g.p),n=NC11.spans(cp),per=4,v=[];for(let s=0;s<(cp.closed?n*per:n*per+1);s++)v.push(NC11.at(cp,s/per));
   if(g.type==='Square'){o.v=cp.p.map(q=>q.slice());o.open=false}else{o.v=v;o.open=!cp.closed}o.f=[o.v.map((_,i)=>i)];o.cp=cp;o.cpSig=sig11(o.v)}
  else{const m=PRIM17[g.type](g.p);o.v=m.v;o.f=m.f;delete o.grid}g.sig=sig11(o.v)+'/'+o.f.length;if(typeof CA!=='undefined')CA.delete(o);dirty(o)}};
const _prim17=prim;prim=function(n,k){const before=new Set(objs),r=_prim17.apply(this,arguments),o=sel,N=String(n);
 if(o&&!before.has(o)&&PRIM17.defs[N]&&((k==='polymsh'&&o.kind==='polymsh'&&PRIM17[N])||(o.kind==='crvlist'&&PRIM17.crv[N]))){o.gen17={type:N,kind:o.kind,p:Object.assign({},PRIM17.defs[N],o.kind==='polymsh'?PRIM17.stored:{})};o.gen17.sig=sig11(o.v)+'/'+o.f.length}
 return r};
// change one primitive setting (the settings page and SetValue use this); returns {nb} for a setting the primitive does not have
function primSet17(o,name,value){const g=o&&o.gen17;if(!g)return{nb:'not a primitive with settings'};if(!(name in g.p))return{nb:g.type+' has no setting '+name};const old=g.p[name];
 g.p[name]=typeof old==='boolean'?(value===true||value==='true'||value===1||value==='1'||value==='True'):+value;if(typeof old!=='boolean'&&!isFinite(g.p[name])){g.p[name]=old;return{nb:'not a number'}}
 if(name in PRIM17.stored||name==='method'){changed();return{stored:true}}const edited=g.sig!==sig11(o.v)+'/'+o.f.length;PRIM17.build(o);changed();return{rebuilt:true,edited}}
// the property page gains the primitive's own settings above the deformers
const _ppg17=ppg;ppg=function(){_ppg17.apply(this,arguments);const b=$('#ppg'),o=sel;if(!b||!o||!o.gen17)return;b.style.display='block';const g=o.gen17,box=el('div'),h=el('h4');h.innerHTML='<span>'+o.name+' : '+g.type+' (primitive)</span>';box.append(h);
 Object.keys(g.p).forEach(id=>{const r=el('div','r'),v=g.p[id];r.append(el('label','',PRIM17.names[id]||id));let c;
  if(typeof v==='boolean'){c=el('input');c.type='checkbox';c.checked=v;c.onchange=()=>{snap();const q=primSet17(o,id,c.checked);if(q.edited)say('Rebuilt '+o.name+' from its settings: point and polygon edits made since it was created are replaced (Undo brings them back)')};r.append(c,el('span'))}
  else{c=el('input');c.type='number';c.value=v;c.step=/^subdiv|^freq/.test(id)?1:/angle/.test(id)?5:.1;c.onchange=()=>{snap();const q=primSet17(o,id,c.value);if(q&&q.nb)say(q.nb);else if(q.edited)say('Rebuilt '+o.name+' from its settings: point and polygon edits made since it was created are replaced (Undo brings them back)')};r.append(c,el('span'))}
  r.append(el('small','',id+(id in PRIM17.stored||id==='method'?' — recorded only: changes no geometry in Softimage either':'')));box.append(r)});b.prepend(box)};
// command line: SetValue "cube.cube.length", 12 (or any path ending in the setting's script name) changes a primitive setting
const _run17=run;run=function(text){const m=String(text).trim().match(/^SetValue\s*\(?\s*"([^"]+)"\s*,\s*"?([-\w.]+)"?/i);if(m){const parts=m[1].split('.'),o=objs.find(q=>q.name.toLowerCase()===parts[0].toLowerCase()),id=parts[parts.length-1];
  if(o&&o.gen17&&parts.length>1){const key=Object.keys(o.gen17.p).find(k=>k.toLowerCase()===id.toLowerCase());if(key){snap();const q=primSet17(o,key,m[2]);return say(q.nb?q.nb:'SetValue '+o.name+' '+o.gen17.type+' '+key+' = '+o.gen17.p[key]+(q.stored?' (recorded; changes no geometry)':''))}}}
 return _run17.apply(this,arguments)};
// Mute: the deformer passes the points through untouched (measured on all twelve)
const _ap17m=applyOp;applyOp=function(op,V0,o){if(op&&op.p&&op.p.mute===true)return V0;return _ap17m.apply(this,arguments)};
