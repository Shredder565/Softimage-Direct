// engine41
// ---------------------------------------------------------------- round 41: the m10.* measurements (golden/softimage-results10.txt, tests golden/next_tests_10.py),
// compared by cmp41/compare41.py. Each section names the tests that settle its rule; what is not measured is said so.
const E41={};

// ================================================================ 1. Crease values below 1 (Set Edge/Vertex Crease Value + Local Subdivision Refinement)
// Measured (m10.crease.edge.0_1.v{0.25,0.5,0.75}.lvl1, v0.5.lvl2/3, cube.edge0.v0p5): an edge crease value s below 1 does not blend the edge's
// points only; each END point of such an edge goes from its smooth position towards where it was by s (cube corner 0 with one 0.5 edge:
// -2.2222 -> -3.1111; 0.25 -> -2.6667; 0.75 -> -3.5556), whether it has one such edge or two (a point with two 0.5 edges goes to
// smooth + 0.5 (old - smooth), not to the crease rule). Edges of value 1 or more keep the standard rules (one sharp edge: smooth; two: crease
// rule; three or more: stays), as measured before. Several fractional edges on one point with different values: their mean (NOT measured).
// Was (engine37): a fraction blended the smooth and the crease-rule point, so a single fractional edge moved nothing.
E37.ccStep=function(v,f,list,S,X){
 const key=E37.key,E=new Map(),eo=[],se=X?X.e:{},svx=X?X.v:{};
 list.forEach(fi=>{const l=f[fi];l.forEach((a,i)=>{const b=l[(i+1)%l.length],k=key(a,b);let e=E.get(k);if(!e){e={a,b,k,fs:[],sel:0,s:+(se[k]||0)};E.set(k,e)}e.fs.push(fi);if(S.has(fi)){e.sel++;if(!e.o){e.o=1;eo.push(e)}}})});
 const fp=new Map();list.forEach(fi=>{const l=f[fi];fp.set(fi,[0,1,2].map(c=>l.reduce((s,i)=>s+v[i][c],0)/l.length))});
 const nv=v.map(p=>p.slice()),mix=(p,q,t)=>p.map((x,c)=>x+(q[c]-x)*t);
 eo.forEach(e=>{const m=[0,1,2].map(c=>(v[e.a][c]+v[e.b][c])/2);let p=m;
  if(e.fs.length===2&&e.sel===2){const sm=[0,1,2].map(c=>(v[e.a][c]+v[e.b][c]+fp.get(e.fs[0])[c]+fp.get(e.fs[1])[c])/4);p=e.s>=1?m:e.s>0?mix(sm,m,e.s):sm}e.id=nv.push(p)-1});
 const fid=new Map();list.forEach(fi=>{if(S.has(fi))fid.set(fi,nv.push(fp.get(fi).slice())-1)});
 const vf=v.map(()=>[]),ve=v.map(()=>[]);list.forEach(fi=>f[fi].forEach(a=>vf[a].push(fi)));E.forEach(e=>{ve[e.a].push(e);ve[e.b].push(e)});
 v.forEach((p,i)=>{const fs=vf[i],es=ve[i];if(!fs.length||!fs.every(fi=>S.has(fi)))return;if(es.length===2){nv[i]=p.slice();return}
  const n=fs.length,F=[0,1,2].map(c=>fs.reduce((s,fi)=>s+fp.get(fi)[c],0)/n),R=[0,1,2].map(c=>es.reduce((s,e)=>s+(v[e.a][c]+v[e.b][c])/2,0)/es.length),
   smooth=[0,1,2].map(c=>(F[c]+2*R[c]+(n-3)*p[c])/n),bd=es.filter(e=>e.fs.length===1),full=es.filter(e=>e.fs.length!==1&&e.s>=1),frac=es.filter(e=>e.fs.length!==1&&e.s>0&&e.s<1),
   all=bd.concat(full),cnt=all.length,vs=+(svx[i]||0);
  let r;if(cnt===2){const q=all.map(e=>v[e.a===i?e.b:e.a]);r=[0,1,2].map(c=>(q[0][c]+6*p[c]+q[1][c])/8)}
  else if(cnt>2)r=p.slice();
  else r=bd.length?p.slice():smooth;
  if(frac.length&&!bd.length)r=mix(r,p,frac.reduce((s,e)=>s+e.s,0)/frac.length);
  if(vs>0)r=mix(r,p,Math.min(1,vs));nv[i]=r});
 const nf=f.slice(),created=[];
 list.forEach(fi=>{const l=f[fi],n=l.length;if(S.has(fi)){l.forEach((a,j)=>{const b=l[(j+1)%n],z=l[(j+n-1)%n];created.push(nf.push([a,E.get(key(a,b)).id,fid.get(fi),E.get(key(z,a)).id])-1)});nf[fi]=null}
  else{const g=[];l.forEach((a,j)=>{g.push(a);const e=E.get(key(a,l[(j+1)%n]));if(e&&e.id!=null)g.push(e.id)});nf[fi]=g}});
 let out=null;if(X){const dn=s=>s>=E32.HARD/2?E32.HARD:s-1;out={e:{},v:{}};
  E.forEach(e=>{if(!(e.s>0))return;if(e.id==null){out.e[e.k]=e.s;return}const s=dn(e.s);if(s>0){out.e[key(e.a,e.id)]=s;out.e[key(e.id,e.b)]=s}});
  Object.entries(svx).forEach(([k,s])=>{const i=+k,t=vf[i]&&vf[i].some(fi=>S.has(fi))?dn(+s):+s;if(t>0)out.v[i]=t})}
 return{v:nv,f:nf,list:list.filter(fi=>!S.has(fi)).concat(created),created,X:out}};

// ================================================================ 2. Curves re-expressed on other knots (shared by Raise Degree and Four-Sided)
// An open curve of degree d with knots K (NC11's form: n + d - 1 values, the outermost implied) is written exactly on a richer degree / knot vector by
// interpolating it at the Greville points of the new one (the new space holds the old curve, so the result is the same curve, not a fit).
E41.solve=function(A,B){const n=A.length,M=A.map((r,i)=>r.slice().concat(B[i].slice()));const w=B[0].length;
 for(let c=0;c<n;c++){let piv=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[piv][c]))piv=r;[M[c],M[piv]]=[M[piv],M[c]];const d=M[c][c];if(Math.abs(d)<1e-14)return null;
  for(let r=0;r<n;r++){if(r===c)continue;const k=M[r][c]/d;if(k)for(let j=c;j<n+w;j++)M[r][j]-=k*M[c][j]}}
 return M.map((r,i)=>r.slice(n).map(x=>x/M[i][i]))};
E41.knots=cp=>cp.knots?cp.knots.slice():NC11.knotsOpen(cp.p.length,cp.deg);
// distinct values with multiplicities of a knot vector
E41.mults=K=>{const out=[];K.forEach(x=>{const l=out[out.length-1];if(l&&Math.abs(l[0]-x)<1e-9)l[1]++;else out.push([x,1])});return out};
E41.reexpress=function(cp,deg,K){const n=K.length-deg+1,full=[K[0]].concat(K,[K[K.length-1]]),g=[];for(let c=0;c<n;c++){let s=0;for(let j=1;j<=deg;j++)s+=full[c+j];g.push(s/deg)}
 const tgt={deg,closed:false,knots:K},A=g.map(t=>E34.basis(n,deg,false,K,t)),B=g.map(t=>NC11.at(cp,t));const P=E41.solve(A,B);return P?{p:P.map(q=>q.map(x=>Math.abs(x)<1e-12?0:x)),deg,closed:false,knots:K.slice()}:null};
