// ---------------------------------------------------------------- engine20: transform reference modes, parenting, component transforms
// Measured in Softimage 2015 (results3 xform.* / xformcomp.*):
//  * An object's pos/rot/scl are LOCAL (relative to its parent). The global transform is not the plain matrix product: Softimage keeps it free of shear.
//    global scaling = local scaling x parent's global scaling (per axis), global rotation = parent's global rotation then the local rotation,
//    global position = the parent's full global transform applied to the local position (so a parent's non-uniform scaling stretches positions,
//    never the child's shape through its rotation). Points are drawn with that shear-free global transform.
//  * ParentObj keeps the child where it is (global unchanged) and works the local values out from the parent.
//  * Translate/Rotate/Scale "name", x, y, z, siRelative|siAbsolute, siGlobal|siLocal|siParent|siView:
//      Translate  Global/View: rel adds to the global position, abs sets it.  Local: rel moves along the object's own (global) axes, unscaled;
//                 abs sets the local position.  Parent: rel moves along the parent's (global) axes, unscaled by the parent's scaling (measured: a
//                 parent scaled 2 in Y gives +1 local Y for a move of 2); abs sets the local position.
//      Rotate     Global/View: rel turns about the world axes (new global = delta * old global), abs sets the global rotation.
//                 Local: rel turns about the object's own axes (old * delta), abs sets the local rotation.  Parent: rel turns about the parent's axes
//                 (delta * old local), abs sets the local rotation.  The object turns about its own centre.
//      Scale      rel multiplies the local scaling per axis in every mode.  abs Global/View sets the global scaling, Local/Parent the local one.
//    siView in a script (no view under the mouse) gave exactly the siGlobal results: the axes used were the world axes (X right, Y up, Z towards the
//    viewer: the Front view's camera axes). Here a script's siView therefore uses the world axes; the View button with the mouse uses the view dragged in.
//  * Components ("obj.pnt[..]", ".poly[..]", ".edge[..]", 7th argument siObj): siLocal uses the components' own frame (Y = average normal,
//    X = first edge of the polygons laid flat against it, Z = X x Y) about the components' centre; siGlobal uses the world axes about the object's centre
//    (siObj; siCOG would use the components' centre).
const R20=r=>{const[a,b,c]=r.map(x=>x*Math.PI/180),ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cc=Math.cos(c),sc=Math.sin(c);
 return[[cc*cb,cc*sb*sa-sc*ca,cc*sb*ca+sc*sa],[sc*cb,sc*sb*sa+cc*ca,sc*sb*ca-cc*sa],[-sb,cb*sa,cb*ca]]};
const I20=()=>[[1,0,0],[0,1,0],[0,0,1]];
const mm20=(A,B)=>A.map((r,i)=>[0,1,2].map(j=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j]));
const tr20=A=>[0,1,2].map(i=>[0,1,2].map(j=>A[j][i]));
const mv20=(M,p)=>M.map(r=>r[0]*p[0]+r[1]*p[1]+r[2]*p[2]);
const col20=(M,k)=>[M[0][k],M[1][k],M[2][k]];
const fromCols20=(x,y,z)=>[[x[0],y[0],z[0]],[x[1],y[1],z[1]],[x[2],y[2],z[2]]];
const cl20=x=>Math.abs(x)<1e-12?0:x;
function eul20(M,prev){const sb=Math.max(-1,Math.min(1,-M[2][0])),b=Math.asin(sb);let a,c;
 if(Math.abs(Math.cos(b))>1e-7){a=Math.atan2(M[2][1],M[2][2]);c=Math.atan2(M[1][0],M[0][0])}else{a=0;c=Math.atan2(-M[0][1],M[1][1])}
 return[a,b,c].map(x=>cl20(x*180/Math.PI))}
