// ---------------------------------------------------------------- round 10: factory settings of the deformers, read from the install's operator presets
(()=>{const set=(k,vals)=>{const D=DEFS[k];if(!D)return;Object.entries(vals).forEach(([id,v])=>{let p=D.params.find(q=>q.id===id);if(!p){p={id,name:id,bool:typeof v==='boolean',lo:null,hi:null};D.params.push(p)}p.v=v;p.stated=true})};
 set('twist',{angle:90,axis:0});set('taper',{ampl:.5,axis:0,defx:false,defy:true,defz:true});set('bulge',{ampl:1,axis:1,defx:true,defy:false,defz:true});set('shear',{ampl:1,axis:1,defx:true,defy:false,defz:false});set('bend',{angle:90,axis:1,dir:0,radius:2,bottom:false});(()=>{const D=DEFS.bend;if(!D)return;const nm={radius:'Radius',bottom:'Bend Bottom',dir:'Bend Direction'};D.params.forEach(p=>{if(nm[p.id])p.name=nm[p.id];if(p.id==='radius'){p.lo=0;p.hi=20}})})()})();
// the tweak tool works on whichever of Object, Point, Edge or Polygon is lit, and says so
const _setTool10=setTool;setTool=function(t){_setTool10(t);if(t==='tweak')say('Tweak Component Tool: drag '+(comp==='object'?'an object':'a '+comp)+' to move it; click to select it. Press Point, Edge or Polygon to change what it grabs')};
// ---------------------------------------------------------------- factory settings read from the install's operator presets (see RE-NOTES.md)
(()=>{const set=(k,vals)=>{const D=DEFS[k];if(!D)return;Object.entries(vals).forEach(([id,v])=>{const p=D.params.find(q=>q.id===id);if(p){p.v=v;p.stated=true;if(p.lo!=null&&v<p.lo)p.lo=v;if(p.hi!=null&&v>p.hi)p.hi=v}})};
 set('push',{ampl:0});set('randomize',{amplx:1,amply:.5,amplz:0,seed:17})})();
// Fold, as the original does it (deformop.dll): type 0 creases the object about its middle, type 1 rolls it onto a cylinder whose
// radius is the object's length divided by the angle; Distortion curls the third direction as well; Direction turns the fold about the normal
DEFS.fold={file:'foldop',params:[{id:'normal',name:'Normal',lo:0,hi:2,v:1,int:1,stated:true},{id:'dir',name:'Direction',lo:-360,hi:360,v:0,stated:true},{id:'angle',name:'Angle',lo:-360,hi:360,v:180,stated:true},{id:'distortion',name:'Distortion',lo:0,hi:100,v:0,stated:true},{id:'type',name:'Type (1 Spherical)',lo:0,hi:1,v:1,int:1,stated:true},{id:'usebbox',name:'Use Bounding Box Center',bool:true,v:false,stated:true},{id:'offx',name:'Offset X',lo:-10,hi:10,v:0,stated:true},{id:'offy',name:'Offset Y',lo:-10,hi:10,v:0,stated:true},{id:'offz',name:'Offset Z',lo:-10,hi:10,v:0,stated:true}]};
const _ap10=applyOp;applyOp=function(op,V0,o){if(op.k!=='fold')return _ap10(op,V0,o);
 const P=op.p,B=Math.max(0,Math.min(2,P.normal|0)),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];V0.forEach(p=>p.forEach((x,k)=>{lo[k]=Math.min(lo[k],x);hi[k]=Math.max(hi[k],x)}));if(!V0.length)return V0;
 const c=(P.usebbox?lo.map((x,k)=>(x+hi[k])/2):[0,0,0]).map((x,k)=>x+(+P['off'+'xyz'[k]]||0));let A=B===0?2:0,T=3-A-B;if(Math.abs(hi[A]-lo[A])<1e-6)[A,T]=[T,A];
 const ang=(P.angle||0)*Math.PI/180,D=(P.distortion||0)*.01,dr=(P.dir||0)*Math.PI/180,i=(B+1)%3,j=(B+2)%3;
 const rot=(p,a)=>{const q=p.slice(),x=p[i]-c[i],y=p[j]-c[j];q[i]=c[i]+x*Math.cos(a)-y*Math.sin(a);q[j]=c[j]+x*Math.sin(a)+y*Math.cos(a);return q};
 return V0.map(p0=>{const p=rot(p0,dr),dA=p[A]-c[A],dT=p[T]-c[T];
  if(!(P.type|0)){const a=ang*.25,f=D*Math.PI*.5;p[A]=c[A]+Math.cos(a)*dA;p[T]=c[T]+Math.cos(f)*dT;p[B]+=c[B]+Math.sin(a)*Math.abs(dA)+Math.sin(f)*Math.abs(dT)}
  else if(Math.abs(ang)>1e-6){const R=(hi[A]-lo[A])/ang;if(Math.abs(R)>1e-6){const a=dA/R,b=dT*D/R;p[A]=c[A]+Math.sin(a)*R*Math.cos(b);p[B]+=c[B]+(1-Math.cos(a)*Math.cos(b))*R;p[T]=c[T]+Math.sin(b)*R+dT*(1-D)}}
  return rot(p,-dr)})};
// polygon commands: the amounts the original starts with
if(typeof POLY!=='undefined'){
 POLY['dice polygons']=()=>meshOp('Diced once across X and once across Z',o=>{const[lo,hi]=bbox(o);for(const ax of [0,2])if(hi[ax]-lo[ax]>1e-6)slicePlane(o,ax,(lo[ax]+hi[ax])/2)});
 POLY['offset polygons contour']=()=>extrude(0,.2);
 POLY['filter points']=()=>meshOp('Welded points closer than 0.01',o=>{const r=weld(o.v.map(p=>p.map(x=>Math.round(x*100)/100)),o.f);o.v=r[0];o.f=r[1]})}
// ---------------------------------------------------------------- extrude, inset, duplicate: touching polygons go together
// The original starts with Merge on: selected polygons that share an edge are extruded as one piece with a single wall round the
// outside. Along Axis moves the piece along its own normal (the Y of the component's local frame); Along Normal moves every point
// along its own normal; Inset is a distance that the outline moves inwards, not a share of the polygon's size.
extrude=function(dist,inset,axis,keep){const ids=polys();if(!ids)return;snap();const o=sel,v=o.v.slice(),f=o.f.slice(),S=new Set(ids),par=new Map(ids.map(i=>[i,i])),find=i=>{while(par.get(i)!==i)i=par.get(i);return i},own=new Map();
 ids.forEach(fi=>{const l=f[fi];l.forEach((a,i)=>own.set(a+'_'+l[(i+1)%l.length],fi))});
 own.forEach((fi,k)=>{const[a,b]=k.split('_'),g=own.get(b+'_'+a);if(g!=null&&g!==fi)par.set(find(fi),find(g))});
 const isl=new Map();ids.forEach(fi=>{const r=find(fi);(isl.get(r)||isl.set(r,[]).get(r)).push(fi)});const made=[],add3=(a,b,s)=>a.map((x,k)=>x+b[k]*s),unit=a=>{const L=Math.hypot(...a)||1;return a.map(x=>x/L)};
 isl.forEach(fs=>{const nw=new Map(),vn=new Map(),N=[0,0,0],fn=new Map();
  fs.forEach(fi=>{const l=f[fi],n=faceN(v,l);fn.set(fi,n);let ar=0;for(let i=1;i<l.length-1;i++){const p=sub(v[l[i]],v[l[0]]),q=sub(v[l[i+1]],v[l[0]]);ar+=Math.hypot(p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0])/2}
   n.forEach((x,k)=>N[k]+=x*ar);l.forEach(a=>{const t=vn.get(a)||[0,0,0];n.forEach((x,k)=>t[k]+=x);vn.set(a,t)})});
  const NN=unit(N),move=new Map(),border=[];fs.forEach(fi=>{const l=f[fi];l.forEach((a,i)=>{const b=l[(i+1)%l.length],g=own.get(b+'_'+a);if(g==null||find(g)!==find(fi))border.push([a,b,fi])})});
  if(inset){const ins=new Map();border.forEach(([a,b,fi])=>{const e=unit(sub(v[b],v[a])),n=fn.get(fi),w=[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]];[a,b].forEach(i=>(ins.get(i)||ins.set(i,[]).get(i)).push(w))});
   ins.forEach((ws,i)=>{const a=ws[0],b=ws[1]||ws[0],d=1+a[0]*b[0]+a[1]*b[1]+a[2]*b[2];move.set(i,d>1e-3?[0,1,2].map(k=>(a[k]+b[k])/d*inset):a.map(x=>x*inset))})}
  vn.forEach((n,a)=>{let p=v[a].slice();const m=move.get(a);if(m)p=add3(p,m,1);const d=Array.isArray(axis)?axis:axis==='n'?unit(n):NN;p=add3(p,d,dist);nw.set(a,v.push(p)-1)});
  fs.forEach(fi=>{const nl=f[fi].map(a=>nw.get(a));if(keep)made.push(f.push(nl)-1);else{f[fi]=nl;made.push(fi)}});
  if(!keep)border.forEach(([a,b])=>f.push([a,b,nw.get(b),nw.get(a)]))});
 o.v=v;o.f=f;dirty(o);comp='polygon';cs.clear();made.forEach(i=>cs.add(i));setComp();changed();
 say((keep?'Duplicated ':inset&&!dist?'Inset ':'Extruded ')+ids.length+' polygon(s) on '+o.name+' as '+isl.size+' piece'+(isl.size>1?'s':'')+'. Drag with the Translate tool to move them')};
