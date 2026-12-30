// engine66: the editors behind the last missing keys of Softimage's default key map, built by hand from Softimage's public user guide
// (download.autodesk.com/global/docs/softimage2014/en_us/files/*: rendertree501, rendertree_ConnectingShaderNodes, rendertree_WheretoStart,
// animmixer1, animmixer_MixingandWeightingClips, actions_AboutActionSourcesandClips, expressions_WritingExpressions,
// expressions_ValidatingandApplyingExpressions, texlayered1, texlayered8, tex_tle_WorkingwithTextureLayers, compositor1, compositor2,
// compositing_intro_TheFxOperators, compositing_proc_PreviewingEffects, weighted1, property8518, objectview1, objectview2,
// views_The_Scene_Search, refplanes_CreatingReferencePlanes, interface_SynopticViews, ui_intro, transforms_TransformationBasics,
// subdivs_AboutSubdivisionSurfaces, curves_DrawingandManipulatingCurves, 3dexplorer510; softimage2012: transforms_TransformingwiththeBoundingBoxManipulator,
// scel_properties_ApplyingandEditingGeometryApproximation; the SDK pages Expression, ObjectViewAttributes, WeightEditorAttributes,
// SetTransientReferencePlane, CreateReferencePlane, OpenAttachments, TogglePropVolume; xsisupport.com on PageUp / PageDown).
// No Autodesk code or images. Every editor works on AfterImage's own data (materials of engine41/54/56, actions of engine5, keys, o.expr,
// envelopes, weight maps, clusters, the explorer of engine40). Where the documentation leaves a behaviour open, the choice made is listed in UNV66.
// ICE, Hair, Simulate and Face Robot keys stay out (excluded).
const UNV66={};const unv66=(k,why)=>{UNV66[k]=why};
const E66={over:null,simp:false,mx:0,my:0};
const K66=(kl,name,fn)=>{const b=KM28.B.find(x=>x.kl===kl&&x.name===name);if(!b)throw new Error('engine66: no key-map binding '+kl+' | '+name);b.run=fn;KM28.X[kl+'|'+name]=fn;return b};
// a window's own keylist (Object View, Scene Search, Curve Direct Manip Tool) answers only while it is live; it is then met ahead of the XSI keylist
// (as engine40 does for the Walk / Drive tools: the key map lists these keylists before XSI)
const ctx66=(kl,active)=>KM28.B.filter(b=>b.kl===kl).forEach(b=>{Object.defineProperty(b,'kl',{get:()=>active()?'XSI':kl,configurable:true})});
document.addEventListener('mousemove',e=>{E66.mx=e.clientX;E66.my=e.clientY;const t=e.target;E66.over=t&&t.closest?(t.closest('#ov66')?'ov':t.closest('#ssr66')?'ss':null):null},true);
{const st=el('style');st.textContent='.g66{position:relative;flex:1;overflow:auto;background:#262626;min-height:0}.g66 svg{position:absolute;left:0;top:0;pointer-events:none}'
 +'.n66{position:absolute;background:#3a3a3a;border:1px solid #555;border-radius:3px;min-width:136px;font-size:11px;box-shadow:0 2px 6px #0007;user-select:none;color:#ddd}.n66.s66{border-color:var(--accent)}'
 +'.n66 h5{margin:0;background:var(--header);color:var(--onh);padding:2px 6px;cursor:move;font-weight:normal;font-size:11px;display:flex;gap:4px;align-items:center}.n66 h5 span{flex:1}.n66 h5 button{font-size:10px;padding:0 4px}'
 +'.pt66{display:flex;align-items:center;gap:4px;padding:1px 4px;min-height:16px}.pt66.o66{justify-content:flex-end}.pt66 select{font:inherit;max-width:90px}'
 +'.d66{width:9px;height:9px;border-radius:50%;flex:none;cursor:crosshair;border:1px solid #111;display:inline-block}.d66.color{background:#d8b44a}.d66.scalar{background:#7fb0e0}.d66.image{background:#c784d8}'
 +'.pt66 input[type=number]{width:52px;font:inherit}.pt66 input[type=text]{width:80px;font:inherit}.pt66 input[type=color]{width:30px;height:14px;padding:0;border:0}'
 +'.p54 .list66{overflow:auto}.p54 .list66 div{padding:1px 6px;cursor:pointer;white-space:nowrap;font-size:11px}.p54 .list66 div.s66{background:var(--accent);color:#000}'
 +'.p54 .lnk66{color:var(--accent);cursor:pointer;text-decoration:underline}.p54 .msg66{font-size:11px;padding:3px 6px;border-top:1px solid #444;min-height:16px}.p54 textarea{font:12px monospace;background:#222;color:#ddd;border:1px solid #555}'
 +'#ssr66{position:absolute;z-index:40;background:var(--base);border:1px solid var(--accent);border-radius:3px;max-height:260px;overflow:auto;min-width:220px;font-size:12px;box-shadow:0 4px 14px #0009;display:none}'
 +'#ssr66 div{padding:2px 8px;cursor:pointer;display:flex;gap:8px}#ssr66 div.s66{background:var(--accent);color:#000}#ssr66 small{opacity:.7;margin-left:auto}'
 +'.trk66{position:relative;height:24px;border-bottom:1px solid #444;background:#2f3a2f}.trk66.s66{background:#3a4a3a}.clip66{background:#4e7a4e;border:1px solid #9c9;position:absolute;top:2px;bottom:2px;border-radius:2px;font-size:10px;padding:0 3px;overflow:hidden;white-space:nowrap;cursor:ew-resize;color:#fff}'
 +'.lk66::after{content:"Lock"}.lk66.on66::after{content:"Locked"}.tl66 td input[type=number]{width:46px}.p54 .tl66 td{text-align:center}';document.head.append(st)}
const f466=x=>+(+x).toFixed(4);
const hex66=c=>'#'+(c||[0,0,0]).map(x=>Math.max(0,Math.min(255,Math.round(x*255))).toString(16).padStart(2,'0')).join('');
const unhex66=h=>[1,3,5].map(i=>parseInt(String(h).slice(i,i+2),16)/255);
// a ticked box gives the keyboard back to the views at once
const win66=(id,title,css)=>{const b=panel54(id,title,css);b.style.flexDirection='column';b.addEventListener('change',e=>{if(e.target.type==='checkbox')e.target.blur()});return b};
const open66=b=>{b.style.display='flex';b.style.zIndex=30};
const mshown66=b=>!!b&&b.style.display!=='none'&&b.style.display!=='';
// run fn after every redraw while its window is open and the user is not typing in it
const live66=(box,fn)=>{const _d=draw;draw=function(){const r=_d.apply(this,arguments),b=box();if(mshown66(b)&&!(document.activeElement&&b.contains(document.activeElement)))fn();return r}};

// ================================================================ display subdivision: Num+ / Num- (Change Subdivision Up / Down), Ctrl+Num+ hulls, Alt+Num+ simplified wireframe
// + and - change the OpenGL subdivision level of the selected polygon meshes (gapproxmosl of their Geometry Approximation, made local first when the
// object has none). The views then draw the mesh smoothed by that many Catmull-Clark steps; the geometry itself, selection and picking keep the hull.
// PolyMesh Hulls draws the low-resolution hull over a smoothed mesh; Simplified Wireframe draws only the lines that come from the hull's edges.
unv66('subdivision display','levels 0 to 4, Catmull-Clark without creases; a selected mesh is drawn unsmoothed while its components are being edited; Simplified Wireframe is one switch for all views, PolyMesh Hulls is per view (on at first)');
E66.subLevel=o=>{const p=(o.pp51||[]).find(q=>q.key==='geomapprox');return p?Math.min(4,+p.params.gapproxmosl||0):0};
const ek66=(a,b)=>a<b?a+'_'+b:b+'_'+a;
E66.cc=function(v,f,iso){const E=new Map(),V=v.length,avg=L=>[0,1,2].map(k=>L.reduce((s,p)=>s+p[k],0)/L.length);f.forEach((l,fi)=>l.forEach((a,i)=>{const b=l[(i+1)%l.length],k=ek66(a,b);let e=E.get(k);if(!e)E.set(k,e={a,b,f:[]});e.f.push(fi)}));
 const fp=f.map(l=>avg(l.map(i=>v[i]))),ve=v.map(()=>[]);let n=V+f.length;E.forEach(e=>{e.i=n++;ve[e.a].push(e);ve[e.b].push(e)});const out=v.map((p,i)=>{const es=ve[i],bd=es.filter(e=>e.f.length!==2);if(!es.length)return p.slice();
  if(bd.length){if(bd.length!==2)return p.slice();const o=bd.map(e=>v[e.a===i?e.b:e.a]);return p.map((x,k)=>(6*x+o[0][k]+o[1][k])/8)}const m=es.length,F=avg([...new Set(es.flatMap(e=>e.f))].map(j=>fp[j])),R=avg(es.map(e=>avg([v[e.a],v[e.b]])));return p.map((x,k)=>(F[k]+2*R[k]+(m-3)*x)/m)}).concat(fp);
 const ni=new Set();E.forEach((e,k)=>{out[e.i]=avg(e.f.length===2?[v[e.a],v[e.b],fp[e.f[0]],fp[e.f[1]]]:[v[e.a],v[e.b]]);if(iso.has(k)){ni.add(ek66(e.a,e.i));ni.add(ek66(e.i,e.b))}});
 return{v:out,f:f.flatMap((l,fi)=>l.map((a,i)=>[a,E.get(ek66(a,l[(i+1)%l.length])).i,V+fi,E.get(ek66(l[(i+l.length-1)%l.length],a)).i])),iso:ni}};
const SUB66=new WeakMap();
E66.subMesh=function(o){const L=E66.subLevel(o);if(!L)return null;const P=ev(o),hid=new Set(o.hp||[]),f=o.f.filter((l,i)=>l.length>2&&!hid.has(i)),k=L+'|'+JSON.stringify([P,f]),c=SUB66.get(o);if(c&&c.k===k)return c.r;let r={v:P,f,iso:new Set(f.flatMap(l=>l.map((a,i)=>ek66(a,l[(i+1)%l.length]))))};for(let i=0;i<L;i++)r=E66.cc(r.v,r.f,r.iso);SUB66.set(o,{k,r});return r};
// the swap lasts for the base drawing only; it is installed before the editors below, so they always see the real geometry
{const _d=draw;draw=function(){const L=objs.filter(o=>o.kind==='polymsh'&&isMesh(o)&&!o.hidden&&E66.subLevel(o)&&!(o===sel&&comp!=='object'));E66.drawnSub=L.map(o=>o.name);if(!L.length)return _d.apply(this,arguments);
 const _e=edges,KEY=['v','f','stack','hp','shapes','env','un'],sw=L.map(o=>({o,S:E66.subMesh(o),keep:KEY.map(k=>o[k])}));let r;
 try{sw.forEach(({o,S})=>{KEY.forEach(k=>delete o[k]);o.v=S.v;o.f=S.f;o.stack=[];dirty(o)});if(E66.simp){const M=new Map(sw.map(({o,S})=>[o,[...S.iso].map(k=>k.split('_').map(Number))]));edges=o=>M.get(o)||_e(o)}r=_d.apply(this,arguments)}
 finally{edges=_e;sw.forEach(({o,keep})=>{KEY.forEach((k,i)=>{if(keep[i]===undefined)delete o[k];else o[k]=keep[i]});dirty(o)})}
 V.forEach(v=>{const w=v.c.clientWidth,h=v.c.clientHeight;if(v.hull66===false||!w||!h)return;const g=v.c.getContext('2d'),{P}=proj(v,w,h);g.save();g.setLineDash([3,3]);g.strokeStyle='#9aa4ad';g.beginPath();L.forEach(o=>{const W=world(o),p=ev(o).map(q=>P(W(q)));edges(o).forEach(([a,b])=>{if(p[a]&&p[b]){g.moveTo(p[a][0],p[a][1]);g.lineTo(p[b][0],p[b][1])}})});g.stroke();g.restore()});return r}}
function subStep66(d){const L=sels.filter(o=>o.kind==='polymsh'&&isMesh(o));if(!L.length)return say('Change Subdivision: select polygon meshes');snap();L.forEach(o=>{const p=E51.addProp(o,'geomapprox');p.params.gapproxmosl=Math.max(0,Math.min(4,(+p.params.gapproxmosl||0)+d))});changed();say('Subdivision level '+L.map(o=>o.name+' '+E66.subLevel(o)).join(', ')+' (display only; the geometry is unchanged)')}

// ================================================================ a node graph (render tree and Fx tree share it)
// Nodes {id,type,name,x,y,p:{param:value}}; links {from,out,to,port}. Drag a node's title bar to move it; drag from an output port onto an input port
// (or the other way) to connect; the port colours give the data type (gold colour, blue scalar, purple image) and only equal types connect
// (rendertree_ConnectingShaderNodes); right-click an input port to disconnect it; a connected input shows an arrow instead of its value.
function graph66(host,api){host.innerHTML='';const M=api.model(),NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg'),dots={};host.append(svg);
 const inp=(n,p,type,val,conv)=>{const c=el('input');c.type=type;if(type==='number')c.step='0.1';c.value=val;c.onchange=()=>{const v=conv(c.value);if(typeof v!=='number'||isFinite(v))api.set(n,p,v)};return c};
 M.nodes.forEach(n=>{const T=api.types(n.type),d=el('div','n66'+(api.sel()===n.id?' s66':''));d.dataset.n66=n.id;d.style.left=n.x+'px';d.style.top=n.y+'px';
  const h=el('h5');h.append(el('span','',n.name));if(api.extraBtn)api.extraBtn(n,h);d.append(h);
  const dot=(p,k,io)=>{const q=el('span','d66 '+k);q.dataset.p66=n.id+':'+p+':'+io;dots[q.dataset.p66]=q;return q};
  T.outs.forEach(([p,k])=>{const r=el('div','pt66 o66');r.append(el('span','',p),dot(p,k,'out'));d.append(r)});
  T.ins.forEach(([p,k])=>{const r=el('div','pt66');r.append(dot(p,k,'in'),el('span','',p));let c=null;
   if(M.links.some(l=>l.to===n.id&&l.port===p))r.append(el('small','','\u2190'));
   else if(n.p[p]!==undefined)c=k==='color'?inp(n,p,'color',hex66(n.p[p]),unhex66):inp(n,p,'number',f466(n.p[p]),parseFloat);
   if(c){c.dataset.v66=n.id+':'+p;r.append(c)}d.append(r)});
  (T.extra||[]).forEach(([p,k])=>{const r=el('div','pt66');let c;
   if(k==='clip'){c=el('select');c.append(el('option','','(none)'));E66.clips().forEach(q=>c.append(el('option','',q.name)));c.value=n.p[p]||'(none)';c.onchange=()=>api.set(n,p,c.value==='(none)'?'':c.value)}
   else c=k==='text'?inp(n,p,'text',n.p[p]||'',String):inp(n,p,'number',f466(n.p[p]),parseFloat);
   c.dataset.v66=n.id+':'+p;r.append(el('span','',p),c);d.append(r)});
  h.onmousedown=e=>{if(e.target.tagName==='BUTTON')return;e.preventDefault();e.stopPropagation();api.pick(n.id);host.querySelectorAll('.n66').forEach(q=>q.classList.toggle('s66',q===d));
   const x0=e.clientX,y0=e.clientY,nx=n.x,ny=n.y;drag66(ev=>{n.x=Math.max(0,Math.round(nx+ev.clientX-x0));n.y=Math.max(0,Math.round(ny+ev.clientY-y0));d.style.left=n.x+'px';d.style.top=n.y+'px';links()})};
  host.append(d)});
 let tmp=null;const at=(x,y)=>{const H=host.getBoundingClientRect();return[x-H.left+host.scrollLeft,y-H.top+host.scrollTop]},ctr=q=>{const r=q.getBoundingClientRect();return at(r.left+r.width/2,r.top+r.height/2)};
 function links(){svg.innerHTML='';svg.setAttribute('width',host.scrollWidth);svg.setAttribute('height',host.scrollHeight);
  const path=(a,b,col)=>{const p=document.createElementNS(NS,'path'),dx=Math.max(30,Math.abs(b[0]-a[0])/2);p.setAttribute('d','M'+a+' C'+(a[0]+dx)+','+a[1]+' '+(b[0]-dx)+','+b[1]+' '+b);p.setAttribute('stroke',col);p.setAttribute('fill','none');p.setAttribute('stroke-width','2');svg.append(p)};
  M.links.forEach(l=>{const a=dots[l.from+':'+l.out+':out'],b=dots[l.to+':'+l.port+':in'];if(a&&b)path(ctr(a),ctr(b),'#c9b25a')});if(tmp)path(tmp[0],tmp[1],'#fff')}
 host.onmousedown=e=>{const q=e.target.closest('.d66');if(!q){if(e.target===host){api.pick(null);host.querySelectorAll('.n66').forEach(x=>x.classList.remove('s66'))}return}
  e.preventDefault();e.stopPropagation();const [id,p,io]=q.dataset.p66.split(':');if(e.button===2){if(io==='in')api.disconnect(id,p);return}
  const a=ctr(q);drag66(ev=>{const b=at(ev.clientX,ev.clientY);tmp=io==='out'?[a,b]:[b,a];links()},ev=>{tmp=null;const t=document.elementFromPoint(ev.clientX,ev.clientY),z=t&&t.closest('.d66');if(z&&z!==q)api.connect(q.dataset.p66,z.dataset.p66);else links()})};
 host.oncontextmenu=e=>e.preventDefault();links()}
