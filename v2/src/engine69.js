// engine69
// ---------------------------------------------------------------- round 69: Animate and Render commands rebuilt from measurements
// Source: golden/results27.txt (argument lists), results28.txt and results29.txt (behaviour), tests in cmp69/. Compared by cmp69/compare69.py.
// Hand-written from the measured numbers. Anything the measurements do not settle is listed in UNV69.
const UNV69={},unv69=(k,w)=>{UNV69[k]=w};
const A69=(()=>{
const near=(a,b)=>Math.abs(a-b)<1e-9;
// ---- affine matrices taken from world(): origin and the three axis images
const mat=o=>{const W=world(o),O=W([0,0,0]);return{O,X:[[1,0,0],[0,1,0],[0,0,1]].map(e=>sub(W(e),O))}};
const mapM=(M,p)=>[0,1,2].map(k=>M.O[k]+p[0]*M.X[0][k]+p[1]*M.X[1][k]+p[2]*M.X[2][k]);
const invM=M=>{const[a,b,c]=M.X,cr=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],R=[cr(b,c),cr(c,a),cr(a,b)],d=a[0]*R[0][0]+a[1]*R[0][1]+a[2]*R[0][2];
 return p=>{const q=sub(p,M.O);return Math.abs(d)<1e-12?[0,0,0]:R.map(r=>(r[0]*q[0]+r[1]*q[1]+r[2]*q[2])/d)}};

// ================================================================ envelopes
// Measured (a69.env.*, a70.env.*): every point goes to its two nearest deformers with weights proportional to 1/distance^4; the distance to a bone is
// the distance to its whole segment, to a null the distance to its centre; a chain's root and effector are listed as deformers but get no weight.
// The points then follow by blending the deformers' complete transforms (rotation and scaling included).
const isBone=r=>r&&r.chain&&r.chain.role==='bone';
const seg=(p,a,b)=>{const d=sub(b,a),l=d[0]*d[0]+d[1]*d[1]+d[2]*d[2],t=l<1e-18?0:Math.max(0,Math.min(1,((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1]+(p[2]-a[2])*d[2])/l));return Math.hypot(...a.map((x,k)=>x+d[k]*t-p[k]))};
const distTo=r=>{const W=world(r),a=W([0,0,0]);if(isBone(r)){const b=W([r.chain.length,0,0]);return p=>seg(p,a,b)}return p=>Math.hypot(...sub(p,a))};
const bare=(o,f)=>{const e=o.env;o.env=null;const c=CA.get(o);if(c)c.v=null;try{return f()}finally{o.env=e;const c2=CA.get(o);if(c2)c2.v=null}};
function weights(o,refs,pts){const R=refs.map(byName),free=R.some(r=>r&&(!r.chain||isBone(r))),D=R.map((r,j)=>r&&(!free||!r.chain||isBone(r))?[j,distTo(r)]:null).filter(Boolean),W=world(o);
 return pts.map(p=>{const q=W(p),L=D.map(([j,f])=>[j,f(q)]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]).slice(0,2);if(!L.length)return[];if(L[0][1]<1e-9||L.length<2)return[[L[0][0],1]];
  const a=L[0][1]**-4,b=L[1][1]**-4;return[[L[0][0],a/(a+b)],[L[1][0],b/(a+b)]]})}
const pose=refs=>refs.map(n=>{const r=byName(n);return r?mat(r):null});
const poseBack=refs=>refs.map(n=>{const d=byName(n);return d?{n,v:cp(d.v),pos:d.pos.slice(),rot:d.rot.slice(),scl:d.scl.slice()}:null}).filter(Boolean);
const expand=ds=>{const out=[];ds.forEach(d=>{const add1=x=>{if(x&&!out.includes(x))out.push(x)};if(d.chain&&d.chain.role==='root'){add1(d);(d.chain.bones||[]).forEach(n=>add1(byName(n)));add1(byName(d.chain.eff))}else add1(d)});return out};
function applyFlexEnv(o,ds,reassign){ds=expand(ds).filter(d=>d!==o);if(!ds.length)return null;const names=ds.map(d=>d.name),old=o.env&&o.env.m69?o.env:null,pts=bare(o,()=>ev(o));
 if(old){const add1=names.filter(n=>!old.refs.includes(n)),e={...old,refs:old.refs.concat(add1),m69:old.m69.concat(pose(add1)),back:old.back.concat(poseBack(add1)),rest:old.rest.concat(envJoints(add1))};
  o.env=null;const w=reassign?weights(o,e.refs,pts):old.w;o.env={...e,w};if(reassign){o.env.m69=pose(o.env.refs);o.env.back=poseBack(o.env.refs)}}
 else{o.env=null;o.env={refs:names,rest:envJoints(names),m69:pose(names),o69:mat(o),back:poseBack(names),w:weights(o,names,pts)}}
 dirty(o);return o.env}
const remDef=(o,rm)=>{const e=o.env,keep=e.refs.map((n,j)=>rm.includes(n)?-1:j).filter(j=>j>=0),ix=new Map(keep.map((j,i)=>[j,i])),pick=L=>keep.map(j=>L[j]);
 e.refs=pick(e.refs);e.m69=pick(e.m69);e.rest=pick(e.rest);e.back=e.back.filter(b=>!rm.includes(b.n));
 // measured on two deformers: what is left is scaled back to 100
 e.w=e.w.map(w=>{const q=w.filter(([j])=>ix.has(j)).map(([j,x])=>[ix.get(j),x]),s=q.reduce((a,[,x])=>a+x,0);return s>1e-12?q.map(([j,x])=>[j,x/s]):[]});if(!e.refs.length)o.env=null;else if(e.w.some(w=>!w.length)){const W=reassign69(o);e.w=e.w.map((w,i)=>w.length?w:W[i])}dirty(o)}; // a point that hung only on a removed deformer goes to the ones that stay (measured)
unv69('envelope order','the envelope is applied after all of the object\'s other operators, as Softimage lists it above Modeling and Shape Modeling; a deformer added in the Secondary Shape or Animation region above the envelope is not separated here');
unv69('Remove Deformers with several left','measured with one deformer left; with more, the remaining weights are scaled back to 100');
unv69('Set Reference Poses, Smooth Envelope Weights, Mirror Weights, Reassign Locally','not measured: the first and third behave as before, smoothing averages each point with its edge neighbours, Reassign Locally repeats the measured assignment on the chosen points');

// ================================================================ keys per channel
const nK=o=>Object.keys(o.keys||{}).map(Number).sort((a,b)=>a-b);
const chF=(o,c)=>o.kch?(o.kch[c]||[]).filter(f=>o.keys&&o.keys[f]).slice().sort((a,b)=>a-b):nK(o);
const chK=(o,c)=>chF(o,c).map(f=>[f,o.keys[f][c.slice(0,3)]['xyz'.indexOf(c[3])]]);
const chAt=(o,c,f)=>{const K=chK(o,c);return K.length?fcEval(K.map(k=>k[0]),K.map(k=>k[1]),f,o.interp,o.extrap):chGet(o,c)};
function setCh(o,M){const all={};CH.forEach(c=>all[c]=c in M?M[c].slice().sort((a,b)=>a[0]-b[0]):chK(o,c));const fs=[...new Set(CH.flatMap(c=>all[c].map(k=>k[0])))].sort((a,b)=>a-b);
 if(!fs.length){delete o.keys;delete o.kch;return}
 const val=(c,f)=>{const K=all[c];return K.length?fcEval(K.map(k=>k[0]),K.map(k=>k[1]),f,o.interp,o.extrap):chGet(o,c)},keys={},kch={};
 fs.forEach(f=>{keys[f]={pos:[0,0,0],rot:[0,0,0],scl:[1,1,1]};CH.forEach(c=>{const k=all[c].find(k=>k[0]===f);keys[f][c.slice(0,3)]['xyz'.indexOf(c[3])]=k?k[1]:val(c,f)})});
 CH.forEach(c=>{if(all[c].length)kch[c]=all[c].map(k=>k[0])});o.keys=keys;o.kch=kch}

