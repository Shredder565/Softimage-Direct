// engine27
// engine26 (coordinator): engine23 replaced Polygon Reduction with the edge-order rule read from topologyop.dll, which also replaced engine22's
// Cache Type layer. Both are measured (engine22: Cache Type 2 empties the operator's result, and it stays empty until reapplied unless Use LOD is on),
// so the same layer is put back around engine23's reduction.
(()=>{const OPS=TOPO12.OPS,base=OPS.PolygonReduction;
OPS.PolygonReduction=(v,f,T,P)=>{P=Object.assign({},TOPO16.DEFS.PolygonReduction.start,P||{});if(T.type!=='obj')return base(v,f,T,P);
 if(!P.uselod&&(+P.cachetype===2||TOPO22.prEmpty))return{v:[],f:[]};return base(v,f,T,P)};
if(!/\bcachetype\b/.test(TOPO16.USED.PolygonReduction))TOPO16.USED.PolygonReduction+=' cachetype';})();
// Nb Points / Nb Triangles follow the result while Ratio Method is 0 (percentage): measured, the 50% cube reports nbpts 4 and nbtris 4, and an
// operator left at 0% keeps all 8 points when switched to Ratio Method 1. So the stored counts are written back after each percentage reduction.
(()=>{const OPS=TOPO12.OPS,base=OPS.PolygonReduction;
OPS.PolygonReduction=(v,f,T,P)=>{const r=base(v,f,T,P),full=Object.assign({},TOPO16.DEFS.PolygonReduction.start,P||{});
 if(P&&T.type==='obj'&&r&&r.v&&r.v.length&&!(+full.ratiomethod)){P.nbpts=r.v.length;P.nbtris=r.f.reduce((s,l)=>s+l.length-2,0)}return r}})();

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
