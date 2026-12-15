// ---------------------------------------------------------------- round 3: the rest of the modelling menus
Object.assign(DEFS,{wave:{file:'waveop',params:[{id:'ampl',name:'Amplitude',lo:0,hi:2,v:.5},{id:'wavelength',name:'Wavelength (AfterImage)',lo:.5,hi:12,v:4},{id:'phase',name:'Phase (AfterImage)',lo:0,hi:6.28,v:0},{id:'axis',name:'Axis',v:0}]},
 fold:{file:'foldop',params:[{id:'angle',name:'Angle',lo:-360,hi:360,v:90},{id:'axis',name:'Axis',v:0}]}});
const _ap=applyOp;applyOp=function(op,V0,o){const P=op.p;if(op.k==='wave'){const ax=P.axis|0;return V0.map(q=>{const r=q.slice();r[1]+=P.ampl*S(q[ax===1?0:ax]*TAU/P.wavelength+P.phase);return r})}
 if(op.k==='fold'){const ax=P.axis|0,a=P.angle*Math.PI/180,u=ax===1?0:1,m=V0.reduce((s,q)=>s+q[ax],0)/(V0.length||1);return V0.map(q=>{if(q[ax]<=m)return q;const r=q.slice(),x=q[ax]-m,y=q[u];r[ax]=m+x*C(a)-y*S(a)*0;r[u]=y+x*S(a);r[ax]=m+x*C(a);return r})}return _ap(op,V0,o)};
const crvs=()=>sels.filter(o=>!isMesh(o)&&o.f.length===1&&o.v.length>1),wc=o=>{const W=world(o),e=ev(o);return o.f[0].map(i=>W(e[i]))};
function resample(c,n,closed){const p=closed?c.concat([c[0]]):c,L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(...p[i].map((x,k)=>x-p[i-1][k])));const T=L[L.length-1]||1,out=[];
 for(let i=0;i<n;i++){const d=T*i/(closed?n:n-1);let j=1;while(j<p.length-1&&L[j]<d)j++;const t=(d-L[j-1])/((L[j]-L[j-1])||1);out.push(p[j-1].map((x,k)=>x+(p[j][k]-x)*t))}return out}
const chaikin=(c,closed)=>{const o=[];const n=c.length;for(let i=0;i<(closed?n:n-1);i++){const a=c[i],b=c[(i+1)%n];if(!closed&&i===0)o.push(a);o.push(a.map((x,k)=>x*.75+b[k]*.25),a.map((x,k)=>x*.25+b[k]*.75));if(!closed&&i===n-2)o.push(b)}return o};
const mkCurve=(name,v,open)=>add({kind:'crvlist',name,v,f:[v.map((_,i)=>i)],open});
const setCurve=(o,v)=>{o.v=v;o.f=[v.map((_,i)=>i)];dirty(o)};
function needCurve(n){const c=crvs();if(c.length<n){say('Select '+(n>1?n+' curves (Shift-click)':'a curve')+' first');return null}return c}
function loft(kind,two){const c=needCurve(2);if(!c)return;const closed=c.every(o=>!o.open),rows=c.map(o=>resample(wc(o),16,closed)),nu=closed?16:15,nv=rows.length-1,r=uv(nu,nv,(u,w)=>rows[Math.round(w*nv)][Math.round(u*nu)%16],closed,false);add({kind,name:'loft',v:r[0],f:r[1]});say('Lofted '+c.length+' curves into '+sel.name)}
function sweep(kind){const c=needCurve(2);if(!c)return;const p=wc(c[0]),q=wc(c[1]),closed=!c[0].open,nu=closed?p.length:p.length-1,nv=q.length-1,r=uv(nu,nv,(u,w)=>{const a=p[Math.round(u*nu)%p.length],b=q[Math.round(w*nv)];return a.map((x,k)=>x+b[k]-q[0][k])},closed,false);
 add({kind,name:'extrusion',v:r[0],f:r[1]});say('Extruded '+c[0].name+' along '+c[1].name)}
