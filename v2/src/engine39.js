// engine39
// Round 39 (workspace a39): Model ledger entries matched to the measurements already in softimage-results7b (m27.* tests) and results3/results.
// Every rule below names the measured test it comes from; what is NOT measured is said next to it.
const E39={};
const va39=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],vm39=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],fn39=(v,l)=>{const q=[0,0,0];for(let i=0;i<l.length;i++){const a=v[l[i]],b=v[l[(i+1)%l.length]];q[0]+=(a[1]-b[1])*(a[2]+b[2]);q[1]+=(a[2]-b[2])*(a[0]+b[0]);q[2]+=(a[0]-b[0])*(a[1]+b[1])}const L=Math.hypot(...q);return L>1e-12?q.map(x=>x/L):[0,0,0]};

// ---------------------------------------------------------------- helpers
E39.cmdName=l=>String(l).toLowerCase().replace(/\.\.\.$/,'').replace(/[. ]+$/,'').trim();
// polygon-edge helpers: directed edge a->b belongs to the polygon that runs a then b
E39.dirOwner=f=>{const m=new Map();f.forEach((l,fi)=>l.forEach((a,i)=>m.set(a+'>'+l[(i+1)%l.length],fi)));return m};
// the polygon in which point v's lowest-numbered edge (Softimage's edge order: first appearance walking the polygons) leaves v
E39.firstOut=(f,v)=>{const E=TOPO12.sedges(f),own=E39.dirOwner(f);for(const[a,b]of E){if(a!==v&&b!==v)continue;const w=a===v?b:a,p=own.get(v+'>'+w);return p===undefined?-1:p}return-1};
// remove points (ascending) the way Softimage does: each hole takes the LAST point (see engine34 swapRenumber; measured m27.poly.DissolveClean.Cube.pnt0)
E39.swapRemove=(v,f,gone)=>{v=v.slice();f=f.map(l=>l.slice());const order=[...new Set(gone)].sort((a,b)=>a-b);let idx=v.map((_,i)=>i);const pos=new Map(idx.map(i=>[i,i]));// pos: old -> current slot
 const slot=v.map((_,i)=>i);// slot -> old
 order.forEach(g=>{const at=pos.get(g),last=slot.length-1,lo=slot[last];if(at!==last){slot[at]=lo;pos.set(lo,at)}slot.pop();pos.delete(g)});
 const nv=slot.map(o=>v[o]),map=new Map(slot.map((o,i)=>[o,i]));return{v:nv,f:f.map(l=>l.map(i=>map.get(i)))}};

// ---------------------------------------------------------------- Get > Primitive > Control Object (forces, wave, volume deform) and Annotation
// Measured (m27.prim.Object.*, results7b): name (Toric is "Toric_Force", Volume Deform "volume_deform", Annotation "AnnotationObject"), placed
// at the origin, and the settings each one starts with (listed below exactly as Softimage printed them). AfterImage keeps these settings on the
// object (property "ctl34"): SetValue / GetValue "<object>.<setting>" read and change them. AfterImage does NOT simulate forces or waves:
// nothing in the scene uses the values yet (said in the message on creation).
E39.CTL={
 'wave':{name:'wave',title:'Wave',p:{type:0,vel:10,acc:0,vert_start:10000,vert_end:10000,period:true,time_period:false,dir:0,ampl_prof:'FCurve',hori_prof:'FCurve'}},
 'attractor':{name:'attractor',title:'Attractor',p:{mute:false,ampl:-3,local:true,range:5,decay:1}},
 'drag':{name:'drag',title:'Drag',p:{mute:false,ampl:1,assume_area:true,area_radius:0.1,flow_type:0}},
 'eddy':{name:'eddy',title:'Eddy',p:{mute:false,flow_viscosity:0.2,tangential_component:4,radial_component:-2,axial_component:0,radius:2,range:5,radial_decay:0,axial_decay:0,use_size:true}},
 'fan':{name:'fan',title:'Fan',p:{mute:false,velocity:10,flow_viscosity:0.2,radius:2,range:5,radial_decay:1,axial_decay:1,use_size:true}},
 'gravity':{name:'gravity',title:'Gravity',p:{mute:false,ampl:98.1}},
 'toric':{name:'Toric_Force',title:'Toric Force',p:{mute:false,flow_viscosity:0.2,tangential_component:4,radial_component:-3,axial_component:2,main_radius:3,section_radius:1,extent:360,decay:0,use_size:true}},
 'turbulence':{name:'turbulence',title:'Turbulence',p:{mute:false,ampl:50,attenuation:0,isofreq:true,freqx:1,freqy:1,freqz:1,freqtime:2,complexity:1,noisetype:0,seed:12345}},
 'vortex':{name:'vortex',title:'Vortex',p:{mute:false,ampl:3,local:true,range:5,decay:1,radial:-2}},
 'wind':{name:'wind',title:'Wind',p:{mute:false,velocity:4,flow_viscosity:0.2,use_size:true}},
 'volume deform':{name:'volume_deform',title:'Sphere Volume',p:{radius:4,savegeom:true,geomlist:''}},
 'annotation':{name:'AnnotationObject',title:'AnnotationObject',p:{Message:'Select this object and open the PPG to edit this message.',Width:250,Height:250,Spacing:0,R:1,G:1,B:1,OffsetX:0,OffsetY:0,OffsetZ:0,Importance:1,Sender:'Neil',Receiver:'',Purpose:'',ShowOnlyPurpose:false,DistanceScaling:false,OffsetInView:false,DistanceFading:false,SizeScaling:1}}};
