// ================================================================ engine64: round 64 (workspace a64), NURBS generators of the Model ledger
// Hand-written from the m62 measurements (golden/softimage-results25.txt). Only rules the measurements settle are built; see the notes.
const E64={};
// ---------------------------------------------------------------- small NURBS helpers (knots in Softimage's form: n + degree - 1 values)
E64.full=K=>[K[0]].concat(K,[K[K.length-1]]);
E64.basis=function(K,deg,i,t){// Cox-de Boor on the full knot vector F, basis i at t (t at the domain end belongs to the last span)
 const F=E64.full(K),n=F.length-deg-1,N=new Array(F.length-1).fill(0);let s=-1;
 for(let j=0;j<F.length-1;j++)if(F[j]<=t&&t<F[j+1]){s=j;break}if(s<0)for(let j=F.length-2;j>=0;j--)if(F[j]<F[j+1]){s=j;break}N[s]=1;
 for(let d=1;d<=deg;d++)for(let j=0;j+d<F.length-1;j++){const a=F[j+d]-F[j]?(t-F[j])/(F[j+d]-F[j])*N[j]:0,b=F[j+d+1]-F[j+1]?(F[j+d+1]-t)/(F[j+d+1]-F[j+1])*N[j+1]:0;N[j]=a+b}
 return i<n?N[i]:0};
// Boehm knot insertion on a list of points (any dimension), knots in Softimage's form
E64.insert=function(K,P,deg,u){const F=E64.full(K);let k=-1;for(let j=0;j<F.length-1;j++)if(F[j]<=u&&u<F[j+1])k=j;if(k<0)return{K,P};
 const Q=[];for(let i=0;i<=P.length;i++){if(i<=k-deg)Q.push(P[i].slice());else if(i>k)Q.push(P[i-1].slice());else{const a=(u-F[i])/(F[i+deg]-F[i]);Q.push(P[i-1].map((x,c)=>(1-a)*x+a*P[i][c]))}}
 return{K:E64.addKnot(K,u),P:Q}};
