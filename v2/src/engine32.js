// engine32
// Model ledger RECORDED-ONLY entries, round 32: the entries that change geometry or scene structure in Softimage.
//  * Modify > Component > Mark Hard Edge/Vertex (ApplyOp "MarkHardEdgeVertex") and Set Edge/Vertex Crease Value (ApplyOp "SetEdgeCreaseValueOp"):
//    the flags are kept per edge (by its two points) and per point, follow the object through topology operators, and are used by the
//    Catmull-Clark subdivision (Local Subdivision Refinement, Create > Poly. Mesh > Subdivision): a hard edge stays sharp, a crease value c keeps
//    the edge sharp for c levels (a fraction blends), a hard point stays where it is. Standard sharp-crease rules, NOT measured (next_tests_32.py).
//  * Get > Property > Weight Map / Symmetry Map: as Softimage's own DSScripts (uixsiscripts.vbs CreateWeightMap / CreateSymmetryMap ->
//    CreatePointClusterPropertiesFunc): a selected object gets a full point cluster "WeightMapCls" / "SymmetryMapCls" (an existing full point cluster of
//    that name is reused), selected points get a new cluster of their own; the property ("Weight_Map" / "Symmetry_Map") goes on that cluster;
//    edges and polygons are ignored. Names from the scripts (cluster) and the install's strings (property); cluster numbering not measured.
//  * Get > Property > Color At Vertices Map (CreateVertexColorSupport): property "Vertex_Color" (then Vertex_Color1 ..) on the sample cluster
//    "Texture_Coordinates_AUTO". Not measured.
//  * Get > Property > Texture Projection > UV / Planar XY / YZ / XZ / Cylindrical / Spherical / Spatial / Cubic / Unique UVs and
//    Get > Property > Texture Map > (same types): property "Texture_Projection" (then Texture_Projection1 ..) on "Texture_Coordinates_AUTO"; the
//    implicit types also get a "Texture_Support" object, a child of the object, placed on the object's bounding box (centre, size). Texture Map
//    entries add a "Texture_Map" property on the object as well. Constrain Support to Bounding Box keeps a support fitted to its object's box.
//    The support's placement is NOT measured (next_tests_32.py records it).
//  * Quadrangulate honours its Preserve Hard Edges setting (not measured).
//  * DIFFERENT entries fixed and MEASURED (compare32.py --measured): Create > Curve > Blend (opall.ApplyGenOp.CrvBlend, m27.crv.Blend.case0-3 and
//    their sweeps: 21/21); Symmetrize Polygons point numbering (topo.SymmetrizePolygon.Sphere.obj: every point and polygon by index).
const E32={HARD:1e9,crease:1,
 key:(a,b)=>a<b?a+'_'+b:b+'_'+a,
 has(o){return !!o&&((o.hard32&&(Object.keys(o.hard32.e).length||Object.keys(o.hard32.v).length))||(o.crease32&&(Object.keys(o.crease32.e).length||Object.keys(o.crease32.v).length)))},
 // index-based sharpness of an object: {e:{key:s}, v:{i:s}}; hard = E32.HARD
 sharp(o){const e={},v={};const H=o.hard32||{e:{},v:{}},Cr=o.crease32||{e:{},v:{}};
  Object.entries(Cr.e).forEach(([k,s])=>{if(+s>0)e[k]=+s});Object.entries(Cr.v).forEach(([k,s])=>{if(+s>0)v[k]=+s});
  Object.keys(H.e).forEach(k=>e[k]=E32.HARD);Object.keys(H.v).forEach(k=>v[k]=E32.HARD);return{e,v}},
 // write a sharpness map back as hard / crease flags
 store(o,S){o.hard32={e:{},v:{}};o.crease32={e:{},v:{}};
  Object.entries(S.e).forEach(([k,s])=>{if(s>=E32.HARD/2)o.hard32.e[k]=1;else if(s>0)o.crease32.e[k]=+s.toFixed(6)});
  Object.entries(S.v).forEach(([k,s])=>{if(s>=E32.HARD/2)o.hard32.v[k]=1;else if(s>0)o.crease32.v[k]=+s.toFixed(6)})},
 // follow points by position through an operator that did not report its own mapping
 remap(S,v0,v1,f1){const pk=p=>p.map(x=>x.toFixed(5)).join(','),M=new Map();v1.forEach((p,i)=>{const k=pk(p);if(!M.has(k))M.set(k,i)});
  const adj=new Set();f1.forEach(l=>l.forEach((a,i)=>adj.add(E32.key(a,l[(i+1)%l.length]))));const out={e:{},v:{}};
  Object.entries(S.e).forEach(([k,s])=>{const[a,b]=k.split('_').map(Number);if(!v0[a]||!v0[b])return;const A=M.get(pk(v0[a])),B=M.get(pk(v0[b]));if(A!=null&&B!=null&&adj.has(E32.key(A,B)))out.e[E32.key(A,B)]=s});
  Object.entries(S.v).forEach(([k,s])=>{if(!v0[+k])return;const A=M.get(pk(v0[+k]));if(A!=null)out.v[A]=s});return out},
 ctx:null,out:null};