// axis-angle rotation matrix (degrees) about a unit axis
function aa20(ax,deg){const L=Math.hypot(...ax)||1,[x,y,z]=ax.map(q=>q/L),t=deg*Math.PI/180,c=Math.cos(t),s=Math.sin(t),k=1-c;
 return[[c+x*x*k,x*y*k-z*s,x*z*k+y*s],[y*x*k+z*s,c+y*y*k,y*z*k-x*s],[z*x*k-y*s,z*y*k+x*s,c+z*z*k]]}
const par20=o=>o&&o.parent?objs.find(x=>x.name===o.parent&&x!==o):null;
// shear-free global transform {pos, M (rotation matrix), scl}
function gx20(o,d=0){const p=d<20?par20(o):null,M=R20(o.rot);if(!p)return{pos:o.pos.slice(),M,scl:o.scl.slice()};
 const P=gx20(p,d+1);return{pos:mv20(P.M,o.pos.map((x,k)=>x*P.scl[k])).map((x,k)=>x+P.pos[k]),M:mm20(P.M,M),scl:o.scl.map((x,k)=>x*P.scl[k])}}
const pgx20=o=>{const p=par20(o);return p?gx20(p):{pos:[0,0,0],M:I20(),scl:[1,1,1]}};
const dv20=(a,b)=>Math.abs(b)<1e-12?a:a/b;
// set any of the global pos / rotation matrix / scaling; the local values are worked out from the parent
function setG20(o,g){const P=pgx20(o);
 if(g.pos)o.pos=mv20(tr20(P.M),g.pos.map((x,k)=>x-P.pos[k])).map((x,k)=>cl20(dv20(x,P.scl[k])));
 if(g.M)o.rot=eul20(mm20(tr20(P.M),g.M),o.rot);
 if(g.scl)o.scl=g.scl.map((x,k)=>dv20(x,P.scl[k]))}
world=function(o){const G=gx20(o);return p=>{const q=mv20(G.M,[p[0]*G.scl[0],p[1]*G.scl[1],p[2]*G.scl[2]]);return[q[0]+G.pos[0],q[1]+G.pos[1],q[2]+G.pos[2]]}};
// world point -> object space
const unworld20=o=>{const G=gx20(o),T=tr20(G.M);return w=>mv20(T,w.map((x,k)=>x-G.pos[k])).map((x,k)=>dv20(x,G.scl[k]))};
// global and local values as the original reports them (Kinematics.Global / .Local)
function xf20(o){if(typeof o==='string')o=objs.find(q=>q.name.toLowerCase()===o.toLowerCase());if(!o)return null;const G=gx20(o);
 return{g:[...G.pos,...eul20(G.M),...G.scl],l:[...o.pos,...o.rot,...o.scl]}}
// make c a child of p, keeping it where it is
function parent20(c,p){if(!c||c===p)return false;for(let q=p,i=0;q&&i<50;q=par20(q),i++)if(q===c)return false;const G=gx20(c);c.parent=p?p.name:null;if(!p)delete c.parent;setG20(c,G);return true}

// ---------------------------------------------------------------- object transforms by reference mode
const REF20={siglobal:'Global',silocal:'Local',siparent:'Par',siview:'View',siobjctr:'Local',global:'Global',local:'Local',par:'Par',parent:'Par',view:'View'};
function xformObj20(o,op,v,abs,ref){const G=gx20(o),fill=(cur)=>v.map((x,k)=>x==null?cur[k]:x),glob=ref==='Global'||ref==='View'||ref==='Ref'||ref==='Plane';
 if(op==='translate'){const d=v.map(x=>x==null?0:x);
  if(glob)setG20(o,{pos:abs?fill(G.pos):G.pos.map((x,k)=>x+d[k])});
  else if(!abs){const w=mv20(ref==='Local'?G.M:pgx20(o).M,d);setG20(o,{pos:G.pos.map((x,k)=>x+w[k])})}
  else o.pos=abs?fill(o.pos):o.pos.map((x,k)=>x+d[k])}
 else if(op==='rotate'){const Rd=R20(abs?fill(glob?eul20(G.M):o.rot):v.map(x=>x==null?0:x));
  if(glob)setG20(o,{M:abs?Rd:mm20(Rd,G.M)});
  else if(abs)o.rot=eul20(Rd);
  else o.rot=eul20(ref==='Local'?mm20(R20(o.rot),Rd):mm20(Rd,R20(o.rot)),o.rot)}
 else{if(!abs)o.scl=o.scl.map((x,k)=>x*(v[k]==null?1:v[k]));else if(glob)setG20(o,{scl:fill(G.scl)});else o.scl=fill(o.scl)}}

