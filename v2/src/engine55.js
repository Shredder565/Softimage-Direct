
// ================================================================ engine55.js: user normals per sample; knot-level curve edits (hand-written)
const E55={};

// ---------------------------------------------------------------- 1. User normals kept per SAMPLE (polygon corner), as Softimage keeps them
// Measured (softimage-results7b m27.unrm.*: cube, CreateUserNormals on the object, then the command on cube.pnt[0,1]; the property printed element by
// element). Softimage's user normal property sits on a sample cluster: one normal per polygon corner, samples numbered polygon by polygon, corner by
// corner. CreateUserNormals on the object stores the normals the cube is drawn with: the cube's corners are split by the 60 degree discontinuity
// angle, so each of the 24 samples holds its own polygon's normal. On the samples of the chosen points:
//   Average, Vertex  : the normalised average of the point's surrounding polygon normals (cube corner: +-0.5774 each axis);
//   Polygon          : the sample's own polygon normal;  Invert: negated;  Normalize: made unit length;
//   Reset            : back to the computed (drawn) normal;  User (CreateUserNormals): the computed normal;
//   Auto (RemoveUserNormals): those samples leave the cluster: the cluster keeps n - k elements, the kept ones that sat past the new end move, in
//                      order, into the freed places (24 -> 18: elements 0,3,4,5,8,12 then hold samples 18..23);
//   Copy / Paste     : Copy takes the first sample of the first chosen point; Paste writes it to every sample of the chosen points.
// Was (engine6): one normal per point. Not measured: Average and Vertex told apart (here Average averages the samples' current user normals and
// Vertex the polygon normals; equal on the measured cube), commands on points whose samples left the cluster (setting commands add them back at
// the end; Invert / Normalize / Reset skip them), CreateUserNormals on a part when the object has none (here: the whole object gets the cluster).
// Stored as o.uns34 (normals, cluster element order), o.unsIx55 (sample index of each element), o.unsSig55 (topology the samples belong to).
E55.sig=o=>o.f.map(l=>l.join(',')).join('|');
E55.samples=o=>{const S=[];o.f.forEach((l,fi)=>l.forEach((p,c)=>S.push({f:fi,c,p})));return S};
E55.unit=v=>{const l=Math.hypot(...v);return l>1e-12?v.map(x=>x/l):v.slice()};
E55.autoS=function(o,ang){const cosA=Math.cos((ang==null?60:ang)*Math.PI/180),FN=o.f.map(l=>l.length>=3?faceN(o.v,l):[0,0,0]),around=o.v.map(()=>[]);
 o.f.forEach((l,fi)=>l.forEach(p=>around[p].push(fi)));
 return E55.samples(o).map(s=>{const n0=FN[s.f],acc=[0,0,0];around[s.p].forEach(g=>{const n=FN[g];if(n[0]*n0[0]+n[1]*n0[1]+n[2]*n0[2]>=cosA-1e-9)for(let k=0;k<3;k++)acc[k]+=n[k]});return E55.unit(acc)})};
E55.vertexN=function(o,p){const acc=[0,0,0];o.f.forEach(l=>{if(l.length>=3&&l.includes(p)){const n=faceN(o.v,l);for(let k=0;k<3;k++)acc[k]+=n[k]}});return E55.unit(acc)};
E55.store=function(o){if(!o||!o.uns34||!o.unsIx55)return null;if(o.unsSig55!==E55.sig(o)){delete o.uns34;delete o.unsIx55;delete o.unsSig55;return null}return{ix:o.unsIx55,n:o.uns34}};
E55.create=function(o){const A=E55.autoS(o);o.uns34=A.map(n=>n.slice());o.unsIx55=A.map((_,i)=>i);o.unsSig55=E55.sig(o);return E55.store(o)};
// the samples the selection names: chosen points' corners, chosen polygons' corners, chosen edges' points' corners; the whole object otherwise
E55.chosen=function(o){const S=E55.samples(o);if(sel!==o||!cs||!cs.size||comp==='object')return{S,ids:S.map((_,i)=>i),pts:o.v.map((_,i)=>i)};
 let pts=null;if(comp==='point')pts=[...cs];else if(comp==='edge'){const E=edges(o),q=new Set();[...cs].forEach(i=>{const e=E[i];if(e){q.add(e[0]);q.add(e[1])}});pts=[...q]}
 if(comp==='polygon'){const F=new Set(cs);return{S,ids:S.map((s,i)=>F.has(s.f)?i:-1).filter(i=>i>=0),pts:[...new Set(S.filter(s=>F.has(s.f)).map(s=>s.p))]}}
 const P=new Set(pts||[]);return{S,ids:S.map((s,i)=>P.has(s.p)?i:-1).filter(i=>i>=0),pts:[...P].sort((a,b)=>a-b)}};
