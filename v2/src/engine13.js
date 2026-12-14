// engine13
// ---------------------------------------------------------------- round 13: constraints, function curves and chain creation checked against measurements of the original
// Rotations are X then Y then Z in degrees (rotM). A rotation is kept below as its three axis columns [X,Y,Z].
const R13=rot=>{const f=rotM({rot});return[f([1,0,0]),f([0,1,0]),f([0,0,1])]},
 ap13=(M,p)=>[0,1,2].map(k=>M[0][k]*p[0]+M[1][k]*p[1]+M[2][k]*p[2]),
 mul13=(A,B)=>B.map(c=>ap13(A,c)),
 tr13=M=>[0,1,2].map(i=>[M[0][i],M[1][i],M[2][i]]),
 eul13=M=>[Math.atan2(M[1][2],M[2][2]),-Math.asin(Math.max(-1,Math.min(1,M[0][2]))),Math.atan2(M[0][1],M[0][0])].map(x=>x*180/Math.PI),
 un13=v=>{const L=Math.hypot(...v);return L>1e-12?v.map(x=>x/L):null},
 cr13=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],
 dot13=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
// the shortest turn that takes unit vector a to unit vector b, as axis columns
function arc13(a,b){const co=Math.max(-1,Math.min(1,dot13(a,b)));let ax=un13(cr13(a,b));if(!ax){if(co>0)return[[1,0,0],[0,1,0],[0,0,1]];ax=un13(cr13(a,[0,1,0]))||un13(cr13(a,[1,0,0]))}
 const si=Math.sqrt(Math.max(0,1-co*co)),rv=v=>{const kv=cr13(ax,v),kd=dot13(ax,v);return v.map((x,k)=>x*co+kv[k]*si+ax[k]*kd*(1-co))};return[rv([1,0,0]),rv([0,1,0]),rv([0,0,1])]}
// the three stretch factors of a 3 x 3 matrix (columns), largest first: square roots of the eigenvalues of M'M, found by Jacobi turns
function stretch13(M){const A=[0,1,2].map(i=>[0,1,2].map(j=>dot13(M[i],M[j])));
 for(let sweep=0;sweep<40;sweep++){let offd=0;for(const[p,q]of[[0,1],[0,2],[1,2]]){offd+=Math.abs(A[p][q]);if(Math.abs(A[p][q])<1e-14)continue;const th=.5*Math.atan2(2*A[p][q],A[q][q]-A[p][p]),c=Math.cos(th),s=Math.sin(th);
   for(let k=0;k<3;k++){const a=A[k][p],b=A[k][q];A[k][p]=c*a-s*b;A[k][q]=s*a+c*b}for(let k=0;k<3;k++){const a=A[p][k],b=A[q][k];A[p][k]=c*a-s*b;A[q][k]=s*a+c*b}}if(offd<1e-13)break}
 return[A[0][0],A[1][1],A[2][2]].map(x=>Math.sqrt(Math.max(0,x))).sort((a,b)=>b-a)}
const state13=o=>({pos:o.pos.slice(),rot:o.rot.slice(),scl:o.scl.slice()}),put13=(o,s)=>{o.pos=s.pos.slice();o.rot=s.rot.slice();o.scl=s.scl.slice()};
let cnsForce13=null;                                   // set while ApplyCns runs with its own compensation argument
const comp13=()=>cnsForce13===null?cnsOn():cnsForce13;
// constraints that take no notice of compensation (measured: same result with it on or off)
const NOCOMP13=new Set(['N Points','Bounding Volume','Bounding Plane']);
const MULTI13={'2 Points':2,'3 Points':3,'N Points':1e9};
const _applyCns10=applyCns;
// one constraint worked by the earlier layer's rules: every other constraint is switched off for the call
function deleg13(c){const sv=[];objs.forEach(q=>(q.cns||[]).forEach(k=>{if(k!==c){sv.push([k,k.off]);k.off=true}}));try{_applyCns10()}finally{sv.forEach(([k,f])=>{if(f===undefined)delete k.off;else k.off=f})}}
// point of a surface kept as rows of points: U runs along a row, V from the first row to the last, both 0 to 1
function surfAt13(t,u,v){const g=t.grid,P=ev(t),W=world(t),cl=x=>Math.max(0,Math.min(1,+x||0)),fu=cl(u)*(g.cu-1),fv=cl(v)*(g.cv-1),i=Math.min(g.cu-2,Math.floor(fu)),j=Math.min(g.cv-2,Math.floor(fv)),a=fu-i,b=fv-j,
  at=(ii,jj)=>P[jj*g.cu+ii],q=[0,1,2].map(k=>(at(i,j)[k]*(1-a)+at(i+1,j)[k]*a)*(1-b)+(at(i,j+1)[k]*(1-a)+at(i+1,j+1)[k]*a)*b);return W(q)}