// the same curve with its degree raised by t: every distinct knot's multiplicity grows by t (ends included)
E41.elevate=function(cp,deg){const t=deg-cp.deg;if(t<=0||cp.closed)return cp;const K=[];E41.mults(E41.knots(cp)).forEach(([x,m])=>{for(let i=0;i<m+t;i++)K.push(x)});return E41.reexpress(cp,deg,K)};
E41.setCurve=function(o,c){const spans=NC11.spans(c),per=c.deg>1?4:1,v=[];for(let i=0;i<=spans*per;i++)v.push(NC11.at(c,i/per*(c.knots?1:1)));
 // draw on the knot range
 const K=c.knots||NC11.knotsOpen(c.p.length,c.deg),lo=K[0],hi=K[K.length-1],N=Math.max(1,Math.round((hi-lo)))*per;v.length=0;for(let i=0;i<=N;i++)v.push(NC11.at(c,lo+(hi-lo)*i/N));
 o.v=v;o.f=[v.map((_,i)=>i)];o.open=true;o.cp=c;o.cpSig=sig11(o.v);dirty(o)};

// ================================================================ 3. Modify > Curve > Raise Degree (operator RaiseNurbsCrvDegree)
// Measured (m10.raisedeg.*): the Degree setting (3 to start) is the degree to reach; a curve already of that degree or more is left as it is (the arc,
// the closed circle, a 4-point cubic: m10.raisedeg.arc / circle / cubic4); Degree 4 and 5 are refused ('[set Degree failed]', so 3 is the
// highest); a degree-2 curve goes to 3 exactly (5 -> 8 control points, every knot once more: 0,0,0,1,1,2,2,3,3,3; m10.raisedeg.deg2) and a
// degree-1 curve set to Degree 2 goes to 2 (midpoints added, knots 0,0,1,1,..: m10.raisedeg.deg1.d2). Closed curves of a lower degree: NOT
// measured (left as they are).
// The operator remembers the curve it started from (o.raise41): setting another Degree later works from that curve, as the measured
// <set Degree=2> line on the degree-1 curve shows (13 points after Degree 3, then 9 points with Degree 2).
E41.raiseDegree=function(o,deg,quiet){deg=deg==null?3:+deg;if(!o||o.kind!=='crvlist'){if(!quiet)say('Raise Degree: select a curve');return 0}
 if(!(deg>=1&&deg<=3)){if(!quiet)say('Raise Degree: the degree can be 1 to 3 ('+deg+' refused)');return 0}
 if(!o.raise41||o.raise41.sig!==sig11(o.v))o.raise41={src:JSON.parse(JSON.stringify(cpOf11(o))),sig:null};
 const cp=o.raise41.src;if(cp.deg>=deg||cp.closed){if(o.raise41.sig){snap();E41.setCurve(o,JSON.parse(JSON.stringify(cp)));o.raise41.sig=sig11(o.v);changed()}
  if(!quiet)say('Raise Degree: '+o.name+' is already of degree '+cp.deg+(cp.closed&&cp.deg<deg?' (closed curves are left as they are)':'')+': unchanged');return 1}
 const c=E41.elevate(cp,deg);if(!c)return 0;snap();E41.setCurve(o,c);o.raise41.sig=sig11(o.v);changed();if(!quiet)say('Raised '+o.name+' from degree '+cp.deg+' to '+deg+': '+c.p.length+' control points');return 1};
(()=>{const _c=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim();
 if(/Modify > Curve$/.test(P)&&n==='raise degree')return()=>{const cs_=sels.filter(o=>o.kind==='crvlist');if(!cs_.length)return say('Raise Degree: select a curve');lastCmd=[P,label];cs_.forEach(o=>E41.raiseDegree(o,3))};
 return _c.apply(this,arguments)}})();

// ================================================================ 4. Create > Poly. Mesh / Surf. Mesh > Four-Sided with curved and unequal borders
// Measured (m10.foursided.{Mesh,Nurbs}.{curved,bulge3d,dense,reversed}): the curves are put in order as engine34 does (the first curve, the one
// meeting its start, the one meeting its end, the opposite one; reversed where needed). NURBS: opposite curves are made alike (knots scaled to 0..1,
// the lower degree raised, each curve's knots added to the other: a 2-span cubic opposite a line gives 5 x 2 control points, the line's ones at
// 0, 0.6667, 2, 3.3333, 4 = its Greville points on the cubic's knots 0,0,0,0.5,1,1,1, m10.foursided.Nurbs.dense), then the Coons net of the control
// points (Greville parameters). Mesh: one point per knot of the first / opposite curves (their knots together, scaled to 0..1) by the knots of the
// other pair (m10.foursided.Mesh.dense: 3 x 2 points; the cubic's middle knot gives 2,0.5,0 and the opposite line its middle 2,0,4).
// Setting subdivtype=1 (m10.foursided.Mesh.curved <<subdivtype=1>>): subdivu x subdivv (10 x 10) even steps. Point / polygon orders as engine34.
E41.norm=cp=>{const K=E41.knots(cp),lo=K[0],hi=K[K.length-1],s=hi-lo||1;return{...cp,knots:K.map(x=>(x-lo)/s)}};
E41.alike=function(A,B){A=E41.norm(A);B=E41.norm(B);const d=Math.max(A.deg,B.deg);A=E41.elevate(A,d);B=E41.elevate(B,d);
 // union of the two knot vectors (largest multiplicity of each value)
 const m=new Map();[A,B].forEach(c=>E41.mults(c.knots).forEach(([x,k])=>{const key=x.toFixed(9);m.set(key,Math.max(m.get(key)||0,k))}));
 const K=[];[...m.entries()].sort((a,b)=>a[0]-b[0]).forEach(([x,k])=>{for(let i=0;i<k;i++)K.push(+x)});
 const same=c=>c.knots.length===K.length&&c.knots.every((x,i)=>Math.abs(x-K[i])<1e-9);return[same(A)?A:E41.reexpress(A,d,K),same(B)?B:E41.reexpress(B,d,K)]};