function curveCmd(k){const c=needCurve(k==='merge'||k==='blend'?2:1);if(!c)return;const o=c[0],pts=o.f[0].map(i=>o.v[i]);
 if(k==='merge'){mkCurve('crvlist',wc(c[0]).concat(wc(c[1])),true);return say('Merged two curves into '+sel.name)}
 if(k==='blend'){const a=wc(c[0]),b=wc(c[1]),p=a[a.length-1],q=b[0];mkCurve('blend',[0,1,2,3,4].map(i=>p.map((x,j)=>x+(q[j]-x)*i/4)),true);return say('Blend curve '+sel.name+' joins the two curves')}
 if(k==='fit'){mkCurve('fit',chaikin(chaikin(wc(o),!o.open),!o.open),o.open);return say('Fitted a smoother curve on '+o.name)}
 snap();if(k==='insert')setCurve(o,pts.flatMap((p,i)=>i<pts.length-1||!o.open?[p,p.map((x,j)=>(x+pts[(i+1)%pts.length][j])/2)]:[p]));
 else if(k==='remove'){if(comp!=='point'||!cs.size){undoS.pop();return say('Select the points to remove first (Point, then click them)')}setCurve(o,pts.filter((_,i)=>!cs.has(o.f[0][i])));cs.clear()}
 else if(k==='clean')setCurve(o,pts.filter((p,i)=>!i||Math.hypot(...p.map((x,j)=>x-pts[i-1][j]))>1e-4));
 else if(k==='shift')setCurve(o,pts.slice(1).concat([pts[0]]));else if(k==='raise')setCurve(o,chaikin(pts,!o.open));else if(k==='reparam')setCurve(o,resample(pts,pts.length,!o.open));
 changed();say({insert:'Inserted a knot in every segment of ',remove:'Removed the selected knots of ',clean:'Cleaned ',shift:'Shifted the start of ',raise:'Raised the degree of (smoothed) ',reparam:'Reparameterized '}[k]+o.name+': '+o.v.length+' points')}
// drawing tools
let tmp=null;
function unproject(v,x,y){const w=v.c.clientWidth,h=v.c.clientHeight,pr=proj(v,w,h);if(v.n!=='Camera')return[0,1,2].map(k=>(pr.right[k]*(x-w/2)-pr.up[k]*(y-h/2))*pr.k);
 const f=h*1.1,fw=[-S(yaw)*C(pitch),S(-pitch),C(yaw)*C(pitch)],d=[0,1,2].map(k=>pr.right[k]*(x-w/2)/f-pr.up[k]*(y-h/2)/f+fw[k]),eye=fw.map(q=>-q*dist),t=Math.abs(d[1])<1e-6?dist:-eye[1]/d[1];return eye.map((q,k)=>q+d[k]*(t>0?t:dist))}
function startDraw(mode,label){setTool('select');tool='draw';tmp={mode,pts:[],label};document.querySelectorAll('[data-grp=tool]').forEach(b=>b.classList.remove('on'));
 say(label+(mode==='sketch'?': drag in a view to sketch':mode==='delpt'?': click points of the selected curve to delete them':': click in a view to place points')+'; Enter, Esc or right-click ends')}
function endDraw(){if(!tmp)return;const t=tmp;tmp=null;tool='select';setTool('select');let p=t.pts;if(t.mode==='delpt'||p.length<2){draw();return}
 if(t.mode==='cubic'||t.mode==='sketch')p=chaikin(chaikin(t.mode==='sketch'?resample(p,Math.max(4,Math.min(24,p.length>>1)),false):p,false),false);
 if(t.mode==='addpt'&&t.target){snap();const W=t.target,l=p.map(q=>toLocal(W,q.map((x,k)=>x-W.pos[k])));setCurve(W,W.f[0].map(i=>W.v[i]).concat(l));setSel([W]);changed();return say('Added '+p.length+' points to '+W.name)}
 if(t.mode==='chain'){const o=mkCurve('chain',p,true);o.kind='chain';changed();return say('Drew chain '+o.name+' with '+(p.length-1)+' bones (bones only; no IK in the preview)')}
 mkCurve(t.mode==='linear'?'crvlist':'crvlist',p,true);say('Drew '+sel.name+' with '+p.length+' points')}