const isSurf13=t=>t&&t.grid&&t.grid.cu>1&&t.grid.cv>1&&t.grid.cu*t.grid.cv===t.v.length;
// Every turned position can be written as two sets of X, Y, Z angles: (x, y, z) and (x+180, 180-y, z+180). The original's readings are not always the
// set with Y inside -90..90 (2 Points gave Y -158.2); all the measured cases agree with taking the set nearer to the angles the object had before.
const w180=x=>{x=((x+180)%360+360)%360-180;return x===-180?180:x};
function near13(rot,prev){const alt=[w180(rot[0]+180),w180(180-rot[1]),w180(rot[2]+180)],dist=r=>r.reduce((s,x,k)=>s+w180(x-prev[k])**2,0);return dist(alt)+1e-9<dist(rot)?alt:rot}
const LITERAL13=new Set(['Orientation','Pose','Symmetry']);
function solve13(o,c){const prev=o.rot.slice();solveCore13(o,c);if(o.rot.some((x,k)=>x!==prev[k])&&!(LITERAL13.has(c.t)&&!c.ro&&!c.pp&&!c.sym))o.rot=near13(o.rot,prev)}
function solveCore13(o,c){const ts=c.refs.map(byName).filter(Boolean);if(!ts.length||c.off)return;const t=ts[0],d=c.d||[0,0,0],T=c.t;
 if(T==='Position')o.pos=t.pos.map((x,k)=>x+d[k]);
 else if(T==='Orientation')o.rot=c.ro?eul13(mul13(c.ro,R13(t.rot))):t.rot.slice();
 else if(T==='Scaling')o.scl=t.scl.map((x,k)=>x*(c.so?c.so[k]:1));
 // Pose: the driver's whole transform. Compensated, the offset is held in the driver's own space (position through its rotation and scaling,
 // rotation after the driver's, scaling factor by factor), as the original's stored offsets show.
 else if(T==='Pose'){if(c.pp){o.pos=world(t)(c.pp);o.rot=eul13(mul13(R13(t.rot),c.pr));o.scl=t.scl.map((x,k)=>x*c.ps[k])}else{o.pos=t.pos.slice();o.rot=t.rot.slice();o.scl=t.scl.slice()}}
 else if(T==='Symmetry'){const sp=[-t.pos[0],t.pos[1],t.pos[2]],sr=[-t.rot[0],180-t.rot[1],-t.rot[2]];
  if(c.sym){const M=R13(sr);o.pos=ap13(M,c.sym.p).map((x,k)=>x+sp[k]);o.rot=eul13(mul13(M,c.sym.r));o.scl=t.scl.map((x,k)=>x*c.sym.s[k])}else{o.pos=sp;o.rot=sr;o.scl=t.scl.slice()}}
 else if(T==='N Points')o.pos=[0,1,2].map(k=>ts.reduce((s,q)=>s+q.pos[k],0)/ts.length);
 else if(T==='Surface (Param)'){if(isSurf13(t))o.pos=surfAt13(t,c.posu,c.posv).map((x,k)=>x+d[k])}
 // Object to Cluster: the centre of the driver's chosen points, where they are now (after its deformers and transform)
 else if(T==='Object to Cluster'){const P=ev(t),W=world(t),ids=(c.pts&&c.pts.length?c.pts:P.map((_,i)=>i)).filter(i=>P[i]);if(ids.length){const s=[0,0,0];ids.forEach(i=>W(P[i]).forEach((x,k)=>s[k]+=x/ids.length));o.pos=s.map((x,k)=>x+d[k])}}
 // Trajectory: one point of the curve for every frame after the start frame (measured on the 16-span arc: one span along at frame 1, start frame 0)
 else if(T==='Trajectory'){if(t.v&&t.v.length>1&&t.kind!=='polymsh'){const W=world(t),P=ev(t).map(W),n=P.length,f=Math.max(0,Math.min(n-1,(typeof frame==='number'?frame:1)-(c.startframe||0))),i=Math.min(n-2,Math.floor(f)),a=f-i;o.pos=P[i].map((x,k)=>x+(P[i+1][k]-x)*a+d[k])}}
 // Bounding Plane: a floor. Measured: the object's own bounding box (not its points) is what has to clear the driver's top, so a turned object rests higher.
 else if(T==='Bounding Plane'){if(t.v&&t.v.length){const bb=ps=>{const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];ps.forEach(q=>q.forEach((x,k)=>{lo[k]=Math.min(lo[k],x);hi[k]=Math.max(hi[k],x)}));return[lo,hi]},[dl,dh]=bb(ev(t)),W=world(o),
   [bl,bh]=o.v&&o.v.length?bb(ev(o)):[[0,0,0],[0,0,0]],cs8=[];for(let m=0;m<8;m++)cs8.push([m&1?bh[0]:bl[0],m&2?bh[1]:bl[1],m&4?bh[2]:bl[2]]);
   const[ol,oh]=bb(cs8.map(q=>toLocal(t,sub(W(q),t.pos))));if(ol[0]<=dh[0]&&dl[0]<=oh[0]&&ol[2]<=dh[2]&&dl[2]<=oh[2]&&ol[1]<dh[1]){const dd=(dh[1]-ol[1])*t.scl[1],n=rotM(t)([0,1,0]);o.pos=o.pos.map((x,k)=>x+n[k]*dd)}}}
 else{deleg13(c);
  // 2 Points (measured with a first driver scaled 1,2,1): X does not run straight from the first driver to the second; the line between them is
  // first stretched by the first driver's scaling (here: along the driver's own axes), then Y is taken as near to world Y as it can be.
  if(T==='2 Points'&&ts[1]&&t.scl.some(x=>Math.abs(x-1)>1e-9)){const Rt=R13(t.rot),l=ap13(tr13(Rt),sub(ts[1].pos,t.pos)).map((x,k)=>x*t.scl[k]),X=un13(ap13(Rt,l)),up=c.up==null?true:c.up,uo=c.upRef&&byName(c.upRef);
   if(X){let M=null;if(up){let Y=null;if(uo){const u=sub(uo.pos,o.pos);Y=un13(u.map((x,k)=>x-X[k]*dot13(u,X)))}if(!Y)Y=un13([-X[1]*X[0],1-X[1]*X[1],-X[1]*X[2]]);if(Y)M=[X,Y,cr13(X,Y)]}else M=arc13([1,0,0],X);if(M)o.rot=eul13(M)}}
  if(c.d&&(T==='Curve (Path)'||T==='Curve (Param)'||T==='2 Points'||T==='3 Points'))o.pos=o.pos.map((x,k)=>x+d[k]);
  // Direction with no up vector (measured on an object that was already turned): the shortest turn, starting from the rotation the object had
  // when the constraint was made, that puts its chosen axis on the driver. The axis is X; compensated, the original stores the direction
  // to the driver in the object's own axes instead, so the first turn is nothing and the object stays as it was.
  if(T==='Direction'&&c.dir&&c.r0&&!c.up){const a=un13(ap13(R13(c.r0),c.dir)),b=un13(t.pos.map((x,k)=>x-o.pos[k]));if(a&&b)o.rot=eul13(mul13(arc13(a,b),R13(c.r0)))}}}