E41.grev=c=>{const K=c.knots,full=[K[0]].concat(K,[K[K.length-1]]),n=c.p.length;return[...Array(n).keys()].map(i=>{let s=0;for(let j=1;j<=c.deg;j++)s+=full[i+j];return s/c.deg})};
E41.fourSided=function(kind,opt){const S=Object.assign({subdivtype:0,subdivu:10,subdivv:10},opt||{}),cs_=sels.filter(o=>o.kind==='crvlist');if(cs_.length!==4)return 0;
 const C=cs_.map(o=>{const cp=cpOf11(o),W=world(o);return{o,cp:{...cp,p:cp.p.map(W),knots:cp.closed?null:E41.knots(cp)}}}),d=(a,b)=>Math.hypot(...sub(a,b));
 if(C.some(c=>c.cp.closed))return 0;
 const ends=c=>[c.cp.p[0],c.cp.p[c.cp.p.length-1]],rev=c=>{const k=c.cp.knots,hi=k[k.length-1],lo=k[0];return{...c,cp:{...c.cp,p:c.cp.p.slice().reverse(),knots:k.slice().reverse().map(x=>hi+lo-x)}}};
 const a=C[0],rest=C.slice(1),A=ends(a),take=pt=>{let bi=-1,bd=1e9,rv=false;rest.forEach((r,i)=>{const e=ends(r);[[e[0],false],[e[1],true]].forEach(([q,x])=>{const dd=d(q,pt);if(dd<bd){bd=dd;bi=i;rv=x}})});const r=rest.splice(bi,1)[0];return rv?rev(r):r};
 const l=take(A[0]),r=take(A[1]);let t=rest[0];if(!l||!r||!t)return 0;if(d(ends(t)[0],ends(l)[1])>d(ends(t)[1],ends(l)[1]))t=rev(t);
 const [ua,ut]=E41.alike(a.cp,t.cp),[vl,vr]=E41.alike(l.cp,r.cp);if(!ua||!ut||!vl||!vr)return 0;
 const B=u=>NC11.at(ua,u),T=u=>NC11.at(ut,u),Lf=v=>NC11.at(vl,v),Rt=v=>NC11.at(vr,v),c00=B(0),c10=B(1),c01=T(0),c11=T(1);
 const coons=(u,v)=>[0,1,2].map(k=>(1-v)*B(u)[k]+v*T(u)[k]+(1-u)*Lf(v)[k]+u*Rt(v)[k]-((1-u)*(1-v)*c00[k]+u*(1-v)*c10[k]+(1-u)*v*c01[k]+u*v*c11[k]));
 if(kind==='polymsh'){const dk=c=>E41.mults(c.knots).map(x=>x[0]);let us=dk(ua),vs=dk(vl);
  if(+S.subdivtype===1){const nu=Math.max(1,S.subdivu|0),nv=Math.max(1,S.subdivv|0);us=[...Array(nu+1).keys()].map(i=>i/nu);vs=[...Array(nv+1).keys()].map(i=>i/nv)}
  const G=us.map(u=>vs.map(v=>coons(u,v)));return E34.gridMesh('polymsh',G)}
 const pa=ua.p,pt=ut.p,pl=vl.p,pr=vr.p,gu=E41.grev(ua),gv=E41.grev(vl),nu=pa.length,nv=pl.length,G=[];
 for(let i=0;i<nu;i++){const u=gu[i],row=[];for(let j=0;j<nv;j++){const v=gv[j];
  row.push([0,1,2].map(k=>(1-v)*pa[i][k]+v*pt[i][k]+(1-u)*pl[j][k]+u*pr[j][k]-((1-u)*(1-v)*pa[0][k]+u*(1-v)*pa[nu-1][k]+(1-u)*v*pt[0][k]+u*v*pt[nu-1][k])))}G.push(row)}
 lastGrid=null;const n=add({kind:'surfmsh',name:uniq('surfmsh'),v:[],f:[]});G11.surf(n,G,{deg:vl.deg,closed:false,knots:vl.knots},{deg:ua.deg,closed:false,knots:ua.knots});changed();return n};
(()=>{const _c=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim(),f=_c.apply(this,arguments);
 if(/Create > (Poly|Surf)\. Mesh$/.test(P)&&n==='four-sided')return()=>{const o=E41.fourSided(/Poly/.test(P)?'polymsh':'surfmsh',E41.fourSidedSet);if(o){lastCmd=[P,label];changed();return say('Four-Sided: '+o.name+' from the four curves ('+(o.cp?o.cp.nu+' x '+o.cp.nv+' control points':o.v.length+' points, '+o.f.length+' polygons')+')')}return f&&f()};
 return f}})();
E41.fourSidedSet=null;   // settings for the next Four-Sided (e.g. {subdivtype:1}); the command has no settings page in AfterImage

// ================================================================ 5. Create > Surf. Mesh > Assemble: one object holding the surfaces as they are
// Measured (m10.assemble.gap2 / touching / corner / vgap): whether the two grids are 2 apart, touching, at a right angle or side by side along Z, the
// new object holds TWO surfaces, each with its own 121 control points and the original knots (0,0,0,1,..,7,8,8,8 both ways), listed one after the
// other (242 points), placed at the middle of their box (5,0,0 / 4,0,0 / 0,4,0 / 0,0,5) with the points relative to it. Nothing joins them.
// Was (engine34): the rows of both put in one 11 x 22 surface with even knots, which drew a strip between the two grids.
// The object keeps engine34's combined 11 x 22 layout in o.cp for the commands that read one surface; o.cp.subs41 lists the real surfaces,
// which are what is drawn and what the knots report.
E41.drawSubs=function(o){const S=o.cp.subs41,v=[],f=[];S.forEach(s=>{const R=[];for(let j=0;j<s.nv;j++)R.push(s.p.slice(j*s.nu,(j+1)*s.nu));
  const g=G11.sample(R,{deg:s.u.deg,closed:s.u.closed,knots:s.u.knots},{deg:s.v.deg,closed:s.v.closed,knots:s.v.knots},2),cu=g[0].length,cv=g.length,b=v.length;
  g.forEach(r=>r.forEach(p=>v.push(p.slice())));for(let j=0;j<cv-1;j++)for(let i=0;i<cu-1;i++)f.push([b+j*cu+i,b+j*cu+i+1,b+(j+1)*cu+i+1,b+(j+1)*cu+i])});
 o.v=v;o.f=f;delete o.grid;o.rest=v.map(p=>p.slice());o.cpSig=sig11(o.v);dirty(o)};
// (The grid primitive keeps one end knot too few, n + d - 2 values; the copies here get the full n + d - 1, as Softimage prints them.)
E41.fullK=(d,n)=>{if(d.closed)return null;let K=d.knots?d.knots.slice():NC11.knotsOpen(n,d.deg);while(K.length<n+d.deg-1)K.push(K[K.length-1]);return K};
(()=>{const _a=E34.assemble;E34.assemble=function(a,b){const o=_a.apply(this,arguments);if(!o)return o;const c=o.pos,sub1=s=>{const R=E34.rowsOf(s).flat().map(p=>sub(p,c));
  return{p:R,nu:s.cp.nu,nv:s.cp.nv,u:{...s.cp.u,knots:E41.fullK(s.cp.u,s.cp.nu)},v:{...s.cp.v,knots:E41.fullK(s.cp.v,s.cp.nv)}}};
 o.cp.subs41=[sub1(a),sub1(b)];E41.drawSubs(o);changed();return o}})();

