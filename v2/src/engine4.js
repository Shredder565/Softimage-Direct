// ---------------------------------------------------------------- round 4: booleans, click tools, driven deformers, skeleton entries
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],unit=a=>{const n=Math.hypot(...a)||1;return a.map(x=>x/n)};
const EPS=1e-5,mkP=p=>{const n=faceN(p,p.map((_,i)=>i));return{p,n,w:dot(n,p[0])}};
function splitP(pl,q,cf,cb,f,b){let ty=0;const ts=q.p.map(v=>{const t=dot(pl.n,v)-pl.w,k=t<-EPS?2:t>EPS?1:0;ty|=k;return k});
 if(ty===0)(dot(pl.n,q.n)>0?cf:cb).push(q);else if(ty===1)f.push(q);else if(ty===2)b.push(q);
 else{const F=[],B=[];q.p.forEach((vi,i)=>{const j=(i+1)%q.p.length,ti=ts[i],tj=ts[j],vj=q.p[j];if(ti!==2)F.push(vi);if(ti!==1)B.push(vi);if((ti|tj)===3){const d=sub(vj,vi),t=(pl.w-dot(pl.n,vi))/dot(pl.n,d),m=vi.map((x,k)=>x+d[k]*t);F.push(m);B.push(m)}});
  if(F.length>2)f.push({p:F,n:q.n,w:q.w});if(B.length>2)b.push({p:B,n:q.n,w:q.w})}}
class BSP{constructor(ps){this.pl=null;this.f=null;this.b=null;this.ps=[];if(ps)this.build(ps)}
 invert(){this.ps.forEach(q=>{q.p=q.p.slice().reverse();q.n=q.n.map(x=>-x);q.w=-q.w});if(this.pl)this.pl={n:this.pl.n.map(x=>-x),w:-this.pl.w};this.f&&this.f.invert();this.b&&this.b.invert();[this.f,this.b]=[this.b,this.f]}
 clipPolys(ps){if(!this.pl)return ps.slice();let f=[],b=[];ps.forEach(q=>splitP(this.pl,q,f,b,f,b));if(this.f)f=this.f.clipPolys(f);b=this.b?this.b.clipPolys(b):[];return f.concat(b)}
 clipTo(n){this.ps=n.clipPolys(this.ps);this.f&&this.f.clipTo(n);this.b&&this.b.clipTo(n)}
 all(){let r=this.ps.slice();if(this.f)r=r.concat(this.f.all());if(this.b)r=r.concat(this.b.all());return r}
 build(ps){if(!ps.length)return;if(!this.pl)this.pl={n:ps[0].n,w:ps[0].w};const f=[],b=[];ps.forEach(q=>splitP(this.pl,q,this.ps,this.ps,f,b));if(f.length){this.f=this.f||new BSP();this.f.build(f)}if(b.length){this.b=this.b||new BSP();this.b.build(b)}}}
function boolean(kind,inPlace){const ms=sels.filter(isMesh);if(ms.length!==2)return say('Boolean needs exactly two meshes selected (Shift-click the second)');
 const tree=o=>{const W=world(o),e=ev(o).map(W);return new BSP(o.f.flatMap(l=>l.slice(1,-1).map((_,i)=>mkP([e[l[0]],e[l[i+1]],e[l[i+2]]]))).filter(q=>Math.hypot(...q.n)>.5))},a=tree(ms[0]),b=tree(ms[1]);
 if(kind==='union'){a.clipTo(b);b.clipTo(a);b.invert();b.clipTo(a);b.invert();a.build(b.all())}
 else if(kind==='difference'){a.invert();a.clipTo(b);b.clipTo(a);b.invert();b.clipTo(a);b.invert();a.build(b.all());a.invert()}
 else{a.invert();b.clipTo(a);b.invert();a.clipTo(b);b.clipTo(a);a.build(b.all());a.invert()}
 const v=[],f=[];a.all().forEach(q=>f.push(q.p.map(p=>v.push(p)-1)));const r=weld(v,f);if(!r[1].length)return say('The '+kind+' of '+ms[0].name+' and '+ms[1].name+' is empty');
 if(inPlace){snap();const o=ms[0];o.v=r[0];o.f=r[1];o.pos=[0,0,0];o.rot=[0,0,0];o.scl=[1,1,1];o.stack=[];o.parent=null;ms[1].hidden=true;dirty(o);setSel([o]);changed();say('Boolean '+kind+' applied to '+o.name+' ('+ms[1].name+' is hidden): '+o.f.length+' polygons')}
 else{add({kind:'polymsh',name:'boolean',v:r[0],f:r[1]});say('Boolean '+kind+' of '+ms[0].name+' and '+ms[1].name+' made '+sel.name+' ('+sel.f.length+' polygons; the originals are kept)')}}