E64.addKnot=(K,u)=>{const K2=K.slice();let at=K2.findIndex(x=>x>u);if(at<0)at=K2.length;K2.splice(at,0,u);return K2};
E64.norm=K=>{const a=K[0],b=K[K.length-1]-a||1;return K.map(x=>(x-a)/b)};
// ---------------------------------------------------------------- Modify > Surf. Mesh > Extend to Curve (ApplyTopoOp "ExtendSrfToCrv")
// Measured (m10.srfmod.ExtendToCurve.bndry; m62.extend.arc.bndry1-3, m62.extend.line.bndry0-3, m62.extend.line.cont0; NURBS grid 8 x 8):
//  - bndry[0] = the u-start edge, [1] the v-end edge, [2] the u-end edge, [3] the v-start edge. The target curve's start goes with the edge's
//    start (no flipping in any of the 9 cases).
//  - along the edge the surface and the curve are put on one knot vector (both normalised to 0..1, the union of their knots: the grid's 8
//    spans and the arc's 16 give 16; a straight line is raised to a cubic first). L_j = the curve's j-th control point, B_j = the edge's.
//  - across, the extension is one cubic span; the original's own knots are normalised to 0..1 and the span is E long, put before or after them
//    (measured 0.25, 1.25, 0.2862, 0.8224, 1.2046): E = the mean of |L_j - B_j| divided by the mean length of the surface's control rows
//    across (8 on the grid). NOT reproduced: three cases where that mean is within 10% of the rows' length (0.9112, 0.9193, 1.0223) were
//    measured as exactly 1; no rule for that was found, so it is left out.
//  - Continuity 0: the row becomes L, L + (B-L)/3, L + 2(B-L)/3, B, then the original row (knot of multiplicity 3 at the join).
//    Continuity 2 (the starting value): L, L + (B-L)/3, Q2, then the original row without its first two points (a simple knot at the join),
//    Q2 chosen so that the extended surface still passes through B at the join (exact on every measured row). Continuity 1 is not measured:
//    it is treated as 2.
E64.extendToCurve=function(o,b,crv,P){P=Object.assign({cont:2},P||{});const cp=o.cp;if(!cp||!cp.nu||o.cpSig!==sig11(o.v))return say('Extend to Curve: '+o.name+' has no control points to extend'),null;
 if(cp.u.closed||cp.v.closed)return say('Extend to Curve: closed surfaces are not measured; nothing done'),null;
 const kn=(d,n)=>{const K=d.knots?d.knots.slice():NC11.knotsOpen(n,d.deg);while(K.length<n+d.deg-1)K.push(K[K.length-1]);return K};// stored knot lists may lack the last repeat (H41 pads them the same way)
let U={deg:cp.u.deg,K:E64.norm(kn(cp.u,cp.nu))},V={deg:cp.v.deg,K:E64.norm(kn(cp.v,cp.nv))};
 if(U.deg!==3||V.deg!==3)return say('Extend to Curve: only cubic surfaces are measured; nothing done'),null;
 let rows=[];for(let j=0;j<cp.nv;j++)rows.push(cp.p.slice(j*cp.nu,(j+1)*cp.nu).map(p=>p.slice()));
 // put the edge direction along u of a working grid: alongU = the edge runs along u (bndry 1 / 3)
 const alongU=b===1||b===3,atEnd=b===1||b===2;let G=alongU?rows:rows[0].map((_,i)=>rows.map(r=>r[i])),EK=alongU?U:V,XK=alongU?V:U;// G[x][e]
 // the target curve in the surface's own space, cubic, on 0..1
 const W=G11.world(crv),toL=unworld20(o);let C={p:W.p.map(toL),deg:W.deg,K:null};if(W.closed)return say('Extend to Curve: a closed target curve is not measured; nothing done'),null;
 if(C.deg===1&&C.p.length===2){const[a,c]=C.p;C={p:[0,1,2,3].map(i=>a.map((x,k)=>x+(c[k]-x)*i/3)),deg:3,K:[0,0,0,1,1,1]}}
 else if(C.deg===3)C.K=E64.norm(W.knots?W.knots.slice():NC11.knotsOpen(C.p.length,3));else return say('Extend to Curve: only lines and cubic curves are measured as targets; nothing done'),null;
 // one knot vector along the edge
 const inner=K=>K.slice(2,K.length-2),union=[...new Set(inner(EK.K).concat(inner(C.K)).map(x=>+x.toFixed(12)))].sort((a,c)=>a-c);
 for(const u of union){if(!EK.K.some(x=>Math.abs(x-u)<1e-12)){const K0=EK.K;G=G.map(r=>E64.insert(K0,r,3,u).P);EK={deg:3,K:E64.addKnot(K0,u)}}
  if(!C.K.some(x=>Math.abs(x-u)<1e-12)){const r=E64.insert(C.K,C.p,3,u);C.K=r.K;C.p=r.P}}
 // G[x][e]: x across (0..nx-1), e along the edge. Edge row = G[0] (start) or G[last] (end); inward order from the edge
 const nx=G.length,edge=atEnd?G[nx-1]:G[0],inward=e=>(atEnd?G.map(r=>r[e]).reverse():G.map(r=>r[e])),Xin=atEnd?XK.K.map(x=>1-x).reverse():XK.K.slice();
 const L=C.p,len=r=>r.reduce((s,p,i)=>i?s+Math.hypot(...sub(p,r[i-1])):0,0),rowsAcross=edge.map((_,e)=>inward(e)),meanLen=rowsAcross.reduce((s,r)=>s+len(r),0)/rowsAcross.length;
 const E=P.E!=null?+P.E:L.reduce((s,p,e)=>s+Math.hypot(...sub(p,edge[e])),0)/L.length/(meanLen||1);// P.E: an explicit span (used only to check the rest of the construction)
 const cont=+P.cont===0?0:2,Kx=cont===0?[0,0,0,E,E].concat(Xin.slice(2).map(x=>E+x)):[0,0,0].concat(Xin.slice(2).map(x=>E+x));
 const newCols=rowsAcross.map((r,e)=>{const Lp=L[e],B=r[0],t1=B.map((x,k)=>Lp[k]+(x-Lp[k])/3);
  if(cont===0)return[Lp,t1,B.map((x,k)=>Lp[k]+2*(x-Lp[k])/3)].concat(r.map(p=>p.slice()));
  const n1=E64.basis(Kx,3,1,E),n2=E64.basis(Kx,3,2,E),n3=E64.basis(Kx,3,3,E),Q3=r[2],Q2=B.map((x,k)=>(x-n1*t1[k]-n3*Q3[k])/n2);
  return[Lp,t1,Q2].concat(r.slice(2).map(p=>p.slice()))});
 // back to the surface's orientation
 let KxOut=Kx;let cols=newCols;if(atEnd){const T=Kx[Kx.length-1];KxOut=Kx.map(x=>T-x).reverse();cols=newCols.map(c=>c.slice().reverse())}
 // cols[e][x]; working grid G'[x][e]
 const nX=cols[0].length,Gn=[...Array(nX).keys()].map(x=>cols.map(c=>c[x]));
 const R2=alongU?Gn:Gn[0].map((_,i)=>Gn.map(r=>r[i])),Uo=alongU?{deg:3,closed:false,knots:EK.K}:{deg:3,closed:false,knots:KxOut},Vo=alongU?{deg:3,closed:false,knots:KxOut}:{deg:3,closed:false,knots:EK.K};
 G11.surf(o,R2,Uo,Vo);o.extend64={bound:1,cont:+P.cont,scl:1,curve:crv.name,bndry:b,E};changed();
 say('Extend to Curve: '+o.name+' extended from boundary '+b+' to '+crv.name+' ('+R2[0].length+' x '+R2.length+' control points, extension span '+E.toFixed(4)+')');return o};