// follow the mouse until the button is let go
function drag66(move,up){const mu=ev=>{removeEventListener('mousemove',move);removeEventListener('mouseup',mu);if(up)up(ev)};addEventListener('mousemove',move);addEventListener('mouseup',mu)}
// connect two "id:port:in|out" ports of model M; returns why not (a type mismatch, a loop, a node to itself), or null; one link per input
E66.link=function(M,types,a,b){let A=a.split(':'),B=b.split(':');if(A[2]===B[2])return'two '+A[2]+'puts cannot be connected';if(A[2]==='in')[A,B]=[B,A];
 if(A[0]===B[0])return'a node cannot feed itself';const na=M.nodes.find(n=>n.id===A[0]),nb=M.nodes.find(n=>n.id===B[0]);if(!na||!nb)return'no such node';
 const ka=(types(na.type).outs.find(q=>q[0]===A[1])||[])[1],kb=(types(nb.type).ins.find(q=>q[0]===B[1])||[])[1];if(!ka||!kb)return'no such port';if(ka!==kb)return'the port types differ ('+ka+' to '+kb+')';
 const down=new Set([nb.id]);for(let g=1;g;){g=0;M.links.forEach(l=>{if(down.has(l.from)&&!down.has(l.to)){down.add(l.to);g=1}})}if(down.has(na.id))return'that connection would make a loop';
 M.links=M.links.filter(l=>!(l.to===nb.id&&l.port===B[1]));M.links.push({from:na.id,out:A[1],to:nb.id,port:B[1]});return null};
E66.nid=M=>{let i=1;while(M.nodes.some(n=>n.id==='n'+i))i++;return'n'+i};
E66.free=(base,taken)=>{let n=base,i=0;while(taken(n))n=base+(++i);return n};

// ================================================================ image clips (Image Clip Viewer, Fx Tree, render tree Image nodes, Paint Texture Tool)
// A clip holds its pixels (RGBA) and the settings its users read: Flip X / Flip Y, Gain and Brightness. Clips are kept with the scene's sources
// (SC.clips66), not in the undo history (as the mixer).
unv66('Image node colour','AfterImage draws flat colours, so an Image (or Checkerboard) texture gives its object the mean colour of the texture; the clip itself is shown in the Image Clip Viewer');
E66.clips=()=>SC.clips66||(SC.clips66=[]);
E66.clip=n=>E66.clips().find(c=>c.name===n)||null;
E66.newClip=(name,w,h,fill)=>{const c={name:E66.free(name,n=>E66.clip(n)),w,h,px:new Uint8ClampedArray(w*h*4),flipx:false,flipy:false,gain:1,bright:0,ver:1},f=(fill||[0,0,0]).map(x=>Math.round(x*255)).concat(255);for(let i=0;i<w*h;i++)c.px.set(f,i*4);E66.clips().push(c);return c};
E66.clipFromCanvas=(cv,name)=>{const c=E66.newClip(name,cv.width,cv.height);c.px.set(cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data);return c};
E66.clipFromRender=()=>{const cv=el('canvas');cv.width=160;cv.height=120;renderTo(cv.getContext('2d'),160,120,pass());return E66.clipFromCanvas(cv,'Render_Clip')};
// the pixels as the clip's users see them (flips, gain, brightness applied)
const PIX66=new WeakMap();
E66.pix=c=>{const k=[c.ver,c.flipx,c.flipy,c.gain,c.bright].join('|'),m=PIX66.get(c);if(m&&m.k===k)return m.o;const {w,h}=c,o=new Uint8ClampedArray(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const s=((c.flipy?h-1-y:y)*w+(c.flipx?w-1-x:x))*4,d=(y*w+x)*4;for(let k=0;k<3;k++)o[d+k]=c.px[s+k]*c.gain+c.bright*255;o[d+3]=c.px[s+3]}PIX66.set(c,{k,o});return o};
E66.clipMean=c=>{const p=E66.pix(c),n=c.w*c.h,s=[0,0,0];for(let i=0;i<n;i++)for(let k=0;k<3;k++)s[k]+=p[i*4+k];return s.map(x=>x/n/255)};
// paint an image {w,h,px} on a canvas, all channels or one
E66.show=(cv,I,ch)=>{cv.width=I.w;cv.height=I.h;const g=cv.getContext('2d'),d=g.createImageData(I.w,I.h);for(let j=0;j<d.data.length;j+=4){for(let k=0;k<3;k++)d.data[j+k]=I.px[j+(ch==='RGB'?k:'RGBA'.indexOf(ch))];d.data[j+3]=255}g.putImageData(d,0,0)};
E66.pixelAt=(cv,I,e)=>{const r=cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*I.w),y=Math.floor((e.clientY-r.top)/r.height*I.h);return x>=0&&y>=0&&x<I.w&&y<I.h?[x,y]:null};
E66.readout=(I,q)=>{const i=(q[1]*I.w+q[0])*4;return'x '+q[0]+'  y '+q[1]+'   R '+I.px[i]+'  G '+I.px[i+1]+'  B '+I.px[i+2]+'  A '+I.px[i+3]};

// ================================================================ the material's render tree (key 7)
// A material is a Material node whose ports (Surface, Volume, Environment, ...) take shaders; a new tree is the material's surface shader (its shader
// name from engine41) plugged into Surface, Shadow and Photon. Shader nodes list their parameters as ports. AfterImage draws each object with one flat
// colour: the colour reaching the Material's Surface port (the surface shader's Diffuse, or Color for Constant, after its texture layers) becomes
// the drawn colour of every object using the material, and the shader plugged into Surface names the material's shader (E41.matInfo).
unv66('drawn and recorded ports','only the colour reaching Surface through a shader\'s Diffuse (Color for Constant) is drawn; ambient, specular, shininess, reflectivity, transparency and the Material\'s other ports are kept and shown but change nothing in the views or renders');
unv66('render tree','a new tree has the surface shader on Surface, Shadow and Photon; new shader nodes start at ambient 0.3, diffuse 0.7, specular 1, shininess 50, reflectivity and transparency 0; ports of Blinn, Cook-Torrance, Strauss, Anisotropic and the phenomena follow Phong\'s; editing Scene_Material is not part of the undo history (it lives outside the scene objects), editing an object\'s own material is');
const SURF66={};Object.entries(E41.SHADERS).forEach(([k,v])=>{SURF66[v[0]]=k});
const LPORTS66=['ambient','diffuse','specular','transparency','reflectivity'];
const RTT66={Material:{ins:[['surface','color'],['volume','color'],['environment','color'],['contour','color'],['displacement','scalar'],['shadow','color'],['photon','color'],['photon_volume','color'],['realtime','color']],outs:[]},
 Image:{ins:[],outs:[['out','color']],extra:[['clip','clip']]},Checkerboard:{ins:[['color1','color'],['color2','color']],outs:[['out','color']]},
 Mix_2colors:{ins:[['base_color','color'],['color1','color'],['weight1','scalar']],outs:[['out','color']]},Color_Share:{ins:[['input','color']],outs:[['out','color']]},Scalar_Share:{ins:[['input','scalar']],outs:[['out','scalar']]}};
Object.keys(SURF66).forEach(t=>{RTT66[t]={surf:1,outs:[['out','color']],ins:(t==='Constant'?['color','transparency']:t==='Lambert'?['ambient','diffuse','reflectivity','transparency']:['ambient','diffuse','specular','shiny','reflectivity','transparency']).map(p=>[p,p==='shiny'?'scalar':'color'])}});
const rtt66=t=>RTT66[t]||RTT66.Phong;
const RTDEF66={ambient:[.3,.3,.3],diffuse:[.7,.7,.7],specular:[1,1,1],shiny:50,reflectivity:[0,0,0],transparency:[0,0,0],color:[.7,.7,.7],color1:[1,1,1],color2:[0,0,0],base_color:[.5,.5,.5],weight1:.5};
E66.rtNode=(M,type,x,y)=>{const T=rtt66(type),p={};if(type!=='Material')T.ins.forEach(([q,k])=>{const d=RTDEF66[q];p[q]=d===undefined?(k==='color'?[.5,.5,.5]:.5):Array.isArray(d)?d.slice():d});(T.extra||[]).forEach(([q])=>p[q]='');
 const n={id:E66.nid(M),type,name:E66.free(type,s=>M.nodes.some(q=>q.name===s)),x,y,p};if(T.surf)n.layers=[];M.nodes.push(n);return n};
E66.copies=m=>objs.flatMap(o=>(o.mat41?[o.mat41]:[]).concat(o.kept56||[])).filter(k=>k.name===m.name);
E66.setTree=(m,T)=>{if(m.lib)E41.SCENEMAT.rt66=T;else E66.copies(m).forEach(k=>{k.rt66=T})};
E66.treeOf=function(m,make){if(!m)return null;let T=m.lib?E41.SCENEMAT.rt66:(E66.copies(m).find(k=>k.rt66)||{}).rt66;if(T||!make)return T||null;T={nodes:[],links:[]};
 const mat=E66.rtNode(T,'Material',360,20);mat.name=m.name;const st=SURF66[m.shader]?m.shader:'Phong',s=E66.rtNode(T,st,40,20),u=E54.users(m).find(o=>o.color);if(u)s.p[st==='Constant'?'color':'diffuse']=u.color.map(x=>x/255);
 ['surface','shadow','photon'].forEach(p=>T.links.push({from:s.id,out:'out',to:mat.id,port:p}));E66.setTree(m,T);return T};
E66.src=(T,n,port)=>{const L=n&&T.links.find(l=>l.to===n.id&&l.port===port);return L?T.nodes.find(q=>q.id===L.from)||null:null};
E66.rtIn=(T,n,port)=>{const s=E66.src(T,n,port);return s?E66.rtOut(T,s):n.p[port]};
E66.rtOut=(T,n)=>{const v=p=>E66.rtIn(T,n,p),t=n.type,mix=(a,b,w)=>a.map((x,k)=>x+(b[k]-x)*w);
 if(t==='Image'){const c=E66.clip(n.p.clip);return c?E66.clipMean(c):[.5,.5,.5]}if(t==='Checkerboard')return mix(v('color1'),v('color2'),.5);if(t==='Mix_2colors')return mix(v('base_color'),v('color1'),+v('weight1'));
 if(t==='Color_Share'||t==='Scalar_Share')return v('input');const p=t==='Constant'?'color':'diffuse';return E66.layered(n,p,v(p))};
// texture layers (texlayered8): each layer, in order, blends its colour into the ports it lists, at its weight, by its mixing mode
unv66('texture layers','Mix: b+(c-b)w; Plus: b+cw (not clipped); Bounded Plus: min(1, b+cw); Multiply: b(1-w+cw); Lighter / Darker: towards max / min(b,c) by w (the guide names the modes and says Plus is not clipped and Bounded Plus is; the rest are best guesses); a blank layer is white, Mix at weight 1, on Ambient and Diffuse; for a Constant shader Diffuse means its Color');
E66.MODES={Mix:(b,c,w)=>b+(c-b)*w,Plus:(b,c,w)=>b+c*w,'Bounded Plus':(b,c,w)=>Math.min(1,b+c*w),Multiply:(b,c,w)=>b*(1-w+c*w),Lighter:(b,c,w)=>b+(Math.max(b,c)-b)*w,Darker:(b,c,w)=>b+(Math.min(b,c)-b)*w};
E66.layered=(n,port,base)=>(n.layers||[]).reduce((b,L)=>L.ports[port==='color'?'diffuse':port]?b.map((x,k)=>E66.MODES[L.mode](x,L.color[k],+L.weight)):b,base.slice());
// after an edit: the users' drawn colour and the material's shader follow the tree
E66.applyMat=function(m){const T=E66.treeOf(m);if(!T)return;const s=E66.src(T,T.nodes.find(n=>n.type==='Material'),'surface');if(!s)return;const col=E66.rtOut(T,s).map(x=>Math.max(0,Math.min(255,Math.round(x*255))));
 E54.users(m).forEach(o=>{o.color=col.slice()});const S=E41.SHADERS[SURF66[s.type]];if(S)(m.lib?[E41.SCENEMAT]:E66.copies(m)).forEach(k=>{k.shader=S[0];k.progid=S[1]})};
E66.applyAll=()=>E54.lib().forEach(m=>E66.applyMat(m));
// the materials whose tree uses a clip follow it
E66.clipChanged=c=>{E54.lib().forEach(m=>{const T=E66.treeOf(m);if(T&&T.nodes.some(n=>n.type==='Image'&&n.p.clip===c.name))E66.applyMat(m)})};
const RT66=(()=>{let b=null,host=null,lab=null,lc=null,lock=null,pick=null,last='',msg=null;
function build(){if(b)return;b=win66('rt66','Render Tree','left:16%;top:9%;width:700px;height:460px;');const bar=el('div','bar54');lab=el('span','');lab.style.flex='1';
 const add_=el('select');add_.title='Nodes: the shader node to add';Object.keys(RTT66).filter(t=>t!=='Material').forEach(t=>add_.append(el('option','',t)));const btn=(t,ti,f)=>{const q=el('button','',t);q.title=ti;q.onclick=f;return q};
 const lk=el('label');lc=el('input');lc.type='checkbox';lc.title='Lock onto this material';lc.onchange=()=>{lock=lc.checked?cur().name:null;render(1)};lk.append(lc,' Lock');
 bar.append(lab,add_,btn('Add','Add the chosen node to the render tree',()=>add(add_.value)),btn('Delete','Delete the selected node (the Material node stays)',()=>delNode(pick)),btn('Update','Show the render tree of the selected object\'s material',()=>{lock=null;lc.checked=false;render(1)}),lk);
 host=el('div','g66');msg=el('div','msg66','Drawn here: the colour reaching Surface (a shader\'s diffuse). The other ports are kept, not drawn.');b.append(bar,host,msg)}
const cur=()=>(lock&&E54.lib().find(m=>m.name===lock))||(sel?E41.matOf(sel):E41.SCENEMAT),tree=()=>E66.treeOf(cur(),1);
function edit(fn,what){const m=cur();snap();const T=E66.treeOf(m,1),e=fn(T);if(e){undoS.pop();msg.textContent=e;return say('Render Tree: '+e)}E66.setTree(m,T);E66.applyMat(m);changed();render(1);msg.textContent=what;say('Render Tree: '+what)}
function add(type){edit(T=>{pick=E66.rtNode(T,type,40+((T.nodes.length-2+400)%4)*160,220+Math.floor(Math.max(0,T.nodes.length-2)/4)*120).id},'added '+type)}
function delNode(id){const n=tree().nodes.find(q=>q.id===id);if(!n)return say('Render Tree: select a node first');if(n.type==='Material')return say('Render Tree: the Material node cannot be deleted');
 edit(T=>{T.nodes=T.nodes.filter(q=>q.id!==id);T.links=T.links.filter(l=>l.from!==id&&l.to!==id);pick=null},'deleted '+n.name)}
const api={model:tree,types:rtt66,sel:()=>pick,pick:id=>{pick=id},set:(n,p,v)=>edit(T=>{T.nodes.find(x=>x.id===n.id).p[p]=v},n.name+'.'+p+' = '+(Array.isArray(v)?v.map(f466).join(', '):v)),
 connect:(a,c)=>edit(T=>E66.link(T,rtt66,a,c),'connected'),disconnect:(id,p)=>edit(T=>{const n=T.links.length;T.links=T.links.filter(l=>!(l.to===id&&l.port===p));return n===T.links.length?'nothing is connected there':null},'disconnected '+p)};
function render(force){if(!mshown66(b))return;const m=cur(),T=tree(),k=m.name+'|'+JSON.stringify([T.links,T.nodes.map(n=>[n.id,n.p])]);if(!force&&k===last)return;last=k;lab.textContent=(sel&&!lock?sel.name+' : ':'')+m.name+' ('+m.shader+')'+(lock?'  [locked]':'');graph66(host,api)}
function open(){build();open66(b);render(1);say('Render Tree: '+cur().name+', '+tree().nodes.length+' nodes; drag from an output port to an input port to connect, right-click an input to disconnect')}
live66(()=>b,()=>render());
return{open,render,add,cur,tree,get shown(){return mshown66(b)},reset(){lock=null;pick=null;last='';if(lc)lc.checked=false}}})();