applyCns=function(){for(let pass=0;pass<2;pass++)objs.forEach(o=>(o.cns||[]).forEach(c=>solve13(o,c)))};
// offsets that leave the object where it was (constraint compensation). pre is the object before the constraint.
function compensate13(o,c,pre){['d','ro','so','pp','pr','ps','sym'].forEach(k=>delete c[k]);const ts=c.refs.map(byName).filter(Boolean),t=ts[0],T=c.t;if(!t||NOCOMP13.has(T))return;
 if(MULTI13[T]&&ts.length<MULTI13[T])return;
 if(T==='Distance'){c.len=Math.hypot(...pre.pos.map((x,k)=>x-t.pos[k]));return}
 if(T==='Direction'){c.dir=ap13(tr13(R13(pre.rot)),t.pos.map((x,k)=>x-pre.pos[k]));c.r0=pre.rot.slice();return}
 if(T==='Orientation'){c.ro=mul13(R13(pre.rot),tr13(R13(t.rot)));return}
 if(T==='Scaling'){c.so=pre.scl.map((x,k)=>x/(t.scl[k]||1));return}
 if(T==='Pose'){const Rt=R13(t.rot),Rp=R13(pre.rot),L=mul13(tr13(Rt),Rp).map((col,j)=>col.map((x,i)=>x*pre.scl[j]/(t.scl[i]||1)));c.pp=toLocal(t,sub(pre.pos,t.pos));c.pr=mul13(tr13(Rt),Rp);c.ps=stretch13(L);return}
 if(T==='Symmetry'){const sp=[-t.pos[0],t.pos[1],t.pos[2]],M=R13([-t.rot[0],180-t.rot[1],-t.rot[2]]);c.sym={p:ap13(tr13(M),sub(pre.pos,sp)),r:mul13(tr13(M),R13(pre.rot)),s:pre.scl.map((x,k)=>x/(t.scl[k]||1))};return}
 put13(o,pre);solve13(o,c);c.d=pre.pos.map((x,k)=>x-o.pos[k])}