// ================================================================ expressions
// Measured function list (a70.fn.*): anything not in it is refused by the original and leaves the parameter as it was. Angles are in degrees; a division by
// zero gives 0; Fc, T (seconds) and PI are the only names; at_frame(frame, parameter) and at_time(seconds, parameter) read another moment.
const FN={sin:[1,a=>Math.sin(a*Math.PI/180)],cos:[1,a=>Math.cos(a*Math.PI/180)],tan:[1,a=>Math.tan(a*Math.PI/180)],asin:[1,a=>Math.asin(a)*180/Math.PI],acos:[1,a=>Math.acos(a)*180/Math.PI],atan:[1,a=>Math.atan(a)*180/Math.PI],
 abs:[1,Math.abs],sqrt:[1,Math.sqrt],exp:[1,Math.exp],log:[1,Math.log],pow:[2,Math.pow],max:[2,Math.max],min:[2,Math.min],ceil:[1,Math.ceil],floor:[1,Math.floor],round:[1,a=>a<0?-Math.round(-a):Math.round(a)],fmod:[2,(a,b)=>b?a%b:0]};
const UP={min:'MIN',max:'MAX'},PREC=[['||'],['&&'],['==','!='],['<','>','<=','>='],['+','-'],['*','/','%']];
function parse(src){const T=[];let s=String(src),m;while((s=s.replace(/^\s+/,'')).length){if(m=s.match(/^(\d+\.?\d*(e[-+]?\d+)?|\.\d+)/i))T.push({n:+m[0],s:m[0]});else if(m=s.match(/^[A-Za-z_]\w*(\.\w+)*\.?/))T.push({id:m[0]});else if(m=s.match(/^(\|\||&&|==|!=|<=|>=|[-+*/%<>(),])/))T.push({o:m[0]});else return{err:'unexpected "'+s[0]+'"'};s=s.slice(m[0].length)}
 let i=0;const is=o=>T[i]&&T[i].o===o,eat=o=>{if(!is(o))throw Error('"'+o+'" expected');i++};
 const bin=l=>{if(l===PREC.length)return un();let a=bin(l+1);while(T[i]&&PREC[l].includes(T[i].o)){const o=T[i++].o,b=bin(l+1);a={k:'bin',o,a,b,s:a.s+' '+o+' '+b.s}}return a};
 const un=()=>{if(is('-')){i++;const a=un();return{k:'neg',a,s:'-'+a.s}}if(is('+')){i++;return un()}return prim1()};
 const par=id=>{const q=id.match(/^(\w+)\.kine\.(local|global)\.(pos|rot|scl)([xyz])$/i);if(!q||!byName(q[1]))throw Error('no parameter "'+id+'"');return{k:'ref',n:q[1],sp:q[2].toLowerCase(),ch:(q[3]+q[4]).toLowerCase(),s:id}};
 const args=n=>{const L=[];eat('(');if(!is(')'))for(;;){L.push(bin(0));if(is(',')){i++;continue}break}eat(')');if(L.length!==n)throw Error('wrong number of arguments');return L};
 const objArg=()=>{const t=T[i++];if(!t||!t.id||!t.id.endsWith('.')||!byName(t.id.slice(0,-1)))throw Error('an object followed by a point is expected');return t.id};
 const prim1=()=>{const t=T[i++];if(!t)throw Error('the expression stops too early');if('n'in t)return{k:'num',v:t.n,s:t.s};if(t.o==='('){const a=bin(0);eat(')');return{...a,s:'( '+a.s+' )'}}if(!t.id)throw Error('unexpected "'+t.o+'"');
  const l=t.id.toLowerCase();if(is('(')){if(l==='cond'){const a=args(3);return{k:'cond',a,s:'cond( '+a.map(x=>x.s).join(', ')+' )'}}
   if(l==='ctr_dist'){eat('(');const a=objArg();eat(',');const b=objArg();eat(')');return{k:'dist',a:a.slice(0,-1),b:b.slice(0,-1),s:'ctr_dist( '+a+', '+b+' )'}}
   if(l==='at_frame'||l==='at_time'){const a=args(2);return{k:l,a,s:l+'( '+a.map(x=>x.s).join(', ')+' )'}}
   if(!Object.hasOwn(FN,l))throw Error('unknown function "'+t.id+'"');const a=args(FN[l][0]);return{k:'fn',f:FN[l][1],a,s:(UP[l]||l)+'( '+a.map(x=>x.s).join(', ')+' )'}}
  if(l==='fc'||l==='t'||l==='pi')return{k:l,s:{fc:'Fc',t:'T',pi:'PI'}[l]};return par(t.id)};
 try{const a=bin(0);if(i<T.length)return{err:'unexpected "'+(T[i].o||T[i].id||T[i].s)+'"'};return a}catch(e){return{err:e.message}}}
let depth=0;
function refVal(q,f){const o=byName(q.n);if(!o)return 0;if(q.sp==='local'){if(o.expr&&o.expr[q.ch]&&depth<8){depth++;try{const x=parse(o.expr[q.ch]);if(!x.err)return val(x,f)}finally{depth--}}return f===frame&&!chF(o,q.ch).length?chGet(o,q.ch):chAt(o,q.ch,f)}
 const G=gx20(o),k='xyz'.indexOf(q.ch[3]);return q.ch.startsWith('pos')?G.pos[k]:q.ch.startsWith('scl')?G.scl[k]:eul20(G.M,o.rot)[k]}
function val(x,f){const z=v=>isFinite(v)?v:0;switch(x.k){case'num':return x.v;case'fc':return f;case't':return f/30;case'pi':return Math.PI;case'neg':return-val(x.a,f);case'ref':return refVal(x,f);
  case'fn':return z(x.f(...x.a.map(a=>val(a,f))));case'cond':return val(x.a[0],f)?val(x.a[1],f):val(x.a[2],f);case'at_frame':return x.a[1].k==='ref'?val(x.a[1],val(x.a[0],f)):0;case'at_time':return x.a[1].k==='ref'?val(x.a[1],val(x.a[0],f)*30):0; // measured: 0 when the second argument is not a parameter
  case'dist':{const a=byName(x.a),b=byName(x.b);return a&&b?Math.hypot(...sub(world(a)([0,0,0]),world(b)([0,0,0]))):0}
  case'bin':{const a=val(x.a,f),b=val(x.b,f);switch(x.o){case'+':return a+b;case'-':return a-b;case'*':return a*b;case'/':return b?a/b:0;case'%':return b?a%b:0;case'==':return+(a===b);case'!=':return+(a!==b);case'<':return+(a<b);case'>':return+(a>b);case'<=':return+(a<=b);case'>=':return+(a>=b);case'&&':return+!!(a&&b);case'||':return+!!(a||b)}}}return 0}
const refsOf=(x,L=[])=>{if(!x||typeof x!=='object')return L;if(x.k==='ref')L.push(x);if(x.k==='dist')L.push({n:x.a},{n:x.b});[x.a,x.b].flat().forEach(q=>q&&typeof q==='object'&&refsOf(q,L));return L};
unv69('at_frame / at_time of a global parameter','measured with local parameters only; the global value of the current frame is used');
// a definition is stored tidied up, the way the original shows it; reading the same object back counts as a dependency cycle there
function setExpr(o,c,src,quiet){const x=parse(src);if(x.err)return x;o.expr=o.expr||{};o.expr[c]=x.s;applyAnim();changed();if(!quiet&&refsOf(x).some(r=>r.n===o.name)&&typeof msgBox==='function')msgBox('Cycle Created','This expression reads the object it drives, which makes a dependency cycle. The scene may not update properly; undo the expression if that is not what you want.');return x}

