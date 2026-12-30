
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
