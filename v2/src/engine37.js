// engine37
// ---------------------------------------------------------------- round 37: the engine32 Model entries matched to Softimage measurements
// (softimage-results8.txt, m32.* lines from cmp32/next_tests_32.py; compared by cmp32/compare32.py: 42 of 52 m32 lines match, plus 28/28 measured cases).
// Replaces engine32's "not measured" guesses where the measurement showed otherwise: subdivision numbering, the Subdivision generator's polygon order,
// curve weight maps, Symmetry Map on points, the Color At Vertices cluster name, the texture support's transform, UV supports and Texture Map properties.
const E37={};
E37.key=(a,b)=>a<b?a+'_'+b:b+'_'+a;
// Removing polygons (measured: Local Subdivision Refinement, Quadrangulate): the new polygons are appended, then every hole left by a removed polygon is
// filled, lowest slot first, by the last polygon still alive (removed polygons at the end are dropped). dead: Set of slot ids.
E37.compact=(A,dead)=>{A=A.slice();const D=new Set(dead),alive=A.map((_,i)=>!D.has(i));const slots=[...D].sort((a,b)=>a-b);
 for(const s of slots){while(A.length&&!alive[A.length-1]){A.pop();alive.pop()}if(s>=A.length)continue;A[s]=A.pop();alive[s]=alive.pop()}return A};

// ---------------------------------------------------------------- Catmull-Clark, Softimage's numbering
// Measured (m32.hard.*, m32.crease.*, topo.MeshLocalSubdivision.*): new points are numbered after the old ones: first one per edge (edges in the order they
// first appear walking the subdivided polygons), then one per subdivided polygon. Each polygon becomes one quad per corner [corner, next edge point,
// polygon point, previous edge point], appended in polygon order; the subdivided polygons are then removed (E37.compact). With Level 2 the second pass works
// on the appended quads before anything is removed (measured: 30 holes filled at once for a whole cube at level 2).
// Sharpness (engine32's flags, measured): a hard edge stays sharp, a crease value c keeps an edge sharp for c levels (integer values measured; a fraction
// blends the smooth and the sharp point at the first level: this does NOT match the one measured fraction, see the report), a hard point stays put,
// a point crease c keeps it put for c levels (0.5: half-way at the first level, measured).
// Rules kept from engine10 / engine12 (measured there): only polygons in the selection are refined; an edge with an unselected or no polygon on one side
// gets its middle; a point touching an unselected polygon stays; a point with only two edges stays; two border edges: (a + 6p + b) / 8.
E37.ccStep=function(v,f,list,S,X){
 // v points, f polygon slots (null = removed), list: the live slots in walking order, S: Set of selected slots, X {e,v} sharpness or null
 const key=E37.key,E=new Map(),eo=[],se=X?X.e:{},svx=X?X.v:{};
 list.forEach(fi=>{const l=f[fi];l.forEach((a,i)=>{const b=l[(i+1)%l.length],k=key(a,b);let e=E.get(k);if(!e){e={a,b,k,fs:[],sel:0,s:+(se[k]||0)};E.set(k,e)}e.fs.push(fi);if(S.has(fi)){e.sel++;if(!e.o){e.o=1;eo.push(e)}}})});
 const fp=new Map();list.forEach(fi=>{const l=f[fi];fp.set(fi,[0,1,2].map(c=>l.reduce((s,i)=>s+v[i][c],0)/l.length))});
 const nv=v.map(p=>p.slice()),mix=(p,q,t)=>p.map((x,c)=>x+(q[c]-x)*t);
 eo.forEach(e=>{const m=[0,1,2].map(c=>(v[e.a][c]+v[e.b][c])/2);let p=m;
  if(e.fs.length===2&&e.sel===2){const sm=[0,1,2].map(c=>(v[e.a][c]+v[e.b][c]+fp.get(e.fs[0])[c]+fp.get(e.fs[1])[c])/4);p=e.s>=1?m:e.s>0?mix(sm,m,e.s):sm}e.id=nv.push(p)-1});
 const fid=new Map();list.forEach(fi=>{if(S.has(fi))fid.set(fi,nv.push(fp.get(fi).slice())-1)});
 const vf=v.map(()=>[]),ve=v.map(()=>[]);list.forEach(fi=>f[fi].forEach(a=>vf[a].push(fi)));E.forEach(e=>{ve[e.a].push(e);ve[e.b].push(e)});
 v.forEach((p,i)=>{const fs=vf[i],es=ve[i];if(!fs.length||!fs.every(fi=>S.has(fi)))return;if(es.length===2){nv[i]=p.slice();return}
  const n=fs.length,F=[0,1,2].map(c=>fs.reduce((s,fi)=>s+fp.get(fi)[c],0)/n),R=[0,1,2].map(c=>es.reduce((s,e)=>s+(v[e.a][c]+v[e.b][c])/2,0)/es.length),
   smooth=[0,1,2].map(c=>(F[c]+2*R[c]+(n-3)*p[c])/n),bd=es.filter(e=>e.fs.length===1),sh=es.filter(e=>e.fs.length!==1&&e.s>0),all=bd.concat(sh),cnt=all.length,vs=+(svx[i]||0);
  let r;if(cnt===2){const q=all.map(e=>v[e.a===i?e.b:e.a]),cr=[0,1,2].map(c=>(q[0][c]+6*p[c]+q[1][c])/8);r=bd.length?cr:mix(smooth,cr,Math.min(1,sh.reduce((s,e)=>s+e.s,0)/2))}
  else if(cnt>2)r=bd.length?p.slice():mix(smooth,p,Math.min(1,sh.reduce((s,e)=>s+e.s,0)/cnt));
  else r=bd.length?p.slice():smooth;
  if(vs>0)r=mix(r,p,Math.min(1,vs));nv[i]=r});
 const nf=f.slice(),created=[];
 list.forEach(fi=>{const l=f[fi],n=l.length;if(S.has(fi)){l.forEach((a,j)=>{const b=l[(j+1)%n],z=l[(j+n-1)%n];created.push(nf.push([a,E.get(key(a,b)).id,fid.get(fi),E.get(key(z,a)).id])-1)});nf[fi]=null}
  else{const g=[];l.forEach((a,j)=>{g.push(a);const e=E.get(key(a,l[(j+1)%n]));if(e&&e.id!=null)g.push(e.id)});nf[fi]=g}});
 let out=null;if(X){const dn=s=>s>=E32.HARD/2?E32.HARD:s-1;out={e:{},v:{}};
  E.forEach(e=>{if(!(e.s>0))return;if(e.id==null){out.e[e.k]=e.s;return}const s=dn(e.s);if(s>0){out.e[key(e.a,e.id)]=s;out.e[key(e.id,e.b)]=s}});
  Object.entries(svx).forEach(([k,s])=>{const i=+k,t=vf[i]&&vf[i].some(fi=>S.has(fi))?dn(+s):+s;if(t>0)out.v[i]=t})}
 return{v:nv,f:nf,list:list.filter(fi=>!S.has(fi)).concat(created),created,X:out}};