V.forEach(v=>{v.c.addEventListener('mousedown',e=>{if(tool!=='draw'||!tmp)return;e.stopImmediatePropagation();if(e.button===2)return endDraw();
  if(tmp.mode==='delpt'){const i=pickVert(v,e.offsetX,e.offsetY),o=sel;if(i>=0&&o&&o.f.length===1&&o.v.length>2){snap();setCurve(o,o.f[0].filter(j=>j!==i).map(j=>o.v[j]));draw();say('Deleted a point of '+o.name)}return}
  tmp.pts.push(unproject(v,e.offsetX,e.offsetY));tmp.drag=tmp.mode==='sketch'?v:null;draw()},true);
 v.c.addEventListener('mousemove',e=>{if(tmp&&tmp.drag===v){tmp.pts.push(unproject(v,e.offsetX,e.offsetY));draw()}});v.c.addEventListener('dblclick',()=>{if(tmp&&tmp.mode!=='delpt')endDraw()})});
window.addEventListener('mouseup',()=>{if(tmp&&tmp.drag){tmp.drag=null;endDraw()}});
document.addEventListener('keydown',e=>{if(tmp&&(e.key==='Enter'||e.key==='Escape')){e.stopImmediatePropagation();endDraw()}},true);
const _draw=draw;draw=function(){_draw();V.forEach(v=>{const w=v.c.clientWidth,h=v.c.clientHeight;if(!w||!h)return;const g=v.c.getContext('2d'),{P}=proj(v,w,h);
 objs.forEach(o=>{if(o.hidden||(o.kind!=='pointcloud'&&o.kind!=='chain'))return;const W=world(o);g.fillStyle=sels.includes(o)?'#fff':o.kind==='chain'?'#103a10':'#202020';ev(o).forEach(p=>{const q=P(W(p));if(q)g.fillRect(q[0]-1.5,q[1]-1.5,3,3)})});
 if(tmp&&tmp.pts.length){g.strokeStyle='#e8a23a';g.fillStyle='#e8a23a';g.beginPath();tmp.pts.forEach((p,i)=>{const q=P(p);if(!q)return;i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);g.fillRect(q[0]-2,q[1]-2,4,4)});g.stroke()}})};
// polygon tools
const dedges=f=>{const m=new Map();f.forEach((l,fi)=>l.forEach((a,i)=>m.set(a+'_'+l[(i+1)%l.length],fi)));return m};
function rotTo(l,first){const i=l.indexOf(first);return l.slice(i).concat(l.slice(0,i))}
function joinFaces(f,a,b){const m=dedges(f),A=m.get(a+'_'+b),B=m.get(b+'_'+a);if(A==null||B==null||A===B)return null;const la=rotTo(f[A],b),lb=rotTo(f[B],a);return{A,B,loop:la.concat(lb.slice(1,-1))}}
function selEdges(){if(!need(1))return null;if(comp!=='edge'||!cs.size){say('Select edges first: press Edge (or E), then click edges of '+sel.name);return null}return[...cs].map(i=>edges(sel)[i]).filter(Boolean)}
function meshOp(name,fn){if(!need(1))return;snap();const r=fn(sel);if(r===false){undoS.pop();return}cs.clear();dirty(sel);changed();say(name+' on '+sel.name+': '+sel.v.length+' points, '+sel.f.length+' polygons')}
function slicePlane(o,ax,pos){const v=o.v.slice(),cut=new Map(),f=[],X=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(!cut.has(k)){const t=(pos-v[a][ax])/(v[b][ax]-v[a][ax]);cut.set(k,v.push(v[a].map((x,i)=>x+(v[b][i]-x)*t))-1)}return cut.get(k)};
 o.f.forEach(l=>{const s=l.map(i=>v[i][ax]-pos);if(s.every(x=>x>=-1e-9)||s.every(x=>x<=1e-9)){f.push(l);return}const A=[],B=[];l.forEach((a,i)=>{const b=l[(i+1)%l.length],sa=s[i],sb=s[(i+1)%l.length];if(sa>=0)A.push(a);if(sa<=0)B.push(a);if(sa*sb<0){const c=X(a,b);A.push(c);B.push(c)}});if(A.length>2)f.push(A);if(B.length>2)f.push(B)});o.v=v;o.f=f}
