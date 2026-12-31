
// ================================================================ engine50: Mesh Merge numbering (m48 measurements, softimage-results18, workspace a50)
// Hand-written.
const E50={};

// ---------------------------------------------------------------- Create > Poly. Mesh > Merge of two meshes that share a seam
// Measured (m48.meshmerge.px / .px.swapped / .pz / .mz: 3 x 3 grids; m10.gen.MeshMerge.comma / .touching, m44.meshmerge.left / .swapped /
// .alongz, m46.meshmerge.minusz: 9 x 9 grids): the two meshes' points in order (first mesh, then second), border points of the two that lie
// within 0.5 of each other welded in pairs at their middle. Which point of a pair keeps its number:
//  * along the seam, each mesh's open border runs one way; on one of the two meshes it runs to LOWER point numbers (grid's x-max side 8,7,6;
//    grid's z-min side 6,3,0). That mesh's points are kept,
//  * except the pair holding that mesh's lowest-numbered seam point, which keeps the other mesh's point (m10 comma: pairs 72-81 .. 80-89
//    keep 81, 73..80);
//  * the other points are removed as the delete numbering does (lowest first, each hole filled by the last point still kept).
// This gives all 9 measured merges point for point and polygon for polygon (m10 x2, m44 x3, m46.minusz, m48 x4; m46.diag and .cubes, with
// nothing welded, keep the earlier merge and match too). More than two meshes, a seam whose border does not run one way on each mesh, or no
// welded pair: the earlier merge (engine10).
E50.merge2=function(A,B){const P=[],f=[],src=[];[A,B].forEach((o,oi)=>{const W=world(o),b=P.length;ev(o).forEach(p=>{P.push(W(p));src.push(oi)});o.f.forEach(l=>f.push(l.map(i=>i+b)))});
 const half=new Set();f.forEach(l=>l.forEach((a,k)=>half.add(a+'_'+l[(k+1)%l.length])));const nx=new Map();f.forEach(l=>l.forEach((a,k)=>{const b=l[(k+1)%l.length];if(!half.has(b+'_'+a))nx.set(a,b)}));
 const bd=[...nx.keys()],nA=A.v.length,pairs=[],used=new Set();
 bd.filter(i=>src[i]===0).sort((x,y)=>x-y).forEach(i=>{let best=-1,d0=.5;bd.forEach(j=>{if(src[j]!==1||used.has(j))return;const d=Math.hypot(...sub(P[i],P[j]));if(d<d0){d0=d;best=j}});if(best>=0){used.add(best);pairs.push([i,best])}});
 if(!pairs.length)return null;
 // which mesh's seam border runs to lower numbers
 const dir=side=>{const S=new Set(pairs.map(p=>p[side]));let dec=0,inc=0;S.forEach(a=>{const b=nx.get(a);if(b!=null&&S.has(b)){if(b<a)dec++;else inc++}});return dec&&!inc?-1:inc&&!dec?1:0};
 const dA=dir(0),dB=dir(1);if(!dA||!dB||dA===dB)return null;const K=dA<0?0:1,low=Math.min(...pairs.map(p=>p[K]));
 const v=P.map(p=>p.slice()),to=new Map(),dead=new Set();
 pairs.forEach(p=>{const keep=p[K]===low?p[1-K]:p[K],gone=keep===p[0]?p[1]:p[0];v[keep]=P[p[0]].map((x,q)=>(x+P[p[1]][q])/2);to.set(gone,keep);dead.add(gone)});
 const idx=E37.compact(v.map((_,i)=>i),dead),pos=new Map(idx.map((o,n)=>[o,n])),m=i=>pos.get(to.has(i)?to.get(i):i);
 return add({kind:'polymsh',name:'polymsh',v:idx.map(i=>v[i]),f:f.map(l=>l.map(m))})};
(()=>{const _c=cmd;cmd=function(P,label){const n=String(label).toLowerCase().replace(/\.\.\.$/,'').trim(),fn=_c.apply(this,arguments);
 if(/Create > Poly\. Mesh$/.test(P)&&n==='merge')return()=>{const ms=sels.filter(isMesh);if(ms.length===2&&ms.every(o=>o.kind==='polymsh')){const r=E50.merge2(ms[0],ms[1]);
   if(r){lastCmd=[P,label];changed();return say('Merged '+ms[0].name+' and '+ms[1].name+' into '+r.name+' (the originals are kept); border points within 0.5 welded')}}return fn&&fn()};
 return fn}})();
