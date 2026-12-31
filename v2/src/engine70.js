// engine70
// ---------------------------------------------------------------- round 70: omitted transform values, envelope tools, custom parameter sets, shapes, tags, constraints across models
// Source: golden/results30.txt to results34.txt (batches 30 to 34), tests in cmp70/. Compared by cmp70/compare70.py. Hand-written from the measured numbers.
const UNV70={},unv70=(k,w)=>{UNV70[k]=w};
const A70=(()=>{
const byL=n=>objs.find(o=>o.name.toLowerCase()===String(n).trim().toLowerCase());
// ================================================================ Translate / Rotate / Scale with left-out values
// Measured (a71.omit.*): with siAbsolute a left-out position or rotation is 0 and a left-out scale is 1; with siRelative it changes nothing. When the
// call names single axes (siX, siY, siZ), the other axes keep their values.
function fillOmitted(t){const m=t.match(/^(\s*)(Translate|Rotate|Scale)\b(.*)$/is);if(!m||!/\bsiAbsolute\b/i.test(t))return t;const w=m[2].toLowerCase(),A=args20(m[3]),ax=(A.find((s,i)=>i>4&&/^\s*si[xyz]{1,3}\b/i.test(s))||'siXYZ').trim().slice(2).toLowerCase();
 let ch=false;for(let k=0;k<3;k++)if(!(A[k+1]||'').trim()&&ax.includes('xyz'[k])){A[k+1]=w==='scale'?' 1':' 0';ch=true}return ch?m[1]+m[2]+' '+A.map(s=>s.trim()).join(', '):t}

// ================================================================ envelopes
const W4=d=>{const t=d/4;return t>=1?0:1-3*t*t+2*t*t*t};
// Smooth (SISmoothEnvWght, measured on ten meshes): a chosen point becomes the average of itself (1) and the points it shares an edge with, each counting
// 1-3t^2+2t^3 where t is the distance in the object's own space over a fixed 4 units; all points are worked out from the old weights.
const edgesOf=o=>{const N=o.env.w.map(()=>new Set());o.f.forEach(l=>l.forEach((a,i)=>{const b=l[(i+1)%l.length];if(N[a]&&N[b]){N[a].add(b);N[b].add(a)}}));return N};
const locked=(e,i)=>!!(e.plock&&e.plock.includes(i));
function smooth(o,ids){const e=o.env,N=edgesOf(o),P=A69.bare(o,()=>ev(o)),old=e.w;e.w=old.map((w,i)=>{if(!ids.has(i)||locked(e,i))return w;const s={};let t=0;const put=(L,k)=>{t+=k;L.forEach(([j,x])=>s[j]=(s[j]||0)+x*k)};put(w,1);N[i].forEach(b=>put(old[b],W4(Math.hypot(...sub(P[b],P[i])))));return Object.entries(s).map(([j,x])=>[+j,x/t]).filter(([,x])=>x>1e-9)});dirty(o)}
// Mirror (CreateSymmetryMappingTemplate then SymEnvWeight, measured): the chosen points' weights are written to the points at the mirrored place, and
// every deformer is exchanged for the one nearest to its own mirrored position (names make no difference). Plane: 0 YZ, 1 XZ, 2 XY.
function mirror(o,ids,ax=0){const e=o.env,R=e.refs.map(n=>{const r=byName(n);return r?world(r)([0,0,0]):[0,0,0]}),fl=p=>p.map((x,k)=>k===ax?-x:x),near=(p,L)=>{let b=-1,d=Infinity;L.forEach((q,j)=>{const x=Math.hypot(...sub(p,q));if(x<d-1e-9){d=x;b=j}});return[b,d]};
 const map=R.map(p=>near(fl(p),R)[0]),P=A69.bare(o,()=>ev(o)),old=e.w.map(w=>w.map(q=>q.slice()));let n=0;ids.forEach(i=>{const[j,d]=near(fl(P[i]),P);if(d>1e-3||j===i||locked(e,j))return;e.w[j]=old[i].map(([k,x])=>[map[k],x]);n++});dirty(o);return n}
// Set Reference Poses (measured): acts on deformers. Their present pose becomes the reference and the weights are assigned again from it.
function setRef(names){let n=0;objs.filter(o=>o.env&&o.env.m69).forEach(o=>{const e=o.env,L=e.refs.filter(r=>names.includes(r));if(!L.length)return;const M=A69.pose(e.refs),B=A69.poseBack(e.refs);e.refs.forEach((r,j)=>{if(L.includes(r))e.m69[j]=M[j]});e.back=e.back.map(b=>L.includes(b.n)?B.find(q=>q.n===b.n)||b:b);
  // the assignment uses every deformer's reference pose, not where it stands now
  const keep=e.refs.map(r=>{const d=byName(r);return d&&{d,pos:d.pos,rot:d.rot,scl:d.scl}});e.back.forEach(b=>{const d=byName(b.n);if(d)Object.assign(d,{pos:b.pos,rot:b.rot,scl:b.scl||d.scl})});let W;try{W=A69.weights(o,e.refs,A69.bare(o,()=>ev(o)))}finally{keep.forEach(q=>q&&Object.assign(q.d,{pos:q.pos,rot:q.rot,scl:q.scl}))}
  e.w=e.w.map((w,i)=>locked(e,i)||e.hand&&e.hand.includes(i)?w:W[i]);dirty(o);n++});return n}
// Reassign Locally (LocalAssignFlexEnv, measured): the chosen points are assigned again to the chosen deformers only.
function local(o,ids,names){const e=o.env,J=e.refs.map((n,j)=>names.includes(n)?j:-1).filter(j=>j>=0);if(!J.length)return 0;const W=A69.weights(o,J.map(j=>e.refs[j]),A69.bare(o,()=>ev(o)));ids.forEach(i=>{if(!locked(e,i))e.w[i]=W[i].map(([k,x])=>[J[k],x])});dirty(o);return J.length}
// Modify weights (SIModifyFlexEnvWght, measured): mode 0 sets the weight, 1 adds to it, 2 changes it by a percentage; the others are scaled to fill up to 100
// (only mode 0 can leave them alone).
function modify(o,name,ids,mode,val,norm=true){const e=o.env,j=e.refs.indexOf(name);if(j<0)return 0;ids.forEach(i=>{if(locked(e,i))return;const w=e.w[i]||[],x=(w.find(q=>q[0]===j)||[0,0])[1],v=val/100;let y=mode===1?x+v:mode===2?x*(1+v):v;y=Math.max(0,Math.min(1,y));const rest=w.filter(q=>q[0]!==j),s=rest.reduce((a,q)=>a+q[1],0),nz=norm||mode!==0;
  e.w[i]=[[j,s<1e-12&&nz&&y>0?1:y]].concat(nz&&s>1e-12?rest.map(([k,z])=>[k,z/s*(1-y)]):rest).filter(q=>q[1]>1e-9);(e.hand=e.hand||[]).includes(i)||e.hand.push(i)});dirty(o);return 1}
unv70('Smooth, Mirror and Lock with no points chosen','the measured commands did nothing without points; the menu entries ask for points first');
unv70('weights edited by hand','Softimage keeps hand edits as separate operators above the assignment. AfterImage keeps one weight table: Set Reference Poses leaves hand-edited points alone, and mirroring copies the edited value (there it copied the value below the edit)');

// ================================================================ custom parameter sets
// Measured (a69.custom.*, a70.custom.*, a70.proxy, a71.cust.*, a72.cust.*): name rules, value limits, proxies. A value outside the hard limits is refused.
const fix=n=>{let s=String(n).trim().replace(/[^A-Za-z0-9_]/g,'_');if(/^\d/.test(s))s='_'+s;return s};
const freeN=(b,has)=>{if(!has(b))return b;let i=1;while(has(b+i))i++;return b+i};
const sets=o=>o.cs70||(o.cs70=[]),findSet=(o,n)=>(o.cs70||[]).find(s=>s.name.toLowerCase()===String(n).toLowerCase());
const INT=/^si(U?Int|U?Byte)/i,TY={sidouble:'siDouble',sifloat:'siFloat',siint4:'siInt4',siint2:'siInt2',sibyte:'siByte',siubyte:'siUByte',sibool:'siBool',sistring:'siString'};
const BIG=1.79769313486232e308;
function addSet(o,name){const n=freeN(fix(name||'Custom_parameter_list'),x=>sets(o).some(s=>s.name===x));const s={name:n,params:[]};sets(o).push(s);return s}
function addParam(s,name,type='siDouble',def,min,max,smin,smax){type=TY[String(type).toLowerCase()]||'siDouble';const num=!/Bool|String/.test(type),n=freeN(fix(name),x=>s.params.some(p=>p.s===x));
 if(num){min=min==null?0:+min;max=max==null?1:+max;if(min>max)return null;if(!(+smin||+smax)){smin=min;smax=max}def=def==null||def===''?0:+def;if(INT.test(type))def=Math.trunc(def)}else if(type==='siBool')def=/^(true|1|-1)$/i.test(String(def));else def=String(def==null?'':def);
 const p={s:n,n,type,v:def,min,max,smin,smax};s.params.push(p);return p}
function addProxy(s,ref,prefix){const L=[];const m=String(ref).trim().match(/^(\w+)\.kine\.local\.(pos|rot|scl)([xyz])?$/i);if(!m)return L;const o=byL(m[1]);if(!o)return L;(m[3]?[m[3]]:['x','y','z']).forEach(a=>{const ch=(m[2]+a).toLowerCase(),n=prefix?fix(prefix)+(/_$/.test(prefix)?'':'_')+ch:o.name+'_'+ch;if(s.params.some(p=>p.ref&&p.ref.o===o.name&&p.ref.ch===ch&&p.s===n))return;const h={pos:50,rot:180,scl:0}[ch.slice(0,3)];s.params.push({s:n,n,type:'siDouble',ref:{o:o.name,ch},min:-BIG,max:BIG,smin:h?-h:0,smax:h||2});L.push(n)});return L}
const get=p=>{if(p.ref){const o=byName(p.ref.o);return o?chGet(o,p.ref.ch):0}return p.v};
function set(p,v){if(p.ref){const o=byName(p.ref.o);if(!o)return false;chSet(o,p.ref.ch,+v);dirty(o);return true}if(p.type==='siBool'){p.v=/^(true|1|-1)$/i.test(String(v));return true}if(p.type==='siString'){p.v=String(v);return true}v=+v;if(!isFinite(v)||v<p.min||v>p.max)return false;p.v=INT.test(p.type)?Math.trunc(v):v;return true}
function edit(s,p,d){if(d.s){const n=fix(d.s);if(n!==p.s&&!s.params.some(q=>q.s===n))p.s=n}if(d.n)p.n=d.n;['min','max','smin','smax'].forEach(k=>{if(d[k]!=null&&d[k]!==''&&isFinite(+d[k]))p[k]=+d[k]});if(!p.ref&&typeof p.v==='number')p.v=Math.max(p.min,Math.min(p.max,p.v))}
const lookup=path=>{const m=String(path).match(/^(\w+)\.(\w+)\.(\w+)$/),o=m&&byL(m[1]),s=o&&findSet(o,m[2]),p=s&&s.params.find(q=>q.s.toLowerCase()===m[3].toLowerCase());return p?{o,s,p}:null};
const keyP=(p,f,v)=>{if(p.ref){const o=byName(p.ref.o);A69.setCh(o,{[p.ref.ch]:A69.chK(o,p.ref.ch).filter(k=>k[0]!==f).concat([[f,v]])});return}p.keys=(p.keys||[]).filter(k=>k[0]!==f).concat([[f,v]]).sort((a,b)=>a[0]-b[0])};
const evalKeys=()=>objs.forEach(o=>(o.cs70||[]).forEach(s=>s.params.forEach(p=>{if(!p.ref&&p.keys&&p.keys.length){const x=fcEval(p.keys.map(k=>k[0]),p.keys.map(k=>k[1]),frame);p.v=INT.test(p.type)?Math.trunc(x):x}})));
unv70('integer parameters','3.7 given as a default became 3 and 4.6 set later became 4; negative fractions were not tried');
unv70('changing a parameter\'s type afterwards','the measured attempt was ignored, so the type cannot be edited');

// ================================================================ shapes
// Select Shape Key (measured): the difference between a second object with the same points and this one is stored as "<source>_ShapeKey"; the object does not move.
function shapeFrom(o,src){const A=A69.bare(o,()=>ev(o)),B=ev(src);if(A.length!==B.length)return null;if(!(o.shapes||[]).length)o.rest=o.v.map(p=>p.slice());o.shapes=(o.shapes||[]);const s={name:freeN(src.name+'_ShapeKey',n=>o.shapes.some(q=>q.name===n)),v:o.rest.map((p,i)=>p.map((x,k)=>x+B[i][k]-A[i][k])),w:0};o.shapes.push(s);return s}

// ================================================================ constraints that leave a model
const modelOf=o=>{let q=o,m=null,i=0;while(q&&i++<50){if(q!==o&&O31.isModel(q)){m=q;break}q=q.parent&&byName(q.parent)}return O31.isModel(o)?o:m};
const crossing=()=>{const L=[];objs.forEach(o=>(o.cns||[]).forEach(c=>{const m=modelOf(o);if(m&&(c.refs||[]).some(r=>{const t=byName(r);return t&&modelOf(t)!==m}))L.push({o,c})}));return L};
unv70('Constraints Outside Model Boundaries > Select','the original selects the constraints themselves; AfterImage selects the constrained objects, because a constraint cannot be selected here');
return{fillOmitted,smooth,mirror,setRef,local,modify,locked,addSet,addParam,addProxy,get,set,edit,lookup,keyP,evalKeys,sets,findSet,fix,shapeFrom,modelOf,crossing,byL}})();

