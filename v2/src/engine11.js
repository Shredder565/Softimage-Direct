// ---------------------------------------------------------------- round 11: primitives, deformers and curve-to-surface generators set against measurements of the original
// Polygon-mesh primitives: point order and polygon order as measured (other tools refer to points by number).
// Ring shapes (sphere, cylinder, cone, disc, torus): meridian i sits at angle i x 360/U, at (-r cos a, y, r sin a), so meridian 0 is on -X and the count runs towards +Z.
// Sphere, cylinder and cone: point 0 is the bottom pole, point 1 the top pole, then each meridian's points from the bottom up.
const P11={
 poles(prof,yb,yt,U){const v=[[0,yb,0],[0,yt,0]],f=[],m=prof.length;for(let i=0;i<U;i++){const a=i/U*TAU;prof.forEach(([r,y])=>v.push([-r*C(a),y,r*S(a)]))}
  for(let i=0;i<U;i++){const c=2+i*m,n=2+((i+1)%U)*m;f.push([n,c,0]);for(let j=0;j<m-1;j++)f.push([c+j,n+j,n+j+1,c+j+1]);f.push([c+m-1,n+m-1,1])}return{v,f}},
 Sphere(R=4,U=8,V=8){const p=[];for(let j=1;j<V;j++){const b=(-.5+j/V)*Math.PI;p.push([R*C(b),R*S(b)])}return P11.poles(p,-R,R,U)},
 Cylinder(r=1,h=4,U=8,V=2,B=2){const p=[];for(let k=1;k<=B;k++)p.push([r*k/B,-h/2]);for(let j=1;j<=V;j++)p.push([r,-h/2+h*j/V]);for(let k=B-1;k>=1;k--)p.push([r*k/B,h/2]);return P11.poles(p,-h/2,h/2,U)},
 // measured: the cone sits with its base a third of its height below the centre and its tip two thirds above (-1.3333 to 2.6667 for height 4)
 Cone(r=1,h=4,U=8,V=2,B=2){const y0=-h/3,p=[];for(let k=1;k<=B;k++)p.push([r*k/B,y0]);for(let j=1;j<V;j++)p.push([r*(1-j/V),y0+h*j/V]);return P11.poles(p,y0,y0+h,U)},
 Disc(ri=2,ro=4,U=8,V=8){const v=[],f=[],m=V+1;for(let i=0;i<U;i++){const a=i/U*TAU;for(let j=0;j<m;j++){const r=ri+(ro-ri)*j/V;v.push([-r*C(a),0,r*S(a)])}}
  for(let i=0;i<U;i++){const c=i*m,n=((i+1)%U)*m;for(let j=0;j<V;j++)f.push([c+j,c+j+1,n+j+1,n+j])}return{v,f}},
 Grid(sx=8,sz=8,U=8,V=8){const v=[],f=[],m=V+1;for(let i=0;i<=U;i++)for(let j=0;j<m;j++)v.push([-sx/2+sx*i/U,0,-sz/2+sz*j/V]);for(let i=0;i<U;i++)for(let j=0;j<V;j++)f.push([i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j]);return{v,f}},
 Torus(R=3,r=1,U=8,V=8){const v=[],f=[];for(let i=0;i<U;i++){const a=i/U*TAU;for(let j=0;j<V;j++){const b=j/V*TAU,q=R+r*C(b);v.push([-q*C(a),r*S(b),q*S(a)])}}
  for(let i=0;i<U;i++){const c=i*V,n=((i+1)%U)*V;for(let j=0;j<V;j++){const j2=(j+1)%V;f.push([c+j,n+j,n+j2,c+j2])}}return{v,f}},
 // cube: the point number's bits say which side it is on (1 = +X, 2 = +Y, 4 = +Z)
 Cube(L=8){const h=L/2,v=[];for(let i=0;i<8;i++)v.push([i&1?h:-h,i&2?h:-h,i&4?h:-h]);return{v,f:[[0,2,3,1],[0,1,5,4],[0,4,6,2],[1,3,7,5],[2,6,7,3],[4,5,7,6]]}},
 Octahedron(R=4){return{v:[[R,0,0],[-R,0,0],[0,R,0],[0,-R,0],[0,0,R],[0,0,-R]],f:[[0,2,4],[2,0,5],[3,0,4],[0,3,5],[2,1,4],[1,2,5],[1,3,4],[3,1,5]]}},
 // tetrahedron: tip straight up at the radius, base a third of the radius below the centre
 Tetrahedron(R=4){const y=-R/3,q=R*Math.sqrt(8)/3,at=d=>[q*C(d*Math.PI/180),y,q*S(d*Math.PI/180)];return{v:[at(60),at(-60),[0,R,0],at(180)],f:[[3,2,1],[2,3,0],[1,0,3],[0,1,2]]}},
 // icosahedron: two poles and two rings of five at heights +-R/sqrt5; each entry is [ring, angle about Y in degrees] (ring 1 upper, -1 lower, 2 top pole, -2 bottom pole)
 Icosahedron(R=4){const h=R/Math.sqrt(5),q=2*h,T=[[1,18],[1,162],[-1,-18],[-1,198],[-1,54],[1,-54],[-1,126],[1,234],[1,90],[-2,0],[2,0],[-1,270]];
  return{v:T.map(([s,d])=>Math.abs(s)===2?[0,s/2*R,0]:[q*C(d*Math.PI/180),s*h,q*S(d*Math.PI/180)]),
   f:[[0,8,4],[0,5,10],[2,4,9],[2,11,5],[1,6,8],[1,10,7],[3,9,6],[3,7,11],[0,10,8],[1,8,10],[2,9,11],[3,11,9],[4,2,0],[5,0,2],[6,1,3],[7,3,1],[8,6,4],[9,4,6],[10,5,7],[11,7,5]]}},
 // dodecahedron: four rings of five; rings 2 and -2 are the top and bottom faces, 1 and -1 the two middle rings
 Dodecahedron(R=4){const s5=Math.sqrt(5),yT=R*Math.sqrt((5+2*s5)/15),rT=R*Math.sqrt((10-2*s5)/15),yM=R*Math.sqrt((5-2*s5)/15),rM=R*Math.sqrt((10+2*s5)/15);
  const T=[[-2,90],[-1,90],[1,270],[2,270],[2,54],[2,126],[-2,-54],[-2,234],[-1,18],[1,-18],[-1,162],[1,198],[1,54],[1,126],[-2,18],[-2,162],[2,-18],[2,198],[-1,-54],[-1,234]];
  return{v:T.map(([s,d])=>{const top=Math.abs(s)===2,r=top?rT:rM,y=(top?yT:yM)*Math.sign(s);return[r*C(d*Math.PI/180),y,r*S(d*Math.PI/180)]}),
   f:[[0,14,8,12,1],[0,1,13,10,15],[4,5,13,1,12],[6,14,0,15,7],[18,9,8,14,6],[9,16,4,12,8],[19,7,15,10,11],[17,11,10,13,5],[2,3,16,9,18],[3,17,5,4,16],[2,19,11,17,3],[2,18,6,7,19]]}}};