if(typeof POLY!=='undefined')POLY['offset polygons contour']=()=>extrude(0,.2);
// ---------------------------------------------------------------- Local Subdivision Refinement, Symmetrize, Merge: the original's starting behaviour
// Local Subdivision Refinement starts at level 1 with the Catmull-Clark rule: every polygon becomes quads and the shape is rounded.
function catmullClark(v,f,only){const S=only&&only.size?only:null,inS=fi=>!S||S.has(fi),fp=f.map(l=>[0,1,2].map(k=>l.reduce((s,i)=>s+v[i][k],0)/l.length)),E=new Map(),key=(a,b)=>a<b?a+'_'+b:b+'_'+a;
 f.forEach((l,fi)=>l.forEach((a,i)=>{const b=l[(i+1)%l.length],k=key(a,b),e=E.get(k)||{a,b,fs:[],sel:0};e.fs.push(fi);if(inS(fi))e.sel++;E.set(k,e)}));
 const nv=v.map(p=>p.slice()),vf=v.map(()=>[]),ve=v.map(()=>[]);f.forEach((l,fi)=>l.forEach(a=>vf[a].push(fi)));E.forEach(e=>{ve[e.a].push(e);ve[e.b].push(e)});
 const fid=new Map();f.forEach((l,fi)=>{if(inS(fi))fid.set(fi,nv.push(fp[fi])-1)});
 E.forEach(e=>{if(!e.sel)return;const m=[0,1,2].map(k=>(v[e.a][k]+v[e.b][k])/2),smooth=e.fs.length===2&&e.sel===2;e.id=nv.push(smooth?[0,1,2].map(k=>(v[e.a][k]+v[e.b][k]+fp[e.fs[0]][k]+fp[e.fs[1]][k])/4):m)-1});
 v.forEach((p,i)=>{const fs=vf[i],es=ve[i];if(!fs.length||!fs.every(inS))return;const bd=es.filter(e=>e.fs.length===1);
  if(bd.length>=2){const q=bd.slice(0,2).map(e=>v[e.a===i?e.b:e.a]);nv[i]=[0,1,2].map(k=>(q[0][k]+6*p[k]+q[1][k])/8)}
  else if(!bd.length){const n=fs.length,F=[0,1,2].map(k=>fs.reduce((s,fi)=>s+fp[fi][k],0)/n),R=[0,1,2].map(k=>es.reduce((s,e)=>s+(v[e.a][k]+v[e.b][k])/2,0)/es.length);nv[i]=[0,1,2].map(k=>(F[k]+2*R[k]+(n-3)*p[k])/n)}});
 const nf=[];f.forEach((l,fi)=>{if(inS(fi)){l.forEach((a,i)=>{const b=l[(i+1)%l.length],z=l[(i+l.length-1)%l.length];nf.push([a,E.get(key(a,b)).id,fid.get(fi),E.get(key(z,a)).id])})}
  else{const o2=[];l.forEach((a,i)=>{o2.push(a);const e=E.get(key(a,l[(i+1)%l.length]));if(e.id!=null)o2.push(e.id)});nf.push(o2)}});return[nv,nf]}
function localSubdiv(){if(!need(1)||!isMesh(sel))return;snap();const only=comp==='polygon'&&cs.size?new Set(cs):null,r=catmullClark(sel.v,sel.f,only);sel.v=r[0];sel.f=r[1];cs.clear();dirty(sel);changed();say('Subdivided '+(only?only.size+' polygon(s) of ':'')+sel.name+' once with the Catmull-Clark rule: '+sel.v.length+' points, '+sel.f.length+' polygons')}
// Symmetrize Polygons: mirror across YZ and weld what lies within 0.1 of the plane (the original's starting tolerance); with polygons selected, only those are mirrored
function symmetrize10(){if(!need(1)||!isMesh(sel))return;snap();const o=sel,ids=comp==='polygon'&&cs.size?[...cs]:o.f.map((_,i)=>i),used=new Set(ids.flatMap(fi=>o.f[fi])),dir=new Set();ids.forEach(fi=>{const l=o.f[fi];l.forEach((p,i)=>dir.add(p+'_'+l[(i+1)%l.length]))});
 // measured in the original: only points on the open border of the mirrored polygons are welded to the plane; everything else is simply copied across
 const border=new Set();dir.forEach(k=>{const[p,q]=k.split('_');if(!dir.has(q+'_'+p)){border.add(+p);border.add(+q)}});let snapped=0;
 border.forEach(i=>{if(Math.abs(o.v[i][0])<.1){if(o.v[i][0]!==0)o.v[i]=[0,o.v[i][1],o.v[i][2]];snapped++}});const map=new Map(),v=o.v.slice();used.forEach(i=>{map.set(i,border.has(i)&&v[i][0]===0?i:v.push([-v[i][0],v[i][1],v[i][2]])-1)});
 const f=o.f.concat(ids.map(fi=>o.f[fi].map(i=>map.get(i)).reverse()).filter(l=>new Set(l).size>2));o.v=v;o.f=f;cs.clear();dirty(o);changed();say('Symmetrized '+ids.length+' polygon(s) of '+o.name+' across the YZ plane; '+snapped+' border point(s) within 0.1 of the plane were welded')}
// Merge: one new mesh from the selected ones; open-border points of different meshes that lie within 0.5 of each other are welded (the original's starting tolerance)
function merge10(){const ms=sels.filter(isMesh);if(ms.length<2)return say('Select two or more meshes first (Shift-click)');const v=[],f=[],src=[];ms.forEach((o,oi)=>{const W=world(o),b=v.length;ev(o).forEach(p=>{v.push(W(p));src.push(oi)});o.f.forEach(l=>f.push(l.map(i=>i+b)))});
 const D=new Map();f.forEach(l=>l.forEach((a,i)=>D.set(a+'_'+l[(i+1)%l.length],1)));const bd=new Set();D.forEach((_,k)=>{const[a,b]=k.split('_');if(!D.has(b+'_'+a)){bd.add(+a);bd.add(+b)}});
 const B=[...bd],to=new Map();let n=0;B.forEach(i=>{if(to.has(i))return;let best=-1,d0=.5;B.forEach(j=>{if(src[j]===src[i]||to.has(j))return;const d=Math.hypot(v[i][0]-v[j][0],v[i][1]-v[j][1],v[i][2]-v[j][2]);if(d<d0){d0=d;best=j}});
  if(best>=0){v[i]=[0,1,2].map(k=>(v[i][k]+v[best][k])/2);v[best]=v[i].slice();to.set(best,i);n++}});
 const ff=f.map(l=>l.map(i=>to.has(i)?to.get(i):i)),r=weld(v,ff);add({kind:'polymsh',name:'polymsh',v:r[0],f:r[1]});say('Merged '+ms.length+' meshes into '+sel.name+' (the originals are kept); '+n+' pair(s) of border points within 0.5 were welded')}