// script: ApplyTopoOp "ExtendSrfToCrv", "grid.bndry[N];curve"
(()=>{const _r=run;run=function(text){const m=String(text).trim().match(/^(?:Set\s+\w+\s*=\s*)?ApplyTopoOp\s*\(?\s*"ExtendSrfToCrv"\s*,\s*"([^".]+)\.bndry\[(\d)\]\s*;\s*([^"]+)"/i);
 if(m){const f=n=>objs.find(o=>o.name.toLowerCase()===n.trim().toLowerCase()),o=f(m[1]),c=f(m[3]);if(!o||!c)return say('ApplyTopoOp "ExtendSrfToCrv": no object named '+(o?m[3]:m[1]));snap();return E64.extendToCurve(o,+m[2],c)}
 return _r.apply(this,arguments)}})();
window.E41=window.E41||{};E41.extendToCurve=function(o,bnd,c,P){return E64.extendToCurve(o,Array.isArray(bnd)?+bnd[1]:+bnd,c,P)};
// ---------------------------------------------------------------- Create > Surf. Mesh / Poly. Mesh > Curve Net (ApplyGenOp "CrvNet", groups "a,b;c,d")
// Measured (m10.gen.CurveNet.*.groups / .curved, m62.crvnet.*; NURBS and mesh):
//  - the surface is linear (degree 1, two control rows) across one family. Built here only where the measurements settle it:
//    (a) every curve straight (degree 1, two points): the bilinear patch on the four outer corners (2 x 2 control points, knots 0,1 both ways;
//        measured with 2 x 2, 3 x 2 and 3 x 3 lines; the middle lines are not used);
//    (b) two curved curves crossed by two straight lines: the ruled surface between the two curved ones (their control points paired, same
//        structure), across-knots 0, E with E = mean distance between paired control points / mean control-polygon length of the two curves
//        (measured 0.8547, 0.7486 and 1).
//  - point order: the first (fast) index runs along the family with MORE curves, or along the second group's curves when both have as many.
//  - polygon mesh: the surface read once per span (Subdivision Type 0, 1 per span): 4 points, 1 polygon in every measured case.
//  NOT built (measured, rule not found): three or more CURVED curves in one family (the result is a ruled surface whose ends do not follow
//  the outer curves: m62.crvnet.curved3first). Those keep AfterImage's earlier loft and say so.
E64.curveNet=function(A,B,kind){const W=c=>G11.world(c),straight=c=>{const w=W(c);return w.deg===1&&w.p.length===2},poly=p=>p.reduce((s,q,i)=>i?s+Math.hypot(...sub(q,p[i-1])):0,0);
 const moreA=A.length>B.length;let rows,U,V,E=1;
 if(A.concat(B).every(straight)){const F=moreA?A:B,f0=W(F[0]).p,f1=W(F[F.length-1]).p;
  // fast index along the curves of family F: rows = [F0 start, F0 end], [Flast start, Flast end]; for a tie F = the second group (B)
  rows=[[f0[0],f0[1]],[f1[0],f1[1]]];U={deg:1,closed:false,knots:[0,1]};V={deg:1,closed:false,knots:[0,1]}}
 else{const curved=[A,B].find(g=>g.length===2&&g.every(c=>!straight(c))),other=curved===A?B:A;
  if(!curved||other.length!==2||!other.every(straight))return null;const c0=W(curved[0]),c1=W(curved[1]);
  if(c0.p.length!==c1.p.length||c0.deg!==c1.deg||JSON.stringify(c0.knots||null)!==JSON.stringify(c1.knots||null)||c0.closed||c1.closed)return null;
  E=c0.p.reduce((s,p,i)=>s+Math.hypot(...sub(c1.p[i],p)),0)/c0.p.length/((poly(c0.p)+poly(c1.p))/2||1);
  const kc=E64.norm(c0.knots?c0.knots.slice():NC11.knotsOpen(c0.p.length,c0.deg));
  // a tie (2 and 2): fast index along the second group = across the ruling when the curved pair is the first group
  if(curved===A){rows=c0.p.map((p,i)=>[p.slice(),c1.p[i].slice()]);U={deg:1,closed:false,knots:[0,E]};V={deg:c0.deg,closed:false,knots:kc}}
  else{rows=[c0.p.map(p=>p.slice()),c1.p.map(p=>p.slice())];U={deg:c0.deg,closed:false,knots:kc};V={deg:1,closed:false,knots:[0,E]}}}
 if(kind==='polymsh'){const o=G11.make('polymsh','polymsh',rows,U,V);changed();return o}
 const o=add({kind:'surfmsh',name:uniq('surfmsh'),v:[],f:[]});G11.surf(o,rows,U,V);o.net64={a:A.map(c=>c.name),b:B.map(c=>c.name)};changed();return o};
(()=>{const _r=run;run=function(text){const m=String(text).trim().match(/^(?:Set\s+\w+\s*=\s*)?ApplyGenOp\s*\(?\s*"CrvNet"\s*,\s*"(\w+)"\s*,\s*"([^";]+);([^"]+)"/i);
 if(m){const f=n=>objs.find(o=>o.name.toLowerCase()===n.trim().toLowerCase()),A=m[2].split(',').map(f),B=m[3].split(',').map(f);if(A.concat(B).some(x=>!x))return say('ApplyGenOp "CrvNet": a curve name was not found');
  snap();const o=E64.curveNet(A,B,/Mesh/i.test(m[1])?'polymsh':'surfmsh');if(!o)return say('Curve Net: this kind of net (three or more curved curves in a family, or curved curves both ways) is measured but its rule is not found; nothing made');
  say('Curve Net: '+o.name+' from '+A.map(c=>c.name).join(',')+' ; '+B.map(c=>c.name).join(','));return o}
 return _r.apply(this,arguments)}})();
(()=>{const _c=cmd;cmd=function(P,label){const n=E39.cmdName(label),f=_c(P,label);
 if(/^Create > (Surf|Poly)\. Mesh$/.test(P)&&n==='curve net')return()=>{const c=crvs();if(c.length<4)return f&&f();const h=Math.floor(c.length/2);lastCmd=[P,label];snap();
  const o=E64.curveNet(c.slice(0,h),c.slice(h),/Poly/.test(P)?'polymsh':'surfmsh');if(!o){undoS.pop();return f&&f()}say('Curve Net: '+o.name+' from '+c.slice(0,h).map(x=>x.name).join(',')+' crossed by '+c.slice(h).map(x=>x.name).join(','));return o};
 return f}})();
