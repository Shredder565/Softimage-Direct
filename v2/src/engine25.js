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
 changedL.sort((a,b)=>depth25(a[0])-depth25(b[0])).forEach(([o,G])=>{const prev=o.rot.slice();setG20(o,G);o.rot=nearLocal25(o.rot,prev)})}
// local angles of a constrained object, as Softimage reads them back (round 25c rule, parented and unparented): of the two equal angle triples,
// each angle moved by whole turns to lie within 180 degrees of the previous local value, the one with the smaller sum of absolute differences;
// at Y = +-90 X keeps its previous value (cns4.Direction.read.lpos: -58.29,270,-38.66 after -58.29,162.65,-38.66). Global readings keep the
// smallest-triple rule (engine18/21). Earlier evidence (measured cns3.Direction.obj/both: -92.08,43.27,-146.61 after -55.58,55.96,-100.04;
// cns3.Symmetry.obj: -121.47,32.94,-210.20 after -39.97,30.86,-61.96 and then -189.59,14.92,-320.71; the smallest triples were the other ones)
function nearLocal25(r,prev){const w=(x,p)=>x+360*Math.round((p-x)/360),w0=x=>((x+180)%360+360)%360-180;let a=r.map(w0);
 if(Math.abs(Math.cos(a[1]*Math.PI/180))<1e-6){const X=prev[0],Y=w(a[1],prev[1]);return[X,Y,w(a[1]<0?a[0]+a[2]-X:a[2]-(a[0]-X),prev[2])]}
 const c=[a,[a[0]+180,180-a[1],a[2]+180]].map(t=>t.map((x,k)=>w(x,prev[k]))),d=t=>t.reduce((s,x,k)=>s+Math.abs(x-prev[k]),0);return d(c[1])+1e-9<d(c[0])?c[1]:c[0]}
function withG25(list,fn){const mine=proxy25(list);try{return fn()}finally{unproxy25(mine)}}
// an undo point taken while proxies are active records the real (local, parented) state
{const _snap25=snap;snap=function(){if(!PX25.size)return _snap25.apply(this,arguments);const L=[...PX25.entries()],cur=L.map(([o])=>({pos:o.pos,rot:o.rot,scl:o.scl}));
 L.forEach(([o,P])=>{o.pos=P.saved.pos;o.rot=P.saved.rot;o.scl=P.saved.scl;o.parent=P.saved.parent});
 try{return _snap25.apply(this,arguments)}finally{L.forEach(([o],i)=>{o.pos=cur[i].pos;o.rot=cur[i].rot;o.scl=cur[i].scl;delete o.parent})}}}
const involved25=(o,c)=>{const l=[o];(c?[c]:(o.cns||[])).forEach(k=>{(k.refs||[]).forEach(n=>l.push(byName(n)));if(k.upRef)l.push(byName(k.upRef))});return l.filter(Boolean)};
// solving
{const _solve25=solve13;solve13=function(o,c){const a=arguments,self=this,prev=o.rot.slice(),free=!par20(o);const r=withG25(involved25(o,c),()=>_solve25.apply(self,a));
 if(free){const L=o.locRot25&&sameRot25(o.locRot25,prev)?o.locRot25:prev;o.locRot25=nearLocal25(o.rot,L)}return r}}