const _addCns10=addCns;
addCns=function(type,target,pts){const o=sel;if(!o||!target||target===o)return;if(type==='Up-Vector'||type==='Remove Constraint')return _addCns10(type,target);
 if((type==='Curve (Path)'||type==='Curve (Param)'||type==='Trajectory')&&(target.kind==='polymsh'||!target.v||target.v.length<2||isSurf13(target)))return say('Click a curve');
 if(type==='Surface (Param)'&&!isSurf13(target))return say('Click a surface (Get > Primitive > Surface)');
 if(type==='Object to Cluster'&&!(target.v&&target.v.length))return say('Click an object that has points');
 let c=(o.cns||[]).find(k=>k.t===type&&k.open);
 if(c)c.refs.push(target.name);
 else{snap();c={t:type,refs:[target.name]};if(type==='Distance')c.len=0;if(type==='Direction'){c.dir=[1,0,0];c.r0=o.rot.slice()}if(type==='Object to Cluster'&&pts&&pts.length)c.pts=pts.slice();if(MULTI13[type]){c.open=true;c.pre=state13(o);c.comp=comp13()}(o.cns=o.cns||[]).push(c)}
 if(MULTI13[type]){if(c.refs.length>=MULTI13[type]){delete c.open;cnsPick=null}}else cnsPick=null;
 const on=MULTI13[type]?c.comp:comp13(),pre=c.pre||state13(o);
 if(on&&!NOCOMP13.has(type)){compensate13(o,c,pre);put13(o,pre)}
 if(!c.open)delete c.pre;
 applyCns();typeof fields==='function'&&fields();changed();say(type+' constraint: '+o.name+' is driven by '+c.refs.join(', ')+(on&&!NOCOMP13.has(type)?' (compensated)':'')+(cnsPick?'. Click the next object, or press Esc to finish':''))};
window.addEventListener('keydown',e=>{if(e.key==='Escape')objs.forEach(o=>(o.cns||[]).forEach(c=>{delete c.pre}))},true);
// Constrain menu: Surface (Param) and Object to Cluster are now built
{const _cm13=cnsMenu;cnsMenu=function(b){const _ma=menuAt;menuAt=function(bt,items,cb){return _ma.call(this,bt,items,t=>{if(t==='Surface (Param)'||t==='Object to Cluster'){if(!need(0))return;cnsPick=t;return say(t+' constraint: click the '+(t[0]==='S'?'surface that':'object whose points')+' will drive '+sel.name+' (Esc cancels)')}return cb(t)})};try{return _cm13.apply(this,arguments)}finally{menuAt=_ma}}}
// the original's surface grid starts at (-4,0,4) and its rows run towards -Z (measured), so U 0, V 0 is that corner
{const _prim13=prim;prim=function(label,kind){const before=new Set(objs),r=_prim13.apply(this,arguments),o=sel;
  if(o&&!before.has(o)&&kind==='surfmsh'&&label==='Grid'&&isSurf13(o)&&!o.stack.length){const g=o.grid,R=rowsOf(o);if(R[0][0][2]<R[g.cv-1][0][2]){setGrid(o,R.reverse(),g.wu,g.wv);o.rest=o.v.map(p=>p.slice());changed()}}return r}}