const _cmd10=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim();
 if(/Modify > Poly\. Mesh$/.test(P)&&n==='local subdivision refinement')return localSubdiv;if(/Modify > Poly\. Mesh$/.test(P)&&n==='symmetrize polygons')return symmetrize10;if(/Create > Poly\. Mesh$/.test(P)&&n==='merge')return merge10;return _cmd10(P,label)};
// ---------------------------------------------------------------- Bevel Components on polygons: a plain chamfer of the outline, Distance 0.5 and no rounding (the original's starting values)
// The outline of the selected polygons is cut back by Distance on both sides: on the selected side the piece shrinks within its own
// surface, on the other side the old outline slides the same distance along the edges that lead away from it; a flat strip joins the two.
function bevel10(){if(!need(1)||!isMesh(sel))return;if(comp!=='polygon'||!cs.size)return say('Select the polygons whose outline to bevel first');const o=sel,ids=[...cs],own=new Set(),und=new Set(),key=(a,b)=>a<b?a+'_'+b:b+'_'+a;let d=.5;
 ids.forEach(fi=>{const l=o.f[fi];l.forEach((a,i)=>{const b=l[(i+1)%l.length];own.add(a+'_'+b);und.add(key(a,b))})});const border=new Set();own.forEach(k=>{const[a,b]=k.split('_');if(!own.has(b+'_'+a)){border.add(+a);border.add(+b)}});
 {const S2=new Set(ids),nrm=new Map();let sum=0,cnt=0;o.f.forEach((l,fi)=>l.forEach((a,i)=>{const b=l[(i+1)%l.length];if(own.has(b+'_'+a)&&!own.has(a+'_'+b)&&!S2.has(fi)){const n1=faceN(o.v,l),sf=ids.find(x=>{const q=o.f[x];return q.some((p,j)=>p===b&&q[(j+1)%q.length]===a)});if(sf!=null){const n2=faceN(o.v,o.f[sf]),c=Math.max(-1,Math.min(1,n1[0]*n2[0]+n1[1]*n2[1]+n1[2]*n2[2]));sum+=Math.acos(c);cnt++}}}));if(cnt){const h=Math.cos(sum/cnt/2);if(h>.2)d=.5/h}}
 const out=new Map();o.f.forEach(l=>l.forEach((a,i)=>{const b=l[(i+1)%l.length];if(und.has(key(a,b)))return;[[a,b],[b,a]].forEach(([p,q])=>{if(border.has(p))(out.get(p)||out.set(p,new Set()).get(p)).add(q)})}));
 const mv=new Map();out.forEach((xs,a)=>{const s=[0,0,0];xs.forEach(x=>{const e=sub(o.v[x],o.v[a]),L=Math.hypot(...e)||1;e.forEach((c,k)=>s[k]+=c/L)});const L=Math.hypot(...s);if(L>1e-6)mv.set(a,s.map(c=>c/L*d))});
 extrude(0,d);mv.forEach((m,a)=>{o.v[a]=o.v[a].map((c,k)=>c+m[k])});dirty(o);changed();say('Bevelled the outline of '+ids.length+' polygon(s) on '+o.name+' (Distance 0.5 from the old edge to the new face)')}
const _cmd10b=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim();if(/Modify > Poly\. Mesh$/.test(P)&&n==='bevel components')return bevel10;return _cmd10b(P,label)};
// ---------------------------------------------------------------- Randomize, as the original builds it (deformop.dll): a table of 29 random values between -0.5 and 0.5 is
// drawn from the seed with the C library's generator, then every point picks one table entry for each of X, Y and Z and moves by entry x amplitude.
// So a point never moves more than half the amplitude either way, and equal seeds give equal results.
function msRand(seed){let s=seed>>>0;return()=>{s=(Math.imul(s,214013)+2531011)>>>0;return(s>>>16)&0x7fff}}
const _ap10r=applyOp;applyOp=function(op,V0,o){if(op.k!=='randomize')return _ap10r(op,V0,o);const P=op.p,r=msRand(P.seed==null?17:P.seed|0),N=29,K=1/32767,rows=[];
 for(let j=0;j<2;j++){const t=[];for(let i=0;i<N;i++)t.push(r()*K-.5);rows.push(t)}const T=rows[0],pick=()=>Math.max(0,Math.min(N-1,Math.floor(r()*K*N)));
 return V0.map(p=>{const a=pick(),b=pick(),c=pick();return[p[0]+T[a]*(P.amplx||0),p[1]+T[b]*(P.amply||0),p[2]+T[c]*(P.amplz||0)]})};
// ---------------------------------------------------------------- Lattice, as the original blends it (deformop.dll): along each axis the lattice points act as the control
// points of a smooth curve (uniform cubic B-spline), not as corners joined by straight lines; past the ends the row of points is continued in a straight line.
const _ap10l=applyOp;applyOp=function(op,V0,o){if(op.k!=='bylattice'||(op.p.interp==='linear'&&!op.p.n))return _ap10l(op,V0,o);const P=op.p,L=objs.find(x=>x.name===P.ref),n=P.n||3;if(!L||!P.rest||L.v.length!==n*n*n)return _ap10l(op,V0,o);
 const WL=world(L),rv=ev(L).map(WL),W=world(o),lo=P.lo,hi=P.hi,e=n-1,raw=(i,j,m)=>{const q=i*n*n+j*n+m;return sub(rv[q],P.rest[q])},mix=(a,b,k)=>a.map((x,q)=>x+(x-b[q])*k);
 const gz=(i,j,m)=>m<0?mix(raw(i,j,0),raw(i,j,1),-m):m>e?mix(raw(i,j,e),raw(i,j,e-1),m-e):raw(i,j,m),gy=(i,j,m)=>j<0?mix(gz(i,0,m),gz(i,1,m),-j):j>e?mix(gz(i,e,m),gz(i,e-1,m),j-e):gz(i,j,m),G=(i,j,m)=>i<0?mix(gy(0,j,m),gy(1,j,m),-i):i>e?mix(gy(e,j,m),gy(e-1,j,m),i-e):gy(i,j,m);
 const bs=P.interp==='linear'?t=>[0,1-t,t,0]:t=>[(1-t)**3/6,(3*t**3-6*t*t+4)/6,(-3*t**3+3*t*t+3*t+1)/6,t**3/6];
 return V0.map(q=>{const p=W(q),u=p.map((x,j)=>(x-lo[j])/((hi[j]-lo[j])||1)*e),c=u.map(Math.floor),w=u.map((x,j)=>bs(x-c[j])),d=[0,0,0];
  for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let f=0;f<4;f++){const k=w[0][a]*w[1][b]*w[2][f],g=G(c[0]+a-1,c[1]+b-1,c[2]+f-1);d[0]+=g[0]*k;d[1]+=g[1]*k;d[2]+=g[2]*k}
  return toLocal(o,sub(p.map((x,j)=>x+d[j]),o.pos))})};
// a new lattice starts with 4 subdivisions each way (5 points), as the original's does
const _driven10=driven;driven=function(k,label){if(k!=='bylattice')return _driven10(k,label);if(!need(1))return;const o=sel,W=world(o),ee=ev(o).map(W),[lo,hi]=bbox({v:ee}),n=5,g=[...Array(n).keys()],v=[],f=[];for(let j=0;j<3;j++)if(hi[j]-lo[j]<1e-3){lo[j]-=1;hi[j]+=1}
 g.forEach(i=>g.forEach(j=>g.forEach(m=>v.push([lo[0]+(hi[0]-lo[0])*i/(n-1),lo[1]+(hi[1]-lo[1])*j/(n-1),lo[2]+(hi[2]-lo[2])*m/(n-1)]))));g.forEach(a=>g.forEach(b=>{f.push(g.map(m=>a*n*n+b*n+m),g.map(m=>a*n*n+m*n+b),g.map(m=>m*n*n+a*n+b))}));
 snap();const L={kind:'lattice',name:uniq('lattice'),v,f,open:true,pos:[0,0,0],rot:[0,0,0],scl:[1,1,1],stack:[]};objs.push(L);o.stack.push({k,p:{ref:L.name,rest:v.map(p=>p.slice()),lo,hi,n}});dirty(o);setSel([L]);setTool('tweak');changed();
 say('Lattice '+L.name+' (4 subdivisions each way) now deforms '+o.name+': drag its points')};