// ---------------------------------------------------------------- Catmull-Clark with sharp edges and points
// Same point / polygon order as engine10's catmullClark (which it calls unchanged when nothing is sharp).
(()=>{const base=catmullClark;
catmullClark=function(v,f,only){const X=E32.ctx;if(!X||(!Object.keys(X.e).length&&!Object.keys(X.v).length)){const r=base.apply(this,arguments);if(X)E32.out={e:{},v:{}};return r}
 const S=only&&only.size?only:null,inS=fi=>!S||S.has(fi),fp=f.map(l=>[0,1,2].map(k=>l.reduce((s,i)=>s+v[i][k],0)/l.length)),E=new Map(),key=E32.key;
 f.forEach((l,fi)=>l.forEach((a,i)=>{const b=l[(i+1)%l.length],k=key(a,b),e=E.get(k)||{a,b,k,fs:[],sel:0,s:+(X.e[k]||0)};e.fs.push(fi);if(inS(fi))e.sel++;E.set(k,e)}));
 const nv=v.map(p=>p.slice()),vf=v.map(()=>[]),ve=v.map(()=>[]);f.forEach((l,fi)=>l.forEach(a=>vf[a].push(fi)));E.forEach(e=>{ve[e.a].push(e);ve[e.b].push(e)});
 const fid=new Map();f.forEach((l,fi)=>{if(inS(fi))fid.set(fi,nv.push(fp[fi])-1)});
 const mix=(p,q,t)=>p.map((x,k)=>x+(q[k]-x)*t);
 E.forEach(e=>{if(!e.sel)return;const m=[0,1,2].map(k=>(v[e.a][k]+v[e.b][k])/2),smooth=e.fs.length===2&&e.sel===2;let p=m;
  if(smooth){const sm=[0,1,2].map(k=>(v[e.a][k]+v[e.b][k]+fp[e.fs[0]][k]+fp[e.fs[1]][k])/4);p=e.s>=1?m:e.s>0?mix(sm,m,e.s):sm}e.id=nv.push(p)-1});
 v.forEach((p,i)=>{const fs=vf[i],es=ve[i];if(!fs.length||!fs.every(inS))return;const bd=es.filter(e=>e.fs.length===1),sh=es.filter(e=>e.fs.length!==1&&e.s>0),vs=+(X.v[i]||0);
  const n=fs.length,F=[0,1,2].map(k=>fs.reduce((s,fi)=>s+fp[fi][k],0)/n),R=[0,1,2].map(k=>es.reduce((s,e)=>s+(v[e.a][k]+v[e.b][k])/2,0)/es.length),smooth=[0,1,2].map(k=>(F[k]+2*R[k]+(n-3)*p[k])/n);
  if(!sh.length&&!vs){if(bd.length>=2){const q=bd.slice(0,2).map(e=>v[e.a===i?e.b:e.a]);nv[i]=[0,1,2].map(k=>(q[0][k]+6*p[k]+q[1][k])/8)}else if(!bd.length)nv[i]=smooth;return}
  const all=bd.concat(sh),cnt=all.length;let rule;
  if(cnt>=3)rule=p.slice();else if(cnt===2){const q=all.map(e=>v[e.a===i?e.b:e.a]);rule=[0,1,2].map(k=>(q[0][k]+6*p[k]+q[1][k])/8)}else rule=bd.length?p.slice():smooth;
  let w=1;if(cnt>=2&&!bd.length){w=Math.min(1,all.reduce((s,e)=>s+Math.min(e.s,1e6),0)/cnt)}
  let q=cnt>=2?(w>=1?rule:mix(bd.length?p:smooth,rule,w)):rule;if(vs>0)q=vs>=1?p.slice():mix(q,p,vs);nv[i]=q});
 const nf=[];f.forEach((l,fi)=>{if(inS(fi)){l.forEach((a,i)=>{const b=l[(i+1)%l.length],z=l[(i+l.length-1)%l.length];nf.push([a,E.get(key(a,b)).id,fid.get(fi),E.get(key(z,a)).id])})}
  else{const o2=[];l.forEach((a,i)=>{o2.push(a);const e=E.get(key(a,l[(i+1)%l.length]));if(e.id!=null)o2.push(e.id)});nf.push(o2)}});
 // sharpness of the new edges and points: one level used up
 const dn=s=>s>=E32.HARD/2?E32.HARD:s-1,out={e:{},v:{}};E.forEach(e=>{if(!(e.s>0))return;if(e.id==null){out.e[e.k]=e.s;return}const s=dn(e.s);if(s>0){out.e[key(e.a,e.id)]=s;out.e[key(e.id,e.b)]=s}});
 Object.entries(X.v).forEach(([k,s])=>{const i=+k,touched=vf[i]&&vf[i].some(inS),t=touched?dn(+s):+s;if(t>0)out.v[i]=t});
 E32.ctx=out;E32.out=out;return[nv,nf]}})();