// ---------------------------------------------------------------- curves: the original's control points (measured) are kept beside the drawn points.
// AfterImage draws and measures a curve through its points (o.v); the original holds a smooth curve by control points that lie slightly off it.
// So each curve primitive now also carries o.cp = {p: control points, deg, closed, knots}; o.v stays on the curve itself. The square is straight-sided, so there the two are the same.
const NC11={
 knotsOpen(n,deg){const k=[];for(let i=0;i<deg;i++)k.push(0);for(let i=1;i<n-deg;i++)k.push(i);for(let i=0;i<deg;i++)k.push(n-deg);return k},  // clamped ends, whole-number steps between (n + deg - 1 values; the two outermost are implied)
 // point on a curve given by control points (de Boor); closed curves are uniform and wrap round
 at(cp,t){const d=cp.deg,P=cp.p,n=P.length;if(d===1){if(cp.closed){const s=((t%n)+n)%n,i=Math.floor(s),u=s-i,a=P[i%n],b=P[(i+1)%n];return a.map((x,k)=>x+(b[k]-x)*u)}const s=Math.max(0,Math.min(n-1,t)),i=Math.min(n-2,Math.floor(s)),u=s-i;return P[i].map((x,k)=>x+(P[i+1][k]-x)*u)}
  let K,Q,span;if(cp.closed){const s=((t%n)+n)%n,i=Math.floor(s);Q=[];for(let j=0;j<=d;j++)Q.push(P[(((i+j-(d-1))%n)+n)%n].slice());K=[];for(let j=0;j<2*d+2;j++)K.push(i-d+j);span=d;t=s}
  else{K=cp.knots||NC11.knotsOpen(n,d);const full=[K[0]].concat(K,[K[K.length-1]]);const lo=full[d],hi=full[n];t=Math.max(lo,Math.min(hi,t));let i=d;while(i<n-1&&full[i+1]<=t)i++;Q=[];for(let j=0;j<=d;j++)Q.push(P[i-d+j].slice());K=full.slice(i-d,i+d+2);span=d}
  for(let r=1;r<=d;r++)for(let j=d;j>=r;j--){const a0=K[j],a1=K[j+d-r+1],al=a1===a0?0:(t-a0)/(a1-a0);Q[j]=Q[j].map((x,k)=>Q[j-1][k]*(1-al)+x*al)}return Q[d]},
 spans(cp){return cp.closed?cp.p.length:cp.knots?cp.knots[cp.knots.length-1]:cp.p.length-cp.deg},
 // a smooth curve through the points Q (one span between neighbours), leaving Q[0] along h0 and arriving at the last along h1 (h = the first/last handle)
 fit(Q,h0,h1){const N=Q.length-1,n=N+3;if(N<1)return{p:Q.map(p=>p.slice()),deg:1,closed:false};if(N===1)return{p:[Q[0],Q[0].map((x,k)=>x+h0[k]),Q[1].map((x,k)=>x-h1[k]),Q[1]],deg:3,closed:false};
  const A=[],R=[],row=(c,r)=>{const a=new Array(n).fill(0);a[c]=1;A.push(a);R.push(r.slice())};row(0,Q[0]);row(1,Q[0].map((x,k)=>x+h0[k]));
  for(let j=1;j<N;j++){const a=[];for(let c=0;c<n;c++){const e=[];for(let i=0;i<n;i++)e.push([i===c?1:0]);a.push(NC11.at({p:e,deg:3,closed:false},j)[0])}A.push(a);R.push(Q[j].slice())}row(n-2,Q[N].map((x,k)=>x-h1[k]));row(n-1,Q[N]);
  for(let c=0;c<n;c++){let pv=c;for(let r=c+1;r<n;r++)if(Math.abs(A[r][c])>Math.abs(A[pv][c]))pv=r;[A[c],A[pv]]=[A[pv],A[c]];[R[c],R[pv]]=[R[pv],R[c]];const d=A[c][c];for(let r=0;r<n;r++){if(r===c)continue;const m=A[r][c]/d;if(!m)continue;for(let k=c;k<n;k++)A[r][k]-=m*A[c][k];R[r]=R[r].map((x,k)=>x-m*R[c][k])}}
  return{p:R.map((r,c)=>r.map(x=>x/A[c][c])),deg:3,closed:false}},
 // a circular arc as the original builds it: the smooth curve through N+1 evenly spaced points of the true arc, with end handles of length 4/3 R tan(step/4)
 arcFit(pt,tan,a0,a1,N,R){const th=(a1-a0)/N,h=4/3*R*Math.tan(Math.abs(th)/4)*Math.sign(th||1),Q=[];for(let j=0;j<=N;j++)Q.push(pt(a0+j*th));return NC11.fit(Q,tan(a0).map(x=>x*h),tan(a1).map(x=>x*h))},
 // arc primitive: in the XY plane from (0,R,0) round to (R,0,0), 16 spans
 Arc(R=4,a0=0,a1=90,N=16){const r=Math.PI/180;return NC11.arcFit(a=>[R*S(a),R*C(a),0],a=>[C(a),-S(a),0],a0*r,a1*r,N,R)},
 Circle(R=4,N=16){const th=TAU/N,Rc=R*3/(2+C(th)),p=[];for(let k=0;k<N;k++)p.push([Rc*C(-k*th),Rc*S(-k*th),0]);return{p,deg:3,closed:true}},
 Spiral(){const p=[];for(let k=0;k<19;k++){const r=4-.125*k,a=k*33.75*Math.PI/180;p.push([r*C(a),r*S(a),.0625*k])}return{p,deg:3,closed:false}},
 Square(L=8,N=18){const h=L/2,c=[[-h,-h],[-h,h],[h,h],[h,-h]],p=[];for(let s=0;s<4;s++){const a=c[s],b=c[(s+1)%4];for(let k=0;k<N;k++)p.push([a[0]+(b[0]-a[0])*k/N,a[1]+(b[1]-a[1])*k/N,0])}return{p,deg:1,closed:true}}};