// ================================================================ Texture Layer Editor (Shift+7)
// A grid for one shader of the material (texlayered1): rows are the shader's texture layers (blended in order, top to bottom), columns the ports a
// layer can drive (Ambient, Diffuse, Specular, Transparency, Reflectivity); each layer has a colour, a mixing mode and a weight. The first row is the base.
const TL66=(()=>{let b=null,shSel=null,grid=null,msg=null,cur=null;
function build(){if(b)return;b=win66('tl66','Texture Layer Editor','left:24%;top:14%;width:620px;height:300px;');const bar=el('div','bar54');shSel=el('select');shSel.title='Shader list: the material\'s surface shaders';shSel.onchange=()=>{cur=shSel.value;render()};
 const ab=el('button','','Add Blank Layer');ab.onclick=()=>addLayer();const rb=el('button','','Remove');rb.title='Remove the last layer';rb.onclick=()=>{const s=shader();if(s&&s.layers.length)edit(n=>{n.layers.pop()},'removed a layer')};
 bar.append(el('span','','Shader'),shSel,ab,rb);grid=el('div','tl66');grid.style.cssText='flex:1;overflow:auto';msg=el('div','msg66','Drawn here: the Diffuse column. The other ports are kept, not drawn.');b.append(bar,grid,msg)}
const mat=()=>sel?E41.matOf(sel):E41.SCENEMAT,shaders=()=>E66.treeOf(mat(),1).nodes.filter(n=>rtt66(n.type).surf),shader=()=>{const L=shaders();return L.find(n=>n.id===cur)||L[0]||null};
function edit(fn,what){const s=shader();if(!s)return say('Texture Layer Editor: the material has no surface shader');const m=mat();snap();const T=E66.treeOf(m,1),n=T.nodes.find(q=>q.id===s.id);n.layers=n.layers||[];fn(n);E66.setTree(m,T);E66.applyMat(m);changed();render();msg.textContent=what;say('Texture Layer Editor: '+what)}
function addLayer(){edit(n=>{n.layers.push({name:'Layer'+(n.layers.length+1),color:[1,1,1],mode:'Mix',weight:1,ports:{ambient:true,diffuse:true,specular:false,transparency:false,reflectivity:false}})},'added a blank layer')}
function render(){if(!mshown66(b))return;const s=shader();shSel.innerHTML='';shaders().forEach(n=>{const o=el('option','',n.name);o.value=n.id;shSel.append(o)});if(s)shSel.value=s.id;grid.innerHTML='';if(!s){grid.append(el('div','row54','(the material has no surface shader)'));return}
 const t=el('table'),row=(tag,L)=>{const r=el('tr');L.forEach(x=>{const d=el(tag);d.append(x);r.append(d)});t.append(r)},has=p=>s.p[p]!==undefined||(p==='diffuse'&&s.p.color!==undefined);
 row('th',['Layer','Mode','Weight','Color'].concat(LPORTS66.map(p=>p[0].toUpperCase()+p.slice(1))));row('td',['(base) '+s.name,'','',''].concat(LPORTS66.map(p=>{const v=s.p[p]||(p==='diffuse'&&s.p.color);return v?v.map(f466).join(' '):''})));
 (s.layers||[]).forEach((L,i)=>{const fld=(tag,type,k,val,fn)=>{const c=el(tag);if(type)c.type=type;if(k==='mode')Object.keys(E66.MODES).forEach(x=>c.append(el('option','',x)));c.dataset.tl66=i+':'+k;if(type==='checkbox')c.checked=val;else c.value=val;c.onchange=()=>fn(c);return c};
  const w=fld('input','number','weight',f466(L.weight),c=>{const x=parseFloat(c.value);if(isFinite(x))edit(n=>{n.layers[i].weight=x},L.name+' weight '+x)});w.step='0.1';
  row('td',[L.name,fld('select','','mode',L.mode,c=>edit(n=>{n.layers[i].mode=c.value},L.name+' mode '+c.value)),w,fld('input','color','color',hex66(L.color),c=>edit(n=>{n.layers[i].color=unhex66(c.value)},L.name+' colour '+c.value))]
   .concat(LPORTS66.map(p=>{const k=fld('input','checkbox',p,!!L.ports[p],c=>edit(n=>{n.layers[i].ports[p]=c.checked},L.name+(c.checked?' drives ':' leaves ')+p));k.disabled=!has(p);return k})))});grid.append(t)}
function open(){build();open66(b);cur=null;render();const s=shader();say('Texture Layer Editor: '+(s?s.name+', '+(s.layers||[]).length+' layer(s)':'no shader'))}
live66(()=>b,render);
return{open,addLayer,shader,get shown(){return mshown66(b)}}})();

// ================================================================ Image Clip Viewer (Alt+6), Paint Texture Tool (Alt+Shift+W)
// Shows one clip fitted in the window, its RGB, R, G, B or A channel, and the RGBA of the pixel under the pointer. Clips come from a render of the
// current pass (From Render) or an image file (Import). The clip settings change what every user of the clip sees.
unv66('Paint Texture Tool','not documented; the key opens the Image Clip Viewer in paint mode on the texture of the selected object\'s material (an Image node on its surface shader\'s Diffuse; one is made, with a new 128x128 clip of the current diffuse colour, when there is none); a drag in the image paints a round brush into the clip');
unv66('Image Clip Viewer','the clip settings are Flip X, Flip Y, Gain and Brightness only');
const IC66=(()=>{let b=null,cv=null,csel=null,ch=null,rd=null,fx=null,fy=null,gn=null,br=null,pm=null,pc=null,pr=null,cur=null;
function build(){if(b)return;b=win66('icv66','Image Clip Viewer','left:30%;top:12%;width:460px;height:420px;');const bar=el('div','bar54'),bar2=el('div','bar54'),bar3=el('div','bar54');csel=el('select');csel.title='Image clip';csel.onchange=()=>{cur=csel.value;render()};
 const fr=el('button','','From Render');fr.title='Make a clip from a render of the current pass';fr.onclick=()=>{const c=E66.clipFromRender();cur=c.name;render();say('Image clip '+c.name+' ('+c.w+'x'+c.h+') from the current pass')};
 const im=el('button','','Import...');im.onclick=()=>{const i=el('input');i.type='file';i.accept='image/*';i.onchange=()=>{const f=i.files[0];if(!f)return;const g=new Image();g.onload=()=>{const q=el('canvas');q.width=g.width;q.height=g.height;q.getContext('2d').drawImage(g,0,0);cur=E66.clipFromCanvas(q,f.name.replace(/\.\w+$/,'').replace(/\W/g,'_')||'Clip').name;render()};g.src=URL.createObjectURL(f)};i.click()};
 ch=el('select');['RGB','R','G','B','A'].forEach(x=>ch.append(el('option','',x)));ch.title='Channel';ch.onchange=render;bar.append(csel,fr,im,ch);
 const chk=(bar,t,f)=>{const l=el('label'),k=el('input');k.type='checkbox';k.onchange=()=>f(k.checked);l.append(k,' '+t);bar.append(l);return k},num=(t,k)=>{const i=el('input');i.type='number';i.step='0.1';i.title=t;i.onchange=()=>{const x=parseFloat(i.value);if(isFinite(x))set(k,x)};bar2.append(el('span','',t),i);return i};
 fx=chk(bar2,'Flip X',v=>set('flipx',v));fy=chk(bar2,'Flip Y',v=>set('flipy',v));gn=num('Gain','gain');br=num('Brightness','bright');
 pm=chk(bar3,'Paint',render);pc=el('input');pc.type='color';pc.value='#ff0000';pr=el('input');pr.type='number';pr.value='6';pr.title='Brush radius (pixels of the clip)';bar3.append(pc,el('span','','Radius'),pr);
 const wrap=el('div');wrap.style.cssText='flex:1;display:flex;align-items:center;justify-content:center;background:#1c1c1c;min-height:0';cv=el('canvas');cv.style.cssText='image-rendering:pixelated;max-width:100%;max-height:100%';wrap.append(cv);rd=el('div','msg66');b.append(bar,bar2,bar3,wrap,rd);
 cv.onmousemove=e=>{const I=img(),q=I&&E66.pixelAt(cv,I,e);if(q)rd.textContent=E66.readout(I,q)};
 cv.onmousedown=e=>{const c=clip();if(!pm.checked||!c)return;e.preventDefault();e.stopPropagation();let last=null;const dab=ev=>{const q=E66.pixelAt(cv,c,ev);if(!q){last=null;return}const n=last?Math.max(1,Math.ceil(Math.hypot(q[0]-last[0],q[1]-last[1])/2)):1;for(let i=1;i<=n;i++)stamp(c,last?last.map((x,k)=>Math.round(x+(q[k]-x)*i/n)):q);last=q;c.ver++;render()};dab(e);drag66(dab,()=>{E66.clipChanged(c);changed();render()})}}
const clip=()=>E66.clip(cur),img=()=>{const c=clip();return c?{w:c.w,h:c.h,px:E66.pix(c)}:null};
// the stroke lands in the clip's own pixels under the pointer (the viewer may show it flipped)
function stamp(c,q){const R=Math.max(1,+pr.value||6),col=unhex66(pc.value).map(x=>Math.round(x*255)).concat(255);for(let y=q[1]-R;y<=q[1]+R;y++)for(let x=q[0]-R;x<=q[0]+R;x++){if(x<0||y<0||x>=c.w||y>=c.h||Math.hypot(x-q[0],y-q[1])>R)continue;c.px.set(col,((c.flipy?c.h-1-y:y)*c.w+(c.flipx?c.w-1-x:x))*4)}}
function set(k,v){const c=clip();if(!c)return;c[k]=v;E66.clipChanged(c);changed();render();say('Image clip '+c.name+': '+k+' = '+v)}
function render(){if(!mshown66(b))return;const L=E66.clips();if(!clip())cur=L.length?L[L.length-1].name:null;csel.innerHTML='';L.forEach(c=>csel.append(el('option','',c.name)));const c=clip();b.querySelector('h4 span').textContent='Image Clip Viewer'+(c?': '+c.name+' ('+c.w+'x'+c.h+')':'')+(pm.checked?'  [paint]':'');
 if(!c){cv.width=cv.height=1;rd.textContent='No image clip yet: From Render makes one from the current pass, Import reads an image file';return}csel.value=cur;fx.checked=c.flipx;fy.checked=c.flipy;if(document.activeElement!==gn)gn.value=c.gain;if(document.activeElement!==br)br.value=c.bright;E66.show(cv,img(),ch.value)}
function open(name,paint){build();open66(b);if(name)cur=name;pm.checked=!!paint;render();say('Image Clip Viewer: '+(cur||'no clip yet (From Render or Import)')+(paint?', paint mode: drag in the image':''))}
function paintTool(){const o=sel;if(!o)return say('Paint Texture Tool: select an object first');const m=E41.matOf(o);snap();const T=E66.treeOf(m,1),s=E66.src(T,T.nodes.find(n=>n.type==='Material'),'surface');if(!s||!rtt66(s.type).surf){undoS.pop();return say('Paint Texture Tool: the material has no surface shader')}
 const port=s.type==='Constant'?'color':'diffuse';let g=E66.src(T,s,port);if(!g||g.type!=='Image'||!E66.clip(g.p.clip)){const c=E66.newClip('Texture_Paint',128,128,E66.rtIn(T,s,port));g=E66.rtNode(T,'Image',40,260);g.p.clip=c.name;E66.link(T,rtt66,g.id+':out:out',s.id+':'+port+':in')}
 E66.setTree(m,T);E66.applyMat(m);changed();open(g.p.clip,true)}
live66(()=>b,render);
return{open,paintTool,get shown(){return mshown66(b)},get cur(){return cur},get paint(){return !!pm&&pm.checked},reset(){cur=null;if(pm){pm.checked=false;ch.value='RGB'}}}})();

// ================================================================ Fx Tree (Alt+1) and Fx Viewer (Alt+2)
// Operators linked into a network (compositor1): File Input (an image clip), Invert, Blur, Color Correct, Composite, File Output; View on a node
// shows its result in the Fx Viewer (compositing_proc_PreviewingEffects); File Output's Render writes the result as an image clip.
unv66('Fx operators','six operators of the original\'s 130; Composite mixes FG over BG by its Mix weight (alpha not used), Blur is a box blur of the given radius, Color Correct is gain, brightness and saturation, File Output writes an image clip instead of a file');
const FXT66={'File Input':{ins:[],outs:[['out','image']],extra:[['clip','clip']]},Invert:{ins:[['in','image']],outs:[['out','image']]},Blur:{ins:[['in','image']],outs:[['out','image']],extra:[['radius','number']]},
 'Color Correct':{ins:[['in','image']],outs:[['out','image']],extra:[['gain','number'],['brightness','number'],['saturation','number']]},Composite:{ins:[['fg','image'],['bg','image']],outs:[['out','image']],extra:[['mix','number']]},'File Output':{ins:[['in','image']],outs:[],extra:[['name','text']]}};
const FXD66={radius:2,gain:1,brightness:0,saturation:1,mix:.5,name:'Fx_Output',clip:''};
E66.fx=()=>SC.fx66||(SC.fx66={nodes:[],links:[],view:null});
E66.fxNode=(type,x,y)=>{const M=E66.fx(),p={};(FXT66[type].extra||[]).forEach(([q])=>p[q]=FXD66[q]);const n={id:E66.nid(M),type,name:E66.free(type.replace(/ /g,'_'),s=>M.nodes.some(q=>q.name===s)),x:x||20,y:y||20,p};M.nodes.push(n);return n};
E66.fxImg=n=>{const M=E66.fx(),inp=port=>{const s=E66.src(M,n,port);return s?E66.fxImg(s):null},t=n.type;if(t==='File Input'){const c=E66.clip(n.p.clip);return c?{w:c.w,h:c.h,px:E66.pix(c).slice()}:null}
 if(t==='Composite'){const F=inp('fg'),B=inp('bg');if(!B||!F)return B||F;const m=+n.p.mix;for(let y=0;y<B.h;y++)for(let x=0;x<B.w;x++){const i=(y*B.w+x)*4,j=(Math.floor(y*F.h/B.h)*F.w+Math.floor(x*F.w/B.w))*4;for(let k=0;k<3;k++)B.px[i+k]=B.px[i+k]*(1-m)+F.px[j+k]*m}return B}
 const I=inp('in');if(!I||t==='File Output')return I;const o={w:I.w,h:I.h,px:I.px.slice()},N=I.px.length;
 if(t==='Invert')for(let j=0;j<N;j+=4)for(let k=0;k<3;k++)o.px[j+k]=255-I.px[j+k];
 if(t==='Color Correct'){const g=+n.p.gain,b=+n.p.brightness*255,s=+n.p.saturation;for(let j=0;j<N;j+=4){const l=(I.px[j]+I.px[j+1]+I.px[j+2])/3;for(let k=0;k<3;k++)o.px[j+k]=(l+(I.px[j+k]-l)*s)*g+b}}
 if(t==='Blur'){const R=Math.max(0,Math.min(20,Math.round(+n.p.radius)));for(let y=0;y<I.h;y++)for(let x=0;x<I.w;x++){const s=[0,0,0];let c=0;for(let v=Math.max(0,y-R);v<=Math.min(I.h-1,y+R);v++)for(let u=Math.max(0,x-R);u<=Math.min(I.w-1,x+R);u++){const j=(v*I.w+u)*4;s[0]+=I.px[j];s[1]+=I.px[j+1];s[2]+=I.px[j+2];c++}for(let k=0;k<3;k++)o.px[(y*I.w+x)*4+k]=s[k]/c}}return o};
