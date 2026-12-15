// ---------------------------------------------------------------- main window panels, laid out as Softimage 2015's default Model layout
// Sources (read from the install, see panels.json): mcp.dll dialogs 9200/9400/10000/9500/346/9700/9800 with their region lists, captions
// and tooltips, mcp.dll menus 201-204, 219, 293, 353, 356, 470, 482, 483, 10002-10006; toolbarobj.dll menu 204; vm.dll menu 272;
// viewcontrol.dll menus 101/102; objectview.dll menu 202; XSI.exe menus 128/344; layouts/default.xsily; toolbars/PanelSwitcher.xsitb;
// Dictionary/en/XSIMCP.dict and XSIVIEWCONTROL.dict for tooltips.
// Every entry is shown. Entries AfterImage can carry out get a handler (amber dot in menus); the rest are italic "recorded only".
(()=>{
const H30={},PFX=['MCP ','Playback Panel','Animation Panel','View Letter','View Camera','View Show','View Display','Panel Switcher'];
const own=P=>typeof P==='string'&&PFX.some(p=>P.startsWith(p));
const key30=(P,l)=>P+' > '+String(l).replace(/^✓ /,'');
const _cmd30=cmd;cmd=function(P,label){if(own(P))return H30[key30(P,label)]||null;
  if(P==='File'&&FILE30[label])return FILE30[label]();if(/^File > (Import|Export)$/.test(P)&&/^Obj File/.test(label))return _cmd30('File',P.endsWith('Import')?'Import Insertion Point':'Export Insertion Point');
  return _cmd30.apply(this,arguments)};
const reg=(P,l,f)=>{H30[P+' > '+l]=f};
const flag=(P,items)=>items.map(it=>it===0?0:Array.isArray(it)?[it[0],flag(P+' > '+it[0],it[1])]:[it,cmd(P,it)?1:0]);
let ctx30=null;const BIND30=[]; // wire() (run once the page is built) sets the bottom-row and view-header handlers; these run after it
{const _w=wire;wire=function(){const r=_w.apply(this,arguments);BIND30.forEach(f=>f());return r}} // viewport a view menu was opened from
function open30(P,items,x,y){closeAll();popup(flag(P,items),x,y,0,P);const p=pops[0];
  [...p.querySelectorAll('div')].forEach(d=>{if(/^TITLE:/.test(d.textContent)){d.textContent=d.textContent.slice(6);d.className='';d.dataset.title='1';d.style.cssText='font-weight:bold;opacity:.75;pointer-events:none';d.onclick=null}});
  if(y+p.offsetHeight>innerHeight)p.style.top=Math.max(0,innerHeight-p.offsetHeight)+'px';return p}
const at=(b,P,items,right)=>{const r=b.getBoundingClientRect();return open30(P,items,right?r.right+1:r.left,right?r.top:r.bottom+1)};
const btn=t=>[...document.querySelectorAll('#right button')].find(b=>b.textContent===t);
const press=t=>()=>{const b=btn(t);if(b)b.click()};
const tip=(b,t)=>{if(b)b.title=t;return b};
const mk=(t,title,cls)=>{const b=el('button',cls||'',t);if(title)b.title=title;return b};
const recB=(t,title)=>{const b=mk(t,title,'rec');return b};
const delegate=(paths,l)=>{for(const p of paths){const f=_cmd30(p,l);if(f)return f}return null};

// ---------------------------------------------------------------- component helpers for the Select menu
const nbrs=o=>{const N=o.v.map(()=>new Set());edges(o).forEach(([a,b])=>{N[a].add(b);N[b].add(a)});return N};
const ekey=(a,b)=>a<b?a+'_'+b:b+'_'+a;
function compSet(kind,pts){const o=sel,E=edges(o),out=new Set();
  if(kind==='point')pts.forEach(i=>out.add(i));else if(kind==='edge')E.forEach(([a,b],i)=>{if(pts.has(a)||pts.has(b))out.add(i)});else o.f.forEach((l,i)=>{if(l.some(p=>pts.has(p)))out.add(i)});return out}
function setCS(kind,set,msg){comp=kind;setComp();cs.clear();set.forEach(i=>cs.add(i));draw();say(msg+': '+cs.size+' '+kind+(cs.size===1?'':'s')+' selected on '+sel.name)}
const needComp=()=>{if(!need(1))return 0;if(comp==='object'||!cs.size){say('Select some points, edges or polygons first');return 0}return 1};
function grow(){if(!needComp())return;const o=sel,N=nbrs(o),pts=cverts();if(comp==='point'){const s=new Set(cs);cs.forEach(i=>N[i].forEach(j=>s.add(j)));return setCS('point',s,'Grow Selection')}
  const s=compSet(comp,pts);cs.forEach(i=>s.add(i));setCS(comp,s,'Grow Selection')}
function shrink(){if(!needComp())return;const o=sel,N=nbrs(o),E=edges(o),s=new Set();
  if(comp==='point')cs.forEach(i=>{if([...N[i]].every(j=>cs.has(j)))s.add(i)});
  else if(comp==='polygon')cs.forEach(fi=>{const pts=new Set(o.f[fi]);if(o.f.every((l,k)=>!l.some(p=>pts.has(p))||cs.has(k)))s.add(fi)});
  else cs.forEach(ei=>{const[a,b]=E[ei];if(E.every(([c,d],k)=>!(c===a||c===b||d===a||d===b)||cs.has(k)))s.add(ei)});
  setCS(comp,s,'Shrink Selection')}
function adjacent(kind){if(!needComp())return;const pts=cverts();setCS(kind,compSet(kind,pts),'Select Adjacent')}
function nSided(t){if(!need(1))return;const s=new Set();sel.f.forEach((l,i)=>{if(t===5?l.length>=5:l.length===t)s.add(i)});setCS('polygon',s,'Select n-Sided Polygons')}
function island(){if(!needComp())return;if(comp!=='polygon')return say('Island From Selection works on a polygon selection');const o=sel,s=new Set(cs),todo=[...cs];
  while(todo.length){const f=todo.pop(),pts=new Set(o.f[f]);o.f.forEach((l,k)=>{if(!s.has(k)&&l.some(p=>pts.has(p))){s.add(k);todo.push(k)}})}setCS('polygon',s,'Island From Selection')}
function outline(){if(!needComp())return;if(comp!=='polygon')return say('Select Polygon Outlines works on a polygon selection');const o=sel,n=new Map();
  cs.forEach(fi=>{const l=o.f[fi];l.forEach((a,i)=>{const k=ekey(a,l[(i+1)%l.length]);n.set(k,(n.get(k)||0)+1)})});
  const s=new Set();edges(o).forEach(([a,b],i)=>{if(n.get(ekey(a,b))===1)s.add(i)});setCS('edge',s,'Select Polygon Outlines')}
function allComps(){const o=sel;return comp==='point'?o.v.map((_,i)=>i):comp==='edge'?edges(o).map((_,i)=>i):o.f.map((_,i)=>i)}
const visible=()=>objs.filter(o=>!o.hidden);
const desc=o=>{const out=[];const go=p=>kids(p).forEach(k=>{if(!out.includes(k)){out.push(k);go(k)}});go(o);return out};
const rootOf=o=>{let r=o,n=0;while(r.parent&&n++<50){const p=objs.find(x=>x.name===r.parent);if(!p)break;r=p}return r};
const pickSel=(l,msg)=>{setSel(l);changed();say(msg+': '+(sels.length?sels.map(o=>o.name).join(', '):'nothing'))};
const clickComp=t=>()=>{const b=[...document.querySelectorAll('[data-grp=comp]')].find(x=>x.textContent===t);if(b)b.click()};
// Select menu (mcp.dll menu 201)
[['Tools > Rectangle',()=>{setTool('select');say('Rectangle selection: click or drag a box in a view')}],
 ['Modes > Object',clickComp('Object')],['Modes > Point',clickComp('Point')],['Modes > Edge',clickComp('Edge')],['Modes > Polygon',clickComp('Polygon')],
 ['Grow Selection',grow],['Shrink Selection',shrink],['Select Polygon Outlines',outline],['Island From Selection',island],
 ['Select Adjacent > Points',()=>adjacent('point')],['Select Adjacent > Edges',()=>adjacent('edge')],['Select Adjacent > Polygons',()=>adjacent('polygon')],
 ['Select n-Sided Polygons > Triangles',()=>nSided(3)],['Select n-Sided Polygons > Quads',()=>nSided(4)],['Select n-Sided Polygons > Five Sides or more',()=>nSided(5)],
 ['Select All Objects',()=>pickSel(visible(),'Select All Objects')],
 ['Select Branch',()=>{if(!need(0))return;pickSel([...new Set(sels.flatMap(o=>[o,...desc(o)]))],'Select Branch')}],
 ['Select Tree',()=>{if(!need(0))return;pickSel([...new Set(sels.map(rootOf).flatMap(o=>[o,...desc(o)]))],'Select Tree')}],
 ['Select Child Nodes',()=>{if(!need(0))return;const l=[...new Set(sels.flatMap(kids))];if(!l.length)return say(sel.name+' has no children');pickSel(l,'Select Child Nodes')}],
 ['Select Members/Components',()=>selGroup()],
 ['Select All Using Filter',()=>{if(comp==='object'||!sel)return pickSel(visible(),'Select All Using Filter (objects)');setCS(comp,new Set(allComps()),'Select All Using Filter')}],
 ['Invert Using Filter',()=>{if(comp==='object'||!sel)return pickSel(visible().filter(o=>!sels.includes(o)),'Invert Using Filter (objects)');setCS(comp,new Set(allComps().filter(i=>!cs.has(i))),'Invert Using Filter')}],
 ['Deselect All',()=>{cs.clear();pickSel([],'Deselect All')}],
 ['Deselect All Using Filter',()=>{if(comp!=='object'&&cs.size){cs.clear();draw();return say('Deselected all '+comp+'s')}pickSel([],'Deselect All Using Filter')}],
].forEach(([l,f])=>reg('MCP Select',l,f));
// additional filter (menu 356), siblings (menu 470), Explore (menu 353)
reg('MCP Filter','Edge',()=>{addF.textContent='Edge';clickComp('Edge')()});
const sibs=o=>objs.filter(x=>(x.parent||null)===(o.parent||null)&&!x.hidden);
function sibling(d){if(!need(0))return;const l=sibs(sel),i=l.indexOf(sel),n=d==='first'?l[0]:d==='last'?l[l.length-1]:l[(i+(d>0?1:l.length-1))%l.length];pickSel([n],d==='first'?'First sibling':d==='last'?'Last sibling':d>0?'Next sibling':'Previous sibling')}
reg('MCP Sibling','Select First Sibling',()=>sibling('first'));reg('MCP Sibling','Select Last Sibling',()=>sibling('last'));
reg('MCP Sibling','Same Type of Objects',()=>{if(!need(0))return;pickSel(visible().filter(o=>o.kind===sel.kind),'Same type of objects ('+sel.kind+')')});
reg('MCP Explore','Layers',()=>tab('KP/L'));

// ---------------------------------------------------------------- Transform menu (mcp.dll menu 204)
const hasV=o=>o.v&&o.v.length&&(isMesh(o)||o.kind==='crvlist'||o.kind==='surfmsh');
function eachT(msg,fn){if(!need(0))return;snap();const done=[],skip=[];sels.forEach(o=>{const r=fn(o);(r===false?skip:done).push(o.name)});changed();if(typeof fields==='function')fields();
  say(msg+(done.length?': '+done.join(', '):'')+(skip.length?' (left alone: '+skip.join(', ')+')':''))}
const resetK=k=>o=>{o[k]=k==='scl'?[1,1,1]:[0,0,0]};
const frz=(o,how)=>{if(!hasV(o)||(o.stack&&o.stack.length)||kids(o).length)return false;const R=rotM(o),S=o.scl,t=o.pos;
  o.v=o.v.map(p=>{const s=[p[0]*S[0],p[1]*S[1],p[2]*S[2]];if(how==='scl')return s;if(how==='rot'){const q=R(s);return[q[0]/S[0],q[1]/S[1],q[2]/S[2]]}
    if(how==='pos'){const d=toLocal(o,t);return[p[0]+d[0],p[1]+d[1],p[2]+d[2]]}const q=R(s);return[q[0]+t[0],q[1]+t[1],q[2]+t[2]]});
  if(how==='scl'||how==='all')o.scl=[1,1,1];if(how==='rot'||how==='all')o.rot=[0,0,0];if(how==='pos'||how==='all')o.pos=[0,0,0];dirty(o)};
const centre=(o,c)=>{if(!hasV(o)||(o.stack&&o.stack.length))return false;const R=rotM(o),w=R([c[0]*o.scl[0],c[1]*o.scl[1],c[2]*o.scl[2]]);o.pos=o.pos.map((x,k)=>x+w[k]);o.v=o.v.map(p=>p.map((x,k)=>x-c[k]));kids(o).forEach(k=>{k.pos=k.pos.map((x,i)=>x-c[i])});dirty(o)};
[['Reset All Transforms',()=>eachT('Reset all transforms',o=>{o.pos=[0,0,0];o.rot=[0,0,0];o.scl=[1,1,1]})],
 ['Reset Scaling',()=>eachT('Reset scaling',resetK('scl'))],['Reset Rotation',()=>eachT('Reset rotation',resetK('rot'))],['Reset Translation',()=>eachT('Reset translation',resetK('pos'))],
 ['Reset Active Transform',()=>{const k={s:'scl',r:'rot',t:'pos'}[tool];if(!k)return say('Reset Active Transform: pick the s, r or t tool first');eachT('Reset '+{scl:'scaling',rot:'rotation',pos:'translation'}[k],resetK(k))}],
 ['Freeze All Transforms',()=>eachT('Froze all transforms into the points',o=>frz(o,'all'))],['Freeze Scaling',()=>eachT('Froze scaling',o=>frz(o,'scl'))],
 ['Freeze Rotation',()=>eachT('Froze rotation',o=>frz(o,'rot'))],['Freeze Translation',()=>eachT('Froze translation',o=>frz(o,'pos'))],
 ['Set Neutral Pose',delegate(['Create > Skeleton'],'Set Neutral Pose')],['Remove Neutral Pose',delegate(['Create > Skeleton'],'Remove Neutral Pose')],
 ['Move Center to Vertices',()=>eachT('Moved the centre to the vertices',o=>{const ids=o===sel&&comp!=='object'&&cs.size?[...cverts()]:o.v.map((_,i)=>i);if(!o.v||!ids.length)return false;return centre(o,[0,1,2].map(k=>ids.reduce((s,i)=>s+o.v[i][k],0)/ids.length))})],
 ['Move Center to Bounding Box',()=>eachT('Moved the centre to the bounding box',o=>{if(!o.v||!o.v.length)return false;return centre(o,[0,1,2].map(k=>(Math.min(...o.v.map(p=>p[k]))+Math.max(...o.v.map(p=>p[k])))/2))})],
].forEach(([l,f])=>f&&reg('MCP Transform',l,f));
reg('MCP Symmetry','YZ',()=>{const b=btn('Sym');if(b&&!b.classList.contains('on'))b.click();say('Symmetry about the YZ plane (the only plane AfterImage mirrors across)')});

// ---------------------------------------------------------------- Snap menus (mcp.dll menus 10002, 10004-10006)
const tog=t=>()=>press(t)();
reg('MCP Snap','Enable Snapping',tog('ON'));reg('MCP Snap','Target Points > Points',tog('•'));reg('MCP Snap','Target Segments > Curves',tog('~'));reg('MCP Snap','Target Facets > Faces',tog('◇'));
reg('MCP Snap Points','Points',tog('•'));reg('MCP Snap Segments','Curves',tog('~'));reg('MCP Snap Facets','Faces',tog('◇'));

// ---------------------------------------------------------------- Constrain menu (mcp.dll menu 293): the entries of AfterImage's constraint menu
const CNS_NOT=['Pin Object into Position (Toggle)','Chain Up Vector','Chain Preferred Axis'];
(SI30.constrain||[]).forEach(l=>{if(l===0||CNS_NOT.includes(l))return;reg('MCP Constrain',l,()=>{const h=$('#right .h[data-si=Constrain] b');cnsMenu(h);const d=[...pops[0].children].find(x=>x.textContent===l);if(d)d.click();else closeAll()})});

// ---------------------------------------------------------------- Edit menu (mcp.dll menu 203)
const groupsOf30=()=>objs.filter(g=>g.kind==='group');
function addToGroup(){const g=sels.find(o=>o.kind==='group'),m=sels.filter(o=>o.kind!=='group');if(!g||!m.length)return say('Add to Group: select the group and the objects to add');snap();m.forEach(o=>{if(!g.members.includes(o.name))g.members.push(o.name)});changed();say(g.name+' now holds '+g.members.join(', '))}
function removeFromGroup(){const g=sels.filter(o=>o.kind==='group'),m=sels.filter(o=>o.kind!=='group');if(!m.length)return say('Remove from Group: select the objects to take out');const gs=g.length?g:groupsOf30();snap();let n=0;
  gs.forEach(G=>{const b=G.members.length;G.members=G.members.filter(x=>!m.some(o=>o.name===x));n+=b-G.members.length});changed();say(n?'Took '+m.map(o=>o.name).join(', ')+' out of their group':'The selection is in no group')}
function removeGroup(){const g=sels.filter(o=>o.kind==='group');if(!g.length)return say('Remove Group: select the group itself');snap();objs=objs.filter(o=>!g.includes(o));setSel([]);changed();say('Removed '+g.map(o=>o.name).join(', ')+' (its members stay)')}
function info(what){const L=[];const cnt=l=>{const k={};l.forEach(o=>k[o.kind]=(k[o.kind]||0)+1);return Object.entries(k).map(([a,b])=>b+' '+a).join(', ')||'none'};
  if(what==='scene')L.push(objs.length+' objects: '+cnt(objs),'Points '+objs.reduce((s,o)=>s+(o.v||[]).length,0)+', polygons '+objs.reduce((s,o)=>s+(o.f||[]).length,0),'Frame '+frame+', range '+range().join(' to '));
  else if(what==='sel'){if(!sels.length)return say('Info Selection: nothing selected');sels.forEach(o=>L.push(o.name+' ('+o.kind+'): pos '+o.pos.map(x=>+x.toFixed(3)).join(', ')+'  rot '+o.rot.map(x=>+x.toFixed(3)).join(', ')+'  scl '+o.scl.map(x=>+x.toFixed(3)).join(', ')))}
  else{if(!need(0))return;const o=sel,v=ev(o);L.push(o.name+': '+v.length+' points, '+edges(o).length+' edges, '+o.f.length+' polygons',(o.f.length?o.f.reduce((s,l)=>s+l.length-2,0)+' triangles':''),'Operators: '+((o.stack||[]).map(q=>q.k).join(', ')||'none'))}
  helpBox(what==='scene'?'Info Scene':what==='sel'?'Info Selection':'Info Geometry',L.filter(Boolean))}
[['Duplicate/Instantiate > Duplicate Single',()=>dup()],['Duplicate/Instantiate > Duplicate Single without Options',()=>dup()],
 ['Create Group',()=>{if(comp!=='object'){comp='object';setComp()}group()}],['Add to Group',addToGroup],['Remove from Group',removeFromGroup],['Remove Group',removeGroup],
 ['Create Cluster',()=>{if(comp==='object'||!cs.size)return say('Create Cluster: select points, edges or polygons first');group()}],
 ['Operator > Freeze Selected',()=>freeze()],['Operator > Freeze Modeling',press('Freeze M')],
 ['Delete All',()=>{if(!objs.length)return say('The scene is already empty');snap();objs=[];setSel([]);changed();say('Deleted all objects')}],
 ['Delete Selected',()=>del()],['Delete Selected Permanent',()=>del()],
 ['Info Scene...',()=>info('scene')],['Info Selection...',()=>info('sel')],['Info Geometry...',()=>info('geo')],
].forEach(([l,f])=>reg('MCP Edit',l,f));
const MODELP=['Create > Model','Modify > Model','Modify > Model > Set Resolution','Modify > Model > Advanced'];
const walk30=(items,p,fn)=>(items||[]).forEach(it=>{if(it===0)return;if(Array.isArray(it))walk30(it[1],p+' > '+it[0],fn);else fn(p,it)});
walk30(SI30.edit,'MCP Edit',(p,l)=>{if(/ > Model/.test(p)){const f=delegate(MODELP,l)||delegate(MODELP,l.replace(/ To /,' to ').replace(/ to /,' To '));if(f)reg(p,l,f)}});

// ---------------------------------------------------------------- Animation menu (mcp.dll menu 202)
let clip30=null;
const keyFrames=()=>[...new Set(sels.flatMap(o=>Object.keys(o.keys||{}).map(Number)))].sort((a,b)=>a-b);
[['Set Key',()=>setKey()],['Remove Key',()=>removeKey(0)],
 ['Remove Animation > from Transforms',()=>removeKey(1)],['Remove Animation > from All Parameters, Any Animation Type',()=>removeKey(1)],
 ['Copy Animation > from Transforms',()=>{if(!need(0))return;clip30=JSON.parse(JSON.stringify(sel.keys||{}));say('Copied '+Object.keys(clip30).length+' key(s) from '+sel.name)}],
 ['Copy Animation > from All Parameters, Any Animation Type',()=>{if(!need(0))return;clip30=JSON.parse(JSON.stringify(sel.keys||{}));say('Copied '+Object.keys(clip30).length+' key(s) from '+sel.name)}],
 ['Paste Animation > to All Parameters',()=>{if(!clip30)return say('Copy some animation first');if(!need(0))return;snap();sels.forEach(o=>o.keys=JSON.parse(JSON.stringify(clip30)));applyAnim();changed();say('Pasted '+Object.keys(clip30).length+' key(s)')}],
 ['Go To Key > First Key',()=>{const f=keyFrames();if(!f.length)return say('No keys on the selection');setFrame(f[0])}],['Go To Key > Last Key',()=>{const f=keyFrames();if(!f.length)return say('No keys on the selection');setFrame(f[f.length-1])}],
 ['Go To Key > Previous Key',()=>stepKey(-1)],['Go To Key > Next Key',()=>stepKey(1)],
].forEach(([l,f])=>reg('Animation Panel',l,f));
walk30(SI30.animation,'Animation Panel',(p,l)=>{if(H30[p+' > '+l])return;if(/Parameters$/.test(p)||/^Set Expression|^Set Scripted/.test(l)){const f=delegate(['Create > Parameter'],l)||delegate(['Create > Parameter'],l.replace(/\.\.$/,'...'));if(f)reg(p,l,f)}});

// ---------------------------------------------------------------- Playback menu (mcp.dll menu 219)
[['First Frame',()=>setFrame(range()[0])],['Last Frame',()=>setFrame(range()[1])],['Previous Frame',()=>setFrame(frame-1)],['Next Frame',()=>setFrame(frame+1)],
 ['Playback Options...',()=>run('InspectObj "PlayControl"')]].forEach(([l,f])=>reg('Playback Panel',l,f));

// ---------------------------------------------------------------- File menu of the menu bar (XSI.exe menu 344)
const FILE30={'New Scene':()=>()=>{snap();objs=[];setSel([]);SC.actions=[];changed();say('New scene (Edit > Undo brings the old one back)')},
 'Save Backup':()=>()=>dl(SC.project+'_backup.scene.json',sceneData()),'New Project...':()=>_cmd30('File > New','Project...'),'Project Manager...':()=>_cmd30('File','Open Project...'),
 'Keyboard Mapping...':()=>_cmd30('File','Command Mapping...')};

// ---------------------------------------------------------------- the right-hand panel
const sec=name=>[...R.querySelectorAll('.h')].find(h=>h.querySelector('b').textContent===name);
const MENUS={Select:['MCP Select',SI30.select],Transform:['MCP Transform',SI30.transform],Snap:['MCP Snap',SI30.snap],Constrain:['MCP Constrain',SI30.constrain],Edit:['MCP Edit',SI30.edit]};
Object.entries(MENUS).forEach(([n,[P,items]])=>{const h=sec(n);if(!h)return;h.dataset.si=n;const b=h.querySelector('b'),s=h.querySelector('span');b.style.cursor='pointer';b.title=n+' menu';
  h.onclick=null;s.onclick=e=>{e.stopPropagation();const body=h.nextSibling;body.classList.toggle('fold');s.textContent=body.classList.contains('fold')?'▸':'◢'};s.title='Fold';
  b.onclick=e=>{e.stopPropagation();at(b,P,items)}});
// Select panel: dialog 9200
{const body=sec('Select').nextSibling,B=[...body.children],f=t=>B.find(x=>x.textContent===t);
 tip(body.querySelector('.big'),'Select Tool');tip(f('Group'),'Group or Cluster Selection Filter');tip(f('Center'),'Center Selection Filter');tip(f('Object'),'Object Selection Filter');tip(f('Point'),'Point Selection Filter');
 tip(f('Edge'),'Component Selection Filter');tip(f('Polygon'),'Component Selection Filter');tip(f('Explore'),'Pre-filtered Transient Explorer Views');tip(f('Scene'),'Scene Explorer');
 tip(f('Selection'),'Current Selection Explorer.  Right-click to popup menu.');tip(f('Clusters'),'Cluster Explorer of Current Selection');
 const ins=body.querySelectorAll('input');tip(ins[0],'Object Selection');tip(ins[1],'Sub-object Selection');
 const row=el('div');row.style.cssText='grid-column:1/3;display:grid;grid-template-columns:1fr 18px;gap:2px';
 window.addF=mk('','Additional Component or Object Filter');const arrow=mk('◢','Click to select additional filter');
 addF.onclick=e=>{e.stopPropagation();if(addF.textContent==='Edge')return clickComp('Edge')();at(arrow,'MCP Filter',SI30.filter)};arrow.onclick=e=>{e.stopPropagation();at(arrow,'MCP Filter',SI30.filter)};row.append(addF,arrow);f('Polygon').after(row);
 const nav=el('div');nav.style.cssText='grid-column:1/3;display:grid;grid-template-columns:1fr 18px 18px 18px;gap:2px';const sp=el('span');
 const up=mk('▲','Select Parent'),pv=mk('◀','Select Previous Sibling. Right-click to popup menu.'),nx=mk('▶','Select Next Sibling. Right-click to popup menu.');
 up.onclick=e=>{e.stopPropagation();if(!need(0))return;const p=objs.find(x=>x.name===sel.parent);if(!p)return say(sel.name+' has no parent');pickSel([p],'Select Parent')};
 pv.onclick=e=>{e.stopPropagation();sibling(-1)};nx.onclick=e=>{e.stopPropagation();sibling(1)};
 [pv,nx].forEach(b=>b.oncontextmenu=e=>{e.preventDefault();at(b,'MCP Sibling',SI30.sibling)});
 ins[1].after(nav);nav.append(sp,up,pv,nx);
 const ex=f('Explore');ex.addEventListener('click',e=>{e.stopImmediatePropagation();at(ex,'MCP Explore',SI30.explore)},true);
 }
// Transform panel: dialog 9400. Each block reads row by row: field, axis, tool / field, axis, 3-axis / field, axis.
{const X=[...R.querySelectorAll('.xyz')],T={s:['Scale',5017],r:['Rotate',5021],t:['Translate',5025]};
 X.forEach(x=>{const tb=x.querySelector('button'),t=tb.textContent,nm=T[t][0],ins=[...x.querySelectorAll('input')],is=[...x.querySelectorAll('i')];
  tb.title=nm+' Tool';tb.style.cssText='grid-row:1/2;grid-column:3';const three=mk('≡',nm+' Tool with the 3 Axes');three.style.cssText='grid-row:2/4;grid-column:3;font-weight:bold;padding:0';
  three.onclick=e=>{e.stopPropagation();axm=[1,1,1];document.querySelectorAll('.xyz i').forEach(j=>j.classList.remove('off'));setTool(t);say(nm+' Tool with the 3 axes')};
  is.forEach((i,k)=>i.title=nm+' Tool with the '+'XYZ'[k]+'-axis');ins.forEach((n,k)=>n.title=({s:'Scale',r:'Rotation',t:'Translation'})[t]+' '+'XYZ'[k]);
  x.innerHTML='';x.append(ins[0],is[0],tb,ins[1],is[1],three,ins[2],is[2])});
 const tips={Global:'To World Axis',Local:'To Local',View:'To View',Par:'Parent / Object',Ref:'To Other Reference. Right-click to popup menu.',Plane:'To Current Reference Plane. Right-click to popup menu.',COG:'Center Of Geometry',Prop:'Proportional Modeling',Sym:'Symmetry Mode. Right-click to popup menu.'};
 Object.entries(tips).forEach(([k,v])=>{const b=btn(k);tip(b,v)});
 [['Ref','MCP Reference',SI30.reference],['Plane','MCP Reference',SI30.reference],['Sym','MCP Symmetry',SI30.symmetry]].forEach(([k,P,items])=>{const b=btn(k);if(b)b.oncontextmenu=e=>{e.preventDefault();at(b,P,items)}})}
// Snap panel: dialog 10000. Segments and facets were plain buttons whose lit state never changed, so curve/face snapping (engine8) could not be switched on: they are toggles now
['~','◇'].forEach(t=>{const b=btn(t);if(b)b.dataset.tog=''});
[['ON','Enable Snapping (Ctrl modifier)'],['•','Snap to Points','MCP Snap Points','snapPoints'],['~','Snap to Segments','MCP Snap Segments','snapSegments'],['◇','Snap to Facets','MCP Snap Facets','snapFacets'],['#','Snap to Reference Plane']].forEach(([t,ti,P,m])=>{const b=btn(t);tip(b,ti);if(b&&P)b.oncontextmenu=e=>{e.preventDefault();at(b,P,SI30[m])}});
// Constrain panel: dialog 9500. The menu is on the panel title, as in the original.
{const extra=[...R.querySelectorAll('button')].find(b=>b.textContent==='Constrain ▾');if(extra)extra.remove();
 tip(btn('Parent'),'Create Hierarchical Link (Parent Tool)');tip(btn('Cut'),'Cut Hierarchical Link');tip(btn('CnsComp'),'Constraint Compensation');tip(btn('ChldComp'),'Child Transform Compensation')}
// Edit panel: dialog 346 (Freeze, Group, + / -, Freeze M, Immed)
{const body=sec('Edit').nextSibling,B=[...body.children],f=t=>B.find(x=>x.textContent===t);
 tip(f('Freeze'),'Freeze Selected');tip(f('Group'),'Create Cluster or Group');tip(f('Freeze M'),'Freeze Modeling');tip(f('Immed'),'Immediate Mode');
 const g=f('Group'),cell=el('div');cell.style.cssText='display:flex;gap:1px;min-width:0';g.after(cell);cell.append(g);g.style.flex='1';g.style.minWidth='0';
 const pm=el('div');pm.style.cssText='display:flex;flex-direction:column;gap:1px;width:13px;flex:none';const plus=mk('+','Add to Cluster or Group'),minus=mk('−','Remove from Group or Cluster');
 [plus,minus].forEach(b=>b.style.cssText='height:auto;flex:1;padding:0;min-width:0;line-height:8px;font-size:10px');
 plus.onclick=e=>{e.stopPropagation();addToGroup()};minus.onclick=e=>{e.stopPropagation();removeFromGroup()};pm.append(plus,minus);cell.append(pm);
 // the Group caption follows the selection, as the original's Group / Cluster button does
 const cap=()=>{g.textContent=comp==='object'?'Group':'Cluster'};const _sc=setComp;setComp=function(){const r=_sc.apply(this,arguments);cap();return r};
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-grp=comp]'))setTimeout(cap,0)});
 g.addEventListener('click',e=>{if(g.textContent==='Cluster'){e.stopImmediatePropagation();if(!cs.size)return say('Create Cluster: select points, edges or polygons first');group()}},true)}
// MCP / KP/L / PPG
[...document.querySelectorAll('#tabs button')].forEach(b=>b.title={MCP:'Main Command Panel','KP/L':'Keying Panel / Layers',PPG:'Property Editor'}[b.textContent]||'');

// ---------------------------------------------------------------- bottom row: panel switcher, command line, playback panel, animation panel
const bot=$('#bot');{const st=el('style');st.textContent='#bot>*{flex-shrink:0} #bot #cmd{flex:1 1 60px;min-width:60px} #pswitch button{padding:0 3px!important;font-size:11px} #bot #frame{width:44px}';document.head.append(st)}
{const ps=el('div');ps.id='pswitch';ps.style.cssText='display:flex;gap:2px;flex:none';
 const show=(q,msg)=>{const e=$(q);const h=e.style.display==='none';e.style.display=h?'':'none';draw();say(msg+(h?' shown':' hidden'))};
 const PS=[['Menu','Toggle Module Menu',()=>show('#left','Module menu (toolbar)')],['Shelf','Toggle Main Shelf',null],['Range','Toggle TimeRange',()=>show('#range','Time range')],
  ['MCP','Toggle Main Control Panel',()=>show('#right','Main control panel')],['Reset','Reset View Manager',()=>{layout('Four Views');say('View manager reset to four views')}],
  ['Alternate','1UP3DOWN View Manager',null],['Exp','Explorer, ViewB and User',()=>{explorer('Scene');say('Explorer opened (the original also puts it in view A and a User camera in view D)')}],['Tree','ICE Tree, Render Tree, Animation Editor',null]];
 PS.forEach(([t,ti,f])=>{const b=f?mk(t,ti):recB(t,ti);b.style.cssText='padding:0 4px';if(f)b.onclick=e=>{e.stopPropagation();f()};else b.onclick=()=>say(t+': recorded only, nothing in AfterImage uses it yet ('+ti+')');reg('Panel Switcher',t,f||undefined);ps.append(b)});
 bot.prepend(ps);tip($('#cmd'),'Command Line');tip($('#tl'),'Timeline');tip($('#range'),'Timerange')}
{const q=s=>bot.querySelector(s),first=q('[data-t=first]'),back=q('[data-t=back]'),stop=q('[data-t=stop]'),pl=q('[data-t=play]'),fwd=q('[data-t=fwd]'),last=q('[data-t=last]'),fr=$('#frame'),pbm=$('#pbm');
 tip(back,'Previous Frame');tip(fwd,'Next Frame');tip(first,'First Frame');tip(stop,'Stop');tip(pl,'Play Forwards from the Start Frame');tip(last,'Last Frame');tip(fr,'Current Frame');tip(pbm,'Playback menu');
 const rev=mk('◀','Play Backwards from the End Frame','t');rev.onclick=e=>{e.stopPropagation();play(false);if(frame<=range()[0])setFrame(range()[1]);rev.classList.add('on');playing=setInterval(()=>{const[a,b]=range();if(frame<=a){if(loop)setFrame(b);else{play(false)}}else setFrame(frame-1)},33)};
 const _play=play;play=function(on){rev.classList.remove('on');return _play.apply(this,arguments)};
 const lp=mk('↻','Loop','t');lp.classList.toggle('on',loop);lp.onclick=e=>{e.stopPropagation();loop=!loop;lp.classList.toggle('on',loop);say('Loop '+(loop?'on':'off'))};BIND30.push(()=>setTimeout(()=>lp.classList.toggle('on',loop),0));
 const mute=recB('♪','Audio Mute');mute.classList.add('t');mute.onclick=()=>say('Audio Mute: recorded only, AfterImage plays no sound');
 const rt=recB('All','Play All Frames VS. Real-Time Playback');rt.style.width='34px';rt.onclick=()=>say('Play All Frames / Real-Time: recorded only, AfterImage always steps one frame per tick');
 const seq=[pbm,back,fwd,first,rev,stop,pl,last,lp,mute,fr,rt];let a=pbm;seq.slice(1).forEach(x=>{a.after(x);a=x});
 BIND30.push(()=>{pbm.onclick=e=>{e.stopPropagation();at(pbm,'Playback Panel',SI30.playback)}})}
{const anm=$('#anm'),auto=bot.querySelector('[data-tog]'),pk=$('#pk'),nk=$('#nk'),key=$('#key');tip(anm,'Animation menu');tip(auto,'Set Keys When Changing Values (Autokey)');tip(pk,'Previous Key');tip(nk,'Next Key');tip(key,'Set Key on Keyable Parameters');
 BIND30.push(()=>{anm.onclick=e=>{e.stopPropagation();at(anm,'Animation Panel',SI30.animation)}});
 const cks=el('input');cks.value='(No Character Key Sets Found)';cks.readOnly=true;cks.className='rec';cks.title='Character Key Set';cks.style.width='56px';
 const ckb=recB('⚷','Character Key Sets'),lay=recB('L','Animation Layers'),cur=el('input');cur.readOnly=true;cur.className='rec';cur.title='Current Animation Layer';cur.value='';cur.style.width='26px';
 const mp=el('input');mp.readOnly=true;mp.className='rec';mp.title='Marked Parameter';mp.style.width='40px';mp.value='';
 const clr=recB('C','Clear Marking'),lock=recB('🔒','Lock/Unlock Marking');
 [ckb,lay,clr,lock].forEach(b=>{b.classList.add('t');b.onclick=()=>say(b.title+': recorded only, AfterImage keys every transform channel and has no marking, key sets or layers')});
 [cks,cur,mp].forEach(i=>i.onclick=()=>say(i.title+': recorded only (no marking, key sets or animation layers in AfterImage)'));
 // horizontal strip, read column by column as in dialog 9800: Animation / Auto, keys, key, key set + marked parameters, key sets, layers / clear, current layer / lock
 let a=key;[cks,mp,ckb,lay,clr,cur,lock].forEach(x=>{a.after(x);a=x});
 const seq=[anm,auto,pk,nk,key];let b=seq[0];seq.slice(1).forEach(x=>{b.after(x);b=x})}

// ---------------------------------------------------------------- viewport headers: letter (vm.dll 272), camera (viewcontrol 101), show (viewcontrol 102), display (objectview 202)
const VIEWS30=['Top','Front','Right','Camera'];
VIEWS30.forEach(n=>reg('View Camera',n,()=>{const v=V[ctx30];v.n=n;v.d.querySelector('.cam').textContent=n;draw();say('View '+'ABCD'[ctx30]+': '+n)}));
['Perspective','Telephoto','Wide Angle','Orthographic','More...'].forEach(n=>{const f=_cmd30('Get > Primitive > Camera',n);if(f)reg('View Camera','New Camera > '+n,f)});
reg('View Camera','Properties...',()=>run('InspectObj "Camera"'));
reg('View Letter','Maximize',()=>{if(!V[ctx30].d.classList.contains('big'))setMax(ctx30)});reg('View Letter','Restore',()=>setMax(-1));
reg('View Letter','Reset Size',()=>setMax(-1));reg('View Letter','Reset All',()=>layout('Four Views'));
const showKey={Grid:'Grid',Name:'Names',Points:'Points'};
Object.entries(showKey).forEach(([l,k])=>reg('View Show',l,()=>{const v=V[ctx30];v.show[k]=!v.show[k];draw();say(l+(v.show[k]?' shown':' hidden')+' in view '+v.n)}));
reg('View Show','Axes',()=>{const v=V[ctx30];v.show.Axes=!v.show.Axes;draw();say('Axes '+(v.show.Axes?'shown':'hidden')+' in view '+v.n)});
['Wireframe','Hidden Line Removal','Constant','Shaded'].forEach(m=>reg('View Display',m,()=>{setMode(V[ctx30],m);say('View '+V[ctx30].n+': '+m)}));
BIND30.push(()=>{
V.forEach((v,i)=>{const B=[...v.d.querySelectorAll('.bar > *')],letter=B[0],camB=v.d.querySelector('.cam'),dm=v.d.querySelector('.dm'),sh=B.find(b=>b.textContent==='show');
 tip(letter,'View letter');letter.oncontextmenu=e=>{e.preventDefault();ctx30=i;at(letter,'View Letter',SI30.letter)};
 tip(camB,'Camera menu');camB.onclick=e=>{e.stopPropagation();ctx30=i;at(camB,'View Camera',[...VIEWS30,0,...SI30.camera])};
 B.filter(b=>b.classList.contains('mem')).forEach(b=>b.title='MemoCam');
 const xyz={x:'LMB: Right view, MMB: Left view (hold Shift to frame)',y:'LMB: Top view, MMB: Bottom view (hold Shift to frame)',z:'LMB: Front view, MMB: Back view (hold Shift to frame)'};B.forEach(b=>{if(xyz[b.textContent])b.title=xyz[b.textContent]});
 if(sh){sh.title='Show menu';sh.onclick=e=>{e.stopPropagation();ctx30=i;at(sh,'View Show',[...SI30.show.map(l=>l!==0&&showKey[l]&&v.show[showKey[l]]?'✓ '+l:l),0,(v.show.Axes?'✓ ':'')+'Axes'])}}
 if(dm){dm.title='Display mode menu';dm.onclick=e=>{e.stopPropagation();ctx30=i;at(dm,'View Display',SI30.display)}}
 const mx=v.d.querySelector('.mx');if(mx)mx.title='Maximize'});

});
// ---------------------------------------------------------------- menu bar: File, Edit, View, Display, Window, Help (XSI.exe menus 344 and 128)
{const fm=DATA.main.find(m=>m[0]==='File');if(fm)fm[1].splice(0,fm[1].length,...SI30.file);
 document.querySelectorAll('#menus .m').forEach(m=>{if(['Model','Animate','Render','Simulate','Hair','ICE'].includes(m.textContent))m.remove()});
 const cm=$('#cmode');if(cm){cm.title='Construction Mode';
  // the page's start-up code labels this list recorded only, but engine8 tags new deformers with it and Freeze M reads the tags: say so
  BIND30.push(()=>setTimeout(()=>{cm.onchange=e=>say(e.target.value+': new deformers are tagged with it. Freeze M freezes only those added in Modeling mode')},0))}}
window.H30=H30;
})();