// topology operators carry the flags along (by the subdivision's own mapping, else by point position)
(()=>{const _t=topo12;topo12=function(name,P,quiet){const o=sel;if(!o||!isMesh(o))return _t.apply(this,arguments);
 if(!TOPO16.replaying){if(!E32.has(o)){delete o.sharpBefore32;return _t.apply(this,arguments)}o.sharpBefore32=JSON.stringify({h:o.hard32||null,c:o.crease32||null})}
 else{if(!o.sharpBefore32)return _t.apply(this,arguments);const s=JSON.parse(o.sharpBefore32);o.hard32=s.h||{e:{},v:{}};o.crease32=s.c||{e:{},v:{}}}
 const v0=o.v.map(p=>p.slice()),S=E32.sharp(o);E32.ctx=S;E32.out=null;let ok;try{ok=_t.apply(this,arguments)}finally{E32.ctx=null}
 if(ok&&o.v){const R=E32.out&&o.v.length>=v0.length?E32.out:E32.remap(S,v0,o.v,o.f);E32.store(o,R)}E32.out=null;return ok}})();
(()=>{const _l=localSubdiv;localSubdiv=function(){const o=sel;if(!o||!isMesh(o)||!E32.has(o))return _l.apply(this,arguments);E32.ctx=E32.sharp(o);E32.out=null;
 try{_l.apply(this,arguments)}finally{E32.ctx=null}if(E32.out)E32.store(o,E32.out);E32.out=null}})();

// ---------------------------------------------------------------- the two commands
E32.comps=(o,c,ids)=>c==='edge'?ids.map(i=>edges(o)[i]).filter(Boolean):ids.filter(i=>i>=0&&i<o.v.length);
E32.mark=function(o,c,ids,quiet){if(!o||!isMesh(o)||o.kind!=='polymsh'){say('Mark Hard Edge/Vertex works on polygon mesh edges or points: select some first');return 0}
 if(c!=='edge'&&c!=='point'){say('Mark Hard Edge/Vertex: select edges or points (polygons and whole objects are not marked)');return 0}
 const L=E32.comps(o,c,ids);if(!L.length){say('Mark Hard Edge/Vertex: select edges or points first');return 0}snap();o.hard32=o.hard32||{e:{},v:{}};
 L.forEach(x=>{if(c==='edge')o.hard32.e[E32.key(x[0],x[1])]=1;else o.hard32.v[x]=1});changed();
 if(!quiet)say('Marked '+L.length+' '+(c==='edge'?'edge':'point')+'(s) hard on '+o.name+' (subdivision keeps them sharp)');return 1};
E32.crease=function(o,c,ids,val){if(!o||!isMesh(o)||o.kind!=='polymsh'){say('Set Edge/Vertex Crease Value works on polygon mesh edges or points: select some first');return 0}
 if(c!=='edge'&&c!=='point'){say('Set Edge/Vertex Crease Value: select edges or points');return 0}
 const L=E32.comps(o,c,ids);if(!L.length){say('Set Edge/Vertex Crease Value: select edges or points first');return 0}snap();o.crease32=o.crease32||{e:{},v:{}};const s=val==null?E32.crease:+val;
 L.forEach(x=>{const k=c==='edge'?E32.key(x[0],x[1]):x;if(s>0)o.crease32[c==='edge'?'e':'v'][k]=s;else delete o.crease32[c==='edge'?'e':'v'][k]});
 E32.lastCrease={o:o.name,c,ids:ids.slice(),val:s};changed();say('Crease value '+s+' on '+L.length+' '+(c==='edge'?'edge':'point')+'(s) of '+o.name+' (subdivision keeps them sharp for '+s+' level(s))');return 1};

// ---------------------------------------------------------------- clusters and properties
E32.ucl=(o,b)=>{let n=b,i=0;while((o.clusters||[]).some(c=>c.name===n))n=b+(++i);return n};
E32.uprop=(list,b)=>{let n=b,i=0;while(list.includes(n))n=b+(++i);return n};
E32.samples=o=>o.f.reduce((s,l)=>s+l.length,0);
E32.sampleCls=o=>{o.clusters=o.clusters||[];let c=o.clusters.find(q=>q.name==='Texture_Coordinates_AUTO'&&q.comp==='sample');
 if(!c){c={name:'Texture_Coordinates_AUTO',comp:'sample',ids:[...Array(E32.samples(o)).keys()],props:[]};o.clusters.push(c)}c.props=c.props||[];return c};
E32.listProp=(o,label)=>{(o.props=o.props||[]).push(label)};
// CreatePointClusterPropertiesFunc: object -> full point cluster of the given name (reused when complete), selected points -> a new cluster
E32.pointClsProp=function(o,c,ids,clsName,propName,what){if(!o){say('Select an object first');return null}
 if(!['polymsh','surfmsh','crvlist'].includes(o.kind)||!o.v.length){say('Object '+o.name+' is not valid for this operation (ignored). No valid objects for '+what);return null}
 o.clusters=o.clusters||[];let cl;
 if(c==='object'||!ids.length){cl=o.clusters.find(q=>q.name===clsName&&q.comp==='point'&&q.ids.length===o.v.length);if(!cl){cl={name:E32.ucl(o,clsName),comp:'point',ids:[...o.v.keys()],props:[]};o.clusters.push(cl)}}
 else if(c==='point'){if(o.kind==='crvlist'){say(o.name+': points of a curve are not a component on a 2D geometry (ignored). No valid objects for '+what);return null}
  cl={name:E32.ucl(o,'Point'),comp:'point',ids:ids.filter(i=>i>=0&&i<o.v.length).sort((a,b)=>a-b),props:[]};o.clusters.push(cl)}
 else{say(o.name+'.'+c+' is not a point geometry component (ignored). No valid objects for '+what);return null}
 cl.props=cl.props||[];const p=E32.uprop(cl.props,propName);cl.props.push(p);E32.listProp(o,cl.name+'.'+p);return{cl,p}};