E55.removeElems=function(st,drop){const D=new Set(drop),L=st.ix.length,keepN=L-st.ix.filter(s=>D.has(s)).length;
 const holes=[],tail=[];st.ix.forEach((s,k)=>{if(D.has(s)){if(k<keepN)holes.push(k)}else if(k>=keepN)tail.push(k)});
 const ix=st.ix.slice(0,keepN),n=st.n.slice(0,keepN);holes.forEach((h,j)=>{ix[h]=st.ix[tail[j]];n[h]=st.n[tail[j]]});return{ix,n}};
E55.unCmd=function(name,label){const o=sel;if(!o||o.kind!=='polymsh'||!o.f.length)return say(label+': select a polygon mesh');
 const n=String(name).toLowerCase(),C=E55.chosen(o),A=E55.autoS(o);
 const write=(f,add)=>{snap();const st=E55.store(o)||E55.create(o),where=new Map(st.ix.map((s,k)=>[s,k]));C.ids.forEach(s=>{const v=f(s,where.has(s)?st.n[where.get(s)]:A[s]);if(!v)return;
   if(where.has(s))st.n[where.get(s)]=v;else if(add){st.ix.push(s);st.n.push(v);where.set(s,st.ix.length-1)}});o.uns34=st.n;o.unsIx55=st.ix;o.unsSig55=E55.sig(o);draw();
  say(label+': user normals set on '+C.ids.length+' sample(s) of '+o.name+' ('+C.pts.length+' point(s); drawn as cyan lines)')};
 if(n==='user')return write(s=>A[s].slice(),true);
 if(n==='vertex')return write(s=>E55.vertexN(o,C.S[s].p),true);
 if(n==='average'){const st=E55.store(o),cur=s=>{if(!st)return A[s];const k=st.ix.indexOf(s);return k>=0?st.n[k]:A[s]};const av={};
  C.pts.forEach(p=>{const acc=[0,0,0];C.S.forEach((q,s)=>{if(q.p===p){const v=cur(s);for(let k=0;k<3;k++)acc[k]+=v[k]}});av[p]=E55.unit(acc)});return write(s=>av[C.S[s].p].slice(),true)}
 if(n==='polygon')return write(s=>faceN(o.v,o.f[C.S[s].f]),true);
 if(n==='invert')return write((s,v)=>v.map(x=>-x),false);
 if(n==='normalize')return write((s,v)=>E55.unit(v),false);
 if(n==='reset')return write(s=>A[s].slice(),false);
 if(n==='set value')return ask('User normal',[['X','0'],['Y','1'],['Z','0']],a=>write(()=>E55.unit(a.map(x=>+x||0)),true));
 if(n==='copy'){const st=E55.store(o),s=C.ids[0];if(s==null)return say('Copy: choose a point');const k=st?st.ix.indexOf(s):-1;SC.unClip=(k>=0?st.n[k]:A[s]).slice();
  return say('Copied the normal of sample '+s+' (point '+C.S[s].p+')')}
 if(n==='paste'){if(!SC.unClip)return say('Copy a normal first');return write(()=>SC.unClip.slice(),true)}
 if(n==='auto'){const st=E55.store(o);if(!st)return say(o.name+' has no user normals');snap();
  if(C.ids.length===C.S.length){delete o.uns34;delete o.unsIx55;delete o.unsSig55;draw();return say('User normals removed from '+o.name+'; normals are automatic again')}
  const r=E55.removeElems(st,C.ids);o.uns34=r.n;o.unsIx55=r.ix;draw();return say('Auto: '+C.ids.length+' sample(s) of '+o.name+' left the user normal cluster ('+r.ix.length+' kept)')}
 if(n==='settings')return ask('Normal display',[['Length',String(SC.unLen||.6)]],([a])=>{SC.unLen=+a||.6;draw()});
 return say(label+': not available')};
{const _c=cmd;cmd=function(P,label){const fn=_c.apply(this,arguments);if(!/Set User Normals$/.test(P))return fn;const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim();
 if(!['user','vertex','average','polygon','invert','normalize','reset','set value','copy','paste','auto','settings'].includes(n))return fn;return()=>E55.unCmd(n,label)}}