{const _r=run;run=function(text){return _r.call(this,A70.fillOmitted(String(text)),...[...arguments].slice(1))}}
{const _s=E66.setEnvW;E66.setEnvW=function(o,i){if(A70.locked(o.env,i))return;const r=_s.apply(this,arguments);(o.env.hand=o.env.hand||[]).includes(i)||o.env.hand.push(i);return r}}
{const _a=applyCns;applyCns=function(){const S=[];objs.forEach(o=>{if(o.cns&&o.cns.some(c=>c.off70)){S.push([o,o.cns]);o.cns=o.cns.filter(c=>!c.off70)}});try{return _a.apply(this,arguments)}finally{S.forEach(([o,L])=>{o.cns=L})}}}
{const _a=applyAnim;applyAnim=function(){A70.evalKeys();return _a.apply(this,arguments)}}
// ---- the sets on the PPG tab
{const _t=tab;tab=function(t){_t.apply(this,arguments);const o=sel,alt=$('#alt');if(t!=='PPG'||!o||!o.cs70||!o.cs70.length||!alt)return;
 o.cs70.forEach(s=>{alt.append(el('b','',s.name));s.params.forEach(p=>{const l=el('label'),b=el('input');l.append(p.n);if(p.type==='siBool'){b.type='checkbox';b.checked=!!A70.get(p);b.onchange=()=>{snap();A70.set(p,b.checked);applyAnim();changed()}}
  else{b.type='text';b.value=String(typeof A70.get(p)==='number'?+A70.get(p).toFixed(4):A70.get(p));b.style.width='60px';b.onchange=()=>{snap();if(!A70.set(p,b.value))say(o.name+'.'+s.name+'.'+p.s+': '+b.value+' is outside '+p.min+' to '+p.max);applyAnim();changed();b.value=String(A70.get(p))}}
  l.append(b);if(p.type!=='siString'&&p.type!=='siBool'){const k=el('button','','Key');k.title='Save a key at the current frame';k.onclick=()=>{snap();A70.keyP(p,frame,+A70.get(p));applyAnim();changed();say('Key at frame '+frame+' on '+o.name+'.'+s.name+'.'+p.s)};l.append(k)}alt.append(l)})})}}