// ---------------------------------------------------------------- component frames and transforms
const nrm20=(P,l)=>{const q=[0,0,0];for(let i=0;i<l.length;i++){const a=P[l[i]],b=P[l[(i+1)%l.length]];q[0]+=(a[1]-b[1])*(a[2]+b[2]);q[1]+=(a[2]-b[2])*(a[0]+b[0]);q[2]+=(a[0]-b[0])*(a[1]+b[1])}return q};
const un20=a=>{const L=Math.hypot(...a);return L>1e-12?a.map(x=>x/L):[0,0,0]};
const dot20=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs20=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// frame (columns X, Y, Z, in world) of a component selection: Y = average normal of its polygons, X = their first edges (edges: the edges themselves)
// laid flat against Y, Z = X x Y
function cframe20(o,P,type,ids){const f=o.f||[];let faces,xs;
 if(type==='poly'){faces=ids.filter(i=>f[i]);xs=faces.map(i=>un20(P[f[i][1]].map((x,k)=>x-P[f[i][0]][k])))}
 else if(type==='edge'){const E=edges(o),es=ids.map(i=>E[i]).filter(Boolean),ks=new Set(es.map(([a,b])=>a<b?a+'_'+b:b+'_'+a));
  faces=f.map((l,i)=>l.some((a,j)=>{const b=l[(j+1)%l.length];return ks.has(a<b?a+'_'+b:b+'_'+a)})?i:-1).filter(i=>i>=0);xs=es.map(([a,b])=>un20(P[b].map((x,k)=>x-P[a][k])))}
 else{const s=new Set(ids);faces=f.map((l,i)=>l.some(a=>s.has(a))?i:-1).filter(i=>i>=0);xs=faces.map(i=>un20(P[f[i][1]].map((x,k)=>x-P[f[i][0]][k])))}
 let N=un20(faces.map(i=>nrm20(P,f[i])).reduce((s,q)=>s.map((x,k)=>x+q[k]),[0,0,0]));if(Math.hypot(...N)<.5)N=[0,1,0];
 let x=xs.reduce((s,q)=>s.map((v,k)=>v+q[k]),[0,0,0]);x=x.map((v,k)=>v-N[k]*dot20(x,N));
 if(Math.hypot(...x)<1e-6){x=Math.abs(N[0])<.9?[1,0,0]:[0,0,1];x=x.map((v,k)=>v-N[k]*dot20(x,N))}x=un20(x);return fromCols20(x,N,crs20(x,N))}
function cpts20(o,type,ids){const s=new Set();if(type==='pnt')ids.forEach(i=>{if(o.v[i])s.add(i)});else if(type==='edge'){const E=edges(o);ids.forEach(i=>{const e=E[i];if(e){s.add(e[0]);s.add(e[1])}})}
 else ids.forEach(i=>(o.f[i]||[]).forEach(j=>s.add(j)));return s}