E32.symMap=(o,axis,tol)=>{const k=+axis||0,v=o.v;return v.map((p,i)=>{const q=p.slice();q[k]=-q[k];let best=-1,bd=tol;v.forEach((r,j)=>{const d=Math.hypot(r[0]-q[0],r[1]-q[1],r[2]-q[2]);if(d<=bd){bd=d;best=j}});return best})};
E32.weightMap=function(o,c,ids){snap();const r=E32.pointClsProp(o,c,ids,'WeightMapCls','Weight_Map','weight maps');if(!r){undoS.pop();return 0}
 r.cl.wmap32=r.cl.wmap32||{};r.cl.wmap32[r.p]=r.cl.ids.map(()=>0);cs.clear();comp='object';setComp();changed();
 say('Weight map '+o.name+'.'+r.cl.name+'.'+r.p+' on '+r.cl.ids.length+' point(s) (cluster '+r.cl.name+'; weights start at 0; the original selects the new property)');return 1};
E32.symmetryMap=function(o,c,ids,axis){snap();const r=E32.pointClsProp(o,c,ids,'SymmetryMapCls','Symmetry_Map','symmetry maps');if(!r){undoS.pop();return 0}
 const ax=axis==null?0:+axis,m=E32.symMap(o,ax,1e-3);r.cl.sym32=r.cl.sym32||{};r.cl.sym32[r.p]={axis:ax,map:m};cs.clear();comp='object';setComp();changed();
 say('Symmetry map '+o.name+'.'+r.cl.name+'.'+r.p+' (plane '+['YZ','XZ','XY'][ax]+'): '+m.filter(x=>x>=0).length+' of '+m.length+' points have a mirror point');return 1};
E32.vertexColor=function(o,name){if(!o||!isMesh(o)){say('Color At Vertices Map: select a polygon mesh or surface first');return 0}snap();const c=E32.sampleCls(o),p=E32.uprop(c.props,name||'Vertex_Color');c.props.push(p);
 E32.listProp(o,c.name+'.'+p);changed();say('Vertex color property '+o.name+'.'+c.name+'.'+p+' on '+c.ids.length+' sample(s) (colours start white; not drawn in the preview)');return 1};

// ---------------------------------------------------------------- texture projections and supports
E32.TYPES={uv:{n:'UV'},planarxy:{n:'Planar XY',sup:'planar',ax:2},planaryz:{n:'Planar YZ',sup:'planar',ax:0},planarxz:{n:'Planar XZ',sup:'planar',ax:1},
 cylindrical:{n:'Cylindrical',sup:'cyl'},spherical:{n:'Spherical',sup:'sph'},spatial:{n:'Spatial',sup:'box'},cubic:{n:'Cubic',sup:'box'},uniqueuv:{n:'Unique UVs'}};
E32.box=o=>{const p=typeof ev==='function'?ev(o):o.v,lo=[1e30,1e30,1e30],hi=[-1e30,-1e30,-1e30];p.forEach(q=>{for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],q[k]);hi[k]=Math.max(hi[k],q[k])}});
 if(!p.length)return{c:[0,0,0],s:[1,1,1]};return{c:lo.map((x,k)=>(x+hi[k])/2),s:lo.map((x,k)=>hi[k]-x>1e-9?hi[k]-x:1)}};
E32.wire=(sup,ax)=>{const S=[],ring=(f,n=24)=>{const l=[];for(let i=0;i<=n;i++){const a=i/n*TAU;l.push(f(Math.cos(a)*.5,Math.sin(a)*.5))}S.push(l)};
 if(sup==='planar'){const q=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5],[-.5,-.5]],m=([a,b])=>ax===2?[a,b,0]:ax===0?[0,a,b]:[a,0,b];S.push(q.map(m),[m([0,0]),m([.5,0])],[m([0,0]),m([0,.5])])}
 else if(sup==='cyl'){ring((x,z)=>[x,-.5,z]);ring((x,z)=>[x,.5,z]);[[.5,0],[-.5,0],[0,.5],[0,-.5]].forEach(([x,z])=>S.push([[x,-.5,z],[x,.5,z]]))}
 else if(sup==='sph'){ring((x,z)=>[x,0,z]);ring((x,y)=>[x,y,0]);ring((y,z)=>[0,y,z])}
 else{const c=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5]],t=c.map(p=>[p[0],p[1],.5]);S.push([...c,c[0]],[...t,t[0]],...c.map((p,i)=>[p,t[i]]))}
 const v=[],f=[];S.forEach(l=>f.push(l.map(p=>v.push(p)-1)));return{v,f}};