// ---------------------------------------------------------------- Smooth: Strength counts passes, as in the original (deformop.dll): its whole part is the number of times every
// point is moved to the average of its neighbours; the result is then pushed (1 + Extrapolation) of the way from the old shape to the smoothed one.
DEFS.smooth={file:'c3dsmoothop',params:[{id:'strength',name:'Strength',lo:0,hi:20,v:1,stated:true},{id:'extrapolation',name:'Extrapolation',lo:-1,hi:2,v:0,stated:true}]};
const _ap10s=applyOp;applyOp=function(op,V0,o){if(op.k!=='smooth')return _ap10s(op,V0,o);const P=op.p,st=Math.max(0,P.strength==null?1:+P.strength),n=Math.floor(st),fr=st-n,nb=V0.map(()=>[]);edges(o).forEach(([a,b])=>{if(nb[a]&&nb[b]){nb[a].push(b);nb[b].push(a)}});
 const pass=(W,k)=>W.map((q,i)=>nb[i].length?q.map((x,c)=>x+(nb[i].reduce((s,j)=>s+W[j][c],0)/nb[i].length-x)*k):q);let W=V0;for(let i=0;i<n;i++)W=pass(W,.5);if(fr>1e-9)W=pass(W,.5*fr);
 const e=1+(+P.extrapolation||0);return e===1?W:W.map((q,i)=>q.map((x,c)=>V0[i][c]+(x-V0[i][c])*e))};
// ---------------------------------------------------------------- Shrink Wrap: the original's Projection choices and its starting one (Toward Inner Object)
// 0 toward the inner (target) object's centre, 1 toward the wrapped object's own centre, 4 closest vertex, 5 closest surface. Amplitude 1 puts
// the point on the target, less stops part-way. The original's routine is very large and has not been read; this follows its settings.
DEFS.shrink.params=[{id:'ampl',name:'Amplitude',lo:0,hi:1,v:1,stated:true},{id:'proj',name:'Projection (0 inner object, 1 centre, 4 closest vertex, 5 closest surface)',lo:0,hi:5,v:0,int:1,stated:true}];
const _ap10w=applyOp;applyOp=function(op,V0,o){if(op.k!=='shrink')return _ap10w(op,V0,o);const P=op.p,R=byName(P.ref),mode=P.proj==null?0:P.proj|0;if(!R||!R.f||mode===4)return _ap10w(op,V0,o);
 const W=world(o),WR=world(R),rv=ev(R).map(WR),tris=[];R.f.forEach(l=>{for(let i=1;i<l.length-1;i++)tris.push([rv[l[0]],rv[l[i]],rv[l[i+1]]])});if(!tris.length)return _ap10w(op,V0,o);
 const cen=vs=>{const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];vs.forEach(p=>p.forEach((x,k)=>{lo[k]=Math.min(lo[k],x);hi[k]=Math.max(hi[k],x)}));return lo.map((x,k)=>(x+hi[k])/2)},wp=V0.map(W),cT=cen(rv),cO=cen(wp);
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const ray=(p,d)=>{let best=null,bt=1e18;tris.forEach(([a,b,c])=>{const e1=sub(b,a),e2=sub(c,a),h=cr(d,e2),det=dot(e1,h);if(Math.abs(det)<1e-12)return;const s=sub(p,a),u=dot(s,h)/det;if(u<0||u>1)return;const q=cr(s,e1),v=dot(d,q)/det;if(v<0||u+v>1)return;const t=dot(e2,q)/det;if(t>1e-9&&t<bt){bt=t;best=p.map((x,k)=>x+d[k]*t)}});return best};
 const near=p=>{let best=null,bd=1e18;tris.forEach(([a,b,c])=>{const ab=sub(b,a),ac=sub(c,a),ap=sub(p,a),d1=dot(ab,ap),d2=dot(ac,ap);let q;if(d1<=0&&d2<=0)q=a;else{const bp=sub(p,b),d3=dot(ab,bp),d4=dot(ac,bp);if(d3>=0&&d4<=d3)q=b;else{const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0){const t=d1/(d1-d3);q=a.map((x,k)=>x+ab[k]*t)}else{const cp=sub(p,c),d5=dot(ab,cp),d6=dot(ac,cp);if(d6>=0&&d5<=d6)q=c;else{const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0){const t=d2/(d2-d6);q=a.map((x,k)=>x+ac[k]*t)}else{const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0){const t=(d4-d3)/((d4-d3)+(d5-d6));q=b.map((x,k)=>x+(c[k]-b[k])*t)}else{const dn=1/(va+vb+vc),v=vb*dn,w=vc*dn;q=a.map((x,k)=>x+ab[k]*v+ac[k]*w)}}}}}}const dd=Math.hypot(...sub(q,p));if(dd<bd){bd=dd;best=q}});return best};
 return V0.map((q,i)=>{const p=wp[i],hit=mode===5?near(p):ray(p,sub(mode===1?cO:cT,p));return hit?toLocal(o,sub(p.map((x,k)=>x+(hit[k]-x)*P.ampl),o.pos)):q})};
// ---------------------------------------------------------------- Deform by Cage: every cage point carries its own little frame, as in the original (deformop.dll)
// The original builds a frame at each cage point (from the cage surface there) for the cage at rest and for the cage now, and carries each object point
// from the old frame to the new one, blended over the cage points by weight. So turning part of the cage turns what it holds instead of only sliding it.
const _ap10c=applyOp;applyOp=function(op,V0,o){if(op.k!=='bycage')return _ap10c(op,V0,o);const P=op.p,R=byName(P.ref);if(!R||!R.f||!R.f.length||!P.rest||P.rest.length!==R.v.length)return _ap10c(op,V0,o);
 const W=world(o),WR=world(R),cur=ev(R).map(WR),rest=P.rest,nb=rest.map(()=>-1);edges(R).forEach(([a,b])=>{if(nb[a]<0)nb[a]=b;if(nb[b]<0)nb[b]=a});
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],un=a=>{const L=Math.hypot(...a);return L>1e-12?a.map(x=>x/L):null};
 const frames=V=>{const N=normals(V,R.f);return V.map((p,i)=>{const n=un(N[i]||[0,1,0])||[0,1,0];let t=nb[i]>=0?sub(V[nb[i]],p):[1,0,0];const k=dot(t,n);t=un(t.map((x,c)=>x-n[c]*k))||un(cr(n,[1,0,0]))||[0,0,1];return[t,n,cr(n,t)]})},F0=frames(rest),F1=frames(cur);
 return V0.map(q=>{const p=W(q),r=[0,0,0];let sw=0;rest.forEach((t,i)=>{const d=sub(p,t),w=1/(Math.hypot(...d)**3+1e-4),l=[dot(d,F0[i][0]),dot(d,F0[i][1]),dot(d,F0[i][2])];sw+=w;for(let c=0;c<3;c++)r[c]+=w*(cur[i][c]+l[0]*F1[i][0][c]+l[1]*F1[i][1][c]+l[2]*F1[i][2][c])});
  return toLocal(o,sub(r.map(x=>x/sw),o.pos))})};