// ================================================================ paths
// Measured: a path constraint (Curve (Path)) whose percentage has function curve keys; percentage goes by length along the curve.
// Curves made from positions are cubic, pass through every sample, and start and end with the slope of the parabola through the three nearest samples.
function fit(Q){const N=Q.length-1;if(N<2)return NC11.fit(Q,Q.length>1?sub(Q[1],Q[0]).map(x=>x/3):[0,0,0],Q.length>1?sub(Q[N],Q[N-1]).map(x=>x/3):[0,0,0]);const e=(a,b,c)=>a.map((x,k)=>(2*(b[k]-x)-(c[k]-x)/2)/3);return NC11.fit(Q,e(Q[0],Q[1],Q[2]),e(Q[N],Q[N-1],Q[N-2]).map(x=>-x))}
const sample=c=>{const N=NC11.spans(c),v=[],st=c.deg>1?16:1;for(let i=0;i<=N*st;i++)v.push(NC11.at(c,i/st));return v};
function crvObj(name,Q){const c=fit(Q),v=sample(c),o=add({kind:'crvlist',name:uniq(name),v,f:[v.map((_,i)=>i)],open:true});o.cp=c;o.cpSig=sig11(o.v);return o}
const pathC=o=>(o.cns||[]).find(c=>c.t==='Curve (Path)');
const uChord=Q=>{const v=sample(fit(Q)),st=(v.length-1)/(Q.length-1),L=[0];for(let i=1;i<v.length;i++)L.push(L[i-1]+Math.hypot(...sub(v[i],v[i-1])));return Q.map((_,i)=>L[L.length-1]?100*L[Math.round(i*st)]/L[L.length-1]:0)};
function setPath(o,crv,a,b,n=2,linear=false,tangent=false){delete o.path;o.cns=(o.cns||[]).filter(c=>c.t!=='Curve (Path)');const pk=[];for(let i=0;i<n;i++)pk.push([a+(b-a)*i/(n-1),100*i/(n-1)]);const c={t:'Curve (Path)',refs:[crv.name],perc:0,tangent,pk69:pk,pi69:linear?'linear':undefined};o.cns.push(c);return c}
const percAt=(c,f)=>fcEval(c.pk69.map(k=>k[0]),c.pk69.map(k=>k[1]),f,c.pi69);
function keyOnPath(o,f,p){let c=pathC(o);const cur=c&&c.key69&&byName(c.refs[0]);if(!cur){const k=crvObj('Path',[p,p]);o.cns=(o.cns||[]).filter(q=>q.t!=='Curve (Path)');o.cns.push(c={t:'Curve (Path)',refs:[k.name],perc:0,tangent:false,key69:[[f,p]],pk69:[[f,0]]});return c}
 c.key69=c.key69.filter(k=>k[0]!==f).concat([[f,p.slice()]]).sort((a,b)=>a[0]-b[0]);const Q=c.key69.map(k=>k[1]);if(Q.length>1){cur.cp=fit(Q);cur.v=sample(cur.cp);cur.f=[cur.v.map((_,i)=>i)];cur.cpSig=sig11(cur.v);dirty(cur);const u=uChord(Q);c.pk69=c.key69.map((k,i)=>[k[0],u[i]])}return c}
function toPath(o,a,b,st){const f0=frame,Q=[],F=[],P=o.parent?byName(o.parent):null;for(let f=a;f<=b;f+=st){if(!(f===f0&&!Q.length)){frame=f;applyAnim()}Q.push(world(o)([0,0,0]));F.push(f)}frame=f0;if(Q.length<2)return null;
 const k=crvObj('Path',Q),u=uChord(Q),M={};['posx','posy','posz'].forEach(c=>M[c]=[]);setCh(o,M);o.cns=(o.cns||[]).filter(c=>c.t!=='Curve (Path)');const c={t:'Curve (Path)',refs:[k.name],perc:0,tangent:false,pk69:F.map((f,i)=>[f,u[i]])};o.cns.push(c);applyAnim();return c}
function plotCurve(o,name,a,b,st){const f0=frame,Q=[];for(let f=a;f<=b;f+=st){if(!(f===f0&&!Q.length)){frame=f;applyAnim()}Q.push(world(o)([0,0,0]))}frame=f0;applyAnim();return Q.length>1?crvObj(name,Q):null}
unv69('Path Retime','the measured command failed in a script, so the retiming here (keys mapped linearly into the new range) is a guess');
unv69('Set Trajectory','measured on a quarter circle: the object runs along the curve by the frame (about a frame per curve step) and stops at its end; AfterImage still gives it the Set Path timing');

// ================================================================ randomize
// Measured ranges: not relative = a new value within the middle part of the parameter's usual range (positions -50 to 50, rotations -180 to 180), that part
// being the percentage; relative = the old value plus or minus the same half width.
const HALF={pos:50,rot:180};
function randomize(o,chs,pc,rel){chs.forEach(c=>{const h=HALF[c.slice(0,3)];if(!h)return;const r=(Math.random()*2-1)*h*pc;chSet(o,c,rel?chGet(o,c)+r:r)})}
unv69('Randomize Marked Parameters on scaling','the range was measured for position and rotation only, so scaling is left alone');

// ================================================================ shape keys
// Measured: Store Shape Key leaves the object as it is and adds the shape to a cluster of all its points; keyed shapes ease from one to the next
// with flat curves (weight 1 at their own key, 0 at the neighbours' keys) and hold outside.
const restOf=o=>{if(!o.rest||o.rest.length!==o.v.length)o.rest=o.v.map(p=>p.slice());return o.rest};
const shName=(o,b)=>{let n=b,i=0;while((o.shapes||[]).some(s=>s.name===n))n=b+(++i);return n};
function storeShape(o,name){restOf(o);o.shapes=(o.shapes||[]).filter(s=>s.v.length===o.v.length);const s={name:shName(o,name||'ShapeKey'),v:bare(o,()=>ev(o)).map(p=>p.slice()),w:0};if(s.v.length!==o.v.length)s.v=o.v.map(p=>p.slice());o.shapes.forEach(q=>q.w=0);o.v=o.rest.map(p=>p.slice());s.w=1;o.shapes.push(s);dirty(o);return s} // on the object at full weight over its rest shape: it looks the same as before
function saveShape(o,f,name){const s=storeShape(o,name);const old=(o.sk69||[]).find(k=>k[0]===f);o.sk69=(o.sk69||[]).filter(k=>k!==old).concat([[f,s.name]]).sort((a,b)=>a[0]-b[0]);if(old)o.shapes=o.shapes.filter(q=>q.name!==old[1]);shapesAt(o,frame);dirty(o);return s}
function shapesAt(o,f){const K=(o.sk69||[]).filter(k=>o.shapes.some(s=>s.name===k[1]));if(!K.length)return;const T=K.map(k=>k[0]);K.forEach((k,i)=>{const s=o.shapes.find(q=>q.name===k[1]);s.w=fcEval(T,T.map((_,j)=>+(j===i)),f)})}
unv69('Apply Shape Key','measured: it makes a shape clip on the mixer and did not change the points on frames 1 to 40, because the stored shape was already on the object; AfterImage sets the shape\'s weight to 1');