// ================================================================ 6. Weld Point Tool / WeldPoints on any number of points (usedistance off)
// Measured (m10.weld.cube.{p012,p0123,p07,p0167}, m10.weld.grid.{p012,p40_41_49_50,p0_80}, and m27.poly.WeldPointTool for two points):
//  * all the selected points become ONE point, whether they are joined or not (cube 0,1,6,7: two separate edges -> one point at 0,0,0);
//  * where it goes: the mean of the middles of the edges between selected points (cube 0,1,2: edges 0-1 and 0-2 -> -2,-2,-4, not the centroid
//    -1.33,-1.33,-4); with no such edge, the mean of the points (cube 0,7 -> 0,0,0);
//  * numbering: the other selected points are removed as the delete numbering does (each hole, lowest first, filled by the last point still kept);
//    the welded point keeps the number of one of them. Which one: going through the mesh's edges in order, each edge between two selected groups
//    joins the second group to the first one's point; separate groups at the end go to the lowest. This fits 7 of the 8 measured cases; cube
//    0,1,2,3 (a whole polygon) keeps 1 where this gives 0 (the rule for that case is NOT known);
//  * polygons: corners mapped to the welded point, a corner equal to the one before it dropped (cyclic); a polygon left with fewer than 3 corners or
//    with the welded point twice (it would fold onto itself: cube 0,1,6,7 polygons [0,4,6,2] and [1,3,7,5]) is removed; removed polygons'
//    places filled by the last polygon still kept (as Local Subdivision, E37.compact).
E41.weld=function(v,f,ids,E){const S=[...new Set(ids)].filter(i=>i>=0&&i<v.length);if(S.length<2)return null;const inS=new Set(S);
 const es=(E||edges({v,f})).filter(e=>inS.has(e[0])&&inS.has(e[1]));
 const tgt=es.length?[0,1,2].map(k=>es.reduce((s,e)=>s+(v[e[0]][k]+v[e[1]][k])/2,0)/es.length):[0,1,2].map(k=>S.reduce((s,i)=>s+v[i][k],0)/S.length);
 const par=new Map(S.map(s=>[s,s])),root=x=>{while(par.get(x)!==x)x=par.get(x);return x};
 es.forEach(([a,b])=>{const ra=root(a),rb=root(b);if(ra!==rb)par.set(rb,ra)});
 const keep=Math.min(...new Set(S.map(root)));
 const nv=v.map(p=>p.slice());nv[keep]=tgt;const map=i=>inS.has(i)?keep:i;
 // a run of corners that became the welded point keeps one corner: the one that WAS the kept point, else the one first in the polygon (cube 0,1,2 polygon
 // [0,4,6,2] -> [w,4,6]; cube 0,1,6,7 polygon [0,2,3,1] -> [2,3,w]: measured)
 const nf=f.map(l=>{const n=l.length,m=l.map(map);if(!m.some(i=>i===keep))return m;let s=0;while(s<n&&m[s]===keep)s++;if(s===n)return[keep];
  const out=[];for(let k=0;k<n;k++){const j=(s+k)%n;if(m[j]!==keep){out.push([j,m[j]]);continue}const run=[];let q=k;while(q<n&&m[(s+q)%n]===keep){run.push((s+q)%n);q++}
   const pick=run.find(x=>l[x]===keep);out.push([pick!=null?pick:Math.min(...run),keep]);k=q-1}
  out.sort((a,b)=>a[0]-b[0]);return out.map(x=>x[1])}),deadF=new Set();
 nf.forEach((l,i)=>{if(l.length<3||new Set(l).size!==l.length)deadF.add(i)});
 const F=E37.compact(nf,deadF);
 // points: remove the others, each hole (lowest first) filled by the last point kept
 const dead=new Set(S.filter(i=>i!==keep)),idx=E37.compact(v.map((_,i)=>i),dead),pos=new Map(idx.map((o,n)=>[o,n]));
 return{v:idx.map(i=>nv[i]),f:F.map(l=>l.map(i=>pos.get(i)))}};
(()=>{const OPS=TOPO12.OPS,base=OPS.WeldPoints;OPS.WeldPoints=(v,f,T,P)=>{const Q=Object.assign({},TOPO16.DEFS.WeldPoints.start,P||{});
 if(T.type!=='pnt'||Q.usedistance===true||Q.usedistance==='true')return base(v,f,T,P);return E41.weld(v,f,T.ids)||{v,f}}})();
(()=>{const _c=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim(),fn=_c.apply(this,arguments);
 if(/Modify > Poly\. Mesh$/.test(P)&&n==='weld point tool')return()=>{const o=sel,ids=[...cs];if(o&&o.kind==='polymsh'&&comp==='point'&&ids.length>=2&&!(o.stack&&o.stack.length)){
   const r=E41.weld(o.v,o.f,ids);if(r){lastCmd=[P,label];snap();o.v=r.v;o.f=r.f;cs.clear();dirty(o);changed();return say('Welded '+ids.length+' points of '+o.name+' into one: '+o.v.length+' points, '+o.f.length+' polygons')}}return fn&&fn()};
 return fn}})();

// ================================================================ 7. Texture projections: type numbers, map names, UVs
// Measured (m10.tmap.constants): siTxtPlanarXY 0, PlanarXZ 1, PlanarYZ 2, Cylindrical 3, Spherical 4, Spatial 5, Camera 6, UV 7, Lollipop 8,
// Cubic 10, UniqueUV 11 -- the number in a Texture Map's property name ("_10" for Cubic: m10.tmap.Cubic.cube). Was: Cubic 6, Unique UV 8.
E37.TNUM.cubic=10;E37.TNUM.uniqueuv=11;E37.TNUM.lollipop=8;
// Lollipop (m10.tmap.Lollipop.cube): a projection type with a support like the others (sphere-shaped drawing here; its shape is NOT measured).
E32.TYPES.lollipop={n:'Lollipop',sup:'sph'};
// Measured (m10.proj.place.*): the support sits at the centre of the bounding box of the object's points (as moved), no rotation, scaling 1, in
// the object's space (engine37's rule; the cylinder whose points went to -2..0, 0..4, -4..-2 gives -1,2,-3, which settles engine37's open case).
// UVs (UV10: u,v,w per polygon corner, polygons in order), with q = (point - box centre) / box size:
//  Planar XY: u = qx + .5, v = qy + .5 (Planar XZ / YZ: the same with z for y / with z,y for x,y: NOT measured on a projection).
//  Cylindrical: u = angle about Y, atan2(-qx, -qz) / 2pi in 0..1 (cube corner -,-,- = 0.125); v = qy + .5. A polygon not round the axis has its
//   u kept within half a turn of its first corner (cube side z=-4: .125, .125, -.125, -.125); the caps keep 0..1 (.125 .875 .625 .375).
//  Spherical: u as Cylindrical; v = .5 + latitude / pi, latitude = atan2(dy, sqrt(dx^2 + dz^2)) on the point's offset d from the centre, NOT
//   divided by the box (cube corners: 0.3041 / 0.6959; the turned cube's wider box leaves them so: m10.proj.place.cube.pntrot.Spherical).
//   The angle follows the points (points turned 30 degrees: u + 0.0833, m10.proj.place.cube.pntrot.Spherical) and scaling of the points does not
//   change the angles (the box scales with them: m10.proj.place.cube.pntscale.Cylindrical).
//  Cubic: each polygon on the face of its largest normal axis, seen from outside: -Z u = .5 - qx, v = qy + .5; +Z u = qx + .5; -Y u = qx + .5,
//   v = qz + .5; +Y v = .5 - qz; -X u = qz + .5, v = qy + .5; +X u = .5 - qz.
//  Spatial: u,v,w = point - box centre (not scaled).
//  Texture Map entries (Create2DMapWithProjection): Planar XY UVs whatever the type (measured for all 8 types on the cube).
//  UV, Unique UVs, Camera: no UVs computed (not measured).
E41.uvs=function(o,type){const P=typeof ev==='function'?ev(o):o.v;if(!P.length)return null;const lo=[0,1,2].map(k=>Math.min(...P.map(p=>p[k]))),hi=[0,1,2].map(k=>Math.max(...P.map(p=>p[k])));
 const c=lo.map((x,k)=>(x+hi[k])/2),sz=lo.map((x,k)=>hi[k]-x>1e-9?hi[k]-x:1),q=i=>P[i].map((x,k)=>(x-c[k])/sz[k]),TAU_=2*Math.PI;
 const ang=Q=>{let u=Math.atan2(-Q[0],-Q[2])/TAU_;if(u<0)u+=1;if(u>=1-1e-12)u-=1;return u};let out=[];
 const inside=l=>{let w=0;for(let a=0;a<l.length;a++){const A=q(l[a]),B=q(l[(a+1)%l.length]);let d=Math.atan2(A[0]*B[2]-A[2]*B[0],A[0]*B[0]+A[2]*B[2]);w+=d}return Math.abs(w)>Math.PI};
 if(!['planarxy','planarxz','planaryz','spatial','cylindrical','spherical','cubic'].includes(type))return null;
 o.f.forEach(l=>{
  if(type==='planarxy')l.forEach(i=>{const Q=q(i);out.push([Q[0]+.5,Q[1]+.5,0])});
  else if(type==='planarxz')l.forEach(i=>{const Q=q(i);out.push([Q[0]+.5,Q[2]+.5,0])});
  else if(type==='planaryz')l.forEach(i=>{const Q=q(i);out.push([Q[2]+.5,Q[1]+.5,0])});
  else if(type==='spatial')l.forEach(i=>out.push(P[i].map((x,k)=>x-c[k])));
  else if(type==='cylindrical'||type==='spherical'){let us=l.map(i=>ang(q(i)));if(!inside(l)){const u0=us[0];us=us.map(u=>u-u0>.5?u-1:u0-u>.5?u+1:u)}
   l.forEach((i,j)=>{const Q=q(i);out.push([us[j],type==='cylindrical'?Q[1]+.5:.5+Math.atan2(P[i][1]-c[1],Math.hypot(P[i][0]-c[0],P[i][2]-c[2]))/Math.PI,0])})}
  else if(type==='cubic'){const A=P[l[0]],B=P[l[1]],C_=P[l[2]],n=cross(sub(B,A),sub(C_,A)),ax=[0,1,2].reduce((m,k)=>Math.abs(n[k])>Math.abs(n[m])?k:m,0),sg=n[ax]>=0?1:-1;
   l.forEach(i=>{const Q=q(i);let u,v;if(ax===2){u=sg<0?.5-Q[0]:Q[0]+.5;v=Q[1]+.5}else if(ax===1){u=Q[0]+.5;v=sg<0?Q[2]+.5:.5-Q[2]}else{u=sg<0?Q[2]+.5:.5-Q[2];v=Q[1]+.5}out.push([u,v,0])})}
  else out=null});
 return out};