E32.fit=(s)=>{const o=objs.find(q=>q.name===s.parent);if(!o)return;const b=E32.box(o);s.pos=b.c.slice();s.rot=[0,0,0];s.scl=b.s.slice()};
E32.projection=function(o,type,withMap,quiet){const T=E32.TYPES[type];if(!o||!isMesh(o)){say('Texture projection: select a polygon mesh or surface first');return 0}
 if(type==='uniqueuv'&&o.kind!=='polymsh'){say('Unique UVs works on polygon meshes only');return 0}snap();const c=E32.sampleCls(o),p=E32.uprop(c.props,'Texture_Projection');c.props.push(p);
 (c.proj32=c.proj32||{})[p]={type};E32.listProp(o,c.name+'.'+p);let sup=null;
 if(T.sup){const w=E32.wire(T.sup,T.ax);sup={kind:'null',name:uniq('Texture_Support'),v:w.v,f:w.f,open:true,pos:[0,0,0],rot:[0,0,0],scl:[1,1,1],stack:[],parent:o.name,support32:{type,proj:c.name+'.'+p}};
  E32.fit(sup);objs.push(sup);c.proj32[p].support=sup.name}
 if(withMap){const m=E32.uprop(o.props.filter(x=>!x.includes('.')),'Texture_Map');E32.listProp(o,m);(o.tmap32=o.tmap32||{})[m]=c.name+'.'+p}
 setSel([o]);changed();if(!quiet)say((withMap?'Texture map with '+T.n+' projection':T.n+' projection')+' on '+o.name+': '+c.name+'.'+p+(sup?', support '+sup.name+' (child of '+o.name+', on its bounding box)':'')+(type==='uniqueuv'?' (each polygon gets its own UV island; UVs are not drawn in the preview)':''));return 1};
E32.supportsOf=o=>o.support32?[o]:objs.filter(s=>s.support32&&s.parent===o.name);
E32.bboxCns=function(list){const S=[...new Set(list.flatMap(E32.supportsOf))];if(!S.length){say('Constrain Support to Bounding Box: select an object that has a texture support (or the support itself)');return 0}
 snap();S.forEach(s=>{s.bbox32=1;E32.fit(s)});changed();say('Bounding box constraint on '+S.map(s=>s.name).join(', ')+': each support now follows its object\'s bounding box');return 1};
(()=>{const _ch=changed;changed=function(){objs.forEach(s=>{if(s.bbox32&&s.support32){const o=objs.find(q=>q.name===s.parent);if(o)E32.fit(s)}});return _ch.apply(this,arguments)}})();

// ---------------------------------------------------------------- menu entries
(()=>{const TP={'uv':'uv','planar xy':'planarxy','planar yz':'planaryz','planar xz':'planarxz','cylindrical':'cylindrical','spherical':'spherical','spatial':'spatial','cubic':'cubic','unique uvs (polymesh)':'uniqueuv'},
 TM={'uv':'uv','xy':'planarxy','yz':'planaryz','xz':'planarxz','cylindrical':'cylindrical','spherical':'spherical','cubic':'cubic','spatial':'spatial'};
 const _c=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim();
  if(/Get > Property > Texture Projection$/.test(P)){if(TP[n])return()=>E32.projection(sel,TP[n],0);if(n==='constrain support to bounding box')return()=>E32.bboxCns(sels)}
  if(/Get > Property > Texture Map$/.test(P)&&TM[n])return()=>E32.projection(sel,TM[n],1);
  if(/Get > Property$/.test(P)){if(n==='weight map')return()=>E32.weightMap(sel,comp,[...cs]);if(n==='symmetry map')return()=>E32.symmetryMap(sel,comp,[...cs]);
   if(n==='color at vertices map')return()=>E32.vertexColor(sel)}
  // Create > Poly. Mesh > Subdivision (generator MeshSubdivide; its factory preset: SubdivisionDepth 1, SubdivisionRule 0 = Catmull-Clark):
  // one Catmull-Clark level of the whole object, hard edges / points and creases kept sharp. Was: a split into quads smoothed by a Smooth deformer.
  if(/Create > Poly\. Mesh$/.test(P)&&n==='subdivision')return()=>{if(!need(1))return;const s=sel,W=world(s),pts=ev(s).map(W);E32.ctx=E32.has(s)?E32.sharp(s):null;E32.out=null;let r;
   try{r=catmullClark(pts,s.f.map(l=>l.slice()),null)}finally{E32.ctx=null}const o=add({kind:'polymsh',name:'subdivision',v:r[0],f:r[1]});if(E32.out)E32.store(o,E32.out);E32.out=null;
   cs.clear();comp='object';setComp();changed();say('Subdivision surface '+o.name+' made from '+s.name+' (one Catmull-Clark level'+(E32.has(o)?', hard edges and creases kept sharp':'')+'): '+o.v.length+' points, '+o.f.length+' polygons')};
  if(/Modify > Component$/.test(P)){if(n==='mark hard edge/vertex')return()=>E32.mark(sel,comp,[...cs]);if(n==='set edge/vertex crease value')return()=>E32.crease(sel,comp,[...cs])}
  return _c.apply(this,arguments)}})();

