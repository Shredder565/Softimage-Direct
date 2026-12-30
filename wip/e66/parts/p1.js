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