// ================================================================ actions
// Store: only the channels that qualify are stored (measured: Marked Parameters with position marked and only posx animated stores posx).
function storeAction(L,chs,mode,name,remove){const items=L.map(o=>{const st=mode===1||mode===6,an=mode===2||mode===5||mode===6,ch={},vals={};chs(o).forEach(c=>{const K=chK(o,c);if(an&&K.length)ch[c]=K;else if(st)vals[c]=chGet(o,c)});
   const it={n:o.name,ch69:ch,st69:vals,vals:{pos:o.pos.slice(),rot:o.rot.slice(),scl:o.scl.slice()},keys:null,path:null,expr:null};
   if(Object.keys(ch).length){const q={pos:o.pos.slice(),rot:o.rot.slice(),scl:o.scl.slice(),keys:cp(o.keys),kch:o.kch?cp(o.kch):undefined};const M={};CH.forEach(c=>{if(!ch[c])M[c]=[]});const t={...q,interp:o.interp,extrap:o.extrap};setCh(t,M);it.keys=t.keys}return it}).filter(it=>Object.keys(it.ch69).length||Object.keys(it.st69).length);
 if(!items.length)return null;let n=name,i=0;while((SC.actions||[]).some(a=>a.name===n))n=name+(++i);const a={name:n,kind:name,items,m69:true};SC.actions.push(a);
 if(remove)L.forEach(o=>{const it=items.find(q=>q.n===o.name);if(it){const M={};Object.keys(it.ch69).forEach(c=>M[c]=[]);setCh(o,M)}});return a}
const srcRange=a=>{const f=a.items.flatMap(it=>Object.values(it.ch69||{}).flat().map(k=>k[0]));return f.length?[Math.min(...f),Math.max(...f)]:null};
// Apply: without time, the stored curves replace the channels'. With time, the action's span is stretched into start..end, keys already inside that span are
// removed, and with ripple the later keys move on by its length. An end before the start does nothing; equal ones squeeze the action into 0.999 frame.
function applyAction(a,timed,s=0,e=0,ripple){const r=srcRange(a);if(timed&&e<s)return false;a.items.forEach(it=>{const o=byName(it.n);if(!o)return;const M={};Object.entries(it.ch69||{}).forEach(([c,K])=>{if(!timed||!r){M[c]=K.map(k=>k.slice());return}
   const w=e-s||.999,mid=(s+e)/2,A=mid-w/2,g=f=>r[1]===r[0]?A:+(A+(f-r[0])/(r[1]-r[0])*w).toFixed(10);let old=chK(o,c);if(ripple)old=old.map(([f,v])=>[f>=s?f+(e-s+1):f,v]);else old=old.filter(([f])=>f<A-1e-9||f>A+w+1e-9);M[c]=old.concat(K.map(([f,v])=>[g(f),v]))});
  if(Object.keys(M).length)setCh(o,M);Object.entries(it.st69||{}).forEach(([c,v])=>{if(!timed||!chK(o,c).length)chSet(o,c,v)});if(it.expr69)o.expr=cp(it.expr69)});return true}
unv69('ripple with later keys on the last action frame','measured with keys 20 and 40 after an action applied at 11 to 30');
// Plot: the chosen channels only, one key every step frames, spline curves; expressions on them are replaced.
function plot(L,chs,a,b,st){const f0=frame,rec=L.map(o=>Object.fromEntries(chs(o).map(c=>[c,[]])));for(let f=a;f<=b;f+=st){frame=f;applyAnim();if(typeof applyCns==='function')applyCns();L.forEach((o,i)=>{for(const c in rec[i])rec[i][c].push([f,chGet(o,c)])})}
 frame=f0;L.forEach((o,i)=>{const M=rec[i];if(o.expr){Object.keys(M).forEach(c=>delete o.expr[c]);if(!Object.keys(o.expr).length)delete o.expr}if(['posx','posy','posz'].some(c=>M[c])){delete o.path;o.cns=(o.cns||[]).filter(c=>c.t!=='Curve (Path)')}setCh(o,M)});applyAnim()}

// ================================================================ passes
// Measured structure of every pass preset: [default name, what the background objects partition carries, partition for the selected objects and what it
// carries, further partitions, what the pass itself carries]. What each override changes in the picture was not measured.
const N0=null,PRE={Empty:['Pass'],'RGBA Matte':['RGBA_Matte','No_Diffuse_or_Specular','Partition_Matte'],'White Matte':['White_Matte','No_Diffuse_or_Specular','Partition_Matte','Constant_White_Material'],
 'Isolate Matte':['Isolate_Matte','No_Primary_Ray_Visibility','Partition_Matte'],Depth:['Depth','Constant_White_No_Alpha'],Shadow:['Shadow','Shadow_Shaders'],
 'Selective Shadow':['Selective_Shadow','No_Primary_or_Secondary_Ray_Visibility','Partition_Shadow_Receivers','Shadow_Shaders'],Reflection:['Reflection','No_Primary_Ray_Visibility','Partition_Reflective','No_Diffuse_or_Specular',[],'Raytrace_Enable'],
 Refraction:['Refraction','No_Primary_Ray_Visibility','Partition_Refractive','No_Specular_Half_Transparent',[],'Raytrace_Enable'],Ambient:['Ambient','No_Diffuse_Or_Specular'],'Ambient/Diffuse':['Ambient_Diffuse','No_Specular'],Diffuse:['Diffuse','No_Ambient_or_Specular'],Highlight:['Highlight','No_Diffuse'],
 Caustics:['Caustic',N0,N0,N0,[['Transmitters_Partition',1,'Caustics_Caster'],['Receivers_Partition',1,'Caustics_Receiver'],['Light_Emitters_Partition',2,'Light_Caustic_Enable'],['Transmitters_and_Receivers_Partition',1,'Caustics_Transmitter_and_Receiver']],'Caustic_Enable'],
 'Global Illumination':['Global_Illumination',N0,N0,N0,[['Transmitters_Partition',1,'GI_Transmitter'],['Receivers_Partition',1,'GI_Receiver'],['Transmitters_and_Receivers_Partition',1,'GI_Transmitter_and_Receiver'],['Light_Emitter_Partition',2,'Light_GI_Enable']],'Global_Illumination_Enable'],
 Glow:['Glow',N0,'Partition_Glow','Glow'],'Lens Flare':['Lens_Flare',N0,N0,N0,[['Partition_Lens_Flare',2,'Flare']],'Lens_Shaders_Enable'],Volumic:['Volumic',N0,N0,N0,[['Partition_Volumic_Lights',2,'Volumic']],'Raytracing_And_Volume_Enable'],Toon:['Toon','Background_Toon_Material','Partition_Toon','Foreground_Toon_Material',[],'Force_Raytracing_And_Lens_Shaders']};