// click tools
let T2=null;
function ray(v,x,y){const w=v.c.clientWidth,h=v.c.clientHeight,pr=proj(v,w,h);if(v.n!=='Camera'){const o=[0,1,2].map(k=>(pr.right[k]*(x-w/2)-pr.up[k]*(y-h/2))*pr.k);return{o,d:cross(pr.right,pr.up)}}
 const f=h*1.1,fw=[-S(yaw)*C(pitch),S(-pitch),C(yaw)*C(pitch)];return{o:fw.map(q=>-q*dist),d:[0,1,2].map(k=>pr.right[k]*(x-w/2)/f-pr.up[k]*(y-h/2)/f+fw[k])}}
function slicePl(o,n,w){const v=o.v.slice(),cut=new Map(),f=[],sd=p=>dot(n,p)-w,X=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(!cut.has(k)){const t=sd(v[a])/(sd(v[a])-sd(v[b]));cut.set(k,v.push(v[a].map((x,i)=>x+(v[b][i]-x)*t))-1)}return cut.get(k)};
 o.f.forEach(l=>{const s=l.map(i=>sd(v[i]));if(s.every(x=>x>=-1e-9)||s.every(x=>x<=1e-9)){f.push(l);return}const A=[],B=[];l.forEach((a,i)=>{const b=l[(i+1)%l.length],sa=s[i],sb=s[(i+1)%l.length];if(sa>=0)A.push(a);if(sa<=0)B.push(a);if(sa*sb<0){const c=X(a,b);A.push(c);B.push(c)}});if(A.length>2)f.push(A);if(B.length>2)f.push(B)});o.v=v;o.f=f}
function edgeLoop(o,a,b){const key=(x,y)=>x<y?x+'_'+y:y+'_'+x,ring=new Set([key(a,b)]),todo=[[a,b]];while(todo.length){const[x,y]=todo.pop();o.f.forEach(l=>{if(l.length!==4)return;const i=l.findIndex((p,k)=>key(p,l[(k+1)%4])===key(x,y));if(i<0)return;const c=l[(i+2)%4],d=l[(i+3)%4];if(!ring.has(key(c,d))){ring.add(key(c,d));todo.push([c,d])}})}
 const mid=new Map(),m=(x,y)=>{const k=key(x,y);if(!mid.has(k))mid.set(k,o.v.push(o.v[x].map((q,j)=>(q+o.v[y][j])/2))-1);return mid.get(k)};
 o.f=o.f.flatMap(l=>{if(l.length===4)for(let i=0;i<2;i++)if(ring.has(key(l[i],l[i+1]))&&ring.has(key(l[i+2],l[(i+3)%4]))){const p=m(l[i],l[i+1]),q=m(l[i+2],l[(i+3)%4]);return[[l[i],p,q,l[(i+3)%4]],[p,l[i+1],l[i+2],q]]}
  const g=[];l.forEach((p,i)=>{const q=l[(i+1)%l.length];g.push(p);if(ring.has(key(p,q)))g.push(m(p,q))});return[g]});return ring.size}
function startT2(mode,label,msg){if(mode!=='poly'&&!need(1))return;setTool('select');tool='tool2';T2={mode,pts:[],scr:[],label};document.querySelectorAll('[data-grp=tool]').forEach(b=>b.classList.remove('on'));say(label+': '+msg+'; Esc or right-click ends')}
function endT2(){if(!T2)return;const t=T2;T2=null;tool='select';setTool('select');if(t.mode==='poly'&&t.pts.length>2){if(isMesh(sel)){snap();const n=sel.v.length;t.pts.forEach(p=>sel.v.push(toLocal(sel,sub(p,sel.pos))));sel.f.push(t.pts.map((_,i)=>n+i));dirty(sel);changed();say('Added a polygon to '+sel.name)}
  else{add({kind:'polymsh',name:'polymsh',v:t.pts,f:[t.pts.map((_,i)=>i)]});say('Made '+sel.name+' from '+t.pts.length+' points')}}draw()}
