
// engine45: object pivots (the Pivot tab of the Local Transform: kine.local.pivotactive, pposx..z, protx..z, psclx..z, pivotcompactive,
// pcposx..z, pcrotx..z, pcsclx..z) and marking sets (Create Marking Set, Activate Marking Set, Set Branch Key Using Marking Set).
// Sources: the Softimage 2014 user guide pages "Local Transform Property Editor" (Pivot tab: the pivot's scaling, rotation and position are offsets
// from the centre; Compensation is worked out so the object does not move when the pivot changes; Active: local scaling and rotation are
// interpreted about the pivot, and switching it does not make the object jump; Key Pos / Rot / Scl key the pivot and compensation values with
// constant interpolation), "Working with Object Pivots", the SDK pages SavePivotKey (its example: SetValue cube.kine.local.pposx/pposy, then
// SavePivotKey and a rotation about the pivot, rolling a cube) and TranslatePivot ("only the pivot's local position and its compensation values
// are affected"), "Keying Marked Parameters" (Keying with Marking Sets: one set per object, called MarkingSet, replaced when made again; Activate
// marks its parameters; Set Branch Key searches the selected objects and all their children for marking sets and keys every one), the SDK pages
// CreateMarkingSet / ActivateMarkingSet / SetKeyUsingMarkingSet (Branch default true), the parameter list of kine.local measured in
// softimage-results8 (cap33.kine), and k40.xfo.remove in softimage-results12 (CreateTransformGroup's group turns about the selection's
// bounding-box centre while the null sits at the origin).
// The guide gives no formula for the pivot. This file uses:  local(x) = pos + C( Pv( R S Pv^-1(x) ) ),  Pv = T(ppos) R(prot) S(pscl),
// C = T(pcpos) R(pcrot) S(pcscl): the pivot pose is the fixed point of the rotation and scaling, the compensation sits outside it, and pos is
// outermost. Changing the pivot with Compensate Pivot on solves C again so the object stays where it is (for a pivot position change this
// is exact: pcpos += (I - R S)(old ppos - new ppos); with the SDK example it makes the cube roll edge over edge). AfterImage draws shear-free
// transforms: when a pivot rotation or scaling together with non-uniform scaling gives a sheared result the shear is dropped (UNV45).
const UNV45={};const unv45=(k,why)=>{UNV45[k]=why;if(typeof unv40==='function')unv40(k,why)};
const PV45=(()=>{
const G3=['pos','rot','scl'],PN=['ppos','prot','pscl','pcpos','pcrot','pcscl'];
const DEF=()=>({active:true,comp:true,ppos:[0,0,0],prot:[0,0,0],pscl:[1,1,1],pcpos:[0,0,0],pcrot:[0,0,0],pcscl:[1,1,1]});
const dg=s=>[[s[0],0,0],[0,s[1],0],[0,0,s[2]]],inv=s=>s.map(x=>Math.abs(x)<1e-12?1:1/x);
const isDef=P=>P.ppos.every(x=>x===0)&&P.prot.every(x=>x===0)&&P.pscl.every(x=>x===1)&&P.pcpos.every(x=>x===0)&&P.pcrot.every(x=>x===0)&&P.pcscl.every(x=>x===1);
const act=o=>!!(o&&o.piv45&&o.piv45.active!==false&&!isDef(o.piv45));
const get=o=>{if(!o.piv45)o.piv45=DEF();return o.piv45};
// the sandwich Pv R S Pv^-1: linear part B and its translation w (both in the space the compensation acts on)
function sandwich(P,rot,scl){const Rp=R20(P.prot),B=mm20(mm20(mm20(Rp,dg(P.pscl)),mm20(R20(rot),dg(scl))),mm20(dg(inv(P.pscl)),tr20(Rp)));
 const Bp=mv20(B,P.ppos);return{B,w:P.ppos.map((x,k)=>x-Bp[k])}}
// the whole local transform as an affine map {A, t}
function affine(o,P=o.piv45,pos=o.pos,rot=o.rot,scl=o.scl){const{B,w}=sandwich(P,rot,scl),L=mm20(R20(P.pcrot),dg(P.pcscl)),Lw=mv20(L,w);
 return{A:mm20(L,B),t:pos.map((x,k)=>x+P.pcpos[k]+Lw[k])}}
// shear-free split of a linear map: rotation columns by Gram-Schmidt, scaling along them (the shear, if any, is dropped)
function split(A){const c=k=>[A[0][k],A[1][k],A[2][k]],a0=c(0),a1=c(1),a2=c(2),s0=Math.hypot(...a0)||1e-12,x=a0.map(q=>q/s0),d=dot20(x,a1),
 y1=a1.map((q,k)=>q-d*x[k]),s1=Math.hypot(...y1)||1e-12,y=y1.map(q=>q/s1),z=crs20(x,y),s2=dot20(z,a2);return{M:fromCols20(x,y,z),scl:[s0,s1,s2]}}
// the local transform an object without a pivot would need to sit where this one sits
function eff(o){const{A,t}=affine(o),s=split(A);return{pos:t,rot:eul20(s.M,o.rot),scl:s.scl.map(cl20),M:s.M}}
// from effective local values (any of pos / M / scl) back to the object's own values; pos is the last to be solved, so leaving it out keeps
// the object's local position (it then turns about its pivot)
function setFromEff(o,E){const P=o.piv45,Rp=R20(P.prot),Rc=R20(P.pcrot);
 if(E.M)o.rot=eul20(mm20(mm20(tr20(Rp),mm20(tr20(Rc),E.M)),Rp),o.rot);
 if(E.scl)o.scl=E.scl.map((x,k)=>dv20(x,P.pcscl[k]*1));
 if(E.pos){const t0=affine(o,P,[0,0,0]).t;o.pos=E.pos.map((x,k)=>cl20(x-t0[k]))}}
// set the pivot (any of ppos / prot / pscl); with Compensate Pivot on the compensation is solved again so the object does not move
function set(o,np,noComp){const P=get(o),old=affine(o),N={...P};['ppos','prot','pscl'].forEach(k=>{if(np[k])N[k]=np[k].slice()});
 if(P.comp!==false&&!noComp&&P.active!==false){const{B,w}=sandwich(N,o.rot,o.scl),Bi=inv3(B),Lc=mm20(old.A,Bi),s=split(Lc),Lw=mv20(Lc,w);
  N.pcrot=eul20(s.M,P.pcrot);N.pcscl=s.scl.map(cl20);N.pcpos=old.t.map((x,k)=>cl20(x-o.pos[k]-Lw[k]))}
 o.piv45=N;if(typeof dirty==='function')dirty(o)}
function inv3(m){const[a,b,c]=m[0],[d,e,f]=m[1],[g,h,i]=m[2],A=e*i-f*h,B=-(d*i-f*g),C=d*h-e*g,D=a*A+b*B+c*C||1e-12;
 return[[A/D,-(b*i-c*h)/D,(b*f-c*e)/D],[B/D,(a*i-c*g)/D,-(a*f-c*d)/D],[C/D,-(a*h-b*g)/D,(a*e-b*d)/D]]}
// Active on/off: the object does not jump, its local values take up the difference
function setActive(o,on){const P=get(o);if((P.active!==false)===!!on)return;const E=gx20(o);P.active=!!on;setG20(o,E);if(typeof dirty==='function')dirty(o)}
// Reset Pivot: the pivot back to the centre (compensated like any pivot change)
function reset(o){set(o,{ppos:[0,0,0],prot:[0,0,0],pscl:[1,1,1]})}
// the pivot's place in the world
function world45(o){const P=o.piv45||DEF(),p0=P.ppos,c=mv20(mm20(R20(P.pcrot),dg(P.pcscl)),p0).map((x,k)=>x+P.pcpos[k]+o.pos[k]);
 const par=par20(o),G=par?gx20(par):{pos:[0,0,0],M:I20(),scl:[1,1,1]};
 let q=c;if(o.np34){const T=o.np34,R=R20(T.rot);q=mv20(R,q.map((x,k)=>x*T.scl[k])).map((x,k)=>x+T.pos[k])}
 return mv20(G.M,q.map((x,k)=>x*G.scl[k])).map((x,k)=>x+G.pos[k])}
// TranslatePivot: put the pivot at a global position (only the pivot position and its compensation change)
function toWorld(o,wp){const par=par20(o),G=par?gx20(par):{pos:[0,0,0],M:I20(),scl:[1,1,1]};let q=mv20(tr20(G.M),wp.map((x,k)=>x-G.pos[k])).map((x,k)=>dv20(x,G.scl[k]));
 if(o.np34){const T=o.np34;q=mv20(tr20(R20(T.rot)),q.map((x,k)=>x-T.pos[k])).map((x,k)=>dv20(x,T.scl[k]))}
 const P=get(o),L=mm20(R20(P.pcrot),dg(P.pcscl)),loc=mv20(inv3(L),q.map((x,k)=>x-o.pos[k]-P.pcpos[k]));set(o,{ppos:loc.map(cl20)})}
// ---- pivot keys: SavePivotKey keys a pivot pose and its compensation (Pos: ppos+pcpos, Rot: prot+pcrot, Scl: pscl+pcscl) at the frame,
//      constant interpolation: playback holds each value from its key until the next one (before the first key, the first key's value)
const KG={pos:['ppos','pcpos'],rot:['prot','pcrot'],scl:['pscl','pcscl']};
function saveKey(list,grp,f){const gs=grp==='all'?['pos','rot','scl']:[grp];let n=0;list.forEach(o=>{const P=get(o);o.pk45=o.pk45||{};
  gs.forEach(g=>KG[g].forEach(p=>{(o.pk45[p]=o.pk45[p]||{})[f]=P[p].slice();n++}))});return n}
function evalKeys(o,f){if(!o.pk45)return;const P=get(o);for(const p in o.pk45){const ks=Object.keys(o.pk45[p]).map(Number).sort((a,b)=>a-b);if(!ks.length)continue;
  let k=ks[0];ks.forEach(x=>{if(x<=f)k=x});P[p]=o.pk45[p][k].slice()}}
return{act,eff,setFromEff,set,setActive,reset,world:world45,toWorld,saveKey,evalKeys,affine,split,DEF,PN,KG,get}})();