const sig11=v=>v.length+':'+v.reduce((s,p,i)=>s+(p[0]*1.37+p[1]*2.11+p[2]*3.07)*(1+i%7),0).toFixed(5);
// the control points of a curve object: the stored ones while the curve is as created, otherwise the drawn points taken as a straight-sided curve
function cpOf11(o){if(o.cp&&o.cpSig===sig11(o.v))return o.cp;return{p:o.v.map(p=>p.slice()),deg:1,closed:!o.open,loose:true}}
const _prim11=prim;prim=function(n,k){const before=new Set(objs),r=_prim11.apply(this,arguments),o=sel;if(!o||before.has(o)||!o.v)return r;const N=String(n);
 if(k==='polymsh'&&P11[N]&&N!=='poles'){const m=P11[N]();o.v=m.v;o.f=m.f;delete o.grid;dirty(o);changed()}
 else if(o.kind==='crvlist'&&NC11[N]&&o.f&&o.f.length===1){const cp=NC11[N]();if(N==='Square'){o.v=cp.p.map(p=>p.slice());o.f=[o.v.map((_,i)=>i)];o.open=false}o.cp=cp;o.cpSig=sig11(o.v);dirty(o);changed()}
 return r};
// ---------------------------------------------------------------- Randomize: the number sequence, worked out from measurements with seeds 1, 2, 17 and 100
// state = state x 663608941 (kept to 32 bits), starting from the seed; number = state / 2^32. Each point, in order, takes three numbers (X, Y, Z) and moves by
// (number - 0.5) x amplitude on that axis. The result does not depend on the frame or on where the point is. (The Z draw is inferred: every point uses up three
// numbers, but the measurements all have Z amplitude 0.)
function rnd11(seed){let s=seed>>>0;return()=>{s=Math.imul(s,663608941)>>>0;return s/4294967296}}
// ---------------------------------------------------------------- Shape Jitter: tables and picks, worked out from measurements at frames 1, 2 and 10
// The C library generator (seed 17 by default) first fills one table of 29 values (number/32767 - 0.5) per frame of the timeline plus two (102 tables for frames 1 to 100).
// After all the tables, every point draws three more numbers, each picking one of the 29 table columns for X, Y and Z (number x 29 / 32768, rounded down).
// In time, a column is keyed every 1/Frequency frames (every 10 at the factory 0.1): the key at frame 1 + 10k is table 10k. Between keys the value follows a
// smooth curve through the keys whose slope at a key is (1 - Tension)/2 x (next key - previous key); before the first key the first key is repeated.
// A point moves by value x amplitude. Not measured, so assumptions: Cumulative (tables added up), frequencies whose key spacing is not a whole number of frames.
(()=>{const D=DEFS.jitter;if(!D)return;[['frequency','Frequency',.1,0,1],['tension','Tension',.5,-1,1],['streams','Streams',29,1,99]].forEach(([id,name,v,lo,hi])=>{if(!D.params.find(p=>p.id===id))D.params.push({id,name,lo,hi,v,stated:true,int:id==='streams'?1:undefined})})})();
const jit11=new Map();
function jitTables11(seed,N,nT,nPts,cumulative){const key=[seed,N,nT,nPts,!!cumulative].join(',');let c=jit11.get(key);if(c)return c;const r=msRand(seed),T=[];
 for(let j=0;j<nT;j++){const t=new Float64Array(N);for(let s=0;s<N;s++)t[s]=r()/32767-.5+(cumulative&&j?T[j-1][s]:0);T.push(t)}
 const picks=new Int32Array(nPts*3);for(let i=0;i<picks.length;i++)picks[i]=Math.min(N-1,Math.floor(r()*N/32768));c={T,picks};if(jit11.size>40)jit11.clear();jit11.set(key,c);return c}