V.forEach(v=>v.c.addEventListener('mousedown',e=>{if(tool!=='tool2'||!T2)return;e.stopImmediatePropagation();if(e.button===2)return endT2();const x=e.offsetX,y=e.offsetY,o=sel,t=T2;
 if(t.mode==='poly'){t.pts.push(unproject(v,x,y));t.v=v;return draw()}
 if(t.mode==='knife'){t.scr.push([x,y]);t.v=v;if(t.scr.length<2)return say('Knife: now click where the cut ends');const A=ray(v,...t.scr[0]),B=ray(v,x,y);let n,p0=A.o;if(v.n==='Camera')n=unit(cross(A.d,B.d));else n=unit(cross(sub(B.o,A.o),A.d));
  const nl=toLocal({rot:o.rot,scl:[1,1,1]},n).map((q,k)=>q*o.scl[k]),w=dot(n,p0)-dot(n,o.pos);t.scr=[];meshOp('Knife cut',q=>slicePl(q,nl,w));tool='tool2';T2=t;return}
 if(t.mode==='splitpoly'){const fi=pickFace(v,x,y);if(fi<0)return say('Split Polygon: click a polygon of '+o.name);meshOp('Split a polygon to its centre',q=>{const l=q.f[fi],c=q.v.push([0,1,2].map(k=>l.reduce((s,i)=>s+q.v[i][k],0)/l.length))-1;q.f.splice(fi,1,...l.map((a,i)=>[a,l[(i+1)%l.length],c]))});tool='tool2';T2=t;return}
 if(t.mode==='loop'){const ei=pickEdge(v,x,y);if(ei<0)return say('Edge Loop: click an edge of '+o.name);const[a,b]=edges(o)[ei];let n=0;meshOp('Added an edge loop',q=>{n=edgeLoop(q,a,b)});tool='tool2';T2=t;return}
 if(t.mode==='addedge'){const vi=pickVert(v,x,y);if(vi<0)return say('Add Edge: click a point of '+o.name);t.scr.push(vi);hot=vi;if(t.scr.length<2){draw();return say('Add Edge: now click the second point on the same polygon')}const[a,b]=t.scr;t.scr=[];comp='point';cs.clear();cs.add(a);cs.add(b);POLY['apply slice between two vertices']();comp='object';setComp();tool='tool2';T2=t}},true));