// levels of Local Subdivision Refinement on the polygons ids (null = all); returns {v,f,X}
E37.localSubdiv=function(v,f,ids,levels,X){let F=f.map(l=>l.slice()),V=v,list=F.map((_,i)=>i),S=new Set(ids==null?list:ids.filter(i=>i>=0&&i<F.length)),x=X;const dead=new Set();
 for(let k=0;k<Math.max(1,levels|0);k++){const r=E37.ccStep(V,F,list,S,x);S.forEach(i=>dead.add(i));V=r.v;F=r.f;list=r.list;x=r.X;S=new Set(r.created)}
 return{v:V,f:E37.compact(F,dead),X:x}};
// Create > Poly. Mesh > Subdivision (generator MeshSubdivide), measured (m32.hard.*.meshsubdivide): the same points and numbering as above, but a new object
// whose polygons are written polygon by polygon, each as [polygon point, previous edge point, corner, next edge point] starting at its second corner.
E37.meshSubdivide=function(v,f,X){const r=E37.ccStep(v,f,f.map((_,i)=>i),new Set(f.map((_,i)=>i)),X),nf=[];
 // ccStep made the quads [a, e(a,b), F, e(z,a)] corner by corner; rewrite them
 let q=0;f.forEach(l=>{const n=l.length,Q=r.f.slice(f.length+q,f.length+q+n);q+=n;for(let j=1;j<=n;j++){const t=Q[j%n];nf.push([t[2],t[3],t[0],t[1]])}});return{v:r.v,f:nf,X:r.X}};

