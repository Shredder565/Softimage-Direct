// engine38: round 36b (UI): what the k36.* measurements (golden/softimage-results9.txt, tests cmp36/next_tests_36.py) settle.
// Comparison script: cmp36/compare36.py.
const E38=(()=>{
// ================================================================ 1. Frame Selection / Frame All in the Camera view: the distance
// Measured (k31.cam.frame*, k36.frame.*; Camera at its start: fov 53.638 horizontal, aspect 16:9, looking 5.71 degrees down):
//   cube 4 / 8 / 16 -> 10.6568 / 21.3136 / 42.6272; sphere radius 4 -> 21.3136 (= the 8-unit cube: the bounding box counts, not the points);
//   grid 8x8 (flat) -> 12.6835; two cube points 8 apart in Y and Z -> 21.3136; cube at x=6 + sphere (box 14x8x8) -> 21.3136 (the width does not count);
//   one point -> 2.4341.
// One rule fits them all: take the 8 corners of the world bounding box into the camera's axes; with H its extent along the camera's up axis and D
// its extent along the line of sight, distance = 0.9341539*H + 1.4999234*D (least squares over the cube and grid lines; every eye coordinate then agrees to the
// 4 printed decimals). A box of no size (one point) counts as H = D = 1 (2.4341 = 0.9341539 + 1.4999234).
// The two constants come from the cube and grid lines; the sphere, the point pair, frame.All and the single point check them.
// NOT measured: another field of view or aspect (the up-axis factor is scaled here by tan(26.819 deg) / tan(fov/2), a guess), a box wide enough for
// the width to matter, a box thin in only one camera axis other than the grid's.
const KH=0.9341539,KD=1.4999234,T0=Math.tan(53.638/2*Math.PI/180);
function camDist(P){const lo=[1e30,1e30,1e30],hi=[-1e30,-1e30,-1e30];P.forEach(p=>p.forEach((x,k)=>{lo[k]=Math.min(lo[k],x);hi[k]=Math.max(hi[k],x)}));
 const c=lo.map((x,k)=>(x+hi[k])/2),f=camFrame15(),fw=f.e.map(x=>-x),up=f.up;let h0=1e30,h1=-1e30,d0=1e30,d1=-1e30;
 for(let i=0;i<8;i++){const q=[i&1?hi[0]:lo[0],i&2?hi[1]:lo[1],i&4?hi[2]:lo[2]],a=q[0]*up[0]+q[1]*up[1]+q[2]*up[2],b=q[0]*fw[0]+q[1]*fw[1]+q[2]*fw[2];h0=Math.min(h0,a);h1=Math.max(h1,a);d0=Math.min(d0,b);d1=Math.max(d1,b)}
 let H=h1-h0,D=d1-d0;if(H<1e-9&&D<1e-9&&hi.every((x,k)=>x-lo[k]<1e-9)){H=1;D=1}
 const fov=+S15.v['Camera.camera'].fov||53.638,kh=KH*T0/Math.tan(fov/2*Math.PI/180);return{c,d:kh*H+KD*D}}
function frameCam(v,P){if(!P.length)return 0;if(v.n!=='Camera')return E31.frameView(v,P);const r=camDist(P);S15.interest=r.c;dist=Math.max(1e-3,r.d);return 1}
function viewCmd(label,all,fn,none){const vs=all?V.slice():[E31.actV()];let n=0;vs.forEach(v=>{const s=E31.camGet(v);if(fn(v)){n++;if(JSON.stringify(s)!==JSON.stringify(E31.camGet(v)))E31.camPush(v,s)}});draw();say(n?label+(all?' (all 3D views)':' ('+vs[0].n+')'):none)}
const frameSel=all=>()=>viewCmd('Frame Selection',all,v=>frameCam(v,E31.selPts()),'Frame Selection: nothing selected');
const frameAll=all=>()=>viewCmd('Frame All',all,v=>frameCam(v,E31.allPts()),'Frame All: the scene is empty');
E31.frameSel=frameSel;E31.frameAll=frameAll;
K31('XSI','Frame Selection',frameSel(0));K31('XSI','Frame Selection (All 3D Views)',frameSel(1));K31('XSI','Frame All',frameAll(0));K31('XSI','Frame All (All 3D Views)',frameAll(1));

// ================================================================ 2. Shrink Selection on points
// Measured with the point filter on (k36.shrink.Cube.pnt.18): cube points 1-7 shrink to point 7 alone. selection.vbs shrinks by
// InvertSelection / GrowSelection / InvertSelection, and Grow on points takes every point of the polygons round a point (k31.grow.*, engine36):
// the inverse {0} grows to 0-6, whose inverse is {7}. engine31 grew points along edges only (giving 3, 5, 6, 7). Points on a boundary edge are
// then dropped as before (k36.shrink.Grid.pnt.6: the 7x7 inner points). Edges and polygons were already as measured.
function shrinkPts(){if(!sel||comp!=='point'||!cs.size)return false;const o=sel;if(!o.f||!o.f.length||o.open)return false;const n=ev(o).length,inv=new Set();for(let i=0;i<n;i++)if(!cs.has(i))inv.add(i);
 const g=new Set(inv);o.f.forEach(l=>{if(l.some(i=>inv.has(i)))l.forEach(i=>g.add(i))});const keep=new Set();for(let i=0;i<n;i++)if(!g.has(i))keep.add(i);
 const cnt=new Map();o.f.forEach(l=>l.forEach((a,i)=>{const b=l[(i+1)%l.length],k=a<b?a+'_'+b:b+'_'+a;cnt.set(k,(cnt.get(k)||0)+1)}));
 cnt.forEach((c,k)=>{if(c===1)k.split('_').forEach(x=>keep.delete(+x))});
 cs.clear();keep.forEach(i=>cs.add(i));draw();say('Shrink Selection: '+cs.size+' point'+(cs.size===1?'':'s')+' selected on '+o.name);return true}
{const _c=cmd;cmd=function(P,label){const f=_c.apply(this,arguments);if(P==='MCP Select'&&label==='Shrink Selection'&&f)return function(){if(shrinkPts())return;return f.apply(this,arguments)};return f}}
return{camDist,frameCam,shrinkPts}})();