document.addEventListener('keydown',e=>{if(T2&&(e.key==='Enter'||e.key==='Escape')){e.stopImmediatePropagation();endT2()}},true);
const _draw4=draw;draw=function(){_draw4();if(T2&&T2.v&&T2.pts.length){const v=T2.v,g=v.c.getContext('2d'),{P}=proj(v,v.c.clientWidth,v.c.clientHeight);g.strokeStyle=g.fillStyle='#e8a23a';g.beginPath();T2.pts.forEach((p,i)=>{const q=P(p);if(!q)return;i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]);g.fillRect(q[0]-2,q[1]-2,4,4)});g.closePath();g.stroke()}};
// driven deformers
const byName=n=>objs.find(o=>o.name===n),toL=(o,p)=>toLocal(o,sub(p,o.pos));
['bylattice','bycage','bycurve','shrink','center','jitter'].forEach(k=>DEFS[k]={file:{bylattice:'latticeop',bycage:'c3dcagedeformop',bycurve:'c3dcrvdeformop',shrink:'c3dshrinkwrapop',center:'c3dclustercenterop',jitter:'c3dshapejitterop'}[k],params:k==='shrink'?[{id:'ampl',name:'Amplitude',lo:0,hi:1,v:1}]:k==='jitter'?[{id:'ampl',name:'Amplitude (AfterImage)',lo:0,hi:2,v:.2}]:[]});
const _ap4=applyOp;applyOp=function(op,V0,o){const P=op.p,k=op.k;if(!DEFS[k]||!['bylattice','bycage','bycurve','shrink','center','jitter'].includes(k))return _ap4(op,V0,o);
 if(k==='jitter'){const R=rnd(frame*7+3);return V0.map(q=>q.map(x=>x+R()*P.ampl))}const r=byName(P.ref);if(!r)return V0;const W=world(o),Wr=world(r),rv=ev(r).map(Wr);
 if(k==='center'){const d=sub(Wr([0,0,0]),P.rest),l=toLocal(o,d);return V0.map((q,i)=>P.ids.includes(i)?[q[0]+l[0],q[1]+l[1],q[2]+l[2]]:q)}
 if(k==='shrink')return V0.map(q=>{const p=W(q);let b=null,bd=1e9;rv.forEach(t=>{const d=Math.hypot(...sub(t,p));if(d<bd){bd=d;b=t}});return b?toL(o,p.map((x,i)=>x+(b[i]-x)*P.ampl)):q});
 if(k==='bycurve'){const c=resample(r.f[0].map(i=>rv[i]),33,!r.open),[lo,hi]=bbox({v:V0});return V0.map(q=>{const t=(q[0]-lo[0])/((hi[0]-lo[0])||1)*32,i=Math.min(31,Math.floor(t)),a=c[i],b=c[i+1],p=a.map((x,j)=>x+(b[j]-x)*(t-i));return toL(o,[p[0],p[1]+q[1]*o.scl[1],p[2]+q[2]*o.scl[2]])})}
 if(k==='bycage')return V0.map(q=>{const p=W(q);let sw=0;const d=[0,0,0];P.rest.forEach((t,i)=>{if(!rv[i])return;const w=1/(Math.hypot(...sub(t,p))**3+1e-4);sw+=w;for(let j=0;j<3;j++)d[j]+=(rv[i][j]-t[j])*w});return toL(o,p.map((x,j)=>x+d[j]/sw))});
 const lo=P.lo,hi=P.hi,D=(i,j,m)=>{const n=i*9+j*3+m;return sub(rv[n],P.rest[n])};
 return V0.map(q=>{const p=W(q),u=p.map((x,j)=>Math.max(0,Math.min(1.9999,(x-lo[j])/((hi[j]-lo[j])||1)*2))),c=u.map(Math.floor),f=u.map((x,j)=>x-c[j]),d=[0,0,0];
  for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let e=0;e<2;e++){const w=(a?f[0]:1-f[0])*(b?f[1]:1-f[1])*(e?f[2]:1-f[2]),dd=D(c[0]+a,c[1]+b,c[2]+e);for(let j=0;j<3;j++)d[j]+=dd[j]*w}return toL(o,p.map((x,j)=>x+d[j]))})};