// ================================================================ menus
{const _c=cmd;cmd=function(P,label){const f=menu70(P,label);if(f)return()=>{lastCmd=[P,label];f()};return _c.apply(this,arguments)}}
function menu70(P,label){const n=label.toLowerCase().replace(/[. ]+$/,''),R=re=>re.test(P),A=A70;
 if(R(/Create > Parameter$/)){const last=o=>{const S=A.sets(o);return S[S.length-1]},ps=o=>(o.cs70||[]).flatMap(s=>s.params.map(p=>({s,p}))),pick=(t,L,f)=>L.length===1?f(L[0]):choose(t,L.map(q=>q.s.name+'.'+q.p.s),(_,i)=>f(L[i]));
  if(n==='new custom parameter set')return()=>{if(!need(0))return;const L=sels.slice();ask('New Custom Parameter Set',[['Name','CustomPSet']],([x])=>{snap();const N=L.map(o=>o.name+'.'+A.addSet(o,x||'CustomPSet').name);changed();tab('PPG');say('Added '+N.join(', '))})};
  if(n==='new custom parameter')return()=>{if(!need(0))return;const o=sel;ask('New Custom Parameter',[['Name','ParamName'],['Type (Double, Int4, Bool, String)','Double'],['Default','0'],['Minimum','0'],['Maximum','1']],([a,t,d,lo,hi])=>{snap();const s=last(o)||A.addSet(o,'CustomPSet'),p=A.addParam(s,a||'ParamName','si'+t.replace(/^si/i,''),d,lo,hi);if(!p)return say('New Custom Parameter: the minimum is above the maximum');changed();tab('PPG');say('Added '+o.name+'.'+s.name+'.'+p.s+' (use that name in an expression)')})};
  if(n==='remove custom parameter'||n==='remove proxy parameter')return()=>{if(!need(0))return;const o=sel,L=ps(o).filter(q=>/proxy/.test(n)===!!q.p.ref);if(!L.length)return say(o.name+' has no '+(/proxy/.test(n)?'proxy':'custom')+' parameters');pick(label,L,q=>{snap();q.s.params=q.s.params.filter(p=>p!==q.p);changed();tab('PPG');say('Removed '+o.name+'.'+q.s.name+'.'+q.p.s)})};
  if(n==='edit parameter definition')return()=>{if(!need(0))return;const o=sel,L=ps(o).filter(q=>!q.p.ref);if(!L.length)return say(o.name+' has no custom parameters');pick(label,L,({s,p})=>ask('Edit '+p.s,[['Script name',p.s],['Name',p.n]].concat(typeof p.v==='number'?[['Minimum',p.min],['Maximum',p.max],['Suggested minimum',p.smin],['Suggested maximum',p.smax]]:[]),v=>{snap();A.edit(s,p,{s:v[0],n:v[1],min:v[2],max:v[3],smin:v[4],smax:v[5]});changed();tab('PPG');say('Changed '+o.name+'.'+s.name+'.'+p.s)}))};
  if(n==='new proxy parameter')return()=>{if(!need(0))return;const o=sel,s=last(o)||null,M=MS45.MK||marked();snap();const t=s||A.addSet(o,'CustomPSet'),N=M.flatMap(c=>A.addProxy(t,o.name+'.kine.local.'+c));changed();tab('PPG');say(N.length?'Proxy parameters '+N.join(', ')+' in '+o.name+'.'+t.name:'Those proxy parameters are already in '+t.name)};
  if(n==='new displayinfo from marked parameters')return()=>{if(!need(0))return;const o=sel,M=MS45.MK||marked();snap();const s=A.addSet(o,'DisplayInfoMarkedParams');M.forEach(c=>A.addProxy(s,o.name+'.kine.local.'+c));changed();tab('PPG');say('Added '+o.name+'.'+s.name+' with '+M.join(', '))}}
 if(R(/Create > Path$/)&&n==='set trajectory')return()=>{const c=sels.find(o=>o.kind==='crvlist'),L=sels.filter(o=>o!==c);if(!c||!L.length)return say('Set Trajectory: select the object and a curve (Shift-click), then choose this again');L.forEach(o=>run('ApplyCns "Trajectory", "'+o.name+'", "'+c.name+'"'));say(L.map(o=>o.name).join(', ')+' run along '+c.name+', one curve segment each frame, from frame 1')};
 if(R(/Biped Tags$/)){const t={'center of gravity':'CenterOfGravity','left foot':'LeftFoot','right foot':'RightFoot'}[n];if(t)return()=>{if(!need(0))return;snap();sels.forEach(o=>{if(!A.findSet(o,t))A.addSet(o,t)});changed();say('Tagged '+sels.map(o=>o.name).join(', ')+' as '+t)}}
 if(R(/Constraints Outside Model Boundaries$/))return()=>{const L=A.crossing();if(!L.length)return say('No constraint leaves its model');if(n==='select'){setSel([...new Set(L.map(q=>q.o))]);changed();return say('Selected the '+sels.length+' object(s) with a constraint to something outside their model')}snap();L.forEach(({o,c})=>{if(n==='remove')o.cns=o.cns.filter(x=>x!==c);else if(n==='deactivate')c.off70=true;else delete c.off70});applyCns();changed();say(label+': '+L.length+' constraint(s) that leave a model')};
 if(R(/Deform > Shape$/)&&n==='select shape key')return()=>{const[a,b]=sels;if(!a||!b||sels.length!==2)return say('Select Shape Key: select the object to receive the shape, then (Shift-click) the object that has it');snap();const s=A.shapeFrom(a,b);if(!s)return say('Select Shape Key: '+a.name+' and '+b.name+' do not have the same number of points');changed();say('Stored '+s.name+' on '+a.name+' (its weight is 0; Apply Shape Key uses it)')};
 if(R(/Tools > Plot$/)&&n==='constrained transforms')return()=>{const L=sels.filter(o=>(o.cns||[]).length);if(!L.length)return say('Plot Constrained Transforms: nothing selected is constrained');const D=o=>{const s=new Set();o.cns.forEach(c=>(/Orientation|Direction/.test(c.t)?['rot']:/Scaling/.test(c.t)?['scl']:/Pose|Symmetry/.test(c.t)?['pos','rot','scl']:['pos']).forEach(g=>s.add(g)));return CH.filter(c=>s.has(c.slice(0,3)))},[a,b]=range();ask('Plot '+label,[['Start frame',a],['End frame',b],['Step',1]],v=>{const[x,y,s]=v.map(Number);if(!(y>=x)||!(s>0))return say('Plot: the end frame must not be before the start frame');snap();const keep=L.map(o=>({o,keys:cp(o.keys||null),kch:cp(o.kch||null),cns:o.cns,expr:cp(o.expr||null)}));A69.plot(L,D,x,y,s);const act=A69.storeAction(L,D,2,'plot',false);keep.forEach(k=>{['keys','kch','expr'].forEach(q=>{if(k[q])k.o[q]=k[q];else delete k.o[q]});k.o.cns=k.cns});applyAnim();applyCns();changed();say(act?'Plotted '+L.map(o=>o.name).join(', ')+' to the action '+act.name+'; the constraints stay':'Nothing was plotted')})};
 if(R(/Deform > Envelope$/)){const en=()=>sels.find(q=>q.env&&q.env.m69),pts=f=>()=>{const o=en();if(!o)return say(label+': select an enveloped object');const ids=sel===o?cverts():new Set();if(!ids.size)return say(label+': choose the points first');snap();const m=f(o,ids);changed();say(m)};
  if(sels.some(q=>q.env&&!q.env.m69))return null;
  if(n==='set reference poses')return()=>{const N=sels.map(o=>o.name);if(!objs.some(o=>o.env&&o.env.refs.some(r=>N.includes(r))))return say('Set Reference Poses: select deformers of an envelope');snap();A.setRef(N);changed();say('The present pose of '+N.join(', ')+' is now the reference pose; the weights were assigned again')};
  if(n==='smooth envelope weights')return pts((o,ids)=>{A.smooth(o,ids);return'Smoothed the weights of '+ids.size+' point(s) of '+o.name});
  if(n==='mirror weights')return pts((o,ids)=>'Mirrored the weights of '+A.mirror(o,ids,o.env.plane||0)+' point(s) of '+o.name+' across '+['YZ','XZ','XY'][o.env.plane||0]);
  if(n==='create symmetry mapping template')return()=>{const o=en();if(!o)return say(label+': select an enveloped object');choose('Symmetry plane',['YZ','XZ','XY'],(_,i)=>{snap();o.env.plane=i;changed();say('Mirror Weights on '+o.name+' uses the '+['YZ','XZ','XY'][i]+' plane')})};
  if(n==='lock weights'||n==='unlock weights')return pts((o,ids)=>{const s=new Set(o.env.plock||[]);ids.forEach(i=>n[0]==='l'?s.add(i):s.delete(i));o.env.plock=[...s];return(n[0]==='l'?'Locked':'Unlocked')+' the weights of '+ids.size+' point(s) of '+o.name});
  if(n==='clear weight locks')return()=>{const o=en();if(!o)return say(label+': select an enveloped object');snap();o.env.plock=[];changed();say('Weight locks cleared on '+o.name)};
  if(n==='reassign locally')return pts((o,ids)=>{const N=o.env.refs.slice();A.local(o,ids,N);return'Reassigned '+ids.size+' point(s) of '+o.name+' to their two nearest deformers'})}
 return null}