// ---------------------------------------------------------------- Deform by Curve, as the original lays it out (deformop.dll): the object's chosen axis is laid along the curve by
// real distance (its origin sits at the curve's start; it is not stretched to fit), the other two coordinates are carried in a frame that follows the curve,
// and whatever runs past either end continues in a straight line.
DEFS.bycurve.params=[{id:'axis',name:'Axis (0 X, 1 Y, 2 Z)',lo:0,hi:2,v:1,int:1,stated:true}];
const _ap10v=applyOp;applyOp=function(op,V0,o){if(op.k!=='bycurve')return _ap10v(op,V0,o);const P=op.p,R=byName(P.ref);if(!R||!R.f||!R.f[0])return _ap10v(op,V0,o);
 const WR=world(R),rv=ev(R).map(WR),c=(()=>{const P=R.f[0].map(i=>rv[i]),m=P.length;if(m<3)return resample(P,129,!R.open);const cl=!R.open,g=i=>cl?P[(i%m+m)%m]:i<0?P[0].map((x,k)=>3*x-3*P[1][k]+P[2][k]):i>=m?P[m-1].map((x,k)=>3*x-3*P[m-2][k]+P[m-3][k]):P[i],out=[],spans=cl?m:m-1;for(let i=0;i<spans;i++){const a=g(i-1),b=g(i),d=g(i+1),e=g(i+2);for(let q=0;q<8;q++){const t=q/8,t2=t*t,t3=t2*t;out.push(b.map((x,k)=>.5*(2*x+(d[k]-a[k])*t+(2*a[k]-5*x+4*d[k]-e[k])*t2+(3*x-a[k]-3*d[k]+e[k])*t3)))}}out.push(cl?P[0].slice():P[m-1].slice());return out})(),n=c.length,ax=Math.max(0,Math.min(2,P.axis==null?1:P.axis|0)),a1=(ax+1)%3,a2=(ax+2)%3;
 const un=a=>{const L=Math.hypot(...a);return L>1e-12?a.map(x=>x/L):[1,0,0]},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const T=c.map((p,i)=>n>2&&i===0?un(c[0].map((x,k)=>-3*x+4*c[1][k]-c[2][k])):n>2&&i===n-1?un(c[n-1].map((x,k)=>3*x-4*c[n-2][k]+c[n-3][k])):un(sub(c[Math.min(n-1,i+1)],c[Math.max(0,i-1)]))),S=[0];for(let i=1;i<n;i++)S.push(S[i-1]+Math.hypot(...sub(c[i],c[i-1])));const L=S[n-1]||1;
 // the frame's normal points to the inside of the bend, as the original's does (measured); where the curve is straight the last one is carried on
 let N0=Math.abs(T[0][1])<.99?[0,1,0]:[0,0,1];N0=un(N0.map((x,k)=>x-T[0][k]*dot(N0,T[0])));const N=[];for(let i=0;i<n;i++){if(i===0||i===n-1){N.push(null);continue}const d=c[i].map((x,j)=>c[i+1][j]-2*x+c[i-1][j]),k=dot(d,T[i]),e=d.map((x,j)=>x-T[i][j]*k);N.push(Math.hypot(...e)>1e-9*(1+Math.hypot(...sub(c[i+1],c[i-1]))**2)?un(e):null)}
 if(n>2){const fix=(i,j)=>{if(N[j]){const k=dot(N[j],T[i]);N[i]=un(N[j].map((x,q)=>x-T[i][q]*k))}};fix(0,1);fix(n-1,n-2)}
 {let first=N.find(x=>x)||N0;for(let i=0;i<n;i++){if(!N[i]){const p=i?N[i-1]:first,k=dot(p,T[i]);N[i]=un(p.map((x,j)=>x-T[i][j]*k))}}}
 const at=s=>{if(s<=0)return{p:c[0].map((x,k)=>x+T[0][k]*s),t:T[0],n:N[0]};if(s>=L)return{p:c[n-1].map((x,k)=>x+T[n-1][k]*(s-L)),t:T[n-1],n:N[n-1]};let i=1;while(S[i]<s)i++;const f=(s-S[i-1])/((S[i]-S[i-1])||1);
  return{p:c[i-1].map((x,k)=>x+(c[i][k]-x)*f),t:un(T[i-1].map((x,k)=>x+(T[i][k]-x)*f)),n:un(N[i-1].map((x,k)=>x+(N[i][k]-x)*f))}};
 // which of the object's other two axes rides on the normal: measured for Y (X on the normal, Z on normal x tangent); X and Z follow the same pattern
 return V0.map(q=>{const F=at(q[ax]*o.scl[ax]),B=cr(F.t,F.n),nA=ax===0?1:0,bA=ax===2?1:2,sg=ax===1?-1:1,u=q[nA]*o.scl[nA],v=q[bA]*o.scl[bA]*sg;return toLocal(o,sub(F.p.map((x,k)=>x+F.n[k]*u+B[k]*v),o.pos))})};
// ---------------------------------------------------------------- Randomize and Shape Jitter, set straight (the table-of-29 routine read earlier belongs to Shape Jitter, not Randomize)
// Randomize (deformop.dll): the seed starts the C library's generator and every point, in order, draws four numbers between 0 and 1. The step that turns
// them into a move runs on the graphics card and its text is not in the install, so the move is taken as (number - 0.5) x amplitude per axis, as Shape Jitter does.
// Shape Jitter: one table of 29 values between -0.5 and 0.5 per frame; every point picks an entry for X, Y and Z and moves by entry x amplitude; with
// Cumulative on, each frame's table adds to the one before.
DEFS.jitter.params=[{id:'amplx',name:'Amplitude X',lo:0,hi:5,v:.1,stated:true},{id:'amply',name:'Amplitude Y',lo:0,hi:5,v:.1,stated:true},{id:'amplz',name:'Amplitude Z',lo:0,hi:5,v:.1,stated:true},{id:'seed',name:'Seed',lo:0,hi:999,v:17,int:1,stated:true},{id:'cumulative',name:'Cumulative',bool:true,v:false,stated:true}];
const _ap10j=applyOp;applyOp=function(op,V0,o){const P=op.p,K=1/32767;
 if(op.k==='randomize'){const r=msRand(P.seed==null?17:P.seed|0);return V0.map(p=>{const a=r()*K-.5,b=r()*K-.5,c=r()*K-.5;r();return[p[0]+a*(P.amplx||0),p[1]+b*(P.amply||0),p[2]+c*(P.amplz||0)]})}
 if(op.k==='jitter'){const r=msRand(P.seed==null?17:P.seed|0),N=29,f=Math.max(0,Math.round(frame)),rows=[];for(let j=0;j<f+2;j++){const t=[];for(let i=0;i<N;i++)t.push(r()*K-.5+(P.cumulative&&j?rows[j-1][i]:0));rows.push(t)}
  const T=rows[f],pick=()=>Math.max(0,Math.min(N-1,Math.floor(r()*K*N))),ax=P.amplx==null?(P.ampl||.1):P.amplx,ay=P.amply==null?(P.ampl||.1):P.amply,az=P.amplz==null?(P.ampl||.1):P.amplz;
  return V0.map(p=>{const a=pick(),b=pick(),c=pick();return[p[0]+T[a]*ax,p[1]+T[b]*ay,p[2]+T[c]*az]})}
 return _ap10j(op,V0,o)};