E39.fmt=v=>typeof v==='boolean'?(v?'True':'False'):String(v);
(()=>{const _c=cmd;cmd=function(P,label){const n=E39.cmdName(label),f=_c(P,label),T=E39.CTL[n];
 if(f&&T&&(/Primitive > Control Object$/.test(P)&&n!=='annotation'||/Primitive$/.test(P)&&n==='annotation'))return()=>{const before=new Set(objs);f();const o=sel;if(!o||before.has(o))return;
  o.name='';o.name=uniq(T.name);o.ctl34={title:T.title,p:JSON.parse(JSON.stringify(T.p))};o.pos=[0,0,0];o.rot=[0,0,0];o.scl=[1,1,1];dirty(o);changed();
  say('Created '+o.name+' ('+T.title+': '+Object.entries(o.ctl34.p).map(([k,v])=>k+'='+E39.fmt(v)).join(' ')+'). The settings are kept and can be changed with SetValue; AfterImage does not simulate them.')};
 return f}})();
(()=>{const _r=run;run=function(text){const t=String(text).trim();
 let m=t.match(/^SetValue\s*\(?\s*"(\w+)\.(\w+)"\s*,\s*(.+?)\s*\)?\s*$/i);
 if(m){const o=objs.find(q=>q.name.toLowerCase()===m[1].toLowerCase()&&q.ctl34);if(o){const k=Object.keys(o.ctl34.p).find(x=>x.toLowerCase()===m[2].toLowerCase());if(k){let v=m[3].replace(/^"|"$/g,'');const cur=o.ctl34.p[k];
   o.ctl34.p[k]=typeof cur==='boolean'?/^(true|1|-1)$/i.test(v):typeof cur==='number'?+v:v;changed();return say(o.name+'.'+k+' = '+E39.fmt(o.ctl34.p[k])+' (kept; not simulated)')}}}
 m=t.match(/^GetValue\s*\(?\s*"(\w+)\.(\w+)"\s*\)?\s*$/i);
 if(m){const o=objs.find(q=>q.name.toLowerCase()===m[1].toLowerCase()&&q.ctl34);if(o){const k=Object.keys(o.ctl34.p).find(x=>x.toLowerCase()===m[2].toLowerCase());if(k){say(o.name+'.'+k+' = '+E39.fmt(o.ctl34.p[k]));return o.ctl34.p[k]}}}
 return _r.apply(this,arguments)}})();