// opts: {abs, ref, center:'obj'|'cog'}; weights w(i) optional (proportional)
function xformComp20(o,type,ids,op,v,opts){const pts=[...cpts20(o,type,ids)];if(!pts.length)return 0;const W=world(o),UW=unworld20(o),P=o.v.map(W),G=gx20(o);
 const c=[0,1,2].map(k=>pts.reduce((s,i)=>s+P[i][k],0)/pts.length),ref=opts.ref;
 const F=ref==='Local'?cframe20(o,P,type,ids):ref==='Par'?G.M:I20(),piv=ref==='Local'||opts.center==='cog'?c:G.pos,FT=tr20(F);
 let fn;
 if(op==='translate'){let d;if(opts.abs){const tgt=v.map((x,k)=>x==null?(ref==='Global'||ref==='View'?c[k]:UW(c)[k]):x);d=ref==='Global'||ref==='View'?tgt.map((x,k)=>x-c[k]):sub20(W(tgt),c)}
  else d=mv20(F,v.map(x=>x==null?0:x));fn=w=>w.map((x,k)=>x+d[k])}
 else{const L=op==='rotate'?R20(v.map(x=>x==null?0:x)):[[v[0]??1,0,0],[0,v[1]??1,0],[0,0,v[2]??1]],A=mm20(F,mm20(L,FT));fn=w=>mv20(A,w.map((x,k)=>x-piv[k])).map((x,k)=>x+piv[k])}
 pts.forEach(i=>{o.v[i]=UW(fn(P[i])).map(cl20)});dirty(o);return pts.length}
const sub20=(a,b)=>a.map((x,k)=>x-b[k]);

// ---------------------------------------------------------------- command line
function args20(t){const out=[];let cur='',q=false,br=0;for(const ch of t){if(ch==='"'){q=!q;cur+=ch;continue}if(!q&&ch==='('&&!out.length&&!cur.trim()){continue}
  if(!q&&ch===','){out.push(cur.trim());cur='';continue}cur+=ch}out.push(cur.trim());return out.map(s=>s.replace(/\)\s*$/,'').trim())}
function idx20(s){const r=[];String(s).split(',').forEach(p=>{p=p.trim();if(!p)return;const m=p.match(/^(\d+)\s*-\s*(\d+)$/);if(m){for(let i=+m[1];i<=+m[2];i++)r.push(i)}else if(/^\d+$/.test(p))r.push(+p)});return r}
function targets20(name){const T=[];if(!name)return null;
 // split on commas outside brackets
 const parts=[];let cur='',d=0;for(const ch of name){if(ch==='[')d++;if(ch===']')d--;if(ch===','&&!d){parts.push(cur);cur='';continue}cur+=ch}parts.push(cur);
 for(let p of parts){p=p.trim();if(!p)continue;const m=p.match(/^(.*?)\.(pnt|point|poly|polygon|edge)\[(.*)\]$/i),n=m?m[1]:p,o=objs.find(q=>q.name.toLowerCase()===n.toLowerCase());if(!o)return{err:n};
  T.push(m?{o,type:{pnt:'pnt',point:'pnt',poly:'poly',polygon:'poly',edge:'edge'}[m[2].toLowerCase()],ids:idx20(m[3])}:{o})}return T}