// ---- the transform: everything that reads an object's global transform goes through gx20, so the pivot is folded in there (objects with no
//      pivot, or one at its defaults, are untouched)
{const _gx=gx20;gx20=function(o,d){if(!PV45.act(o))return _gx.apply(this,arguments);const E=PV45.eff(o);return _gx({...o,pos:E.pos,rot:E.rot,scl:E.scl,piv45:null},d)}}
// setting a global pose: the earlier code works out the local values an object without a pivot would need; they are turned back into this
// object's own values. A rotation or scaling with no new position keeps the local position, so the object turns about its pivot.
{const _s=setG20;setG20=function(o,g){if(!PV45.act(o)||!g)return _s.apply(this,arguments);const E=PV45.eff(o),st={...o,pos:E.pos,rot:E.rot,scl:E.scl,piv45:null};
 _s(st,g);const T={};if(g.M)T.M=R20(st.rot);if(g.scl)T.scl=st.scl;if(g.pos)T.pos=st.pos;PV45.setFromEff(o,T)}}
// playback: the pivot keys
{const _a=applyAnim;applyAnim=function(){const r=_a.apply(this,arguments);objs.forEach(o=>{if(o.pk45)PV45.evalKeys(o,frame)});return r}}
// the tool's centre for one selected object is its pivot (Softimage: the object pivot is the default pivot for manipulation)
{const _p=pivot;pivot=function(){if(sel&&comp==='object'&&sels.length===1&&PV45.act(sel))return PV45.world(sel);return _p.apply(this,arguments)}}