(()=>{const _p=E32.projection;E32.projection=function(o,type,withMap,quiet){
 // Unique UVs as a Texture Map gets a support like the others (m10.tmap.UniqueUV.cube)
 const T=E32.TYPES[type],had=T&&T.sup;if(withMap&&T&&!T.sup)T.sup='box';let ok;try{ok=_p.apply(this,arguments)}finally{if(T&&!had)delete T.sup}
 if(!ok)return ok;const c=E32.sampleCls(o),proj=c.props.filter(p=>!p.startswith41).filter(p=>/^Texture_Projection\d*$/.test(p)),pn=proj[proj.length-1];
 if(withMap){// "_0" taken: the next map is "_1" (the trailing number goes up), and the cluster lists its projections before the maps (m10.tmap.twice.cube)
  const last=c.props[c.props.length-1];if(/^_\d+$/.test(last)){const base=+last.slice(1);let k=base,nm='_'+k;const used=new Set(c.props.slice(0,-1).concat((o.props||[]).filter(x=>x!==last)));while(used.has(nm))nm='_'+(++k);
   if(nm!==last){c.props[c.props.length-1]=nm;const i=o.props.lastIndexOf(last);if(i>=0)o.props[i]=nm;if(o.tmap32&&o.tmap32[last]){o.tmap32[nm]=o.tmap32[last];delete o.tmap32[last]}}}
  c.props=c.props.filter(p=>!/^_\d+$/.test(p)).concat(c.props.filter(p=>/^_\d+$/.test(p)))}
 const uv=E41.uvs(o,withMap?'planarxy':type);if(uv&&pn){c.uv41=c.uv41||{};c.uv41[pn]=uv}return ok}})();

// ================================================================ 8. Knot commands on NURBS curves (control points and knots kept exactly)
// Set Knots Multiplicity / Make Knots Bezier / Make Knots Non-Bezier (SetCurveKnotMultiplicity). Measured (m10.crvmod.SetKnotsMultiplicity.arc.m2/m3,
// m10.crv.MakeKnotsBezier.*, m10.crv.MakeKnotsNonBezier): knot i is the i-th DISTINCT knot value (arc.knot[3] = the value 3); its multiplicity is set
// to m (at most the degree): raising it inserts the knot (the curve keeps its shape: arc m2 -> 20 control points, knots ..,3,3,..), and lowering it
// removes copies (Bezier knot 2 of the cubic back to 1: 11 control points, the original point 0,-3 back). Make Knots Bezier = multiplicity 3 on every
// knot (the clamped ends are already full). The new control points are the curve written on the new knots (exact when the curve allows it; a
// removal that changes the shape is a least-squares choice at the Greville points: NOT measured).
E41.setKnotMult=function(o,idx,m,quiet){if(!o||o.kind!=='crvlist')return 0;const cp=cpOf11(o);if(cp.closed||cp.deg<2&&m>1){if(!quiet)say('Set Knots Multiplicity: '+o.name+(cp.closed?' is closed (not handled)':' is of degree 1'));return 0}
 m=Math.max(1,Math.min(cp.deg,m|0));const M=E41.mults(E41.knots(cp)),sel=idx==null?M.map((_,i)=>i):idx;let ch=0;
 sel.forEach(i=>{if(i<=0||i>=M.length-1||!M[i])return;if(M[i][1]!==m){M[i][1]=m;ch=1}});if(!ch){if(!quiet)say('Set Knots Multiplicity: nothing to change on '+o.name);return 1}
 const K=[];M.forEach(([x,k])=>{for(let j=0;j<k;j++)K.push(x)});const c=E41.reexpress(cp,cp.deg,K);if(!c)return 0;snap();E41.setCurve(o,c);changed();
 if(!quiet)say('Knot multiplicity '+m+' on '+o.name+': '+c.p.length+' control points');return 1};