// an unparented constrained object keeps its rotation as before (the smallest triple, which is also what the global reading gives); the local
// reading (xf20(o).l, the Local fields) gives the continuity triple kept beside it in locRot25
{const _xf25=xf20;xf20=function(o){const x=_xf25.apply(this,arguments);if(!x)return x;const q=typeof o==='string'?objs.find(z=>z.name.toLowerCase()===o.toLowerCase()):o;
 if(q&&q.locRot25&&!par20(q)&&sameRot25(q.locRot25,q.rot))x.l=[...q.pos,...q.locRot25,...q.scl];return x}}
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
// order of the stretch factors (measured in 19 cases, cns2.Pose.scl* and cns3.Pose.scl*): N'N diagonal -> the object's own axes; else N N' diagonal
// (object scaled uniformly) -> the order a Jacobi eigen solver of N'N gives (the stretch directions nearest the object's own axes; round 25c:
// 6 of the 8 measured uniform cases, the driver-axis order fitted 4; the other two, cns4.Pose.uniform3/4, gave orders no rule here explains); else the order an unsorted Golub-Kahan SVD of N' gives (= the QR order of the eigenvalues of N N');
// two equal factors -> the odd one on Z (engine18). Misses cns3.Pose.scl2 (N N' diagonal only to rounding; Softimage gave the other order).
function poseOrder25(N){const nt=[0,1,2].map(i=>[0,1,2].map(j=>N[j][i])),G=(A,B)=>[0,1,2].map(i=>[0,1,2].map(j=>A[i][0]*B[0][j]+A[i][1]*B[1][j]+A[i][2]*B[2][j])),
  diag=M=>{const m=Math.max(...M.flat().map(Math.abs))||1;return Math.max(Math.abs(M[0][1]),Math.abs(M[0][2]),Math.abs(M[1][2]))<=1e-12*m},NtN=G(nt,N),NNt=G(N,nt);
 let w;if(diag(NtN))w=[0,1,2].map(k=>Math.sqrt(NtN[k][k]));else if(diag(NNt))w=eig18(NtN)[0].map(x=>Math.sqrt(Math.max(0,x)));else w=svdW25(nt).map(Math.abs);
 const eq=(a,b)=>Math.abs(a-b)<1e-6*Math.max(1,a,b);if(!(eq(w[0],w[1])&&eq(w[1],w[2]))){if(eq(w[0],w[2]))w=[w[0],w[2],w[1]];else if(eq(w[1],w[2]))w=[w[1],w[2],w[0]]}
 return w}
{const _comp25=compensate13;compensate13=function(o,c,pre){const r=_comp25.apply(this,arguments),t=c.refs.map(byName).filter(Boolean)[0];
 if(t&&c.t==='Pose'&&c.pp&&!c.parentPose){const L=mul13(tr13(R13(t.rot)),R13(pre.rot)).map((col,j)=>col.map((x,i)=>x*pre.scl[j]/(t.scl[i]||1))),N=[0,1,2].map(i=>[0,1,2].map(j=>L[j][i]));c.ps=poseOrder25(N)}
 return r}}

// ---- Surface constraint on the NURBS surface itself, and Tangent / Up vector for Surface and Path / Curve (measured: cns3.Surface.tangent.*, cns3.Path.tangent.*)
// The surface is evaluated from its control points (tensor product of the row and column B-splines), U running along a row: a bent grid now
// gives the measured positions and tangents (a lifted control column gave y 1/3 and a 45 degree tangent). Rules found:
//  * Tangent on: F = the shortest turn taking the X axis of the object's own (static) rotation onto the U direction (curve direction for Path),
//    applied to that rotation. The object's chosen axis (dirx/y/z) then goes on F's X: result = F * (shortest turn from dir to X)
//    (measured dir Z: (90,85.41,90) from F = (4.59,0,0)). Point Along Path Normal changed nothing in any case.
//  * Surface with the up vector on (upvct_active): X = the U direction, Y = the surface normal (U x V), times the dir turn (measured on a turned
//    grid: exactly the grid's own rotation).
//  * The static rotation is the object's own: rotating the constrained object changes it (measured: Rotate 0,0,40 local -> the turn starts from it).
//    Here the object's rot holds the constrained result, so a rotation found different from the last result written is taken as a new static one.
function surfCP25(t){const cp=t.cp;if(!cp||!cp.nu||!cp.nv||cp.p.length!==cp.nu*cp.nv||t.cpSig!==sig11(t.v))return null;return cp}
function surfEval25(t,u,v){const cp=surfCP25(t);if(!cp)return null;const W=world(t),U={deg:cp.u.deg,closed:cp.u.closed,knots:cp.u.knots},V={deg:cp.v.deg,closed:cp.v.closed,knots:cp.v.knots},
  rows=[];for(let j=0;j<cp.nv;j++)rows.push(cp.p.slice(j*cp.nu,(j+1)*cp.nu));const nu=NC11.spans({...U,p:rows[0]}),nv=NC11.spans({...V,p:rows.map(r=>r[0])}),
  at=(a,b)=>{const col=rows.map(r=>NC11.at({...U,p:r},Math.max(0,Math.min(nu,a*nu))));return W(NC11.at({...V,p:col},Math.max(0,Math.min(nv,b*nv))))},cl=x=>Math.max(0,Math.min(1,+x||0));
 u=cl(u);v=cl(v);const h=1e-5,d=(f,a0,a1)=>{const p=f(a1),q=f(a0);return p.map((x,k)=>(x-q[k]))};
 return{p:at(u,v),du:un13(d(x=>at(x,v),Math.max(0,u-h),Math.min(1,u+h))),dv:un13(d(y=>at(u,y),Math.max(0,v-h),Math.min(1,v+h)))}}
