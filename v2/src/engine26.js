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