const DRAWN={Empty:'beauty','RGBA Matte':'rgba matte','White Matte':'white matte','Isolate Matte':'isolate matte',Depth:'depth',Ambient:'ambient',Diffuse:'diffuse'};
const isLight=o=>!!o&&(o.light!=null||/light/i.test(o.kind||'')||/^light/i.test(o.name)),kindOf=o=>isLight(o)?2:1;
const passName=b=>{if(!SC.passes.some(p=>p.name===b))return b;const m=b.match(/^(.*?)(\d+)$/);let r=m?m[1]:b,i=(m?+m[2]:0)+1;while(SC.passes.some(p=>p.name===r+i))i++;return r+i};
const partName=(p,b)=>{let n=b,i=0;while(p.parts.some(q=>q.name===n))n=b+(++i);return n};
function bg(p){p.bg69=p.bg69||[{name:'Background_Objects_Partition',kind:1,props:[]},{name:'Background_Lights_Partition',kind:2,props:[]}];return p.bg69}
const scenic=()=>objs.filter(o=>!/^camera/i.test(o.kind||'')&&!(o.kind==='null'&&!o.v)&&!/^camera(_root|_interest)?\d*$/i.test(o.name));
// every object is in exactly one partition of a pass: the background one unless it was put in another
function parts(p){const taken=new Set(p.parts.flatMap(q=>q.objs));return bg(p).map(b=>({...b,objs:scenic().filter(o=>kindOf(o)===b.kind&&!taken.has(o.name)).map(o=>o.name)})).concat(p.parts.map(q=>({kind:1,props:[],...q})))}
function newPass(preset,name,members){const d=PRE[preset];if(!d)return null;const p={name:passName(name||d[0]),type:DRAWN[preset]||'beauty',preset,parts:[],props:d[5]?[d[5]]:[]};bg(p)[0].props=d[1]?[d[1]]:[];
 if(d[2])p.parts.push({name:d[2],kind:1,objs:(members||[]).filter(o=>kindOf(o)===1).map(o=>o.name),props:d[3]?[d[3]]:[]});(d[4]||[]).forEach(([n,k,q])=>p.parts.push({name:n,kind:k,objs:[],props:[q]}));SC.passes.push(p);SC.cur=SC.passes.length-1;return p}
function newPart(p,name,L){const k=L.length?kindOf(L[0]):1,n=partName(p,name||'Partition'),q={name:n,kind:k,objs:[],props:[]};p.parts.push(q);return addTo(p,q,L)}
function addTo(p,q,L){const ns=L.filter(o=>kindOf(o)===(q.kind||1)).map(o=>o.name);p.parts.forEach(r=>r.objs=r.objs.filter(n=>!ns.includes(n)));q.objs=q.objs.concat(ns);return q}
function fromLayers(name){const p=newPass('Empty',name);const L=typeof layers!=='undefined'&&Array.isArray(layers)?layers:null,by=new Map();scenic().forEach(o=>{const k=(o.layer||'Layer_Default')+'|'+kindOf(o);(by.get(k)||by.set(k,[]).get(k)).push(o)});[...by.entries()].sort((a,b)=>+a[0].split('|')[1]-+b[0].split('|')[1]).forEach(([k,M])=>newPart(p,k.split('|')[0],M));return p}
unv69('pass presets in the picture','the partitions and overrides are the measured ones, but only RGBA Matte, White Matte, Isolate Matte, Depth, Ambient and Diffuse change what Render draws; the others render like an ordinary pass');
unv69('new pass with nothing selected','measured with a cube selected: it went into the preset\'s partition');
return{near,mat,mapM,invM,weights,applyFlexEnv,remDef,pose,poseBack,expand,bare,chK,chAt,setCh,parse,val,setExpr,refsOf,fit,crvObj,pathC,setPath,percAt,keyOnPath,toPath,plotCurve,randomize,storeShape,saveShape,shapesAt,storeAction,applyAction,plot,PRE,newPass,newPart,addTo,parts,fromLayers,passName,kindOf,bg}})();

// ---- the envelope moves the points: after the object's other operators, by the deformers' whole transforms
{const _ev=ev;ev=function(o){if(!o||!o.env||!o.env.m69)return _ev.apply(this,arguments);const V=A69.bare(o,()=>_ev.call(this,o)),e=o.env;if(V.length!==e.w.length)return V;
 const T=e.refs.map((n,j)=>{const r=byName(n);if(!r||!e.m69[j])return null;const B=A69.invM(e.m69[j]),N=A69.mat(r);return p=>A69.mapM(N,B(p))}),W=world(o),I=A69.invM(A69.mat(o));
 return V.map((p,i)=>{const w=e.w[i];if(!w||!w.length)return p;const q=W(p),s=[0,0,0];let t=0;w.forEach(([j,x])=>{const f=T[j];if(!f)return;const r=f(q);t+=x;for(let k=0;k<3;k++)s[k]+=r[k]*x});if(t<1-1e-9)for(let k=0;k<3;k++)s[k]+=q[k]*(1-t);else if(t>1+1e-9)for(let k=0;k<3;k++)s[k]/=t;return I(s)})}}
envJoints=refs=>refs.map(n=>{const r=byName(n);return r?world(r)([0,0,0]):[0,0,0]});
E66.joints=o=>o.env.refs.map((n,i)=>({n,j0:i,j1:i+1}));
// ---- expressions and path percentages are evaluated with everything else at a frame
E66.compile=src=>{const s=String(src||'').trim();if(!s)return{err:'the expression is empty'};const x=A69.parse(s);return x.err?{err:x.err}:{x,refs:A69.refsOf(x)}};
E66.exprVal=c=>A69.val(c.x,frame);
{const _a=applyAnim;let busy=false;applyAnim=function(){if(busy)return _a.apply(this,arguments);busy=true;try{objs.forEach(o=>{(o.cns||[]).forEach(c=>{if(c.pk69&&c.pk69.length)c.perc=A69.percAt(c,frame)});if(o.sk69&&o.sk69.length&&o.shapes){A69.shapesAt(o,frame);dirty(o)}});return _a.apply(this,arguments)}finally{busy=false}}}
// ---- after its last clip the mixer leaves an object as the clip left it (measured: posx stays 10 after the clip's end)
E66.mixReset=(f=>function(){return f.apply(this,arguments)})(E66.mixReset);

{const _p=prim;prim=function(){const b=new Set(objs),r=_p.apply(this,arguments);objs.forEach(o=>{if(!b.has(o)&&!(o.shapes||[]).length&&o.v)o.rest=o.v.map(p=>p.slice())});return r}}   // the rest shape of a new primitive is its final points
// ---- the mixer, channel by channel (only what the action holds). Measured: clips on several tracks are averaged by weight; a clip lasts from its first to its
// last source frame; after the last clip an object keeps the pose the clip ended with. Before the first clip it has its own pose.
{const own=new Map(),len=a=>E66.clipLen(a);const _reset=E66.mixReset;E66.mixReset=function(){own.clear();return _reset.apply(this,arguments)};const _srcR=E66.srcRange;
 const itemVals=(it,t)=>{const R={};if(it.ch69||it.st69){Object.entries(it.ch69||{}).forEach(([c,K])=>R[c]=fcEval(K.map(k=>k[0]),K.map(k=>k[1]),t));Object.assign(R,it.st69||{})}else{const v=E66.itemAt(it,t);if(v)CH.forEach(c=>R[c]=v[c.slice(0,3)]['xyz'.indexOf(c[3])])}return R};
 E66.mixEval=function(){const M=SC.mixer66,A=new Map(),E=new Map(),put=(T,o,c,x,w)=>{const m=T.get(o)||T.set(o,{}).get(o),q=m[c]=m[c]||{w:0,s:0};q.w+=w;q.s+=w*x};
  if(M)M.tracks.forEach(tr=>{if(!tr.mute)tr.clips.forEach(cl=>{const a=E66.action(cl.src);if(!a)return;const r=E66.srcRange(a),L=len(a),end=cl.start+L,w=+tr.weight;if(frame<cl.start)return;const live=frame<end,t=(r?r[0]:1)+(live?frame-cl.start:L-1);
   (a.items||[]).forEach(it=>{const o=byName(it.n);if(!o)return;const V=itemVals(it,t);for(const c in V){if(live)put(A,o,c,V[c],w);else{const e=E.get(o)||E.set(o,{}).get(o),q=e[c];if(!q||end>q.end)e[c]={end,w,s:w*V[c]};else if(end===q.end){q.w+=w;q.s+=w*V[c]}}}})})});
  E.forEach((m,o)=>{for(const c in m)if(!(A.get(o)||{})[c])(A.get(o)||A.set(o,{}).get(o))[c]=m[c]});
  own.forEach((m,n)=>{const o=byName(n);for(const c in m){if(o&&!A69.chK(o,c).length)chSet(o,c,m[c]);if(!o||!(A.get(o)||{})[c])delete m[c]}});
  A.forEach((m,o)=>{for(const c in m){const q=m[c];if(!A69.chK(o,c).length){const k=own.get(o.name)||own.set(o.name,{}).get(o.name);if(!(c in k))k[c]=chGet(o,c)}const x=chGet(o,c);chSet(o,c,!M.normalize?q.s:q.w>=1?q.s/q.w:x*(1-q.w)+q.s)}});return A.size}}