// ---------------------------------------------------------------- Get > Primitive > Polygon Mesh > Rhombicosidodecahedron
// Measured (m27.prim.Mesh.Rhombicosidodecahedron): 60 points, 20 triangles, 30 quads, 12 pentagons. Each triangle sits on a vertex D of a
// dodecahedron and each pentagon on a vertex I of the icosahedron (its dual); a corner is 1.986706 x unit(D) + 1.5 x unit(I) (fitted over all
// 60 points, error < 3e-5): NOT the uniform solid (the quads are 1.577 x 1.418 rectangles). Orientation: the standard dodecahedron
// (+-1,+-1,+-1), (0,+-1/phi,+-phi), (+-1/phi,+-phi,0), (+-phi,0,+-1/phi) turned about X by atan(1/phi), so an icosahedron vertex (a pentagon)
// points along +Y. Points come three by three, one triangle after another, in the measured order of the dodecahedron vertices (the table
// below); a triangle's corners run counter-clockwise seen from outside, starting at the corner toward the icosahedron vertex whose kind
// ((phi,1,0), (1,0,phi) or (0,phi,1) family) occurs once among its three (for the (1,1,1) vertices: the (phi,1,0) one).
// Was: AfterImage's own (uniform shape, other orientation, radius 3.2). Polygon order: triangles, then quads, then pentagons (the measured
// lists are the same sets; the quads' and pentagons' own order is AfterImage's).
E39.rhombi=function(){const ph=(1+Math.sqrt(5))/2,q=1/ph,c=Math.cos(Math.atan(q)),s=Math.sin(Math.atan(q)),R=p=>[p[0],p[1]*c-p[2]*s,p[1]*s+p[2]*c],U=p=>{const l=Math.hypot(...p);return p.map(x=>x/l)};
 const sg=[1,-1],D=[];sg.forEach(x=>sg.forEach(y=>sg.forEach(z=>D.push([x,y,z]))));sg.forEach(y=>sg.forEach(x=>D.push([x*q,y*ph,0])));sg.forEach(x=>sg.forEach(z=>D.push([x*ph,0,z*q])));sg.forEach(z=>sg.forEach(y=>D.push([0,y*q,z*ph])));
 const I=[];sg.forEach(y=>sg.forEach(x=>I.push({p:[x*ph,y,0],k:0})));sg.forEach(x=>sg.forEach(z=>I.push({p:[x,0,z*ph],k:1})));sg.forEach(z=>sg.forEach(y=>I.push({p:[0,y*ph,z],k:2})));
 const Du=D.map(p=>U(R(p))),Iu=I.map(o=>U(R(o.p))),A=1.986706,B=1.5,v=[],f=[],corner=new Map();
 const ccw=(ids,n)=>{const C=[0,1,2].map(k=>ids.reduce((t,i)=>t+v[i][k],0)/ids.length),e1=U(sub(v[ids[0]],C)),e2=cross(n,e1);return ids.slice().sort((a,b)=>{const ga=sub(v[a],C),gb=sub(v[b],C);return Math.atan2(dot(ga,e2),dot(ga,e1))-Math.atan2(dot(gb,e2),dot(gb,e1))})};
 Du.forEach((d,di)=>{const nb=Iu.map((u,ii)=>[dot(u,d),ii]).sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>x[1]),cnt=[0,0,0];nb.forEach(i=>cnt[I[i].k]++);
  const lone=nb.find(i=>cnt[I[i].k]===1&&(cnt[0]!==1||cnt[1]!==1||cnt[2]!==1||I[i].k===0)),base=v.length,ids=nb.map(ii=>{const p=Iu[ii].map((x,k)=>A*d[k]+B*x);corner.set(di+'_'+ii,v.length);return v.push(p)-1});
  let o=ccw(ids,d);const st=o.indexOf(corner.get(di+'_'+lone));o=o.slice(st).concat(o.slice(0,st));
  // number the three corners in that order
  const pts=o.map(i=>v[i]),old2new=new Map(o.map((i,j)=>[i,base+j]));pts.forEach((p,j)=>{v[base+j]=p});nb.forEach(ii=>corner.set(di+'_'+ii,old2new.get(corner.get(di+'_'+ii))));f.push([base,base+1,base+2])});
 const near=(a,b)=>dot(a,b);const dd=[];Du.forEach((a,i)=>Du.forEach((b,j)=>{if(i<j)dd.push([near(a,b),i,j])}));const top=Math.max(...dd.map(x=>x[0]));
 dd.filter(x=>x[0]>top-1e-6).forEach(([,i,j])=>{const sh=Iu.map((u,ii)=>ii).filter(ii=>corner.has(i+'_'+ii)&&corner.has(j+'_'+ii)),ids=sh.flatMap(ii=>[corner.get(i+'_'+ii),corner.get(j+'_'+ii)]),n=U(Du[i].map((x,k)=>x+Du[j][k]));f.push(ccw(ids,n))});
 Iu.forEach((u,ii)=>{const ids=Du.map((_,di)=>corner.get(di+'_'+ii)).filter(x=>x!==undefined);f.push(ccw(ids,u))});
 return[v,f]};
MESH['Rhombicosidodecahedron']=E39.rhombi;

// ---------------------------------------------------------------- Create > Model > New Model
// Measured (m27.model.NewModel: cube at the origin, sphere moved to 5,0,0, CreateModel "cube,sphere"): a model "Model" at (2.5,0,0), the two
// objects become its children and keep their global place (cube 0,0,0; sphere 5,0,0), and the model is selected. 2.5 is both the middle of
// the objects' centres and the middle of their joint bounding box (-4..9): the measurement cannot tell which; AfterImage uses the middle of
// the centres. Was: a group "Model" at the origin holding the names, objects left under the scene root.
(()=>{const _c=cmd;cmd=function(P,label){const n=E39.cmdName(label),f=_c(P,label);
 if(/Create > Model$/.test(P)&&n==='new model')return()=>{const src=sels.filter(o=>o&&objs.includes(o));if(!src.length)return f&&f();lastCmd=[P,label];
  const top=src.filter(o=>!src.some(p=>p!==o&&E39.isAnc(p,o))),G=top.map(o=>gx20(o).pos),c=[0,1,2].map(k=>G.reduce((t,p)=>t+p[k],0)/G.length);
  group('Model');const m=sel;m.model=true;m.pos=c;dirty(m);top.forEach(o=>parent20(o,m));setSel([m]);changed();say('New model '+m.name+' at '+c.map(x=>+x.toFixed(4)).join(', ')+' holds '+top.map(o=>o.name).join(', ')+' (they keep their place)')};
 return f}})();
E39.isAnc=(a,o)=>{for(let q=par20(o),i=0;q&&i<60;q=par20(q),i++)if(q===a)return true;return false};

// ---------------------------------------------------------------- Create > Skeleton > Duplicate Symmetry on a chain
// Measured (m27.skel.DuplicateSymmetry.chain: chain root,bone,bone1,eff; root moved 2,1,0; DuplicateSymmetry "root"): Softimage made NO copy;
// the scene is unchanged and the selection becomes the root's whole branch, root;bone;eff;bone1 (each level in turn, children in creation
// order). AfterImage made a mirrored copy "root1". Objects that are not chain elements keep the measured mirror of engine34 (m27...cube).
(()=>{const _c=cmd;cmd=function(P,label){const n=E39.cmdName(label),f=_c(P,label);
 if(/Create > Skeleton$/.test(P)&&n==='duplicate symmetry')return()=>{const src=sels.slice();if(!src.length||!src.some(o=>o.chain))return f&&f();lastCmd=[P,label];
  const out=[];src.forEach(r=>{const q=[r];while(q.length){const o=q.shift();if(!out.includes(o))out.push(o);objs.filter(k=>k.parent===o.name).forEach(k=>q.push(k))}});
  setSel(out);changed();say('Duplicate Symmetry on a chain: like the original, no copy is made; the branch is selected ('+out.map(o=>o.name).join(', ')+')')};
 return f}})();

