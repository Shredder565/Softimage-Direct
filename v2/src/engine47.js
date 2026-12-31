
// engine47: engine45's pivots and marking sets corrected by the k45 measurements (golden/softimage-results14.txt, dialogs14.txt; tests from
// next_tests_45.py, compared by cmp47/compare47.py).
// Pivots - what the measurements showed:
//  * The pivot ROTATION turns the rotation's axes: the object's rotation acts as Rp R Rp^-1 (k45.piv.prot.rotate: protz 45, a script Rotate of
//    30 about Y gives a global rotation of exactly 30 about Y and a local rotation of 22.2077, 20.7048, 4.1066 = Rp^-1 Ry(30) Rp).
//    The object's SCALING is not turned by it (k45.piv.prot.nonuniform: scaling 2,1,1 with proty 45 keeps the global matrix diag(2,1,1)), and
//    the pivot SCALING does not scale or shear the object either (k45.piv.pscl: global matrix a pure 30-degree rotation). engine45 put both
//    inside the sandwich Pv (R S) Pv^-1, which sheared; now the object's linear part is  Compensation x (Rp R Rp^-1) x S.
//  * Where the centre goes still follows the whole pivot pose, scaling included: k45.piv.pscl (psclx 2, pposx 4, rotate 30 Z) puts the centre at
//    (0.5359, -1, 0) = ppos - Sp R Sp^-1 ppos (without psclx it would be at y -2). So the translation keeps engine45's sandwich.
//  * The pivot position is an offset in the object's own frame: TranslatePivot to a global point stores ppos = the point in the object's frame
//    (k45.piv.translatepivot: cube at 1,0,0 turned 90 Z, pivot to 3,2,1 -> ppos 2,-2,1, pcpos 0,4,0). engine45 stored it in the parent's frame.
//  * SetValue on pposx/pposy compensates (k45.piv.setpos.rotated: pcposx -8, the cube stays), unless pivotcompactive is off (k45.piv.nocomp: the
//    cube jumps to 8,0,0): as engine45 did. Switching pivotactive off moves the difference into the local position (k45.piv.active.off): as before.
//  * SavePivotKey with no type keys the SCALING pivot (k45.pkey.noargs: psclx..z and pcsclx..z animated). Keys are constant (interp=1): as before.
//  * CreateTransformGroup: the group sits at its parent's origin but with NO global rotation (k45.xfo.pivot.rotatedparent: parent turned 90 Y,
//    group global rotation 0, local -90 Y); its pivot is the centre of the bounding box of the selected objects' own points (children are left
//    out: k45.xfo.pivot.child gives 0,0,0 with a child at 20), a null counting as its centre (k45.xfo.pivot.nulls: -1,3,1), stored like
//    TranslatePivot (rotatedparent: ppos 0,0,-3, pcpos 3,0,3).
// Marking sets:
//  * ActivateMarkingSet on objects with no marking set leaves NOTHING marked (k45.ms.activate.none: GetMarking empty); then K keys nothing.
//  * CreateMarkingSet on objects that already have one asks first (dialogs14: modal "Create Marking Set": "There are already marking sets on the
//    selection. This will reset them. Continue?" Yes/No); its Reset argument False appends instead (k45.ms.replace: cube_posx then cube_posx,
//    cube_sclx) and does not ask.
//  * Scripts: SetMarking, CreateMarkingSet [objs][, reset], ActivateMarkingSet [objs], SetKeyUsingMarkingSet [objs][, branch] (k45.ms.*).
{const dg=s=>[[s[0],0,0],[0,s[1],0],[0,0,s[2]]],inv=s=>s.map(x=>Math.abs(x)<1e-12?1:1/x);
 const inv3=m=>{const[a,b,c]=m[0],[d,e,f]=m[1],[g,h,i]=m[2],A=e*i-f*h,B=-(d*i-f*g),C=d*h-e*g,D=a*A+b*B+c*C||1e-12;
  return[[A/D,-(b*i-c*h)/D,(b*f-c*e)/D],[B/D,(a*i-c*g)/D,-(a*f-c*d)/D],[C/D,-(a*h-b*g)/D,(a*e-b*d)/D]]};
 // the centre's offset: the whole pivot pose (position, rotation, scaling) around R S
 const offs=(P,rot,scl)=>{const Rp=R20(P.prot),B=mm20(mm20(mm20(Rp,dg(P.pscl)),mm20(R20(rot),dg(scl))),mm20(dg(inv(P.pscl)),tr20(Rp))),Bp=mv20(B,P.ppos);return P.ppos.map((x,k)=>x-Bp[k])};
 // the object's own linear part: the rotation turned by the pivot rotation, then the object's scaling
 const lin=(P,rot,scl)=>{const Rp=R20(P.prot);return mm20(mm20(mm20(Rp,R20(rot)),tr20(Rp)),dg(scl))};
 const affine=(o,P=o.piv45,pos=o.pos)=>{const L=mm20(R20(P.pcrot),dg(P.pcscl)),Lw=mv20(L,offs(P,o.rot,o.scl));return{A:mm20(L,lin(P,o.rot,o.scl)),t:pos.map((x,k)=>x+P.pcpos[k]+Lw[k])}};
 PV45.affine=affine;
 PV45.eff=function(o){const{A,t}=affine(o),s=PV45.split(A);return{pos:t,rot:eul20(s.M,o.rot),scl:s.scl.map(cl20),M:s.M}};
 PV45.setFromEff=function(o,E){const P=o.piv45,Rp=R20(P.prot),Rc=R20(P.pcrot);
  if(E.M)o.rot=eul20(mm20(mm20(tr20(Rp),mm20(tr20(Rc),E.M)),Rp),o.rot);
  if(E.scl)o.scl=E.scl.map((x,k)=>dv20(x,P.pcscl[k]));
  if(E.pos){const t0=affine(o,P,[0,0,0]).t;o.pos=E.pos.map((x,k)=>cl20(x-t0[k]))}};
 // a new pivot pose; with Compensate Pivot on (and the pivot active) the compensation is solved so the object does not move
 PV45.set=function(o,np,noComp){const P=PV45.get(o),old=affine(o),N={...P};['ppos','prot','pscl'].forEach(k=>{if(np[k])N[k]=np[k].slice()});
  if(P.comp!==false&&!noComp&&P.active!==false){const Lc=mm20(old.A,inv3(lin(N,o.rot,o.scl))),s=PV45.split(Lc),Lw=mv20(Lc,offs(N,o.rot,o.scl));
   N.pcrot=eul20(s.M,P.pcrot);N.pcscl=s.scl.map(cl20);N.pcpos=old.t.map((x,k)=>cl20(x-o.pos[k]-Lw[k]))}
  o.piv45=N;if(typeof dirty==='function')dirty(o)};
 PV45.reset=o=>PV45.set(o,{ppos:[0,0,0],prot:[0,0,0],pscl:[1,1,1]});
 // TranslatePivot: the global point in the object's own frame becomes the pivot position
 PV45.toWorld=function(o,wp){PV45.get(o);const q=unworld20(o)(wp);PV45.set(o,{ppos:q.map(x=>cl20(+x.toFixed(10)))})};
 // where the pivot is in the world: the fixed point of the pivot pose, pos + C(ppos) in the parent's frame
 PV45.world=function(o){const P=o.piv45||PV45.DEF(),c=mv20(mm20(R20(P.pcrot),dg(P.pcscl)),P.ppos).map((x,k)=>x+P.pcpos[k]+o.pos[k]),par=par20(o),G=par?gx20(par):{pos:[0,0,0],M:I20(),scl:[1,1,1]};
  let q=c;if(o.np34){const T=o.np34;q=mv20(R20(T.rot),q.map((x,k)=>x*T.scl[k])).map((x,k)=>x+T.pos[k])}
  return mv20(G.M,q.map((x,k)=>x*G.scl[k])).map((x,k)=>x+G.pos[k])}}
