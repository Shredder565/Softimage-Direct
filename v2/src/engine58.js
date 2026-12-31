// ================================================================ engine58 (round 58, workspace a58)
// 1. Get > Primitive > Camera (Perspective, Telephoto, Wide Angle, Orthographic) and Light > Spot / Light Box build the original's rigs.
//    Measured (softimage-results7b m27.prim.Camera.* / m27.prim.Light.*, scene listing name:type:parent and global/local transforms) and
//    explained by the install's DSScripts/primitives.vbs (GetPrimCameraDefaultProc / GetPrimLightProc):
//    - camera: a root null "<name>_Root" (type CameraRoot) is made, then the camera "<name>" and its interest "<name>_Interest"; the root is
//      moved to the camera's global position and both are parented under it; the root is then selected (branch). The name is "Camera" when
//      none is given, and the new scene already has Camera_Root / Camera / Camera_Interest, so the first new rig is Camera_Root1, Camera1,
//      Camera_Interest1. Measured: root global (0,2,20) not turned; camera global (0,2,20,-5.7106,0,0), local (0,0,0,-5.7106,0,0);
//      interest global (0,0,0), local (0,-2,-20).
//    - spot (Spot and Light Box): the light is made with an empty name, so it is "light" (the scene has one: "light1"), its root is
//      "" & "_Root" = "_Root" (type SpotRoot) and its interest "_Interest" (SpotInterest). Root global (3,3,3); light global
//      (3,3,3,-35.2644,45,0); interest global (0,0,0).
//    - the other lights (Infinite, Neon, Point, Flat): one light "light1" at the origin, not turned (measured; was named after the preset).
//    The camera / spot always points its -Z axis at its interest (Softimage's interest constraint; the measured start rotations are exactly
//    that aim with no roll: -5.7106 = atan(-2/20), (-35.2644, 45) = aim from (3,3,3) at the origin). AfterImage re-aims on every change
//    (moving the interest, the root or the camera itself turns the camera; its own rotation is overridden), keeping Y up and no roll.
//    NOT measured: the aim after moving the interest (next_tests_58.py asks), the preset lens/light values (not built), the icons' shapes.
//    The scene's own default camera (the Camera view) is unchanged: it is not an object in AfterImage.
const E58=(()=>{
const RES=new Set(['Camera_Root','Camera','Camera_Interest','light']);   // the new scene's own rig and light (not objects in AfterImage)
const nm=b=>{let n=b,i=0;while(RES.has(n)||objs.some(o=>o.name===n))n=b+(++i);return n};
const segs=s=>{const v=[],f=[];s.forEach(l=>f.push(l.map(p=>v.push(p.slice())-1)));return{v,f}};
const cross=r=>segs([[[-r,0,0],[r,0,0]],[[0,-r,0],[0,r,0]],[[0,0,-r],[0,0,r]]]);
// camera icon: a body box and a lens opening towards -Z (the way it looks)
const camGeo=()=>{const b=(x,y,z)=>[x,y,z],w=.4,h=.3,d=.5,L=[];const c=[b(-w,-h,-d),b(w,-h,-d),b(w,h,-d),b(-w,h,-d)],k=[b(-w,-h,d),b(w,-h,d),b(w,h,d),b(-w,h,d)];
 L.push([...c,c[0]],[...k,k[0]]);for(let i=0;i<4;i++)L.push([c[i],k[i]]);const e=[b(-.35,-.25,-1.1),b(.35,-.25,-1.1),b(.35,.25,-1.1),b(-.35,.25,-1.1)];
 L.push([...e,e[0]]);for(let i=0;i<4;i++)L.push([b(c[i][0]*.4,c[i][1]*.4,-d),e[i]]);return segs(L)};
const lightGeo=()=>{const s=[];for(let i=0;i<6;i++){const a=i/6*Math.PI;s.push([[Math.cos(a)*.9,Math.sin(a)*.9,0],[-Math.cos(a)*.9,-Math.sin(a)*.9,0]])}s.push([[0,0,-.9],[0,0,.9]]);return segs(s)};
const mk=(kind,name,g,extra)=>{const o={kind,name:nm(name),v:g.v,f:g.f,open:true,pos:[0,0,0],rot:[0,0,0],scl:[1,1,1],stack:[],...extra};objs.push(o);return o};
// global rotation that turns -Z towards d, Y kept up, no roll
const aimM=d=>{const L=Math.hypot(...d);if(L<1e-12)return null;const rx=Math.atan2(d[1],Math.hypot(d[0],d[2]))*180/Math.PI,ry=Math.atan2(-d[0],-d[2])*180/Math.PI;return R20([rx,ry,0])};
function aimAll(){objs.forEach(o=>{if(!o.aim58)return;const t=objs.find(q=>q.name===o.aim58&&q!==o);if(!t)return;const E=gx20(o).pos,I=gx20(t).pos,M=aimM(I.map((x,k)=>x-E[k]));if(M)setG20(o,{M})})}
function rig(kind,preset){// kind 'camera' | 'spot'
 snap();const base=kind==='camera'?'Camera':'',at=kind==='camera'?[0,2,20]:[3,3,3];
 const root=mk('null',base+'_Root',cross(.5),{si58:kind==='camera'?'CameraRoot':'SpotRoot',preset58:preset});
 const obj=kind==='camera'?mk('camera','Camera',camGeo(),{si58:'camera',preset58:preset}):mk('light','light',lightGeo(),{si58:'light',preset58:preset});
 const it=mk('null',base+'_Interest',cross(.3),{si58:kind==='camera'?'CameraInterest':'SpotInterest'});
 root.pos=at.slice();obj.parent=root.name;it.parent=root.name;obj.pos=[0,0,0];it.pos=at.map(x=>-x);obj.aim58=it.name;aimAll();
 [root,obj,it].forEach(o=>dirty&&dirty(o));setSel([root]);changed();say('Created '+root.name+': '+obj.name+' aimed at '+it.name+' ('+preset+')');return root}
function plainLight(preset){snap();const o=mk('light','light',lightGeo(),{si58:'light',preset58:preset});dirty&&dirty(o);setSel([o]);changed();say('Created '+o.name+' ('+preset+' light)');return o}
const CAMS=['perspective','telephoto','wide angle','orthographic'],SPOTS=['spot','light box'],PLAIN=['infinite','neon','point','flat'];
const _cmd58=cmd;cmd=function(P,label){const n=String(label).toLowerCase().trim();
 if(typeof P==='string'){
  if(/Primitive > Camera$/.test(P)&&CAMS.includes(n))return()=>{lastCmd=[P,label];rig('camera',label)};
  if(P==='View Camera'&&/^new camera > /i.test(label)&&CAMS.includes(n.replace(/^new camera > /,'')))return()=>{lastCmd=['Get > Primitive > Camera',label.replace(/^New Camera > /i,'')];rig('camera',label.replace(/^New Camera > /i,''))};
  if(/Primitive > Light$/.test(P)&&SPOTS.includes(n))return()=>{lastCmd=[P,label];rig('spot',label)};
  if(/Primitive > Light$/.test(P)&&PLAIN.includes(n))return()=>{lastCmd=[P,label];plainLight(label)}}
 return _cmd58.apply(this,arguments)};
{const _ch58=changed;changed=function(){try{aimAll()}catch(e){}return _ch58.apply(this,arguments)}}
return{aimAll,rig,nm}})();