// drawing: one cyan line per stored sample, from its point nudged toward its polygon's centre; the Tweak User Normals tool (engine6) still writes a
// per-point o.un: that edit is moved onto every sample of the tweaked point here.
{const _d=draw;draw=function(){objs.forEach(o=>{if(o.kind!=='polymsh'||!o.un||o.un.length!==o.v.length)return;const A=o.v.map((_,i)=>E55.vertexN(o,i)),auto=normals(o.v,o.f),
   st=E55.store(o)||E55.create(o),S=E55.samples(o);
  o.un.forEach((u,i)=>{if(Math.hypot(...u.map((x,k)=>x-auto[i][k]))<1e-9||Math.hypot(...u.map((x,k)=>x-A[i][k]))<1e-9)return;S.forEach((s,j)=>{if(s.p!==i)return;const k=st.ix.indexOf(j);if(k>=0)st.n[k]=u.slice();else{st.ix.push(j);st.n.push(u.slice())}})});
  o.uns34=st.n;o.unsIx55=st.ix;o.unsSig55=E55.sig(o);delete o.un});
 _d.apply(this,arguments);
 V.forEach(v=>{const w=v.c.clientWidth,h=v.c.clientHeight;if(!w||!h)return;const g=v.c.getContext('2d'),{P}=proj(v,w,h);objs.forEach(o=>{if(o.hidden||o.kind!=='polymsh')return;const st=E55.store(o);if(!st)return;
  const W=world(o),R=rotM(o),e=ev(o),S=E55.samples(o),L=SC.unLen||.6;g.strokeStyle='#30d0e0';g.beginPath();
  st.ix.forEach((s,k)=>{const q=S[s];if(!q)return;const l=o.f[q.f],c=[0,1,2].map(a=>l.reduce((t,i)=>t+e[i][a],0)/l.length),p0=e[q.p].map((x,a)=>x+(c[a]-x)*.08),a=W(p0),d=R(st.n[k]),b=P(a.map((x,j)=>x+d[j]*L)),pa=P(a);
   if(pa&&b){g.moveTo(pa[0],pa[1]);g.lineTo(b[0],b[1])}});g.stroke()})})}}

// ---------------------------------------------------------------- 2. Knot-level curve edits on the curve's own knot vector
// Knots in Softimage's form K (n + d - 1 values); the full vector adds one more end knot at each side.
E55.full=K=>[K[0]].concat(K,[K[K.length-1]]);
E55.basis=function(T,p,i,u){const hi=T[T.length-1];const N=[];for(let j=0;j<=p;j++){const a=T[i+j],b=T[i+j+1];N.push((u>=a&&u<b)||(u===hi&&a<u&&u<=b&&b===hi)?1:0)}
 for(let k=1;k<=p;k++)for(let j=0;j<=p-k;j++){const a=T[i+j],b=T[i+j+k],c=T[i+j+1],d=T[i+j+k+1];N[j]=(b>a?(u-a)/(b-a)*N[j]:0)+(d>c?(d-u)/(d-c)*N[j+1]:0)}return N[0]};
E55.dist=(a,b)=>Math.hypot(...a.map((x,k)=>x-b[k]));
// one removal of knot u (Piegl & Tiller's knot removal: new points solved from the left for the left half, from the right for the right half);
// err: how far the dropped point is from what the two sides give (0 when the knot is removable exactly)
E55.removeOnce=function(P,T,p,u){P=P.map(q=>q.slice());T=T.slice();let r=-1,s=0;T.forEach((x,i)=>{if(Math.abs(x-u)<1e-9){r=i;s++}});
 if(r<0||r-p<1||r>T.length-p-2)return null;const first=r-p,last=r-s,off=first-1,tmp={};tmp[0]=P[off];tmp[last+1-off]=P[last+1];
 let i=first,j=last,ii=1,jj=last-off;
 while(j-i>0){const ai=(u-T[i])/(T[i+p+1]-T[i]),aj=(u-T[j])/(T[j+p+1]-T[j]),L=tmp[ii-1],R=tmp[jj+1];
  tmp[ii]=P[i].map((x,k)=>(x-(1-ai)*L[k])/ai);tmp[jj]=P[j].map((x,k)=>(x-aj*R[k])/(1-aj));i++;ii++;j--;jj--}
 let err;if(j-i<0)err=E55.dist(tmp[ii-1],tmp[jj+1]);else{const ai=(u-T[i])/(T[i+p+1]-T[i]);err=E55.dist(P[i],tmp[ii+1].map((x,k)=>ai*x+(1-ai)*tmp[ii-1][k]))}
 i=first;j=last;while(j-i>0){P[i]=tmp[i-off];P[j]=tmp[j-off];i++;j--}
 T.splice(r,1);P.splice(Math.floor((2*r-s-p)/2),1);return{P,T,err}};
