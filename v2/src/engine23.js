// engine23: Polygon Reduction, rebuilt from the behaviour of Softimage 2015's reduction (measured: reduce.steps.*, topo.PolygonReduction.*, topo.reduce.*;
// the order of the steps was worked out from a reading of the operator in topologyop.dll, all code below written from scratch).
// How the original reduces (and what this file does):
// 1. Every point gets an error matrix (quadric): for each "fan" triangle around the point (its neighbours in turn, a quad also giving its far corner,
//    so a quad counts as two triangles split at that point; the loop closes, so a border point also gets the triangle across its open side) the plane
//    of the triangle is added. Sharpness Ratio 0.5 (default) uses the unit plane (every triangle counts the same); 0 weights by area (squared), above 0.5
//    small triangles count more. A border edge (Preserve Boundaries) adds a plane through the edge, upright to the surface, weighted by
//    (1/(1-Boundaries Weight/2))^4 = 16 at weight 1 (a weight of 2 or more locks border points).
// 2. Cost of an edge: the summed matrix of its two points measured at point a, point b and the middle; the smallest wins (ties: a, then b), so on curved
//    surfaces the middle. When all three are zero (flat area, straight border) the edge goes in a first class ("free") whose cost is the area of the fans
//    of both points (sum of the fan triangles' doubled areas) and the new point is the middle.
// 3. Order: class (free 0, normal 1, then the classes below), then cost, then the edge's number (Softimage's numbering: polygon by polygon).
//    When an edge comes up it is checked: a fan triangle turning by more than 60 degrees -> class 2, turning over -> class 4, the two points sharing a
//    neighbour outside the two polygons of the edge -> class 5; it then goes back in the queue and the next is looked at.
// 4. Enforce Symmetry (default on): the first three edges of the queue are compared; when the first two have the same class, costs within
//    10^-(11 - Symmetry Tolerance Level) (relative) and the third is less alike, both go in one step (this is why some steps remove two points).
//    If those two edges share a point, they are not collapsed: both are re-costed to collapse onto the shared point (class 1) and remembered as a pair.
// 5. Collapse: the point a (edge's first point) moves to the new place and takes b's polygons and edges (an edge that doubles keeps the lower number);
//    matrices add up; every edge touching a or a point of its fan is costed again. The count stops before a step that would remove too many points:
//    points removed = floor((points + 0.5) x Ratio/100) (Ratio Method 0), points - Nb Points (1) or triangles - Nb Triangles (2). Use LOD: LOD Min Ratio.
// 6. Output: dead points and polygons are filled by the last living ones, in turn (the original's packing), so point order also follows the original.
// Round 2 (red23 batch): the order among nearly equal costs follows the last bits of the arithmetic, so it is done as the original does it:
// a point's fan starts, for a closed point, at the neighbour before it in the polygon with the HIGHEST number and goes forwards (the polygon with the
// highest number comes last); unit normals are made by multiplying by 1/length; the error is ((A x + B y) + C z) + D with A..D the matrix rows; sphere and
// torus points are made exactly as the original makes them (see the end of this file). The run goes down to 3 points (no minimum of 4).
// Geomorph: points removed = floor(points x Ratio), and the step that does not fit is made part of the way. Use Existing Vertex Position: only the two ends
// are tried (on a flat area the end with the larger fan is kept). Quad Line Weight: see the main loop.
// Round 4 (red5 batch): when an edge is collapsed, the edges of each triangle on it that come together keep the one that FOLLOWS the collapsed edge in
// the triangle's point order (red5.edges: icosahedron now every step). Preserve Volume: the new places of all edges of one step are worked out before
// any of them is collapsed; when Preserve Volume is changed in turn after another Ratio change, point 0's push is lost (red5.pv: every case).
// Use LOD: the stages are made with LOD Min Ratio; the shown stage is the last whose removed share is below Ratio (none -> stage 0, so Ratio 0 shows the
// mesh unreduced), or LOD Stage Number with View Stage; with Geomorph, the shown stage's points move part of the way to where the next stage puts them.
// Round 5: Metric 1/2 (see vcost/evalM): every point costs each of its edges on its own; t = cost(b)/(cost(a)+cost(b)) (both metrics gave the same
// results in every test). Full Quad Loop Collapse: the chosen edge takes its whole loop across quads in one step, every loop edge keeping the same side
// as the chosen edge (a free edge keeps its second point); a loop that does not fit is passed over for the next.
// Not built / still open: Metric past symmetric ties (fan.lift), loop order on the 3x3 grids, Geomorph on the cube past Ratio 0.6, Nb Points stop on the torus.
(()=>{const OPS=TOPO12.OPS;
const RED23={};
RED23.run=(v0,f0,P)=>{
 const V=v0.map(p=>[p[0],p[1],p[2]]),F=f0.map(l=>l.slice()),NV=V.length;const alive=new Array(NV).fill(false);F.forEach(l=>l.forEach(i=>alive[i]=true));
 const vf=V.map(()=>new Set());F.forEach((l,fi)=>l.forEach(i=>vf[i].add(fi)));
 const E=[],ek=new Map(),ve=V.map(()=>new Set()),K=(a,b)=>a<b?a+'_'+b:b+'_'+a;
 F.forEach(l=>{for(let i=0;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length],k=K(a,b);if(!ek.has(k)){ek.set(k,E.length);ve[a].add(E.length);ve[b].add(E.length);E.push([a,b])}}});
 const eid=(a,b)=>{const r=ek.get(K(a,b));return r==null?-1:r};
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 // settings
 const s=+P.sharpnessratio,sharpFlag=s>0.5,sharpW=(s>0.5?s-0.5:s)*2;
 let bx=P.preserveboundaries?(+P.boundariesweight)*0.5:0;const bHard=bx>=1,bSoft=bx>0&&bx<1;
 const BW=Math.min(1e4,Math.pow(1/Math.max(1-Math.min(Math.max(bx,0),1),1e-19),4));
 const qlw=+P.quadlineweight||0,qActive=qlw>0&&!P.fullquadloopcollapse;let qline=[];
 const useExist=!!P.useexistingvertexposition,PV=+P.preservevolumeamount||0,geo=!!P.geomorph&&!(+P.ratiomethod);
 const pairing=!!P.enforcesymmetry,thr=Math.pow(10,-(11-(+P.symmetrytolerancelevel)));
 const isBorder=(a,b)=>{let c=0;vf[a].forEach(fi=>{const p=F[fi];if(!p)return;const n=p.length;for(let i=0;i<n;i++){const x=p[i],y=p[(i+1)%n];if((x===a&&y===b)||(x===b&&y===a))c++}});return c===1};
 // hard border: its points are locked
 const locked=new Array(NV).fill(false);if(bHard)E.forEach(([a,b])=>{if(isBorder(a,b)){locked[a]=true;locked[b]=true}});
 const ring=v=>{const fs=[...vf[v]].filter(fi=>F[fi]).sort((x,y)=>x-y),info=new Map();
  fs.forEach(fi=>{const p=F[fi],i=p.indexOf(v),n=p.length,mid=[];for(let k=2;k<n-1;k++)mid.push(p[(i+k)%n]);info.set(fi,[p[(i+1)%n],p[(i-1+n)%n],mid])});
  const prevs=new Set(fs.map(fi=>info.get(fi)[1]));let start=fs.find(fi=>!prevs.has(info.get(fi)[0]));if(start==null){const f0=fs[fs.length-1],pv=info.get(f0)[1];start=fs.find(g=>info.get(g)[0]===pv);if(start==null)start=f0}
  const out=[],ids=[],used=new Set();let fi=start;
  while(fi!=null&&!used.has(fi)){used.add(fi);const[nx,pv,mid]=info.get(fi);out.push(nx);ids.push(eid(v,nx));mid.forEach(m=>{out.push(m);ids.push(-1)});
   let nf=null;for(const g of fs)if(!used.has(g)&&info.get(g)[0]===pv){nf=g;break}
   if(nf==null&&pv!==out[0]){out.push(pv);ids.push(eid(v,pv))}fi=nf}
  return[out,ids]};
 const planeAdd=(Q,w,p,n)=>{const L=Math.sqrt(n[0]*n[0]+n[1]*n[1]+n[2]*n[2]);let a=n[0],b=n[1],c=n[2];
  if(L>1e-99){let d=sharpFlag?L*((L-1)*sharpW+1):L;d=1/d;a*=d;b*=d;c*=d}
  if(!sharpFlag){const k=1-sharpW;a=k*n[0]+a*sharpW;b=k*n[1]+b*sharpW;c=k*n[2]+c*sharpW}
  if(w!==1){a*=w;b*=w;c*=w}const dd=(a*p[0]+b*p[1]+c*p[2])*-1,h=[a,b,c,dd];for(let i=0;i<4;i++)for(let j=0;j<4;j++)Q[i*4+j]+=h[i]*h[j]};
 const vquad=v=>{const Q=new Float64Array(16),p=V[v],[r,ids]=ring(v),rel=r.map(x=>sub(V[x],p)),n=r.length,S=[0,0,0];let anyb=false;
  for(let i=0;i<n;i++){const nn=cross(rel[(i-1+n)%n],rel[i]),L=Math.sqrt(dot(nn,nn));planeAdd(Q,1,p,nn);if(L>1e-99){const u=1/L;S[0]+=u*nn[0];S[1]+=u*nn[1];S[2]+=u*nn[2]}
   if(ids[i]!==-1&&(bSoft||bHard)&&isBorder(v,r[i]))anyb=true}
  if(anyb)for(let i=0;i<n;i++){if(ids[i]===-1||!isBorder(v,r[i]))continue;const e=rel[i];let c=cross(S,e);const l=Math.sqrt(c[1]*c[1]+c[0]*c[0]+c[2]*c[2]);if(l>1e-12){const u=1/l;c=[c[0]*u,c[1]*u,c[2]*u]}
   const le=Math.sqrt(dot(e,e));planeAdd(Q,BW,p,[c[0]*le,c[1]*le,c[2]*le])}
  return Q};
 const qe=(Q,x)=>{const X=x[0],Y=x[1],Z=x[2];const A=Q[4]*Y+Q[0]*X+Q[8]*Z+Q[12],B=Q[1]*X+Q[5]*Y+Q[9]*Z+Q[13],C=Q[2]*X+Q[6]*Y+Q[10]*Z+Q[14],D=Q[3]*X+Q[7]*Y+Q[11]*Z+Q[15];return A*X+B*Y+C*Z+D};
 const area=v=>{const p=V[v],[r]=ring(v),rel=r.map(x=>sub(V[x],p)),n=r.length;let s=0;for(let i=0;i<n;i++){const c=cross(rel[(i-1+n)%n],rel[i]);s+=Math.sqrt(dot(c,c))}return s};
 const Q=V.map((_,i)=>alive[i]?vquad(i):new Float64Array(16));
 const key=new Map(),mirror=new Map(),add16=(A,B)=>{const R=new Float64Array(16);for(let i=0;i<16;i++)R[i]=A[i]+B[i];return R};
 const evalcost=e=>{const[a,b]=E[e];if(locked[a]&&locked[b])return[6,0,0.5];const QQ=add16(Q[a],Q[b]),pa=V[a],pb=V[b];
  if(locked[a]||locked[b]){const t=locked[a]?0:1;return[1,qe(QQ,t?pb:pa),t]}
  if(useExist){const c0=qe(QQ,pa),c1=qe(QQ,pb);if(c0+c1<1e-30){const A=area(a),B=area(b);return[0,A+B,A<=B?1:0]}return c1<c0?[1,c1,1]:[1,c0,0]}
  const m=[(pb[0]+pa[0])*0.5,(pb[1]+pa[1])*0.5,(pb[2]+pa[2])*0.5],c=[qe(QQ,pa),qe(QQ,pb),qe(QQ,m)];
  const k=c[1]<c[0]&&c[1]<c[2]?1:c[2]<c[0]&&c[2]<c[1]?2:0;if(c[0]+c[1]+c[2]<1e-30)return[0,area(a)+area(b),0.5];return[1,c[k],[0,1,0.5][k]]};
 // Metric 1/2: each point gives every edge from it its own cost (the cost of moving that point along the edge); the edge then takes both
 // ends' costs and goes to t = cost(b)/(cost(a)+cost(b)) of the way (measured red5.metric*; read for understanding from the operator).
 // A point's cost for its edge u: over the fan triangles not on u, |u . n| (n = the triangle's doubled area normal) weighted by
 // (1 + cos(u, the triangle's corner bisector))/2 / (the two fan edges' lengths); a border edge of the fan adds an upright triangle on it.
 const MET=(+P.metric||0)>0,C2=new Map(),AR=new Float64Array(NV),MBW=BW;
 const vcost=v=>{const p=V[v],[r,ids]=ring(v),n=r.length,rel=r.map(x=>sub(V[x],p)),len=rel.map(x=>Math.sqrt(dot(x,x))),inv=len.map(l=>l<=1e-99?0:1/l),T=[];let ar=0;
  for(let k=0;k<n;k++){const j=(k-1+n)%n,a=rel[j],b=rel[k],nn=cross(a,b);let bs=[inv[j]*a[0]+inv[k]*b[0],inv[j]*a[1]+inv[k]*b[1],inv[j]*a[2]+inv[k]*b[2]];const bl=Math.sqrt(bs[0]*bs[0]+bs[1]*bs[1]+bs[2]*bs[2]);
   if(bl>1e-12){const q=1/bl;bs=[q*bs[0],q*bs[1],q*bs[2]]}T.push([nn,bs,inv[j]*inv[k]]);ar+=Math.sqrt(dot(nn,nn))}
  AR[v]=Math.fround(ar);
  for(let i=0;i<n;i++){const e=ids[i];if(e===-1||!E[e])continue;const u=rel[i],iu=inv[i],uh=[u[0]*iu,u[1]*iu,u[2]*iu];let s34=0,s36=0,s14=0;
   const addT=(nn,bs,pw,w)=>{let vol=Math.abs(u[1]*nn[1]+u[0]*nn[0]+u[2]*nn[2]),an=(uh[1]*bs[1]+uh[0]*bs[0]+uh[2]*bs[2]+1)*0.5*vol*pw,a14=an*iu;if(w!==1){vol*=w;a14*=w;an*=w}s34+=vol;s36+=an;s14+=a14};
   for(let k=0;k<n;k++){if(k===i)continue;if(k!==(i+1)%n)addT(T[k][0],T[k][1],T[k][2],1);
    if(ids[k]!==-1&&(bSoft||bHard)&&isBorder(v,r[k])){const rk=rel[k],lk=len[k],ik=inv[k];let c=cross(u,rk);const cl=Math.sqrt(c[1]*c[1]+c[0]*c[0]+c[2]*c[2]);if(cl>1e-12){const q=1/cl;c=[c[0]*q,c[1]*q,c[2]*q]}c=[c[0]*lk,c[1]*lk,c[2]*lk];
     const vn=cross(rk,c);let bs=[c[0]*ik+ik*rk[0],c[1]*ik+ik*rk[1],c[2]*ik+ik*rk[2]];const bl=Math.sqrt(bs[1]*bs[1]+bs[0]*bs[0]+bs[2]*bs[2]);if(bl>1e-12){const q=1/bl;bs=[bs[0]*q,bs[1]*q,bs[2]*q]}
     addT(vn,bs,ik*ik,MBW)}}
   const c=sharpFlag?(s14-s36)*sharpW+s36:(s36-s34)*sharpW+s34;let cc=C2.get(e);if(!cc){cc=[0,0];C2.set(e,cc)}cc[E[e][0]===v?0:1]=c}};
 const isB=v=>{for(const ei of ve[v]){const ed=E[ei];if(ed&&isBorder(ed[0],ed[1]))return true}return false};
 const evalM=(e,typ)=>{const[a,b]=E[e];if(locked[a]&&locked[b])return[6,0,0.5];let st=1;
  if((bSoft||bHard)&&isB(a)&&isB(b)&&!isBorder(a,b))st=3;
  let mode=locked[a]?0:locked[b]?1:(typ==null||typ===2)?2:typ;const cc=C2.get(e)||[0,0],ca=cc[0],cb=cc[1],sm=cb+ca;let c,t;
  if(mode===0){c=cb;t=0}else if(mode===1){c=ca;t=1}else if(sm<=1e-20){c=sm*0.5;t=0.5}else{t=cb/sm;c=(ca-cb)*t+cb}
  if(sm<1e-30&&st===1){st=0;c=Math.fround(AR[a]+AR[b])}return[st,c,t,Math.max(ca,cb)]};
 if(MET)V.forEach((_,i)=>{if(alive[i])vcost(i)});
 const insert=(e,typ)=>{let r;if(MET)r=evalM(e,typ);else if(typ==null||typ===2)r=evalcost(e);else{const[a,b]=E[e];r=[1,qe(add16(Q[a],Q[b]),typ?V[b]:V[a]),typ]}key.set(e,{st:r[0],c:r[1],t:r[2],mx:r[3]})};
 const lt=(x,y)=>x.st!==y.st?x.st<y.st:x.c!==y.c?x.c<y.c:x.e<y.e;
 const top=n=>{const out=[];key.forEach((k,e)=>{if(k.st>=6)return;const it={st:k.st,c:k.c,e};let i=out.length;while(i>0&&lt(it,out[i-1]))i--;if(i<n){out.splice(i,0,it);if(out.length>n)out.pop()}});return out};
 const check=e=>{const[a,b]=E[e],t=key.get(e).t,pa=V[a],pb=V[b],m=[(pb[0]-pa[0])*t+pa[0],(pb[1]-pa[1])*t+pa[1],(pb[2]-pa[2])*t+pa[2]];let st=0;const R={};
  for(const[v,o]of[[a,b],[b,a]]){const[r,ids]=ring(v),n=r.length,k=r.indexOf(o),s0=(k+1)%n,rr=[],ee=[];for(let i=0;i<n;i++){rr.push(r[(s0+i)%n]);ee.push(ids[(s0+i)%n])}R[v]=[rr,ee];
   const p=V[v],rel=rr.map(x=>sub(V[x],p)),old=rel.map((x,i)=>cross(rel[(i-1+n)%n],x)),d=sub(p,m),nr=rel.slice(0,n-1).map(x=>[x[0]+d[0],x[1]+d[1],x[2]+d[2]]);
   for(let i=0;i<n-2;i++){const o1=old[i+1],n1=cross(nr[i],nr[i+1]);let dd=dot(n1,o1);const l=Math.sqrt(dot(o1,o1))*Math.sqrt(dot(n1,n1));if(l>1e-99)dd/=l;
    if(dd>=0){if(dd<0.5&&st<2)st=2}else if(st<4)st=4}}
  const[ra,ea]=R[a],[rb,eb]=R[b],A=new Set();for(let i=1;i<ra.length;i++)if(ea[i]!==-1)A.add(ra[i]);for(let j=1;j<rb.length-1;j++)if(eb[j]!==-1&&A.has(rb[j])&&st<5)st=5;
  return st};
 // Preserve Volume: the new point is pushed along the summed normal of the fan triangles it will have, by the volume the two fans lose
 // (scaled by the amount; at most one edge length). Points of a hard border do not move this way.
 const posOf=e=>{const[a,b]=E[e],t=key.get(e).t,pa=V[a],pb=V[b],ev=sub(pb,pa),m=[ev[0]*t+pa[0],ev[1]*t+pa[1],ev[2]*t+pa[2]];if(!PV||locked[a]||locked[b])return m;
  const vol=[0,0],N=[0,0,0],news=[];[[a,b],[b,a]].forEach(([v,o],w)=>{const[r]=ring(v),n=r.length,k=r.indexOf(o),s0=(k+1)%n,rr=[];for(let i=0;i<n;i++)rr.push(r[(s0+i)%n]);
   const p=V[v],rel=rr.map(x=>sub(V[x],p));for(let i=0;i<n;i++){const c=cross(rel[(i-1+n)%n],rel[i]);vol[w]=ev[0]*c[0]+c[1]*ev[1]+c[2]*ev[2]+vol[w]}
   const d=sub(p,m),nr=rel.slice(0,n-1).map(x=>[x[0]+d[0],x[1]+d[1],x[2]+d[2]]);for(let i=0;i<n-2;i++){const c=cross(nr[i],nr[i+1]);news.push(c);let l=Math.sqrt(c[1]*c[1]+c[0]*c[0]+c[2]*c[2]),u=c;if(l>1e-12){l=1/l;u=[c[0]*l,c[1]*l,c[2]*l]}N[0]+=u[0];N[1]+=u[1];N[2]+=u[2]}});
  let den=0;news.forEach(c=>{den=den+N[0]*c[0]+N[1]*c[1]+N[2]*c[2]});if(Math.abs(den)<=1e-12)return m;
  const vb=vol[1],k=PV*((-vol[0]-vb)*t+vb)/den;let o=[N[0]*k,N[1]*k,N[2]*k];const L=Math.sqrt(o[0]*o[0]+o[1]*o[1]+o[2]*o[2]),el=Math.sqrt(dot(ev,ev));if(el<L&&L>1e-12){const q=el/L;o=[o[0]*q,o[1]*q,o[2]*q]}
  return[m[0]+o[0],m[1]+o[1],m[2]+o[2]]};
 const dropMirror=e=>{const m=mirror.get(e);if(m!=null){mirror.delete(e);mirror.delete(m)}return m};
 const killEdge=e=>{const[a,b]=E[e];ve[a].delete(e);ve[b].delete(e);ek.delete(K(a,b));E[e]=null;key.delete(e);dropMirror(e)};
 let nalive=alive.filter(x=>x).length,ntri=F.reduce((s,l)=>s+l.length-2,0);
 let out0=null;const parent=V.map((_,i)=>i);
 const collapse=(e,pre)=>{const[a,b]=E[e],m=pre||posOf(e);
  // re-run from the operator's cache (a Ratio change straight after another Ratio change): the new place of point 0 loses the Preserve Volume push in
  // the output (measured: red5.pv.*.inturn, cube and bumpy grid; the rest of the run is unchanged)
  if(P.replay23&&PV&&a===0){const t=key.get(e).t,pa=out0||V[a],pb=V[b];out0=[(pb[0]-pa[0])*t+pa[0],(pb[1]-pa[1])*t+pa[1],(pb[2]-pa[2])*t+pa[2]]}
  let tris=0;vf[a].forEach(fi=>{const p=F[fi];if(p&&p.includes(b)){const i=p.indexOf(a),n=p.length;if(p[(i+1)%n]===b||p[(i-1+n)%n]===b)tris++}});
  const QQ=add16(Q[a],Q[b]);Q[a]=QQ;Q[b]=new Float64Array(QQ);
  // when two edges become one, the one after the collapsed edge in each triangle on it stays (measured: red5.edges.Icosahedron, edge lists after each step)
  const surv=new Set();vf[a].forEach(fi=>{const p=F[fi];if(!p||p.length!==3||!p.includes(b))return;for(let i=0;i<3;i++){const u=p[i],w=p[(i+1)%3];if((u===a&&w===b)||(u===b&&w===a)){const r=eid(w,p[(i+2)%3]);if(r>=0)surv.add(r)}}});
  [...vf[b]].forEach(fi=>{const p=F[fi];if(!p)return;if(p.includes(a))p.splice(p.indexOf(b),1);else{p[p.indexOf(b)]=a;vf[a].add(fi)}
   if(p.length<3){p.forEach(x=>vf[x].delete(fi));vf[b].delete(fi);F[fi]=null}});
  vf[b].clear();killEdge(e);
  [...ve[b]].forEach(ei=>{const ed=E[ei];if(!ed)return;const x=ed[0]===b?ed[1]:ed[0],k2=K(a,x);ek.delete(K(b,x));
   if(ek.has(k2)){const o=ek.get(k2),keep=surv.has(ei)?ei:surv.has(o)?o:Math.min(o,ei),drop=keep===ei?o:ei;
    if(drop===ei){ve[b].delete(ei);ve[x].delete(ei);E[ei]=null;key.delete(ei);dropMirror(ei)}
    else{killEdge(o);ed[ed.indexOf(b)]=a;ek.set(k2,ei);ve[a].add(ei);ve[b].delete(ei)}}
   else{ed[ed.indexOf(b)]=a;ek.set(k2,ei);ve[a].add(ei);ve[b].delete(ei)}});
  V[a]=m;alive[b]=false;parent[b]=a;nalive--;ntri-=tris>=2?2:1;
  const[r]=ring(a),U=new Set();if(MET)[a,...r].forEach(x=>vcost(x));[a,...r].forEach(x=>ve[x].forEach(ei=>U.add(ei)));
  [...U].forEach(ei=>{const mm=dropMirror(ei);if(mm!=null&&E[mm])U.add(mm)});U.forEach(ei=>{if(E[ei]){insert(ei,2);if(qActive&&qline.includes(ei)){const k=key.get(ei),w=1-qlw;k.c=k.c*w*w}}})};
 E.forEach((_,e)=>insert(e,2));
 // how much to remove
 const method=P.keep23!=null?1:+P.ratiomethod,ratio=+P.ratio;
 let remain=method===1?nalive-(P.keep23!=null?P.keep23:+P.nbpts):method===2?ntri-(+P.nbtris):Math.floor((nalive+(geo?0:0.5))*ratio/100+1e-12);
 const n0all=nalive;
 const minKeep=3;let guard=0;
 let morphed=false;
 while((remain>0||geo&&!morphed)&&guard++<100000){
  const od=top(3);if(!od.length)break;
  let e0=od[0].e,group=[e0],viamap=false;
  if(pairing){const m=mirror.get(e0);if(m!=null&&key.has(m)&&E[m]&&key.get(m).st<6){group=[e0,m];viamap=true}else{if(m!=null)dropMirror(e0);group=od.map(x=>x.e)}}
  let worse=false;
  for(const e of group){if(viamap){const o=group[0]===e?group[1]:group[0],sh=E[e].filter(x=>E[o].includes(x));key.get(e).t=sh.includes(E[e][0])?0:1}
   const st=check(e),k=key.get(e);if(k.st<st){k.st=st;worse=true}}
  if(worse)continue;
  if(group.length>1&&!viamap){const ks=group.map(e=>key.get(e)),sims=[1,1];
   for(let i=1;i<ks.length;i++){if(ks[i].st===ks[i-1].st){const den=Math.abs(ks[i].c+ks[i-1].c);if(den>1e-99){const r=Math.abs(ks[i].c-ks[i-1].c)/den,t0=ks[i-1].t,t1=ks[i].t;sims[i-1]=Math.max(r,Math.min(Math.abs(t0-t1),Math.abs(1-t0-t1)))}}if(ks.length===2)break}
   group=(sims[1]<=sims[0]||thr<=sims[0])?group.slice(0,1):group.slice(0,2)}
  if(group.length===2&&!viamap){const[a0,b0]=E[group[0]],[a1,b1]=E[group[1]],sh=[a0,b0].filter(x=>x===a1||x===b1);
   if(sh.length){const w=sh[0],t0=a0===w?0:1,t1=a1===w?0:1;if(t0!==key.get(group[0]).t||t1!==key.get(group[1]).t){mirror.set(group[0],group[1]);mirror.set(group[1],group[0]);insert(group[0],t0);insert(group[1],t1);continue}}}
  // Full Quad Loop Collapse: the chosen edge takes the whole loop of edges facing it across quads (both ways) in one step (measured red5.fql: the grid
  // loses a whole row, the cube flattens to two quads).
  if(P.fullquadloopcollapse){const k0=key.get(group[0]);if(k0.st===0)k0.t=1;const t0=k0.t,L=[group[0]],side=new Map([[group[0],E[group[0]][0]]]),seen=new Set(L);
   for(let q=0;q<L.length;q++){const[a,b]=E[L[q]],sa=side.get(L[q]);vf[a].forEach(fi=>{const p=F[fi];if(!p||p.length!==4)return;const i=p.indexOf(a);
    if(p[(i+1)%4]!==b&&p[(i+3)%4]!==b)return;const o=p[(i+1)%4]===b?[p[(i+2)%4],p[(i+3)%4]]:[p[(i+1)%4],p[(i+2)%4]],oe=eid(o[0],o[1]);if(oe<0||seen.has(oe))return;
    const ofA=p[(i+1)%4]===b?p[(i+3)%4]:p[(i+1)%4],ofB=ofA===o[0]?o[1]:o[0];seen.add(oe);L.push(oe);side.set(oe,sa===a?ofA:ofB)})}
   L.forEach(e=>{const k=key.get(e);if(k)k.t=E[e][0]===side.get(e)?t0:1-t0});group=L}
  const need=method===2?2*group.length:group.length;
  if(P.fullquadloopcollapse&&group.length>1&&(remain-need<0||nalive-group.length<minKeep)&&remain>0){group.forEach(e=>{const k=key.get(e);if(k)k.st=6});continue}
  if(remain-need<0||nalive-group.length<minKeep){
   // Geomorph: the step that does not fit is made part of the way, (points x Ratio - points removed) / points in the step
   if(geo){morphed=true;const f=(n0all*ratio/100-(n0all-nalive))/group.length;if(f>0)group.forEach(e=>{if(!E[e])return;const[a,b]=E[e],t=key.get(e).t,pa=V[a],pb=V[b],T=PV?posOf(e):[pa[0]*(1-t)+t*pb[0],pa[1]*(1-t)+t*pb[1],pa[2]*(1-t)+t*pb[2]],g=1-f;
    V[a]=[g*pa[0]+T[0]*f,g*pa[1]+T[1]*f,g*pa[2]+T[2]*f];V[b]=[g*pb[0]+T[0]*f,g*pb[1]+T[1]*f,g*pb[2]+T[2]*f]})}
   break}
  // Quad Line Weight: an edge collapsed next to a quad marks the quad's opposite edge (up to 4 kept); marked edges cost x (1 - weight)^2 when costed
  // again, so lines of quads go one after the other. A step that takes none of the marked edges clears them.
  if(qActive){const hit=group.some(e=>qline.includes(e));qline=qline.filter(x=>!group.includes(x)&&E[x]);if(!hit)qline=[]}
  // the new places of all edges of a step are worked out before any of them is collapsed (measured with Preserve Volume, red5.pv.bumpy)
  const pre=new Map(group.map(e=>[e,posOf(e)]));
  for(const e of group){if(!E[e])continue;const n0=nalive,t0=ntri;
   if(qActive){const[a,b]=E[e];[...vf[a]].sort((x,y)=>x-y).forEach(fi=>{const p=F[fi];if(!p||p.length!==4)return;const i=p.indexOf(a);if(p[(i+1)%4]!==b&&p[(i+3)%4]!==b)return;
    const o=p[(i+1)%4]===b?[p[(i+2)%4],p[(i+3)%4]]:[p[(i+1)%4],p[(i+2)%4]],oe=eid(o[0],o[1]);if(oe>=0&&qline.length<4&&!qline.includes(oe))qline.push(oe)})}
   collapse(e,pre.get(e));remain-=method===2?(t0-ntri):(n0-nalive)}}
 // packing: holes are filled by the last living elements, in turn
 const pack=(n,live)=>{const arr=[];for(let i=0;i<n;i++)arr.push(i);for(let h=0;h<arr.length;h++){if(live(arr[h]))continue;while(arr.length>h+1&&!live(arr[arr.length-1]))arr.pop();if(arr.length<=h+1){arr.length=h;break}arr[h]=arr.pop()}return arr.filter(live)};
 const vo=pack(V.length,i=>alive[i]),map=new Map();vo.forEach((i,j)=>map.set(i,j));const fo=pack(F.length,i=>!!F[i]);
 if(out0&&alive[0])V[0]=out0;
 const root=i=>{while(parent[i]!==i)i=parent[i];return i};
 return{v:vo.map(i=>V[i]),f:fo.map(i=>F[i].map(x=>map.get(x))),ids:vo,at:V.map((_,i)=>V[root(i)])}};
OPS.PolygonReduction=(v,f,T,P)=>{P=Object.assign({},TOPO16.DEFS.PolygonReduction.start,{nbpts:250,nbtris:250},P||{});if(T.type==='poly')return{v,f};if(T.type!=='obj')return null;
 if(!P.uselod)return RED23.run(v,f,P);
 // Use LOD: stages are made by keeping (1 - LOD Ratio) of the previous stage's points (truncated), down to (1 - LOD Min Ratio) of the points;
 // the stage shown is the last one that removed less than Ratio of the points, else stage 0 (the whole mesh). Measured: red23.set.*.uselod /
 // lodminratio, reduce22.*.uselod.* (LOD Ratio 25, 50, 75; Min 60, 90), reduce23.*.uselod.ratio* (Ratio 0..100). The old sweep's Use LOD line came after
 // Cache Type 2, which writes Ratio 100 (engine22), hence its last stage.
 const n=new Set(f.flat()).size||v.length,lo=Math.floor((1-P.lodminratio/100)*n+1e-9),res=[{v,f,rm:0}];let cur=n;
 for(let g=0;g<64;g++){let t=Math.floor((1-P.lodratio/100)*cur+1e-9);if(t<lo)t=lo;if(t===cur||t<3)break;const r=RED23.run(v,f,Object.assign({},P,{uselod:false,keep23:t,geomorph:false}));res.push(Object.assign(r,{rm:(n-r.v.length)/n}));cur=t;if(t===lo)break}
 let pick=res[0];res.forEach(r=>{if(r.rm<P.ratio/100)pick=r});
 // LOD View Stage: the stage given by LOD Stage Number (the last one when it is higher), measured reduce23.*.lodstage.*
 if(P.lodviewstage)pick=res[Math.max(0,Math.min(res.length-1,P.lodstagenumber|0))];
 // Geomorph with LOD: the shown stage keeps its points and polygons, every point moved part of the way to where the next stage puts it:
 // (floor(points x Ratio) - points the shown stage removed) / (points the next stage removes more). Measured reduce23.*.uselod.geomorph.
 const k=res.indexOf(pick),nx=res[k+1];
 if(P.geomorph&&!P.lodviewstage&&nx&&nx.at){const ids=pick.ids||v.map((_,i)=>i),r0=n-pick.v.length,r1=n-nx.v.length,fr=Math.min(1,Math.max(0,(Math.floor(n*P.ratio/100+1e-9)-r0)/(r1-r0)));
  return{v:pick.v.map((q,j)=>{const t=nx.at[ids[j]];return[q[0]+(t[0]-q[0])*fr,q[1]+(t[1]-q[1])*fr,q[2]+(t[2]-q[2])*fr]}),f:pick.f}}
 return{v:pick.v,f:pick.f}};
window.RED23=RED23;
// a Ratio change right after another Ratio change on the live operator is a re-run from the cache (see replay23 above)
if(typeof setTopo16==='function'){const _st23=setTopo16;setTopo16=function(name,id,val){const L=TOPO16.live,isPR=L&&L.name==='PolygonReduction',isR=String(id).toLowerCase()==='ratio';
 if(isPR){if(isR&&L.last23==='ratio')L.P.replay23=true;else delete L.P.replay23}const r=_st23.apply(this,arguments);if(isPR&&TOPO16.live===L){L.last23=isR?'ratio':String(id).toLowerCase();delete L.P.replay23}return r}}
TOPO16.USED.PolygonReduction='ratio uselod lodminratio ratiomethod nbpts nbtris enforcesymmetry symmetrytolerancelevel preserveboundaries boundariesweight sharpnessratio preservevolumeamount useexistingvertexposition geomorph quadlineweight lodratio lodviewstage lodstagenumber';
TOPO16.NOTBUILT.PolygonReduction='';
if(TOPO16.DEFS.PolygonReduction&&TOPO16.DEFS.PolygonReduction.start.nbpts==null)Object.assign(TOPO16.DEFS.PolygonReduction.start,{nbtris:250,nbpts:250});
})();
// Exact point positions of the full sphere and torus (measured to the last bit: red23.prim.*). The order of nearly equal reduction costs follows the last bits
// of these numbers, so they are made as the original makes them: the first meridian from sin/cos of the row angle, every next meridian by turning the
// previous one by 360/Subdivisions U (x' = x cos d + z sin d, z' = -x sin d + z cos d), not from its own angle. The torus section is placed at 180 degrees
// (x = (R + r cos b) cos 180, z = -(R + r cos b) sin 180) and turned the same way. Other angle ranges keep engine17's construction.
(()=>{if(typeof PRIM17==='undefined')return;const S0=PRIM17.Sphere,T0=PRIM17.Torus;
 const turn=(prof,U)=>{const d=2*Math.PI/U,c=Math.cos(d),s=Math.sin(d),out=[];let cur=prof.map(p=>p.slice());for(let i=0;i<U;i++){out.push(cur);cur=cur.map(([x,y,z])=>[x*c+z*s,y,-x*s+z*c])}return out};
 PRIM17.Sphere=p=>{const m=S0(p),U=Math.max(1,p.subdivu|0),V=Math.max(1,p.subdivv|0),R=+p.radius;
  if(+p.startuangle!==0||+p.enduangle!==360||+p.startvangle!==0||+p.endvangle!==180||V<2)return m;
  const prof=[];for(let i=1;i<V;i++)prof.push([-R*Math.sin(i*Math.PI/V),-R*Math.cos(i*Math.PI/V),0]);const cols=turn(prof,U),v=[[0,-R,0],[0,R,0]];cols.forEach(c=>c.forEach(q=>v.push(q)));
  if(v.length!==m.v.length||v.some((q,i)=>Math.abs(q[0]-m.v[i][0])>1e-6||Math.abs(q[1]-m.v[i][1])>1e-6||Math.abs(q[2]-m.v[i][2])>1e-6))return m;return{v,f:m.f}};
 PRIM17.Torus=p=>{const m=T0(p),U=Math.max(1,p.subdivu|0),V=Math.max(1,p.subdivv|0),R=+p.radius,r=+p.sectionradius;
  if(+p.startuangle!==0||+p.enduangle!==360||+p.startvangle!==0||+p.endvangle!==360)return m;
  const prof=[];for(let i=0;i<V;i++){const b=i*2*Math.PI/V,q=R+r*Math.cos(b);prof.push([q*Math.cos(Math.PI),r*Math.sin(b),-q*Math.sin(Math.PI)])}const v=[];turn(prof,U).forEach(c=>c.forEach(q=>v.push(q)));
  if(v.length!==m.v.length||v.some((q,i)=>Math.abs(q[0]-m.v[i][0])>1e-6||Math.abs(q[1]-m.v[i][1])>1e-6||Math.abs(q[2]-m.v[i][2])>1e-6))return m;return{v,f:m.f}};
 // a primitive created by prim() is built by engine11/engine17 before PRIM17 is asked; rebuild the two here so new spheres and tori get the exact points
 const _p23=prim;prim=function(n,k){const before=new Set(objs),r=_p23.apply(this,arguments),o=sel;if(o&&!before.has(o)&&o.gen17&&(o.gen17.type==='Sphere'||o.gen17.type==='Torus')&&o.kind==='polymsh'){const m=PRIM17[o.gen17.type](o.gen17.p);
  if(m.v.length===o.v.length&&m.v.every((q,i)=>Math.abs(q[0]-o.v[i][0])<1e-6&&Math.abs(q[1]-o.v[i][1])<1e-6&&Math.abs(q[2]-o.v[i][2])<1e-6)){o.v=m.v;o.gen17.sig=sig11(o.v)+'/'+o.f.length;dirty(o)}}return r};
})();
// Icosahedron points exactly as the original makes them (red23.prim.Icosahedron, all 36 numbers to the last bit): the golden-rectangle set
// (+-1.618034, 0, +-1), (+-1, +-1.618034, 0), (0, +-1, +-1.618034) times Radius / 1.902076 (so the true radius is 4.0000779 at Radius 4), then turned
// about X by 58.28253623 degrees with y' = y c + z s, z' = -y s + z c, s = sin(58.28253623 deg), c = sqrt(1 - s^2). Frequency 1 only; each point replaces
// engine17's nearest one (they differ by up to 8e-5 at Radius 4), so the point order is engine17's.
(()=>{if(typeof PRIM17==='undefined')return;const I0=PRIM17.Icosahedron;
 PRIM17.Icosahedron=p=>{const m=I0(p);if((p.freq|0)>1)return m;const R=+p.radius,S=R/1.902076,g=1.618034,sn=Math.sin(58.28253623*Math.PI/180),c=Math.sqrt(1-sn*sn);
  const C=[];[[g,0,1],[0,1,g],[1,g,0]].forEach(([a,b,d])=>{for(const sa of[1,-1])for(const sb of[1,-1])for(const sd of[1,-1]){const q=[a*sa,b*sb,d*sd];if(C.some(z=>z[0]===q[0]&&z[1]===q[1]&&z[2]===q[2]))continue;C.push(q)}});
  const P=C.map(([x,y,z])=>{const X=x*S,Y=y*S,Z=z*S;return[X,Y*c+Z*sn,-Y*sn+Z*c]}),used=new Set(),v=m.v.map(q=>{let bi=-1,bd=1e9;P.forEach((r,i)=>{if(used.has(i))return;const d=Math.abs(r[0]-q[0])+Math.abs(r[1]-q[1])+Math.abs(r[2]-q[2]);if(d<bd){bd=d;bi=i}});
   if(bi<0||bd>1e-3*Math.max(1,R))return null;used.add(bi);return P[bi]});return v.some(x=>!x)?m:{v,f:m.f}};
 const _p23i=prim;prim=function(n,k){const before=new Set(objs),r=_p23i.apply(this,arguments),o=sel;if(o&&!before.has(o)&&o.gen17&&o.gen17.type==='Icosahedron'&&o.kind==='polymsh'){const m=PRIM17.Icosahedron(o.gen17.p);
  if(m.v.length===o.v.length&&m.v.every((q,i)=>Math.abs(q[0]-o.v[i][0])<1e-3&&Math.abs(q[1]-o.v[i][1])<1e-3&&Math.abs(q[2]-o.v[i][2])<1e-3)){o.v=m.v;o.gen17.sig=sig11(o.v)+'/'+o.f.length;dirty(o)}}return r};
})();