// ---------------------------------------------------------------- 2. Disconnect Components on points: which polygon gets which copy
// Measured on four points (m27.poly.DisconnectComponent.pnt cube point 0; m39.disconnect.cube.pnt5, .cube.pnt07, .sphere.pnt20): the polygons
// round the point are listed by polygon number; the FIRST of the list gets a new copy of the point (numbered after the existing points) and is
// taken off the list by moving the list's LAST entry into its place; this repeats until one polygon is left, which keeps the old point.
// Cube point 0: polygons [0,1,2] -> 0 gets 8, then [2,1] -> 2 gets 9, 1 keeps 0. Sphere point 20: [12,13,20,21] -> 12 gets 58, then
// [21,13,20] -> 21 gets 59, then [20,13] -> 20 gets 60, 13 keeps 20 (round 39's walk round the point got 20 and 21 the other way round).
// Several points: one after the other in increasing point number (cube 0 then 7, measured).
E39.splitPoint=function(v,f,ids){v=v.map(p=>p.slice());f=f.map(l=>l.slice());[...new Set(ids)].sort((a,b)=>a-b).forEach(p=>{
  const L=f.map((l,i)=>l.includes(p)?i:-1).filter(i=>i>=0);if(L.length<2)return;
  while(L.length>1){const fi=L[0],k=v.push(v[p].slice())-1;f[fi]=f[fi].map(a=>a===p?k:a);const last=L.pop();if(L.length)L[0]=last}});return{v,f}};