E55.cpOk=o=>{if(!o||o.kind!=='crvlist')return null;const c=cpOf11(o);return c&&!c.loose&&!c.closed&&c.p.length>c.deg?c:null};
E55.put=function(o,P,T,deg){E41.setCurve(o,{p:P.map(q=>q.map(x=>Math.abs(x)<1e-12?0:x)),deg,closed:false,knots:T.slice(1,-1)})};

// Remove Knots (RemoveNurbsCrvKnot, measured m27.crvmod.RemoveKnots: arc.knot[3], Mulptiplicity 1 and 2 the same): the knot value 3 leaves the
// knots (0,0,0,1,2,4,..,16,16,16), points 3,4,5 become two (0.9113,3.9102), (1.4147,3.7575): the exact knot-removal formula above, applied as
// often as Mulptiplicity says (at most the knot's own multiplicity). Knot index i counts the distinct knots from 0, as crv.knot[i].
E55.removeKnots=function(o,idx,mult){const c=E55.cpOk(o);if(!c)return 0;const p=c.deg;let P=c.p.map(q=>q.slice()),T=E55.full(E41.knots(c));
 const M=E41.mults(T.slice(1,-1)),us=[...new Set(idx)].filter(i=>i>0&&i<M.length-1).map(i=>M[i]);if(!us.length)return 0;snap();
 us.forEach(([u,m])=>{for(let k=0;k<Math.min(mult||1,m);k++){if(P.length<=p+1)break;const r=E55.removeOnce(P,T,p,u);if(!r)break;P=r.P;T=r.T}});
 E55.put(o,P,T,p);changed();return 1};
// Delete Point (SIDeletePointOnCurve, measured m27.crvmod.DeletePoint: arc point 3): the control point goes, the others stay where they are, and one
// knot goes: the middle knot of the point's span of influence (point 3 of the cubic: knot value 2; knots 0,0,0,1,3,4,..,16,16,16). Kept inside the
// interior knots at the ends (NOT measured); a curve with only degree + 1 points is left alone.
E55.deletePoint=function(o,i){const c=E55.cpOk(o);if(!c)return 0;const p=c.deg,n=c.p.length;if(!(i>=0&&i<n)||n<=p+1)return 0;const T=E55.full(E41.knots(c));
 let k=i+Math.ceil(p/2);k=Math.max(p+1,Math.min(T.length-p-2,k));if(T.length-2*(p+1)<=0)return 0;snap();T.splice(k,1);const P=c.p.filter((_,j)=>j!==i);E55.put(o,P,T,p);changed();return 1};
window.delCurvePoint34=(o,i)=>E55.deletePoint(o,i);
// Add Point at the end (SIAddPointOnCurveAtEnd 6,2,0 on the arc, by CVs and by knot points: the same result, measured m27.crvmod.AddPointByCVs /
// AddPointByKnotPoints): 20 points, knots 0,0,0,1,..,16,U,U,U with U = 16 + 7.1942: the old end knot drops to multiplicity 1 and the new end knot
// lies past it by the new point's distance from the old end times (knot range / length of the control polygon) (16 / 6.2904 x 2.8284).
// Points: the old ones up to n - d kept; then one point chosen so the curve still passes the old end at the old end knot; then the straight
// segment's inner Bezier points from the old end to the new point (cubic: the one at 2/3); then the new point. (3.963,-0.9715), (5.3333,1.3333), (6,2).
// Only the cubic was measured; other degrees follow the same construction (NOT measured).
E55.addPointEnd=function(o,Q){const c=E55.cpOk(o);if(!c)return 0;const p=c.deg,n=c.p.length,K=E41.knots(c),hi=K[K.length-1],lo=K[0],E=c.p[n-1];
 let poly=0;for(let j=1;j<n;j++)poly+=E55.dist(c.p[j],c.p[j-1]);const d=E55.dist(Q,E);if(d<1e-9||poly<1e-12)return 0;const U=hi+d*(hi-lo)/poly;
 const T=E55.full(K.slice(0,K.length-(p-1)).concat(Array(p).fill(U)));
 let P;if(p===1)P=c.p.map(q=>q.slice()).concat([Q.slice()]);
 else{P=c.p.slice(0,n-p+1).map(q=>q.slice());const xi=P.length;P.push([0,0,0]);for(let k=2;k<p;k++)P.push(E.map((x,j)=>x+(Q[j]-x)*k/p));P.push(Q.slice());
  const w=P.map((_,j)=>E55.basis(T,p,j,hi));if(Math.abs(w[xi])<1e-12)return 0;P[xi]=E.map((x,a)=>{let s=x;P.forEach((q,j)=>{if(j!==xi)s-=w[j]*q[a]});return s/w[xi]})}
 E55.put(o,P,T,p);return 1};