// ---- Create Transform Group: the new null keeps its place at its parent's origin (engine43) and its pivot goes to the centre of the
//      selection's bounding box (k40.xfo.remove: the group turned about (1,0,1))
function bbox45(L){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],add=p=>p.forEach((x,k)=>{lo[k]=Math.min(lo[k],x);hi[k]=Math.max(hi[k],x)});
 L.forEach(o=>{const W=world(o),P=typeof ev==='function'?ev(o):o.v;if(P&&P.length)P.forEach(p=>add(W(p)));else add(W([0,0,0]))});return lo[0]>hi[0]?null:lo.map((x,k)=>(x+hi[k])/2)}
{const _x=xfoGroup40;xfoGroup40=function(){const L=sels.filter(o=>o.kind!=='group'),before=objs.length;const r=_x.apply(this,arguments);
 const g=objs.length>before?objs[objs.length-1]:null;if(g&&g.xfo40&&L.length){const c=bbox45(L);if(c){PV45.toWorld(g,c);changed();
  say('Created Transform Group '+g.name+' (pivot at the selection\'s bounding-box centre '+c.map(x=>+x.toFixed(4)).join(', ')+')')}}return r}}
unv45('Transform group pivot','measured (k40.xfo.remove): the group turns about the selection\'s bounding-box centre; whether the box takes in the selected objects\' children (and deformed points) is not measured: AfterImage uses the selected objects\' own drawn points');