// ---------------------------------------------------------------- command line (Softimage script names)
E32.parseComp=s=>{const m=String(s||'').match(/^([^.\[\]]+)\.(?:\w+\.)*?(pnt|edge|poly|polygon|sample)\[([^\]]*)\]$/i);if(!m)return null;const o=objs.find(q=>q.name.toLowerCase()===m[1].toLowerCase());if(!o)return null;
 const ids=[];m[3].split(',').forEach(t=>{const r=t.trim().match(/^(\d+)(?:-(\d+))?$/);if(r){const a=+r[1],b=r[2]!=null?+r[2]:a;for(let i=a;i<=b;i++)ids.push(i)}});
 return{o,c:{pnt:'point',edge:'edge',poly:'polygon',polygon:'polygon',sample:'sample'}[m[2].toLowerCase()],ids}};
E32.target=(strs)=>{for(const s of strs){const pc=E32.parseComp(s);if(pc)return pc;const o=objs.find(q=>q.name.toLowerCase()===String(s).toLowerCase());if(o)return{o,c:'object',ids:[]}}
 return sel?{o:sel,c:comp,ids:[...cs]}:null};
E32.ptype=t=>{const s=String(t||'').toLowerCase().replace(/^sitxt/,'').replace(/[^a-z]/g,'');return({uv:'uv',planarxy:'planarxy',planaryz:'planaryz',planarxz:'planarxz',cylindrical:'cylindrical',spherical:'spherical',
 spatial:'spatial',cubic:'cubic',uniqueuv:'uniqueuv',uniqueuvs:'uniqueuv'})[s]};
(()=>{const _r=run;run=function(text){const t=String(text).trim(),w=(t.match(/^\w+/)||[''])[0].toLowerCase(),strs=[...t.replace(/^\w+\s*\(?/,'').replace(/\)\s*$/,'').matchAll(/"([^"]*)"|([^,\s"]+)/g)].map(m=>m[1]!=null?m[1]:m[2]);
 if(w==='applyop'){const op=(strs[0]||'').toLowerCase();if(op==='markhardedgevertex'||op==='setedgecreasevalueop'){const T=E32.target(strs.slice(1).filter(Boolean));if(!T)return say(strs[0]+': give the components, e.g. ApplyOp "'+strs[0]+'", "cube.edge[0,1]"');
   return op[0]==='m'?E32.mark(T.o,T.c,T.ids):E32.crease(T.o,T.c,T.ids)}}
 if(w==='setvalue'&&/\.setedgecreasevalueop\.\w*crease\w*"/i.test(t)&&E32.lastCrease){const L=E32.lastCrease,o=objs.find(q=>q.name===L.o),v=parseFloat(strs[1]);if(o&&isFinite(v))return E32.crease(o,L.c,L.ids,v)}
 if(w==='createprojection'||w==='create2dmapwithprojection'){const T=E32.target(strs.filter(s=>s&&!/^sitxt/i.test(s)&&!E32.ptype(s)).slice(0,1)),ty=E32.ptype(strs.find(s=>E32.ptype(s)))||'planarxy';
   if(!T)return say(strs[0]+': select an object or name it, e.g. CreateProjection "cube", siTxtPlanarXY');return E32.projection(T.o,ty,w[6]==='2')}
 if(w==='createweightmap'||w==='createsymmetrymap'){const T=E32.target(strs.slice(1).filter(Boolean));if(!T)return say(w+': select an object or name it');return w==='createweightmap'?E32.weightMap(T.o,T.c,T.ids):E32.symmetryMap(T.o,T.c,T.ids)}
 if(w==='createvertexcolorsupport'){const T=E32.target(strs.filter(Boolean));if(!T)return say('CreateVertexColorSupport: select an object or name it');const nm=strs.find(s=>s&&!objs.some(o=>o.name.toLowerCase()===s.toLowerCase())&&/^\w+$/.test(s));return E32.vertexColor(T.o,nm)}
 return _r.apply(this,arguments)}})();

// ---------------------------------------------------------------- explorer: clusters show their properties; a sample cluster selects its polygons
(()=>{const _e=explorer;explorer=function(mode){_e.apply(this,arguments);const b=$('#exp');if(!b||b.dataset.mode!=='Clusters'||!sel)return;
 [...b.querySelectorAll('.o')].forEach(r=>{const c=(sel.clusters||[]).find(q=>r.textContent.startsWith(sel.name+'.'+q.name+' '));if(!c)return;
  if(c.props&&c.props.length)r.append(el('small','',' · '+c.props.join(', ')));
  if(c.comp==='sample')r.onclick=()=>{comp='polygon';setComp();cs.clear();sel.f.forEach((_,i)=>cs.add(i));draw();say('Cluster '+c.name+' holds '+c.ids.length+' samples (the corners of every polygon); its polygons are selected')}})}})();