(()=>{const OPS=TOPO12.OPS,base=OPS.MeshLocalSubdivision,st=P=>Object.assign({},TOPO16.DEFS.MeshLocalSubdivision.start,P||{});
 OPS.MeshLocalSubdivision=(v,f,T,P)=>{const Q=st(P);if(T.type!=='poly')return null;if(+Q.subdivisionrule===1)return base(v,f,T,P);
  const X=E32.ctx&&(Object.keys(E32.ctx.e).length||Object.keys(E32.ctx.v).length)?E32.ctx:null,r=E37.localSubdiv(v,f,T.ids,Q.subdivisionlevel,X);
  if(E32.ctx){E32.out=r.X||{e:{},v:{}};E32.ctx=E32.out}return{v:r.v,f:r.f}}})();
// the menu entry on a whole object (engine10's localSubdiv): the same rule on every polygon
(()=>{localSubdiv=function(){if(!need(1)||!isMesh(sel))return;snap();const o=sel,only=comp==='polygon'&&cs.size?[...cs]:null,X=E32.has(o)?E32.sharp(o):null,r=E37.localSubdiv(o.v,o.f,only,1,X);
 o.v=r.v;o.f=r.f;if(X)E32.store(o,r.X);cs.clear();dirty(o);changed();say('Subdivided '+(only?only.length+' polygon(s) of ':'')+o.name+' once with the Catmull-Clark rule: '+o.v.length+' points, '+o.f.length+' polygons')}})();
(()=>{const _c=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim();
 if(/Create > Poly\. Mesh$/.test(P)&&n==='subdivision')return()=>{if(!need(1))return;const s=sel,W=world(s),pts=ev(s).map(W),X=E32.has(s)?E32.sharp(s):null,r=E37.meshSubdivide(pts,s.f.map(l=>l.slice()),X);
  const o=add({kind:'polymsh',name:'subdivision',v:r.v,f:r.f});if(X)E32.store(o,r.X);cs.clear();comp='object';setComp();changed();
  say('Subdivision surface '+o.name+' made from '+s.name+' (one Catmull-Clark level'+(E32.has(o)?', hard edges and creases kept sharp':'')+'): '+o.v.length+' points, '+o.f.length+' polygons')};
 return _c.apply(this,arguments)}})();

// ---------------------------------------------------------------- Quadrangulate: numbering of the result
// Measured (m32.quad.hardedge.preserveTrue): the joined quads are appended in the order they are made and the triangles they replace removed (E37.compact);
// each quad starts so that its edge with the lowest index (in the mesh before the operator) is the one that closes it. The joining rule is unchanged
// (engine12 / engine32).
(()=>{const OPS=TOPO12.OPS,base=OPS.Quadrangulate;
 OPS.Quadrangulate=(v,f,T,P)=>{const r=base(v,f,T,P);if(!r)return r;const key=E37.key,ix=new Map(),sig=l=>l.join(',');f.forEach(l=>l.forEach((a,i)=>{const k=key(a,l[(i+1)%l.length]);if(!ix.has(k))ix.set(k,ix.size)}));
  // the result keeps the polygons that were not joined (in their slots) and puts each joined quad in the slot of the triangle that started it
  const cnt=new Map(),inc=(m,k,d)=>m.set(k,(m.get(k)||0)+d);r.f.forEach(l=>inc(cnt,sig(l),1));const fc=new Map();f.forEach(l=>inc(fc,sig(l),1));
  const used=new Set();f.forEach((l,i)=>{const k=sig(l);if(cnt.get(k)>0)inc(cnt,k,-1);else used.add(i)});
  const made=r.f.filter(l=>{const k=sig(l);if(fc.get(k)>0){inc(fc,k,-1);return false}return true});
  const start=q=>{let b=0,bi=1e9;q.forEach((a,i)=>{const k=ix.get(key(a,q[(i+1)%q.length]));const x=k==null?1e9:k;if(x<bi){bi=x;b=i}});return q.slice(b+1).concat(q.slice(0,b+1))};
  const A=f.map(l=>l.slice()).concat(made.map(start)),out=E37.compact(A,used);return out.length===r.f.length?{v:r.v,f:out}:r}})();

// ---------------------------------------------------------------- clusters and properties (measured, m32.wmap.*, m32.symmap.*, m32.vcolor.*)
// Weight Map on a curve: its cluster holds one element per control point (measured: circle 16, its control points), not per drawn point.
(()=>{const _p=E32.pointClsProp;E32.pointClsProp=function(o,c,ids,clsName,propName,what){
 if(o&&o.kind==='crvlist'&&o.cp&&o.cp.p&&(c==='object'||!ids.length)){const n=o.cp.p.length;o.clusters=o.clusters||[];let cl=o.clusters.find(q=>q.name===clsName&&q.comp==='point'&&q.ids.length===n);
  if(!cl){cl={name:E32.ucl(o,clsName),comp:'point',ids:[...Array(n).keys()],props:[]};o.clusters.push(cl)}cl.props=cl.props||[];const p=E32.uprop(cl.props,propName);cl.props.push(p);E32.listProp(o,cl.name+'.'+p);return{cl,p}}
 return _p.apply(this,arguments)}})();