// ---------------------------------------------------------------- Constrain menu (main command panel): position, orientation, direction, scaling, pose, distance, 2 points, N points
// Select the object to be constrained, choose the constraint, then click the object that drives it. With CnsComp lit the present offset is kept.
// The list of entries is from memory of the original's panel; the install's menu data for this panel has not been read.
let cnsPick=null;
const cnsOn=()=>[...document.querySelectorAll('#right button')].some(b=>b.textContent==='CnsComp'&&b.classList.contains('on'));
function applyCns(){for(let pass=0;pass<2;pass++)objs.forEach(o=>{(o.cns||[]).forEach(c=>{const ts=c.refs.map(byName).filter(Boolean);if(!ts.length||c.off)return;const t=ts[0],off=c.d||[0,0,0];
  if(c.t==='Position'||c.t==='Pose')o.pos=t.pos.map((x,k)=>x+off[k]);if(c.t==='Orientation'||c.t==='Pose')o.rot=t.rot.slice();if(c.t==='Scaling'||c.t==='Pose')o.scl=t.scl.slice();
  // Curve (Path) and Curve (Param), measured in the original on an arc: the object sits on the curve, Path by percentage of its length (starts at 0),
  // Param by a 0-1 position; with Tangent on, X follows the curve. Here both go by length along the drawn curve.
  if((c.t==='Curve (Path)'||c.t==='Curve (Param)')&&t.v&&t.v.length>1&&t.kind!=='polymsh'){const W=world(t),P=ev(t).map(W),L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(...sub(P[i],P[i-1])));
   const fr=Math.max(0,Math.min(1,c.t==='Curve (Path)'?(c.perc||0)/100:(c.posu||0))),d=fr*L[L.length-1];let i=1;while(i<P.length-1&&L[i]<d)i++;const k2=(d-L[i-1])/((L[i]-L[i-1])||1);o.pos=P[i-1].map((x,k)=>x+(P[i][k]-x)*k2);
   if(c.tangent){const u1=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n)},vt=j=>j>0&&j<P.length-1?u1(sub(P[j+1],P[j-1])):P.length<3?u1(sub(P[1],P[0])):j===0?u1(u1(sub(P[1],P[0])).map((x,k)=>2*x-u1(sub(P[2],P[0]))[k])):u1(u1(sub(P[j],P[j-1])).map((x,k)=>2*x-u1(sub(P[j],P[j-2]))[k])),A=vt(i-1),B=vt(i),X=u1(A.map((x,k)=>x+(B[k]-x)*k2)),Yv=[-X[1]*X[0],1-X[1]*X[1],-X[1]*X[2]],yl=Math.hypot(...Yv);if(yl>1e-9){const Y=Yv.map(x=>x/yl),Z=[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]];o.rot=[Math.atan2(Y[2],Z[2]),-Math.asin(Math.max(-1,Math.min(1,X[2]))),Math.atan2(X[1],X[0])].map(x=>x*180/Math.PI)}}}
  if(c.t==='N Points')o.pos=[0,1,2].map(k=>ts.reduce((s,q)=>s+q.pos[k],0)/ts.length+off[k]);
  if(c.t==='2 Points'&&ts[1]){const k2=(c.perc==null?50:c.perc)/100;o.pos=t.pos.map((x,k)=>x+(ts[1].pos[k]-x)*k2)}
  if(c.t==='Symmetry'){o.pos=[-t.pos[0],t.pos[1],t.pos[2]];o.rot=[-t.rot[0],180-t.rot[1],-t.rot[2]];o.scl=t.scl.slice()}
  if(c.t==='Distance'){const d=o.pos.map((x,k)=>x-t.pos[k]),L=Math.hypot(...d);o.pos=L>1e-9?t.pos.map((x,k)=>x+d[k]/L*c.len):[t.pos[0]+c.len,t.pos[1],t.pos[2]]}
  if(c.t==='Bounding Volume'){const W=world(t),e=ev(t).map(W);if(e.length){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];e.forEach(p=>p.forEach((x,k)=>{lo[k]=Math.min(lo[k],x);hi[k]=Math.max(hi[k],x)}));const cen=lo.map((x,k)=>(x+hi[k])/2),ball=/^sphere/i.test(t.name),R=Math.max(...hi.map((x,k)=>x-lo[k]))/2,mode=c.mode,p=o.pos;if(!mode)return;
    if(ball){const d=p.map((x,k)=>x-cen[k]),L=Math.hypot(...d);if((mode==='Inside'&&L>R)||(mode==='Outside'&&L<R)||mode==='On Surface')o.pos=L>1e-9?cen.map((x,k)=>x+d[k]/L*R):[cen[0]+R,cen[1],cen[2]]}
    else{const inside=p.every((x,k)=>x>=lo[k]&&x<=hi[k]);if(mode==='Inside')o.pos=p.map((x,k)=>Math.max(lo[k],Math.min(hi[k],x)));else if(inside||mode==='On Surface'){const q=p.map((x,k)=>Math.max(lo[k],Math.min(hi[k],x)));let bk=0,bd=1e9,bv=0;for(let k=0;k<3;k++)[lo[k],hi[k]].forEach(v=>{const d=Math.abs(q[k]-v);if(d<bd){bd=d;bk=k;bv=v}});if(inside||mode==='On Surface'){q[bk]=bv;o.pos=q}}}}}
  // Bounding Plane, as the original works (kinecns.dll): a floor. Both bounding boxes are taken in the driver's own space; while the object's box is over the driver's
  // box (they overlap in the driver's X and Z) and its underside is below the driver's top, the object is lifted along the driver's Y until it rests on top. A driver
  // with no geometry (a null) does nothing.
  if(c.t==='Bounding Plane'&&t.v&&t.v.length){const bb=ps=>{const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];ps.forEach(q=>q.forEach((x,k)=>{lo[k]=Math.min(lo[k],x);hi[k]=Math.max(hi[k],x)}));return[lo,hi]},[dl,dh]=bb(ev(t)),W=world(o),
    [ol,oh]=bb((o.v&&o.v.length?ev(o):[[0,0,0]]).map(q=>toLocal(t,sub(W(q),t.pos))));if(ol[0]<=dh[0]&&dl[0]<=oh[0]&&ol[2]<=dh[2]&&dl[2]<=oh[2]&&ol[1]<dh[1]){const d=(dh[1]-ol[1])*t.scl[1],n=rotM(t)([0,1,0]);o.pos=o.pos.map((x,k)=>x+n[k]*d)}}
  const un3=v=>{const L=Math.hypot(...v);return L>1e-9?v.map(x=>x/L):null},cr3=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],eul=(X,Y)=>{const Z=cr3(X,Y);return[Math.atan2(Y[2],Z[2]),-Math.asin(Math.max(-1,Math.min(1,X[2]))),Math.atan2(X[1],X[0])].map(x=>x*180/Math.PI)};
  // Three Points (measured in the original): sits at the weighted centre; X points from there to the first driver, Y is the triangle's normal
  if(c.t==='3 Points'&&ts[2]){const w=[c.u==null?33.33:c.u,c.v==null?33.33:c.v,c.w==null?33.33:c.w],sw=(w[0]+w[1]+w[2])||1;o.pos=[0,1,2].map(k=>(ts[0].pos[k]*w[0]+ts[1].pos[k]*w[1]+ts[2].pos[k]*w[2])/sw);
   const X=un3(ts[0].pos.map((x,k)=>x-o.pos[k])),N=un3(cr3(ts[1].pos.map((x,k)=>x-ts[0].pos[k]),ts[2].pos.map((x,k)=>x-ts[0].pos[k])));if(X&&N){const Y=un3(N.map((x,k)=>x-X[k]*(N[0]*X[0]+N[1]*X[1]+N[2]*X[2])));if(Y)o.rot=eul(X,Y)}}
  // aiming: X at the driver. Up vector on: rolled so Y leans towards world Y. Off (Direction's start, measured in the original): the shortest turn that takes X there
  const aim=c.t==='Direction'?t.pos:c.t==='2 Points'&&ts[1]?ts[1].pos:null,up=c.up==null?c.t!=='Direction':c.up;
  if(aim){const X=un3(aim.map((x,k)=>x-(c.t==='2 Points'?t.pos[k]:o.pos[k])));if(X){let Y=null;
    const uo=c.upRef&&byName(c.upRef);if(up&&uo){const u=uo.pos.map((x,k)=>x-o.pos[k]),dd=u[0]*X[0]+u[1]*X[1]+u[2]*X[2];Y=un3(u.map((x,k)=>x-X[k]*dd))}
    if(up&&!Y)Y=un3([-X[1]*X[0],1-X[1]*X[1],-X[1]*X[2]]);
    if(!Y){const ax=un3([0,-X[2],X[1]]),co=X[0],si=Math.sqrt(Math.max(0,1-co*co));if(ax){const kv=cr3(ax,[0,1,0]),kd=ax[1];Y=un3([kv[0]*si+ax[0]*kd*(1-co),co+kv[1]*si+ax[1]*kd*(1-co),kv[2]*si+ax[2]*kd*(1-co)])}else Y=[0,co>0?1:-1,0]}
    if(Y)o.rot=eul(X,Y)}}})})}
function addCns(type,target){const o=sel;if(!o||!target||target===o)return;
 if(type==='Up-Vector'){const c=(o.cns||[]).filter(c=>c.t==='Direction'||c.t==='2 Points').pop();cnsPick=null;if(!c)return say(o.name+' has no Direction or 2 Points constraint to take an up vector');snap();c.up=true;c.upRef=target.name;applyCns();changed();return say('Up vector of '+o.name+' now points at '+target.name)}
 if(type==='Remove Constraint'){const n0=(o.cns||[]).length;cnsPick=null;snap();o.cns=(o.cns||[]).filter(c=>!c.refs.includes(target.name));changed();return say('Removed '+(n0-o.cns.length)+' constraint(s) between '+o.name+' and '+target.name)}
 if((type==='Curve (Path)'||type==='Curve (Param)')&&(target.kind==='polymsh'||!target.v||target.v.length<2)){return say('Click a curve')}
const last=(o.cns||[]).find(c=>c.t===type&&c.open);if(last){last.refs.push(target.name);if((type==='2 Points'&&last.refs.length>=2)||(type==='3 Points'&&last.refs.length>=3)){delete last.open;cnsPick=null}}
 else{snap();const c={t:type,refs:[target.name]};if(cnsOn()&&(type==='Position'||type==='Pose'))c.d=o.pos.map((x,k)=>x-target.pos[k]);if(type==='Distance')c.len=cnsOn()?Math.hypot(...o.pos.map((x,k)=>x-target.pos[k])):0;if(type==='2 Points'||type==='3 Points'||type==='N Points')c.open=true;else cnsPick=null;(o.cns=o.cns||[]).push(c)}
 applyCns();fields&&fields();changed();say(type+' constraint: '+o.name+' is driven by '+(o.cns[o.cns.length-1].refs.join(', '))+(cnsPick?'. Click the next object, or press Esc to finish':''))}