// ---------------------------------------------------------------- Quadrangulate: Preserve Hard Edges (its setting, on by default) keeps a hard edge
// between two triangles from being removed. Same joining rule as engine12 otherwise (it is called unchanged when no hard edge is involved). Not measured.
(()=>{const OPS=TOPO12.OPS,base=OPS.Quadrangulate;
 OPS.Quadrangulate=(v,f,T,P)=>{const X=E32.ctx,full=Object.assign({},TOPO16.DEFS.Quadrangulate.start,P||{}),H=new Set(X?Object.keys(X.e).filter(k=>X.e[k]>=E32.HARD/2):[]);
  if(!H.size||!full.preservehardedge)return base(v,f,T,P);if(T.type!=='poly'&&T.type!=='obj')return null;
  const S=T.type==='obj'?null:new Set(T.ids),d=(a,b)=>a.map((x,k)=>x-b[k]),u=a=>{const L=Math.hypot(...a)||1;return a.map(x=>x/L)},dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
   nr=l=>{const n=[0,0,0];l.forEach((a,i)=>{const p=v[a],q=v[l[(i+1)%l.length]];n[0]+=(p[1]-q[1])*(p[2]+q[2]);n[1]+=(p[2]-q[2])*(p[0]+q[0]);n[2]+=(p[0]-q[0])*(p[1]+q[1])});return u(n)},
   rt=(l,s)=>{const i=l.indexOf(s);return l.slice(i).concat(l.slice(0,i))},ca=Math.cos(30.01*Math.PI/180);
  f=f.map(l=>l.slice());const dead=new Set(),ok=q=>q.every((a,i)=>{const c=dt(u(d(v[q[(i+3)%4]],v[a])),u(d(v[q[(i+1)%4]],v[a])));return Math.abs(Math.acos(Math.max(-1,Math.min(1,c)))*180/Math.PI-90)<=45.01});
  for(let fi=0;fi<f.length;fi++){if(dead.has(fi)||f[fi].length!==3||(S&&!S.has(fi)))continue;const D=new Map();f.forEach((l,i)=>{if(!dead.has(i))l.forEach((a,k)=>D.set(a+'_'+l[(k+1)%l.length],i))});const l=f[fi];let best=null;
   for(let i=0;i<3;i++){const a=l[i],b=l[(i+1)%3],o=D.get(b+'_'+a);if(H.has(E32.key(a,b))||o==null||o===fi||dead.has(o)||f[o].length!==3||(S&&!S.has(o))||dt(nr(l),nr(f[o]))<ca)continue;
    const q=rt(l,b).concat(rt(f[o],a).slice(1,-1));if(q.length===4&&ok(q)&&!best)best=[o,q]}
   if(best){f[fi]=best[1];dead.add(best[0])}}return{v,f:f.filter((_,i)=>!dead.has(i))}}})();

// ---------------------------------------------------------------- Symmetrize Polygons: numbering of the new points
// Measured (softimage-results topo.SymmetrizePolygon.Sphere.obj): the mirrored copies are numbered in the order of the points they copy
// (copy of point 0 first, then 1, 2, ...), not in the order the polygons visit them. Same rule as engine16 otherwise.
(()=>{const OPS=TOPO12.OPS,st=(n,P)=>Object.assign({},TOPO16.DEFS[n].start,P||{});
 OPS.SymmetrizePolygon=(v,f,T,P)=>{P=st('SymmetrizePolygon',P);if(T.type!=='poly'&&T.type!=='obj')return null;const k=Math.max(0,Math.min(2,+P.symmetryplane|0)),off=+P.planeoffset||0,m=off/2;
  v=v.slice();const ids=T.type==='obj'?f.map((_,i)=>i):T.ids,tol=P.weldtolerance!=null?+P.weldtolerance:.1,D=new Map(),keep=new Set();f.forEach((l,fi)=>l.forEach((a,i)=>D.set(a+'_'+l[(i+1)%l.length],fi)));
  ids.forEach(fi=>f[fi].forEach((a,i)=>{const b=f[fi][(i+1)%f[fi].length];if(!D.has(b+'_'+a)&&Math.abs(v[a][k]-m)<tol&&Math.abs(v[b][k]-m)<tol){keep.add(a);keep.add(b)}}));keep.forEach(a=>{v[a]=v[a].slice();v[a][k]=m});
  const map=new Map(),mp=a=>{if(keep.has(a))return a;if(!map.has(a)){const p=v[a].slice();p[k]=off-p[k];map.set(a,v.push(p)-1)}return map.get(a)};
  [...new Set(ids.flatMap(fi=>f[fi]))].sort((a,b)=>a-b).forEach(mp);return{v,f:f.concat(ids.map(fi=>f[fi].map(mp).reverse()))}}})();