// ---------------------------------------------------------------- Modify > Deform > Cluster Center (CreateClusterCenterWithNull)
// Measured (m27.deform2.ClusterCenterWithNull: sphere points 1,10,11,12): the centre null is named <object>_Point_ClsCtr, is a CHILD of the
// object, and sits at the average of the points (-1.8604,-0.0898,1.8604). AfterImage named it cluster_center under the scene root.
// Edge / polygon clusters are named _Edge_ / _Polygon_ by the same pattern (not measured). Being a child, the null now moves with the object:
// the points follow the null's place in the object's own space (so moving the object does not move the cluster twice).
(()=>{const _d=driven;driven=function(k,label){if(k!=='center')return _d.apply(this,arguments);const o=sel,c0=comp,before=new Set(objs);const r=_d.apply(this,arguments);const N=sel;
 if(!o||!N||before.has(N)===true||N.kind!=='null')return r;const op=o.stack[o.stack.length-1];if(!op||op.k!=='center')return r;
 const word={point:'Point',edge:'Edge',polygon:'Polygon'}[c0]||'Point';N.name=uniq(o.name+'_'+word+'_ClsCtr');op.p.ref=N.name;parent20(N,o);op.p.restL=unworld20(o)(gx20(N).pos);dirty(o);changed();
 say(N.name+' (child of '+o.name+') now carries '+op.p.ids.length+' points of '+o.name+': move it');return r}})();
(()=>{const _a=applyOp;applyOp=function(op,V0,o){if(op.k!=='center'||!op.p||!op.p.restL)return _a.apply(this,arguments);const r=objs.find(q=>q.name===op.p.ref);if(!r)return V0;
 const L=unworld20(o)(gx20(r).pos),d=L.map((x,k)=>x-op.p.restL[k]);return V0.map((q,i)=>op.p.ids.includes(i)?[q[0]+d[0],q[1]+d[1],q[2]+d[2]]:q)}})();

// ---------------------------------------------------------------- Create > Poly. Mesh > Curves To Mesh with two closed curves
// Measured (m27.gen.CurvesToMesh.hole: two circles, the second SCALED 0.5 as an object): an EMPTY mesh. Rule used (a hypothesis that fits):
// the operator reads each curve's own (local) control points, and filled regions cancel where contours coincide (even-odd); the two circles
// have the same local control points, so nothing is left. NOT measured: two closed curves that differ in their own points (AfterImage then
// keeps the earlier behaviour: one polygon from the first closed curve).
{const _ctm=curvesToMesh27;curvesToMesh27=function(){const c=sels.filter(o=>o.kind==='crvlist'&&cpOf11(o).closed);
 if(c.length>=2){const key=o=>cpOf11(o).p.map(p=>p.map(x=>x.toFixed(6)).join(',')).join(';'),cnt=new Map();c.forEach(o=>cnt.set(key(o),(cnt.get(key(o))||0)+1));
  const left=c.filter(o=>cnt.get(key(o))%2===1);if(!left.length){const o=add({kind:'polymsh',name:'polymsh',v:[],f:[]});say('Curves To Mesh: '+c.map(q=>q.name).join(', ')+' have the same own control points; their regions cancel and the new mesh '+o.name+' is empty (as the original)');return o}
  if(left.length<c.length)setSel(left)}
 return _ctm.apply(this,arguments)}}

// ---------------------------------------------------------------- Modify > Surf. Mesh > Shift UV
// Measured (m27.srfmod.ShiftUV: NURBS cylinder, ApplyTopoOp SrfShift; shiftu/shiftv 0.5, also 0.75 each): the 104 control points come out
// unchanged, in the same order. AfterImage rolled the rows and doubled the points (208). Now the control points stay; the shift values are
// kept on the surface (shift39) and reported. This changes nothing visible, so compare27 classes it NOCHANGE, not MATCH.
(()=>{const _c=cmd;cmd=function(P,label){const n=E39.cmdName(label),f=_c(P,label);
 if(/Modify > Surf\. Mesh$/.test(P)&&n==='shift uv')return()=>{const o=sel;if(!o||o.kind!=='surfmsh')return f&&f();lastCmd=[P,label];snap();o.shift39={shiftu:.5,shiftv:.5};changed();
  say('Shift UV on '+o.name+': shiftu=0.5 shiftv=0.5 kept; the control points stay as they are (as measured in the original)')};
 return f}})();