function cnsMenu(b){menuAt(b,['Position','Orientation','Direction',0,'Pose','Distance','Scaling','Symmetry',0,'Curve (Path)','Curve (Param)','Surface (Param)',0,'2 Points','3 Points','N Points',0,'Object to Cluster',0,'Pin Object into Position (Toggle)',0,'Up-Vector','Chain Up Vector','Chain Preferred Axis',0,'Bounding Volume','Bounding Plane',0,'Remove Constraint','Remove All Constraints',0,'Constraint Compensation','Child Transform Compensation',0,'Select Constraining Objects','Select Objects Constrained'],t=>{if(!need(0))return;
  if(/^(Surface \(Param\)|Object to Cluster|Pin Object|Chain )/.test(t))return say(t+': recorded only, not built yet');
  if(/Compensation$/.test(t)){const nm=t[0]==='C'&&t[1]==='o'?'CnsComp':'ChldComp',bt=[...document.querySelectorAll('#right button')].find(x=>x.textContent===nm);if(bt)bt.click();return}
  if(t==='Select Constraining Objects'){const l=[];sels.forEach(o=>(o.cns||[]).forEach(c=>c.refs.forEach(r=>{const q=byName(r);if(q&&!l.includes(q))l.push(q)})));if(!l.length)return say('The selection has no constraints');setSel(l);fields&&fields();changed();return say('Selected '+l.map(o=>o.name).join(', '))}
  if(t==='Select Objects Constrained'){const nm=sels.map(o=>o.name),l=objs.filter(o=>(o.cns||[]).some(c=>c.refs.some(r=>nm.includes(r))));if(!l.length)return say('Nothing is constrained to the selection');setSel(l);fields&&fields();changed();return say('Selected '+l.map(o=>o.name).join(', '))}
  if(t==='Remove All Constraints'){snap();let n=0;sels.forEach(o=>{n+=(o.cns||[]).length;delete o.cns});changed();return say('Removed '+n+' constraint(s)')}
  sels.forEach(o=>(o.cns||[]).forEach(c=>delete c.open));cnsPick=t;say(t+' constraint: click the object that will drive '+sel.name+' (Esc cancels)')})}
(()=>{const h=[...document.querySelectorAll('#right .h')].find(x=>x.textContent.includes('Constrain'));if(!h||!h.nextSibling)return;const b=document.createElement('button');b.textContent='Constrain ▾';b.title='Constraints';b.onclick=e=>{e.stopPropagation();cnsMenu(b)};h.nextSibling.prepend(b)})();
window.addEventListener('mousedown',e=>{if(!cnsPick||e.button!==0)return;const v=V.find(q=>q.c===e.target);if(!v)return;e.stopImmediatePropagation();e.preventDefault();const o=pickObj(v,e.offsetX,e.offsetY)||pickObjFace(v,e.offsetX,e.offsetY);if(o&&o!==sel)addCns(cnsPick,o);else say('Click the object that will drive '+(sel?sel.name:'the selection')+' (Esc cancels)')},true);
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&cnsPick){cnsPick=null;objs.forEach(o=>(o.cns||[]).forEach(c=>delete c.open));say('Constraint picking finished')}},true);
const _anim10=applyAnim;applyAnim=function(){_anim10();applyCns()};const _draw10=draw;draw=function(){if(objs.some(o=>o.cns&&o.cns.length))applyCns();return _draw10.apply(this,arguments)};
// ---------------------------------------------------------------- primitives: the original's factory sizes (decoded from the install's primitive presets)
// Cube 8, sphere radius 4, grid 8 x 8, torus 3 and 1, disc 2 and 4, circle 4, square 8 were already right. Corrected here:
// cylinder and cone radius 1 (height 4), the four regular solids radius 4, arc a quarter circle (0 to 90 degrees) of radius 4.
const _prim10=prim;prim=function(n,k){const before=new Set(objs),r=_prim10.apply(this,arguments),o=sel;if(!o||before.has(o)||!o.v)return r;const N=String(n),U=8,ring=(rad,y)=>[...Array(U).keys()].map(i=>{const a=i/U*2*Math.PI;return[rad*Math.cos(a),y,rad*Math.sin(a)]});
 const build=(rings,caps)=>{const v=[],f=[],st=[];rings.forEach(R=>{st.push(v.length);R.forEach(p=>v.push(p))});for(let q=0;q<rings.length-1;q++){const A=st[q],B=st[q+1],na=rings[q].length,nb=rings[q+1].length;
   for(let i=0;i<U;i++){const i2=(i+1)%U;if(na===1)f.push([A,B+i2,B+i]);else if(nb===1)f.push([A+i,A+i2,B]);else f.push([A+i,A+i2,B+i2,B+i])}}return{v,f}};
 let m=null;
 if(N==='Cylinder'&&k!=='surfmsh')m=build([[[0,-2,0]],ring(.5,-2),ring(1,-2),ring(1,0),ring(1,2),ring(.5,2),[[0,2,0]]]);
 else if(N==='Cone'&&k!=='surfmsh')m=build([[[0,-2,0]],ring(.5,-2),ring(1,-2),ring(.5,0),[[0,2,0]]]);
 else if(N==='Disc'&&k!=='surfmsh')m=build([...Array(9).keys()].map(q=>ring(2+q*.25,0)));
 else if(N==='Torus'&&k!=='surfmsh'){const v=[],f=[];for(let i=0;i<U;i++)for(let j=0;j<U;j++){const a=i/U*2*Math.PI,b=j/U*2*Math.PI,R=3+Math.cos(b);v.push([R*Math.cos(a),Math.sin(b),R*Math.sin(a)])}for(let i=0;i<U;i++)for(let j=0;j<U;j++){const i2=(i+1)%U,j2=(j+1)%U;f.push([i*U+j,i*U+j2,i2*U+j2,i2*U+j])}m={v,f}}
 if(m){o.v=m.v;o.f=m.f;if(o.grid)o.grid=null;if(typeof orient==='function')orient(o);dirty(o);changed()}
 else if(['Tetrahedron','Octahedron','Icosahedron','Dodecahedron'].includes(N)){const R=Math.max(...o.v.map(p=>Math.hypot(...p)))||1;o.v=o.v.map(p=>p.map(x=>x*4/R));dirty(o);changed()}
 else if(N==='Arc'&&o.f&&o.f.length===1){const mm=o.v.length;o.v=o.v.map((_,i)=>{const a=i/(mm-1)*Math.PI/2;return[4*Math.sin(a),4*Math.cos(a),0]});dirty(o);changed()}  // measured: in the XY plane, from (0,4,0) round to (4,0,0)
 // measured: curve primitives lie in the XY plane; the circle starts at (4,0,0) and runs towards -Y, the square starts at (-4,-4,0) and runs towards +Y
 else if(N==='Circle'&&o.kind!=='polymsh'&&o.f&&o.f.length===1&&o.v.every(p=>Math.abs(p[1])<1e-9)){o.v=o.v.map(p=>[p[0],-p[2],0]);dirty(o);changed()}
 else if(N==='Spiral'&&o.kind!=='polymsh'&&o.f&&o.f.length===1){const mm=o.v.length;o.v=o.v.map((_,i)=>{const t=i/(mm-1)*18,r=4-.125*t,a=t*33.75*Math.PI/180;return[r*Math.cos(a),r*Math.sin(a),.0625*t]});dirty(o);changed()}  // measured: 19 control points, each 33.75 degrees on, 0.125 closer in and 0.0625 further along Z than the last
 else if(N==='Square'&&o.kind!=='polymsh'&&o.v.length===4&&o.f&&o.f.length===1){o.v=[[-4,-4,0],[-4,4,0],[4,4,0],[4,-4,0]];o.f=[[0,1,2,3]];dirty(o);changed()}
 return r};