const bbox=o=>{const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];o.v.forEach(q=>{for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],q[k]);hi[k]=Math.max(hi[k],q[k])}});return[lo,hi]};
const POLY={
 'dice polygons':()=>meshOp('Diced',o=>{const[lo,hi]=bbox(o);for(let ax=0;ax<3;ax++)for(const t of[1/3,2/3])if(hi[ax]-lo[ax]>1e-6)slicePlane(o,ax,lo[ax]+(hi[ax]-lo[ax])*t)}),
 'slice polygons':()=>meshOp('Sliced through the middle (X)',o=>{const[lo,hi]=bbox(o);slicePlane(o,0,(lo[0]+hi[0])/2)}),
 'cap hole':()=>meshOp('Capped holes',o=>{const m=dedges(o.f),nx=new Map();m.forEach((_,k)=>{const[a,b]=k.split('_');if(!m.has(b+'_'+a))nx.set(+a,+b)});if(!nx.size){say(o.name+' has no open border to cap');return false}
   while(nx.size){const s=nx.keys().next().value,l=[];let c=s;do{l.push(c);const n=nx.get(c);nx.delete(c);c=n}while(c!=null&&c!==s&&l.length<999);if(l.length>2)o.f.push(l.reverse())}}),
 'apply thickness':()=>meshOp('Applied thickness 0.4',o=>{const n=o.v.length,N=normals(o.v,o.f),m=dedges(o.f),side=[];m.forEach((_,k)=>{const[a,b]=k.split('_').map(Number);if(!m.has(b+'_'+a))side.push([b,a,a+n,b+n])});
   o.v=o.v.concat(o.v.map((p,i)=>p.map((x,k)=>x-N[i][k]*.4)));o.f=o.f.concat(o.f.map(l=>l.map(i=>i+n).reverse()),side)}),
 'bridge polygons':()=>{const ids=polys();if(!ids)return;if(ids.length!==2||sel.f[ids[0]].length!==sel.f[ids[1]].length)return say('Bridge needs exactly two selected polygons with the same number of sides');meshOp('Bridged two polygons',o=>{const A=o.f[ids[0]],B=o.f[ids[1]].slice().reverse(),n=A.length;let bk=0,bd=1e9;
   for(let k=0;k<n;k++){const d=A.reduce((s,a,i)=>s+Math.hypot(...o.v[a].map((x,j)=>x-o.v[B[(i+k)%n]][j])),0);if(d<bd){bd=d;bk=k}}const q=A.map((a,i)=>[A[(i+1)%n],a,B[(i+bk)%n],B[(i+1+bk)%n]]);o.f=o.f.filter((_,i)=>!ids.includes(i)).concat(q)})},
 'dissolve components':()=>{const es=selEdges();if(!es)return;meshOp('Dissolved '+es.length+' edge(s)',o=>{es.forEach(([a,b])=>{const j=joinFaces(o.f,a,b);if(j){o.f=o.f.filter((_,i)=>i!==j.A&&i!==j.B).concat([j.loop])}})})},
 'spin edges':()=>{const es=selEdges();if(!es)return;meshOp('Spun '+es.length+' edge(s)',o=>{es.forEach(([a,b])=>{const j=joinFaces(o.f,a,b);if(j&&j.loop.length>3){const L=j.loop,i=L.indexOf(a),r=rotTo(L,L[1]),k=r.indexOf(L[(i+1)%L.length]);o.f=o.f.filter((_,q)=>q!==j.A&&q!==j.B).concat([r.slice(0,k+1),r.slice(k).concat([r[0]])])}})})},
 'split edges (with split control)':()=>splitEdges(),'split edge tool':()=>splitEdges(),'add vertex tool':()=>splitEdges(),
 'apply slice between two vertices':()=>{if(!need(1))return;if(comp!=='point'||cs.size!==2)return say('Select exactly two points of one polygon first (Point, then Shift-click)');const[a,b]=[...cs];meshOp('Sliced between two points',o=>{const fi=o.f.findIndex(l=>l.includes(a)&&l.includes(b));if(fi<0){say('Those two points do not share a polygon');return false}
   const r=rotTo(o.f[fi],a),k=r.indexOf(b);if(k<2||k>r.length-2){say('The two points are already joined by an edge');return false}o.f.splice(fi,1,r.slice(0,k+1),r.slice(k).concat([a]))})},
 'quadrangulate':()=>meshOp('Quadrangulated',o=>{let again=true;while(again){again=false;for(const l of o.f){if(l.length!==3)continue;for(let i=0;i<3&&!again;i++){const j=joinFaces(o.f,l[i],l[(i+1)%3]);if(j&&o.f[j.B].length===3){o.f=o.f.filter((_,q)=>q!==j.A&&q!==j.B).concat([j.loop]);again=true}}if(again)break}}}),
 'disconnect components':()=>{const ids=polys();if(!ids)return;meshOp('Disconnected '+ids.length+' polygon(s)',o=>{ids.forEach(fi=>{o.f[fi]=o.f[fi].map(i=>o.v.push(o.v[i].slice())-1)})})},
 'bevel components':()=>{if(comp==='polygon'&&cs.size)return extrude(.3,.15);say('In the preview, Bevel works on selected polygons: press Polygon, click faces, then Bevel')},
 'offset polygons contour':()=>extrude(0,.25),'weld point tool':()=>collapse(),'weld points to target':()=>collapse(),'dissolve and clean adjacent vertices':()=>POLY['dissolve components'](),
 'polygon reduction':()=>meshOp('Reduced',o=>{const[lo,hi]=bbox(o),c=Math.max(...hi.map((x,k)=>x-lo[k]))/6||1,r=weld(o.v.map(p=>p.map(x=>Math.round(x/c)*c)),o.f);o.v=r[0];o.f=r[1]}),
 'filter points':()=>meshOp('Welded points closer than 0.5',o=>{const r=weld(o.v.map(p=>p.map(x=>Math.round(x*2)/2)),o.f);o.v=r[0];o.f=r[1]}),
 'filter polygons':()=>meshOp('Removed polygons smaller than 0.05',o=>{o.f=o.f.filter(l=>{const c=l.map(i=>o.v[i]);let a=0;for(let i=1;i<c.length-1;i++){const u=c[i].map((x,k)=>x-c[0][k]),w=c[i+1].map((x,k)=>x-c[0][k]);a+=Math.hypot(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0])/2}return a>.05})}),
 'filter edges':()=>POLY['filter points']()};
