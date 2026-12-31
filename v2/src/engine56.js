
// ================================================================ engine56: the material library after the k54 measurements (golden/softimage-results22.txt, workspace a56). Hand-written.
// Measured k54.mat.lib.unassign: a material no object uses any more stays in DefaultLib (UsedBy 0): after Phong on the cube and UnAssign the
// library is Scene_Material:1, Material:0; a new Lambert material on the cube is then named Material1 (the kept Material's name is taken), and
// the library lists Scene_Material, Material, Material1 in the order they were made. Was (engine54): an unused material vanished and its name
// was reused.
// Measured k54.mat.rename: renaming the material two objects share (SetValue ...Material.Name "Shiny") renames it for both (Shiny used by 2);
// the library keeps one entry. Already so in engine54 (no change).
// k54.ogl.*: Material.CurrentUV read "none" in every state (two and three projections, after ShowNext/PreviousOGLProjection), so the
// measurement does not tell which projection is current: CurrentUV follows the material's texture, and these materials had none. engine54's
// rule (first projection until Ctrl+] / Ctrl+[) stays, still NOT measured.
// AfterImage keeps a material on the objects that use it (engine41). A material that loses its last user is now kept in a list on an object
// (o.kept56), so it goes with the scene into undo / redo and a new scene starts empty. Each material gets a creation number (n56) that sets
// the library's order. Not measured: deleting that object drops the kept material with it (Softimage keeps it).
const E56={};
E56.all=()=>{const L=[];objs.forEach(o=>{if(o.mat41)L.push(o.mat41);(o.kept56||[]).forEach(m=>L.push(m))});return L};
E56.next=()=>E56.all().reduce((n,m)=>Math.max(n,m.n56||0),0)+1;
E54.lib=()=>{const L=[],seen=new Set([E41.SCENEMAT.name]);E56.all().forEach(m=>{if(!seen.has(m.name)){seen.add(m.name);L.push(m)}});
 L.sort((a,b)=>(a.n56||1e9)-(b.n56||1e9));return [E41.SCENEMAT].concat(L)};
// names already in the library (used or not) are taken
E41.matName=()=>{const used=new Set(E54.lib().map(m=>m.name));let n='Material',i=0;while(used.has(n))n='Material'+(++i);return n};
// run a change; materials that had users before and have none after are kept (on the first object of the change, else the first object)
E56.keeping=(list,fn)=>function(){const before=E54.lib().filter(m=>!m.lib).map(m=>({...m})),r=fn.apply(this,arguments);
 const now=new Set(E56.all().map(m=>m.name)),lost=before.filter(m=>!now.has(m.name));
 if(lost.length){const o=(list(arguments)||[]).find(q=>objs.includes(q))||objs[0];if(o){o.kept56=o.kept56||[];lost.forEach(m=>o.kept56.push(m))}}
 objs.forEach(o=>{if(o.mat41&&!o.mat41.n56)o.mat41.n56=E56.next()});
 // a kept material that is in use again leaves the kept list
 objs.forEach(o=>{if(o.kept56){o.kept56=o.kept56.filter(m=>!objs.some(q=>q.mat41&&q.mat41.name===m.name));if(!o.kept56.length)delete o.kept56}});return r};
// new materials get their creation number (one number per new name, in the order made)
{const _n=E41.newMat;E41.newMat=E56.keeping(a=>a[0],function(list,key){const before=new Set(E56.all().map(m=>m.name)),r=_n.apply(this,arguments);
 list.forEach(o=>{if(o.mat41&&!before.has(o.mat41.name)&&!o.mat41.n56)o.mat41.n56=E56.next()});return r})}
{const _m=E41.makeLocal;E41.makeLocal=E56.keeping(a=>a[0],function(list){const r=_m.apply(this,arguments);list.forEach(o=>{if(o.mat41&&!o.mat41.n56)o.mat41.n56=E56.next()});return r})}
E41.unassignMat=E56.keeping(a=>a[0],E41.unassignMat);
E41.assignMat=E56.keeping(a=>a[1],E41.assignMat);
E54.assign=E56.keeping(a=>a[1],E54.assign);
// a rename reaches the kept copies too
{const _r=E54.renameMat;E54.renameMat=function(old,nw){const r=_r.apply(this,arguments);if(r&&r!==old)objs.forEach(o=>(o.kept56||[]).forEach(m=>{if(m.name===old)m.name=r}));return r}}