// the transform group: no global rotation, pivot at the box centre of the selected objects' own points, stored like TranslatePivot
{const _x=xfoGroup40;xfoGroup40=function(){const L=sels.filter(o=>o.kind!=='group'),before=objs.length;const r=_x.apply(this,arguments);
 const g=objs.length>before?objs[objs.length-1]:null;if(g&&g.xfo40&&L.length){const kidG=objs.filter(c=>c.parent===g.name).map(c=>[c,gx20(c)]);
  delete g.piv45;setG20(g,{M:I20()});kidG.forEach(([c,G])=>setG20(c,G));const c=bbox45(L);if(c)PV45.toWorld(g,c);changed()}return r}}
delete UNV45['Transform group pivot'];if(typeof UNV40==='object')delete UNV40['Transform group pivot'];
delete UNV45['Pivot formula'];if(typeof UNV40==='object')delete UNV40['Pivot formula'];
delete UNV45['SetValue on pposx etc.'];if(typeof UNV40==='object')delete UNV40['SetValue on pposx etc.'];
delete UNV45['Activate Marking Set on an object with no set'];if(typeof UNV40==='object')delete UNV40['Activate Marking Set on an object with no set'];
unv45('Pivot rotation with pivot scaling','measured apart (k45.piv.prot.*, k45.piv.pscl); together, the order Rp Sp in the centre\'s offset is assumed');
unv45('TranslatePivot on a scaled object','the point is taken into the object\'s frame with its scaling divided out; measured only unscaled (k45.piv.translatepivot)');