function xformCmd20(w,t){const A=args20(t.replace(/^\s*\w+\s*/,'')),name=(A[0]||'').replace(/^"|"$/g,''),num=s=>{s=(s||'').trim();return s===''||!/^[-+]?(\d|\.\d)/.test(s)?null:+s};
 const v=[num(A[1]),num(A[2]),num(A[3])],flags=A.slice(4).map(s=>s.toLowerCase().replace(/[^a-z]/g,''));
 const abs=flags[0]==='siabsolute'||(flags.includes('siabsolute')),ref=REF20[flags[1]]||'Global',center=flags.includes('sicog')?'cog':'obj';
 let T=targets20(name);if(T&&T.err)return say(w[0].toUpperCase()+w.slice(1)+': no object named '+T.err);
 if(!T||!T.length){if(!sels.length)return say(w+': needs a selection or a name, e.g. Translate "cube", 1, 0, 0, siRelative, siGlobal');
  T=comp!=='object'&&cs.size&&sel?[{o:sel,type:{point:'pnt',edge:'edge',polygon:'poly'}[comp],ids:[...cs]}]:sels.map(o=>({o}))}
 if(v.every(x=>x==null))return say(w+': three numbers are needed, e.g. '+w+' "cube", 1, 2, 3');
 snap();const objT=T.filter(q=>!q.type).map(q=>q.o);
 if(center==='cog'&&objT.length>1&&!abs&&w!=='translate'){const cc=[0,1,2].map(k=>objT.reduce((s,o)=>s+gx20(o).pos[k],0)/objT.length);
  objT.forEach(o=>{const G=gx20(o),off=sub20(G.pos,cc);let np;if(w==='rotate')np=mv20(R20(v.map(x=>x||0)),off);else np=off.map((x,k)=>x*(v[k]??1));setG20(o,{pos:np.map((x,k)=>x+cc[k])})})}
 T.forEach(q=>{if(q.type)xformComp20(q.o,q.type,q.ids,w,v,{abs,ref,center});else xformObj20(q.o,w,v,abs,ref)});
 if(!T.some(q=>q.type))setSel(objT);changed();return say(t)}
{const _run20=run;run=function(text){const t=String(text).trim(),w=(t.match(/^\w+/)||[''])[0].toLowerCase();
 if(w==='translate'||w==='rotate'||w==='scale')return xformCmd20(w,t);
 if(w==='parentobj'){const A=args20(t.replace(/^\s*\w+\s*/,'')).map(s=>s.replace(/^"|"$/g,'').trim()),p=A[0]?objs.find(q=>q.name.toLowerCase()===A[0].toLowerCase()):sel;
  if(!p)return say('ParentObj: no object named '+A[0]);const kidsN=A.slice(1).join(',').split(',').map(s=>s.trim()).filter(Boolean),K=kidsN.length?kidsN.map(n=>objs.find(q=>q.name.toLowerCase()===n.toLowerCase())):sels.filter(o=>o!==p);
  if(K.some(k=>!k))return say('ParentObj: no object named '+kidsN[K.indexOf(undefined)]);snap();const ok=K.filter(k=>parent20(k,p));changed();return say(ok.length?ok.map(k=>k.name).join(', ')+' now child of '+p.name+' (kept in place)':'ParentObj: nothing to parent')}
 if(w==='cutobj'){const A=args20(t.replace(/^\s*\w+\s*/,'')).map(s=>s.replace(/^"|"$/g,'').trim()).filter(Boolean),K=A.length?A.join(',').split(',').map(n=>objs.find(q=>q.name.toLowerCase()===n.trim().toLowerCase())).filter(Boolean):sels;
  const c=K.filter(o=>par20(o));if(!c.length)return say('CutObj: nothing has a parent to cut from');snap();c.forEach(o=>parent20(o,null));changed();return say('Cut '+c.map(o=>o.name).join(', ')+' from the parent (kept in place)')}
 return _run20.apply(this,arguments)}}

// ---------------------------------------------------------------- panel: Global / Local / View / Par / Ref / Plane, drag tools, handles, fields
// world axes (columns) of the reference in use, for an object or for the selected components
function axes20(ref,o,view){if(!o)return I20();if(ref==='Local'){if(comp!=='object'&&cs.size){const W=world(o);return cframe20(o,o.v.map(W),{point:'pnt',edge:'edge',polygon:'poly'}[comp],[...cs])}return gx20(o).M}
 if(ref==='Par')return pgx20(o).M;
 if(ref==='View'&&view&&lock==null){const pr=proj(view,view.c.clientWidth,view.c.clientHeight),r=un20(pr.right),u=un20(pr.up);return fromCols20(r,u,crs20(r,u))}
 return I20()}