// ---------------------------------------------------------------- Relax (measured on the sphere, all 58 points exact): Strength counts passes (20 at the factory setting). One pass moves
// every point half-way to the average of the points it shares an edge with, as Smooth does, and then puts it back onto the surface as it was before the pass,
// along the point's own normal. So flat or evenly curved areas only slide; nothing shrinks. Points on an open border stay put (Preserve Border Vertices).
function relax11(V0,o,P){const st=Math.max(0,P.strength==null?20:+P.strength),n=Math.floor(st),fr=st-n,nb=V0.map(()=>[]),F=o.f,vf=V0.map(()=>[]);edges(o).forEach(([a,b])=>{if(nb[a]&&nb[b]){nb[a].push(b);nb[b].push(a)}});
 const border=new Set();if(P.preserveborder!==false){const cnt=new Map();F.forEach(l=>l.forEach((a,i)=>{const b=l[(i+1)%l.length],k=a<b?a+'_'+b:b+'_'+a;cnt.set(k,(cnt.get(k)||0)+1)}));cnt.forEach((c,k)=>{if(c===1)k.split('_').forEach(x=>border.add(+x))})}
 const tris=[];F.forEach((l,fi)=>{if(l.length<3)return;for(let i=1;i<l.length-1;i++){tris.push([l[0],l[i],l[i+1]]);const ti=tris.length-1;l.forEach(a=>vf[a].push(ti))}});
 const near=vf.map((ts,i)=>{const s=new Set(ts);nb[i].forEach(j=>vf[j].forEach(t=>s.add(t)));return[...s]}),all=tris.map((_,i)=>i);
 const hit=(O,d,A,B,Cc)=>{const e1=sub(B,A),e2=sub(Cc,A),p=cross(d,e2),det=dot(e1,p);if(Math.abs(det)<1e-12)return null;const t=sub(O,A),u=dot(t,p)/det,q=cross(t,e1),v=dot(d,q)/det;if(u<-1e-7||v<-1e-7||u+v>1+1e-7)return null;return dot(e2,q)/det};
 const pass=(W,k)=>{const N=normals(W,F);return W.map((q,i)=>{if(!nb[i].length||border.has(i))return q;const m=q.map((x,c)=>x+(nb[i].reduce((s,j)=>s+W[j][c],0)/nb[i].length-x)*k);if(P.reproject===false)return m;
   let best=null;const scan=list=>{for(const ti of list){const T=tris[ti],t=hit(m,N[i],W[T[0]],W[T[1]],W[T[2]]);if(t!=null&&(best==null||Math.abs(t)<Math.abs(best)))best=t}};scan(near[i]);if(best==null)scan(all);
   if(best==null){const d=sub(m,q),dn=dot(d,N[i]);return m.map((x,c)=>x-N[i][c]*dn)}return m.map((x,c)=>x+N[i][c]*best)})};
 let W=V0;for(let i=0;i<n;i++)W=pass(W,.5);if(fr>1e-9)W=pass(W,.5*fr);return W}