// ---------------------------------------------------------------- command line: ApplyCns, constraint settings, chains
const CNSNAME13={position:'Position',orientation:'Orientation',direction:'Direction',pose:'Pose',distance:'Distance',scaling:'Scaling',symmetry:'Symmetry',path:'Curve (Path)',curve:'Curve (Param)',surface:'Surface (Param)',
 twopoints:'2 Points',threepoints:'3 Points',npoints:'N Points',objecttocluster:'Object to Cluster',boundingvolume:'Bounding Volume',boundingplane:'Bounding Plane',trajectory:'Trajectory'};
const find13=n=>objs.find(q=>q.name.toLowerCase()===String(n).trim().toLowerCase());
function applyCnsCmd13(text){const strs=[...text.matchAll(/"([^"]*)"/g)].map(m=>m[1]),tail=text.replace(/"[^"]*"/g,''),flag=/\btrue\b/i.test(tail)?true:/\bfalse\b/i.test(tail)?false:null;
 if(strs.length<3)return say('ApplyCns "Type", "object", "driver[,driver]" [, True|False]');const key=strs[0].replace(/[\s_]/g,'').toLowerCase();
 if(key==='parentpose')return say('ApplyCns ParentPose: the original adds no constraint for this name and leaves the object as it is (measured); nothing done');
 const type=CNSNAME13[key];if(!type)return say('ApplyCns: unknown constraint '+strs[0]);const o=find13(strs[1]);if(!o)return say('ApplyCns: no object named '+strs[1]);
 const drv=[];for(const part of strs[2].split(/,(?![^\[]*\])/)){const m=part.trim().match(/^([^.\[]+)(?:\.pnt\[([^\]]*)\])?$/i),q=m&&find13(m[1]);if(!q)return say('ApplyCns: no object named '+part);
   let pts=null;if(m[2]!==undefined){pts=[];m[2].split(',').forEach(s=>{const r=s.trim().match(/^(\d+)(?:-(\d+))?$/);if(r)for(let i=+r[1];i<=+(r[2]||r[1]);i++)pts.push(i)})}drv.push([q,pts])}
 const need2=MULTI13[type]&&MULTI13[type]<1e9?MULTI13[type]:1;if(drv.length<need2)return say(strs[0]+' needs '+need2+' drivers');
 setSel([o]);(o.cns||[]).forEach(c=>delete c.open);cnsForce13=flag;try{(MULTI13[type]?drv:drv.slice(0,1)).forEach(([q,pts])=>addCns(type,q,pts))}finally{cnsForce13=null}
 (o.cns||[]).forEach(c=>{delete c.open;delete c.pre});cnsPick=null;applyCns();changed();return o}
// rest pose of a chain, as the original's Create2DSkeleton / Create3DSkeleton and AppendBone leave it (measured for a chain along X):
// a root at the first point, one bone starting at each joint with its X axis along the bone, and an effector at the tip.
function boneRot13(a,b,nrm){const X=un13(sub(b,a));if(!X)return[0,0,0];let Z=nrm&&un13(nrm.map((x,k)=>x-X[k]*dot13(nrm,X)));if(!Z)Z=un13(cr13(X,[0,1,0]))||[0,0,1];return eul13([X,cr13(Z,X),Z])}
function mkNode13(name,kind,pos,rot,parent,segs,extra){const v=[],f=[];segs.forEach(s=>f.push(s.map(p=>v.push(p)-1)));const o={kind,name:uniq(name),v,f,open:true,pos:pos.slice(),rot:rot.slice(),scl:[1,1,1],stack:[],...extra};if(parent)o.parent=parent;objs.push(o);return o}
const cross13=s=>[[[-s,0,0],[s,0,0]],[[0,-s,0],[0,s,0]],[[0,0,-s],[0,0,s]]];
function createSkeleton13(rootP,effP,nrm,is3d){snap();const root=mkNode13('root','null',rootP,[0,0,0],null,cross13(.5),{chain:{role:'root',dim:is3d?3:2,nrm:nrm||[0,0,1]}}),L=Math.hypot(...sub(effP,rootP)),
  bone=mkNode13('bone','null',rootP,boneRot13(rootP,effP,nrm),root.name,[[[0,0,0],[L,0,0]]],{chain:{role:'bone',root:root.name,length:L}}),
  eff=mkNode13('eff','null',effP,[0,0,0],root.name,cross13(.25),{chain:{role:'eff',root:root.name,last:bone.name}});root.chain.eff=eff.name;root.chain.bones=[bone.name];
 setSel([root]);changed();say('Created chain '+root.name+': '+bone.name+' (length '+(+L.toFixed(4))+') and '+eff.name+' (rest pose only; the effector does not solve the chain yet)');return root}
