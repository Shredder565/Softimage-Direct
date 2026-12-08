// ---------------------------------------------------------------- round 10: factory settings of the deformers, read from the install's operator presets
(()=>{const set=(k,vals)=>{const D=DEFS[k];if(!D)return;Object.entries(vals).forEach(([id,v])=>{let p=D.params.find(q=>q.id===id);if(!p){p={id,name:id,bool:typeof v==='boolean',lo:null,hi:null};D.params.push(p)}p.v=v;p.stated=true})};
 set('twist',{angle:90,axis:0});set('taper',{ampl:.5,axis:0,defx:false,defy:true,defz:true});set('bulge',{ampl:1,axis:1,defx:true,defy:false,defz:true});set('shear',{ampl:1,axis:1,defx:true,defy:false,defz:false});set('bend',{angle:90,axis:1})})();
// the tweak tool works on whichever of Object, Point, Edge or Polygon is lit, and says so
const _setTool10=setTool;setTool=function(t){_setTool10(t);if(t==='tweak')say('Tweak Component Tool: drag '+(comp==='object'?'an object':'a '+comp)+' to move it; click to select it. Press Point, Edge or Polygon to change what it grabs')};