// Align Bezier Handles (AlignBezierKnotsTangents). Constants measured (m10.crvmod.AlignBezier.constants): LinearizeNextSegment 3, PrevSegment 4,
// BothSegments 5, InterSegments 6, MakeCorner 7 (the three AlignTangents constants print empty: their numbers are 0, 1, 2 by elimination, NOT measured).
// Measured on the Bezier cubic (knots 1,2,3 made Bezier), knot 2: modes 0, 1, 2 change nothing (its handles are already in line), mode 6 nothing
// (one knot: no segment between selected knots); mode 3 turns the handles of the segment AFTER the knot (the knot's forward handle and the next knot's
// backward handle) to point along the straight line between the two knots, each keeping its length (0.4624,-1.5198 and 1.1246,-0.8321); mode 4
// the segment BEFORE it; mode 5 both. Mode 6 on two selected knots: the segments between them (NOT measured); modes 0-2 on handles out of line:
// 0 both turned to their mean direction, 1 the backward one to the forward one's line, 2 the forward one to the backward one's line (NOT measured);
// mode 7 corner: both handles on the lines to the neighbouring knots (NOT measured).
E41.ALIGN={AlignTangentsMean:0,AlignTangentsBackToForward:1,AlignTangentsForwardToBack:2,LinearizeNextSegment:3,LinearizePrevSegment:4,LinearizeBothSegments:5,LinearizeInterSegments:6,MakeCorner:7};
E41.alignBezier=function(o,idx,mode,quiet){if(!o||o.kind!=='crvlist')return 0;const cp=cpOf11(o);if(cp.closed)return 0;const d=cp.deg,K=E41.knots(cp),M=E41.mults(K);
 const P=cp.p.map(p=>p.slice()),first=x=>K.findIndex(k=>Math.abs(k-x)<1e-9),bez=i=>i>=0&&i<M.length&&(M[i][1]>=d||i===0||i===M.length-1),at=i=>i===0?0:i===M.length-1?P.length-1:first(M[i][0]);
 const unit=v=>{const l=Math.hypot(...v);return l>1e-12?v.map(x=>x/l):null},len=v=>Math.hypot(...v);
 const lin=(i,j)=>{if(!bez(i)||!bez(j))return;const a=at(i),b=at(j),A=P[a],B=P[b],u=unit(sub(B,A));if(!u)return;
  if(a+1<P.length&&a+1!==b){const L=len(sub(P[a+1],A));P[a+1]=A.map((x,k)=>x+u[k]*L)}if(b-1>=0&&b-1!==a){const L=len(sub(P[b-1],B));P[b-1]=B.map((x,k)=>x-u[k]*L)}};
 const S=[...new Set(idx)].filter(i=>i>=0&&i<M.length).sort((x,y)=>x-y);
 S.forEach(i=>{if(!bez(i))return;const a=at(i);
  if(mode===3)lin(i,i+1);else if(mode===4)lin(i-1,i);else if(mode===5){lin(i-1,i);lin(i,i+1)}
  else if(mode===7){if(i>0)lin(i-1,i);if(i<M.length-1)lin(i,i+1)}
  else if(mode<=2&&a>0&&a<P.length-1){const A=P[a],bk=sub(P[a-1],A),fw=sub(P[a+1],A),ub=unit(bk),uf=unit(fw);if(!ub||!uf)return;
   let dir=mode===0?unit(uf.map((x,k)=>x-ub[k])):mode===1?uf:ub.map(x=>-x);if(!dir)return;P[a-1]=A.map((x,k)=>x-dir[k]*len(bk));P[a+1]=A.map((x,k)=>x+dir[k]*len(fw))}});
 if(mode===6)for(let q=0;q+1<S.length;q++)for(let i=S[q];i<S[q+1];i++)lin(i,i+1);
 snap();E41.setCurve(o,{...cp,p:P,knots:K});changed();if(!quiet)say('Aligned Bezier handles of '+o.name+' (mode '+mode+')');return 1};
// Inverse (operator CrvInverse, measured m10.crvmod.Inverse.arc / .cubic): the control points in reverse order, knots mirrored (0,0,0,1,..,16,16,16 stays).
E41.inverse=function(o){const cp=cpOf11(o);if(cp.loose)return 0;const K=cp.closed?null:E41.knots(cp),hi=K?K[K.length-1]:0,lo=K?K[0]:0;
 snap();E41.setCurve(o,{...cp,p:cp.p.slice().reverse(),knots:K?K.slice().reverse().map(x=>hi+lo-x):cp.knots});return 1};
// Open/Close (CrvOpenClose, measured m10.crvmod.OpenClose.cubic / circle / line): the control points stay; an open curve becomes closed (periodic: the
// cubic's 7 points, the 3-point degree-1 line), a closed one open with clamped ends on the same points (circle: 16 points, knots 0,0,0,1,..,13,13,13).
E41.openClose=function(o){const cp=cpOf11(o);if(cp.loose)return 0;snap();
 if(cp.closed)E41.setCurve(o,{p:cp.p.map(p=>p.slice()),deg:cp.deg,closed:false,knots:NC11.knotsOpen(cp.p.length,cp.deg)});
 else{const c={p:cp.p.map(p=>p.slice()),deg:cp.deg,closed:true},N=c.p.length*(c.deg>1?4:1),v=[];for(let i=0;i<N;i++)v.push(NC11.at(c,i/N*c.p.length));o.v=v;o.f=[v.map((_,i)=>i)];o.open=false;o.cp=c;o.cpSig=sig11(o.v);dirty(o)}return 1};
// Reparameterize (CrvReparam, measured m10.crvmod.Reparameterize.uneven, settings reparam 1 and 2): unevenly spaced control points kept, knots kept:
// nothing changes on a curve AfterImage holds as control points (engine7 resampled the drawn points). What it changes elsewhere is NOT measured.
(()=>{const _c=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim(),fn=_c.apply(this,arguments);
 if(!/Modify > Curve$/.test(P))return fn;
 const curves=()=>sels.filter(o=>o.kind==='crvlist'&&!cpOf11(o).loose);
 const knotSel=o=>{if(comp!=='point'||!cs.size)return null;const c=cpOf11(o),M=E41.mults(E41.knots(c));return[...new Set([...cs].map(i=>{const p=o.v[i];let best=0,bd=1e30;M.forEach(([x],k)=>{const q=NC11.at(c,x),dd=Math.hypot(...sub(p,q));if(dd<bd){bd=dd;best=k}});return best}))]};
 if(n==='inverse')return()=>{const L=curves();if(!L.length)return fn&&fn();lastCmd=[P,label];L.forEach(E41.inverse);changed();say('Inverted '+L.map(o=>o.name).join(', '))};
 if(n==='open/close')return()=>{const L=curves();if(!L.length)return fn&&fn();lastCmd=[P,label];L.forEach(E41.openClose);changed();say('Opened/closed '+L.map(o=>o.name).join(', '))};
 if(n==='reparameterize')return()=>{const L=curves();if(!L.length)return fn&&fn();lastCmd=[P,label];say('Reparameterize: '+L.map(o=>o.name).join(', ')+' unchanged (control points and knots kept, as measured)')};
 const KM={'make knots bezier':['m',3],'make knots non-bezier':['m',1],'set knots multiplicity':['ask'],'align bezier handles':['a',0],'align bezier handles back to forward':['a',1],'align bezier handles forward to back':['a',2],'make bezier-knots corners':['a',7],'make knot segments linear':['a',5]}[n];
 if(KM)return()=>{const o=curves()[0];if(!o)return fn&&fn();const ks=knotSel(o);lastCmd=[P,label];
  if(KM[0]==='m')return E41.setKnotMult(o,ks,KM[1]);if(KM[0]==='a')return E41.alignBezier(o,ks||E41.mults(E41.knots(cpOf11(o))).map((_,i)=>i),KM[1]);
  ask('Knot multiplicity (1 smooth, 3 Bezier)',[['Multiplicity','3']],([a])=>E41.setKnotMult(o,ks,+a))};
 return fn}})();

