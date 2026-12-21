
// ================================================================ engine52: the Loft V knot for closed curves (m50 / m52 measurements, workspace a52)
// Hand-written.
const E52={};
// Measured: the knot between two sections is the mean distance between matching control points (round 48) -- exactly so for open curves
// (m50.loft.lines.* 4/4; m52.loft.cubic4.scaled 4.108, m52.loft.cubic7.scaled 4.5579). For CLOSED curves the control points used are those
// of the curve rewritten in open (clamped) form: the same curve, cut at its start (parameter 0) with a full-multiplicity knot there, which for
// the 16-point circle gives 19 control points: the seam point, two points next to it pulled in (0.9746 and 0.9829 of the radius), the 13 others
// unchanged, and the same two again at the other end. The mean over those 19 is what was measured:
//  * concentric circles r1 / r3 and r1 / r2 in one plane (m52.loft.circle.flat.*): 2.0429 and 1.0215 = (2 x 0.97463 + 2 x 0.98294 + 15) / 19
//    = 0.99553 of the control-point radius difference;
//  * circle against a scaled circle 3 along the axis (m50.loft.circle.half / double / ten, m46.loft.half.z / double.z);
//  * circles moved along or across their axis (all distances equal: unchanged).
// Because the seam is a particular place, sections offset in their own plane give unequal knots for symmetric setups, as measured
// (m46.loft.half.y 3.2888; m10.gen.Loft.Nurbs.comma 3.2888 then 3.4924); those are checked by the comparisons, not assumed.
E52.basis=function(U,d,t){const m=U.length-d-1,N=new Array(m).fill(0);let k=-1;for(let i=0;i<U.length-1;i++)if(U[i]<=t&&t<U[i+1]&&U[i]<U[i+1])k=i;
 if(k<0){for(let i=U.length-2;i>=0;i--)if(U[i]<U[i+1]){k=i;break}}const n0=new Array(U.length-1).fill(0);n0[k]=1;let Nn=n0;
 for(let p=1;p<=d;p++){const nx=new Array(U.length-1-p).fill(0);for(let i=0;i<nx.length;i++){const a=U[i+p]-U[i],b=U[i+p+1]-U[i+1];nx[i]=(a?(t-U[i])/a*Nn[i]:0)+(b?(U[i+p+1]-t)/b*Nn[i+1]:0)}Nn=nx}
 for(let i=0;i<m;i++)N[i]=Nn[i]||0;return N};
// the clamped control points of a closed curve (its own parameter 0 .. spans), by solving for the open curve that passes through the same
// points (exact: the closed curve is one of the open ones, so the fit has no error)
E52.clamped=function(cp){if(!cp.closed||cp.deg<2)return cp.p.map(p=>p.slice());const d=cp.deg,n=NC11.spans(cp),U=[];for(let i=0;i<=d;i++)U.push(0);for(let i=1;i<n;i++)U.push(i);for(let i=0;i<=d;i++)U.push(n);
 const m=n+d,T=[];for(let s=0;s<n;s++)for(let k=0;k<6;k++)T.push(s+k/6);T.push(n);
 const rows=T.map(t=>E52.basis(U,d,t)),pts=T.map(t=>NC11.at(cp,t)),AtA=[...Array(m)].map(()=>new Array(m).fill(0)),AtB=[...Array(m)].map(()=>[0,0,0]);
 rows.forEach((r,q)=>{for(let i=0;i<m;i++){if(!r[i])continue;for(let j=0;j<m;j++)AtA[i][j]+=r[i]*r[j];for(let k=0;k<3;k++)AtB[i][k]+=r[i]*pts[q][k]}});
 return E41.solve(AtA,AtB)};
E52.knotL=function(A,B,Wa,Wb){const CA=E52.clamped({...A,p:A.p.map(Wa)}),CB=E52.clamped({...B,p:B.p.map(Wb)});if(CA.length!==CB.length)return null;
 return CA.reduce((s,p,i)=>s+Math.hypot(p[0]-CB[i][0],p[1]-CB[i][1],p[2]-CB[i][2]),0)/CA.length};
E48.loft2=function(a,b){const A=cpOf11(a),B=cpOf11(b);if(A.loose||B.loose||!!A.closed!==!!B.closed||A.p.length!==B.p.length||A.deg!==B.deg)return null;
 const Wa=world(a),Wb=world(b),PA=A.p.map(Wa),PB=B.p.map(Wb),L=E52.knotL(A,B,Wa,Wb);if(!(L>1e-9))return null;
 const R=[0,1,2,3].map(j=>PA.map((p,i)=>p.map((x,q)=>x+(PB[i][q]-x)*j/3)));
 let U;if(A.closed)U={deg:A.deg,closed:true,knots:null};else{const K=E41.fullK({deg:A.deg,closed:false,knots:A.knots},A.p.length),k0=K[0],r=K[K.length-1]-k0||1;U={deg:A.deg,closed:false,knots:K.map(x=>(x-k0)/r)}}
 lastGrid=null;const n=add({kind:'surfmsh',name:uniq('loft'),v:[],f:[]});G11.surf(n,R,U,{deg:3,closed:false,knots:[0,0,0,L,L,L]});changed();return n};