// Clean (CrvClean, cleantol 0.05; measured m27.crvmod.Clean with cleantol 0.05 and 0.075 on the arc): knots removed while the accumulated removal
// error stays within the tolerance. At 0.075 every interior knot goes and the result (0,4),(2.0948,4),(4,2.0948),(4,0) is matched exactly by
// removing them with the formula above. At 0.05 Softimage keeps knot 7 ((0,4),(0.9165,4),(3.0015,3.2502),(4,1.1783),(4,0) = the same formula with
// knot 7 kept); the bookkeeping used here (smallest removal error first, each removal's error spread over the knot values by its basis function,
// a knot refused once the sum passes the tolerance) keeps knot 8 instead: NOT the measured rule (see next_tests_55.py).
E55.cleanFamily=function(rows,T,p,tol){const ub=[...new Set(T)];let ek=ub.map(()=>0);const dead=new Set();
 for(let guard=0;guard<1000;guard++){const ks=[...new Set(T.slice(p+1,T.length-p-1))].filter(u=>!dead.has(u));if(!ks.length)break;
  let best=null;ks.forEach(u=>{let e=0;for(const R of rows){const r=E55.removeOnce(R,T,p,u);if(!r){e=Infinity;break}e=Math.max(e,r.err)}if(!best||e<best.e)best={u,e}});
  if(!isFinite(best.e)){dead.add(best.u);continue}
  let r=-1,s=0;T.forEach((x,i)=>{if(Math.abs(x-best.u)<1e-9){r=i;s++}});const idx=(p+s)%2===0?r-(p+s)/2:r-(p+s+1)/2+1;
  const tmp=ek.map((e,j)=>e+best.e*E55.basis(T,p,idx,ub[j]));if(Math.max(...tmp)>tol){dead.add(best.u);continue}
  ek=tmp;rows=rows.map(R=>E55.removeOnce(R,T,p,best.u).P);T=T.slice();T.splice(r,1);dead.clear()}
 return{rows,T}};
E55.cleanCurve=function(o,tol){const c=E55.cpOk(o);if(!c||c.deg<1)return 0;const T=E55.full(E41.knots(c)),r=E55.cleanFamily([c.p.map(q=>q.slice())],T,c.deg,tol);
 snap();E55.put(o,r.rows[0],r.T,c.deg);changed();return 1};
// Surface Clean (SrfClean, cleanu / cleanv on, tolerances 0.05; measured m27.srfmod.Clean on the NURBS grid): every row (u) / column (v) is
// cleaned together; the flat, evenly spaced grid loses every interior knot exactly: 4 x 4 points at -4, -1.3333, 1.3333, 4. cleanu=False keeps
// the 11 u points (44), cleanv=False the 11 v points (44). Tolerance 0.075: the same 16 points.
E55.cleanSurf=function(s,opt){const c=s&&s.cp;if(!c||!c.u||s.cpSig!==sig11(s.v)||c.subs41||c.u.closed||c.v.closed)return 0;opt=Object.assign({cleanu:true,cleanv:true,cleantolu:.05,cleantolv:.05},opt||{});
 let R=E41.srfRows(s),U={deg:c.u.deg,closed:false,knots:E41.fullK(c.u,c.nu)},V={deg:c.v.deg,closed:false,knots:E41.fullK(c.v,c.nv)};
 if(opt.cleanu){const r=E55.cleanFamily(R,E55.full(U.knots),U.deg,+opt.cleantolu);R=r.rows;U={...U,knots:r.T.slice(1,-1)}}
 if(opt.cleanv){const cols=R[0].map((_,k)=>R.map(row=>row[k])),r=E55.cleanFamily(cols,E55.full(V.knots),V.deg,+opt.cleantolv);R=r.rows[0].map((_,j)=>r.rows.map(col=>col[j]));V={...V,knots:r.T.slice(1,-1)}}
 snap();lastGrid=null;G11.surf(s,R,U,V);changed();return 1};