DEFS.relax={file:'relax',params:[{id:'strength',name:'Strength',lo:0,hi:100,v:20,stated:true},{id:'preserveborder',name:'Preserve Border Vertices',bool:true,v:true,stated:true},{id:'reproject',name:'Reproject',bool:true,v:true,stated:true}]};
const _ap11=applyOp;applyOp=function(op,V0,o){const P=op.p;
 if(op.k==='randomize'){const r=rnd11(P.seed==null?17:P.seed|0),ax=+P.amplx||0,ay=+P.amply||0,az=+P.amplz||0;return V0.map(p=>{const a=r()-.5,b=r()-.5,c=r()-.5;return[p[0]+a*ax,p[1]+b*ay,p[2]+c*az]})}
 if(op.k==='jitter'){const N=Math.max(1,P.streams|0||29),rg=typeof range==='function'?range():[1,100],f0=rg[0],nT=rg[1]-rg[0]+1+2,{T,picks}=jitTables11(P.seed==null?17:P.seed|0,N,nT,V0.length,P.cumulative);
  const fq=Math.max(1e-6,P.frequency==null?.1:+P.frequency),ten=P.tension==null?.5:+P.tension,t=Math.max(0,(frame-f0)*fq),k=Math.floor(t),u=t-k,key=j=>T[Math.max(0,Math.min(nT-1,Math.round(Math.max(0,j)/fq)))];
  const K0=key(k-1),K1=key(k),K2=key(k+1),K3=key(k+2),c=(1-ten)/2,u2=u*u,u3=u2*u,h00=2*u3-3*u2+1,h10=u3-2*u2+u,h01=-2*u3+3*u2,h11=u3-u2;
  const val=s=>h00*K1[s]+h01*K2[s]+h10*c*(K2[s]-K0[s])+h11*c*(K3[s]-K1[s]),A=[P.amplx,P.amply,P.amplz].map(x=>x==null?(P.ampl==null?.1:P.ampl):+x);
  return V0.map((p,i)=>[p[0]+val(picks[i*3])*A[0],p[1]+val(picks[i*3+1])*A[1],p[2]+val(picks[i*3+2])*A[2]])}
 if(op.k==='relax')return relax11(V0,o,P);
 return _ap11(op,V0,o)};
