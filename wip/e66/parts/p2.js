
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