// Symmetry Map on points: refused (measured: "CreateSymmetryMap failed", no cluster made); only a whole object gets one.
(()=>{const _s=E32.symmetryMap;E32.symmetryMap=function(o,c,ids,axis){if(o&&c!=='object'&&ids&&ids.length){say('Symmetry Map: works on a whole object only (Softimage refuses points); select the object');return 0}return _s.apply(this,arguments)}})();
// Color At Vertices Map: its sample cluster is "UV_Cluster_AUTO" (measured), not the texture projections' "Texture_Coordinates_AUTO".
E32.vertexColor=function(o,name){if(!o||!isMesh(o)){say('Color At Vertices Map: select a polygon mesh or surface first');return 0}snap();o.clusters=o.clusters||[];
 let c=o.clusters.find(q=>q.name==='UV_Cluster_AUTO'&&q.comp==='sample');if(!c){c={name:'UV_Cluster_AUTO',comp:'sample',ids:[...Array(E32.samples(o)).keys()],props:[]};o.clusters.push(c)}c.props=c.props||[];
 const p=E32.uprop(c.props,name||'Vertex_Color');c.props.push(p);E32.listProp(o,c.name+'.'+p);changed();say('Vertex color property '+o.name+'.'+c.name+'.'+p+' on '+c.ids.length+' sample(s) (colours start white; not drawn in the preview)');return 1};

// ---------------------------------------------------------------- texture projections (measured, m32.proj.*, m32.tmap.*)
// * every projection type except Unique UVs gets a Texture_Support child, UV included;
// * the support's own transform: no rotation, scaling 1, placed at the centre of the object's points (cube, grid: 0,0,0; measured) -- its size goes into
//   the drawn shape instead; Constrain Support to Bounding Box leaves its transform as it is (measured: still 0,0,0 / 1,1,1 after the points are scaled 2x).
//   The cylinder whose points were moved (1, 2, 3) put its support at (-1, 2, -3): not explained, see the report;
// * Texture Map entries (Create2DMapWithProjection) add one property "_<type number>" on the object and on the sample cluster (measured: _0 Planar XY,
//   _3 Cylindrical, _7 UV); the other numbers are Softimage's projection type constants as far as known (NOT measured).
E32.TYPES.uv.sup='box';
E37.TNUM={planarxy:0,planarxz:1,planaryz:2,cylindrical:3,spherical:4,spatial:5,cubic:6,uv:7,uniqueuv:8};
E37.inBbox=0;
E32.fit=(s)=>{const o=objs.find(q=>q.name===s.parent);if(!o)return;const b=E32.box(o);if(!s.w37)s.w37=s.v.map(p=>p.slice());s.v=s.w37.map(p=>p.map((x,k)=>x*b.s[k]));
 // a support already placed keeps its transform when its bounding-box constraint updates it (measured); only its drawn size follows the object
 if(!(E37.inBbox&&s.placed37)){s.pos=b.c.slice();s.rot=[0,0,0];s.scl=[1,1,1];s.placed37=1}if(typeof dirty==='function')dirty(s)};
(()=>{const _b=E32.bboxCns;E32.bboxCns=function(){E37.inBbox++;try{return _b.apply(this,arguments)}finally{E37.inBbox--}};
 const _ch=changed;changed=function(){E37.inBbox++;try{return _ch.apply(this,arguments)}finally{E37.inBbox--}}})();
(()=>{const _p=E32.projection;E32.projection=function(o,type,withMap,quiet){if(!withMap)return _p.apply(this,arguments);
 const ok=_p.call(this,o,type,0,1);if(!ok)return ok;const c=E32.sampleCls(o),nm='_'+(E37.TNUM[type]!=null?E37.TNUM[type]:0),p=E32.uprop(c.props,nm);c.props.push(p);
 E32.listProp(o,p);(o.tmap32=o.tmap32||{})[p]=c.name+'.'+c.props[c.props.length-2];if(!quiet)say('Texture map '+p+' with '+E32.TYPES[type].n+' projection on '+o.name+' ('+c.name+')');return ok}})();