// ---------------------------------------------------------------- SplitEdge as a script command; Add Vertex
// Measured (m27.poly.AddVertex: SplitEdge "cube.edge[0]", 0.25): the new point is 0.25 PERCENT along edge 0 from its first point (y -3.98),
// i.e. the command's ratio is the operator's Ratio Edge in percent. run('SplitEdge "obj.edge[i,..]", ratio') applies it that way.
(()=>{const _r=run;run=function(text){const t=String(text).trim(),m=t.match(/^SplitEdge\s*\(?\s*"(\w+)\.edge\[([\d,\s-]+)\]"\s*(?:,\s*([-\d.eE]+))?/i);if(!m)return _r.apply(this,arguments);
 const o=objs.find(q=>q.name.toLowerCase()===m[1].toLowerCase());if(!o||!isMesh(o))return say('SplitEdge: no polygon mesh '+m[1]);const ids=[];m[2].split(',').forEach(s=>{const r=s.split('-').map(Number);for(let i=r[0];i<=(r.length>1?r[1]:r[0]);i++)ids.push(i)});
 setSel([o]);comp='edge';cs=new Set(ids);return topo12('SplitEdge',{ratioedge:m[3]!=null?+m[3]:50})}})();

// ---------------------------------------------------------------- SplitEdge with Parallel Edge Loop: numbering; Add Smooth Edge Loop on a picked edge
// Measured (results3 toposweep.SplitEdge.Cube.edge0 <<paralleledgeloop=True>>, m27.poly.AddSmoothEdgeLoop): new points numbered along the
// ring starting at the picked edge and going first into the polygon in which that edge runs backwards (edge 0 = 0-2, then 4-6, 5-7, 1-3).
// AfterImage's numbering was another walk. The polygons were already the measured ones.
E39.ringWalk=function(f,e0){const own=new Map();f.forEach((l,fi)=>l.forEach((a,i)=>own.set(a+'>'+l[(i+1)%l.length],fi)));const out=[[e0[0],e0[1]]],seen=new Set([[...e0].sort((a,b)=>a-b).join('_')]);
 const go=(a,b)=>{let x=a,y=b;for(let n=0;n<10000;n++){const fi=own.get(y+'>'+x);if(fi===undefined)return;const l=f[fi];if(l.length!==4)return;const i=l.indexOf(y),p=l[(i+2)%4],q=l[(i+3)%4];const k=[p,q].sort((u,w)=>u-w).join('_');if(seen.has(k))return;seen.add(k);out.push([p,q]);x=p;y=q}};
 go(e0[0],e0[1]);go(e0[1],e0[0]);return out};
{const OPS=TOPO12.OPS,base=OPS.SplitEdge;OPS.SplitEdge=function(v,f,T,P){const r=base.apply(this,arguments);if(!r||!P||!P.paralleledgeloop||T.type!=='edge'||!T.edges||T.edges.length!==1)return r;
 const n0=v.length;if(r.v.length<=n0)return r;const ring=E39.ringWalk(f,T.edges[0]),news=r.v.map((_,i)=>i).filter(i=>i>=n0),on=(p,a,b)=>{const ab=sub(b,a),ap=sub(p,a),L=dot(ab,ab);if(L<1e-12)return false;const t=dot(ap,ab)/L;if(t<-1e-6||t>1+1e-6)return false;const d=sub(ap,vm39(ab,t));return Math.hypot(...d)<1e-6};
 const order=[];ring.forEach(([a,b])=>{const k=news.find(i=>!order.includes(i)&&on(r.v[i],v[a],v[b]));if(k!==undefined)order.push(k)});if(order.length!==news.length)return r;
 const map=new Map(order.map((o,j)=>[o,n0+j]));return{v:r.v.slice(0,n0).concat(order.map(i=>r.v[i])),f:r.f.map(l=>l.map(i=>i>=n0?map.get(i):i))}}}
(()=>{const _c=cmd;cmd=function(P,label){const n=E39.cmdName(label),f=_c(P,label);
 if(/Modify > Poly\. Mesh$/.test(P)&&n==='add smooth edge loop tool')return()=>{if(sel&&isMesh(sel)&&comp==='edge'&&cs.size===1){lastCmd=[P,label];return topo12('SplitEdge',{paralleledgeloop:true,ratioedge:50})}return f&&f()};
 return f}})();

// ---------------------------------------------------------------- Duplicate Polygons, Disconnect Components (polygons, points)
// Measured (m27.poly.DuplicatePolygons = DuplicateMeshComponent cube.poly[0,1]; m27.poly.DisconnectComponent.poly cube.poly[0]; and the same
// numbering in results topo.ExtrudeComponentAxis/Normal.Cube.poly0/poly01 and .Sphere.poly0):
//  - every point on the selection's outline gets a copy at the same place, numbered after the old points in increasing old number;
//  - the selected polygons take the copies and the other polygons keep the old points, EXCEPT the first corner of the first selected polygon
//    (cube: point 0; sphere poly [9,2,0]: point 9) when other polygons use it too: there the selection keeps the old number and the other
//    polygons take its copy;
//  - Duplicate Polygons also joins the two sides with a zero-length wall along every outline edge [a, b, b', a'] (a, b the other side's
//    points, b', a' the selection's), selected polygons in order, edges in corner order; Disconnect adds no walls.
// Known gap: results topo.ExtrudeComponentAxis.Grid.poly0 numbers the copies 10,9,0,1 (not increasing); that case (a polygon on the grid's
// border) is not explained by this rule and is not one of these commands' measured cases.
E39.split=function(v,f,ids,walls){v=v.map(p=>p.slice());f=f.map(l=>l.slice());const S=new Set(ids),sp=[...S].sort((a,b)=>a-b);
 const cnt=new Map();sp.forEach(fi=>f[fi].forEach((a,i)=>{const b=f[fi][(i+1)%f[fi].length],k=Math.min(a,b)+'_'+Math.max(a,b);cnt.set(k,(cnt.get(k)||0)+1)}));
 const restUse=new Set();f.forEach((l,fi)=>{if(!S.has(fi))l.forEach(a=>restUse.add(a))});
 const outline=[];sp.forEach(fi=>f[fi].forEach((a,i)=>{const b=f[fi][(i+1)%f[fi].length];if(cnt.get(Math.min(a,b)+'_'+Math.max(a,b))===1)outline.push([a,b])}));
 const pts=[...new Set(outline.flat())].filter(a=>walls||restUse.has(a)).sort((a,b)=>a-b),cp=new Map();pts.forEach(a=>cp.set(a,v.push(v[a].slice())-1));
 const first=f[sp[0]][0],swap=cp.has(first)&&restUse.has(first);
 const selOf=a=>!cp.has(a)?a:(swap&&a===first?a:cp.get(a)),restOf=a=>!cp.has(a)?a:(swap&&a===first?cp.get(a):a);
 const nf=f.map((l,fi)=>S.has(fi)?l.map(selOf):l.map(restOf));
 if(walls)outline.forEach(([a,b])=>nf.push([restOf(a),restOf(b),selOf(b),selOf(a)]));return{v,f:nf,selOf,restOf,cp,outline}};
// a point: the polygons round it are taken in turn from the one in which its lowest-numbered edge leaves it, each time crossing the edge by
// which the turn leaves the point; each polygon gets its own copy in that order and the LAST one keeps the old point.
// Measured only on cube point 0 (m27.poly.DisconnectComponent.pnt: polygons 0 and 2 get copies 8 and 9, polygon 1 keeps 0).
E39.splitPoint=function(v,f,ids){v=v.map(p=>p.slice());f=f.map(l=>l.slice());[...new Set(ids)].sort((a,b)=>a-b).forEach(p=>{const own=E39.dirOwner(f),round=[];let fi=E39.firstOut(f,p);
  const all=f.map((l,i)=>l.includes(p)?i:-1).filter(i=>i>=0);if(all.length<2)return;
  for(let n=0;n<all.length&&fi>=0&&!round.includes(fi);n++){round.push(fi);const l=f[fi],i=l.indexOf(p),w=l[(i+1)%l.length];fi=own.has(w+'>'+p)?own.get(w+'>'+p):-1}
  all.forEach(i=>{if(!round.includes(i))round.push(i)});
  round.slice(0,-1).forEach(fi=>{const k=v.push(v[p].slice())-1;f[fi]=f[fi].map(a=>a===p?k:a)})});return{v,f}};
(()=>{const _c=cmd;cmd=function(P,label){const n=E39.cmdName(label),f=_c(P,label);
 if(/Modify > Poly\. Mesh$/.test(P)&&(n==='duplicate polygons'||n==='disconnect components'))return()=>{const o=sel;
  if(!o||!isMesh(o)||!cs.size||(comp!=='polygon'&&!(comp==='point'&&n==='disconnect components')))return f&&f();lastCmd=[P,label];snap();
  const r=comp==='polygon'?E39.split(o.v,o.f,[...cs].filter(i=>i<o.f.length),n==='duplicate polygons'):E39.splitPoint(o.v,o.f,[...cs].filter(i=>i<o.v.length));
  const k=cs.size;o.v=r.v;o.f=r.f;cs.clear();dirty(o);changed();say((n==='duplicate polygons'?'Duplicated ':'Disconnected ')+k+' '+comp+'(s) of '+o.name+': '+o.v.length+' points, '+o.f.length+' polygons')};
 return f}})();

// ---------------------------------------------------------------- Modify > Poly. Mesh > Extrude Along Curve
// Measured (m27.poly.ExtrudeAlongCurve: cube polygon 2 along a straight 2-point line (0,4,0)->(0,10,3), ExtrudeComponent defaults:
// subdivs 1, perpendicular on, autorotate off, start 0, end 100): the polygon is carried by (curve point - curve start) and turned by the
// smallest rotation that takes its normal onto the curve's direction; one ring per (Subdivisions + 1) step of each curve span (here a middle
// ring at 0.5 and the end), joined by walls. Numbering: the end ring first (copies in increasing old number, with the first-corner exception
// of Duplicate Polygons above), then the middle rings as the walls need them (wall [a, b, ring(b), ring(a)], ring(b) made first).
// NOT measured: curved paths (AfterImage turns each ring by the curve's direction at that ring), the other settings.
E39.alongCurve=function(o,ids,c,S=1,dup=false){const W=G11.world(c),spans=NC11.spans(W),N=(S+1)*Math.max(1,spans),toL=unworld20(o),U=p=>{const l=Math.hypot(...p);return l?p.map(x=>x/l):p};
 const at=u=>toL(NC11.at(W,Math.min(spans,Math.max(0,u)))),tan=u=>{const h=1e-4*spans,a=at(Math.max(0,u-h)),b=at(Math.min(spans,u+h));return U(sub(b,a))};
 if(dup){const v=o.v.map(p=>p.slice()),f=o.f.map(l=>l.slice()),sp=[...new Set(ids)].sort((a,b)=>a-b),capPts=[...new Set(sp.flatMap(fi=>o.f[fi]))],C=[0,1,2].map(k=>capPts.reduce((t,a)=>t+o.v[a][k],0)/capPts.length),
   n0=U(sp.map(fi=>fn39(o.v,o.f[fi])).reduce((s,n)=>va39(s,n),[0,0,0])),P0=at(0),rotTo=E39.rotTo;
  for(let j=1;j<=N;j++){const u=spans*j/N,R=rotTo(n0,tan(u)),d=sub(at(u),P0),m=new Map();sp.forEach(fi=>f.push(o.f[fi].map(a=>{if(!m.has(a))m.set(a,v.push(va39(va39(C,R(sub(o.v[a],C))),d))-1);return m.get(a)})))}
  return{v,f}}
 const r=E39.split(o.v,o.f,ids,false),v=r.v,f=r.f,sp=[...new Set(ids)].sort((a,b)=>a-b),capPts=[...new Set(sp.flatMap(fi=>o.f[fi]))];
 const C=[0,1,2].map(k=>capPts.reduce((t,a)=>t+o.v[a][k],0)/capPts.length),n0=U(sp.map(fi=>fn39(o.v,o.f[fi])).reduce((s,n)=>va39(s,n),[0,0,0])),P0=at(0);
 const rotTo=E39.rotTo;
 return E39.alongRest(o,ids,c,S,r,v,f,sp,capPts,C,n0,P0,at,tan,spans,N,rotTo)};
E39.rotTo=(a,b)=>{const U=p=>{const l=Math.hypot(...p);return l?p.map(x=>x/l):p};const ax=cross(a,b),s=Math.hypot(...ax),c=dot(a,b);if(s<1e-12)return c>0?p=>p.slice():p=>{const t=Math.abs(a[0])<.9?[1,0,0]:[0,1,0],k=U(cross(a,t));return sub(vm39(k,2*dot(k,p)),p)};const k=ax.map(x=>x/s),th=Math.atan2(s,c);
  return p=>{const kc=cross(k,p),kd=dot(k,p);return p.map((x,i)=>x*Math.cos(th)+kc[i]*Math.sin(th)+k[i]*kd*(1-Math.cos(th)))}};
E39.alongRest=function(o,ids,c,S,r,v,f,sp,capPts,C,n0,P0,at,tan,spans,N,rotTo){
 const place=(p,j)=>{const u=spans*j/N,R=rotTo(n0,tan(u)),d=sub(at(u),P0);return va39(va39(C,R(sub(p,C))),d)};
 const outline=r.outline,ringPts=[...new Set(outline.flat())],last=new Map();ringPts.forEach(a=>last.set(a,r.selOf(a)));
 capPts.forEach(a=>{v[r.selOf(a)]=place(o.v[a],N)});
 const rings=[new Map(ringPts.map(a=>[a,r.restOf(a)]))];for(let j=1;j<N;j++)rings.push(new Map());rings.push(last);
 for(let j=1;j<=N;j++)outline.forEach(([a,b])=>{const R0=rings[j-1],R1=rings[j];[b,a].forEach(x=>{if(!R1.has(x))R1.set(x,v.push(place(o.v[x],j))-1)});f.push([R0.get(a),R0.get(b),R1.get(b),R1.get(a)])});
 return{v,f}};
(()=>{const _c=cmd;cmd=function(P,label){const n=E39.cmdName(label),f=_c(P,label);
 if(/Modify > Poly\. Mesh$/.test(P)&&(n==='extrude along curve'||n==='duplicate polygons along curve'))return()=>{const o=sels.find(isMesh),c=sels.find(q=>q.kind==='crvlist');
  if(!o||!c||comp!=='polygon'||!cs.size)return f&&f();const ids=[...cs].filter(i=>i<o.f.length),dup=n!=='extrude along curve';lastCmd=[P,label];snap();const r=E39.alongCurve(o,ids,c,dup?4:1,dup);o.v=r.v;o.f=r.f;cs.clear();setSel([o]);dirty(o);changed();
  say((dup?'Duplicated ':'Extruded ')+ids.length+' polygon(s) of '+o.name+' along '+c.name+': '+o.v.length+' points, '+o.f.length+' polygons')};
 return f}})();

// ---------------------------------------------------------------- Modify > Poly. Mesh > Apply Thickness
// Measured (m27.poly.ApplyThickness.grid, an ICE "Apply Thickness" tree; only the first 100 of 162 points are printed and no polygon list):
// the grid's inner points rise 0.5 along the normal and its border points stay; the next points are copies of the border points 0.5 up,
// in DECREASING old number (80, 79, .., 72, 71, 63, 62, 54, ...). 162 = 2 x 81 points and 160 = 64 + 64 + 32 polygons, so AfterImage builds
// a slab 0.5 thick: top = the moved inner points + the raised border copies, bottom = copies of the inner points left at their old place
// (increasing old number) + the old border points, walls along the border. NOT measured: points 100-161 (the inner copies), the polygons and
// their order, meshes other than the grid. Was: a shell 0.4 below, every point copied in order.
E39.thick=function(o,t){const v=o.v.map(p=>p.slice()),f=o.f.map(l=>l.slice()),n=v.length,cnt=new Map();f.forEach(l=>l.forEach((a,i)=>{const b=l[(i+1)%l.length],k=Math.min(a,b)+'_'+Math.max(a,b);cnt.set(k,(cnt.get(k)||0)+1)}));
 const bE=[];f.forEach(l=>l.forEach((a,i)=>{const b=l[(i+1)%l.length];if(cnt.get(Math.min(a,b)+'_'+Math.max(a,b))===1)bE.push([a,b])}));const border=new Set(bE.flat()),used=new Set(f.flat());
 const nr=v.map(()=>[0,0,0]);f.forEach(l=>{const q=fn39(v,l);l.forEach(a=>{nr[a]=va39(nr[a],q)})});const un=p=>{const l=Math.hypot(...p);return l?p.map(x=>x/l):p};
 const up=a=>va39(o.v[a],vm39(un(nr[a]),t)),top=new Map(),bot=new Map();
 [...border].sort((a,b)=>b-a).forEach(a=>top.set(a,v.push(up(a))-1));
 for(let a=0;a<n;a++)if(used.has(a)&&!border.has(a)){bot.set(a,v.push(o.v[a].slice())-1);v[a]=up(a);top.set(a,a)}
 border.forEach(a=>bot.set(a,a));const nf=f.map(l=>l.map(a=>top.get(a)));f.forEach(l=>nf.push(l.slice().reverse().map(a=>bot.get(a))));bE.forEach(([a,b])=>nf.push([bot.get(b),bot.get(a),top.get(a),top.get(b)]));return{v,f:nf}};
(()=>{const _P=POLY['apply thickness'];POLY['apply thickness']=function(){const o=sel;if(!o||!isMesh(o)||comp!=='object'&&cs.size)return _P&&_P.apply(this,arguments);snap();const r=E39.thick(o,.5);o.v=r.v;o.f=r.f;dirty(o);changed();say('Applied thickness 0.5 to '+o.name+': '+o.v.length+' points, '+o.f.length+' polygons')};
 const _c=cmd;cmd=function(P,label){const n=E39.cmdName(label),f=_c(P,label);if(/Modify > Poly\. Mesh$/.test(P)&&n==='apply thickness')return()=>{lastCmd=[P,label];POLY['apply thickness']()};return f}})();

// ---------------------------------------------------------------- Modify > Poly. Mesh > Dissolve and Clean Adjacent Vertices: the clean step
// Measured (m27.poly.DissolveClean.Cube.pnt0: 4 points 4 triangles; .Grid.edge[60,61]: 80 points, grid point 36 gone): after the dissolve,
// every point next to what was dissolved that is left on only two edges is removed from its polygons (cube corners 1, 2, 4; the grid's
// border point 36), and the points are renumbered the original's way (each hole takes the last point). Points left on three or more edges
// stay (m27.poly.DissolveClean.Grid.pnt40, already matched). Was: the dissolve only.
(()=>{const _c=cmd;cmd=function(P,label){const n=E39.cmdName(label),f=_c(P,label);
 if(/Modify > Poly\. Mesh$/.test(P)&&n==='dissolve and clean adjacent vertices'&&f)return()=>{const o=sel;if(!o||!isMesh(o)||!cs.size||comp==='object')return f();
  const E=edges(o),near=new Set(),key=p=>p.map(x=>x.toFixed(6)).join(',');
  if(comp==='point')cs.forEach(i=>E.forEach(([a,b])=>{if(a===i)near.add(b);if(b===i)near.add(a)}));else if(comp==='edge')cs.forEach(i=>(E[i]||[]).forEach(a=>near.add(a)));else cs.forEach(i=>(o.f[i]||[]).forEach(a=>near.add(a)));
  if(comp==='point')cs.forEach(i=>near.delete(i));const keys=new Set([...near].map(a=>key(o.v[a])));f();if(!objs.includes(o))return;
  const deg=new Map();TOPO12.sedges(o.f).forEach(([a,b])=>{deg.set(a,(deg.get(a)||0)+1);deg.set(b,(deg.get(b)||0)+1)});
  const gone=o.v.map((p,i)=>i).filter(i=>keys.has(key(o.v[i]))&&deg.get(i)===2);if(!gone.length)return;
  const G=new Set(gone),nf=o.f.map(l=>l.filter(a=>!G.has(a))).filter(l=>l.length>=3),r=E39.swapRemove(o.v,nf,gone);o.v=r.v;o.f=r.f;dirty(o);changed();
  say('Dissolve and Clean: also removed '+gone.length+' point(s) left on two edges: '+o.v.length+' points, '+o.f.length+' polygons')};
 return f}})();