const sameRot25=(a,b)=>{if(!a||!b)return false;const A=R13(a),B=R13(b);return A.every((c,i)=>c.every((x,k)=>Math.abs(x-B[i][k])<1e-9))};
{const _core25=solveCore13;solveCore13=function(o,c){const pre=o.rot.slice(),r=_core25.apply(this,arguments),T=c.t;
 if(c.off||!(T==='Surface (Param)'||T==='Curve (Path)'||T==='Curve (Param)'))return r;const t=byName(c.refs[0]);if(!t)return r;
 const user=!c.out25||!sameRot25(pre,c.out25);if(user||!c.r0s)c.r0s=pre;
 let Tn=null,Nn=null;
 if(T==='Surface (Param)'){const E=surfEval25(t,c.posu,c.posv);if(E){o.pos=E.p.map((x,k)=>x+((c.d||[0,0,0])[k]));Tn=E.du;Nn=E.dv&&E.du?un13(cr13(E.du,E.dv)):null}
  else if(isSurf13(t)){const u=Math.max(0,Math.min(1,+c.posu||0)),v=Math.max(0,Math.min(1,+c.posv||0)),h=1e-4;Tn=un13(sub(surfAt13(t,Math.min(1,u+h),v),surfAt13(t,Math.max(0,u-h),v)))}}
 else if(c.tangent)Tn=un13(R13(o.rot)[0]);     // engine10 put X on the curve direction
 const dir=un13([c.dirx??1,c.diry??0,c.dirz??0])||[1,0,0],D=arc13(dir,[1,0,0]);
 if(c.tangent&&Tn){let F=null;if(T==='Surface (Param)'&&c.upvct_active&&Nn){const Y=un13(Nn.map((x,k)=>x-Tn[k]*dot13(Nn,Tn)));if(Y)F=[Tn,Y,cr13(Tn,Y)]}
  if(!F){const R0=R13(c.r0s),ax=un13(R0[0]);if(ax)F=mul13(arc13(ax,Tn),R0)}if(F)o.rot=eul13(mul13(F,D))}
 else o.rot=c.r0s.slice();
 c.out25=o.rot.slice();return r}}