// ---- scripts: SetValue on the pivot parameters (compensated, as the SavePivotKey example needs), SavePivotKey, TranslatePivot, ResetPivot
{const _r=run;run=function(text){const t=String(text).trim(),w=(t.match(/^\w+/)||[''])[0].toLowerCase(),strs=[...t.matchAll(/"([^"]*)"/g)].map(m=>m[1]),
  nums=t.replace(/"[^"]*"/g,'').split(',').slice(1).map(s=>s.trim()).filter(s=>s!==''&&isFinite(+s)).map(Number),byN=n=>objs.find(q=>q.name.toLowerCase()===String(n).toLowerCase());
 if(w==='setvalue'){const m=(strs[0]||'').toLowerCase().match(/^(\w+)\.kine\.local\.(pivotactive|pivotcompactive|(p|pc)(pos|rot|scl)([xyz]))$/),o=m&&byN(m[1]);
  if(o){const v=nums.length?nums[0]:/true/i.test(t.split(',').slice(1).join(','))?1:0;snap();const P=PV45.get(o);
   if(m[2]==='pivotactive')PV45.setActive(o,!!v);else if(m[2]==='pivotcompactive')P.comp=!!v;
   else{const k=m[3]+m[4],i='xyz'.indexOf(m[5]);if(m[3]==='p'){const a=P[k].slice();a[i]=v;PV45.set(o,{[k]:a})}else P[k][i]=v}
   changed();return say(t)}}
 if(w==='savepivotkey'){const L=strs[0]?strs[0].split(',').map(byN).filter(Boolean):sels.slice(),ty=(t.split(',')[1]||'').trim().toLowerCase(),f=nums.length>1?Math.round(nums[1]):frame,
   g={sitrn:'pos',sirot:'rot',siscl:'scl',sisrt:'all'}[ty]||'all';if(!L.length)return say('SavePivotKey: nothing to key');snap();PV45.saveKey(L,g,f);applyAnim();changed();return say('Pivot key at frame '+f+' on '+L.map(o=>o.name).join(', '))}
 if(w==='translatepivot'){const L=strs[0]?strs[0].split(',').map(byN).filter(Boolean):sels.slice(),p=[0,1,2].map(k=>nums[k]||0);if(!L.length)return say('TranslatePivot: nothing selected');snap();L.forEach(o=>PV45.toWorld(o,p));changed();return say(t)}
 if(w==='resetpivot'){const L=strs[0]?strs[0].split(',').map(byN).filter(Boolean):sels.slice();snap();L.forEach(o=>PV45.reset(o));changed();return say(t)}
 return _r.apply(this,arguments)}}

// ---- Save Pivot Key on Pos / Rot / Scl (Num2 / Num5 / Num8)
function pivKey45(g){if(!sels.length)return say('Save Pivot Key: select an object');snap();PV45.saveKey(sels,g,frame);applyAnim();changed();
 say('Pivot key ('+PV45.KG[g].map(p=>p+'x/y/z').join(', ')+', constant) at frame '+frame+' on '+sels.map(o=>o.name).join(', '))}
K40('XSI','Save Pivot Key on Pos',()=>pivKey45('pos'));K40('XSI','Save Pivot Key on Rot',()=>pivKey45('rot'));K40('XSI','Save Pivot Key on Scl',()=>pivKey45('scl'));
unv45('Pivot formula','the guide gives no formula: AfterImage uses pos + Compensation( Pivot( R S Pivot^-1 ) ) (see engine45); a pivot rotation with non-uniform scaling would shear, which AfterImage drops; next_tests_45 measures it');
unv45('SetValue on pposx etc.','compensated like the Pivot tool (the SDK SavePivotKey example rolls a cube by setting pposx/pposy between rotations); not measured');