// ---------------------------------------------------------------- Create > Curve > Blend (generator CrvBlend)
// Measured (softimage-results4 opall.ApplyGenOp.CrvBlend; results7b m27.crv.Blend.case0-3 with their setting sweeps): one cubic Bezier span
// (4 control points, knots 0,0,0,1,1,1) from a boundary of the first curve to a boundary of the second. With C the chord between the two boundary
// points, t1 the first curve's unit tangent leaving it and t2 the unit direction in which the blend enters the second curve:
//   P0 = boundary of curve 1, P1 = P0 + s1 k1 t1, P2 = P3 - s2 k2 t2, P3 = boundary of curve 2,  k = 2|C| / (3 (1 + cos angle(t, C)))
// (the handle grows without limit as the tangent turns away from the chord: measured 184 for a nearly reversed one).
// boundcrv1 / boundcrv2: 0 = start, 1 = end (start values 1 and 0); 2 measured equal to 1 in all four cases, where 1 is also the nearer end:
// here 2 = the end nearer to the other curve's point (not separately confirmed). sclfactorcrv1 / 2 = s1 / s2.
E32.BLEND={boundcrv1:1,boundcrv2:0,sclfactorcrv1:1,sclfactorcrv2:1};
E32.blendCps=function(c1,c2,P){P=Object.assign({},E32.BLEND,P||{});const A=G11.world(c1),B=G11.world(c2),na=NC11.spans(A),nb=NC11.spans(B),at=(cp,t)=>NC11.at(cp,t);
 const end=(cp,n,b,other)=>{if(+b===0)return 0;if(+b===1)return n;const o=other;return Math.hypot(...sub(at(cp,0),o))<Math.hypot(...sub(at(cp,n),o))-1e-12?0:n};
 const ta=end(A,na,P.boundcrv1,at(B,+P.boundcrv2===1?nb:0)),P0=at(A,ta),tb=end(B,nb,P.boundcrv2,P0),P3=at(B,tb);
 const t1=G11.tan(A,ta).map(x=>ta===0?-x:x),t2=G11.tan(B,tb).map(x=>tb===0?x:-x),Cv=sub(P3,P0),L=Math.hypot(...Cv)||1e-12;
 const k=t=>2*L/(3*(1+dot(t,Cv)/L)),k1=k(t1)*(+P.sclfactorcrv1),k2=k(t2)*(+P.sclfactorcrv2);
 return[P0,P0.map((x,j)=>x+k1*t1[j]),P3.map((x,j)=>x-k2*t2[j]),P3]};
E32.blend=function(c1,c2,P){if(!c1||!c2)return say('Blend: select two curves (Shift-click), the first one first');const p=E32.blendCps(c1,c2,P);if(p.some(q=>q.some(x=>!isFinite(x))))return say('Blend: the curves meet at the chosen ends; nothing to blend');
 const cp={p,deg:3,closed:false},v=[];for(let s=0;s<=16;s++)v.push(NC11.at(cp,s/16));const o=add({kind:'crvlist',name:'crvlist',v,f:[v.map((_,i)=>i)],open:true});o.cp=cp;o.cpSig=sig11(o.v);
 o.blend32={a:c1.name,b:c2.name,P:Object.assign({},E32.BLEND,P||{})};changed();say('Blend curve '+o.name+' from the '+(['start','end','nearer end'][+o.blend32.P.boundcrv1]||'end')+' of '+c1.name+' to the '+(['start','end','nearer end'][+o.blend32.P.boundcrv2]||'start')+' of '+c2.name+' (one cubic span)');return o};
(()=>{const _c=cmd;cmd=function(P,label){if(/Create > Curve$/.test(P)&&/^blend$/i.test(String(label).trim()))return()=>{const c=needCurve(2);if(c)E32.blend(c[0],c[1])};return _c.apply(this,arguments)}})();
(()=>{const _r=run;run=function(text){const t=String(text).trim(),m=t.match(/^(?:Set\s+\w+\s*=\s*)?ApplyGenOp\s*\(?\s*"CrvBlend"\s*,\s*"[^"]*"\s*,\s*"([^";]+);([^"]+)"/i);
 if(m){const f=n=>objs.find(o=>o.name.toLowerCase()===n.trim().toLowerCase()),a=f(m[1]),b=f(m[2]);if(!a||!b)return say('ApplyGenOp "CrvBlend": no curve named '+(a?m[2]:m[1]));return E32.blend(a,b)}
 const s=t.match(/^SetValue\s*\(?\s*"([^".]+)\.[^"]*\b(boundcrv1|boundcrv2|sclfactorcrv1|sclfactorcrv2)"\s*,\s*([-\d.e+]+)/i);
 if(s){const o=objs.find(q=>q.name.toLowerCase()===s[1].toLowerCase()&&q.blend32);if(o){const a=objs.find(q=>q.name===o.blend32.a),b=objs.find(q=>q.name===o.blend32.b);if(a&&b){snap();o.blend32.P[s[2].toLowerCase()]=+s[3];
  const p=E32.blendCps(a,b,o.blend32.P),cp={p,deg:3,closed:false},v=[];for(let k=0;k<=16;k++)v.push(NC11.at(cp,k/16));o.v=v;o.f=[v.map((_,i)=>i)];o.cp=cp;o.cpSig=sig11(o.v);dirty(o);changed();return say(o.name+'.'+s[2]+' = '+s[3])}}}
 return _r.apply(this,arguments)}})();