// moving control points of a NURBS surface: Translate "grid.pnt[(i,j),(i,j)]", x, y, z [, siRelative|siAbsolute, siGlobal|siLocal]  (i along U, j along V)
{const _run25=run;run=function(text){const t=String(text).trim(),m=t.match(/^Translate\s*\(?\s*"([^".]+)\.pnt\[((?:\s*\(\s*\d+\s*,\s*\d+\s*\)\s*,?)+)\]"\s*,(.*)$/i);
 if(m){const o=find13(m[1]);if(!o||!surfCP25(o))return say('Translate: '+m[1]+' is not a surface with control points');const cp=o.cp,ids=[...m[2].matchAll(/\(\s*(\d+)\s*,\s*(\d+)\s*\)/g)].map(q=>+q[2]*cp.nu+ +q[1]).filter(i=>i<cp.p.length),
   rest=m[3].split(','),d=rest.slice(0,3).map(x=>+x||0),abs=/siabsolute/i.test(m[3]),loc=/silocal/i.test(m[3]);snap();const UW=unworld20(o),W=world(o);
  ids.forEach(i=>{const w=W(cp.p[i]),nw=abs?(loc?W(d):d):(loc?W(cp.p[i].map((x,k)=>x+d[k])):w.map((x,k)=>x+d[k]));cp.p[i]=UW(nw)});
  const rows=[];for(let j=0;j<cp.nv;j++)rows.push(cp.p.slice(j*cp.nu,(j+1)*cp.nu).map(q=>q.slice()));G11.surf(o,rows,{deg:cp.u.deg,closed:cp.u.closed,knots:cp.u.knots},{deg:cp.v.deg,closed:cp.v.closed,knots:cp.v.knots});
  changed();return say('Moved '+ids.length+' control point(s) of '+o.name)}
 return _run25.apply(this,arguments)}}

// ---- round 25b (softimage-results4: cns3.* and cnspar.*)
// Direction without an up vector keeps a REFERENCE rotation S (the object's own, static rotation, kept relative to its parent) and an aim axis a
// (in the object's axes: X, or with compensation the direction to the driver at applying). Result = shortest turn from S*a (in world) to the
// driver, applied to S. S is the first result (applying), and is replaced by the present result whenever the object's LOCAL values are read
// (Softimage: reading Kinematics.Local; here: the transform fields in Local / Par mode, or cnsLocalRead25(o)). Measured: with only global readings
// the turn always starts from the applying result (cns2.Direction.startrot*, moving the driver back gives back the applied rotation); with local
// readings after every step each step turns from the previous result (cnspar.Direction.*, cns3.Direction.*: equal to 0.0003 degrees); a turned
// parent turns S with it.
const parRot25=o=>{const P=PX25.get(o),pn=P?P.saved.parent:o.parent,p=pn?objs.find(q=>q.name===pn&&q!==o):null;if(!p)return[[1,0,0],[0,1,0],[0,0,1]];const M=gx20(p).M;return[0,1,2].map(k=>col20(M,k))};
function cnsLocalRead25(o){(o.cns||[]).forEach(c=>{if(c.t==='Direction'&&!c.up&&c.S25)c.S25=R13(o.rot);
  if(c.t==='Symmetry'&&c.sym&&c.symRef25){const t=byName(c.refs[0]);if(t)c.symRef25=R13(mirE25(eul20(gx20(t).M)))}})}
// ---- Symmetry (round 25c, cns4.Symmetry.twoway.*, cns3.Symmetry.*): it works both ways. Moving or turning the constrained object (directly or
// through its parent) moves the driver to the mirrored place, and the object keeps where it was put (measured: sphere moved to 3,1,2 -> cube at
// -3,1,2; sphere turned 0,30,0 -> cube 0,150,0). Compensated, the offset is kept in the mirrored driver's axes (position p, rotation r); the
// rotation follows the driver at once, but the position offset is turned with the mirrored driver rotation as it was at the last reading of the
// object's LOCAL values (or at applying / the last back-solve): measured 'turned' unchanged, then moved at the next stage only after a local
// reading, and never in the cns2 tests that read global values only (same mechanism as Direction's reference).
const mirE25=e=>[-e[0],180-e[1],-e[2]];
{const _core25d=solveCore13;solveCore13=function(o,c){if(c.off||c.t!=='Symmetry')return _core25d.apply(this,arguments);const t=byName(c.refs[0]);if(!t)return _core25d.apply(this,arguments);
 const O=c.symOut25;
 if(O&&!(O.pos.every((x,k)=>Math.abs(x-o.pos[k])<1e-9)&&sameRot25(O.rot,o.rot)&&O.scl.every((x,k)=>Math.abs(x-o.scl[k])<1e-9))){
  if(c.sym&&c.sym.p){const Rm=mul13(R13(o.rot),tr13(c.sym.r)),sp=o.pos.map((x,k)=>x-ap13(Rm,c.sym.p)[k]);t.pos=[-sp[0],sp[1],sp[2]];t.rot=mirE25(eul13(Rm));t.scl=o.scl.map((x,k)=>x/(c.sym.s[k]||1));c.symRef25=Rm}
  else{t.pos=[-o.pos[0],o.pos[1],o.pos[2]];t.rot=mirE25(o.rot);t.scl=o.scl.slice()}}
 const r=_core25d.apply(this,arguments);
 if(c.sym&&c.sym.p){const Rc=R13(mirE25(t.rot));if(!c.symRef25)c.symRef25=Rc;const sp=[-t.pos[0],t.pos[1],t.pos[2]];o.pos=sp.map((x,k)=>x+ap13(c.symRef25,c.sym.p)[k]);o.rot=eul13(mul13(Rc,c.sym.r));o.scl=t.scl.map((x,k)=>x*c.sym.s[k])}
 c.symOut25={pos:o.pos.slice(),rot:o.rot.slice(),scl:o.scl.slice()};return r}}
