// engine25
// ---------------------------------------------------------------- round 25: constraints on parented objects, Pose stretch order, Surface tangent
// 1. Constraints work on GLOBAL transforms. engine20 made pos/rot/scl local to the parent; the constraint solvers (engine10/13/18) read and write
//    pos/rot/scl as if global. While a constraint is solved (and while it is applied / compensated), every parented object taking part (the
//    constrained object, its drivers, its up-vector object) is given its global values and no parent; afterwards objects that were not changed get
//    their own local values back exactly, and objects that were changed get local values worked out from their parent (engine20's setG20), so
//    the global result is the same as for an unparented object. Objects without a parent are not touched at all (global = local), so every
//    unparented case behaves exactly as before. NOT measured in Softimage: checked only for consistency (parented result = unparented result).
// 2. Pose, compensated, when the object's own scaling is not uniform: the stretch factors of the offset (singular values of
//    N = (driver R S)^-1 (object R S)) are put on the axes in the order a Golub-Kahan SVD (Householder bidiagonalisation + implicit QR, no
//    sorting) gives them for N. With uniform object scaling, N = (s / driver scaling) Q exactly, and the factors stay on the driver's axes (engine18).
//    Fitted: the SVD order matches the four measured non-uniform cases (scl1..scl4), the driver-axis order the uniform ones (scl0, drivermoved);
//    no single eigen solver tried (Jacobi in all pivot orders, QL, Hessenberg QR, Shoemake's snuggle) fits all five without the uniform split.
// 3. Surface constraint, Tangent on: the object turns by the shortest turn that takes its chosen axis (dirx/y/z, X by default) of the rotation it
//    had when the constraint was made onto the surface's U direction at the constrained point (measured: 10,20,30 on the flat grid -> 4.59,0,0
//    = the shortest turn of the turned X axis onto world X). Point Along Path Normal gave the same reading and is treated the same.
{
// ---- global proxies
const PX25=new Map();
const gstate25=o=>{const G=gx20(o);return{pos:G.pos.slice(),rot:eul20(G.M),scl:G.scl.slice()}};
function proxy25(list){const mine=[],todo=[];
 for(const o of list){if(!o||PX25.has(o)||todo.some(x=>x[0]===o)||!par20(o))continue;todo.push([o,gstate25(o)])}
 for(const[o,g]of todo){PX25.set(o,{saved:{pos:o.pos.slice(),rot:o.rot.slice(),scl:o.scl.slice(),parent:o.parent},set:{pos:g.pos.slice(),rot:g.rot.slice(),scl:g.scl.slice()}});
  o.pos=g.pos;o.rot=g.rot;o.scl=g.scl;delete o.parent;mine.push(o)}
 return mine}
const same25=(a,b)=>a.length===b.length&&a.every((x,k)=>x===b[k]);
const depth25=o=>{let d=0;for(let q=par20(o);q&&d<50;q=par20(q))d++;return d};
function unproxy25(mine){const changedL=[];
 for(const o of mine){const P=PX25.get(o);PX25.delete(o);const ch=!(same25(o.pos,P.set.pos)&&same25(o.rot,P.set.rot)&&same25(o.scl,P.set.scl));
  if(ch)changedL.push([o,{pos:o.pos.slice(),M:R20(o.rot),scl:o.scl.slice()}]);o.parent=P.saved.parent;o.pos=P.saved.pos;o.rot=P.saved.rot;o.scl=P.saved.scl}
 changedL.sort((a,b)=>depth25(a[0])-depth25(b[0])).forEach(([o,G])=>setG20(o,G))}
function withG25(list,fn){const mine=proxy25(list);try{return fn()}finally{unproxy25(mine)}}
// an undo point taken while proxies are active records the real (local, parented) state
{const _snap25=snap;snap=function(){if(!PX25.size)return _snap25.apply(this,arguments);const L=[...PX25.entries()],cur=L.map(([o])=>({pos:o.pos,rot:o.rot,scl:o.scl}));
 L.forEach(([o,P])=>{o.pos=P.saved.pos;o.rot=P.saved.rot;o.scl=P.saved.scl;o.parent=P.saved.parent});
 try{return _snap25.apply(this,arguments)}finally{L.forEach(([o],i)=>{o.pos=cur[i].pos;o.rot=cur[i].rot;o.scl=cur[i].scl;delete o.parent})}}}
const involved25=(o,c)=>{const l=[o];(c?[c]:(o.cns||[])).forEach(k=>{(k.refs||[]).forEach(n=>l.push(byName(n)));if(k.upRef)l.push(byName(k.upRef))});return l.filter(Boolean)};
// solving
{const _solve25=solve13;solve13=function(o,c){const a=arguments,self=this;return withG25(involved25(o,c),()=>_solve25.apply(self,a))}}
// applying from the Constrain menu / picking
{const _add25=addCns;addCns=function(type,target){const o=sel,self=this,a=arguments;if(!o)return _add25.apply(self,a);
 const r=withG25([...involved25(o),target],()=>_add25.apply(self,a));if(PX25.size===0&&typeof fields==='function')fields();return r}}
// ApplyCns command (includes ParentPose, whose offsets engine18 works out from the values it reads)
{const _acc25=applyCnsCmd13;applyCnsCmd13=function(text){const strs=[...String(text).matchAll(/"([^"]*)"/g)].map(m=>m[1]),self=this,a=arguments;if(strs.length<3)return _acc25.apply(self,a);
 const o=find13(strs[1]),drv=strs[2].split(/,(?![^\[]*\])/).map(s=>find13(s.trim().replace(/\..*$/,''))),list=[o,...drv,...(o?involved25(o):[])].filter(Boolean);
 const r=withG25(list,()=>_acc25.apply(self,a));if(PX25.size===0&&typeof fields==='function')fields();return r}}

// ---- Pose: stretch factors in the order an unsorted Golub-Kahan SVD gives them
function svdW25(A){const a=A.map(r=>r.slice()),m=3,n=3,w=[0,0,0],rv1=[0,0,0],sg=(x,y)=>y>=0?Math.abs(x):-Math.abs(x);let g=0,scale=0,anorm=0,l=0,s,f,h;
 for(let i=0;i<n;i++){l=i+1;rv1[i]=scale*g;g=s=scale=0;
  for(let k=i;k<m;k++)scale+=Math.abs(a[k][i]);
  if(scale){for(let k=i;k<m;k++){a[k][i]/=scale;s+=a[k][i]*a[k][i]}f=a[i][i];g=-sg(Math.sqrt(s),f);h=f*g-s;a[i][i]=f-g;
   for(let j=l;j<n;j++){s=0;for(let k=i;k<m;k++)s+=a[k][i]*a[k][j];f=s/h;for(let k=i;k<m;k++)a[k][j]+=f*a[k][i]}for(let k=i;k<m;k++)a[k][i]*=scale}
  w[i]=scale*g;g=s=scale=0;
  if(i!==n-1){for(let k=l;k<n;k++)scale+=Math.abs(a[i][k]);
   if(scale){for(let k=l;k<n;k++){a[i][k]/=scale;s+=a[i][k]*a[i][k]}f=a[i][l];g=-sg(Math.sqrt(s),f);h=f*g-s;a[i][l]=f-g;
    for(let k=l;k<n;k++)rv1[k]=a[i][k]/h;for(let j=l;j<m;j++){s=0;for(let k=l;k<n;k++)s+=a[j][k]*a[i][k];for(let k=l;k<n;k++)a[j][k]+=s*rv1[k]}for(let k=l;k<n;k++)a[i][k]*=scale}}
  anorm=Math.max(anorm,Math.abs(w[i])+Math.abs(rv1[i]))}
 // only the singular values are wanted: diagonalise the bidiagonal (w, rv1) by implicit shifted QR, keeping the order it produces
 for(let k=n-1;k>=0;k--){for(let its=0;its<60;its++){let flag=true,nm=0;l=k;
   for(;l>=0;l--){nm=l-1;if(Math.abs(rv1[l])+anorm===anorm){flag=false;break}if(Math.abs(w[nm])+anorm===anorm)break}
   if(flag){let c=0;s=1;for(let i=l;i<=k;i++){f=s*rv1[i];rv1[i]=c*rv1[i];if(Math.abs(f)+anorm===anorm)break;g=w[i];h=Math.hypot(f,g);w[i]=h;h=1/h;c=g*h;s=-f*h}}
   let z=w[k];if(l===k){if(z<0)w[k]=-z;break}
   let x=w[l],y;nm=k-1;y=w[nm];g=rv1[nm];h=rv1[k];f=((y-z)*(y+z)+(g-h)*(g+h))/(2*h*y);g=Math.hypot(f,1);f=((x-z)*(x+z)+h*((y/(f+sg(g,f)))-h))/x;let c=1;s=1;
   for(let j=l;j<=nm;j++){const i=j+1;g=rv1[i];y=w[i];h=s*g;g=c*g;z=Math.hypot(f,h);rv1[j]=z;c=f/z;s=h/z;f=x*c+g*s;g=g*c-x*s;h=y*s;y*=c;
    z=Math.hypot(f,h);w[j]=z;if(z){z=1/z;c=f*z;s=h*z}f=c*g+s*y;x=c*y-s*g}
   rv1[l]=0;rv1[k]=f;w[k]=x}}
 return w}
{const _comp25=compensate13;compensate13=function(o,c,pre){const r=_comp25.apply(this,arguments),t=c.refs.map(byName).filter(Boolean)[0];
 if(t&&c.t==='Pose'&&c.pp&&!c.parentPose){const sc=pre.scl,uni=Math.abs(sc[0]-sc[1])<=1e-9*Math.abs(sc[0])&&Math.abs(sc[0]-sc[2])<=1e-9*Math.abs(sc[0]);
  if(!uni){const L=mul13(tr13(R13(t.rot)),R13(pre.rot)).map((col,j)=>col.map((x,i)=>x*pre.scl[j]/(t.scl[i]||1))),A=[0,1,2].map(i=>[0,1,2].map(j=>L[j][i]));c.ps=svdW25(A)}}
 return r}}

// ---- Surface constraint with Tangent on
{const _core25=solveCore13;solveCore13=function(o,c){const r=_core25.apply(this,arguments);if(c.t!=='Surface (Param)'||c.off)return r;const t=byName(c.refs[0]);if(!t||!isSurf13(t))return r;
 if(!c.r0s)c.r0s=o.rot.slice();
 if(c.tangent){const u=Math.max(0,Math.min(1,+c.posu||0)),v=Math.max(0,Math.min(1,+c.posv||0)),h=1e-4,u0=Math.max(0,u-h),u1=Math.min(1,u+h),Tu=un13(sub(surfAt13(t,u1,v),surfAt13(t,u0,v))),
   R0=R13(c.r0s),ax=un13(ap13(R0,[c.dirx??1,c.diry??0,c.dirz??0]));if(Tu&&ax)o.rot=eul13(mul13(arc13(ax,Tu),R0))}
 return r}}
}
