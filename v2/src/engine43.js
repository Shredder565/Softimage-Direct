// engine43: follow-ups from the k40 measurements (golden/softimage-results12.txt).
// - CreateTransformGroup (k40.xfo.*): the transfogroup null is NOT put at the bounding-box centre: it sits at its parent's origin (local
//   transform identity) - under the objects' common parent when they share one (k40.xfo.sharedparent: parent "null", global 0,5,0 = the null),
//   otherwise under the scene root at the world origin (k40.xfo.two, .mixedparents). The children keep their global transforms (so, for a shared
//   parent, their local ones too). A second group is "transfogroup1"; the new group is selected.
// - Texture supports (k40.texsup.*): only the selection's supports change; Toggle twice and Hide then Unhide give them back: as engine40 did.
// - Rename (k40.rename.*): a used name gets a number (cone -> cone1), a space or a dot becomes "_": as engine40 did.
// - The "Sequence ..." transport keys (k40.seq.*, Transport 1) leave the frame where it is in a scene with no camera-sequencer shot, while the
//   same command with Transport 0 goes to frame 1. AfterImage has no camera sequencer, so these keys stay unbound (binding them to nothing would
//   not be a working command).
xfoGroup40=function(){if(!need(0))return;const L=sels.filter(o=>o.kind!=='group');if(!L.length)return say('Create Transform Group: select objects');
 const ps=[...new Set(L.map(o=>o.parent||null))],par=ps.length===1&&ps[0]?objs.find(x=>x.name===ps[0]):null;snap();
 const n={kind:'null',name:uniq('transfogroup'),v:[],f:[],pos:[0,0,0],rot:[0,0,0],scl:[1,1,1],stack:[],xfo40:1};objs.push(n);if(par)n.parent=par.name;
 L.forEach(o=>parent20(o,n));setSel([n]);changed();
 say('Created Transform Group '+n.name+' at the origin of '+(par?par.name:'the scene root')+' with '+L.map(o=>o.name).join(', '))};
unv40('Create Transform Group','measured (k40.xfo.*): the null sits at its parent\'s origin, under the objects\' common parent if they share one, else under the scene root');
delete UNV40['Explorer Rename'];unv40('Explorer Rename','measured (k40.rename.*): cone -> cone1 when cone is used; "my box" -> my_box, "a.b" -> a_b. A used name that ends in digits (cone7 taken) is not measured');
unv40('Sequence transport keys','measured (k40.seq.*): with Transport 1 and no camera-sequencer shot the frame does not move; left unbound');
