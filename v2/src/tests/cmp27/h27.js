// helpers for compare27.py: rebuild the scenes of tests7b's m27 tests in AfterImage (hand-written; loaded once per page)
window.H27 = {
 reset(){H27.pre=null;objs=[];setSel([]);comp='object';cs=new Set();if(typeof undoS!=='undefined')undoS.length=0},
 by(n){return objs.find(o=>o.name===n)},
 // a degree-1 (LINE3) or degree-d curve through control points, as the tests' LINE3 / SICreateCurve build them
 crv(n,deg,pts){const cp={p:pts.map(p=>p.slice()),deg,closed:false},N=NC11.spans(cp),v=[];for(let i=0;i<=N*(deg>1?4:1);i++)v.push(NC11.at(cp,i/(deg>1?4:1)));
  const o=add({kind:'crvlist',name:n,v,f:[v.map((_,i)=>i)],open:true});o.cp=cp;o.cpSig=sig11(o.v);return o},
 line(n,a,b){return H27.crv(n,1,[a,b])},
 P(name,kind){prim(name,kind,kind==='surfmsh'?2:1);return sel},
 tr(n,x,y,z){const o=H27.by(n);o.pos=o.pos.map((q,i)=>q+[x,y,z][i]);dirty(o);changed()},
 ro(n,x,y,z){const o=H27.by(n);o.rot=o.rot.map((q,i)=>q+[x,y,z][i]);dirty(o);changed()},
 sc(n,x,y,z){const o=H27.by(n);o.scl=o.scl.map((q,i)=>q*[x,y,z][i]);dirty(o);changed()},
 pick(...names){setSel(names.map(H27.by));comp='object';cs=new Set()},
 comps(n,c,ix){setSel([H27.by(n)]);comp=c;cs=new Set(ix)},
 // before each menu command: every object as it stands (to tell a measured 'no change' from a real result)
 menu(P,L){H27.pre=null;const pre={};objs.forEach(o=>pre[o.name]=H27.G(o));H27.pre=pre;return act(P,L)},
 // what the original's GEO prints: control points for curves and NURBS surfaces (while the object still has them), points after the stack otherwise
 G(o){if(!o)return null;let v;
  if(o.kind==='crvlist')v=cpOf11(o).p;
  else if(o.kind==='surfmsh')v=(o.cp&&o.cp.p&&o.cpSig===sig11(o.v))?o.cp.p:o.v;
  else{try{v=ev(o)}catch(e){v=o.v}}
  return {pre:H27.pre&&H27.pre[o.name]?{v:H27.pre[o.name].v,f:H27.pre[o.name].f}:null,name:o.name,kind:o.kind,v:(v||[]).map(p=>p.slice()),f:o.kind==='polymsh'?o.f.map(l=>l.slice()):null,pos:o.pos.slice(),rot:o.rot.slice(),scl:o.scl.slice()}},
 newest(n0){return H27.G(objs[n0]||null)},
 run(fn){H27.reset();let r;try{r=fn()}catch(e){return {err:String(e&&e.message||e)}}return r}
};