// a drag in world units -> the move allowed by the reference and the X/Y/Z switches
frameDelta=function(o,wd,view){const ref=refNow();if(ref==='View'&&lock==null)return wd;const m=axm.slice();if((ref==='Plane'||ref==='Ref')&&lock==null)m[1]=0;
 const F=axes20(ref==='View'?'Global':ref,o,view);return[0,1,2].reduce((s,k)=>{const a=col20(F,k),d=dot20(wd,a)*m[k];return s.map((x,i)=>x+a[i]*d)},[0,0,0])};
{const _mm20=window.onmousemove;window.onmousemove=function(e){
 if(!drag||drag.orbit||!sel||!['t','r','s'].includes(tool))return _mm20.call(this,e);
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;const v=drag.v,pr=proj(v,v.c.clientWidth,v.c.clientHeight);
 const wd=[0,1,2].map(k=>(pr.right[k]*dx-pr.up[k]*dy)*pr.k);if(!drag.snapped){snap();drag.snapped=1}
 const ref=refNow(),single=axm.reduce((s,x)=>s+x,0)===1,ang=dx*.6,ids=comp!=='object'?cverts():new Set();
 // rotation axis (world): one axis of the reference, or the view direction in View mode with no axis picked
 const rAxis=o=>{if(ref==='View'&&lock==null){const r=un20(pr.right),u=un20(pr.up);return crs20(r,u)}const F=axes20(ref,o,v),k=single?axm.indexOf(1):pr.axis;return col20(F,k)};
 if(ids.size){const o=sel,W=world(o),UW=unworld20(o),c=[0,1,2].map(k=>[...ids].reduce((s,i)=>s+W(o.v[i])[k],0)/ids.size);let A;
  if(tool==='t'){const d=frameDelta(o,wd,v),dl=sub20(UW(d),UW([0,0,0]));spread(o,ids,(p,w)=>[p[0]+dl[0]*w,p[1]+dl[1]*w,p[2]+dl[2]*w])}
  else{const ax=tool==='r'?rAxis(o):null,F=tool==='s'?axes20(ref==='View'?'Global':ref,o,v):null,k=1+dx*.01;
   spread(o,ids,(p,w)=>{const q=sub20(W(p),c);let r;if(tool==='r')r=mv20(aa20(ax,ang*w),q);else{const L=[[axm[0]?1+(k-1)*w:1,0,0],[0,axm[1]?1+(k-1)*w:1,0],[0,0,axm[2]?1+(k-1)*w:1]];r=mv20(mm20(F,mm20(L,tr20(F))),q)}return UW(r.map((x,i)=>x+c[i]))})}
  dirty(o);fields();draw();return}
 const cog=on('COG')&&sels.length>1,cc=[0,1,2].map(k=>sels.reduce((s,o)=>s+gx20(o).pos[k],0)/sels.length);
 sels.forEach(o=>{const G=gx20(o),kidG=on('ChldComp')?kids(o).map(c=>[c,gx20(c)]):[];
  if(tool==='t'){const d=frameDelta(o,wd,v);setG20(o,{pos:G.pos.map((x,k)=>x+d[k])});if(on('Center')){const l=sub20(UW0(o,d),UW0(o,[0,0,0]));o.v=o.v.map(p=>[p[0]-l[0],p[1]-l[1],p[2]-l[2]]);dirty(o)}}
  else if(tool==='r'){const Rd=aa20(rAxis(o),ang);if(ref==='Par'){o.rot=eul20(mm20(tr20(pgx20(o).M),mm20(Rd,G.M)),o.rot)}else setG20(o,{M:mm20(Rd,G.M)});if(cog)setG20(o,{pos:mv20(Rd,sub20(G.pos,cc)).map((x,k)=>x+cc[k])})}
  else{const k=1+dx*.01;o.scl=o.scl.map((x,i)=>axm[i]?Math.max(.01,x*k):x);if(cog)setG20(o,{pos:G.pos.map((x,i)=>cc[i]+(x-cc[i])*k)})}
  kidG.forEach(([c,g])=>setG20(c,g))});fields();draw()}}