const _ev4=ev;ev=function(o){if(o.stack.some(q=>q.p&&(q.p.ref||q.k==='jitter'))){const c=CA.get(o);if(c)c.v=null}return _ev4(o)};
function driven(k,label){if(k==='jitter'){if(!need(0))return;snap();sel.stack.push({k,p:{ampl:.2}});dirty(sel);changed();return say('Shape Jitter on '+sel.name+': the shape changes every frame (press play)')}
 if(k==='bylattice'){if(!need(1))return;const o=sel,W=world(o),e=ev(o).map(W),[lo,hi]=bbox({v:e}),g=[0,1,2],v=[],f=[];for(let j=0;j<3;j++)if(hi[j]-lo[j]<1e-3){lo[j]-=1;hi[j]+=1}g.forEach(i=>g.forEach(j=>g.forEach(m=>v.push([lo[0]+(hi[0]-lo[0])*i/2,lo[1]+(hi[1]-lo[1])*j/2,lo[2]+(hi[2]-lo[2])*m/2]))));
  g.forEach(a=>g.forEach(b=>{f.push(g.map(m=>a*9+b*3+m),g.map(m=>a*9+m*3+b),g.map(m=>m*9+a*3+b))}));snap();const L={kind:'lattice',name:uniq('lattice'),v,f,open:true,pos:[0,0,0],rot:[0,0,0],scl:[1,1,1],stack:[]};objs.push(L);o.stack.push({k,p:{ref:L.name,rest:v.map(p=>p.slice()),lo,hi}});dirty(o);setSel([L]);setTool('tweak');changed();return say('Lattice '+L.name+' now deforms '+o.name+': drag its points')}
 if(k==='center'){if(!need(1))return;const ids=[...cverts()];if(!ids.length)return say('Select the points for the cluster first (Point, then click them)');const o=sel,W=world(o),e=ev(o),c=[0,1,2].map(j=>ids.reduce((s,i)=>s+W(e[i])[j],0)/ids.length);snap();
  const N={kind:'null',name:uniq('cluster_center'),v:[[-1,0,0],[1,0,0],[0,-1,0],[0,1,0],[0,0,-1],[0,0,1]],f:[[0,1],[2,3],[4,5]],open:true,pos:c,rot:[0,0,0],scl:[1,1,1],stack:[]};objs.push(N);o.stack.push({k,p:{ref:N.name,ids,rest:c.slice()}});dirty(o);comp='object';setComp();setSel([N]);setTool('t');changed();return say(N.name+' now carries '+ids.length+' points of '+o.name+': move it')}
 const ms=sels.slice(),o=ms.find(isMesh),r=ms.find(q=>q!==o&&(k==='bycurve'?!isMesh(q)&&q.f.length===1:isMesh(q)));if(!o||!r)return say(label+': select the mesh to deform and '+(k==='bycurve'?'a curve':'a second mesh')+' (Shift-click), then choose this again');
 snap();const p={ref:r.name};if(k==='bycage'){const Wr=world(r);p.rest=ev(r).map(Wr)}if(k==='shrink')p.ampl=1;o.stack.push({k,p});dirty(o);setSel([k==='bycage'?r:o]);if(k==='bycage')setTool('tweak');changed();say(label+': '+o.name+' now follows '+r.name+(k==='bycage'?'; drag the cage\'s points':k==='bycurve'?' (position along the curve only, no twisting)':''))}
// skeleton, curve and small entries
const seg=(...p)=>p;
function figure(name,quad){const s=quad?[seg([-3,4,0],[3,4,0],[4.5,5,0],[5.5,4.6,0]),seg([-3,4,0],[-4.5,3,0]),...[[-3,1],[-3,-1],[3,1],[3,-1]].map(([x,z])=>seg([x,4,0],[x,2,z],[x,0,z],[x+.6,0,z]))]
 :[seg([0,5,0],[0,6.2,0],[0,7.6,0],[0,8.4,0],[0,9.4,0]),...[-1,1].flatMap(d=>[seg([0,7.6,0],[1.1*d,7.6,0],[2.6*d,7.6,0],[4*d,7.6,0],[4.5*d,7.6,0]),seg([0,5,0],[.8*d,5,0],[.8*d,2.6,0],[.8*d,.3,0],[.8*d,0,1])])];icon(name,s,[0,0,0],'chain')}