// ================================================================ the menu entries
{const _c=cmd;cmd=function(P,label){const f=menu69(P,label);if(f)return()=>{lastCmd=[P,label];f()};return _c.apply(this,arguments)}}
function menu69(P,label){const n=label.toLowerCase().replace(/[. ]+$/,''),R=re=>re.test(P),A=A69,done=(m)=>{applyAnim();changed();say(m)};
 if(R(/Deform > Envelope$/)){const E=f=>()=>{const o=sels.find(q=>q.env)||objs.find(q=>q.env&&sels.some(s=>q.env.refs.includes(s.name)));if(!o)return say('Nothing selected has an envelope. Select a mesh and its deformers, then Set Envelope');snap();f(o);if(o.env)dirty(o);changed()};
  if(n==='set envelope')return()=>{const o=sels.find(isMesh)||sels.find(q=>q.kind==='surfmsh'||q.kind==='crvlist'),ds=sels.filter(q=>q!==o);if(!o||!ds.length)return say('Set Envelope: select the object and the chain or nulls that should move it (Shift-click)');snap();const e=A.applyFlexEnv(o,ds,false);if(!e)return say('Set Envelope: no deformer was selected');changed();
   say(o.name+' is enveloped to '+e.refs.join(', ')+': every point follows its two nearest deformers')};
  const m={'set reference poses':o=>{const ps=o.env.refs.map(byName);const keep=A.bare(o,()=>ev(o));o.env.m69=A.pose(o.env.refs);o.env.back=A.poseBack(o.env.refs);say('The deformers\' present pose is now the reference pose of '+o.name)},
   'reset actor':o=>{o.env.back.forEach(b=>{const d=byName(b.n);if(d){d.v=cp(b.v);d.pos=b.pos.slice();d.rot=b.rot.slice();if(b.scl)d.scl=b.scl.slice();dirty(d)}});say('Deformers returned to the reference pose')},
   'reassign locally':o=>{const ids=cverts(),W=reassign69(o);o.env.w=o.env.w.map((w,i)=>!ids.size||ids.has(i)?W[i]:w);say((ids.size||'All')+' point(s) of '+o.name+' reassigned to their two nearest deformers')},
   'smooth envelope weights':o=>{const nb=o.env.w.map(()=>new Set());o.f.forEach(l=>l.forEach((a,i)=>{const b=l[(i+1)%l.length];if(nb[a]&&nb[b]){nb[a].add(b);nb[b].add(a)}}));const ids=cverts(),old=o.env.w;o.env.w=old.map((w,i)=>{if(ids.size&&!ids.has(i)||!nb[i].size)return w;const s={};const put=(L,k)=>L.forEach(([j,x])=>s[j]=(s[j]||0)+x*k);put(w,.5);nb[i].forEach(b=>put(old[b],.5/nb[i].size));return Object.entries(s).filter(([,x])=>x>1e-9).map(([j,x])=>[+j,x])});say('Envelope weights of '+o.name+' smoothed with their neighbours (one pass)')},
   'remove deformers':o=>{const rm=sels.map(s=>s.name).filter(x=>o.env.refs.includes(x));if(!rm.length)return say('Select the deformers to remove');A.remDef(o,rm);say('Removed '+rm.join(', ')+' from the envelope')}}[n];
  if(m)return sels.some(q=>q.env&&!q.env.m69)?null:E(m)}
 if(R(/Create > Parameter$/)){if(n==='set expression'||n==='edit expression')return()=>{if(!need(0))return;const c0=Object.keys(sel.expr||{})[0]||marked()[1],o=sel;ask('Expression on '+o.name,[['Parameter',c0],['Expression',(o.expr||{})[c0]||'sin( Fc * 6 ) * 3']],([c,x])=>{if(!CH.includes(c))return say('Parameter must be one of '+CH.join(', '));snap();if(!x.trim()){if(o.expr)delete o.expr[c];changed();return say('Expression removed')}const r=A.setExpr(o,c,x);say(r.err?'The expression was not set: '+r.err:'Expression on '+o.name+'.'+c+': '+r.s)})}}
 if(R(/Randomize Marked Parameters$/))return()=>{if(!need(0))return;snap();const pc=parseFloat(label)/100,rel=/relative/i.test(label);if(!isFinite(pc))return;const M=MS45.MK||marked();sels.forEach(o=>A.randomize(o,M,pc,rel));changed();say('Randomized '+M.join(', ')+' by '+label.trim())};
 if(R(/Create > Path$/)){const drv=()=>sels.find(o=>!isMesh(o)&&o.kind==='crvlist'),ask3=(t,d,f)=>{const[a,b]=range();ask(t,[['Start frame',a],['End frame',b],['Step',d]],v=>{const[x,y,s]=v.map(Number);if(!(y>x)||!(s>0))return say(t+': the end frame must be after the start frame');f(x,y,s)})};
  if(n==='set path')return()=>{const c=drv(),os=sels.filter(o=>o!==c);if(!c||!os.length)return say(label+': select the object and a curve (Shift-click), then choose this again');snap();const[a,b]=range();os.forEach(o=>A.setPath(o,c,a,b));done(os.map(o=>o.name).join(', ')+' now travel along '+c.name+' from frame '+a+' to '+b+'. Press play')};
  if(n==='save key on path')return()=>{if(!need(0))return;snap();const L=sels.slice();L.forEach(o=>A.keyOnPath(o,frame,world(o)([0,0,0])));setSel(L);done('Path key saved at frame '+frame+' for '+L.map(o=>o.name).join(', ')+' at its present position')};
  if(n==='convert position fcurves to path')return()=>{if(!need(0))return;const o=sel;if(!['posx','posy','posz'].some(c=>A.chK(o,c).length))return say('The selection has no position keys');ask3('Convert position to path',5,(a,b,s)=>{snap();const c=A.toPath(o,a,b,s);setSel([o]);done(c?'Position keys of '+o.name+' became '+c.refs[0]+' with '+c.pk69.length+' percentage keys':'Nothing to convert')})};
  if(n==='path retime')return()=>{const os=sels.filter(o=>A.pathC(o)&&A.pathC(o).pk69);if(!os.length)return say('The selection is not on a path');const k=A.pathC(os[0]).pk69;ask('Path Retime',[['New start',k[0][0]],['New end',k[k.length-1][0]]],v=>{const[a,b]=v.map(Number);if(!(b>a))return say('Path Retime: the end must be after the start');snap();os.forEach(o=>{const c=A.pathC(o),K=c.pk69,x=K[0][0],y=K[K.length-1][0];c.pk69=K.map(([f,q])=>[a+(f-x)/((y-x)||1)*(b-a),q])});done('Path timing fitted to frames '+a+' to '+b)})}}
 if(R(/Deform > Shape$/)){const poly=()=>{if(!need(0))return 0;if(!sel.v||!sel.v.length)return 0;return 1};
  if(n==='store shape key')return()=>{if(!poly())return;snap();const s=A.storeShape(sel);changed();say('Stored '+s.name+' on '+sel.name+'; the object stays as it is')};
  if(n==='store and apply shape key')return()=>{if(!poly())return;snap();const s=A.saveShape(sel,frame);done('Stored '+s.name+' and keyed it at frame '+frame+' on '+sel.name)}}
 if(R(/Actions > Store$/)){const T=sels.length?MS45.MK||marked():[],cur=/current values$/.test(n)&&!/or current/.test(n),mix=/or current values/.test(n),set=/transformations/.test(n)?()=>CH:/keyable/.test(n)?()=>CH:/marked/.test(n)?()=>T:/animated/.test(n)?o=>CH.filter(c=>A.chK(o,c).length||(o.expr&&o.expr[c])):null;if(!set||(/skeleton/.test(n)))return null;
  return()=>{if(!need(0))return;snap();const a=A.storeAction(sels,set,cur?1:mix?6:2,'StoredAnimAction',false);if(!a)return say('Store Action: none of those parameters is animated on the selection, so nothing was stored');if(/all sources|expressions/.test(n))a.items.forEach(it=>{const o=byName(it.n);if(o.expr)it.expr69=cp(o.expr)});changed();say('Stored '+a.name+' ('+label+'): '+a.items.map(it=>it.n+' '+Object.keys(it.ch69).concat(Object.keys(it.st69)).join(' ')).join('; '))}}
 if(R(/Actions > Apply$/)&&n==='action')return()=>choose('Apply Action',SC.actions.map(a=>a.name),(nm,i)=>{const a=SC.actions[i];if(!a.m69){snap();a.items.forEach(it=>{const o=byName(it.n);if(!o)return;if(it.keys)o.keys=cp(it.keys);else Object.assign(o,cp(it.vals))});return done('Applied '+a.name)}snap();A.applyAction(a,false);done('Applied '+a.name+': its curves replaced the ones on '+a.items.map(it=>it.n).join(', '))});
 if(R(/Tools > Plot$/)&&n!=='shape'){if(n==='curve')return()=>{if(!need(0))return;const o=sel,[a,b]=range();ask('Plot Curve',[['Start frame',a],['End frame',b],['Step',1]],v=>{const[x,y,s]=v.map(Number);if(!(y>x)||!(s>0))return say('Plot Curve: the end frame must be after the start frame');snap();const c=A.plotCurve(o,'PlottedCurve',x,y,s);changed();say(c?'Plotted the movement of '+o.name+' as '+c.name:'Nothing to plot')})};
  const S=/shear/.test(n)?CH:/rotation/.test(n)?CH.slice(3,6):/position/.test(n)?CH.slice(0,3):/marked/.test(n)?null:CH;return()=>{if(!need(0))return;const[a,b]=range(),L=sels.slice(),chs=S||MS45.MK||marked();ask('Plot '+label,[['Start frame',a],['End frame',b],['Step',1]],v=>{const[x,y,s]=v.map(Number);if(!(y>=x)||!(s>0))return say('Plot: the end frame must not be before the start frame');snap();A.plot(L,()=>chs,x,y,s);changed();say('Plotted '+chs.join(', ')+' of '+L.map(o=>o.name).join(', ')+' every '+s+' frame(s) from '+x+' to '+y)})}}
 // ---- render module
 if(R(/New Pass$/)){const mk=(k)=>()=>{const L=sels.slice(),p=k==='Based on Layers'?A.fromLayers():A.newPass(k,null,L);if(!p)return;syncPass();draw();const extra=!['Empty','Based on Layers','RGBA Matte','White Matte','Isolate Matte','Depth','Ambient','Diffuse'].includes(k);say('New pass '+p.name+' is current, with '+A.parts(p).length+' partitions'+(extra?'. Its overrides are recorded; the picture is drawn like an ordinary pass':''))};
  const key=Object.keys(A.PRE).find(k=>k.toLowerCase()===n);if(key)return mk(key);if(n==='based on layers')return mk('Based on Layers')}
 if(R(/Pass > Edit$/)&&n==='duplicate current pass')return()=>{const p=cp(pass());p.name=A.passName(p.name);SC.passes.push(p);SC.cur=SC.passes.length-1;syncPass();draw();say('Duplicated the pass as '+p.name)};
 if(R(/Pass > Partition$/)){if(n==='new partition')return()=>{if(!need(0))return;snap();const q=A.newPart(pass(),null,sels);draw();say('Partition '+q.name+' in '+pass().name+' holds '+q.objs.join(', '))};
  if(n==='add to partition')return()=>{const p=pass();if(!p.parts.length||!sels.length)return say('Make a partition first and select objects');const L=sels.slice(),go=q=>{A.addTo(p,q,L);draw();say(L.map(o=>o.name).join(', ')+' moved to '+q.name)};if(p.parts.length===1)return go(p.parts[0]);choose('Add to partition',p.parts.map(q=>q.name),(_,i)=>go(p.parts[i]))};
  if(n==='remove from partition')return()=>{const s=sels.map(o=>o.name);pass().parts.forEach(p=>p.objs=p.objs.filter(x=>!s.includes(x)));draw();say(s.join(', ')+' went back to the background partition of '+pass().name)}}
 return null}