const UW0=(o,w)=>unworld20(o)(w);
// handles follow the reference: Local = the object's (or components') own axes, Par = the parent's axes, View = the view's axes
{const _h20=handles;handles=function(v){if(!sel||!['t','r','s'].includes(tool))return null;const ref=refNow();if(ref==='Global'||ref==='Ref'||ref==='Plane')return _h20(v);
 const F=axes20(ref,sel,v),R=q=>mv20(F,q),p=pivot(),w=v.c.clientWidth,h=v.c.clientHeight,{P}=proj(v,w,h),c=P(p);if(!c)return null;const ends=[],px=[0,0,0];
 for(let k=0;k<3;k++){const a=R([k===0?1:0,k===1?1:0,k===2?1:0]),q=P(p.map((x,i)=>x+a[i]));if(!q){ends.push(null);continue}const d=[q[0]-c[0],q[1]-c[1]],L=Math.hypot(...d);ends.push(L<1e-3?null:[c[0]+d[0]/L*58,c[1]+d[1]/L*58]);px[k]=L}
 let rings=null;if(tool==='r'){const rw=58/Math.max(...px,1e-6);rings=[0,1,2].map(k=>{const u=R([k===2?1:0,k===0?1:0,k===1?1:0]),w2=R([k===1?1:0,k===2?1:0,k===0?1:0]),pts=[];for(let i=0;i<=40;i++){const t=i/40*TAU,q=P(p.map((x,j)=>x+(u[j]*Math.cos(t)+w2[j]*Math.sin(t))*rw));if(q)pts.push(q)}return pts})}return{c,ends,rings}}}
// the transform fields show (and set) global values in Global / View / Ref / Plane mode and local values (relative to the parent) in Local / Par mode
const fieldsLocal20=()=>['Local','Par'].includes(refNow());
{const _f20=fields;fields=function(){_f20();if(!sel||fieldsLocal20())return;const x=xf20(sel).g,ord=[6,7,8,3,4,5,0,1,2];XF.forEach((f,i)=>{if(document.activeElement!==f)f.value=fmt(x[ord[i]])})}
 XF.forEach((f,i)=>f.onchange=()=>{if(!sel)return;const x=parseFloat(f.value);if(isNaN(x))return fields();snap();const key=['scl','rot','pos'][i/3|0],k=i%3;
  if(fieldsLocal20())sel[key][k]=x;else{const G=gx20(sel);if(key==='pos'){G.pos[k]=x;setG20(sel,{pos:G.pos})}else if(key==='rot'){const e=eul20(G.M);e[k]=x;setG20(sel,{M:R20(e)})}else{G.scl[k]=x;setG20(sel,{scl:G.scl})}}changed()});
 document.querySelectorAll('[data-grp=ref]').forEach(b=>b.addEventListener('click',()=>setTimeout(()=>{fields();draw()},0)))}
// Parent button picking and Cut keep the child where it is
window.addEventListener('mouseup',e=>{if(picking!=='parent'||!drag||drag.moved>=4||e.button!==0)return;const d=drag,r=d.v.c.getBoundingClientRect(),o=pickObj(d.v,e.clientX-r.left,e.clientY-r.top);
 drag=null;if(o&&o!==sel&&sel){snap();if(parent20(o,sel)){changed();say(o.name+' is now a child of '+sel.name+' (kept in place). Pick another, or press Esc')}else say(o.name+' cannot be a child of '+sel.name+' (it is above it)')}else say('Pick an object to make it a child of '+(sel?sel.name:'the selection'))},true);
$('#right')&&$('#right').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.textContent!=='Cut')return;e.stopImmediatePropagation();const c=sels.filter(o=>par20(o));if(!c.length)return say('The selection has no parent to cut from');snap();c.forEach(o=>parent20(o,null));changed();say('Cut '+c.map(o=>o.name).join(', ')+' from the parent (kept in place)')},true);