function chainCmd(n){const c=crvs()[0];
 if(n==='duplicate symmetry'){if(!need(0))return;const src=sels.slice(),made=[];src.forEach(o=>{const q=JSON.parse(JSON.stringify(o));q.v=q.v.map(p=>[-p[0],p[1],p[2]]);q.f=q.f.map(l=>l.slice().reverse());q.pos[0]*=-1;q.rot[1]*=-1;q.rot[2]*=-1;q.name=o.name.replace(/\d+$/,'');made.push(add(q))});setSel(made);changed();return say('Mirrored '+src.map(o=>o.name).join(', ')+' across the YZ plane')}
 if(n==='key all bone rotations')return setKey();if(n==='move joint/branch')return setTool('tweak');
 if(n==='create spine')return icon('spine',[seg([0,5,0],[0,6,0],[0,7,0],[0,8,0],[0,9,0])],[0,0,0],'chain');if(n==='create tail')return icon('tail',[seg([0,5,0],[0,4.6,-1],[0,4,-2],[0,3.2,-2.8],[0,2.4,-3.4])],[0,0,0],'chain');
 if(n==='set neutral pose'){if(!need(0))return;snap();sels.forEach(o=>{o.neutral={v:o.v,pos:o.pos,rot:o.rot,scl:o.scl};const R=rotM(o);o.v=o.v.map(p=>{const q=R([p[0]*o.scl[0],p[1]*o.scl[1],p[2]*o.scl[2]]);return[q[0]+o.pos[0],q[1]+o.pos[1],q[2]+o.pos[2]]});o.pos=[0,0,0];o.rot=[0,0,0];o.scl=[1,1,1];dirty(o)});changed();return say('Neutral pose set: the transform fields read zero and the shape stays where it is')}
 if(n==='remove neutral pose'){const os=sels.filter(o=>o.neutral);if(!os.length)return say('The selection has no neutral pose');snap();os.forEach(o=>{Object.assign(o,o.neutral);delete o.neutral;dirty(o)});changed();return say('Neutral pose removed')}
 if(!c)return say('Select a chain or curve first');
 if(n==='create chain from curve'){const o=mkCurve('chain',resample(wc(c),6,false),true);o.kind='chain';changed();return say('Made chain '+o.name+' with 5 bones along '+c.name)}
 if(n==='add bone to chain'){startDraw('addpt','Add Bone to Chain');tmp.target=c;return}
 if(n==='inspect chain properties'){const p=wc(c);let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(...sub(p[i],p[i-1]));return say(c.name+': '+(p.length-1)+' bones, total length '+L.toFixed(2))}
 if(n==='store skeleton pose'){c.pose=c.v.map(p=>p.slice());return say('Stored the pose of '+c.name)}
 if(n==='apply skeleton pose'){if(!c.pose)return say(c.name+' has no stored pose');snap();c.v=c.pose.map(p=>p.slice());dirty(c);changed();return say('Applied the stored pose to '+c.name)}
 if(n==='create control splines'){mkCurve('control',wc(c),true);return say('Control spline '+sel.name+' follows '+c.name)}
 if(n==='break chain at bone'||n==='extract segment'){const ids=[...cs].map(i=>c.f[0].indexOf(i)).filter(i=>i>=0).sort((a,b)=>a-b);if(comp!=='point'||!ids.length)return say('Select '+(n[0]==='b'?'the joint to break at':'two points of the curve')+' first (Point, then click)');const p=wc(c);
  if(n[0]==='e'){if(ids.length<2)return say('Select two points of the curve');mkCurve('crvlist',p.slice(ids[0],ids[ids.length-1]+1),true);return say('Extracted the segment as '+sel.name)}
  const i=ids[0];if(i<1||i>p.length-2)return say('Pick a joint inside the chain');snap();setCurve(c,c.f[0].slice(0,i+1).map(j=>c.v[j]));const o=mkCurve('chain',p.slice(i),true);o.kind='chain';changed();return say('Broke '+c.name+' in two: '+o.name+' is the new part')}}
function birail(kind){const c=needCurve(3);if(!c)return;const r1=resample(wc(c[0]),16,false),r2=resample(wc(c[1]),16,false),p=resample(wc(c[2]),12,false),a0=p[0],ch=sub(p[11],a0),cl=Math.hypot(...ch)||1;
 const r=uv(11,15,(u,w)=>{const j=Math.round(w*15),i=Math.round(u*11),s=i/11,a=r1[j],b=r2[j],off=sub(p[i],a0.map((x,k)=>x+ch[k]*s)),k=Math.hypot(...sub(b,a))/cl;return a.map((x,q)=>x+(b[q]-x)*s+off[q]*k)});add({kind,name:'birail',v:r[0],f:r[1]});say('Birail: swept '+c[2].name+' between '+c[0].name+' and '+c[1].name)}