// ================================================================ script commands, added to those of engine69
{const L=s=>s?String(s).split(',').map(A70.byL).filter(Boolean):sels.slice(),pn=s=>{const m=String(s||'').match(/^(\w+)\.pnt\[([\d,\s-]+)\]$/),ids=new Set();if(m)m[2].split(',').forEach(q=>{const[a,b]=q.split('-').map(Number);for(let i=a;i<=(b==null?a:b);i++)ids.add(i)});return{o:m&&A70.byL(m[1]),ids}},own=s=>{const o=A70.byL(String(s||'').split('.')[0]);return o&&o.env&&o.env.m69?o:null},C=A69.C;
 const done=(m)=>{changed();return m},setOf=s=>{const m=String(s).split('.'),o=A70.byL(m[0]);return o&&m[1]?{o,s:A70.findSet(o,m[1])}:{}};
 Object.assign(C,{sismoothenvwght:a=>{const o=own(a[0]),p=pn(a[1]);if(!o||!p.ids.size)return'SISmoothEnvWght: points are needed';snap();A70.smooth(o,p.ids);return done('Smoothed')},
  simodifyflexenvwght:a=>{const o=own(a[0]),p=pn(a[2]);if(!o)return'no envelope';snap();A70.modify(o,a[1],p.ids,a[3]||0,a[4]??100,a[5]!==false);return done('Weights changed')},
  localassignflexenv:a=>{const p=pn(a[0]),[m,d]=String(a[1]||'').split(';'),o=own(m);if(!o||!d)return'LocalAssignFlexEnv: "object;deformers" is needed';snap();A70.local(o,p.ids,L(d).map(x=>x.name));return done('Assigned locally')},
  resetflexenvptsassignment:a=>{const p=pn(a[0]);if(!p.o||!p.o.env)return'no envelope';snap();p.ids.forEach(i=>p.o.env.w[i]=[]);dirty(p.o);return done('Points released')},
  setenveloperefposes:a=>{snap();const n=A70.setRef(L(a[0]).map(o=>o.name));return done(n?'Reference poses set':'Nothing changed: name the deformers')},
  lockenvelopepointweights:a=>{const o=own(a[0]),p=pn(a[1]);if(!o)return'no envelope';snap();const s=new Set(o.env.plock||[]);p.ids.forEach(i=>a[2]===false?s.delete(i):s.add(i));o.env.plock=[...s];return done('Locks changed')},
  clearenvelopeweightlocks:a=>{const o=own(a[0]);if(!o)return'no envelope';snap();o.env.plock=[];return done('Locks cleared')},
  createsymmetrymappingtemplate:a=>{const o=L(a[0]).find(q=>q.env);if(!o)return'no envelope';o.env.plane=a[2]||0;return'Mirror plane set'},symenvweight:a=>{const o=own(a[0]),p=pn(a[1]);if(!o)return'no envelope';snap();A70.mirror(o,p.ids,o.env.plane||0);return done('Mirrored')},
  selectdeformersfromenvelope:a=>{const o=L(a[0]).find(q=>q.env);if(!o)return'no envelope';setSel(o.env.refs.map(byName).filter(Boolean));return done('Deformers selected')},
  siaddcustomparameter:a=>{const{s}=setOf(a[0]);if(!s)return'SIAddCustomParameter: no such parameter set';snap();const p=A70.addParam(s,a[1]||'ParamName',a[2],a[3],a[4],a[5],a[8],a[9]);return done(p?'Added '+s.name+'.'+p.s:'SIAddCustomParameter: invalid limits')},
  removecustomparam:a=>{const q=A70.lookup(a[0]);if(!q||q.p.ref)return'RemoveCustomParam: not a custom parameter';snap();q.s.params=q.s.params.filter(p=>p!==q.p);return done('Removed')},
  editparameterdefinition:a=>{const q=A70.lookup(a[0]);if(!q)return'no such parameter';snap();A70.edit(q.s,q.p,{n:a[1],min:a[3],max:a[4],smin:a[5],smax:a[6],s:a[7]});return done('Changed')},
  addproxyparam:a=>{const{s}=setOf(a[0]);if(!s)return'AddProxyParam: no such parameter set';snap();const n=A70.addProxy(s,a[1],a[2]);return done('Proxies: '+(n.join(', ')||'none'))},
  tagobject:a=>{snap();L(a[0]).forEach(o=>{if(!A70.findSet(o,a[1]||'Tag'))A70.addSet(o,a[1]||'Tag')});return done('Tagged')},
  selectshapekey:a=>{const o=L(a[0])[0],q=A70.byL(a[1]);if(!o||!q)return'two objects are needed';snap();const s=A70.shapeFrom(o,q);return done(s?'Stored '+s.name:'different numbers of points')},
  selectexternalconstraints:()=>{cmd('Animate > Create > Character > Constraints Outside Model Boundaries','Select')();return'Selected'},activateexternalconstraints:()=>{A70.crossing().forEach(q=>delete q.c.off70);applyCns();return done('Activated')},deactivateexternalconstraints:()=>{A70.crossing().forEach(q=>q.c.off70=true);applyCns();return done('Deactivated')},removeexternalconstraints:()=>{A70.crossing().forEach(q=>q.o.cns=q.o.cns.filter(c=>c!==q.c));return done('Removed')}});
 const _r=run;run=function(text){const t=String(text).trim();let m=t.match(/^(?:Set\s+\w+\s*=\s*)?AddProp\s*\(?\s*"Custom_parameter_list"\s*(?:,\s*"([^"]*)")?\s*(?:,[^,]*)?(?:,\s*"([^"]*)")?/i);
  if(m){snap();const N=L(m[1]).map(o=>o.name+'.'+A70.addSet(o,m[2]).name);changed();return say('Added '+N.join(', '))}
  m=t.match(/^(SetValue|GetValue|SaveKey)\s*\(?\s*"(\w+\.\w+\.\w+)"\s*(?:,\s*([^,)]*))?(?:,\s*([^,)]*))?/i);const q=m&&A70.lookup(m[2]);
  if(q){const w=m[1].toLowerCase(),u=s=>String(s==null?'':s).trim().replace(/^"|"$/g,'');if(w==='getvalue'){const v=A70.get(q.p);say(m[2]+' = '+v);return v}snap();if(w==='savekey'){A70.keyP(q.p,m[3]?+u(m[3]):frame,m[4]?+u(m[4]):+A70.get(q.p));applyAnim();changed();return say('Key saved on '+m[2])}const k=A70.set(q.p,u(m[3]));applyAnim();changed();return say(k?m[2]+' = '+A70.get(q.p):'SetValue: '+u(m[3])+' is outside the limits of '+m[2])}
  m=t.match(/^DeleteObj\s+"(\w+)\.(\w+)"$/i);if(m&&A70.byL(m[1])&&A70.findSet(A70.byL(m[1]),m[2])){const o=A70.byL(m[1]),s=A70.findSet(o,m[2]);snap();o.cs70=o.cs70.filter(x=>x!==s);changed();return say('Deleted '+m[1]+'.'+m[2])}
  if(/^DeleteObj\s+"\w+\.\w+\.\w+"$/i.test(t)&&A70.lookup(t.match(/"([^"]+)"/)[1]))return say('DeleteObj: a single parameter cannot be deleted this way (use RemoveCustomParam)');
  return _r.apply(this,arguments)}}