// the menu's own Shape Jitter entry used to start with one amplitude of 0.2; it now starts with the factory settings like every other deformer
const _driven11=typeof driven==='function'?driven:null;if(_driven11)driven=function(k,label){if(k!=='jitter')return _driven11.apply(this,arguments);if(!need(0))return;return deform('jitter',label||'Shape Jitter')};
// script names: ApplyOp "ShapeJitter" is the Shape Jitter deformer; ApplyOp "Noise" makes no operator in the original (measured: an unnamed result with no settings, points untouched at every frame)
const _run11=run;run=function(text){const m=String(text).trim().match(/^ApplyOp\s*\(?\s*"(\w+)"/i);if(m){const n=m[1].toLowerCase();if(n==='shapejitter')return _run11(String(text).replace(m[1],'jitter'));
  if(n==='noise')return say('ApplyOp "Noise": the original creates no operator under this name and leaves the object as it is; nothing applied')}
 const c=String(text).trim().match(/^CreatePrim\s*\(?\s*"(\w+)"\s*,\s*"NurbsCurve"/i);if(c&&NC11[c[1][0].toUpperCase()+c[1].slice(1).toLowerCase()])return prim(c[1][0].toUpperCase()+c[1].slice(1).toLowerCase(),'crvlist',1);
 return _run11.apply(this,arguments)};
// ---------------------------------------------------------------- curves into surfaces (Extrusion Along Axis, Revolution Around Axis, Extrusion along a curve, Revolution around a curve)
// As measured: the original first builds a smooth surface from the curves' control points, and a polygon mesh is that surface sampled once per span
// (16 spans round the circle, 16 along the arc, 8 round a revolution, 1 along a straight extrusion).
// Mesh point order: the first row, then the seam column, then the last row, then the inside row by row; points of the first and last rows that coincide are
// one point (a revolved curve that starts on the axis gets a single pole point). Polygons run row by row.
// A closed smooth curve starts beside its last control point, which is why the first row of a revolution starts one step (45 degrees) before the curve itself.
const G11={
 world(o){const W=world(o),c=cpOf11(o);return{p:c.p.map(W),deg:c.deg,closed:c.closed,knots:c.knots,loose:c.loose}},
 knotPts(cp){const n=NC11.spans(cp),out=[];for(let s=0;s<(cp.closed?n:n+1);s++)out.push(NC11.at(cp,s));return out},
 grev(cp){const n=cp.p.length,d=cp.deg;if(cp.closed)return cp.p.map((_,c)=>c+(d-1)/2);const K=cp.knots||NC11.knotsOpen(n,d);return cp.p.map((_,c)=>{let s=0;for(let j=0;j<d;j++)s+=K[c+j];return s/d})},
 tan(cp,t){const n=NC11.spans(cp),h=1e-4,A=x=>NC11.at(cp,x);if(!cp.closed&&t-h<0){const a=A(t),b=A(t+h),c=A(t+2*h);return unit(a.map((x,k)=>-3*x+4*b[k]-c[k]))}if(!cp.closed&&t+h>n){const a=A(t),b=A(t-h),c=A(t-2*h);return unit(a.map((x,k)=>3*x-4*b[k]+c[k]))}return unit(sub(A(t+h),A(t-h)))},
 rot(a,b){const c=dot(a,b);let ax=cross(a,b),s=Math.hypot(...ax);if(s<1e-9){if(c>0)return p=>p.slice();const o=Math.abs(a[0])<.9?[1,0,0]:[0,1,0];ax=unit(cross(a,o));return p=>{const d=dot(ax,p);return p.map((x,k)=>2*ax[k]*d-x)}}
  ax=ax.map(x=>x/s);return p=>{const cr=cross(ax,p),d=dot(ax,p)*(1-c);return p.map((x,k)=>x*c+cr[k]*s+ax[k]*d)}},
 // the mesh of a surface given by rows of control points (rows run along V, each row runs along U)
 sample(rows,U,V){const cols=rows.map(r=>G11.knotPts({p:r,deg:U.deg,closed:U.closed,knots:U.knots})),nu=cols[0].length,grid=[];for(let k=0;k<nu;k++){const c=G11.knotPts({p:cols.map(r=>r[k]),deg:V.deg,closed:V.closed,knots:V.knots});c.forEach((p,j)=>{(grid[j]=grid[j]||[])[k]=p})}
  if(V.closed)grid.push(grid[0].map(p=>p.slice()));return grid},
 mesh(grid,uClosed){const nv=grid.length,nu=grid[0].length,id=grid.map(r=>r.map(()=>-1)),v=[],bnd=[];const put=(j,k,edge)=>{if(id[j][k]>=0)return;const p=grid[j][k];if(edge){for(const b of bnd)if(Math.abs(v[b][0]-p[0])+Math.abs(v[b][1]-p[1])+Math.abs(v[b][2]-p[2])<1e-5){id[j][k]=b;return}}id[j][k]=v.push(p)-1;if(edge)bnd.push(id[j][k])};
  for(let k=0;k<nu;k++)put(0,k,1);for(let j=1;j<nv-1;j++)put(j,0,0);if(!uClosed)for(let j=1;j<nv-1;j++)put(j,nu-1,0);for(let k=0;k<nu;k++)put(nv-1,k,1);for(let j=1;j<nv-1;j++)for(let k=0;k<nu;k++)put(j,k,0);
  const f=[];for(let j=0;j<nv-1;j++)for(let k=0;k<(uClosed?nu:nu-1);k++){const k2=(k+1)%nu,l=[id[j][k],id[j][k2],id[j+1][k2],id[j+1][k]].filter((x,i,a)=>x!==a[(i+a.length-1)%a.length]);if(l.length>=3)f.push(l)}return{v,f}},
 make(kind,name,rows,U,V){let o;if(kind==='polymsh'){const m=G11.mesh(G11.sample(rows,U,V),U.closed);o=add({kind:'polymsh',name,v:m.v,f:m.f})}else{o=newSurf(name,rows,U.closed,V.closed,kind);o.srf={u:{deg:U.deg,closed:U.closed},v:{deg:V.deg,closed:V.closed}}}return o},
 // Extrusion Along Axis (measured: along Z, length 10, in world space): four rows of control points a third of the length apart
 alongAxis(kind,c,axis=2,len=10){const P=G11.world(c),rows=[0,1,2,3].map(i=>P.p.map(p=>p.map((x,k)=>k===axis?x+len*i/3:x)));return G11.make(kind,'extrusion',rows,P,{deg:3,closed:false})},
 // a ring of N control points round an axis: the profile point itself gives the direction of the first, the rest follow right-handed about the axis,
 // all pushed out by 3/(2+cos(360/N)) so the smooth ring passes through the true circle
 ring(p,a0,ax,N){const t=dot(sub(p,a0),ax),c=a0.map((x,k)=>x+ax[k]*t),d=sub(p,c),e=cross(ax,d),f=3/(2+C(TAU/N)),r=[];for(let k=0;k<N;k++){const a=k/N*TAU;r.push(c.map((x,i)=>x+(d[i]*C(a)+e[i]*S(a))*f))}return r},
 revolve(kind,c,a0,ax,N=8){const P=G11.world(c),rows=P.p.map(p=>G11.ring(p,a0,ax,N));return G11.make(kind,'revolution',rows,{deg:3,closed:true},P)},
 // Extrusion along a curve: one copy of the profile's control points per control point of the path. The profile is turned so that its own +Z faces back along the
 // path (shortest turn), and each copy is turned further as the path's direction turns, read at the place on the path that the path's control point governs
 // (0, 1/3, 1, 2, ... spans along). The copies sit on the path's control points, measured from the profile object's own centre.
 // Measured on a flat path only: on a path that leaves its plane the turning is carried along without twisting, which is an assumption.
 alongCurve(kind,prof,path){const P=G11.world(prof),Q=G11.world(path),org=world(prof)([0,0,0]),nz=unit(sub(world(prof)([0,0,1]),org)),g=G11.grev(Q),T0=G11.tan(Q,0),R0=G11.rot(nz,T0.map(x=>-x));
  let R=p=>p,tPrev=T0,gPrev=0;const rows=Q.p.map((qc,ci)=>{const steps=8;for(let s=1;s<=steps;s++){const t=G11.tan(Q,gPrev+(g[ci]-gPrev)*s/steps),r=G11.rot(tPrev,t),Rp=R;R=p=>r(Rp(p));tPrev=t}gPrev=g[ci];const Rc=R;return P.p.map(p=>{const q=Rc(R0(sub(p,org)));return q.map((x,k)=>x+qc[k])})});
  return G11.make(kind,'extrusion',rows,P,Q)}};
const isCrv11=o=>o&&(o.kind==='crvlist'||(o.kind==='implicit'&&o.f&&o.f.length===1));
fromCurve=function(kind,rev){if(!isCrv11(sel))return say('Select a curve first (Get > Primitive > Curve)');const c=sel,o=rev?G11.revolve(kind,c,[0,0,0],[0,1,0]):G11.alongAxis(kind,c);
 say((rev?'Revolved '+c.name+' about the Y axis (360 degrees, 8 steps)':'Extruded '+c.name+' 10 units along Z')+' into '+o.name+(cpOf11(c).loose?' (the curve was edited, so its drawn points were used as a straight-sided curve)':''));return o};
sweep=function(kind){const c=needCurve(2);if(!c)return;const o=G11.alongCurve(kind,c[0],c[1]);say('Extruded '+c[0].name+' along '+c[1].name+' into '+o.name);return o};
// Revolution around a curve: the axis is the straight line that touches the axis curve at its start (measured with a closed circle as the axis curve; the turn is
// right-handed about the direction pointing back along the curve). For an open axis curve the line through its two ends is used, as before (not measured).
revolveAround=function(kind){const c=needCurve(2);if(!c)return;const A=G11.world(c[1]),a0=NC11.at(A,0),ax=A.closed?G11.tan(A,0).map(x=>-x):unit(sub(NC11.at(A,NC11.spans(A)),a0));if(!ax.some(x=>x))return say('The axis curve has no direction');
 const o=G11.revolve(kind,c[0],a0,ax);say('Revolved '+c[0].name+' around the line touching the start of '+c[1].name+' into '+o.name);return o};
// test hook used by compare.py: the same selections the measured scripts made
function genTest11(g,kind){const by=n=>objs.find(o=>o.name===n);
 if(g==='ExtrusionAlongAxis'){setSel([by('circle')]);return fromCurve(kind,0)}
 if(g==='RevolutionAroundAxis'){setSel([by('arc')]);return fromCurve(kind,1)}
 if(g==='Extrusion'){setSel([by('circle'),by('arc')]);return sweep(kind)}
 if(g==='Revolution'){setSel([by('arc'),by('circle')]);return revolveAround(kind)}
 return{nb:g+': not rebuilt to the measurement (see report)'}}
// ---------------------------------------------------------------- smooth-surface primitives: the original's control points (measured) kept beside the drawn points
// Every one is a profile turned into rings of 8 control points about Y (meridian order as the polygon meshes: -X first, towards +Z), pushed out by
// 3/(2+cos 45) so the smooth ring passes through the true circle. Straight parts of a profile carry control points at 0, 1/3, 1, 2, ... of their spans.
// As with curves, o.v holds points ON the surface (two per span) and o.cp the control points; editing o.v leaves o.cp behind.
const S11={
 seg(n){const g=[0,1/(3*n)];for(let i=1;i<n;i++)g.push(i/n);g.push(1-1/(3*n),1);return g},
 // a profile of straight pieces: corner points and the number of spans of each piece
 poly(pts,sp){const p=[pts[0].slice()],K=[0,0];let base=0;for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],g=S11.seg(sp[i]);g.slice(1).forEach(t=>p.push(a.map((x,k)=>x+(b[k]-x)*t)));for(let j=1;j<sp[i];j++)K.push(base+j);base+=sp[i];K.push(base,base,base)}
  K.unshift(0);K.pop();return{p,deg:3,closed:false,knots:K}},
 ringY(r,y,N=8){const f=3/(2+C(TAU/N)),o=[];for(let k=0;k<N;k++){const a=k/N*TAU;o.push([-r*f*C(a),y,r*f*S(a)])}return o},
 rev(prof){return{rows:prof.p.map(q=>S11.ringY(q[0],q[1])),U:{deg:3,closed:true},V:prof}},
 Sphere(R=4,N=8){return S11.rev(NC11.arcFit(a=>[R*S(a),-R*C(a),0],a=>[C(a),S(a),0],0,Math.PI,N,R))},
 Cylinder(r=1,h=4){return S11.rev(S11.poly([[0,-h/2,0],[r,-h/2,0],[r,h/2,0],[0,h/2,0]],[2,2,2]))},
 Cone(r=1,h=4){return S11.rev(S11.poly([[0,-h/3,0],[r,-h/3,0],[0,2*h/3,0]],[2,2]))},
 Disc(ri=2,ro=4){return S11.rev(S11.poly([[ro,0,0],[ri,0,0]],[8]))},
 // torus: the section is itself a ring of 8 control points, starting on the inside and going down first
 Torus(R=3,r=1,N=8){const f=3/(2+C(TAU/N)),p=[];for(let j=0;j<N;j++){const b=Math.PI+j/N*TAU;p.push([R+r*f*C(b),r*f*S(b),0])}return S11.rev({p,deg:3,closed:true})},
 Grid(sx=8,sz=8,nu=8,nv=8){const gu=S11.seg(nu),gv=S11.seg(nv),ku=S11.poly([[0],[1]],[nu]).knots,kv=S11.poly([[0],[1]],[nv]).knots;return{rows:gv.map(t=>gu.map(s=>[-sx/2+sx*s,0,sz/2-sz*t])),U:{deg:3,closed:false,knots:ku},V:{deg:3,closed:false,knots:kv}}},
 // cube: square rings of 12 control points (three to a side, starting at -X +Z and running towards +X); bottom, sides and top are one span each
 Cube(L=8){const h=L/2,prof=S11.poly([[0,-h,0],[h,-h,0],[h,h,0],[0,h,0]],[1,1,1]),c=[[-1,1],[1,1],[1,-1],[-1,-1]];
  return{rows:prof.p.map(q=>{const o=[];for(let s=0;s<4;s++){const a=c[s],b=c[(s+1)%4];for(let k=0;k<3;k++)o.push([q[0]*(a[0]+(b[0]-a[0])*k/3),q[1],q[0]*(a[1]+(b[1]-a[1])*k/3)])}return o}),U:{deg:1,closed:true},V:prof}}};
