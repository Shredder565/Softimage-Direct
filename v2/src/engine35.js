// engine35
// ---------------------------------------------------------------- round 35: Polygon Reduction and Bevel against softimage-results7b (red7.*, bev7b.*)
// Geomorph's last step. With Geomorph on, the step that does not fit is made part of the way (engine23). When that step is the one that would leave
// fewer than 3 points (the end of the reduction), Softimage measures (red7.geomorph.*, red5.geomorph.Cube, red23.set.Cube.geomorph=True):
//  - once the fraction reaches 1 the result is an empty mesh (cube fresh at Ratio 75 and over, pulled box fresh at 75 and over);
//  - on a re-run from the operator's cache (a Ratio change straight after another Ratio change, engine23's replay23) the fraction is
//    (points x Ratio - points removed) / (points left - 1), as if the last step took the mesh down to a single point, instead of / (points in the
//    step): cube 4 points left, 2 in the step: fresh 52.5% -> 3.6, in turn -> 3.7333 (= 4 - 4 x 0.2/3); pulled box 3 left, 1 in the step: fresh 65% ->
//    0.27, in turn -> 0.285 (half the move). Steps that are not the last keep the plain fraction in turn too (red5.geomorph.Grid / Sphere).
(()=>{const OPS=TOPO12.OPS,base=OPS.PolygonReduction;
 OPS.PolygonReduction=function(v,f,T,P){const r=base.apply(this,arguments);
  try{const full=Object.assign({},TOPO16.DEFS.PolygonReduction.start,P||{});
   if(!r||!r.v||!r.v.length||!T||T.type!=='obj'||!full.geomorph||+full.ratiomethod||full.uselod||+full.cachetype===2||typeof RED23==='undefined')return r;
   const n0=new Set(f.flat()).size,nl=r.v.length;
   // the same run without Geomorph, stopped at the same count: the points before the partial step
   const b=RED23.run(v,f,Object.assign({},full,{geomorph:false,keep23:nl}));if(!b||b.v.length!==nl||b.f.length!==r.f.length)return r;
   const moved=[];r.v.forEach((q,i)=>{const p=b.v[i];if(Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1])+Math.abs(q[2]-p[2])>1e-9)moved.push(i)});
   const g=Math.round(moved.length/2);if(!g||nl-g>=3)return r;          // not the last step
   const part=n0*(+full.ratio)/100-(n0-nl);if(part<=0)return r;
   const f0=part/g,f1=full.replay23?part/(nl-1):f0;
   if(f1>=1-1e-9)return{v:[],f:[]};
   const k=f1/f0;return{v:r.v.map((q,i)=>{const p=b.v[i];return[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,p[2]+(q[2]-p[2])*k]}),f:r.f}}
  catch(e){return r}}})();
// ---------------------------------------------------------------- Polygon Reduction: changes made to engine23's run (RED23.run) by editing its text
// Each change names the exact piece of engine23 it replaces; if engine23 changes so that a piece is not found, nothing is changed (warning in console).
const RED35={patches:[],applied:false};
RED35.patch=(from,to,why)=>RED35.patches.push([from,to,why]);
RED35.build=()=>{if(typeof RED23==='undefined'||!RED23.run)return;let s=RED23.run.toString();const bad=[];
 RED35.patches.forEach(([a,b])=>{const i=s.indexOf(a);if(i<0||s.indexOf(a,i+1)>=0){bad.push(a.slice(0,60));return}s=s.slice(0,i)+b+s.slice(i+a.length)});
 if(bad.length){console.warn('engine35: engine23 text not found, Polygon Reduction left as it was:',bad);return}
 try{const f=(0,eval)('('+s+')');RED35.orig=RED23.run;RED23.run=f;RED35.applied=true}catch(e){console.warn('engine35: patched run did not compile',e)}};
// Full Quad Loop Collapse (red7.fql.*, red5.fql.*): measured on flat grids numbered both ways (3x3, 4x3 cells, the 9x9 Grid primitive) the loops go
// in edge-number order from the corner point 0: the second row, the second column, then (Grid) every row next to the first border, then the columns;
// and on the bumpy grid the loop through edge 10 (not 17, whose cost is -1e-14 in AfterImage's arithmetic) goes first. So with Full Quad Loop
// Collapse on, a flat edge is not put in the "free" class (ordered by fan area, engine23) but costs 0 like any other edge whose cheapest place costs
// 0, a cost below 0 (rounding) counts as 0, and equal costs go by edge number. Each loop edge collapses to its OWN cheapest place (bumpy grid: the two
// border edges keep one end each, the inner ones go to their middles); only flat edges (no cheapest place) take the side of the chosen edge.
RED35.patch("if(c[0]+c[1]+c[2]<1e-30)return[0,area(a)+area(b),0.5];return[1,c[k],[0,1,0.5][k]]",
 "if(c[0]+c[1]+c[2]<1e-30){if(P.fullquadloopcollapse)return[1,0,0,0,1];return[0,area(a)+area(b),0.5]}return[1,P.fullquadloopcollapse?Math.max(0,c[k]):c[k],[0,1,0.5][k]]");
RED35.patch("key.set(e,{st:r[0],c:r[1],t:r[2],mx:r[3]})","key.set(e,{st:r[0],c:r[1],t:r[2],mx:r[3],flat:r[4]})");
RED35.patch("L.forEach(e=>{const k=key.get(e);if(k)k.t=E[e][0]===side.get(e)?t0:1-t0})","L.forEach((e,i)=>{const k=key.get(e);if(k&&(i===0||k.flat||k.st===0))k.t=E[e][0]===side.get(e)?t0:1-t0})");
// A loop that does not fit the count stops the reduction there (red7.fql.grid43 keep16: the first loop in order is a row of 5 and 4 points may go,
// so nothing goes, though a column of 4 would fit; red7.fql.Grid.low keep49 / 42 / 25 / 20 likewise); engine23 passed over to the next loop.
RED35.patch("if(P.fullquadloopcollapse&&group.length>1&&(remain-need<0||nalive-group.length<minKeep)&&remain>0){group.forEach(e=>{const k=key.get(e);if(k)k.st=6});continue}","");
// Metric 1/2: an edge whose two points are each on one polygon only (the last quad of the strip and of the 3x3 grid) does not go to the
// middle: point a stays and b comes onto it (red7.metric*.strip* keep3, red5.metric*.strip / grid3 keep3; the cost is unchanged).
RED35.patch("if(mode===0){c=cb;t=0}","if(mode===2){let na=0,nb=0;vf[a].forEach(fi=>{if(F[fi])na++});vf[b].forEach(fi=>{if(F[fi])nb++});if(na===1&&nb===1&&sm>1e-20){t=0;c=cb;return[st,c,t,Math.max(ca,cb)]}}if(mode===0){c=cb;t=0}");
RED35.build();