const FX66=(()=>{let b=null,host=null,pick=null,msg=null;
function build(){if(b)return;b=win66('fx66','Fx Tree','left:12%;top:20%;width:640px;height:380px;');const bar=el('div','bar54'),ops=el('select');Object.keys(FXT66).forEach(t=>ops.append(el('option','',t)));ops.title='Ops: the operator to add';
 const ab=el('button','','Add');ab.onclick=()=>add(ops.value);const db=el('button','','Delete');db.title='Delete the selected operator';db.onclick=()=>{const M=E66.fx();if(!pick)return say('Fx Tree: select an operator first');M.nodes=M.nodes.filter(n=>n.id!==pick);M.links=M.links.filter(l=>l.from!==pick&&l.to!==pick);if(M.view===pick)M.view=null;pick=null;upd('deleted')};
 bar.append(ops,ab,db);host=el('div','g66');msg=el('div','msg66','Add File Input to bring in an image clip, link operators, View shows one in the Fx Viewer');b.append(bar,host,msg)}
const upd=t=>{msg.textContent=t;render();FXV66.render()};
function add(type){const k=E66.fx().nodes.length,n=E66.fxNode(type,20+(k%4)*150,20+Math.floor(k/4)*120);pick=n.id;upd('added '+n.name)}
const api={model:()=>E66.fx(),types:t=>FXT66[t],sel:()=>pick,pick:id=>{pick=id},set:(n,p,v)=>{n.p[p]=v;upd(n.name+'.'+p+' = '+v)},connect:(a,c)=>upd(E66.link(E66.fx(),t=>FXT66[t],a,c)||'connected'),disconnect:(id,p)=>{const M=E66.fx();M.links=M.links.filter(l=>!(l.to===id&&l.port===p));upd('disconnected')},
 extraBtn:(n,h)=>{const out=n.type==='File Output',v=el('button','',out?'Render':'View');v.title=out?'Render the result into an image clip':'Show this operator in the Fx Viewer';v.dataset.fxb66=n.id;v.onclick=e=>{e.stopPropagation();if(out)renderOut(n);else{E66.fx().view=n.id;FXV66.open()}};h.append(v)}};
function renderOut(n){const I=E66.fxImg(n);if(!I)return say('File Output: nothing connected to its input');const c=E66.clip(n.p.name)||E66.newClip(n.p.name||'Fx_Output',I.w,I.h);c.w=I.w;c.h=I.h;c.px=I.px;c.ver++;E66.clipChanged(c);changed();say('File Output: rendered into image clip '+c.name+' ('+c.w+'x'+c.h+')')}
function render(){if(mshown66(b))graph66(host,api)}
function open(){build();open66(b);render();say('Fx Tree: '+E66.fx().nodes.length+' operator(s)')}
return{open,get shown(){return mshown66(b)},reset(){pick=null}}})();
const FXV66=(()=>{let b=null,cv=null,rd=null,ch=null;const node=()=>{const M=E66.fx();return M.nodes.find(n=>n.id===M.view)||null},img=()=>{const n=node();return n?E66.fxImg(n):null};
function build(){if(b)return;b=win66('fxv66','Fx Viewer','left:56%;top:20%;width:380px;height:340px;');const bar=el('div','bar54');ch=el('select');ch.title='Channel';['RGB','R','G','B','A'].forEach(x=>ch.append(el('option','',x)));ch.onchange=()=>render();
 const cl=el('button','','Clear');cl.title='Clear Viewer';cl.onclick=()=>{E66.fx().view=null;render()};bar.append(ch,cl);const wrap=el('div');wrap.style.cssText='flex:1;display:flex;align-items:center;justify-content:center;background:#1c1c1c;min-height:0';
 cv=el('canvas');cv.style.cssText='image-rendering:pixelated;max-width:100%;max-height:100%';wrap.append(cv);rd=el('div','msg66');b.append(bar,wrap,rd);cv.onmousemove=e=>{const I=img(),q=I&&E66.pixelAt(cv,I,e);if(q)rd.textContent=E66.readout(I,q)}}
function render(){if(!mshown66(b))return;const n=node(),I=img();b.querySelector('h4 span').textContent='Fx Viewer'+(n?': '+n.name:'');if(!I){cv.width=cv.height=1;rd.textContent=n?n.name+' has no image (connect its input or choose a clip)':'Nothing viewed: press View on an operator of the Fx Tree';return}E66.show(cv,I,ch.value)}
function open(){build();open66(b);render();const n=node();say('Fx Viewer: '+(n?n.name:'nothing viewed yet'))}
return{open,render,img,canvas:()=>cv,get shown(){return mshown66(b)}}})();

// ================================================================ Browser (5): presets and sources AfterImage has
// A folder list and the items of the chosen folder: material presets (double-click: Get > Material on the selection), primitive presets (Get >
// Primitive > Polygon Mesh), image clips (open in the Image Clip Viewer), actions (apply the stored action) and scenes saved in this browser.
unv66('Browser','AfterImage cannot list the disk, so the Scenes folder holds scenes saved into this browser\'s own storage (Save Here); the other folders list presets and sources of the scene');
const BR66=(()=>{let b=null,left=null,right=null,folder='Materials',hi=null;const KEY='afterimage.browser66',scenes=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return{}}},lab=k=>k.replace(/(^|[ -])\w/g,c=>c.toUpperCase());
const FOLDERS={Materials:()=>Object.keys(E41.SHADERS).map(lab),Primitives:()=>['Cone','Cube','Cylinder','Disc','Grid','Sphere','Torus','Dodecahedron','Icosahedron','Octahedron','Tetrahedron'],'Image Clips':()=>E66.clips().map(c=>c.name),Actions:()=>(SC.actions||[]).map(a=>a.name),Scenes:()=>Object.keys(scenes())};
const USE={Materials:it=>sels.length?act('Get > Material',it):say('Browser: select objects to receive the '+it+' material'),Primitives:it=>act('Get > Primitive > Polygon Mesh',it),'Image Clips':it=>IC66.open(it),Scenes:it=>{const t=scenes()[it];if(t)openScene(t,it)},
 Actions:it=>{const a=(SC.actions||[]).find(x=>x.name===it);if(!a)return;snap();a.items.forEach(q=>{const o=byName(q.n);if(!o)return;if(q.keys)o.keys=cp(q.keys);else if(q.vals)['pos','rot','scl'].forEach(g=>o[g]=q.vals[g].slice())});applyAnim();changed();say('Browser: applied action '+it)}};
function saveHere(n){const S=scenes();S[n]=sceneData();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){return say('Browser: this window cannot store scenes')}folder='Scenes';render();say('Browser: saved scene '+n)}
function build(){if(b)return;b=win66('br66','Browser','left:20%;top:16%;width:520px;height:340px;');const bar=el('div','bar54'),sv=el('button','','Save Here');sv.title='Save the current scene into the browser (Scenes folder)';sv.onclick=()=>ask('Save scene in the browser',[['Name','Scene'+(Object.keys(scenes()).length+1)]],([n])=>saveHere(n||'Scene'));
 bar.append(sv);const mid=el('div');mid.style.cssText='flex:1;display:flex;min-height:0';left=el('div','list66');left.style.cssText='width:30%;border-right:1px solid #444';right=el('div','list66');right.style.flex='1';mid.append(left,right);b.append(bar,mid)}
function render(){if(!mshown66(b))return;left.innerHTML=right.innerHTML='';Object.keys(FOLDERS).forEach(f=>{const d=el('div',f===folder?'s66':'',f);d.dataset.bf66=f;d.onclick=()=>{folder=f;hi=null;render()};left.append(d)});const L=FOLDERS[folder]();if(!L.length)right.append(el('div','','(empty)'));
 L.forEach(it=>{const d=el('div',it===hi?'s66':'',it);d.dataset.bi66=it;d.onclick=()=>{hi=it;right.querySelectorAll('div').forEach(q=>q.classList.toggle('s66',q===d))};d.ondblclick=()=>{USE[folder](it);render()};right.append(d)})}
function open(){build();open66(b);render();say('Browser: '+folder+' ('+FOLDERS[folder]().length+' items); double-click an item to use it')}
return{open,saveHere,get shown(){return mshown66(b)},get folder(){return folder},items:()=>FOLDERS[folder](),reset(){folder='Materials';hi=null}}})();