const _cmd4=cmd;cmd=function(P,label){return _cmd4(P,label)||wrap4(P,label)};
function wrap4(P,label){const f=cmd4(P,label);return f&&(()=>{lastCmd=[P,label];f()})}
function cmd4(P,label){const n=label.toLowerCase().replace(/[. ]+$/,'');
 if(/Boolean$/.test(P)&&['difference','intersect','union'].includes(n))return()=>boolean(n,/^Modify|> Modify/.test(P));
 if(/Modify > Poly\. Mesh$/.test(P)){const m={'knife tool':()=>startT2('knife',label,'click where the cut starts, then where it ends; the cut goes straight through along the view'),'split polygon tool':()=>startT2('splitpoly',label,'click polygons to split them to their centre'),
   'add edge tool':()=>startT2('addedge',label,'click two points of one polygon to join them'),'add/edit polygon tool':()=>startT2('poly',label,'click three or more points, then press Enter'),'add smooth edge loop tool':()=>startT2('loop',label,'click an edge; a loop is added across the quads it runs through (not smoothed)'),
   'weld boundary points/edges':()=>meshOp('Welded border points closer than 0.25',o=>{const m2=dedges(o.f),bd=new Set();m2.forEach((_,k)=>{const[a,b]=k.split('_');if(!m2.has(b+'_'+a)){bd.add(+a);bd.add(+b)}});const r=weld(o.v.map((p,i)=>bd.has(i)?p.map(x=>Math.round(x*4)/4):p),o.f);o.v=r[0];o.f=r[1]}),
   'extrude along curve':()=>alongCurve(0),'duplicate polygons along curve':()=>alongCurve(1)}[n];if(m)return m}
 if(/Modify > Deform$/.test(P)){const k={'by lattice':'bylattice','by cage':'bycage','by curve':'bycurve','by spine':'bycurve','shrink wrap':'shrink','cluster center':'center','shape jitter':'jitter'}[n];if(k)return()=>driven(k,label)}
 if(/Primitive > Model$/.test(P)&&/^(skeleton|biped|quadruped)/.test(n))return()=>figure(/quadruped/.test(n)?'quadruped':'biped',/quadruped/.test(n));
 if(/Create > Skeleton$/.test(P)&&['duplicate symmetry','key all bone rotations','move joint/branch','create spine','create tail','set neutral pose','remove neutral pose','create chain from curve','add bone to chain','inspect chain properties','store skeleton pose','apply skeleton pose','create control splines','break chain at bone'].includes(n))return()=>chainCmd(n);
 if(/Create > Curve$/.test(P)){if(n==='extract segment')return()=>chainCmd(n);if(n==='extract from subcurves')return()=>{const c=needCurve(1);if(c){mkCurve('crvlist',wc(c[0]),c[0].open);say('Copied '+c[0].name+' as '+sel.name)}}}
 if(/Create > (Poly|Surf)\. Mesh$/.test(P)){if(n==='birail')return()=>birail(/Poly/.test(P)?'polymsh':'surfmsh');if(n==='merge')return merge}
 if(/Modify > Component$/.test(P)){if(n==='proportional setup')return()=>{window.propR={1.5:3,3:6,6:1.5}[window.propR||3];say('Proportional distance limit is now '+window.propR+' units (choose again to step 1.5, 3, 6)')};
  if(n==='set edge/vertex crease value')return()=>{if(!need(1)||comp==='object'||!cs.size)return say('Select edges or points first');snap();sel.crease={...(sel.crease||{}),...Object.fromEntries([...cs].map(i=>[comp+i,1]))};say('Crease value 1 stored on '+cs.size+' '+comp+'(s) of '+sel.name+' (stored; not drawn in the preview)')}}
 return null}
function alongCurve(keep){const ids=polys();if(!ids)return;const c=sels.find(o=>!isMesh(o)&&o.f.length===1&&o!==sel)||objs.find(o=>o.kind==='crvlist');if(!c)return say('There is no curve in the scene to follow: draw one first (Create > Curve)');const p=resample(wc(c),7,false),o=sel,save=new Set(cs);
 for(let i=1;i<p.length;i++){const d=toLocal(o,sub(p[i],p[i-1])),L=Math.hypot(...d)||1;cs.clear();save.forEach(x=>cs.add(x));comp='polygon';extrude(L,0,d.map(x=>x/L),keep&&i===1)}say((keep?'Duplicated':'Extruded')+' '+ids.length+' polygon(s) along '+c.name)}

// primitives face outward (or upward when flat), so normals, Push and booleans agree
const svol=(v,f)=>{let s=0;f.forEach(l=>{for(let i=1;i<l.length-1;i++)s+=dot(v[l[0]],cross(v[l[i]],v[l[i+1]]))/6});return s};
function orient(o){if(!isMesh(o))return o;const s=svol(o.v,o.f);if(s<-1e-6||(Math.abs(s)<=1e-6&&o.f.reduce((t,l)=>t+faceN(o.v,l)[1],0)<0)){o.f=o.f.map(l=>l.slice().reverse());dirty(o)}return o}
const _prim=prim;prim=function(label,kind,n){const r=_prim(label,kind,n);if(sel)orient(sel);return r};