function appendBone13(effName,p){const eff=find13(effName)||objs.find(q=>q.chain&&q.chain.role==='eff');if(!eff||!eff.chain||eff.chain.role!=='eff')return say('AppendBone: '+effName+' is not a chain effector');
 const root=byName(eff.chain.root),last=byName(eff.chain.last);if(!root||!last)return say('AppendBone: the chain of '+eff.name+' is incomplete');snap();const a=eff.pos.slice(),L=Math.hypot(...sub(p,a)),
  bone=mkNode13('bone','null',a,boneRot13(a,p,root.chain.nrm),last.name,[[[0,0,0],[L,0,0]]],{chain:{role:'bone',root:root.name,length:L}});
 // keep the effector last in the scene list, as the original's tree lists it (root, bones, effector)
 objs.splice(objs.indexOf(eff),1);objs.push(eff);eff.pos=p.slice();eff.chain.last=bone.name;root.chain.bones.push(bone.name);changed();say('Added '+bone.name+' (length '+(+L.toFixed(4))+') to '+root.name);return bone}
const _run13=run;run=function(text){const t=String(text).trim(),w=(t.match(/^\w+/)||[''])[0].toLowerCase(),nums=[...t.replace(/^\w+/,'').replace(/"[^"]*"/g,'').matchAll(/-?\d+\.?\d*(?:e-?\d+)?/gi)].map(m=>+m[0]);
 if(w==='applycns')return applyCnsCmd13(t);
 if(w==='create2dskeleton'||w==='create3dskeleton'){if(nums.length<6)return say(t.match(/^\w+/)[0]+' rootx, rooty, rootz, effx, effy, effz [, normalx, normaly, normalz]');return createSkeleton13(nums.slice(0,3),nums.slice(3,6),nums.length>=9?nums.slice(6,9):[0,0,1],w[6]==='3')}
 if(w==='appendbone'){const s=(t.match(/"([^"]*)"/)||[])[1];if(nums.length<3)return say('AppendBone "effector", x, y, z');return appendBone13(s||'eff',nums.slice(-3))}
 const m=t.match(/^Set(SurfaceU|SurfaceV|TrajectoryStart)\s*\(?\s*"?([-\w.]+)"?/i);
 if(m){const k=m[1].toLowerCase();let n=0;snap();sels.forEach(o=>(o.cns||[]).forEach(c=>{if(c.t==='Surface (Param)'&&k==='surfaceu'){c.posu=+m[2]||0;n++}if(c.t==='Surface (Param)'&&k==='surfacev'){c.posv=+m[2]||0;n++}if(c.t==='Trajectory'&&k==='trajectorystart'){c.startframe=+m[2]||0;n++}}));applyCns();changed();return say(m[1]+' set on '+n+' constraint(s) of the selection')}
 return _run13.apply(this,arguments)};
// ---------------------------------------------------------------- function curves outside the keys (measured: 3 interpolations x 4 extrapolations)
// Gradient carries on along the curve's own end slope: flat for constant keys, the end segment's slope for linear keys, the end key's slope for cubic keys.
// Cycle and relative cycle: the last key's frame already belongs to the next round, so a plain cycle gives the first key's value there.
{const _fcEval13=fcEval;fcEval=function(T,Y,f,kind,ext){const n=T.length;
 if(n>1&&ext==='gradient'&&(f<T[0]||f>T[n-1])){if(kind==='constant')return f<T[0]?Y[0]:Y[n-1];if(kind==='linear')return f<T[0]?Y[0]+(Y[1]-Y[0])/(T[1]-T[0])*(f-T[0]):Y[n-1]+(Y[n-1]-Y[n-2])/(T[n-1]-T[n-2])*(f-T[n-1])}
 if(n>1&&(ext==='cycle'||ext==='relcycle')&&f===T[n-1])return ext==='cycle'?Y[0]:Y[n-1];
 return _fcEval13.apply(this,arguments)}}
