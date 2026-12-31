// engine27
// (engine26 layer lives in engine26.js; not repeated here)

// ---------------------------------------------------------------- round 27: Model tab coverage pass
// Create > Poly. Mesh > Curves To Mesh (operator CurveListToMesh). Measured (softimage-results4 opall.ApplyGenOp.CurveListToMesh, inputs circle;arc):
// one polygon of 48 points made from the FIRST curve only (the arc is not used), every point ON the curve at parameter k/3, k = 0 .. 3 x spans - 1,
// in the curve's own direction, starting at its parameter 0. The operator's settings say why: stepcontour = 3 (points per span of the contour),
// closecurves on, filtercolinear on with minangle_colinear = 178 (a point whose corner is that flat or flatter is dropped).
// Was: the curve's drawn points (32 for the circle), not points on the curve.
// Built as the rule; only the closed cubic case is measured. Open curves (closed by the operator) and the colinear filter on degree-1 curves are
// the settings' documented meaning, not measured: the next batch has m27.gen.CurvesToMesh.square / .arc / .hole.
const CTM27={step:3,colinear:178,
 points(c,step){const W=G11.world(c),n=NC11.spans(W),N=W.closed?n*step:n*step+1,v=[];for(let k=0;k<N;k++)v.push(NC11.at(W,k/step));return CTM27.filter(v)},
 filter(v){const ang=(a,b,c)=>{const u=sub(a,b),w=sub(c,b),lu=Math.hypot(...u),lw=Math.hypot(...w);if(lu<1e-9||lw<1e-9)return 180;return Math.acos(Math.max(-1,Math.min(1,dot(u,w)/(lu*lw))))*180/Math.PI};
  let out=v.slice(),changed=true;while(changed&&out.length>3){changed=false;for(let i=0;i<out.length&&out.length>3;i++){const a=out[(i+out.length-1)%out.length],c=out[(i+1)%out.length];if(ang(a,out[i],c)>=CTM27.colinear-1e-9){out.splice(i,1);changed=true;i--}}}return out}};
function curvesToMesh27(){const c=needCurve(1);if(!c)return;const v=CTM27.points(c[0],CTM27.step);if(v.length<3)return say('Curves To Mesh: '+c[0].name+' gives fewer than 3 points');
 const o=add({kind:'polymsh',name:'polymsh',v,f:[v.map((_,i)=>i)]});say('Curves To Mesh: one polygon of '+v.length+' points from '+c[0].name+' ('+CTM27.step+' per span'+(c.length>1?'; like the original, only the first curve is used':'')+')');return o}
(()=>{const _cmd27=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').replace(/[. ]+$/,'').trim();
 if(/Create > Poly\. Mesh$/.test(P)&&n==='curves to mesh')return()=>{lastCmd=[P,label];curvesToMesh27()};return _cmd27(P,label)}})();
// Get > Primitive > Point Cloud (round 27, measured softimage-results7b m27.prim.PointCloud.*): the point cloud of a shape has exactly the points of
// the polygon-mesh primitive of that shape, in the same order (cone 26, cylinder 42, disc 72, torus 64, sphere 58, grid 81, cube 8) and is named after
// the shape ("cone", ...); Empty gives an empty cloud named "pointcloud". Was: AfterImage's own rings (cone 33, cylinder 40, disc 24, torus 96 points).
function pointCloud27(label){if(label==='Empty')return add({kind:'pointcloud',name:'pointcloud',v:[],f:[]});
 const before=new Set(objs);prim(label,'polymsh',1);const o=sel;if(!o||before.has(o))return;o.kind='pointcloud';o.f=[];delete o.grid;delete o.note;dirty(o);changed();say('Created '+o.name+' (a point cloud of '+o.v.length+' points: those of the polygon mesh '+label+')');return o}
(()=>{const _cmd27b=cmd;cmd=function(P,label){if(/Primitive > Point Cloud$/.test(P)&&(MESH[label]||label==='Empty'))return()=>{lastCmd=[P,label];pointCloud27(label)};return _cmd27b(P,label)}})();
// Get > Primitive > Camera / Light: where the original puts a new one (measured softimage-results7b m27.prim.Camera.* / m27.prim.Light.*, global values):
// every camera preset at (0, 2, 20) turned -5.7106 about X, i.e. aimed at its interest at the origin; Spot and Light Box at (3, 3, 3) turned
// (-35.2644, 45, 0), aimed at their interest at the origin; Infinite, Neon, Point and Flat at the origin, not turned.
// Was: cameras at (8, 5, 12), lights at (0, 7, 0), none turned. Names, interests and roots are not built (AfterImage makes one icon object).
const XF27={camera:{pos:[0,2,20],rot:[-5.7106,0,0]},spot:{pos:[3,3,3],rot:[-35.2644,45,0]},origin:{pos:[0,0,0],rot:[0,0,0]}};
(()=>{const _cmd27c=cmd;cmd=function(P,label){const f=_cmd27c(P,label),n=String(label).toLowerCase().trim();if(!f)return f;
 let x=null;if(/Primitive > Camera$/.test(P)&&n!=='more...'&&n!=='more')x=XF27.camera;
 else if(/Primitive > Light$/.test(P))x=({spot:XF27.spot,'light box':XF27.spot,infinite:XF27.origin,neon:XF27.origin,point:XF27.origin,flat:XF27.origin})[n]||null;
 if(!x)return f;return()=>{const before=new Set(objs);f();const o=sel;if(o&&!before.has(o)){o.pos=x.pos.slice();o.rot=x.rot.slice();dirty(o);changed()}}}})();
// Create > Curve > Extract from Subcurves (measured softimage-results7b m27.crv.ExtractFromSubcurves on the circle): the new curve has the source's own
// 16 control points (a closed cubic), not the 32 drawn points. The copy keeps the source's control points when it is a whole, unchanged curve.
(()=>{const _cmd27d=cmd;cmd=function(P,label){const f=_cmd27d(P,label);if(!f||!/Create > Curve$/.test(P)||String(label).toLowerCase().trim()!=='extract from subcurves')return f;
 return()=>{const src=crvs()[0],before=new Set(objs);f();const o=sel;if(!src||!o||before.has(o)||!src.cp||src.cpSig!==sig11(src.v)||o.v.length!==src.v.length)return;
  const W=world(src);if(src.pos.some(x=>x)||src.rot.some(x=>x)||src.scl.some(x=>x!==1)||o.pos.some(x=>x))return;
  o.cp=JSON.parse(JSON.stringify(src.cp));o.cpSig=sig11(o.v);changed()}}})();