// ---- marking sets
const MS47={src:null};   // where the marking came from: 'set' (Activate Marking Set: GetMarking reads "MarkingSet"), 'script' (SetMarking) or null
{const _a=MS45.activate;MS45.activate=function(L=sels){const r=_a.call(this,L);if(!r){MS45.MK=[];MS47.src=null;say('Activate Marking Set: no marking set on the selection; nothing is marked now')}else MS47.src='set';return r}}
{const _c=MS45.clear;MS45.clear=function(){MS47.src=null;return _c.apply(this,arguments)}}
{const _c=MS45.create;MS45.create=function(L=sels,reset=true,noAsk){if(!reset){if(!L.length)return 0;snap();const m=MS45.now();L.forEach(o=>{o.ms45=[...new Set([...(o.ms45||[]),...m])];o.props=o.props||[];if(!o.props.includes('MarkingSet'))o.props.push('MarkingSet')});
  changed();say('Marking set of '+L.map(o=>o.name).join(', ')+' now '+L.map(o=>o.ms45.join(',')).join(' / '));return L.length}
 if(!noAsk&&L.some(o=>o.ms45)){const b=E36.msgBox('Create Marking Set','There are already marking sets on the selection. This will reset them. Continue?',['Yes','No']),y=[...b.querySelectorAll('button')].find(x=>x.textContent==='Yes'),list=L.slice();
  if(y)y.addEventListener('click',()=>_c.call(this,list));return 0}
 return _c.call(this,L)}}
// Save Key with nothing marked keys nothing (SaveKey "fails if no argument is specified and no parameters are marked")
{const _k=setKey;setKey=function(quiet){if(MS45.MK&&!MS45.MK.length&&sels.length)return say('Save Key: no parameters are marked');return _k.apply(this,arguments)}}
{const _r=run;run=function(text){const t=String(text).trim(),w=(t.match(/^\w+/)||[''])[0].toLowerCase(),strs=[...t.matchAll(/"([^"]*)"/g)].map(m=>m[1]),rest=t.replace(/"[^"]*"/g,'""').split(',').slice(1).map(s=>s.trim()),
  byN=n=>objs.find(q=>q.name.toLowerCase()===String(n).trim().toLowerCase()),list=()=>strs[0]?strs[0].split(',').map(byN).filter(Boolean):sels.slice(),flag=(i,d)=>rest[i]==null||rest[i]===''?d:!/^(false|0)$/i.test(rest[i]);
 if(w==='savepivotkey'&&!rest.length)return _r.call(this,'SavePivotKey "'+sels.map(o=>o.name).join(',')+'", siScl');
 if(w==='setmarking'){const chs=(strs[0]||'').split(',').map(s=>s.trim().toLowerCase().replace(/^.*\.kine\.local\./,'').replace(/^kine\.local\./,'')).filter(c=>/^(pos|rot|scl)[xyz]$/.test(c));
  MS45.MK=chs;MS47.src='script';return say('Marked '+chs.join(', '))}
 if(w==='createmarkingset')return MS45.create(list(),flag(0,true));
 if(w==='activatemarkingset')return MS45.activate(list());
 if(w==='setkeyusingmarkingset')return MS45.keyWith(list(),flag(0,true));
 return _r.apply(this,arguments)}}
// Rotate by script in Local / Parent mode turns the object's EFFECTIVE rotation (Rp R Rp^-1): k45.piv.prot.rotate (protz 45, Rotate 0,30,0
// relative, siLocal) ends with a global rotation of exactly 30 about Y and the local rotation 22.2077, 20.7048, 4.1066; the position stays.
{const _x=xformObj20;xformObj20=function(o,op,v,abs,ref){if(op!=='rotate'||abs||!PV45.act(o)||!(ref==='Local'||ref==='Par'))return _x.apply(this,arguments);
 const E=PV45.eff(o),Rd=R20(v.map(x=>x==null?0:x)),M=ref==='Local'?mm20(E.M,Rd):mm20(Rd,E.M);PV45.setFromEff(o,{M})}}