// ================================================================ 9. Create > Curve > Extract from Surface on knot curves and boundaries (CrvExtract)
// Measured (m10.crv.ExtractFromSurface.knotcrvu / knotcrvv / bndry0 / bndry1 on the NURBS grid): the curve is the surface's own row or column of
// control points at that knot -- knotcrvu[3]: u = 3 (x = -1), 11 control points from z = 4 to -4 with the v knots 0,0,0,1,..,8,8,8; knotcrvv[3]:
// v = 3 (z = 1) along x; bndry[0] the u = 0 edge (x = -4, z from 4 to -4), bndry[1] the v-end edge (z = -4, x from -4 to 4). bndry[2] / [3]
// are taken as the u-end / v-start edges (NOT measured). The new curve is a separate object at the origin.
E41.extractSurfCurve=function(s,kind,i){const c=s&&s.cp;if(!c||!c.u||s.cpSig!==sig11(s.v)||c.subs41)return null;const W=world(s),R=[];for(let j=0;j<c.nv;j++)R.push(c.p.slice(j*c.nu,(j+1)*c.nu).map(W));
 const KU=E41.fullK(c.u,c.nu),KV=E41.fullK(c.v,c.nv),dU={deg:c.u.deg,closed:c.u.closed,knots:KU},dV={deg:c.v.deg,closed:c.v.closed,knots:KV};
 const isoU=u=>({p:R.map(r=>NC11.at({...dU,p:r},u)),...dV}),isoV=v=>{const cols=[];for(let k=0;k<c.nu;k++)cols.push(NC11.at({...dV,p:R.map(r=>r[k])},v));return{p:cols,...dU}};
 const MU=E41.mults(KU||[]),MV=E41.mults(KV||[]);let crv=null;
 if(kind==='u'&&MU[i])crv=isoU(MU[i][0]);else if(kind==='v'&&MV[i])crv=isoV(MV[i][0]);
 else if(kind==='b'){crv=i===0?isoU(MU[0][0]):i===1?isoV(MV[MV.length-1][0]):i===2?isoU(MU[MU.length-1][0]):isoV(MV[0][0])}
 if(!crv)return null;return E34.mkCrv('crvlist',{p:crv.p,deg:crv.deg,closed:!!crv.closed,knots:crv.knots})};

// ================================================================ 10. Surface knot removal, curve start shift
// Remove Knot (RemoveSrfKnot, measured m10.srfmod.RemoveKnot.knotcrvu / knotcrvv on the NURBS grid, knot 3): the knot value 3 leaves that direction's
// knots (0,0,0,1,2,4,5,..,8,8,8), one row / column of control points fewer (110), the surface written on the new knots at their Greville points
// (row x = -4, -3.6667, -3, -1.6667, -0.3333, 1, 2, ...: exact here because the grid is flat and even).
E41.srfRows=s=>{const c=s.cp,R=[];for(let j=0;j<c.nv;j++)R.push(c.p.slice(j*c.nu,(j+1)*c.nu).map(p=>p.slice()));return R};
E41.removeSrfKnot=function(s,dir,i){const c=s&&s.cp;if(!c||!c.u||s.cpSig!==sig11(s.v)||c.subs41)return 0;const D=dir==='u'?c.u:c.v,n=dir==='u'?c.nu:c.nv;if(D.closed)return 0;
 const K=E41.fullK(D,n),M=E41.mults(K);if(!(i>0&&i<M.length-1))return 0;M[i][1]--;const K2=[];M.forEach(([x,k])=>{for(let j=0;j<k;j++)K2.push(x)});
 let R=E41.srfRows(s);const fit=row=>E41.reexpress({p:row,deg:D.deg,closed:false,knots:K},D.deg,K2).p;
 if(dir==='u')R=R.map(fit);else{const cols=R[0].map((_,k)=>fit(R.map(r=>r[k])));R=cols[0].map((_,j)=>cols.map(col=>col[j]))}
 const U=dir==='u'?{deg:c.u.deg,closed:false,knots:K2}:{...c.u,knots:E41.fullK(c.u,c.nu)},V=dir==='v'?{deg:c.v.deg,closed:false,knots:K2}:{...c.v,knots:E41.fullK(c.v,c.nv)};
 snap();lastGrid=null;G11.surf(s,R,U,V);changed();say('Removed '+dir+' knot '+i+' of '+s.name+': '+s.cp.nu+' x '+s.cp.nv+' control points');return 1};
// Shift U (CrvShift on circle.knot[4], measured m10.zcrv.ShiftU.knot): a closed curve starts at the given knot: its control points turn round by
// that many places (16-point circle from knot 4: starts at 0,-4.1041). The whole-object form was refused (m10.zcrv.ShiftU.object).
E41.shiftU=function(o,k){const cp=cpOf11(o);if(cp.loose||!cp.closed)return 0;const n=cp.p.length;k=((k%n)+n)%n;snap();const p=cp.p.slice(k).concat(cp.p.slice(0,k)).map(q=>q.slice());
 const c={...cp,p},N=n*(c.deg>1?4:1),v=[];for(let i=0;i<N;i++)v.push(NC11.at(c,i/N*n));o.v=v;o.f=[v.map((_,i)=>i)];o.open=false;o.cp=c;o.cpSig=sig11(o.v);dirty(o);changed();return 1};

// ================================================================ 11. Get > Material: which material an object uses (name, sharing, shader)
// Measured (m10.mat.*): in a new scene an object uses the library's Scene_Material (shader Phong). Each Get > Material > <shader> command gives EVERY
// selected object a material of its own, named Material, Material1, .. (the next free name; two objects selected: cube.Material and
// sphere.Material1, each used by 1), whose shader is the one named (Phong -> Phong / Softimage.material-phong.1.0, Lambert -> material-lambert,
// Cook-Torrance -> Cooktorrance / material-cooktorr, Anisotropic -> material-ward, ICE Particle Volume -> Particle_Renderer, ... the full table below).
// Assign Material (AssignMaterial cube.Material,sphere): the sphere then uses the cube's material (used by 2). UnAssign Material: back to
// Scene_Material. Make Material Local on an object using Scene_Material: a material of its own named Material (same shader); on an object that
// already has its own material: nothing changes. The menu forms: Assign gives the FIRST selected object's material to the others (NOT measured;
// the scripted command was). The shaders' settings and the colours are not modelled (the drawn colour still comes from engine2's material()).
E41.SHADERS={'phong':['Phong','Softimage.material-phong.1.0'],'lambert':['Lambert','Softimage.material-lambert.1.0'],'blinn':['Blinn','Softimage.material-blinn.1.0'],
 'cook-torrance':['Cooktorrance','Softimage.material-cooktorr.1.0'],'strauss':['Strauss','Softimage.material-strauss.1.0'],'anisotropic':['Anisotropic','Softimage.material-ward.1.0'],
 'constant':['Constant','Softimage.material-constant.1.0'],'ice particle volume':['Particle_Renderer','XSIRTCOMPOUND.Particle Renderer.1.0'],
 'ambient occlusion':['XSIAmbientOcclusion','Softimage.XSIAmbientOcclusion.1.0'],'architectural':['Architectural','Softimage.mia_material_phen.1.0'],
 'car paint':['Car_Paint','Softimage.mi_car_paint_phen.1.0'],'toon host':['Toon_Host','Softimage.sitoon_host.1.0'],'toon paint':['Toon_Paint','Softimage.sitoon_paint.1.0'],
 'toon paint ambient':['Toon_Paint_Ambient','Softimage.sitoon_paint_ambient.1.0'],'toon paint and host':['Toon_Paint_and_Host','Softimage.sitoon_paint_and_host.1.0'],
 'toon paint highlight':['Toon_Paint_Highlight','Softimage.sitoon_paint_highlight.1.0'],'toon paint rimlight':['Toon_Paint_Rimlight','Softimage.sitoon_paint_rimlight.1.0'],
 'toon paint rounded':['Toon_Paint_Rounded','Softimage.sitoon_paint_rounded.1.0']};
