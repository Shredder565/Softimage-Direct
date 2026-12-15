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
// Reproduced: cube, octahedron, grid (every step, and the 50% grid) exactly. NOT reproduced: sphere, torus, icosahedron: their edges of one symmetric class
// have costs equal to the last bit (relative differences ~1e-16); the original's choice among them follows its own rounding and cannot be predicted
// (the class of every measured step matches this rule, see compare23.py --guided).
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
 const pairing=!!P.enforcesymmetry,thr=Math.pow(10,-(11-(+P.symmetrytolerancelevel)));
 const isBorder=(a,b)=>{let c=0;vf[a].forEach(fi=>{const p=F[fi];if(!p)return;const n=p.length;for(let i=0;i<n;i++){const x=p[i],y=p[(i+1)%n];if((x===a&&y===b)||(x===b&&y===a))c++}});return c===1};
 // hard border: its points are locked
 const locked=new Array(NV).fill(false);if(bHard)E.forEach(([a,b])=>{if(isBorder(a,b)){locked[a]=true;locked[b]=true}});
 const ring=v=>{const fs=[...vf[v]].filter(fi=>F[fi]).sort((x,y)=>x-y),info=new Map();
  fs.forEach(fi=>{const p=F[fi],i=p.indexOf(v),n=p.length,mid=[];for(let k=2;k<n-1;k++)mid.push(p[(i+k)%n]);info.set(fi,[p[(i+1)%n],p[(i-1+n)%n],mid])});
  const prevs=new Set(fs.map(fi=>info.get(fi)[1]));let start=fs.find(fi=>!prevs.has(info.get(fi)[0]));if(start==null)start=fs[0];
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
  for(let i=0;i<n;i++){const nn=cross(rel[(i-1+n)%n],rel[i]),L=Math.sqrt(dot(nn,nn));planeAdd(Q,1,p,nn);if(L>1e-99){S[0]+=nn[0]/L;S[1]+=nn[1]/L;S[2]+=nn[2]/L}
   if(ids[i]!==-1&&(bSoft||bHard)&&isBorder(v,r[i]))anyb=true}
  if(anyb)for(let i=0;i<n;i++){if(ids[i]===-1||!isBorder(v,r[i]))continue;const e=rel[i];let c=cross(S,e);const l=Math.sqrt(dot(c,c));if(l>1e-12)c=[c[0]/l,c[1]/l,c[2]/l];
   const le=Math.sqrt(dot(e,e));planeAdd(Q,BW,p,[c[0]*le,c[1]*le,c[2]*le])}
  return Q};
 const qe=(Q,x)=>{const X=x[0],Y=x[1],Z=x[2];return (Q[4]*Y+Q[0]*X+Q[8]*Z+Q[12])*X+(Q[1]*X+Q[5]*Y+Q[9]*Z+Q[13])*Y+(Q[2]*X+Q[6]*Y+Q[10]*Z+Q[14])*Z+Q[3]*X+Q[7]*Y+Q[11]*Z+Q[15]};
 const area=v=>{const p=V[v],[r]=ring(v),rel=r.map(x=>sub(V[x],p)),n=r.length;let s=0;for(let i=0;i<n;i++){const c=cross(rel[(i-1+n)%n],rel[i]);s+=Math.sqrt(dot(c,c))}return s};
 const Q=V.map((_,i)=>alive[i]?vquad(i):new Float64Array(16));
 const key=new Map(),mirror=new Map(),add16=(A,B)=>{const R=new Float64Array(16);for(let i=0;i<16;i++)R[i]=A[i]+B[i];return R};
 const evalcost=e=>{const[a,b]=E[e];if(locked[a]&&locked[b])return[6,0,0.5];const QQ=add16(Q[a],Q[b]),pa=V[a],pb=V[b];
  if(locked[a]||locked[b]){const t=locked[a]?0:1;return[1,qe(QQ,t?pb:pa),t]}
  const m=[(pb[0]+pa[0])*0.5,(pb[1]+pa[1])*0.5,(pb[2]+pa[2])*0.5],c=[qe(QQ,pa),qe(QQ,pb),qe(QQ,m)];
  const k=c[1]<c[0]&&c[1]<c[2]?1:c[2]<c[0]&&c[2]<c[1]?2:0;if(c[0]+c[1]+c[2]<1e-30)return[0,area(a)+area(b),0.5];return[1,c[k],[0,1,0.5][k]]};
 const insert=(e,typ)=>{let r;if(typ==null||typ===2)r=evalcost(e);else{const[a,b]=E[e];r=[1,qe(add16(Q[a],Q[b]),typ?V[b]:V[a]),typ]}key.set(e,{st:r[0],c:r[1],t:r[2]})};
 const lt=(x,y)=>x.st!==y.st?x.st<y.st:x.c!==y.c?x.c<y.c:x.e<y.e;
 const top=n=>{const out=[];key.forEach((k,e)=>{if(k.st>=6)return;const it={st:k.st,c:k.c,e};let i=out.length;while(i>0&&lt(it,out[i-1]))i--;if(i<n){out.splice(i,0,it);if(out.length>n)out.pop()}});return out};
 const check=e=>{const[a,b]=E[e],t=key.get(e).t,pa=V[a],pb=V[b],m=[(pb[0]-pa[0])*t+pa[0],(pb[1]-pa[1])*t+pa[1],(pb[2]-pa[2])*t+pa[2]];let st=0;const R={};
  for(const[v,o]of[[a,b],[b,a]]){const[r,ids]=ring(v),n=r.length,k=r.indexOf(o),s0=(k+1)%n,rr=[],ee=[];for(let i=0;i<n;i++){rr.push(r[(s0+i)%n]);ee.push(ids[(s0+i)%n])}R[v]=[rr,ee];
   const p=V[v],rel=rr.map(x=>sub(V[x],p)),old=rel.map((x,i)=>cross(rel[(i-1+n)%n],x)),d=sub(p,m),nr=rel.slice(0,n-1).map(x=>[x[0]+d[0],x[1]+d[1],x[2]+d[2]]);
   for(let i=0;i<n-2;i++){const o1=old[i+1],n1=cross(nr[i],nr[i+1]);let dd=dot(n1,o1);const l=Math.sqrt(dot(o1,o1))*Math.sqrt(dot(n1,n1));if(l>1e-99)dd/=l;
    if(dd>=0){if(dd<0.5&&st<2)st=2}else if(st<4)st=4}}
  const[ra,ea]=R[a],[rb,eb]=R[b],A=new Set();for(let i=1;i<ra.length;i++)if(ea[i]!==-1)A.add(ra[i]);for(let j=1;j<rb.length-1;j++)if(eb[j]!==-1&&A.has(rb[j])&&st<5)st=5;
  return st};
 const dropMirror=e=>{const m=mirror.get(e);if(m!=null){mirror.delete(e);mirror.delete(m)}return m};
 const killEdge=e=>{const[a,b]=E[e];ve[a].delete(e);ve[b].delete(e);ek.delete(K(a,b));E[e]=null;key.delete(e);dropMirror(e)};
 let nalive=alive.filter(x=>x).length,ntri=F.reduce((s,l)=>s+l.length-2,0);
 const collapse=e=>{const[a,b]=E[e],t=key.get(e).t,pa=V[a],pb=V[b],m=[(pb[0]-pa[0])*t+pa[0],(pb[1]-pa[1])*t+pa[1],(pb[2]-pa[2])*t+pa[2]];
  let tris=0;vf[a].forEach(fi=>{const p=F[fi];if(p&&p.includes(b)){const i=p.indexOf(a),n=p.length;if(p[(i+1)%n]===b||p[(i-1+n)%n]===b)tris++}});
  const QQ=add16(Q[a],Q[b]);Q[a]=QQ;Q[b]=new Float64Array(QQ);
  [...vf[b]].forEach(fi=>{const p=F[fi];if(!p)return;if(p.includes(a))p.splice(p.indexOf(b),1);else{p[p.indexOf(b)]=a;vf[a].add(fi)}
   if(p.length<3){p.forEach(x=>vf[x].delete(fi));vf[b].delete(fi);F[fi]=null}});
  vf[b].clear();killEdge(e);
  [...ve[b]].forEach(ei=>{const ed=E[ei];if(!ed)return;const x=ed[0]===b?ed[1]:ed[0],k2=K(a,x);ek.delete(K(b,x));
   if(ek.has(k2)){const o=ek.get(k2),keep=Math.min(o,ei),drop=Math.max(o,ei);
    if(drop===ei){ve[b].delete(ei);ve[x].delete(ei);E[ei]=null;key.delete(ei);dropMirror(ei)}
    else{killEdge(o);ed[ed.indexOf(b)]=a;ek.set(k2,ei);ve[a].add(ei);ve[b].delete(ei)}}
   else{ed[ed.indexOf(b)]=a;ek.set(k2,ei);ve[a].add(ei);ve[b].delete(ei)}});
  V[a]=m;alive[b]=false;nalive--;ntri-=tris>=2?2:1;
  const[r]=ring(a),U=new Set();[a,...r].forEach(x=>ve[x].forEach(ei=>U.add(ei)));
  [...U].forEach(ei=>{const mm=dropMirror(ei);if(mm!=null&&E[mm])U.add(mm)});U.forEach(ei=>{if(E[ei])insert(ei,2)})};
 E.forEach((_,e)=>insert(e,2));
 // how much to remove
 const method=+P.ratiomethod,ratio=P.uselod?+P.lodminratio:+P.ratio;
 let remain=method===1?nalive-(+P.nbpts):method===2?ntri-(+P.nbtris):Math.floor((nalive+0.5)*ratio/100+1e-12);
 const minKeep=4;let guard=0;
 while(remain>0&&guard++<100000){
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
  const need=method===2?2*group.length:group.length;if(remain-need<0||nalive-group.length<minKeep)break;
  for(const e of group){if(!E[e])continue;const n0=nalive,t0=ntri;collapse(e);remain-=method===2?(t0-ntri):(n0-nalive)}}
 // packing: holes are filled by the last living elements, in turn
 const pack=(n,live)=>{const arr=[];for(let i=0;i<n;i++)arr.push(i);for(let h=0;h<arr.length;h++){if(live(arr[h]))continue;while(arr.length>h+1&&!live(arr[arr.length-1]))arr.pop();if(arr.length<=h+1){arr.length=h;break}arr[h]=arr.pop()}return arr.filter(live)};
 const vo=pack(V.length,i=>alive[i]),map=new Map();vo.forEach((i,j)=>map.set(i,j));const fo=pack(F.length,i=>!!F[i]);
 return{v:vo.map(i=>V[i]),f:fo.map(i=>F[i].map(x=>map.get(x)))}};
OPS.PolygonReduction=(v,f,T,P)=>{P=Object.assign({},TOPO16.DEFS.PolygonReduction.start,{nbpts:250,nbtris:250},P||{});if(T.type==='poly')return{v,f};if(T.type!=='obj')return null;
 return RED23.run(v,f,P)};
window.RED23=RED23;
TOPO16.USED.PolygonReduction='ratio uselod lodminratio ratiomethod nbpts nbtris enforcesymmetry symmetrytolerancelevel preserveboundaries boundariesweight sharpnessratio';
TOPO16.NOTBUILT.PolygonReduction='';
if(TOPO16.DEFS.PolygonReduction&&TOPO16.DEFS.PolygonReduction.start.nbpts==null)Object.assign(TOPO16.DEFS.PolygonReduction.start,{nbtris:250,nbpts:250});
})();