// ================================================================ Netview (Alt+5): AfterImage's start / help page
unv66('Netview','AfterImage\'s own pages (Home, Views, Keys) stand in for Softimage\'s web pages; links run AfterImage commands and open its views');
const NV66=(()=>{let b=null,addr=null,page=null,body=null,hist=[];const L=(t,fn)=>{const a=el('span','lnk66',t);a.dataset.nv66=t;a.onclick=()=>fn();return a};
const VIEWS={'Render Tree':()=>RT66.open(),'Animation Mixer':()=>MX66.open(),'Expression Editor':()=>XE66.open(),'Texture Layer Editor':()=>TL66.open(),'Image Clip Viewer':()=>IC66.open(),Browser:()=>BR66.open(),'Fx Tree':()=>FX66.open(),'Fx Viewer':()=>FXV66.open(),'SDK Explorer':()=>SDK66.open(),'Weight Editor':()=>WE66.open(),'Object View':()=>OV66.open(),Explorer:()=>explorer('Scene'),'Material Manager':()=>MM54.open()};
const PAGES={home:d=>{d.append(el('h3','','AfterImage Netview'),el('p','','Getting started: get a primitive, then edit it with the views.'));const g=el('p');['Cube','Sphere','Cylinder','Torus'].forEach(t=>g.append(L(t,()=>act('Get > Primitive > Polygon Mesh',t)),'   '));const v=el('p');v.append(L('Views',()=>go('views')),'   ',L('Keys',()=>go('keys')));d.append(g,v)},
 views:d=>{d.append(el('h3','','Views'));Object.keys(VIEWS).forEach(t=>{const r=el('div');r.append(L(t,VIEWS[t]));d.append(r)})},
 keys:d=>{const K=KM28.B.filter(x=>x.run);d.append(el('h3','','Keys that work ('+K.length+' of '+KM28.B.length+')'));K.forEach(x=>d.append(el('div','',(x.mods.replace(/DSCMD_(MOD_)?/g,'').replace(/\|/g,'+')+(x.mods?'+':'')+x.key.replace(/^VK_(OEM_)?/,''))+'  '+x.name+(x.kl&&x.kl!=='XSI'?'  ('+x.kl+')':''))))}};
function build(){if(b)return;b=win66('nv66','Netview','left:26%;top:8%;width:460px;height:420px;');const bar=el('div','bar54'),bk=el('button','','\u2190');bk.title='Back';bk.onclick=()=>{if(hist.length>1){hist.pop();show(hist[hist.length-1])}};
 addr=el('input');addr.type='text';addr.title='Address';addr.addEventListener('keydown',e=>{if(e.key==='Enter')go(addr.value.replace(/^afterimage:\/\//,''))});bar.append(bk,addr);addr.style.cssText='flex:1;width:auto';body=el('div');body.style.cssText='flex:1;overflow:auto;padding:6px 10px;font-size:12px';b.append(bar,body)}
function show(p){page=PAGES[p]?p:'home';addr.value='afterimage://'+page;body.innerHTML='';PAGES[page](body)}
function go(p){show(p);hist.push(page)}
function open(){build();open66(b);go('home');say('Netview: home')}
return{open,get shown(){return mshown66(b)},get page(){return page},reset(){hist=[]}}})();

// ================================================================ SDK Explorer (Ctrl+Shift+4): the object model of the selection
// Lists what scripting sees on the selected object. It follows the selection unless Lock is on; read-only.
unv66('SDK Explorer','lists class, type, names, parent, children, local transform, visibility, counts, properties, clusters, operators with settings, material and expressions, as AfterImage keeps them');
const SDK66=(()=>{let b=null,body=null,lc=null,lock=null,rows=[];const target=()=>lock?byName(lock)||null:sel;
function build(){if(b)return;b=win66('sdk66','SDK Explorer','left:60%;top:10%;width:360px;height:460px;');const bar=el('div','bar54'),l=el('label');lc=el('input');lc.type='checkbox';lc.onchange=()=>{lock=lc.checked&&sel?sel.name:null;render()};l.append(lc,' Lock');const rf=el('button','','Refresh');rf.onclick=render;bar.append(l,rf);body=el('div');body.style.cssText='flex:1;overflow:auto;font:11px monospace;padding:4px 6px';b.append(bar,body)}
function collect(o){const R=[],add=(k,v)=>R.push([k,v===''?'(none)':String(v)]);add('Class',{camera:'Camera',light:'Light',group:'Group',null:'Null'}[o.kind]||'X3DObject');add('Type',o.kind);add('Name',o.name);add('FullName',o.name);add('Parent',o.parent||'Scene_Root');add('Children',objs.filter(q=>q.parent===o.name).map(q=>q.name).join(', '));
 CH.forEach(c=>add('kine.local.'+c,f466(chGet(o,c))));add('visibility.viewvis',!o.hidden);add('Geometry.Points.Count',(o.v||[]).length);add('Geometry.Facets.Count',isMesh(o)?o.f.length:0);add('Properties',E51.propList(o).join(', '));add('Clusters',(o.clusters||[]).map(c=>c.name+' ('+c.comp+', '+c.ids.length+')').join(', '));
 (o.stack||[]).forEach((op,i)=>add('Operator['+i+'] '+op.k,Object.entries(op.p||{}).map(([k,v])=>k+'='+(typeof v==='object'?JSON.stringify(v):v)).join(' ')));const m=E41.matOf(o);add('Material',m.name+' ('+m.shader+', '+m.progid+')');Object.entries(o.expr||{}).forEach(([c,x])=>add('Expression kine.local.'+c,x));return R}
function render(){if(!mshown66(b))return;const o=target();rows=o?collect(o):[];body.innerHTML='';b.querySelector('h4 span').textContent='SDK Explorer: '+(o?o.name:'(nothing selected)')+(lock?' [locked]':'');rows.forEach(([k,v])=>{const r=el('div');r.dataset.sdk66=k;const a=el('span','',k);a.style.cssText='display:inline-block;min-width:150px;color:var(--accent)';r.append(a,el('span','',v));body.append(r)})}
function open(){build();open66(b);render();const o=target();say('SDK Explorer: '+(o?o.name+', '+rows.length+' entries':'nothing selected'))}
live66(()=>b,render);
return{open,get shown(){return mshown66(b)},get rows(){return rows},get target(){const o=target();return o?o.name:null},reset(){lock=null;if(lc)lc.checked=false}}})();

// ================================================================ Animation Mixer (Alt+0) and the camera sequencer's sequence time
// Tracks hold clips; a clip is an instance of an action source (Animate > Actions > Store) placed at a frame. While the frame is inside a clip, the
// clip drives its objects with the source's animation at the matching source frame; the mixer takes priority over the objects' own fcurves;
// expressions and constraints still act after it. Each track has a weight and a mute switch. Overlapping clips are mixed by weight.
unv66('mixer weights','with Normalize on, clips whose weights add up to 1 or more give their weighted mean, and a total weight w below 1 blends the result with the object\'s own animation (or the pose it had before the mixer drove it) by w; with Normalize off the weighted sum is used as it is; tracks, clips, image clips, Fx operators, shots and reference planes are not part of the undo history');
unv66('pose clip length','a clip of a pose (an action with no keys) lasts 20 frames; a clip of keyed animation lasts from its first to its last key');
E66.mixer=()=>SC.mixer66||(SC.mixer66={tracks:[{name:'Mixer_Anim_Track',mute:false,weight:1,clips:[]}],normalize:true});
E66.action=n=>(SC.actions||[]).find(a=>a.name===n)||null;
E66.srcRange=A=>{const fs=(A.items||[]).flatMap(it=>Object.keys(it.keys||{}).map(Number));return fs.length?[Math.min(...fs),Math.max(...fs)]:null};
E66.clipLen=A=>{const r=A&&E66.srcRange(A);return r?r[1]-r[0]+1:20};
E66.itemAt=(it,t)=>{const fs=Object.keys(it.keys||{}).map(Number).sort((a,b)=>a-b),o={};if(!fs.length&&!it.vals)return null;['pos','rot','scl'].forEach(g=>o[g]=fs.length?[0,1,2].map(k=>fcEval(fs,fs.map(f=>it.keys[f][g][k]),t)):it.vals[g].slice());return o};
{const base=new Map(),G3=['pos','rot','scl'],put=(o,s)=>G3.forEach(g=>o[g]=s[g].slice());
E66.mixReset=()=>base.clear();
E66.mixEval=function(){const M=SC.mixer66,acc=new Map();if(M)M.tracks.forEach(tr=>{if(!tr.mute)tr.clips.forEach(c=>{const A=E66.action(c.src);if(!A||frame<c.start||frame>=c.start+E66.clipLen(A))return;const r=E66.srcRange(A),w=+tr.weight;
  (A.items||[]).forEach(it=>{const o=byName(it.n),v=o&&E66.itemAt(it,(r?r[0]:1)+frame-c.start);if(!v)return;let a=acc.get(o);if(!a)acc.set(o,a={w:0,pos:[0,0,0],rot:[0,0,0],scl:[0,0,0]});a.w+=w;G3.forEach(g=>v[g].forEach((x,k)=>a[g][k]+=w*x))})})});
 // an object with no keys of its own is blended with, and afterwards given back, the pose it had before the mixer first drove it
 [...base.keys()].forEach(n=>{const o=byName(n);if(o&&acc.has(o))return;if(o&&!Object.keys(o.keys||{}).length)put(o,base.get(n));base.delete(n)});
 acc.forEach((a,o)=>{if(!Object.keys(o.keys||{}).length){if(!base.has(o.name)){const s={};G3.forEach(g=>s[g]=o[g].slice());base.set(o.name,s)}put(o,base.get(o.name))}G3.forEach(g=>{o[g]=o[g].map((x,k)=>!M.normalize?a[g][k]:a.w>=1?a[g][k]/a.w:x*(1-a.w)+a[g][k])})});return acc.size}}
// the camera sequencer's shots (the Sequence ... keys): sequence time runs through the shots one after another and each sequence frame shows a scene
// frame (Sources and Clips [SDK]: ShotClips map sequence time to scene time). With no shots the sequence is the scene range.
unv66('camera sequencer','a shot is a scene frame range, played back to back from sequence frame 1; shots are listed and edited at the bottom of the Animation Mixer window (AfterImage has no separate Camera Sequencer view, and shots do not switch cameras)');
const SQ66=(()=>{let timer=null;const S=()=>SC.seq66||(SC.seq66={t:1,shots:[]}),shots=()=>S().shots.length?S().shots:[{name:'(scene range)',a:range()[0],b:range()[1]}],len=q=>Math.max(1,q.b-q.a+1),total=()=>shots().reduce((s,q)=>s+len(q),0);
const map=t=>{let s=1;for(const q of shots()){if(t<s+len(q))return{shot:q.name,frame:q.a+t-s};s+=len(q)}const q=shots().slice(-1)[0];return{shot:q.name,frame:q.b}};
function setT(t){S().t=Math.max(1,Math.min(total(),Math.round(t)));const m=map(S().t);setFrame(m.frame);say('Sequence frame '+S().t+' of '+total()+': '+m.shot+', scene frame '+m.frame)}
function play_(rt){stop(1);play(false);const t0=performance.now(),s0=S().t;timer=setInterval(()=>{const T=total();setT(rt?(s0-1+Math.floor((performance.now()-t0)*.03))%T+1:S().t%T+1)},33);say('Sequence playing'+(rt?' in real time':''))}
function stop(q){clearInterval(timer);timer=null;if(!q)say('Sequence stopped at sequence frame '+S().t)}
return{setT,play:play_,stop,map,total,shots,addShot(a,b){S().shots.push({name:E66.free('Shot',n=>S().shots.some(q=>q.name===n)),a:Math.round(a),b:Math.round(b)})},get own(){return S().shots},get t(){return S().t},get playing(){return !!timer},reset(){stop(1);SC.seq66=null}}})();
const MX66=(()=>{let b=null,lanes=null,srcSel=null,nz=null,seqBox=null,selT=0,selC=null;const W=420,redo_=()=>{applyAnim();changed();render()};
function build(){if(b)return;b=win66('mx66','Animation Mixer','left:14%;top:50%;width:640px;height:300px;');const bar=el('div','bar54'),btn=(t,ti,f)=>{const q=el('button','',t);q.title=ti;q.onclick=f;return q};srcSel=el('select');srcSel.title='Action source';
 const nl=el('label');nz=el('input');nz.type='checkbox';nz.onchange=()=>{E66.mixer().normalize=nz.checked;redo_()};nl.append(nz,' Normalize');
 bar.append(btn('Add Track','Track > Add Animation Track',()=>{const T=E66.mixer().tracks;T.push({name:E66.free('Mixer_Anim_Track',n=>T.some(q=>q.name===n)),mute:false,weight:1,clips:[]});selT=T.length-1;render()}),srcSel,btn('Insert Source','Put the chosen action source on the selected track at the current frame',()=>insert(srcSel.value)),
  btn('Delete Clip','Delete the selected clip',()=>{if(!selC)return say('Animation Mixer: click a clip first');E66.mixer().tracks.forEach(t=>t.clips=t.clips.filter(c=>c.name!==selC));selC=null;redo_()}),nl);
 lanes=el('div');lanes.style.cssText='flex:1;overflow:auto';seqBox=el('div');seqBox.style.cssText='border-top:1px solid #555;padding:3px 6px;font-size:11px;max-height:80px;overflow:auto';b.append(bar,lanes,seqBox)}
function insert(src){const M=E66.mixer(),A=E66.action(src);if(!A)return say('Animation Mixer: store an action first (Animate > Actions > Store), then insert it');const tr=M.tracks[selT]||M.tracks[0],all=M.tracks.flatMap(t=>t.clips),c={name:E66.free(A.name+'_Clip',n=>all.some(q=>q.name===n)),src:A.name,start:frame};
 tr.clips.push(c);selC=c.name;redo_();say('Animation Mixer: clip '+c.name+' on '+tr.name+' from frame '+c.start+' ('+E66.clipLen(A)+' frames)')}
function render(){if(!mshown66(b))return;const M=E66.mixer(),[r0,r1]=range(),ppf=W/(r1-r0+1),keep=srcSel.value;nz.checked=M.normalize;srcSel.innerHTML='';(SC.actions||[]).forEach(a=>srcSel.append(el('option','',a.name)));if(E66.action(keep))srcSel.value=keep;
 lanes.innerHTML='';M.tracks.forEach((tr,ti)=>{const row=el('div');row.style.cssText='display:flex;align-items:center;gap:4px;font-size:11px';const nm=el('span','',tr.name);nm.style.cssText='width:120px;overflow:hidden;white-space:nowrap';
  const mu=el('input');mu.type='checkbox';mu.checked=!!tr.mute;mu.title='Mute';mu.dataset.mx66=ti+':mute';mu.onchange=()=>{tr.mute=mu.checked;redo_()};const lane=el('div','trk66'+(ti===selT?' s66':''));lane.style.cssText='width:'+W+'px;flex:none;overflow:hidden';lane.dataset.mx66=ti+':lane';lane.onmousedown=e=>{if(e.target===lane){selT=ti;selC=null;render()}};
  tr.clips.forEach(c=>{const len=E66.clipLen(E66.action(c.src)),d=el('div','clip66',c.name);d.style.left=(c.start-r0)*ppf+'px';d.style.width=Math.max(4,len*ppf)+'px';if(c.name===selC)d.style.borderColor='var(--accent)';d.dataset.clip66=c.name;d.title=c.name+': frames '+c.start+' to '+(c.start+len-1)+' (drag to move)';
   d.onmousedown=e=>{e.preventDefault();e.stopPropagation();selT=ti;selC=c.name;const x0=e.clientX,s0=c.start;drag66(ev=>{c.start=s0+Math.round((ev.clientX-x0)/ppf);d.style.left=(c.start-r0)*ppf+'px'},()=>{redo_();say('Clip '+c.name+' starts at frame '+c.start)})};lane.append(d)});
  const cur=el('div');cur.style.cssText='position:absolute;top:0;bottom:0;width:1px;background:var(--accent);pointer-events:none;left:'+(frame-r0)*ppf+'px';lane.append(cur);
  const w=el('input');w.type='number';w.step='0.1';w.value=f466(tr.weight);w.style.width='48px';w.title='Weight';w.dataset.mx66=ti+':weight';w.onchange=()=>{const x=parseFloat(w.value);if(x>=0){tr.weight=x;redo_()}};row.append(nm,mu,lane,w);lanes.append(row)});
 seqBox.innerHTML='';const h=el('div','','Camera Sequencer: sequence frame '+SQ66.t+' of '+SQ66.total()+'  '),ad=el('button','','Add Shot');ad.title='A shot of a scene frame range';ad.onclick=()=>{SQ66.addShot(...range());render()};h.append(ad);seqBox.append(h);
 SQ66.own.forEach((s,i)=>{const r=el('div','',s.name+': scene frames ');['a','b'].forEach(k=>{const q=el('input');q.type='number';q.style.width='50px';q.value=s[k];q.dataset.sq66=i+':'+k;q.onchange=()=>{const x=Math.round(+q.value);if(isFinite(x)){s[k]=x;render()}};r.append(q,' ')});const x=el('button','','Delete');x.onclick=()=>{SQ66.own.splice(i,1);render()};r.append(x);seqBox.append(r)})}
function open(){build();open66(b);render();say('Animation Mixer: '+E66.mixer().tracks.length+' track(s), '+(SC.actions||[]).length+' action source(s); Insert Source puts the chosen action on the selected track')}
live66(()=>b,render);
return{open,get shown(){return mshown66(b)},reset(){selT=0;selC=null}}})();
{const _a=applyAnim;applyAnim=function(){const r=_a.apply(this,arguments),mixed=E66.mixEval();if(objs.some(o=>o.expr))E66.exprAll();if((mixed||objs.some(o=>o.expr))&&objs.some(o=>o.cns&&o.cns.length))applyCns();return r}}

// ================================================================ expressions (Ctrl+9 Expression Editor)
// An expression drives a parameter by a formula, evaluated every frame (engine5's o.expr, now also with parameter references). Validate checks the text
// without applying it; Apply attaches it; closing the editor applies it (expressions_ValidatingandApplyingExpressions).
unv66('expressions','trigonometric functions take and give degrees, T = frame / 30 (as engine5 already did); functions: sin cos tan asin acos atan abs sqrt pow min max floor ceil round rand ln log exp cond(c,a,b); a reference is written object.kine.local.posx, object.kine.global.posx or object.posx, and this is the object itself');
const XF66={Fc:0,T:0,PI:Math.PI,E:Math.E,sin:a=>Math.sin(a*Math.PI/180),cos:a=>Math.cos(a*Math.PI/180),tan:a=>Math.tan(a*Math.PI/180),asin:a=>Math.asin(a)*180/Math.PI,acos:a=>Math.acos(a)*180/Math.PI,atan:a=>Math.atan(a)*180/Math.PI,abs:Math.abs,sqrt:Math.sqrt,pow:Math.pow,min:Math.min,max:Math.max,
 floor:Math.floor,ceil:Math.ceil,round:Math.round,rand:Math.random,ln:Math.log,log:Math.log10,exp:Math.exp,cond:(c,a,b)=>c?a:b};
E66.compile=function(src){let s=String(src||'').trim();if(!s)return{err:'the expression is empty'};const refs=[];s=s.replace(/\b([A-Za-z_]\w*)\.(?:kine\.(local|global)\.)?(pos|rot|scl)([xyz])\b/g,(m,n,sp,g,a)=>'__r('+(refs.push([n,sp||'local',g+a])-1)+')');
 const bad=(s.match(/[A-Za-z_]\w*/g)||[]).find(x=>!(x in XF66)&&x!=='__r');if(bad)return{err:'unknown name "'+bad+'"'};if(/[;{}`'"\[\]\\]|(^|[^=<>!])=([^=]|$)/.test(s))return{err:'not an expression'};
 const gone=refs.find(([n])=>n!=='this'&&!byName(n));if(gone)return{err:'no object named "'+gone[0]+'"'};try{return{refs,fn:new Function(...Object.keys(XF66),'__r','return ('+s+');')}}catch(e){return{err:'syntax error: '+e.message}}};
E66.exprVal=(c,self)=>{const ref=i=>{const [n,sp,ch]=c.refs[i],o=n==='this'?self:byName(n);if(sp==='local')return chGet(o,ch);const G=gx20(o),k='xyz'.indexOf(ch[3]);return ch.startsWith('pos')?G.pos[k]:ch.startsWith('scl')?G.scl[k]:eul20(G.M,o.rot)[k]};return +c.fn(...Object.values({...XF66,Fc:frame,T:frame/30}),ref)};
E66.exprAll=()=>objs.forEach(o=>{for(const ch in o.expr||{}){const c=E66.compile(o.expr[ch]);if(c.err)continue;try{const x=E66.exprVal(c,o);if(isFinite(x))chSet(o,ch,x)}catch(e){}}});
const XE66=(()=>{let b=null,tsel=null,ta=null,msg=null,applied='',who=null;
function build(){if(b)return;b=win66('xe66','Expression Editor','left:28%;top:22%;width:520px;height:300px;');const bar=el('div','bar54'),fsel=el('select'),btn=(t,f)=>{const q=el('button','',t);q.onclick=f;return q};tsel=el('select');tsel.title='Target parameter';tsel.onchange=load;fsel.title='Function: insert at the cursor';
 ['Function...','Fc','T','PI','sin()','cos()','abs()','sqrt()','pow(,)','min(,)','max(,)','floor()','rand()','cond(,,)','ln()','exp()'].forEach(x=>fsel.append(el('option','',x)));
 fsel.onchange=()=>{if(fsel.selectedIndex>0){const t=fsel.value,a=ta.selectionStart;ta.setRangeText(t,a,ta.selectionEnd,'end');ta.focus();if(t.includes('('))ta.selectionStart=ta.selectionEnd=a+t.indexOf('(')+1}fsel.selectedIndex=0};
 bar.append(tsel,fsel,btn('Validate',validate),btn('Apply',apply),btn('Remove',remove));ta=el('textarea');ta.style.cssText='flex:1;margin:4px;resize:none';ta.spellcheck=false;msg=el('div','msg66');b.append(bar,ta,msg);
 b.querySelector('h4 button').onclick=()=>{if(ta.value.trim()&&ta.value!==applied&&who&&byName(who)&&!E66.compile(ta.value).err)apply();b.style.display='none'}}
const ch=()=>tsel.value.split('.').pop(),obj=()=>who&&byName(who)||null;
function load(){const o=obj(),x=o&&o.expr&&o.expr[ch()];ta.value=applied=x||'';msg.textContent=o?(x?'Expression on ':'No expression on ')+tsel.value:'Select an object'}
function validate(){const o=obj();if(!o){msg.textContent='Select an object';return false}const c=E66.compile(ta.value);let v=0;if(!c.err)try{v=E66.exprVal(c,o)}catch(e){c.err=e.message}if(!c.err&&!isFinite(v))c.err='the value is not a number';msg.textContent=c.err?'Invalid: '+c.err:'Valid expression (value at frame '+frame+': '+f466(v)+')';return !c.err}
function apply(){if(!validate())return say('Expression Editor: '+msg.textContent);const o=obj();snap();(o.expr=o.expr||{})[ch()]=applied=ta.value=ta.value.trim();applyAnim();changed();msg.textContent='Applied to '+tsel.value;say('Expression on '+tsel.value+': '+applied)}
function remove(){const o=obj();if(!o||!o.expr||!o.expr[ch()])return say('Expression Editor: no expression on '+tsel.value);snap();delete o.expr[ch()];if(!Object.keys(o.expr).length)delete o.expr;changed();load();say('Removed the expression on '+tsel.value)}
function render(){const n=sel?sel.name:null;if(n===who)return;who=n;const c=tsel.value?ch():'posx';tsel.innerHTML='';if(n){CH.forEach(x=>tsel.append(el('option','',n+'.kine.local.'+x)));tsel.value=n+'.kine.local.'+c}load()}
function open(){build();open66(b);who=undefined;render();say('Expression Editor: '+(tsel.value||'select an object')+'; type the expression, Validate, Apply')}
live66(()=>b,render);
return{open,get shown(){return mshown66(b)},get target(){return b?tsel.value:null},get msg(){return msg?msg.textContent:''}}})();

// ================================================================ Weight Editor (Ctrl+E) and the weight paint panel (Ctrl+3; Ctrl+1 brings the toolbar back)
// A table of the selected object's points (rows) and deformers (columns, envelope weights 0-100 per point) or one weight map (0-1) (weighted1).
// Clicking cells selects them (Ctrl adds, a heading takes its column); Set gives them a value (Abs) or adds it (Add). With Normalize on, a point's
// other deformers share what is left so its envelope weights still total 100. Rows are the selected points, or all points.
unv66('Weight Editor','setting one deformer\'s weight scales the point\'s other deformers proportionally to keep the total at 100 (a point with no other deformer keeps a lower total); a mesh used as a deformer (many envelope joints) gets the weight on its joints in proportion, or on its nearest joint when it had none; vertex colours are not listed');
E66.joints=o=>{let s=0;return o.env.refs.map(n=>{const r=byName(n),k=r&&r.kind!=='null'&&r.v.length||1,q={n,j0:s,j1:s+k};s+=k;return q})};
E66.envW=(o,i,D)=>100*(o.env.w[i]||[]).reduce((a,[j,x])=>a+(j>=D.j0&&j<D.j1?x:0),0);
E66.setEnvW=function(o,i,c,W,norm){const D=E66.joints(o)[c],w=o.env.w[i]||[],mine=w.filter(([j])=>j>=D.j0&&j<D.j1),rest=w.filter(q=>!mine.includes(q)),sum=L=>L.reduce((a,[,x])=>a+x,0),old=sum(mine),ot=sum(rest),nw=Math.max(0,W)/100,cap=norm?Math.min(1,nw):nw;let my;
 if(old>1e-12)my=mine.map(([j,x])=>[j,x/old*cap]);else{const q=world(o)(o.v[i]);let best=D.j0,bd=Infinity;for(let j=D.j0;j<D.j1;j++){const r=o.env.rest[j],d=r?Math.hypot(...sub(r,q)):Infinity;if(d<bd){bd=d;best=j}}my=[[best,cap]]}
 o.env.w[i]=my.concat(norm&&ot>1e-12?rest.map(([j,x])=>[j,x/ot*(1-cap)]):rest).filter(([,x])=>x>1e-9);dirty(o)};
const WE66=(()=>{let b=null,grid=null,src=null,val=null,mode=null,nz=null,H=new Set(),cols=[],rows=[],msg=null;
function build(){if(b)return;b=win66('we66','Weight Editor','left:34%;top:30%;width:560px;height:320px;');const bar=el('div','bar54');src=el('select');src.title='Envelope or weight map';src.onchange=()=>{H.clear();render()};mode=el('select');['Abs','Add'].forEach(x=>mode.append(el('option','',x)));
 val=el('input');val.type='number';val.step='any';val.value='50';val.title='Value';val.addEventListener('keydown',e=>{if(e.key==='Enter')put()});const sb=el('button','','Set');sb.title='Set the selected cells';sb.onclick=put;const nl=el('label');nz=el('input');nz.type='checkbox';nz.checked=true;nl.append(nz,' Normalize');
 bar.append(src,mode,val,sb,nl);grid=el('div');grid.style.cssText='flex:1;overflow:auto';msg=el('div','msg66');b.append(bar,grid,msg)}
const target=()=>sels.find(o=>sources(o).length)||null,sources=o=>(o.env?['Envelope']:[]).concat((o.clusters||[]).flatMap(c=>Object.keys(c.wmap32||{}).map(p=>c.name+'.'+p)));
const wm=(o,s)=>{const [cn,p]=s.split('.'),c=o.clusters.find(q=>q.name===cn);return{ids:c.ids,a:c.wmap32[p],p}};
const get=(o,s,i,c)=>{if(s==='Envelope')return E66.envW(o,i,E66.joints(o)[c]);const m=wm(o,s);return m.a[m.ids.indexOf(i)]};
function put(){const o=target(),x=parseFloat(val.value),s=src.value;if(!o||!H.size)return say('Weight Editor: click cells to select them first');if(!isFinite(x))return;snap();
 H.forEach(k=>{const [r,c]=k.split(',').map(Number),i=rows[r];if(i===undefined)return;const v=mode.value==='Add'?get(o,s,i,c)+x:x;if(s==='Envelope')E66.setEnvW(o,i,c,v,nz.checked);else{const m=wm(o,s);m.a[m.ids.indexOf(i)]=v}});changed();render();msg.textContent='Set '+H.size+' cell(s) '+(mode.value==='Add'?'+ ':'= ')+x;say('Weight Editor: '+msg.textContent)}
function render(){if(!mshown66(b))return;const o=target(),S=o?sources(o):[],keep=src.value;src.innerHTML=grid.innerHTML='';cols=[];rows=[];S.forEach(x=>src.append(el('option','',x)));if(S.includes(keep))src.value=keep;b.querySelector('h4 span').textContent='Weight Editor'+(o?': '+o.name:'');
 if(!o){grid.append(el('div','row54','Select an enveloped object or one with a weight map'));return}const s=src.value,env=s==='Envelope',all=env?o.v.map((_,i)=>i):wm(o,s).ids;cols=env?E66.joints(o).map(q=>q.n):[wm(o,s).p];rows=comp==='point'&&cs.size&&o===sel?all.filter(i=>cs.has(i)):all.slice();
 const t=el('table'),hr=el('tr');hr.append(el('th','','point'));cols.forEach((c,ci)=>{const th=el('th','',c);th.dataset.wc66=ci;th.onclick=()=>{H.clear();rows.forEach((_,r)=>H.add(r+','+ci));render()};hr.append(th)});if(env)hr.append(el('th','','total'));t.append(hr);
 rows.forEach((i,r)=>{const tr=el('tr');tr.append(el('th','rh54',o.name+'.pnt['+i+']'));let tot=0;cols.forEach((_,c)=>{const v=get(o,s,i,c),k=r+','+c,td=el('td',H.has(k)?'h54':'',String(f466(v)));tot+=v;td.dataset.we66=k;td.onclick=e=>{if(!e.ctrlKey)H.clear();H.has(k)?H.delete(k):H.add(k);render()};tr.append(td)});if(env)tr.append(el('td','x54',String(f466(tot))));t.append(tr)});grid.append(t)}
function open(){build();open66(b);H.clear();render();const o=target();say('Weight Editor: '+(o?o.name+', '+rows.length+' point(s), '+cols.length+' column(s); click cells, type a value, Set':'select an enveloped object or one with a weight map'))}
live66(()=>b,render);
return{open,get shown(){return mshown66(b)},get cols(){return cols.slice()},get rows(){return rows.length},get obj(){const o=target();return o?o.name:null},reset(){H.clear();if(mode){mode.value='Abs';nz.checked=true}}}})();
unv66('weight paint panel','shown in the main toolbar\'s place; the current deformer\'s weight is set numerically on the selected points, or on all (AfterImage\'s Paint tool does not paint envelopes); the list shows each deformer\'s mean weight over the points');
const WP66=(()=>{let p=null,cur=null,which='toolbar';const env=()=>sels.find(o=>o.env)||null;
function render(){if(which!=='weight'||p.contains(document.activeElement))return;const o=env(),btn=(t,f)=>{const q=el('button','mb',t);q.onclick=()=>{q.blur();f()};return q};p.innerHTML='';p.append(el('div','sec','Weight Paint'));if(!o){p.append(el('div','','Select an enveloped object'));return}
 const J=E66.joints(o);if(!J.some(q=>q.n===cur))cur=J.length?J[0].n:null;p.append(el('div','',o.name));J.forEach(q=>{const d=btn((q.n===cur?'\u25b6 ':'')+q.n+'  '+f466(o.v.reduce((a,_,i)=>a+E66.envW(o,i,q),0)/o.v.length),()=>{cur=q.n;render()});d.dataset.wp66=q.n;p.append(d)});
 const v=el('input');v.type='number';v.value='100';v.title='Weight';v.style.width='100%';p.append(v,btn('Set',()=>set(parseFloat(v.value))),btn('Smooth',()=>act('Deform > Envelope','Smooth Envelope Weights')),btn('Weight Editor',()=>WE66.open()))}
function set(W){const o=env();if(!o||!cur||!isFinite(W))return;const c=o.env.refs.indexOf(cur),ids=comp==='point'&&cs.size&&o===sel?[...cs]:o.v.map((_,i)=>i);snap();ids.forEach(i=>E66.setEnvW(o,i,c,W,true));changed();say('Weight paint panel: '+ids.length+' point(s) of '+o.name+' at '+W+' on '+cur)}
function show(w){if(!p){p=el('div');p.id='wpp66';p.style.cssText='flex-direction:column;gap:3px;padding:4px;font-size:11px;overflow:auto';$('#tools').after(p)}which=w;$('#tools').style.display=w==='weight'?'none':'';p.style.display=w==='weight'?'flex':'none';render();say(w==='weight'?'Weight paint panel (Ctrl+1 brings the toolbar back)':'Toolbar')}
{const _d=draw;draw=function(){const r=_d.apply(this,arguments);if(p)render();return r}}
return{show,get which(){return which},get cur(){return cur},reset(){cur=null;if(which!=='toolbar')show('toolbar')}}})();

// ================================================================ Object View: a 3D view of the selection only (objectview1); F1 Help, F6 Update
// Lock keeps the objects it shows when the selection changes; Update shows the current selection while it stays locked; All shows every visible object.
unv66('Object View','draws in wireframe, framed, in the Camera view\'s direction; it has no key of its own in the key map (opened here from Netview > Views)');
const OV66=(()=>{let b=null,cv=null,lc=null,ac=null,locked=null,list=[];
function build(){if(b)return;b=win66('ov66','Object View','left:62%;top:46%;width:320px;height:300px;');const bar=el('div','bar54'),chk=(t,f)=>{const l=el('label'),k=el('input');k.type='checkbox';k.onchange=f;l.append(k,' '+t);bar.append(l);return k};lc=chk('Lock',()=>{locked=lc.checked?sels.map(o=>o.name):null;render()});
 const up=el('button','','Update');up.title='Update (F6): show the current selection';up.onclick=update;bar.append(up);ac=chk('All',()=>render());cv=el('canvas');cv.style.cssText='flex:1;min-height:0;width:100%;background:#2b2b2b';b.append(bar,cv)}
function update(){if(locked)locked=sels.map(o=>o.name);render();say('Object View updated: '+(list.join(', ')||'nothing selected'))}
function render(){if(!mshown66(b))return;const L=ac.checked?objs.filter(o=>!o.hidden):locked?locked.map(byName).filter(Boolean):sels;list=L.map(o=>o.name);const w=cv.width=cv.clientWidth,h=cv.height=cv.clientHeight,g=cv.getContext('2d'),q=proj(V.find(v=>v.n==='Camera')||V[1],w||1,h||1),R=p=>[0,1].map(i=>(i?q.up:q.right).reduce((s,x,k)=>s+x*p[k],0));
 b.querySelector('h4 span').textContent='Object View'+(locked?' [locked]':'')+': '+(list.join(', ')||'(nothing selected)');const S=L.flatMap(o=>{const W=world(o),P=(o.v||[]).length?ev(o).map(p=>R(W(p))):[];return P.length&&o.f?edges(o).map(([a,c])=>[P[a],P[c]]).filter(s=>s[0]&&s[1]):[]});if(!S.length)return;
 const lim=k=>{let a=Infinity,z=-Infinity;S.forEach(s=>s.forEach(p=>{a=Math.min(a,p[k]);z=Math.max(z,p[k])}));return[a,z]},[x0,x1]=lim(0),[y0,y1]=lim(1),k=.85*Math.min(w/(x1-x0||1),h/(y1-y0||1)),X=p=>[w/2+(p[0]-(x0+x1)/2)*k,h/2-(p[1]-(y0+y1)/2)*k];g.strokeStyle='#cfd6dc';g.beginPath();S.forEach(([a,c])=>{g.moveTo(...X(a));g.lineTo(...X(c))});g.stroke()}
function open(){build();open66(b);render();say('Object View: '+(list.join(', ')||'nothing selected'))}
live66(()=>b,render);
return{open,update,get shown(){return mshown66(b)},get list(){return list.slice()},get locked(){return locked},lock(on){lc.checked=on;lc.onchange()},reset(){locked=null;if(b)lc.checked=ac.checked=false}}})();
ctx66('Object View',()=>E66.over==='ov'&&OV66.shown);

// ================================================================ Scene Search: the search box's result list (views_The_Scene_Search)
// Typing in the search box lists the matching objects (name or type; * and ? as wildcards) under it. Clicking a result selects it. With the
// pointer over the list: F1 help, F2 renames the highlighted result, Ctrl+A selects every result, F5 searches the scene again.
// engine40's rename (children, groups, constraints, operators) plus envelopes and expressions that name the object
E66.rename=function(o,v){const old=o.name;rename40(o,v);if(o.name===old)return;const re=new RegExp('\\b'+old+'(?=\\.(kine|pos|rot|scl))','g');objs.forEach(q=>{if(q.env)q.env.refs=q.env.refs.map(n=>n===old?o.name:n);for(const c in q.expr||{})q.expr[c]=q.expr[c].replace(re,o.name)});changed()};
unv66('Scene Search','the results are a list under the search box (the original also has a floating window with scope and type filters); it takes the keyboard when the pointer enters it');
const SS66=(()=>{let b=null,q='',res=[],hi=null,ren=null;const box=()=>$('#search');
function build(){if(b)return;b=el('div');b.id='ssr66';document.body.append(b);b.addEventListener('mouseenter',()=>{if(document.activeElement===box())box().blur()})}
const find=t=>{t=t.trim().toLowerCase();return !t?[]:/[*?]/.test(t)?byPattern(t):objs.filter(o=>o.name.toLowerCase().includes(t)||o.kind.includes(t))};
function query(t){build();q=String(t||'');res=find(q).map(o=>o.name);if(!res.includes(hi))hi=res[0]||null;ren=null;const r=box().getBoundingClientRect();b.style.left=Math.min(r.left,innerWidth-230)+'px';if(r.bottom>innerHeight-270){b.style.top='auto';b.style.bottom=innerHeight-r.top+'px'}else{b.style.top=r.bottom+2+'px';b.style.bottom='auto'}b.style.display=q.trim()?'block':'none';render()}
function render(){b.innerHTML='';if(!res.length)b.append(el('div','','No result for "'+q+'"'));res.forEach(n=>{const o=byName(n),d=el('div',n===hi?'s66':'');d.dataset.ss66=n;b.append(d);
  if(ren===n){const i=el('input');i.value=n;i.style.cssText='font:inherit;width:140px';let done=0;const fin=ok=>{if(done)return;done=1;ren=null;const v=i.value.trim();if(ok&&o&&v&&v!==n){E66.rename(o,v);res=res.map(x=>x===n?o.name:x);hi=o.name;changed();say('Renamed '+n+' to '+o.name)}render()};i.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')fin(1);else if(e.key==='Escape')fin(0)});i.onblur=()=>fin(1);d.append(i);i.focus();i.select();return}
  d.append(el('span','',n),el('small','',o?o.kind:'(gone)'));d.onclick=()=>{hi=n;if(o){setSel([o]);changed()}render()}})}
document.addEventListener('mousedown',e=>{if(b&&!e.target.closest('#ssr66')&&e.target!==box())b.style.display='none'},true);box().addEventListener('input',()=>query(box().value));
return{query,selectAll(){const L=res.map(byName).filter(Boolean);if(!L.length)return say('Scene Search: no results to select');setSel(L);changed();say('Scene Search: selected '+L.map(o=>o.name).join(', '))},update(){query(q);say('Scene Search: '+res.length+' result(s) for "'+q+'"')},rename(){if(!hi)return say('Scene Search: no result to rename');ren=hi;render()},
 get results(){return res.slice()},get hi(){return hi},get ren(){return ren},get shown(){return !!b&&b.style.display==='block'},reset(){if(b)b.style.display='none';q='';res=[];hi=ren=null}}})();
ctx66('Scene Search',()=>E66.over==='ss'&&SS66.shown);

// ================================================================ the explorer: Application scope (A), Refresh All (F5), Update (F6), Reset Layout (R), Lock
// A locked Selection explorer keeps showing the objects it had; Update takes the current selection while staying locked. Refresh All reads the scene again.
unv66('explorer keys','Refresh All re-reads the whole scene into the explorer (locked or not); Update also moves a locked Selection explorer to the current selection; Reset Layout puts the window back to its own place and size, scrolled to the top, every branch expanded; Application lists the preference pages AfterImage keeps, the views open now and the key map');
const EXL66=(()=>{let lock=null;const box=()=>$('#exp'),again=()=>explorer(box().dataset.mode||'Scene'),_e=explorer;
explorer=function(mode){const b=box(),want=mode||b.dataset.mode||'Scene';if(want==='Application'){b.dataset.mode=want;b.style.display='block';b.innerHTML='';const h=el('h4');h.append(el('span','','Explorer: Application'));const x=el('button','','×');x.onclick=()=>b.style.display='none';h.append(x);b.append(h);
  const row=(t,d,k)=>{const r=el('div','o',' '.repeat(d*3)+t+'  ');r.append(el('small','',k));b.append(r)};row('Application',0,'application');row('Preferences',1,'preferences');Object.keys(S15.v).filter(k=>/^preferences\./i.test(k)).forEach(k=>row(k.replace(/^preferences\./i,''),2,'preference set'));
  row('Views',1,'open views');FLOATS.filter(q=>$(q)&&getComputedStyle($(q)).display!=='none').forEach(q=>{const t=$(q).querySelector('h4 span');row(t?t.textContent:q.slice(1),2,'view')});row('Key Map',1,KM28.B.filter(x=>x.run).length+' of '+KM28.B.length+' keys');return}
 const keep=sels;if(lock&&want==='Selection')sels=lock.map(byName).filter(Boolean);try{return _e.apply(this,arguments)}finally{sels=keep;const h=b.querySelector('h4');if(h&&!h.querySelector('.lk66')){const k=el('button','lk66'+(lock?' on66':''));k.title='Lock the explorer onto the selected objects (Selection scope)';k.onclick=()=>setLock(!lock);h.insertBefore(k,h.lastChild)}}};
function setLock(on){lock=on?sels.map(o=>o.name):null;again();say('Explorer '+(on?'locked on '+(lock.join(', ')||'nothing'):'unlocked'))}
return{setLock,refreshAll(){again();say('Explorer: refreshed')},update(){if(lock)lock=sels.map(o=>o.name);again();say('Explorer: updated'+(lock?' (locked on '+lock.join(', ')+')':''))},
 resetLayout(){const b=box();['left','top','width','height','right','bottom'].forEach(k=>b.style[k]='');EX40.closed.clear();again();b.scrollTop=0;say('Explorer: layout reset')},get lock(){return lock},reset(){lock=null}}})();

// ================================================================ reference planes: - (Set Transient Reference Plane), Ctrl+- (Create Reference Plane)
// A reference plane is a frame taken from the selection (an object's global pose, or the average frame of selected components). Creating one makes it
// the active reference: the transform tools in Ref and Plane modes then work in its axes (Plane moves in its XZ plane, its Y is the normal).
// The transient plane is replaced by each new one; permanent planes are named ReferencePlane, ReferencePlane1, ... (refplanes_CreatingReferencePlanes).
unv66('reference planes','the frame of several components is engine20\'s component frame (measured there for transforms, not for planes); planes are not drawn, and the menu entries that pick or edit them are not connected');
const RP66=(()=>{const S=()=>SC.rp66||(SC.rp66={planes:[],transient:null,active:null});
function frame_(){const o=sel;if(!o)return null;if(comp==='object'||!cs.size){const G=gx20(o);return{M:G.M,pos:G.pos,from:o.name}}const P=ev(o).map(world(o)),ids=[...cs],pts=[...cverts()];return{M:cframe20(o,P,{point:'pnt',edge:'edge',polygon:'poly'}[comp],ids),pos:[0,1,2].map(k=>pts.reduce((s,i)=>s+P[i][k],0)/pts.length),from:o.name+' '+comp+'s'}}
function make(perm){const F=frame_();if(!F)return say((perm?'Create':'Set Transient')+' Reference Plane: select an object or components');const s=S();if(perm){F.name=E66.free('ReferencePlane',n=>s.planes.some(p=>p.name===n));s.planes.push(F)}else{F.name='Transient';s.transient=F}s.active=F.name;say('Reference plane '+F.name+' from '+F.from+' (active for the Ref and Plane modes)')}
const cur=()=>{const s=S();return s.active==='Transient'?s.transient:s.planes.find(p=>p.name===s.active)||null};
{const _ax=axes20;axes20=function(ref){const p=ref==='Plane'||ref==='Ref'?cur():null;return p?p.M.map(r=>r.slice()):_ax.apply(this,arguments)}}
return{make,cur,state:()=>({planes:S().planes.map(p=>p.name),active:S().active}),reset(){SC.rp66=null}}})();

// ================================================================ Inspect All Node Properties (Alt+Enter); Next / Previous Inspected Node (PageDown / PageUp)
// One property editor with every property of the selected object: local transform, visibility, its properties, material, operators and expressions,
// edited in place. PageUp goes back to the previously inspected node, PageDown forward; with no property editor open they open the most recent one.
unv66('inspected nodes','Inspect Object (Enter), Inspect Local Transform, settings pages and Alt+Enter go into one history of up to 30 nodes; going back reopens the same kind of editor on that node');
const IA66=(()=>{let b=null,body=null,who=null,only=null;
function build(){if(b)return;b=win66('ia66','Property Editor','right:14px;top:70px;width:380px;max-height:80vh;');body=el('div');body.style.cssText='flex:1;overflow:auto;padding:2px 6px 8px;font-size:11px';b.append(body)}
function render(){if(!mshown66(b))return;const o=byName(who);body.innerHTML='';b.querySelector('h4 span').textContent=who+' : '+(only||'all properties');if(!o){body.append(el('div','','(the inspected object is gone)'));return}
 const sec=t=>{const h=el('div','',t);h.style.cssText='background:var(--header);color:var(--onh);padding:2px 6px;margin-top:4px';body.append(h)};
 const field=(key,lab,v,set,rec)=>{const r=el('div'),l=el('label','',lab),n=typeof v==='number',i=el('input');r.style.cssText='display:flex;gap:6px;align-items:center;padding:1px 0';l.style.width='140px';if(rec){l.style.fontStyle='italic';l.title='recorded only (kept and read back, changes nothing here)'}if(typeof v==='boolean'){i.type='checkbox';i.checked=v}else{i.type=n?'number':'text';if(n)i.step='any';i.value=n?f466(v):v==null?'':v;i.style.width='150px'}
  i.dataset.ia66=key;if(!set)i.disabled=true;else i.onchange=()=>{const x=i.type==='checkbox'?i.checked:n?parseFloat(i.value):i.value;if(n&&!isFinite(x))return render();snap();set(x);i.blur();changed();render()};r.append(l,i);body.append(r)};
 if(!only){sec('Kinematics : Local Transform');CH.forEach(c=>field('kine.local.'+c,c,chGet(o,c),x=>chSet(o,c,x)));sec('Visibility');field('visibility.viewvis','View Visibility',!o.hidden,x=>{o.hidden=!x})}
 (o.pp51||[]).forEach(p=>{if(only&&p.name!==only)return;sec(p.name+' ('+p.type+')');Object.entries(p.params).forEach(([k,v])=>{if(k!=='Name')field(p.name+'.'+k,k,v,x=>{p.params[k]=x},k!=='gapproxmosl')})});
 if(only)return;const m=E41.matOf(o);sec('Material : '+m.name);field('material.shader','Shader',m.shader);const L=el('span','lnk66','Render Tree...');L.onclick=()=>RT66.open();body.append(L);
 (o.stack||[]).forEach((op,i)=>{sec('Operator : '+op.k);Object.entries(op.p||{}).forEach(([k,v])=>{if(typeof v==='number'||typeof v==='boolean')field('op'+i+'.'+k,k,v,x=>{op.p[k]=x;dirty(o)})})});
 if(o.expr){sec('Expressions');Object.entries(o.expr).forEach(([c,x])=>field('expr.'+c,c,x,y=>{if(y.trim())o.expr[c]=y;else delete o.expr[c];applyAnim()}))}}
function open(o,part){if(!o)return say('Inspect: select an object first');build();who=o.name;only=part||null;open66(b);b.querySelector('div').scrollTop=0;render();H66.push(who,only?'part:'+only:'all');say('Property editor: '+who+' : '+(only||'all properties'))}
live66(()=>b,render);
return{open,get shown(){return mshown66(b)},get obj(){return who},get only(){return only},close(){if(b)b.style.display='none'}}})();
const H66=(()=>{let L=[],i=-1,nav=0;const vis=q=>$(q)&&getComputedStyle($(q)).display!=='none',ppgTab=()=>vis('#alt')&&$('#alt').dataset.t==='PPG';
function push(o,key){if(nav)return;const e=L[i];if(e&&e.o===o&&e.key===key)return;L=L.slice(Math.max(0,i-28),i+1);L.push({o,key});i=L.length-1}
function go(){const e=L[i],o=byName(e.o);if(!o)return say('Inspected node '+e.o+' is gone');nav=1;try{IA66.close();if($('#ppg29'))$('#ppg29').style.display='none';if(e.key==='all')IA66.open(o);else if(e.key.startsWith('part:'))IA66.open(o,e.key.slice(5));else if(e.key==='ppg'){setSel([o]);changed();KM28.X['XSI|Inspect Object']()}else if(e.key==='kine.local')O31.inspectLocal(o);else open29(e.key,o)}finally{nav=0}say('Inspected node '+(i+1)+' of '+L.length+': '+e.o)}
function step(d){if(!L.length)return say('No node has been inspected yet');if(vis('#ppg29')||IA66.shown||ppgTab()){if(i+d<0||i+d>=L.length)return say('No '+(d<0?'earlier':'later')+' inspected node');i+=d}go()}
return{push,step,get list(){return L.map(e=>e.o+':'+e.key)},get i(){return i},reset(){L=[];i=-1}}})();
{const _o=open29;open29=function(key,o){const r=_o.apply(this,arguments);if(o)H66.push(o.name,key);return r}}
{const x=KM28.X['XSI|Inspect Object'];K66('XSI','Inspect Object',e=>{const r=x(e);if(r!==false&&sel)H66.push(sel.name,'ppg');return r})}

// ================================================================ Manipulate Tool (B) and Show Next / Previous Manipulator (Tab / Shift+Tab)
// The bounding-box manipulator: a box round the selection with two kinds of handles that Tab switches between. With a transform tool active, Tab /
// Shift+Tab cycle Translate, Rotate, Scale (transforms_TransformationBasics). B is hold-to-use like the other tools.
unv66('Manipulate Tool','mode 1 moves the selection in the view plane wherever the drag starts in the view; mode 2 scales it uniformly about its bounding-box centre by 1% per pixel of horizontal drag (the guide\'s separate sides, edges and corners, and its rotation, are not built)');
const MP66=(()=>{let on=false,mode='t',code=null,H=null,POLL=null;
function start(e){if(tool==='tool2'&&T2)endT2();setTool('select');on=true;mode='t';code=e&&e.code||null;H=null;if(!POLL)POLL=setInterval(()=>{const h=KM28.held;if(on&&code&&h&&h.code===code)H=h;else if(on&&H){const u=H.used;H=null;if(u)end()}if(!on){clearInterval(POLL);POLL=null}},8);draw();say('Manipulate Tool: drag in a view to move the selection (Tab: scale handles); Esc ends')}
function end(){if(on){on=false;draw();say('Manipulate Tool ended')}}
function toggle(){mode=mode==='t'?'s':'t';draw();say('Manipulate Tool: '+(mode==='t'?'translate':'scale')+' handles')}
const bbox=()=>{const P=sels.flatMap(o=>{const W=world(o);return(o.v||[]).length?ev(o).map(W):[W([0,0,0])]});return[0,1,2].map(k=>P.reduce((m,p)=>[Math.min(m[0],p[k]),Math.max(m[1],p[k])],[Infinity,-Infinity]))};
window.addEventListener('mousedown',e=>{const v=on&&!navKey&&!e.altKey&&e.button===0&&V.find(q=>q.c===e.target);if(!v||!sels.length)return;e.preventDefault();e.stopImmediatePropagation();V.forEach(q=>q.d.classList.toggle('act',q===v));
 // a selected child of a selected parent follows its parent
 const top=sels.filter(o=>{for(let p=o.parent&&byName(o.parent),n=0;p&&n<20;p=p.parent&&byName(p.parent),n++)if(sels.includes(p))return false;return true}),B=bbox(),c=B.map(([a,z])=>(a+z)/2),S=top.map(o=>({o,G:gx20(o),scl:o.scl.slice()})),x0=e.clientX,y0=e.clientY,pr=proj(v,v.c.clientWidth,v.c.clientHeight);let moved=0;
 drag66(ev_=>{const dx=ev_.clientX-x0,dy=ev_.clientY-y0;if(!moved){if(!dx&&!dy)return;snap();moved=1}const f=Math.max(.05,1+dx*.01);S.forEach(({o,G,scl})=>{if(mode==='t')setG20(o,{pos:G.pos.map((x,k)=>x+(pr.right[k]*dx-pr.up[k]*dy)*pr.k)});else{o.scl=scl.map(x=>x*f);setG20(o,{pos:G.pos.map((x,k)=>c[k]+(x-c[k])*f)})}});changed()},
  ()=>{if(moved)say('Manipulate Tool: '+(mode==='t'?'moved ':'scaled ')+top.map(o=>o.name).join(', '))})},true);
{const _st=setTool;setTool=function(){on=false;return _st.apply(this,arguments)}}
{const _d=draw;draw=function(){const r=_d.apply(this,arguments);if(on&&sels.length){const B=bbox();V.forEach(v=>{const w=v.c.clientWidth,h=v.c.clientHeight;if(!w||!h)return;const g=v.c.getContext('2d'),{P}=proj(v,w,h),C=[...Array(8).keys()].map(i=>P([B[0][i&1],B[1][i>>1&1],B[2][i>>2&1]]));g.save();g.strokeStyle=g.fillStyle=mode==='t'?'#e8a23a':'#6ad1e8';g.lineWidth=1.5;g.beginPath();
  for(let i=0;i<8;i++)for(let k=0;k<3;k++){const j=i|1<<k;if(j!==i&&C[i]&&C[j]){g.moveTo(C[i][0],C[i][1]);g.lineTo(C[j][0],C[j][1])}}g.stroke();C.forEach(q=>{if(q)g.fillRect(q[0]-3,q[1]-3,6,6)});g.restore()})}return r}}
return{start,end,toggle,get on(){return on},get mode(){return mode}}})();
function cycleManip66(d){if(MP66.on)return MP66.toggle();const L=['t','r','s'],i=L.indexOf(tool);if(i<0)return say('Show '+(d>0?'Next':'Previous')+' Manipulator: activate Translate, Rotate or Scale (or the Manipulate tool) first');setTool(L[(i+d+3)%3]);say({t:'Translate',r:'Rotate',s:'Scale'}[tool]+' manipulator')}

// ================================================================ Open Attachments (F3)
// The first selected object's synoptic view, else its Annotation property, else a transient explorer of the selection; F3 again closes the attachment.
unv66('Open Attachments','a Synoptic property opens on its settings (display name and file path); the synoptic HTML page itself is not shown');
function openAttachments66(){const o=sels[0],P=o&&o.pp51||[],a=P.find(q=>q.key==='synoptic')||P.find(q=>q.key==='annotation');if(a){if(IA66.shown&&IA66.obj===o.name&&IA66.only===a.name){IA66.close();return say('Closed '+o.name+' : '+a.name)}return IA66.open(o,a.name)}explorer('Selection');say('Open Attachments: '+(o?o.name+' has no synoptic or annotation property':'nothing is selected')+' (explorer of the selection)')}

// ================================================================ Show 3D Context Menu (the Menu key): the views' context menu for the selection
unv66('3D context menu','the selection\'s name heads the menu (click: inspect); the entries are a best guess of the view\'s context menu for objects; it opens at the pointer when that is over a view, else in the middle of the active view');
const CM66={any:{'Select All':()=>KM28.X['XSI|Select All Objects'](),'Frame All':()=>KM28.X['XSI|Frame All'](),Paste:()=>act('Edit','Paste')},
 sel:{'Inspect All Properties':()=>IA66.open(sel),'Rename...':()=>ask('Rename',[['Name',sel.name]],([n])=>{if(n.trim())E66.rename(sel,n)}),Duplicate:()=>dup(),Delete:()=>del(),'Hide/Unhide':()=>KM28.X['XSI|Hide/Unhide Selection'](),'Frame Selection':()=>KM28.X['XSI|Frame Selection'](),'Render Tree...':()=>RT66.open(),'Open Attachments':openAttachments66}};
{const _c=cmd;cmd=function(P,label){if(P!=='3D Context Menu')return _c.apply(this,arguments);const f=sels.length?CM66.sel[label]||CM66.sel['Inspect All Properties']:CM66.any[label];return f&&(()=>{closeAll();f()})}}
function ctxMenu66(){let v=V.find(q=>document.elementFromPoint(E66.mx,E66.my)===q.c),x=E66.mx,y=E66.my;if(!v){v=V.find(q=>q.d.classList.contains('act'))||V[1];const r=v.c.getBoundingClientRect();x=r.left+r.width/2;y=r.top+r.height/2}closeAll();popup((sels.length?[sels.map(o=>o.name).join(', '),0,...Object.keys(CM66.sel)]:Object.keys(CM66.any)).map(t=>t&&[t,1]),x,y,0,'3D Context Menu')}

// ================================================================ Toggle PropVolume (Shift+V): disconnects / reconnects a volume deform (TogglePropVolume)
unv66('Toggle PropVolume','switches the Proportional Volume operators of the selected objects (or of objects driven by a selected volume) off or on; on reconnecting, the volume\'s present place becomes its rest place. The measured operator moves no points (engine46), so only the operator\'s recorded state changes, nothing in the views');
function togglePropVolume66(){const O=objs.flatMap(o=>(o.stack||[]).filter(op=>op.k==='byvol'&&(sels.includes(o)||sels.some(s=>s.name===op.p.ref))).map(op=>[o,op]));if(!O.length)return say('Toggle PropVolume: the selection has no volume deform');snap();
 O.forEach(([o,op])=>{const r=byName(op.p.ref);if((op.p.off66=!op.p.off66)===false&&r)op.p.rest44=world(r)([0,0,0]);dirty(o)});changed();say('Proportional volume '+O.map(([o,op])=>o.name+(op.p.off66?' disconnected':' reconnected')).join(', '))}

// ================================================================ Curve Direct Manip Tool (the Tweak tool on a curve): Alt+Right / Alt+Left next / previous knot, B Toggle Knot Bezier
// A Bezier knot is a knot of full multiplicity (the curve's degree) (curves_DrawingandManipulatingCurves). B raises the current knot to full
// multiplicity by knot insertion (the shape does not change), or takes a Bezier knot back to multiplicity 1 by knot removal (exact when the curve was
// not changed in between). The current knot is drawn as a marker on the curve.
unv66('Toggle Knot Bezier','open cubic curves with one subcurve only (others say so); the Bezier handles of the original\'s Tweak Curve tool are not built, only the knots; when a removal is not exact the drawn points are taken again from the new curve');
const KN66=(()=>{const cur=new Map(),near=(a,b)=>Math.abs(a-b)<1e-9;
const full=cp=>{const K=cp.knots||NC11.knotsOpen(cp.p.length,cp.deg);return[K[0],...K,K[K.length-1]]},vals=cp=>full(cp).filter((x,i,a)=>!i||!near(x,a[i-1])),mult=(cp,u)=>full(cp).filter(x=>near(x,u)).length-(near(u,full(cp)[0])||near(u,full(cp).slice(-1)[0])?1:0);
const curve=()=>{const o=sel;if(!o||o.kind!=='crvlist'||!o.f||o.f.length!==1)return null;const cp=cpOf11(o);return cp.closed||cp.deg<3||cp.loose?null:cp},idx=o=>Math.min(cur.get(o.name)||0,vals(curve()).length-1);
const no=()=>say('Curve Direct Manip: '+(sel&&sel.kind==='crvlist'?sel.name+' is closed, linear or has several subcurves':'select a curve')+'; the knot keys work on open cubic curves');
const tell=()=>{const cp=curve(),i=idx(sel),u=vals(cp)[i],m=mult(cp,u);say(sel.name+': knot '+i+' of '+(vals(cp).length-1)+' (u '+f466(u)+', multiplicity '+m+(m>=cp.deg?', Bezier':'')+'), '+cp.p.length+' control points')};
function step(d){const cp=curve();if(!cp)return no();cur.set(sel.name,Math.max(0,Math.min(vals(cp).length-1,idx(sel)+d)));draw();tell()}
// Boehm's knot insertion
function insert(cp,u){const p=cp.deg,P=cp.p,U=full(cp);let k=p;while(k<P.length-1&&U[k+1]<=u+1e-9)k++;const Q=[];for(let i=0;i<=P.length;i++){if(i<=k-p)Q.push(P[i]);else if(i>k)Q.push(P[i-1]);else{const a=(u-U[i])/(U[i+p]-U[i]);Q.push(P[i].map((x,t)=>(1-a)*P[i-1][t]+a*x))}}U.splice(k+1,0,u);return{...cp,p:Q,knots:U.slice(1,-1)}}
// take one occurrence of u out: the control points are worked back from both ends and meet in the middle (the inverse of insertion)
function remove(cp,u){const p=cp.deg,P=cp.p,U=full(cp);let r=U.length-1;while(!near(U[r],u))r--;const N=U.slice();N.splice(r,1);const k=r-1,s=mult({...cp,knots:N.slice(1,-1)},u),lo=k-p+1,hi=k-s,A=[],B=[];
 // in the curve without u: Q[i] = (1-a) A[i-1] + a A[i] for lo <= i <= hi; Q[i] = A[i] below, A[i-1] above
 const al=i=>(u-N[i])/(N[i+p]-N[i]);A[lo-1]=P[lo-1];for(let i=lo;i<=hi;i++)A[i]=P[i].map((x,t)=>(x-(1-al(i))*A[i-1][t])/al(i));B[hi]=P[hi+1];for(let i=hi;i>=lo;i--)B[i-1]=P[i].map((x,t)=>(x-al(i)*B[i][t])/(1-al(i)));
 const Q=[];for(let i=0;i<P.length-1;i++)Q.push(i<lo?P[i]:i>=hi?P[i+1]:i-lo<(hi-lo-1)/2?A[i]:hi-1-i<(hi-lo-1)/2?B[i]:A[i].map((x,t)=>(x+B[i][t])/2));return{...cp,p:Q,knots:N.slice(1,-1)}}
function toggle(){const o=sel,c0=curve();if(!c0)return no();const i=idx(o),u=vals(c0)[i];if(!i||i===vals(c0).length-1)return say(o.name+': the end knots already have full multiplicity');snap();let cp=c0;const m=mult(cp,u);
 if(m<cp.deg)for(let k=m;k<cp.deg;k++)cp=insert(cp,u);else{for(let k=1;k<m;k++)cp=remove(cp,u);const T=[...Array(41).keys()].map(q=>vals(cp).slice(-1)[0]*q/40);if(T.some(t=>Math.hypot(...sub(NC11.at(cp,t),NC11.at(c0,t)))>1e-6)){const n=o.v.length,E=vals(cp).slice(-1)[0];o.v=o.v.map((_,q)=>NC11.at(cp,E*q/(n-1)))}}
 o.cp=cp;o.cpSig=sig11(o.v);dirty(o);changed();tell()}
{const _d=draw;draw=function(){const r=_d.apply(this,arguments),cp=tool==='tweak'?curve():null;if(cp){const q=world(sel)(NC11.at(cp,vals(cp)[idx(sel)]));V.forEach(v=>{const w=v.c.clientWidth,h=v.c.clientHeight,s=w&&h&&proj(v,w,h).P(q);if(!s)return;const g=v.c.getContext('2d');g.save();g.strokeStyle='#ff5a5a';g.lineWidth=2;g.strokeRect(s[0]-5,s[1]-5,10,10);g.restore()})}return r}}
return{step,toggle,set:(o,i)=>cur.set(o.name,i),info:()=>{const cp=curve();return cp?{i:idx(sel),mult:mult(cp,vals(cp)[idx(sel)]),ncp:cp.p.length}:null},reset:()=>cur.clear()}})();
ctx66('Curve Direct Manip Tool',()=>tool==='tweak'&&!!sel&&sel.kind==='crvlist');

// ================================================================ state for the comparison script, reset, and the key bindings
E66.state=function(){const T=RT66.shown?RT66.tree():null,nm=id=>T.nodes.find(n=>n.id===id).name,M=SC.mixer66,fx=E66.fx();
 return{rt:{shown:RT66.shown,mat:T?RT66.cur().name:null,nodes:T?T.nodes.map(n=>n.name):[],links:T?T.links.map(l=>nm(l.from)+'>'+nm(l.to)+'.'+l.port):[]},mx:{shown:MX66.shown,tracks:M?M.tracks.length:0,clips:M?M.tracks.flatMap((t,i)=>t.clips.map(c=>[i,c.name,c.src,c.start])):[]},
  xe:{shown:XE66.shown,target:XE66.target},tl:{shown:TL66.shown,shader:TL66.shown&&TL66.shader()?TL66.shader().name:null,layers:TL66.shown&&TL66.shader()?(TL66.shader().layers||[]).length:0},ic:{shown:IC66.shown,clip:IC66.cur,paint:IC66.paint},br:{shown:BR66.shown,folder:BR66.folder,items:BR66.items()},
  nv:{shown:NV66.shown,page:NV66.page},sdk:{shown:SDK66.shown,target:SDK66.target,rows:SDK66.rows},fx:{shown:FX66.shown,nodes:fx.nodes.map(n=>n.name)},fxv:{shown:FXV66.shown,size:FXV66.canvas()?[FXV66.canvas().width,FXV66.canvas().height]:null},we:{shown:WE66.shown,obj:WE66.obj,cols:WE66.cols,rows:WE66.rows},
  ov:{shown:OV66.shown,list:OV66.list,locked:OV66.locked},ss:{shown:SS66.shown,results:SS66.results,hi:SS66.hi,ren:SS66.ren},exl:EXL66.lock,seq:{t:SQ66.t,playing:SQ66.playing},mp:{on:MP66.on,mode:MP66.mode},rp:RP66.state(),subd:Object.fromEntries(objs.map(o=>[o.name,E66.subLevel(o)])),
  hulls:V.map(v=>v.hull66!==false),simp:E66.simp,knot:KN66.info(),hist:{list:H66.list,i:H66.i},ia:{shown:IA66.shown,obj:IA66.obj,only:IA66.only},panel:WP66.which,wcur:WP66.cur,tools:getComputedStyle($('#tools')).display!=='none',pv:(objs[0]&&objs[0].stack||[]).filter(q=>q.k==='byvol').map(q=>!!q.p.off66)}};
E66.reset=function(){E66.mixReset();SC.mixer66=SC.fx66=null;SC.clips66=[];MP66.end();E66.simp=false;V.forEach(v=>{delete v.hull66});delete E41.SCENEMAT.rt66;[E41.SCENEMAT.shader,E41.SCENEMAT.progid]=E41.SHADERS.phong;
 [SQ66,RP66,H66,KN66,EXL66,SS66,RT66,IC66,FX66,BR66,NV66,SDK66,MX66,WE66,OV66,WP66].forEach(m=>m.reset());FLOATS.filter(q=>/66$/.test(q)).forEach(q=>{$(q).style.display='none'})};
// a new or opened scene starts with an empty mixer, no clips, Fx operators, shots or reference planes, and Scene_Material's default tree
{const _c=cmd;cmd=function(P,label){const f=_c.apply(this,arguments);return f&&P==='File'&&label==='New Scene'?()=>{f();E66.reset();draw()}:f}}
{const _o=openScene;openScene=function(){const old=objs,r=_o.apply(this,arguments);if(objs!==old){E66.reset();draw()}return r}}
unv66('scene files','the mixer, image clips, Fx tree, shots and reference planes are kept only in the open session: a saved scene file does not hold them (render trees, texture layers, expressions and weights are saved: they live on the objects)');

const act66=v=>V.find(q=>q.d.classList.contains('act'))||V[1];
Object.entries({
 'View Shortcuts':{'Render Tree':RT66.open,'Animation Mixer':MX66.open,'Expression Editor':XE66.open,'Texture Layer Editor':TL66.open,'Image Clip Viewer':()=>IC66.open(),Browser:BR66.open,Netview:NV66.open,'SDK Explorer':SDK66.open,'Fx Tree':FX66.open,'Fx Viewer':FXV66.open,'Weight Editor':WE66.open},
 'Object View':{Help:()=>act('Help','Softimage Help'),Update:OV66.update},
 'Scene Search':{Help:()=>act('Help','Softimage Help'),Rename:SS66.rename,'Select All':SS66.selectAll,Update:SS66.update},
 'Scene Explorer':{Application:()=>{explorer('Application');say('Explorer scope: Application')},'Refresh All':EXL66.refreshAll,Update:EXL66.update,'Reset Layout':EXL66.resetLayout},
 'Curve Direct Manip Tool':{'Goto Next Knot':()=>KN66.step(1),'Goto Previous Knot':()=>KN66.step(-1),'Toggle Knot Bezier':KN66.toggle},
 XSI:{'Switch to Panel Toolbar':()=>WP66.show('toolbar'),'Switch to Panel Weight':()=>WP66.show('weight'),'Change Subdivision Up':()=>subStep66(1),'Change Subdivision Down':()=>subStep66(-1),
  'PolyMesh Hulls':()=>{const v=act66();v.hull66=v.hull66===false;draw();say('PolyMesh hulls '+(v.hull66?'shown':'hidden')+' in '+v.n)},'Simplified Wireframe Display':()=>{E66.simp=!E66.simp;draw();say('Simplified wireframe '+(E66.simp?'on':'off')+' for subdivided meshes')},
  'Set Transient Reference Plane':()=>RP66.make(0),'Create Reference Plane':()=>RP66.make(1),'Inspect All Node Properties':()=>IA66.open(sel),'Next Inspected Node':()=>H66.step(1),'Previous Inspected Node':()=>H66.step(-1),
  'Manipulate Tool':MP66.start,'Show Next Manipulator':()=>cycleManip66(1),'Show Previous Manipulator':()=>cycleManip66(-1),'Open Attachments':openAttachments66,'Paint Texture Tool':IC66.paintTool,'Show 3D Context Menu':ctxMenu66,'Toggle PropVolume':togglePropVolume66,
  'Sequence First Frame':()=>SQ66.setT(1),'Sequence Last Frame':()=>SQ66.setT(SQ66.total()),'Sequence Next Frame':()=>SQ66.setT(SQ66.t+1),'Sequence Previous Frame':()=>SQ66.setT(SQ66.t-1),'Sequence Play Forwards':()=>SQ66.play(0),'Sequence Play in Real Time':()=>SQ66.play(1),'Sequence Stop':()=>SQ66.stop()}
}).forEach(([kl,L])=>Object.entries(L).forEach(([n,f])=>K66(kl,n,e=>{f(e)})));
{const x=KM28.X['XSI|Escape Pick Session'];K66('XSI','Escape Pick Session',e=>MP66.on?MP66.end():x(e))}