E55.opt={crvClean:{cleantol:.05},srfClean:{cleanu:true,cleanv:true,cleantolu:.05,cleantolv:.05},removeKnot:{Mulptiplicity:1}};
// menus: Remove Knots works on the knots nearest the selected curve points (as engine41's knot commands); Clean on the selected curves / surfaces
{const _c=cmd;cmd=function(P,label){const fn=_c.apply(this,arguments),n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim();
 if(/Modify > Curve$/.test(P)&&(n==='remove knots'||n==='clean')){
  return()=>{const L=sels.filter(o=>E55.cpOk(o));if(!L.length)return fn&&fn();lastCmd=[P,label];
   if(n==='clean'){L.forEach(o=>E55.cleanCurve(o,E55.opt.crvClean.cleantol));return say('Cleaned '+L.map(o=>o.name+' ('+cpOf11(o).p.length+' control points)').join(', '))}
   const o=L[0],c=cpOf11(o),M=E41.mults(E41.knots(c));if(comp!=='point'||!cs.size)return say('Remove Knots: select points of the curve next to the knots to remove');
   const ks=[...new Set([...cs].map(i=>{const q=o.v[i];let best=0,bd=1e30;M.forEach(([x],k)=>{const dd=E55.dist(q,NC11.at(c,x));if(dd<bd){bd=dd;best=k}});return best}))];
   if(!E55.removeKnots(o,ks,E55.opt.removeKnot.Mulptiplicity))return say('Remove Knots: no interior knot near the selected points');cs.clear();
   say('Removed knot(s) '+ks.join(', ')+' of '+o.name+': '+cpOf11(o).p.length+' control points')}}
 if(/Modify > Surf\. Mesh$/.test(P)&&n==='clean')return()=>{const L=sels.filter(o=>o.kind==='surfmsh'&&o.cp&&o.cp.u);if(!L.length)return fn&&fn();lastCmd=[P,label];
  L.forEach(o=>E55.cleanSurf(o,E55.opt.srfClean));say('Cleaned '+L.map(o=>o.name+' ('+o.cp.nu+' x '+o.cp.nv+' control points)').join(', '))};
 return fn}}
// Add-Point tools (by CVs, by Knot Points, by Bezier-Knot Points): each placed point is added at the curve's end as above (a single point is enough);
// Delete Point Tool: a click on a control point's drawn place deletes that control point as above.
{const _e=endDraw;endDraw=function(){const t=tmp;if(t&&t.mode==='addpt'&&t.target&&E55.cpOk(t.target)&&t.pts.length){tmp=null;tool='select';setTool('select');const W=t.target;snap();
  let k=0;t.pts.forEach(q=>{k+=E55.addPointEnd(W,toLocal(W,q.map((x,j)=>x-W.pos[j])))});setSel([W]);changed();return say('Added '+k+' point(s) to the end of '+W.name+': '+cpOf11(W).p.length+' control points')}
 return _e.apply(this,arguments)}}
V.forEach(v=>v.c.addEventListener('mousedown',e=>{if(!tmp||tmp.mode!=='delpt'||e.button!==0)return;const o=sel,c=E55.cpOk(o);if(!c)return;
 const w=v.c.clientWidth,h=v.c.clientHeight,{P}=proj(v,w,h),W=world(o);let best=-1,bd=12;c.p.forEach((q,i)=>{const s=P(W(q));if(s){const d=Math.hypot(s[0]-e.offsetX,s[1]-e.offsetY);if(d<bd){bd=d;best=i}}});
 if(best<0)return;e.stopImmediatePropagation();if(E55.deletePoint(o,best)){draw();say('Deleted control point '+best+' of '+o.name+': '+cpOf11(o).p.length+' left')}else say('Delete Point: '+o.name+' has too few control points')},true));
