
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