// a surface object from rows of control points: drawn points on the surface, control points kept in o.cp
G11.surf=function(o,rows,U,V){const g=G11.sample(rows,U,V,2);if(V.closed)g.pop();setGrid(o,g,U.closed,V.closed);o.rest=o.v.map(p=>p.slice());o.cp={p:rows.flat().map(p=>p.slice()),nu:rows[0].length,nv:rows.length,u:{deg:U.deg,closed:!!U.closed,knots:U.knots},v:{deg:V.deg,closed:!!V.closed,knots:V.knots}};o.cpSig=sig11(o.v);dirty(o);return o};
G11.knotPts=function(cp,per=1){const n=NC11.spans(cp),out=[];for(let s=0;s<(cp.closed?n*per:n*per+1);s++)out.push(NC11.at(cp,s/per));return out};
G11.sample=function(rows,U,V,per=1){const cols=rows.map(r=>G11.knotPts({p:r,deg:U.deg,closed:U.closed,knots:U.knots},per)),nu=cols[0].length,grid=[];for(let k=0;k<nu;k++){const c=G11.knotPts({p:cols.map(r=>r[k]),deg:V.deg,closed:V.closed,knots:V.knots},per);c.forEach((p,j)=>{(grid[j]=grid[j]||[])[k]=p})}
 if(V.closed)grid.push(grid[0].map(p=>p.slice()));return grid};