// ================================================================ marking sets
// AfterImage's marked parameters are those of the active transform tool (engine5 marked()). Activate Marking Set marks the set's parameters
// instead, until a transform tool is chosen again (Softimage marks a tool's parameters when the tool is activated). With such a marking, Save Key
// (K) keys only the marked parameters, as Softimage's default Save Key preference (Key Marked Parameters) does.
const MS45=(()=>{
let MK=null;   // channels marked by Activate Marking Set, or null (then the tool's)
const now=()=>MK?MK.slice():marked().slice();
const branch=L=>{const out=[],seen=new Set();const go=o=>{if(!o||seen.has(o))return;seen.add(o);out.push(o);objs.filter(c=>c.parent===o.name&&c!==o).forEach(go)};L.forEach(go);return out};
function show(){const i=[...document.querySelectorAll('input.rec')].find(x=>x.title==='Marked Parameter');if(i)i.value=now().join(',')}
function create(L=sels){if(!L.length){say('Create Marking Set: select objects');return 0}snap();const m=now();L.forEach(o=>{o.ms45=m.slice();o.props=o.props||[];if(!o.props.includes('MarkingSet'))o.props.push('MarkingSet')});
 changed();say('Marking set ('+m.join(', ')+') on '+L.map(o=>o.name).join(', '));return L.length}
function activate(L=sels){const S=L.filter(o=>o.ms45);if(!S.length){say('Activate Marking Set: no marking set on the selection');return 0}
 MK=[...new Set(S.flatMap(o=>o.ms45))];show();say('Marked '+MK.join(', ')+' (from the marking set of '+S.map(o=>o.name).join(', ')+')');return MK.length}
// key the given channels of one object at frame f; the other channels keep their curves (engine36 per-channel keys)
function keyCh(o,chs,f){const had=!!(o.keys&&Object.keys(o.keys).length),kch=o.kch;o.keys=o.keys||{};
 if(!o.keys[f]){const fs=Object.keys(o.keys).map(Number).sort((a,b)=>a-b),at=k=>fs.length?[0,1,2].map(i=>fcEval(fs,fs.map(q=>o.keys[q][k][i]),f,o.interp,o.extrap)):o[k].slice();o.keys[f]={pos:at('pos'),rot:at('rot'),scl:at('scl')}}
 chs.forEach(c=>{o.keys[f][c.slice(0,3)]['xyz'.indexOf(c[3])]=o[c.slice(0,3)]['xyz'.indexOf(c[3])]});
 if(!had||kch){o.kch=o.kch||{};chs.forEach(c=>{const l=o.kch[c]=o.kch[c]||[];if(!l.includes(f))l.push(f);l.sort((a,b)=>a-b)})}}
function keyWith(L=sels,br=true){const T=(br?branch(L):L).filter(o=>o.ms45&&o.ms45.length);if(!T.length){say('Set Key Using Marking Set: no marking set on the selection'+(br?' or below it':''));return 0}
 snap();const f=frame;T.forEach(o=>keyCh(o,o.ms45,f));applyAnim();changed();say('Key at frame '+f+' from the marking sets of '+T.map(o=>o.name+' ('+o.ms45.join(',')+')').join(', '));return T.length}
function clear(){MK=null;show()}
return{now,create,activate,keyWith,keyCh,clear,branch,get MK(){return MK},set MK(v){MK=v;show()}}})();
{const _st=setTool;setTool=function(t){if(['t','r','s'].includes(t))MS45.clear();return _st.apply(this,arguments)}}
// Save Key (K) with a marking from a marking set keys only the marked parameters
{const _k=setKey;setKey=function(quiet){if(!MS45.MK||!sels.length)return _k.apply(this,arguments);snap();const f=frame;sels.forEach(o=>MS45.keyCh(o,MS45.MK,f));applyAnim();
 if(!quiet)say('Key set at frame '+f+' on the marked parameters ('+MS45.MK.join(', ')+') of '+sels.map(o=>o.name).join(', '));draw()}}
K40('XSI','Create Marking Set',()=>MS45.create());K40('XSI','Activate Marking Set',()=>MS45.activate());K40('XSI','Set Branch Key Using Marking Set',()=>MS45.keyWith(sels,true));
unv45('Activate Marking Set on an object with no set','the guide does not say; AfterImage leaves the marking as it was (next_tests_45 measures it)');
unv45('Marking set contents','AfterImage marks whole transform channels (posx..sclz); a set holds the marking current when it was made, which is the active transform tool\'s unless a set was activated');