function reassign69(o){const now=o.env.refs.map(n=>{const d=byName(n);return d&&{d,pos:d.pos,rot:d.rot,scl:d.scl}});o.env.back.forEach(b=>{const d=byName(b.n);if(d)Object.assign(d,{pos:b.pos,rot:b.rot,scl:b.scl||d.scl})});try{return A69.weights(o,o.env.refs,A69.bare(o,()=>ev(o)))}finally{now.forEach(q=>q&&Object.assign(q.d,{pos:q.pos,rot:q.rot,scl:q.scl}))}}
// ---- the same commands typed or run as a script, by their Softimage names and argument order
{const _r=run;const num=s=>s===''||s==null?undefined:/^(true|false)$/i.test(s)?/^t/i.test(s):isFinite(+s)?+s:s;
 const args=t=>{const L=[];let c='',q=false,str=false;for(const ch of t){if(ch==='"'){q=!q;str=true}else if(ch===','&&!q){L.push(str?c.trim():num(c.trim()));c='';str=false}else c+=ch}L.push(str?c.trim():num(c.trim()));return L};
 const by=n=>objs.find(o=>o.name.toLowerCase()===String(n).trim().toLowerCase()),L=s=>s?String(s).split(',').map(by).filter(Boolean):sels.slice();
 const chOf=s=>{const m=String(s).trim().match(/^(\w+)\.kine\.local\.(\w+)$/i);if(!m||!by(m[1]))return[];const o=by(m[1]),k=m[2].toLowerCase();return k in{pos:1,rot:1,scl:1}?['x','y','z'].map(a=>[o,k+a]):CH.includes(k)?[[o,k]]:[]},chans=s=>{const M=new Map();String(s).split(',').flatMap(chOf).forEach(([o,c])=>(M.get(o)||M.set(o,[]).get(o)).push(c));return M};
 const passOf=n=>SC.passes.find(p=>p.name.toLowerCase()===String(n).split('.')[1]?.toLowerCase())||pass(),PM={Pass:'Empty',Toon:'Toon',Caustic_Pass:'Caustics'},act_=n=>SC.actions.find(a=>a.name===String(n).split('.').pop());
 const C={setexpr:(a)=>{const[[o,c]=[]]=chOf(a[0]);if(!o)return'no such parameter';snap();const r=A69.setExpr(o,c,String(a[1]));return r.err?'SetExpr failed: '+r.err:'Expression set: '+r.s},
  applyflexenv:a=>{const[m,d]=String(a[0]).split(';'),o=by(m);if(!o||!d)return'ApplyFlexEnv: "object;deformers" is needed';snap();A69.applyFlexEnv(o,L(d),a[1]===true);changed();return'Envelope applied to '+o.name},
  removeflexenv:a=>{snap();L(a[0]).forEach(o=>{o.env=null;dirty(o)});changed();return'Envelope removed'},removeflexenvdeformer:a=>{const[m,d]=String(a[0]).split(';'),o=by(m);if(!o||!o.env)return'no envelope';snap();A69.remDef(o,L(d).map(x=>x.name));changed();return'Deformers removed'},
  resetactor:a=>{const o=L(a[0]).find(q=>q.env);if(!o)return'no envelope';snap();o.env.back.forEach(b=>{const d=byName(b.n);if(d){Object.assign(d,cp({pos:b.pos,rot:b.rot,scl:b.scl}));dirty(d)}});changed();return'Actor reset'},
  applypath:a=>{const c=by(a[1]);if(!c)return'no such curve';const[r0,r1]=range();snap();L(a[0]).forEach(o=>A69.setPath(o,c,a[2]??r0,a[3]??r1,a[4]??2,a[5]===true,a[6]===true));applyAnim();changed();return'Path applied'},
  savekeyonpath:a=>{const o=L(a[0])[0];if(!o)return'no object';snap();A69.keyOnPath(o,a[1]??frame,a[2]==null?world(o)([0,0,0]):[a[2],a[3]||0,a[4]||0]);applyAnim();changed();return'Path key saved'},
  convertposanimtopath:a=>{const o=L(a[0])[0];if(!o)return'no object';const[r0,r1]=range();snap();A69.toPath(o,a[2]||r0,a[3]||r1,a[4]||1);changed();return'Converted'},plotcurve:a=>{const o=L(a[0])[0];if(!o)return'no object';const[r0,r1]=range();snap();A69.plotCurve(o,a[1]||'PlottedCurve',a[2]||r0,a[3]||r1,a[4]||1);changed();return'Plotted'},
  randomizeparameters:a=>{snap();chans(a[0]).forEach((c,o)=>A69.randomize(o,c,a[1]??.5,a[2]===true));changed();return'Randomized'},
  storeshapekey:a=>{const o=L(a[0])[0];if(!o)return'no object';snap();const s=A69.storeShape(o,a[1]);changed();return'Stored '+s.name},saveshapekey:a=>{const o=L(a[0])[0];if(!o)return'no object';snap();const s=A69.saveShape(o,a[3]??frame,a[6]);applyAnim();changed();return'Keyed '+s.name},
  storeaction:a=>{const M=a[1]?chans(a[1]):new Map(sels.map(o=>[o,MS45.MK||marked()]));snap();const r=A69.storeAction([...M.keys()],o=>M.get(o),a[2]??10,a[3]||'StoredAction',a[4]!==false);applyAnim();changed();return r?'Stored '+r.name:'Nothing to store'},
  applyaction:a=>{const s=act_(a[0]);if(!s||!s.m69)return'no such action';snap();const k=A69.applyAction(s,a[2]===true,a[3]||0,a[4]||0,a[5]===true);applyAnim();changed();return k?'Applied '+s.name:'The end frame is before the start frame'},
  // measured: with no track named, every clip gets a track of its own (Mixer_Anim_Track, Mixer_Anim_Track1 ...); the clip is called <source>_Clip
  addclip:a=>{const s=act_(a[1]);if(!s)return'no such action source';snap();const M=E66.mixer(),T=M.tracks;let t=T.find(q=>q.name===a[3]);if(!t){t=T.length===1&&!T[0].clips.length?T[0]:null;if(!t)T.push(t={name:E66.free('Mixer_Anim_Track',n=>T.some(q=>q.name===n)),mute:false,weight:1,clips:[]})}
   const c={name:E66.free(a[5]||s.name+'_Clip',n=>T.some(q=>q.clips.some(k=>k.name===n))),src:s.name,start:a[4]??frame};t.clips.push(c);applyAnim();changed();return'Clip '+c.name+' on '+t.name},
  plotandapplyactions:a=>{const M=chans(a[0]);snap();A69.plot([...M.keys()],o=>M.get(o),a[2]||range()[0],a[3]||range()[1],a[4]||1);changed();return'Plotted'},
  createpass:a=>{const k=PM[a[0]]||Object.keys(A69.PRE).find(q=>A69.PRE[q][0]+'_Pass'===a[0]);if(!k)return'CreatePass: no preset '+a[0];const p=A69.newPass(k,a[1],sels.slice());syncPass();draw();return'New pass '+p.name},
  createpassfromlayers:a=>{const p=A69.fromLayers(a[0]);syncPass();draw();return'New pass '+p.name},createpasswithpartition:a=>{const p=A69.newPass('Empty',a[1]);A69.bg(p)[0].props=['Visibility'];A69.newPart(p,a[2],L(a[3]));syncPass();draw();return'New pass '+p.name},
  createpartition:a=>{const q=A69.newPart(passOf(a[0]||'Passes.'+pass().name),a[1],L(a[2]));draw();return'New partition '+q.name},createemptypartition:a=>{const q=A69.newPart(passOf(a[0]),a[1],[]);draw();return'New partition '+q.name},
  addtopartition:a=>{const p=passOf(a[0]),q=p.parts.find(x=>x.name===String(a[0]).split('.')[2]);if(!q)return'no such partition';A69.addTo(p,q,L(a[1]));draw();return'Added'},removefrompartition:a=>{const p=passOf(a[0]),q=p.parts.find(x=>x.name===String(a[0]).split('.')[2]);if(!q)return'no such partition';const ns=L(a[1]).map(o=>o.name);q.objs=q.objs.filter(n=>!ns.includes(n));draw();return'Removed'},
  setcurrentpass:a=>{const i=SC.passes.indexOf(passOf(a[0]));SC.cur=i;syncPass();draw();return'Current pass '+pass().name}};
 A69.C=C;run=function(text){const m=String(text).trim().match(/^(?:Set\s+\w+\s*=\s*)?(\w+)\b\s*\(?([\s\S]*?)\)?\s*$/i),k=m&&m[1].toLowerCase();if(m&&Object.hasOwn(C,k)&&(m[2].trim()||['createpassfromlayers','storeaction'].includes(k))){let b=m[2];if((b.match(/\(/g)||[]).length>(b.match(/\)/g)||[]).length)b+=')';return say(C[k](args(b)))}
  const d=String(text).trim().match(/^DeleteObj\s+"Passes\.(\w+)(?:\.(\w+))?"$/i);if(d){const p=SC.passes.find(q=>q.name===d[1]);if(p&&d[2]){p.parts=p.parts.filter(q=>q.name!==d[2]);draw();return say('Deleted '+d[2])}if(p&&SC.passes.length>1){const c=pass();SC.passes=SC.passes.filter(q=>q!==p);SC.cur=Math.max(0,SC.passes.indexOf(c));syncPass();draw();return say('Deleted pass '+d[1])}}
  return _r.apply(this,arguments)}}
// ---- a pass whose background partition carries No_Primary_Ray_Visibility (or a visibility property) does not draw the background objects
{const _t=renderTo;renderTo=function(g,w,h,ps,opt){const b=ps&&ps.bg69&&ps.bg69[0];if(!b||!b.props.some(x=>/^No_Primary|^Visibility$/.test(x)))return _t.apply(this,arguments);
 const q=A69.parts(ps)[0];return _t.call(this,g,w,h,{...ps,parts:ps.parts.concat([{name:q.name,objs:q.objs,hidden:true}])},opt)}}