E41.SCENEMAT={name:'Scene_Material',shader:'Phong',progid:'Softimage.material-phong.1.0',lib:1};
E41.matOf=o=>o.mat41||E41.SCENEMAT;
E41.matName=()=>{const used=new Set(objs.filter(o=>o.mat41).map(o=>o.mat41.name));let n='Material',i=0;while(used.has(n))n='Material'+(++i);return n};
E41.matUse=m=>objs.filter(o=>o.kind!=='null'&&o.kind!=='camera'&&o.kind!=='light'&&E41.matOf(o).name===m.name).length;
E41.newMat=function(list,key){const S=E41.SHADERS[key];if(!S)return 0;list.forEach(o=>{o.mat41={name:E41.matName(),shader:S[0],progid:S[1]}});return 1};
E41.assignMat=function(src,list){const m=E41.matOf(src);list.forEach(o=>{if(o!==src)o.mat41=m.lib?undefined:{...m}});return 1};
E41.unassignMat=list=>{list.forEach(o=>{delete o.mat41});return 1};
E41.makeLocal=list=>{list.forEach(o=>{if(!o.mat41){const m=E41.SCENEMAT;o.mat41={name:E41.matName(),shader:m.shader,progid:m.progid}}});return 1};
E41.matInfo=o=>{const m=E41.matOf(o);return{name:m.name,usedby:E41.matUse(m),shader:m.shader,progid:m.progid}};
(()=>{const _c=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim(),fn=_c.apply(this,arguments);
 if(!/Get > Material$/.test(P))return fn;
 if(E41.SHADERS[n])return()=>{const L=sels.slice();if(L.length)E41.newMat(L,n);if(fn)fn();else{changed();say(label+' material on '+L.map(o=>o.name).join(', '))}};
 if(n==='assign material')return()=>{if(sels.length<2)return say('Assign Material: select the object whose material to give, then the objects to receive it');snap();E41.assignMat(sels[0],sels.slice(1));changed();say('Assigned '+E41.matOf(sels[0]).name+' to '+sels.slice(1).map(o=>o.name).join(', '))};
 if(n==='unassign material')return()=>{if(!sels.length)return say('UnAssign Material: select objects');snap();E41.unassignMat(sels);changed();say(sels.map(o=>o.name).join(', ')+' now use Scene_Material')};
 if(n==='make material local')return()=>{if(!sels.length)return say('Make Material Local: select objects');snap();E41.makeLocal(sels);changed();say('Local materials: '+sels.map(o=>o.name+'.'+E41.matOf(o).name).join(', '))};
 return fn}})();

// ================================================================ 12. Skeleton: Align Root to First Bone, Key All Bone Rotations
// Align Root to First Bone (measured m10.skel.AlignRootToFirstBone.slanted / movedroot): the root takes the first bone's global ORIENTATION (0,0,53.13
// for the slanted chain; 24.79,17.46,57.00 when the root had been turned 30 about Y first), stays where it is, and every element of the chain keeps
// its global transform (the bone's local rotation becomes 0, the effector's local values follow). The command may be given any element of the chain.
// Was (engine6): the root's centre moved to the first bone's start.
E41.chainRoot=o=>{if(!o)return null;const r=o.chain&&o.chain.root?objs.find(q=>q.name===o.chain.root):null;return r||(o.chain&&o.chain.role==='root'?o:null)};
E41.chainBones=r=>objs.filter(q=>q.chain&&q.chain.root===r.name&&q.chain.role==='bone');
E41.alignRoot=function(o){const r=E41.chainRoot(o);if(!r)return 0;const B=E41.chainBones(r);if(!B.length)return 0;
 const kids=objs.filter(q=>q!==r&&q.chain&&q.chain.root===r.name),keep=kids.map(q=>[q,gx20(q)]),G=gx20(B[0]);snap();setG20(r,{M:G.M});keep.forEach(([q,g])=>setG20(q,g));changed();return 1};
// Key All Bone Rotations (measured m10.skel.KeyAllBoneRotations.eff / .root): every BONE of the chain gets rotation keys at the current frame (rotx,
// roty, rotz = its local rotation: 0,0,53.13 / 0,0,-38.13 / 0,0,45); the root and the effector get none, whichever element was given.
// AfterImage keys whole transforms (engine2's key format); the keyed channels are recorded in o.keyCh41[frame].
E41.keyBones=function(o){const r=E41.chainRoot(o);if(!r)return 0;const B=E41.chainBones(r);if(!B.length)return 0;snap();
 B.forEach(b=>{(b.keys=b.keys||{})[frame]={pos:b.pos.slice(),rot:b.rot.slice(),scl:b.scl.slice()};(b.keyCh41=b.keyCh41||{})[frame]=['rotx','roty','rotz']});
 changed();say('Rotation keys at frame '+frame+' on '+B.map(b=>b.name).join(', '));return 1};
E41.localRot=o=>{const P=pgx20(o),G=gx20(o);return eul20(mm20(tr20(P.M),G.M),o.rot)};
(()=>{const _c=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim(),fn=_c.apply(this,arguments);
 if(/Create > Skeleton$/.test(P)){
  if(n==='align root to first bone')return()=>{if(sel&&E41.chainRoot(sel)&&E41.alignRoot(sel))return say('Root '+E41.chainRoot(sel).name+' turned to its first bone (the chain stays where it is)');return fn&&fn()};
  if(n==='key all bone rotations')return()=>{if(sel&&E41.chainRoot(sel)&&E41.keyBones(sel))return;return fn&&fn()}}
 return fn}})();

// ================================================================ 13. Edit > Cut / Copy / Paste; Stand-in and Geometry Shader names
// Measured (m10.edit.CopyPaste / CutPaste): Paste makes the copy under the selected object if there is one (cube copied, cube still selected: the copy
// cube1 is a child of cube, at the same global place 2,0,0), else under the scene root; the copy is named with the next number (cube1) even when the
// original was cut away; the selection is left as it was (the cube stays selected; after Cut nothing is selected).
// Measured (m10.zprim.StandIn / GeoShader, the StandIn / GeoShader commands): the new objects are named standin and GeoShader (types standin / GeoShader;
// AfterImage still makes nulls).
E41.nextName=b=>{const base=b.replace(/\d+$/,'');let i=1,n=base+i;while(objs.some(o=>o.name===n))n=base+(++i);return n};
(()=>{const _c=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim(),fn=_c.apply(this,arguments);
 if(/^Edit/.test(P)&&n==='paste')return()=>{if(typeof clip==='undefined'||!clip)return say('Nothing copied yet');const L=JSON.parse(clip),host=sel,keepSel=sels.slice();snap();
  const made=L.map(o=>{const c=JSON.parse(JSON.stringify(o));c.name=E41.nextName(o.name);delete c.parent;objs.push(c);return c});
  // global place of each copy = the copied object's global place at copy time (kept in clip as its own pos when it had no parent)
  made.forEach(c=>{const G=gx20(c);if(host){c.parent=host.name;setG20(c,G)}});setSel(keepSel);changed();say('Pasted '+made.map(c=>c.name).join(', ')+(host?' under '+host.name:''))};
 if(/Get > Primitive$/.test(P)&&(n==='stand-in'||n==='geometry shader primitive'))return()=>{const n0=objs.length;fn&&fn();const o=objs[n0];if(o&&o===sel){o.name=uniq(n==='stand-in'?'standin':'GeoShader');o.type41=n==='stand-in'?'standin':'GeoShader';changed()}};
 return fn}})();