window.cnsLocalRead25=cnsLocalRead25;
{const _core25b=solveCore13;solveCore13=function(o,c){const r=_core25b.apply(this,arguments);if(c.off||c.t!=='Direction'||c.up)return r;const t=byName(c.refs[0]);if(!t)return r;
 const PM=parRot25(o);if(!c.S25){c.S25=mul13(tr13(PM),R13(o.rot));return r}
 const Sg=mul13(PM,c.S25),a=un13(ap13(Sg,c.dir||[1,0,0])),d=un13(t.pos.map((x,k)=>x-o.pos[k]));if(a&&d)o.rot=eulG18(mul13(arc13(a,d),Sg));return r}}
{const _f25=fields;fields=function(){if(typeof fieldsLocal20==='function'&&fieldsLocal20()&&sel&&!PX25.size)cnsLocalRead25(sel);return _f25.apply(this,arguments)}}
// Curve (Path): the percentage is taken along the true length of the curve (sampled 400 times per span), not along its drawn points
// (measured cns3.Path.tangent.*: 30% of the arc = (1.816, 3.564, 0); the drawn points gave 1.8146, 3.5613).
{const _core25c=solveCore13;solveCore13=function(o,c){if(c.off||c.t!=='Curve (Path)')return _core25c.apply(this,arguments);const t=byName(c.refs[0]);
 if(!t||!t.v||t.v.length<2||t.kind==='polymsh'||typeof G11==='undefined')return _core25c.apply(this,arguments);
 const cp=G11.world(t),n=NC11.spans(cp),k=400,P=[];for(let i=0;i<=n*k;i++)P.push(NC11.at(cp,i/k));const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(...sub(P[i],P[i-1])));
 const fr=Math.max(0,Math.min(1,(c.perc||0)/100)),dd=fr*L[L.length-1];let i=1;while(i<P.length-1&&L[i]<dd)i++;const a=(dd-L[i-1])/((L[i]-L[i-1])||1),pos=P[i-1].map((x,q)=>x+(P[i][q]-x)*a);
 const rr=_core25c.apply(this,arguments);o.pos=pos.map((x,q)=>x+((c.d||[0,0,0])[q]));
 if(c.tangent){const tp=(i-1+a)/k,T=un13(sub(NC11.at(cp,Math.min(n,tp+1e-5)),NC11.at(cp,Math.max(0,tp-1e-5))));if(T){const dir=un13([c.dirx??1,c.diry??0,c.dirz??0])||[1,0,0],R0=R13(c.r0s||o.rot),ax=un13(R0[0]);if(ax)o.rot=eul13(mul13(mul13(arc13(ax,T),R0),arc13(dir,[1,0,0])));c.out25=o.rot.slice()}}
 return rr}}
// evaluation can be held while a script runs several commands (Softimage evaluates constraints when values are read): cnsHold25(true/false)
let hold25=false;window.cnsHold25=v=>{hold25=!!v};
{const _ac25=applyCns;applyCns=function(){if(hold25)return;return _ac25.apply(this,arguments)}}
}