// ---------------------------------------------------------------- Bend: Deformation Center (seen on the original's property page): the object's own centre unless
// Use Bounding Box Center is ticked, plus an offset
(()=>{const D=DEFS.bend;if(!D)return;[['usebbox','Use Bounding Box Center',false],['offx','Offset X',0],['offy','Offset Y',0],['offz','Offset Z',0]].forEach(([id,name,v])=>{if(!D.params.find(p=>p.id===id))D.params.push(typeof v==='boolean'?{id,name,bool:true,v,stated:true}:{id,name,lo:-10,hi:10,v,stated:true})})})();
const _ap10b=applyOp;applyOp=function(op,V0,o){if(op.k!=='bend')return _ap10b(op,V0,o);const P=op.p;let c=[0,0,0];if(P.usebbox&&V0.length){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];V0.forEach(p=>p.forEach((x,k)=>{lo[k]=Math.min(lo[k],x);hi[k]=Math.max(hi[k],x)}));c=lo.map((x,k)=>(x+hi[k])/2)}
 c=c.map((x,k)=>x+(+P['off'+'xyz'[k]]||0));if(!c.some(x=>x))return _ap10b(op,V0,o);return _ap10b(op,V0.map(p=>p.map((x,k)=>x-c[k])),o).map(p=>p.map((x,k)=>x+c[k]))};
// ---------------------------------------------------------------- Polygon Reduction: measured in the original, Ratio 50 leaves half the points (sphere 58 -> 29).
// Here: edges are collapsed one at a time, cheapest first (the cost is how far the new point lies from the planes of the faces round it), until that
// point count is reached; triangle pairs that are nearly flat are then joined back into quads. The point count matches; which edges go does not.
function reduce10(o,ratio){const tgt=Math.max(4,Math.round(o.v.length*ratio/100)),V=o.v.map(p=>p.slice());let T=[];o.f.forEach(l=>{for(let i=1;i<l.length-1;i++)T.push([l[0],l[i],l[i+1]])});
 const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=t=>{const n=cr(sub(V[t[1]],V[t[0]]),sub(V[t[2]],V[t[0]])),L=Math.hypot(...n)||1;return n.map(x=>x/L)};
 let alive=V.length;const dead=new Set();
 while(alive>tgt){const Q=V.map(()=>new Float64Array(10)),inc=V.map(()=>[]);T.forEach((t,ti)=>{const n=nrm(t),d=-(n[0]*V[t[0]][0]+n[1]*V[t[0]][1]+n[2]*V[t[0]][2]),q=[n[0]*n[0],n[0]*n[1],n[0]*n[2],n[0]*d,n[1]*n[1],n[1]*n[2],n[1]*d,n[2]*n[2],n[2]*d,d*d];t.forEach(i=>{inc[i].push(ti);for(let k=0;k<10;k++)Q[i][k]+=q[k]})});
  const err=(q,p)=>q[0]*p[0]*p[0]+2*q[1]*p[0]*p[1]+2*q[2]*p[0]*p[2]+2*q[3]*p[0]+q[4]*p[1]*p[1]+2*q[5]*p[1]*p[2]+2*q[6]*p[1]+q[7]*p[2]*p[2]+2*q[8]*p[2]+q[9];
  const seen=new Set(),cand=[];T.forEach(t=>t.forEach((a,i)=>{const b=t[(i+1)%3],k=a<b?a+'_'+b:b+'_'+a;if(seen.has(k))return;seen.add(k);const q=Q[a].map((x,j)=>x+Q[b][j]),m=V[a].map((x,j)=>(x+V[b][j])/2);let best=m,e=err(q,m);[V[a],V[b]].forEach(p=>{const e2=err(q,p);if(e2<e-1e-12){e=e2;best=p}});cand.push([e+1e-6*Math.hypot(...sub(V[a],V[b])),a,b,best])}));
  cand.sort((x,y)=>x[0]-y[0]);let done=0;const touched=new Set(),batch=Math.max(1,Math.min(alive-tgt,Math.ceil((alive-tgt)/4)));
  for(const[,a,b,p]of cand){if(done>=batch)break;if(touched.has(a)||touched.has(b))continue;
   const na=new Set(),nb=new Set();inc[a].forEach(ti=>T[ti].forEach(i=>na.add(i)));inc[b].forEach(ti=>T[ti].forEach(i=>nb.add(i)));let common=0;na.forEach(i=>{if(i!==a&&i!==b&&nb.has(i))common++});if(common>2)continue;
   let flip=false;[...inc[a],...inc[b]].forEach(ti=>{const t=T[ti];if(t.includes(a)&&t.includes(b))return;const n0=nrm(t),sv=[V[a],V[b]];V[a]=p;V[b]=p;const n1=nrm(t);V[a]=sv[0];V[b]=sv[1];if(n0[0]*n1[0]+n0[1]*n1[1]+n0[2]*n1[2]<.2)flip=true});if(flip)continue;
   V[a]=p.slice();dead.add(b);[...na,...nb].forEach(i=>touched.add(i));T.forEach(t=>{for(let i=0;i<3;i++)if(t[i]===b)t[i]=a});done++;alive--}
  T=T.filter(t=>t[0]!==t[1]&&t[1]!==t[2]&&t[0]!==t[2]);if(!done)break}
 // join nearly-flat triangle pairs back into quads
 const E=new Map();T.forEach((t,ti)=>t.forEach((a,i)=>{const b=t[(i+1)%3];E.set(a+'_'+b,[ti,i])}));const used=new Set(),F=[],pairs=[];
 T.forEach((t,ti)=>t.forEach((a,i)=>{const b=t[(i+1)%3],o2=E.get(b+'_'+a);if(o2&&o2[0]>ti){const n0=nrm(t),n1=nrm(T[o2[0]]);pairs.push([-(n0[0]*n1[0]+n0[1]*n1[1]+n0[2]*n1[2]),ti,i,o2[0],o2[1]])}}));pairs.sort((x,y)=>x[0]-y[0]);
 pairs.forEach(([c,t1,i,t2,j])=>{if(-c<.9||used.has(t1)||used.has(t2))return;const A=T[t1],B=T[t2],q=[A[(i+2)%3],A[i],B[(j+2)%3],A[(i+1)%3]];const n=nrm(A);let ok=true;for(let k=0;k<4;k++){const x=cr(sub(V[q[(k+1)%4]],V[q[k]]),sub(V[q[(k+2)%4]],V[q[(k+1)%4]]));if(x[0]*n[0]+x[1]*n[1]+x[2]*n[2]<=1e-9)ok=false}if(!ok)return;used.add(t1);used.add(t2);F.push(q)});
 T.forEach((t,ti)=>{if(!used.has(ti))F.push(t)});const map=new Map(),v2=[];F.forEach(l=>l.forEach(i=>{if(!map.has(i)){map.set(i,v2.length);v2.push(V[i])}}));o.v=v2;o.f=F.map(l=>l.map(i=>map.get(i)))}
POLY['polygon reduction']=()=>meshOp('Reduced to half the points (Ratio 50)',o=>reduce10(o,50));

// command-line settings for the curve constraints (the original keeps these as Percentage / U Value / Tangent on the constraint's page)
const _run10=run;run=function(text){const m=String(text).trim().match(/^Set(PathPercentage|CurveU|PathTangent)\s*\(?\s*"?([-\w.]+)"?/i);if(!m)return _run10.apply(this,arguments);let n=0;const w=m[1].toLowerCase();snap();
 sels.forEach(o=>(o.cns||[]).forEach(c=>{if(c.t==='Curve (Path)'&&w==='pathpercentage'){c.perc=+m[2]||0;n++}if(c.t==='Curve (Param)'&&w==='curveu'){c.posu=+m[2]||0;n++}if(/^Curve/.test(c.t)&&w==='pathtangent'){c.tangent=/on|true|1/i.test(m[2]);n++}}));applyCns();changed();return say(m[1]+' set on '+n+' constraint(s) of the selection')};
{const _cm10=cnsMenu;cnsMenu=function(b){_cm10(b);const p=pops[0];if(p&&p.getBoundingClientRect().top<0)p.style.top='0px'}}