function splitEdges(){if(!need(1))return;const es=comp==='edge'&&cs.size?[...cs].map(i=>edges(sel)[i]):edges(sel).slice();meshOp('Split '+es.length+' edge(s)',o=>{es.forEach(([a,b])=>{const m=o.v.push(o.v[a].map((x,k)=>(x+o.v[b][k])/2))-1;o.f=o.f.map(l=>{const g=[];l.forEach((p,i)=>{const q=l[(i+1)%l.length];g.push(p);if((p===a&&q===b)||(p===b&&q===a))g.push(m)});return g})})})}
function extract(keep){const ids=polys();if(!ids)return;const src=sel,W=world(src),e=ev(src),r=weld(e.map(W),ids.map(i=>src.f[i]));const used=[...new Set(r[1].flat())],map=new Map(used.map((i,k)=>[i,k]));
 if(!keep){src.f=src.f.filter((_,i)=>!ids.includes(i));dirty(src)}add({kind:'polymsh',name:'polymsh',v:used.map(i=>r[0][i]),f:r[1].map(l=>l.map(i=>map.get(i)))});say('Extracted '+ids.length+' polygon(s) into '+sel.name+(keep?' (kept on '+src.name+')':''))}
// small things
const hue=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))%360;const f=n=>{const k=(n+h/30)%12;return Math.round(255*(.55-.3*Math.max(-1,Math.min(k-3,9-k,1))))};return[f(0),f(8),f(4)]};
function addProp(label,P){if(!need(0))return;snap();sels.forEach(o=>{(o.props=o.props||[]).push(label)});changed();say('Added property "'+label+'" to '+sels.map(o=>o.name).join(', ')+' (listed in the explorer; its effect is not drawn in the preview)')}
let clip=null,lastCmd=null;
function ctl(name){const s=[];for(let i=0;i<16;i++){const a=i/16*TAU,b=(i+1)/16*TAU;s.push([[C(a)*1.5,0,S(a)*1.5],[C(b)*1.5,0,S(b)*1.5]])}s.push([[0,0,0],[0,2,0]],[[-.3,1.5,0],[0,2,0],[.3,1.5,0]]);icon(name.toLowerCase().replace(/\s/g,'_'),s,[0,0,0],'force')}
const _cmd=cmd;cmd=function(P,label){const f=_cmd(P,label)||cmd2(P,label);return f&&(()=>{if(!/^Edit/.test(P))lastCmd=[P,label];f()})};
function cmd2(P,label){const n=label.toLowerCase().replace(/[. ]+$/,'');
 if(/Primitive > Point Cloud$/.test(P)&&MESH[label])return()=>{const[v]=MESH[label](1);add({kind:'pointcloud',name:'pointcloud',v,f:[]})};
 if(/Primitive > Implicit$/.test(P)&&n==='bone')return()=>icon('bone',[[[0,0,0],[.4,.3,0],[3,0,0],[.4,-.3,0],[0,0,0]]],[0,0,0],'implicit');
 if(/Primitive > Control Object$/.test(P))return()=>ctl(label);
 if(/Primitive$/.test(P)&&['stand-in','geometry shader primitive','annotation'].includes(n))return()=>icon(n.split(' ')[0].replace('-','_'),[[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,-1]],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1],[-1,-1,1]],[[-1,-1,-1],[-1,-1,1]],[[1,-1,-1],[1,-1,1]],[[1,1,-1],[1,1,1]],[[-1,1,-1],[-1,1,1]]],[0,0,0],'null');
 if(/Get > Material$/.test(P)){if(n==='unassign material')return()=>{if(!need(0))return;snap();sels.forEach(o=>delete o.color);changed();say('Material removed from '+sels.map(o=>o.name).join(', '))};
  if(n==='assign material')return()=>material('Scene material',[154,163,173]);if(n==='make material local')return()=>{if(need(0))say('Material of '+sel.name+' is its own copy now (materials are per object in the preview)')};if(n!=='more')return()=>material(label,hue(n))}
 if(/Get > Property/.test(P))return()=>addProp(label,P);
 if(/Create > Curve$/.test(P)){const m={'draw cubic by cvs':['cubic'],'draw cubic by bezier-knot points':['cubic'],'draw cubic by knot points':['cubic'],'draw linear':['linear'],'sketch':['sketch']}[n];if(m)return()=>startDraw(m[0],label);
  if(n==='merge')return()=>curveCmd('merge');if(n==='blend')return()=>curveCmd('blend');if(n==='fit on curve')return()=>curveCmd('fit');
  if(n==='extract from edges')return()=>{const es=selEdges();if(!es)return;const W=world(sel),e=ev(sel),p=[];es.forEach(([a,b])=>{p.push(W(e[a]),W(e[b]))});mkCurve('crvlist',p.filter((q,i)=>!i||Math.hypot(...q.map((x,k)=>x-p[i-1][k]))>1e-6),true);say('Extracted '+es.length+' edge(s) as '+sel.name)}}
 if(/Create > (Poly|Surf)\. Mesh$/.test(P)){const k=/Poly/.test(P)?'polymsh':'surfmsh';if(n==='loft'||n==='extrusion - 2 profiles')return()=>loft(k);if(n==='extrusion along curve')return()=>sweep(k);
  if(n==='extract polygons (keep)')return()=>extract(1);if(n==='extract polygons (delete)')return()=>extract(0);
  if(n==='curves to mesh')return()=>{const c=needCurve(1);if(!c)return;const p=wc(c[0]);add({kind:'polymsh',name:'polymsh',v:p,f:[p.map((_,i)=>i)]});say('Made a polygon from '+c[0].name)};
  if(n==='nurbs to mesh')return()=>{if(!sel||sel.kind!=='surfmsh')return say('Select a surface first');const W=world(sel);add({kind:'polymsh',name:'polymsh',v:ev(sel).map(W),f:sel.f.map(l=>l.slice())});say('Converted to polygon mesh '+sel.name)};
  if(n==='subdivision')return()=>{if(!need(1))return;const s=sel,W=world(s);add({kind:'polymsh',name:'subdivision',v:ev(s).map(W),f:s.f.map(l=>l.slice())});const o=sel;cs.clear();comp='object';setComp();subdivide();o.stack.push({k:'smooth',p:{strength:.5,repeat:2}});dirty(o);changed();say('Subdivision surface '+o.name+' made from '+s.name)}}
 if(/Create > Skeleton$/.test(P)&&(n==='2d chain'||n==='3d chain'))return()=>startDraw('chain',label);
 if(/Modify > Component$/.test(P)){if(n==='proportional')return()=>{const b=[...document.querySelectorAll('#right button')].find(q=>q.textContent==='Prop');b.click()};
  if(n==='view plane proportional transform tool')return()=>{const b=[...document.querySelectorAll('#right button')].find(q=>q.textContent==='Prop');if(!b.classList.contains('on'))b.click();setTool('tweak')};
  if(n==='mark hard edge/vertex')return()=>{if(!need(1)||comp==='object'||!cs.size)return say('Select edges or points first');snap();sel.hard=[...(sel.hard||[]),...cs];say('Marked '+cs.size+' '+comp+'(s) hard on '+sel.name+' (stored; shading is not affected in the preview)')}}
 if(/Modify > Curve$/.test(P)){const m={'insert knot':'insert','insert bezier-knot':'insert','remove knots':'remove','clean':'clean','shift u':'shift','raise degree':'raise','reparameterize':'reparam','stitch':'merge'}[n];if(m)return()=>curveCmd(m);
  if(n==='tweak curve')return()=>setTool('tweak');if(n==='delete point tool')return()=>{if(!needCurve(1))return;startDraw('delpt',label)};
  if(/^add-point tool/.test(n))return()=>{const c=needCurve(1);if(!c)return;startDraw('addpt',label);tmp.target=c[0]}}
 if(/Modify > Surf\. Mesh$/.test(P)){if(n==='invert normals')return invert;if(n==='clean')return()=>meshOp('Cleaned',o=>{const r=weld(o.v,o.f);o.v=r[0];o.f=r[1]})}
 if(/Modify > Poly\. Mesh$/.test(P)&&POLY[n])return POLY[n];
 if(/^Edit/.test(P)){if(n==='copy')return()=>{if(!need(0))return;clip=JSON.stringify(sels);say('Copied '+sels.map(o=>o.name).join(', '))};if(n==='cut')return()=>{if(!need(0))return;clip=JSON.stringify(sels);del()};
  if(n==='paste')return()=>{if(!clip)return say('Nothing copied yet');JSON.parse(clip).forEach(o=>add(o))};if(n==='repeat')return()=>{if(!lastCmd)return say('Nothing to repeat');act(...lastCmd)}}
 return null}