// ---------------------------------------------------------------- Loft (NURBS) through three or more curves
// Measured (m10.gen.Loft.Nurbs.comma: circles at y 0, 3 (scaled .5), 6): V knots 0,0,0,3.2888,6.7812,6.7812,6.7812 -- each step the knot
// distance above between neighbouring curves (3.2888, 3.4924), summed; 5 rows of control points: a cubic through the three curves at those
// knots whose slope at each end is that of the parabola through the first (last) three curves at their knots (worked out in round 44:
// -1.2115 / +1.2115 for the radius, 0.938 / 0.8316 for the height). Built for any number >= 3 of curves with matching control points: N
// curves give N + 2 rows (the end slopes from the first / last three).
E52.loftN=function(cs){const C=cs.map(o=>cpOf11(o));if(C.some(c=>c.loose)||new Set(C.map(c=>!!c.closed)).size>1||new Set(C.map(c=>c.p.length)).size>1||new Set(C.map(c=>c.deg)).size>1)return null;
 const W=cs.map(o=>world(o)),D=C.map((c,k)=>c.p.map(W[k])),N=D.length,t=[0];for(let k=1;k<N;k++){const L=E52.knotL(C[k-1],C[k],W[k-1],W[k]);if(!(L>1e-9))return null;t.push(t[k-1]+L)}
 const U=[0,0,0,0].concat(t.slice(1,-1),[t[N-1],t[N-1],t[N-1],t[N-1]]),m=N+2,b=t[N-1];
 const d1=(x,i)=>{const B=E52.basis(U,3,x),h=1e-6*b,Bp=E52.basis(U,3,Math.min(b,x+h)),Bm=E52.basis(U,3,Math.max(0,x-h)),dx=Math.min(b,x+h)-Math.max(0,x-h);return Bp.map((v,j)=>(v-Bm[j])/dx)};
 const par=(x0,x1,x2,y0,y1,y2,x)=>{const A=((y2-y0)/(x2-x0)-(y1-y0)/(x1-x0))/(x2-x1),Bc=(y1-y0)/(x1-x0)-A*(x1+x0);return 2*A*x+Bc};   // slope of the parabola
 const rowsA=t.map(x=>E52.basis(U,3,x));rowsA.splice(1,0,d1(0));rowsA.splice(rowsA.length-1,0,d1(b));
 const nCp=D[0].length,rows=[...Array(m)].map(()=>[]);
 for(let i=0;i<nCp;i++){const rhs=[];t.forEach((x,k)=>rhs.push(D[k][i].slice()));
  const s0=[0,1,2].map(q=>par(t[0],t[1],t[2],D[0][i][q],D[1][i][q],D[2][i][q],t[0])),s1=[0,1,2].map(q=>par(t[N-3],t[N-2],t[N-1],D[N-3][i][q],D[N-2][i][q],D[N-1][i][q],t[N-1]));
  rhs.splice(1,0,s0);rhs.splice(rhs.length-1,0,s1);const X=E41.solve(rowsA.map(r=>r.slice()),rhs);if(!X)return null;X.forEach((p,j)=>rows[j].push(p))}
 let Uu;const A=C[0];if(A.closed)Uu={deg:A.deg,closed:true,knots:null};else{const K=E41.fullK({deg:A.deg,closed:false,knots:A.knots},A.p.length),k0=K[0],r=K[K.length-1]-k0||1;Uu={deg:A.deg,closed:false,knots:K.map(x=>(x-k0)/r)}}
 lastGrid=null;const n=add({kind:'surfmsh',name:uniq('loft'),v:[],f:[]});G11.surf(n,rows,Uu,{deg:3,closed:false,knots:[0,0,0].concat(t.slice(1,-1),[b,b,b])});changed();return n};
(()=>{const _c=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim(),fn=_c.apply(this,arguments);
 if(/Create > Surf\. Mesh$/.test(P)&&n==='loft')return()=>{const cs_=sels.filter(o=>o.kind==='crvlist');const r=cs_.length>=3&&E52.loftN(cs_);
   if(r){lastCmd=[P,label];setSel([r]);changed();return say('Loft: '+r.name+' through '+cs_.length+' curves ('+r.cp.nu+' x '+r.cp.nv+' control points)')}return fn&&fn()};
 return fn}})();