G11.make=function(kind,name,rows,U,V){if(kind==='polymsh'){const m=G11.mesh(G11.sample(rows,U,V),U.closed);return add({kind:'polymsh',name,v:m.v,f:m.f})}lastGrid=null;const o=add({kind:kind||'surfmsh',name,v:[],f:[]});G11.surf(o,rows,U,V);changed();return o};
const _prim11s=prim;prim=function(n,k){const before=new Set(objs),r=_prim11s.apply(this,arguments),o=sel,N=String(n);if(o&&!before.has(o)&&k==='surfmsh'&&o.kind==='surfmsh'&&S11[N]&&!['seg','poly','ringY','rev'].includes(N)){const s=S11[N]();G11.surf(o,s.rows,s.U,s.V);changed()}return r};
// ---------------------------------------------------------------- Get > Primitive > Lattice: measured 4 subdivisions each way (5 points an axis), size 8, at the origin
lattice=function(){const n=5,g=[...Array(n).keys()],v=[],f=[],c=i=>-4+8*i/(n-1);g.forEach(i=>g.forEach(j=>g.forEach(m=>v.push([c(i),c(j),c(m)]))));g.forEach(a=>g.forEach(b=>{f.push(g.map(m=>a*n*n+b*n+m),g.map(m=>a*n*n+m*n+b),g.map(m=>m*n*n+a*n+b))}));
 const o=add({kind:'lattice',name:'lattice',v,f,open:true});o.subdiv=[n-1,n-1,n-1];changed();return o};
