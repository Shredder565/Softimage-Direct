// engine31: the commands behind the default key map's bindings that engine28 left without an action.
// Sources: Softimage 2015's DSScripts (selection.vbs SelectNeighborObj / GrowSelectionProc / ShrinkSelectionProc, tools.vbs DuplicateTool,
// duplicate.vbs DeltaDistribute / InstanceProc / wizards, uixsiscripts.vbs RemoveGroup / RemoveCluster), the status-bar help of the
// navigation and selection tools (Dictionary/en/XSIVIEWINTERACTION.dict: the title of each tool and what its left, middle and right
// mouse buttons do), and the key map itself. Where none of those says how a command behaves, the plainest reading of its name is used
// (E31.UNVERIFIED lists those commands).
const E31=(()=>{
const R31=Math.PI/180,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),add3=(a,b,s=1)=>a.map((x,k)=>x+b[k]*s),dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const actV=()=>V.find(v=>v.d.classList.contains('act'))||V[1];
const isCam=v=>v.n==='Camera';
const camDef=()=>Object.fromEntries(DEF15['Camera.camera'].p);
const UNVERIFIED={};const unv=(name,why)=>{UNVERIFIED[name]=why};

// ================================================================ camera: roll, ortho pan, per-view camera undo
let ROLL=0; // degrees, turns the Camera view about its line of sight
{const _cf=camFrame15;camFrame15=function(){const f=_cf.apply(this,arguments);if(!ROLL)return f;const a=ROLL*R31,c=Math.cos(a),s=Math.sin(a),r=f.right,u=f.up;
  return{...f,right:[0,1,2].map(k=>r[k]*c+u[k]*s),up:[0,1,2].map(k=>u[k]*c-r[k]*s)}}}
// the Top, Front and Right views look at v.pan (world point at their centre; [0,0,0] as before)
V.forEach(v=>{v.pan=[0,0,0]});
{const _p=proj;proj=function(v,w,h){const r=_p.apply(this,arguments);if(!v||isCam(v)||!v.pan||!(v.pan[0]||v.pan[1]||v.pan[2]))return r;const pn=v.pan,P0=r.P,D0=r.D,sh=p=>[p[0]-pn[0],p[1]-pn[1],p[2]-pn[2]];
  return{...r,P:p=>P0(sh(p)),D:D0&&(p=>D0(sh(p)))}};
 const _r=ray;ray=function(v,x,y){const r=_r.apply(this,arguments);if(!isCam(v)&&v.pan)r.o=add3(r.o,v.pan);return r};
 const _u=unproject;unproject=function(v,x,y){const r=_u.apply(this,arguments);if(!isCam(v)&&v.pan)return add3(r,v.pan);return r}}
const camGet=v=>isCam(v)?{yaw,pitch,dist,I:S15.interest.slice(),roll:ROLL,fov:+S15.v['Camera.camera'].fov}:{zoom:v.zoom,pan:v.pan.slice()};
const camSet=(v,s)=>{if(isCam(v)){yaw=s.yaw;pitch=s.pitch;dist=s.dist;S15.interest=s.I.slice();ROLL=s.roll;S15.v['Camera.camera'].fov=s.fov}else{v.zoom=s.zoom;v.pan=s.pan.slice()}};
const camEq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const camPush=(v,s)=>{v.cu=v.cu||[];v.cr=[];s=s||camGet(v);if(v.cu.length&&camEq(v.cu[v.cu.length-1],s))return;v.cu.push(s);if(v.cu.length>50)v.cu.shift()};
// any camera change made with the mouse (drag or wheel) is one camera-undo step of the view it happened in
let PEND=null,wheelT=null;
window.addEventListener('mousedown',e=>{const v=V.find(q=>q.c===e.target);PEND=v?{v,s:camGet(v)}:null},true);
window.addEventListener('mouseup',()=>{if(PEND&&!camEq(PEND.s,camGet(PEND.v)))camPush(PEND.v,PEND.s);PEND=null},true);
V.forEach(v=>v.c.addEventListener('wheel',()=>{if(!wheelT)camPush(v);clearTimeout(wheelT);wheelT=setTimeout(()=>wheelT=null,400)},true));
function camUndo(v,redo){const from=redo?(v.cr=v.cr||[]):(v.cu=v.cu||[]),to=redo?(v.cu=v.cu||[]):(v.cr=v.cr||[]);if(!from.length)return say('No camera '+(redo?'redo':'undo')+' left in '+v.n);
 to.push(camGet(v));camSet(v,from.pop());draw();say((redo?'Redo':'Undo')+' Camera ('+v.n+')')}

// ---------------------------------------------------------------- moving the views
function trackPx(v,dx,dy){const w=v.c.clientWidth,h=v.c.clientHeight,pr=proj(v,w,h),d=[0,1,2].map(k=>(-pr.right[k]*dx+pr.up[k]*dy)*pr.k);
 if(isCam(v))S15.interest=add3(S15.interest,d);else v.pan=add3(v.pan,d)}
const orbit=(dx,dy)=>{yaw+=dx*.008;pitch=clamp(pitch+dy*.008,-1.5,1.5)};
const dolly=(a,sp)=>{dist=Math.max(.01,dist*Math.exp(-a*.005*sp))};
const zoomO=(v,a)=>{v.zoom=clamp(v.zoom*Math.exp(a),.002,5000)};
const fovMul=k=>{const c=S15.v['Camera.camera'];c.fov=+clamp(+c.fov*k,.5,170).toFixed(4)};
// points of the selection (selected components of the selected object, or the selected objects), or of every visible object
function ptsOf(list){const out=[];list.forEach(o=>{const W=world(o),e=ev(o);if(e&&e.length)e.forEach(p=>out.push(W(p)));else out.push(W([0,0,0]))});return out}
function selPts(){if(comp!=='object'&&sel&&cs.size){const W=world(sel),e=ev(sel);return[...cverts()].map(i=>W(e[i])).filter(Boolean)}return ptsOf(sels)}
const allPts=()=>ptsOf(objs.filter(o=>!o.hidden&&o.kind!=='group'));
function bbox31(P){const lo=[1e30,1e30,1e30],hi=[-1e30,-1e30,-1e30];P.forEach(p=>p.forEach((x,k)=>{lo[k]=Math.min(lo[k],x);hi[k]=Math.max(hi[k],x)}));
 const c=lo.map((x,k)=>(x+hi[k])/2);return{lo,hi,c,r:Math.hypot(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])/2}}
function frameView(v,P){if(!P.length)return 0;const b=bbox31(P),w=v.c.clientWidth||400,h=v.c.clientHeight||300;
 if(isCam(v)){const{fx,fy}=camF15(w,h),t=Math.min(w/2/fx,h/2/fy),r=Math.max(b.r,.05);S15.interest=b.c;dist=r/Math.sin(Math.atan(t));return 1}
 const pr=proj(v,w,h);let ex=0,ey=0;P.forEach(p=>{const q=[p[0]-b.c[0],p[1]-b.c[1],p[2]-b.c[2]];ex=Math.max(ex,Math.abs(dot3(q,pr.right)));ey=Math.max(ey,Math.abs(dot3(q,pr.up)))});
 v.pan=b.c;if(ex>1e-6||ey>1e-6){const s=Math.min(ex>1e-6?w*.45/ex:1e9,ey>1e-6?h*.45/ey:1e9);v.zoom=clamp(s/(Math.min(w,h)/26),.002,5000)}return 1}
function centerView(v,P){if(!P.length)return 0;const c=bbox31(P).c;if(isCam(v))S15.interest=c;else v.pan=c;return 1}
function resetView(v){if(isCam(v)){S15.interest=[0,0,0];ROLL=0;setEye15([0,2,20]);S15.v['Camera.camera'].fov=+camDef().fov}else{v.zoom=1;v.pan=[0,0,0]}}
const views=all=>all?V.slice():[actV()];
function viewCmd(label,all,fn,none){const vs=views(all);let n=0;vs.forEach(v=>{const s=camGet(v);if(fn(v)){n++;if(!camEq(s,camGet(v)))camPush(v,s)}});draw();say(n?label+(all?' (all 3D views)':' ('+vs[0].n+')'):none)}
const frameSel=all=>()=>viewCmd('Frame Selection',all,v=>frameView(v,selPts()),'Frame Selection: nothing selected');
const frameAll=all=>()=>viewCmd('Frame All',all,v=>frameView(v,allPts()),'Frame All: the scene is empty');
const centerSel=all=>()=>viewCmd('Center Selection',all,v=>centerView(v,selPts()),'Center Selection: nothing selected');
const resetCam=all=>()=>viewCmd('Reset Camera',all,v=>{resetView(v);return 1},'');
const nudge=(dx,dy,name)=>()=>viewCmd('View Nudge '+name,0,v=>{trackPx(v,dx*v.c.clientWidth*.05,dy*v.c.clientHeight*.05);return 1},'');
unv('Frame Selection / Frame All','the framing margin: the bounding sphere of the points is fitted to the narrower field of view (Camera), 90% of the view (Top/Front/Right)');
unv('Reset Camera','Camera view: back to the scene camera\'s start (0,2,20 looking at the origin, measured in results2 defaults.camera.prim), roll 0, field of view 53.638; Top/Front/Right: zoom 1 centred on the origin');
unv('View Nudge','tracks the view 5% of its width/height; Left moves the view left (the scene moves right on screen)');
unv('Undo/Redo Camera','one stack per view; every navigation drag, wheel burst, frame, centre, reset and nudge is one step');

// ---------------------------------------------------------------- navigation tools (status-bar help of XSIVIEWINTERACTION.dict)
// S  Multi-purpose navigation tool: L Tracking, M Dolly, R Orbit; with Shift: L Constrained Tracking, M Roll, R Constrained Orbit
//    (Top/Front/Right: L Tracking, M Zoom)
// O  Orbit Camera: L Free, M Horizontal, R Vertical          P  Dolly Camera: L Normal, M Slow, R Fast
// L  Roll Camera: L Normal, M Slow, R Fast                   Z  Pan or Zoom Camera: L Pan, M Zoom IN, R Zoom OUT
let NAV='nav',ND=null;
const HELP={nav:'Multi-purpose navigation tool  L: Tracking  M: Dolly  R: Orbit  (Shift: Constrained Tracking / Roll / Constrained Orbit)',orbit:'Orbit Camera  L: Free  M: Horizontal  R: Vertical',
 dolly:'Dolly Camera  L: Normal  M: Slow  R: Fast',roll:'Roll Camera  L: Normal  M: Slow  R: Fast',panzoom:'Pan or Zoom Camera  L: Pan  M: Zoom IN  R: Zoom OUT'};
const SP=[1,.25,4];
function navOp(mode,cam,b,sh){
 if(mode==='nav')return cam?(sh?['ctrack','roll','corbit']:['track','dolly','orbit'])[b]:(sh?['ctrack','zoom',null]:['track','zoom',null])[b];
 if(mode==='orbit')return cam?['orbit','orbitH','orbitV'][b]:null;
 if(mode==='dolly')return cam?'dolly':'zoom';
 if(mode==='roll')return cam?'roll':null;
 if(mode==='panzoom')return['track','zoomin','zoomout'][b];return null}
const navTool=mode=>()=>{navKey=true;NAV=mode;say(HELP[mode])};
window.addEventListener('mousedown',e=>{if(!navKey||e.button>2)return;const v=V.find(q=>q.c===e.target);if(!v)return;e.preventDefault();e.stopImmediatePropagation();
 V.forEach(q=>q.d.classList.remove('act'));v.d.classList.add('act');const op=navOp(NAV,isCam(v),e.button,e.shiftKey);
 if(!op){ND=null;return say((HELP[NAV]||'')+': not in the '+v.n+' view')}
 ND={v,op,sp:['dolly','zoom','roll'].includes(op)&&NAV!=='nav'?SP[e.button]:1,x:e.clientX,y:e.clientY,ax:null,acc:[0,0]}},true);
window.addEventListener('mousemove',e=>{if(!ND)return;e.stopImmediatePropagation();const dx=e.clientX-ND.x,dy=e.clientY-ND.y;ND.x=e.clientX;ND.y=e.clientY;const v=ND.v;let ddx=dx,ddy=dy;
 if(/^c/.test(ND.op)){ND.acc[0]+=Math.abs(dx);ND.acc[1]+=Math.abs(dy);if(ND.ax==null){if(ND.acc[0]+ND.acc[1]<4)return;ND.ax=ND.acc[0]>=ND.acc[1]?0:1}if(ND.ax===0)ddy=0;else ddx=0}
 switch(ND.op){case'track':case'ctrack':trackPx(v,ddx,ddy);break;case'orbit':case'corbit':orbit(ddx,ddy);break;case'orbitH':orbit(dx,0);break;case'orbitV':orbit(0,dy);break;
  case'dolly':dolly(dx-dy,ND.sp);break;case'zoom':zoomO(v,(dx-dy)*.005*ND.sp);break;case'roll':ROLL+=dx*.5*ND.sp;break;
  case'zoomin':if(isCam(v))fovMul(Math.exp(-(Math.abs(dx)+Math.abs(dy))*.004));else zoomO(v,(Math.abs(dx)+Math.abs(dy))*.004);break;
  case'zoomout':if(isCam(v))fovMul(Math.exp((Math.abs(dx)+Math.abs(dy))*.004));else zoomO(v,-(Math.abs(dx)+Math.abs(dy))*.004);break}draw()},true);
window.addEventListener('mouseup',e=>{if(ND){ND=null;e.stopImmediatePropagation()}},true);
window.addEventListener('contextmenu',e=>{if(navKey&&V.some(q=>q.c===e.target))e.preventDefault()},true);
unv('Navigation tools (S, O, P, L, Z)','which button does what is from the status-bar help; the rates (0.008 rad of orbit, 0.5 degree of roll per pixel; dolly and zoom e^(0.005 per pixel); Slow 1/4, Fast 4x) are not measured');

return{UNVERIFIED,unv,actV,camGet,camSet,camPush,camUndo,trackPx,frameView,centerView,resetView,frameSel,frameAll,centerSel,resetCam,nudge,navTool,selPts,allPts,bbox31,
 get ROLL(){return ROLL},set ROLL(x){ROLL=x},get NAV(){return NAV},set NAV(x){NAV=x},HELP}})();
// ================================================================ selection: tools, hierarchy navigation, grow/shrink, hidden polygons
const S31=(()=>{const unv=E31.unv;
// ---------------------------------------------------------------- hidden polygons (o.hp: indices). Drawn and picked as if absent.
const HP=o=>o&&o.hp&&o.hp.length?new Set(o.hp):null;
{const _d=draw;draw=function(){const saved=[],_e=edges;try{objs.forEach(o=>{const h=HP(o);if(!h||!o.f)return;const E=_e(o),used=new Set();o.f.forEach((l,i)=>{if(h.has(i))return;const n=l.length,end=o.open?n-1:n;for(let k=0;k<end;k++){const a=l[k],b=l[(k+1)%n];used.add(a<b?a+'_'+b:b+'_'+a)}});
   saved.push([o,o.f,E.map(([a,b])=>used.has(a<b?a+'_'+b:b+'_'+a)?[a,b]:[a,a])]);o.f=o.f.map((l,i)=>h.has(i)?[]:l)});
  if(saved.length){const M=new Map(saved.map(x=>[x[0],x[2]]));edges=o=>M.get(o)||_e(o)}return _d.apply(this,arguments)}finally{edges=_e;saved.forEach(([o,f])=>o.f=f)}}}
{const _pf=pickFace;pickFace=function(v,x,y){const h=HP(sel);if(!h)return _pf.apply(this,arguments);const f=sel.f;sel.f=f.map((l,i)=>h.has(i)?[]:l);try{return _pf.apply(this,arguments)}finally{sel.f=f}}}
{const _po=pickObjFace;pickObjFace=function(){const sv=[];objs.forEach(o=>{const h=HP(o);if(h){sv.push([o,o.f]);o.f=o.f.map((l,i)=>h.has(i)?[]:l)}});try{return _po.apply(this,arguments)}finally{sv.forEach(([o,f])=>o.f=f)}}}
function hidePolys(which){if(!sel||comp!=='polygon'||!cs.size)return false;const o=sel,h=new Set(o.hp||[]);snap();
 if(which==='toggle')cs.forEach(i=>h.has(i)?h.delete(i):h.add(i));else o.f.forEach((_,i)=>{if(!cs.has(i))h.add(i)});o.hp=[...h].sort((a,b)=>a-b);
 if(which==='toggle')[...cs].forEach(i=>{if(h.has(i))cs.delete(i)});changed();say(o.name+': '+o.hp.length+' polygon(s) hidden');return true}
function unhidePolys(){const l=objs.filter(o=>o.hp&&o.hp.length);if(!l.length)return say('No hidden polygons');snap();l.forEach(o=>delete o.hp);changed();say('Unhid all polygons of '+l.map(o=>o.name).join(', '))}
unv('Hide/Unhide polygons (H, Ctrl+Shift+H, Ctrl+H)','hidden polygons are not drawn or picked; how Softimage stores them (a cluster or a property) is not measured');

// ---------------------------------------------------------------- the select tool's region tools (Select > Tools)
let SELT='rect',G=null,BR=20,hover=null;const NAMES={rect:'Rectangle',lasso:'Lasso',freeform:'Freeform',raycast:'Raycast',rectray:'Rectangle Raycast',paint:'Paint'};
const HELPT={lasso:'Lasso Select Tool: drag a loop round what to select (Shift adds, Ctrl toggles, Ctrl+Shift deselects)',freeform:'Freeform Select Tool: drag across what to select (Shift adds, Ctrl toggles)',
 raycast:'Raycast Select Tool: click or drag over what you can see; hidden (occluded) elements are not picked',rectray:'Rectangle Raycast Select Tool: drag a box; only elements you can see are picked',
 paint:'Paint Select (Points & Polygons)  L: Select  M: Resize Brush  R: Deselect',rect:'Rectangle Select Tool: drag a box (filter '+comp+')'};
function selTool(t,c){return()=>{if(tool==='tool2'&&T2)endT2();navKey=false;if(c!=null){hot=-1;comp=c;cs.clear();setComp()}if(tool!=='select')setTool('select');SELT=t;draw();
 say(t==='paint'&&comp==='object'?'Paint Select works on points, edges and polygons: press T, E or Y':HELPT[t]+(t==='rect'?'':' (filter '+comp+')'))}}
const pin=(q,L)=>{let r=false;for(let i=0,j=L.length-1;i<L.length;j=i++){const A=L[i],B=L[j];if((A[1]>q[1])!==(B[1]>q[1])&&q[0]<(B[0]-A[0])*(q[1]-A[1])/(B[1]-A[1])+A[0])r=!r}return r};
const dseg=(p,A,B)=>{const dx=B[0]-A[0],dy=B[1]-A[1],t=clamp01(((p[0]-A[0])*dx+(p[1]-A[1])*dy)/(dx*dx+dy*dy||1));return Math.hypot(p[0]-A[0]-t*dx,p[1]-A[1]-t*dy)},clamp01=x=>Math.max(0,Math.min(1,x));
const dpath=(q,L)=>L.length<2?(L[0]?Math.hypot(q[0]-L[0][0],q[1]-L[0][1]):1e9):Math.min(...L.slice(1).map((B,i)=>dseg(q,L[i],B)));
const segX=(A,B,C,D)=>{const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return o(A,B,C)*o(A,B,D)<0&&o(C,D,A)*o(C,D,B)<0};
const dsegseg=(A,B,C,D)=>segX(A,B,C,D)?0:Math.min(dseg(A,C,D),dseg(B,C,D),dseg(C,A,B),dseg(D,A,B));
const samples=(L,step)=>{const out=[];if(!L.length)return out;out.push(L[0]);for(let i=1;i<L.length;i++){const A=L[i-1],B=L[i],n=Math.max(1,Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/step));for(let k=1;k<=n;k++)out.push([A[0]+(B[0]-A[0])*k/n,A[1]+(B[1]-A[1])*k/n])}return out};
// projected meshes of a view: what is in front at a pixel (hidden objects and polygons left out)
function scene(v){const w=v.c.clientWidth,h=v.c.clientHeight,pr=proj(v,w,h),M=[];objs.forEach(o=>{if(o.hidden||o.kind==='group')return;const W=world(o),wv=ev(o).map(W),pv=wv.map(pr.P),dv=wv.map(p=>pr.D?pr.D(p):0),hp=HP(o);M.push({o,wv,pv,dv,hp})});return{pr,M,persp:isCamV(v)}}
const isCamV=v=>v.n==='Camera';
function frontAt(S,x,y){let best=null;S.M.forEach(m=>{if(!isMesh(m.o))return;m.o.f.forEach((l,fi)=>{if(m.hp&&m.hp.has(fi))return;const P=l.map(i=>m.pv[i]);if(P.some(q=>!q))return;
  for(let k=1;k<l.length-1;k++){const A=P[0],B=P[k],C=P[k+1],den=(B[1]-C[1])*(A[0]-C[0])+(C[0]-B[0])*(A[1]-C[1]);if(Math.abs(den)<1e-9)continue;
   const a=((B[1]-C[1])*(x-C[0])+(C[0]-B[0])*(y-C[1]))/den,b=((C[1]-A[1])*(x-C[0])+(A[0]-C[0])*(y-C[1]))/den,c=1-a-b;if(a<-1e-6||b<-1e-6||c<-1e-6)continue;
   const da=m.dv[l[0]],db=m.dv[l[k]],dc=m.dv[l[k+1]],d=S.persp&&da>0&&db>0&&dc>0?1/(a/da+b/db+c/dc):a*da+b*db+c*dc;if(!best||d<best.d)best={o:m.o,fi,d};break}})});return best}
const eps=S=>{let lo=1e30,hi=-1e30;S.M.forEach(m=>m.dv.forEach(d=>{lo=Math.min(lo,d);hi=Math.max(hi,d)}));return Math.max(1e-4,(hi-lo)*2e-3)};
const mid=(S,a,b)=>S.persp&&a>0&&b>0?2/(1/a+1/b):(a+b)/2;   // depth at the screen midpoint of an edge
const visPt=(S,q,d,e)=>{if(!q)return false;const f=frontAt(S,q[0],q[1]);return!f||f.d>=d-e};
// elements a gesture reaches. how: 'box' (all of an element inside), 'loop' (same, inside a lasso), 'path' (the stroke touches it), 'brush'
function hits(v,how,L,ray,R){const S=scene(v),e=eps(S),objMode=comp==='object',out=new Set();const inside=how==='box'?(()=>{const xs=L.map(p=>p[0]),ys=L.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);return q=>q&&q[0]>=x0&&q[0]<=x1&&q[1]>=y0&&q[1]<=y1})():q=>q&&pin(q,L);
 const SM=how==='path'||how==='brush'?samples(L,2):null,near=how==='brush'?R:6;
 if(objMode){S.M.forEach(m=>{const o=m.o,E=edges(o);let hit=false;
   if(how==='box'||how==='loop')hit=m.pv.some((q,i)=>inside(q)&&(!ray||visPt(S,q,m.dv[i],e)));
   else{hit=E.some(([a,b])=>{const A=m.pv[a],B=m.pv[b];if(!A||!B||a===b)return false;for(let i=1;i<L.length;i++)if(dsegseg(L[i-1],L[i],A,B)<4)return!ray||visPt(S,[(A[0]+B[0])/2,(A[1]+B[1])/2],mid(S,m.dv[a],m.dv[b]),e);return L.length===1&&dseg(L[0],A,B)<4&&(!ray||visPt(S,[(A[0]+B[0])/2,(A[1]+B[1])/2],mid(S,m.dv[a],m.dv[b]),e))});
    if(!hit&&isMesh(o))hit=SM.some(p=>{const f=frontAt(ray?S:{...S,M:[m]},p[0],p[1]);return f&&f.o===o})}
   if(hit)out.add(o)});return out}
 const m=S.M.find(q=>q.o===sel);if(!m)return out;const E=edges(sel),cen=l=>{const P=l.map(i=>m.pv[i]);return P.some(q=>!q)?null:[P.reduce((s,q)=>s+q[0],0)/P.length,P.reduce((s,q)=>s+q[1],0)/P.length]};
 if(comp==='point'){m.pv.forEach((q,i)=>{if(!q)return;const ok=how==='box'||how==='loop'?inside(q):dpath(q,SM)<=near;if(ok&&(!ray||visPt(S,q,m.dv[i],e)))out.add(i)})}
 else if(comp==='edge'){E.forEach(([a,b],i)=>{const A=m.pv[a],B=m.pv[b];if(!A||!B)return;if(m.hp&&!sel.f.some((l,fi)=>!m.hp.has(fi)&&l.includes(a)&&l.includes(b)))return;const M2=[(A[0]+B[0])/2,(A[1]+B[1])/2];
   const ok=how==='box'||how==='loop'?inside(A)&&inside(B):how==='brush'?dpath(M2,SM)<=near:L.length===1?dseg(L[0],A,B)<6:L.slice(1).some((Q,k)=>dsegseg(L[k],Q,A,B)<4);if(ok&&(!ray||visPt(S,M2,mid(S,m.dv[a],m.dv[b]),e)))out.add(i)})}
 else{sel.f.forEach((l,fi)=>{if(m.hp&&m.hp.has(fi))return;let ok;if(how==='box'||how==='loop')ok=l.every(i=>inside(m.pv[i]))&&(!ray||(()=>{const c=cen(l);return c&&(frontAt(S,c[0],c[1])||{}).fi===fi&&(frontAt(S,c[0],c[1])||{}).o===sel})());
   else{const P=l.map(i=>m.pv[i]);if(P.some(q=>!q))return;ok=SM.some(p=>{if(!pin(p,P))return false;if(!ray)return true;const f=frontAt(S,p[0],p[1]);return f&&f.o===sel&&f.fi===fi});
    if(!ok&&how==='brush'){const c=cen(l);ok=c&&dpath(c,SM)<=near}}if(ok)out.add(fi)})}return out}
function apply(set,mode,label){const objMode=comp==='object';
 if(objMode){const l=[...set];let r;if(mode==='add')r=[...new Set([...sels,...l])];else if(mode==='toggle')r=[...sels.filter(o=>!set.has(o)),...l.filter(o=>!sels.includes(o))];else if(mode==='remove')r=sels.filter(o=>!set.has(o));else r=l;
  setSel(r);changed();return say(label+': '+(sels.length?sels.map(o=>o.name).join(', '):'nothing selected'))}
 if(mode==='set')cs.clear();set.forEach(i=>{if(mode==='toggle'&&cs.has(i))cs.delete(i);else if(mode==='remove')cs.delete(i);else cs.add(i)});draw();say(label+': '+cs.size+' '+comp+(cs.size===1?'':'s')+' selected on '+(sel?sel.name:''))}
const modeOf=e=>e.ctrlKey&&e.shiftKey?'remove':e.ctrlKey?'toggle':e.shiftKey?'add':'set';
// a click with a region tool: the element under the cursor (front-most for the raycast tools)
function click(v,x,y,e,ray){const md=modeOf(e);if(comp!=='object'&&sel){const S=ray?hits(v,'path',[[x,y]],1):null;let i;
  if(ray&&S.size)i=[...S][0];else if(!ray)i=comp==='point'?pickVert(v,x,y):comp==='edge'?pickEdge(v,x,y):pickFace(v,x,y);else i=-1;
  if(i>=0)return apply(new Set([i]),md==='set'?'set':md,NAMES[SELT]);if(md==='set'&&cs.size){cs.clear();draw();return say('Component selection cleared')}}
 let o=null;if(ray){const f=frontAt(scene(v),x,y);o=f?f.o:pickObj(v,x,y)}else o=pickObj(v,x,y)||pickObjFace(v,x,y);
 if(comp!=='object'){if(o&&o!==sel){setSel([o]);changed();say('Selected '+o.name)}return}
 apply(new Set(o?[o]:[]),md,NAMES[SELT])}
window.addEventListener('mousedown',e=>{if(tool!=='select'||navKey||e.altKey||SELT==='rect'||picking||(typeof cnsPick!=='undefined'&&cnsPick))return;const v=V.find(q=>q.c===e.target);if(!v)return;
 if(SELT!=='paint'&&e.button!==0)return;e.preventDefault();e.stopImmediatePropagation();V.forEach(q=>q.d.classList.remove('act'));v.d.classList.add('act');
 if(SELT==='paint'&&comp==='object'){G=null;return say('Paint Select works on points, edges and polygons: press T, E or Y')}
 if(SELT==='paint'&&!sel){G=null;return say('Select an object first')}
 G={v,b:e.button,e:{ctrlKey:e.ctrlKey,shiftKey:e.shiftKey},pts:[[e.offsetX,e.offsetY]],x0:e.clientX,y0:e.clientY,moved:0,r0:BR,done:new Set()};if(SELT==='paint'&&G.b!==1)paintAt();draw()},true);
function paintAt(){const s=hits(G.v,'brush',G.pts.slice(-2),0,BR);if(G.b===2){s.forEach(i=>cs.delete(i))}else s.forEach(i=>cs.add(i));draw()}
window.addEventListener('mousemove',e=>{const v=V.find(q=>q.c===e.target);if(SELT==='paint'&&tool==='select'&&v){const r=v.c.getBoundingClientRect();hover={v,x:e.clientX-r.left,y:e.clientY-r.top};if(!G)draw()}
 if(!G)return;e.stopImmediatePropagation();const r=G.v.c.getBoundingClientRect(),q=[e.clientX-r.left,e.clientY-r.top],L=G.pts[G.pts.length-1];G.moved=Math.max(G.moved,Math.hypot(e.clientX-G.x0,e.clientY-G.y0));
 if(SELT==='paint'&&G.b===1){BR=clamp(G.r0+(e.clientX-G.x0),2,400);hover={v:G.v,x:G.pts[0][0],y:G.pts[0][1]};say('Brush radius '+Math.round(BR));return draw()}
 if(Math.hypot(q[0]-L[0],q[1]-L[1])>=2)G.pts.push(q);if(SELT==='paint'){hover={v:G.v,x:q[0],y:q[1]};paintAt()}draw()},true);
window.addEventListener('mouseup',e=>{if(!G)return;const g=G;G=null;e.stopImmediatePropagation();const v=g.v;
 if(SELT==='paint'){if(g.b!==1)say(cs.size+' '+comp+(cs.size===1?'':'s')+' selected on '+sel.name+' (paint)');return draw()}
 if(g.moved<5)return click(v,g.pts[0][0],g.pts[0][1],g.e,SELT==='raycast'||SELT==='rectray'),draw();
 const how=SELT==='lasso'?'loop':SELT==='rectray'?'box':'path',ray=SELT==='raycast'||SELT==='rectray';apply(hits(v,how,how==='box'?[g.pts[0],g.pts[g.pts.length-1]]:g.pts,ray),modeOf(g.e),NAMES[SELT]);draw()},true);
{const _d=draw;draw=function(){_d.apply(this,arguments);V.forEach(v=>{const g=v.c.getContext('2d');
  if(G&&G.v===v&&SELT!=='paint'&&G.pts.length>1){g.strokeStyle='#e8a23a';g.setLineDash(SELT==='freeform'||SELT==='raycast'?[]:[4,3]);g.beginPath();
   if(SELT==='rectray'){const a=G.pts[0],b=G.pts[G.pts.length-1];g.rect(Math.min(a[0],b[0])+.5,Math.min(a[1],b[1])+.5,Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))}
   else{G.pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));if(SELT==='lasso')g.closePath()}g.stroke();g.setLineDash([])}
  if(SELT==='paint'&&tool==='select'&&hover&&hover.v===v){g.strokeStyle='#e8a23a';g.beginPath();g.arc(hover.x,hover.y,BR,0,TAU);g.stroke()}})}}
{const _st=setTool;setTool=function(t){G=null;return _st.apply(this,arguments)}}
unv('Lasso / Freeform / Raycast / Rectangle Raycast / Paint select','the inside rules follow AfterImage\'s rectangle (points inside; edges and polygons wholly inside; an object when any point is inside); freeform and raycast drags pick what the stroke crosses; raycast leaves out elements behind a polygon; the paint brush starts at 20 pixels');

// ---------------------------------------------------------------- hierarchy navigation: SelectNeighborObj (selection.vbs)
const byN=n=>n?objs.find(x=>x.name===n)||null:null,parentOf=o=>byN(o.parent),nodes=()=>objs.filter(x=>x.kind!=='group');
const kidsOf=o=>nodes().filter(x=>x.parent===o.name),rootKids=()=>nodes().filter(x=>!parentOf(x));
const sibsOf=o=>{const p=parentOf(o);return p?kidsOf(p):rootKids()};
const descOf=o=>{const out=[],go=p=>kidsOf(p).forEach(k=>{if(!out.includes(k)){out.push(k);go(k)}});go(o);return out};
function neighbour(o,dir){if(dir==='up')return parentOf(o)||o;                                   // FGetParentObj; never the scene root
 if(dir==='down')return kidsOf(o)[0]||o;                                                             // FGetChildrenObj(first only); no child: itself
 if(dir==='left'||dir==='right'){const l=sibsOf(o);if(l.length<2)return o;const i=l.indexOf(o);return l[(i+(dir==='left'?l.length-1:1))%l.length]} // FGetSiblingObj, wraps
 if(dir==='first'){let r=o,n=0;while(parentOf(r)&&n++<100)r=parentOf(r);return r}                    // FGetRootObj: the ancestor just below the scene root
 if(dir==='last'){let r=o,n=0;while(kidsOf(r).length&&n++<100)r=kidsOf(r)[0];return r}return o}       // FGetLastObjOrNextEffector: down the first children
function selectNeighbor(dir,branch,additive){return()=>{
 if(comp!=='object'&&sel&&cs.size){const n=comp==='point'?ev(sel).length:comp==='edge'?edges(sel).length:sel.f.length,nx=new Set();   // tagged components: next / previous / first / last
  cs.forEach(i=>nx.add(dir==='up'||dir==='right'?(i+1)%n:dir==='down'||dir==='left'?(i+n-1)%n:dir==='first'?0:n-1));if(!additive)cs.clear();nx.forEach(i=>cs.add(i));draw();
  return say('Select Neighbor ('+dir+'): '+[...cs].sort((a,b)=>a-b).join(', ')+' ('+comp+'s of '+sel.name+')')}
 if(!sels.length)return say('Select an object first');const t=[];sels.filter(o=>o.kind!=='group').forEach(o=>{const n=neighbour(o,dir);t.push(n);if(branch)descOf(n).forEach(d=>t.push(d))});
 setSel([...new Set(additive?[...sels,...t]:t)]);changed();say('Select Neighbor ('+dir+(branch?', branch':'')+(additive?', added':'')+'): '+sels.map(o=>o.name).join(', '))}}
unv('Select Parent/Child/Sibling/First/Last','component navigation wraps at the ends (selection.vbs only says next/previous/first/last); "in Branch" selects the node and everything under it, as AfterImage has no branch-selected state');
function selectModel(){if(!sels.length)return say('Select an object first');const ms=objs.filter(g=>g.kind==='group'&&/^Model/.test(g.name)&&(g.members||[]).some(m=>sels.some(o=>o.name===m)||sels.some(o=>descOf(byN(m)||{name:'\u0000'}).includes(o))));
 if(!ms.length)return say('Select Model: '+sels.map(o=>o.name).join(', ')+' belong to Scene_Root (AfterImage has no scene-root object to select)');setSel(ms);changed();say('Select Model: '+ms.map(o=>o.name).join(', '))}
unv('Select Model','an AfterImage model is a group made by Create > Model; an object in no model says Scene_Root');

// ---------------------------------------------------------------- Shrink Selection as selection.vbs does it: invert, grow, invert, then drop what touches a boundary edge
function compCount(o){return comp==='point'?ev(o).length:comp==='edge'?edges(o).length:o.f.length}
function grown(o,set){const E=edges(o),out=new Set(set);if(comp==='point'){E.forEach(([a,b])=>{if(set.has(a))out.add(b);if(set.has(b))out.add(a)});return out}
 const pts=new Set();if(comp==='edge')set.forEach(i=>{const e=E[i];if(e){pts.add(e[0]);pts.add(e[1])}});else set.forEach(i=>(o.f[i]||[]).forEach(p=>pts.add(p)));
 if(comp==='edge')E.forEach(([a,b],i)=>{if(pts.has(a)||pts.has(b))out.add(i)});else o.f.forEach((l,i)=>{if(l.some(p=>pts.has(p)))out.add(i)});return out}
function shrink(){if(!sel||comp==='object'||!cs.size)return say('Select some points, edges or polygons first');const o=sel,n=compCount(o),inv=new Set();for(let i=0;i<n;i++)if(!cs.has(i))inv.add(i);
 const g=grown(o,inv),keep=new Set();for(let i=0;i<n;i++)if(!g.has(i))keep.add(i);
 const cnt=new Map();o.f.forEach(l=>l.forEach((a,i)=>{const b=l[(i+1)%l.length],k=a<b?a+'_'+b:b+'_'+a;cnt.set(k,(cnt.get(k)||0)+1)}));const E=edges(o),bnd=E.map(([a,b])=>cnt.get(a<b?a+'_'+b:b+'_'+a)===1);
 if(bnd.some(Boolean)){if(comp==='point')E.forEach(([a,b],i)=>{if(bnd[i]){keep.delete(a);keep.delete(b)}});else if(comp==='edge')bnd.forEach((x,i)=>{if(x)keep.delete(i)});
  else{const bp=new Set();E.forEach(([a,b],i)=>{if(bnd[i])bp.add(a<b?a+'_'+b:b+'_'+a)});o.f.forEach((l,fi)=>{if(l.some((a,i)=>{const b=l[(i+1)%l.length];return bp.has(a<b?a+'_'+b:b+'_'+a)}))keep.delete(fi)})}}
 cs.clear();keep.forEach(i=>cs.add(i));draw();say('Shrink Selection: '+cs.size+' '+comp+(cs.size===1?'':'s')+' selected on '+o.name)}
{const _c=cmd;cmd=function(P,label){if(P==='MCP Select'&&label==='Shrink Selection')return shrink;if(P==='MCP Select'&&label==='Select Model')return selectModel;
  if(P==='MCP Select'){const T={'Tools > Lasso':'lasso','Tools > Freeform':'freeform','Tools > Raycast':'raycast','Tools > Rectangle Raycast':'rectray','Tools > Paint (Points, Edges, Polygons)':'paint','Tools > Rectangle':'rect'}[label];if(T)return selTool(T);
   const M={'Modes > Raycast Edge':'edge','Modes > Raycast Edge (Extended)':'edge','Modes > Raycast Polygon':'polygon','Modes > Raycast Polygon (Extended)':'polygon'}[label];if(M)return selTool('raycast',M)}
  return _c.apply(this,arguments)}}
unv('Grow / Shrink Selection','points grow along edges; edges and polygons grow to those sharing a point (Neighbors1D/2D with siGrow are not measured)');
return{hidePolys,unhidePolys,selTool,selectNeighbor,selectModel,shrink,hits,frontAt,scene,get SELT(){return SELT},set SELT(x){SELT=x},get BR(){return BR},set BR(x){BR=x}}})();
// ================================================================ objects and transforms
const O31=(()=>{const unv=E31.unv,byN=n=>objs.find(x=>x.name===n)||null;
// ---------------------------------------------------------------- pick sessions (Duplicate Tool, Delete Objects Tool): left/middle/right as the status bar says; Esc ends
let SES=null,POLL=null;
// a session started by a held key (hold-to-use, engine28) ends when that key is let go after the mouse was used, as engine28 does for tools
function poll(){if(!SES){clearInterval(POLL);POLL=null;return}const h=KM28.held;if(h&&h.code===SES.code)SES.h=h;else if(SES.h){const u=SES.h.used;SES.h=null;if(u)endSes()}}
const grab=()=>{const h=KM28.held;if(SES&&h&&h.code===SES.code)SES.h=h};
function endSes(){if(!SES)return;const n=SES.name;SES=null;say(n+' ended')}
function startSes(name,code,help,fn){SES={name,code,help,fn,h:null};Promise.resolve().then(grab);if(!POLL)POLL=setInterval(poll,5);say(name+'  '+help+'  (Esc ends)')}
window.addEventListener('mousedown',grab,true);
window.addEventListener('mousedown',e=>{if(!SES||navKey)return;const v=V.find(q=>q.c===e.target);if(!v)return;e.preventDefault();e.stopImmediatePropagation();
 V.forEach(q=>q.d.classList.remove('act'));v.d.classList.add('act');SES.fn(v,e.offsetX,e.offsetY,e.button,e)},true);
window.addEventListener('contextmenu',e=>{if(SES&&V.some(q=>q.c===e.target))e.preventDefault()},true);
{const _st=setTool;setTool=function(){SES=null;return _st.apply(this,arguments)}}
// ---------------------------------------------------------------- copies
// one copy of an object (its children are not copied), named as AfterImage's Duplicate names copies
function copyOf(o,keepParent){const c=JSON.parse(JSON.stringify(o));c.name=uniq(o.name.replace(/\d+$/,''));if(!keepParent)c.parent=null;delete c.hp;
 if(c.kind==='group'&&c.inst)c.inst=o.inst;objs.push(c);if(o.rest)c.rest=c.v.map(p=>p.slice());return c}
// DeltaDistribute (duplicate.vbs): copy i of n is scaled by S^i, turned by R*i and moved by T*i, each relative to the original
function distribute(c,i,D){c.scl=c.scl.map((x,k)=>x*Math.pow(D.S[k],i));c.rot=c.rot.map((x,k)=>x+D.R[k]*i);c.pos=c.pos.map((x,k)=>x+D.T[k]*i)}
const PREF={copies:2,S:[1,1,1],R:[0,0,0],T:[0,0,0]};   // Preferences.Duplicate transform: identity until measured
unv('Duplicate / Instantiate options','Preferences.Duplicate starts as no transform (S 1, R 0, T 0); Copies starts at 2 (duplicate.vbs wizard). The relative rotation is added to the Euler angles (exact when one axis turns or the original is not rotated)');
function duplicateN(n,D,inst){const src=sels.filter(o=>o.kind!=='group'||inst);if(!src.length){say('Select an object first');return[]}snap();const made=[];
 for(let i=1;i<=n;i++)src.forEach(o=>{const c=inst?instanceOf(o):copyOf(o,1);if(D)distribute(c,i,D);made.push(c)});setSel(made);changed();say((inst?'Instantiated ':'Duplicated ')+src.map(o=>o.name).join(', ')+': '+made.map(o=>o.name).join(', '));return made}
// instances: models only (Instance_ValidatorProc filters by siInstanceFilter). An instance draws its master's members where the instance is.
const isModel=o=>o&&o.kind==='group'&&/^Model/.test(o.name)&&!o.inst;
function instanceOf(m){const c={kind:'group',name:uniq(m.name+'_Instance'),v:[],f:[],members:[],inst:m.name,pos:m.pos.slice(),rot:m.rot.slice(),scl:m.scl.slice(),stack:[]};objs.push(c);return c}
function instantiate(n,D){if(!sels.some(isModel)){say('Instantiate: instances are made of models only (select a model, made with Create > Model)');return[]}const keep=sels;sels=sels.filter(isModel);sel=sels[sels.length-1];
 const r=duplicateN(n,D,1);if(!r.length)setSel(keep);return r}
{const _d=draw;draw=function(){_d.apply(this,arguments);const I=objs.filter(o=>o.inst&&!o.hidden);if(!I.length)return;V.forEach(v=>{const w=v.c.clientWidth,h=v.c.clientHeight;if(!w||!h)return;const g=v.c.getContext('2d'),{P}=proj(v,w,h);
  I.forEach(o=>{const m=byN(o.inst);if(!m)return;const Wm=world(m),Wi=world(o);g.strokeStyle=sels.includes(o)?'#fff':'#3a6a8a';g.beginPath();
   (m.members||[]).map(byN).filter(x=>x&&!x.hidden).forEach(x=>{const W=world(x),pv=ev(x).map(p=>{const q=W(p),d=[q[0]-Wm([0,0,0])[0],q[1]-Wm([0,0,0])[1],q[2]-Wm([0,0,0])[2]],l=toLocal(m,d);return P(Wi(l))});
    edges(x).forEach(([a,b])=>{const A=pv[a],B=pv[b];if(A&&B){g.moveTo(A[0],A[1]);g.lineTo(B[0],B[1])}})});g.stroke()})})}}
unv('Instantiate','an instance is a group that draws its model\'s members at its own transform; its name is the model\'s name + "_Instance" (not measured)');
// Duplicate Multiple / Instantiate Multiple: the wizard asks for the number of copies; the transform comes from Preferences.Duplicate
function wizard(title,inst){let b=$('#dup31');if(!b){b=el('div');b.id='dup31';b.style.cssText='position:absolute;left:50%;top:14%;transform:translateX(-50%);z-index:27;background:var(--base);border:1px solid var(--accent);border-radius:3px;width:330px;box-shadow:0 4px 14px #0009;padding-bottom:6px';
  document.body.append(b);b.addEventListener('keydown',e=>e.stopPropagation());b.addEventListener('mousedown',e=>e.stopPropagation());if(typeof FLOATS!=='undefined'&&!FLOATS.includes('#dup31'))FLOATS.push('#dup31')}
 b.innerHTML='';b.style.display='block';const h=el('div','',title);h.style.cssText='background:var(--header);color:var(--onh);padding:4px 8px;font-weight:bold';b.append(h);
 const row=(lab,vals,key)=>{const r=el('div');r.style.cssText='display:flex;gap:4px;padding:2px 8px;align-items:center';const l=el('label','',lab);l.style.flex='1';r.append(l);
  vals.forEach((x,k)=>{const i=el('input');i.value=x;i.style.width='60px';i.dataset.k=key;i.dataset.i=k;r.append(i)});b.append(r)};
 row(inst?'Number of Instances':'Number of Copies',[PREF.copies],'copies');row('Scaling',PREF.S,'S');row('Rotation',PREF.R,'R');row('Translation',PREF.T,'T');
 const f=el('div');f.style.cssText='display:flex;gap:6px;justify-content:flex-end;padding:4px 8px';const ok=el('button','','OK'),cn=el('button','','Cancel');f.append(ok,cn);b.append(f);
 cn.onclick=()=>{b.style.display='none';say(title+' cancelled')};
 ok.onclick=()=>{b.querySelectorAll('input').forEach(i=>{const v=+i.value;if(!isFinite(v))return;if(i.dataset.k==='copies')PREF.copies=Math.max(1,Math.min(1000,Math.round(v)));else PREF[i.dataset.k][+i.dataset.i]=v});
  b.style.display='none';inst?instantiate(PREF.copies,PREF):duplicateN(PREF.copies,PREF)};return b}
// Duplicate Tool (tools.vbs DuplicateTool): each left click puts one copy of every selected object, with no parent, at the picked position; right click ends
function dupTool(){if(!sels.length)return say('Nothing to Duplicate. Select an object first.');const list=sels.slice();
 startSes('Duplicate Tool','KeyD','L: pick the position of the copy  R: end',(v,x,y,b)=>{if(b===2)return endSes();if(b!==0)return;const p=unproject(v,x,y);snap();const made=list.filter(o=>objs.includes(o)).map(o=>{const c=copyOf(o,0);c.pos=p.slice();return c});
  changed();say('Duplicate Tool: '+made.map(o=>o.name).join(', ')+' at '+p.map(q=>+q.toFixed(3)).join(', ')+'  (L: another copy  R: end)')})}
unv('Duplicate Tool','the picked position is the point under the cursor on the ground plane (Camera view) or on the view plane through its centre (Top/Front/Right); the selection is left as it was');
// Delete Objects Tool: "Delete Object | Select NODE | Select BRANCH | Select TREE" (L / M / R)
function delTool(){startSes('Delete Objects Tool','Backspace','L: delete node  M: delete branch  R: delete tree',(v,x,y,b)=>{const o=pickObj(v,x,y)||pickObjFace(v,x,y);if(!o)return say('Delete Objects Tool: no object there');
  let t=o;if(b===2){let n=0;while(t.parent&&byN(t.parent)&&n++<100)t=byN(t.parent)}const kill=b===0?[o]:[t,...(()=>{const out=[],go=p=>objs.filter(x=>x.parent===p.name).forEach(k=>{if(!out.includes(k)){out.push(k);go(k)}});go(t);return out})()];
  snap();const names=kill.map(q=>q.name);objs=objs.filter(q=>!kill.includes(q));objs.forEach(q=>{if(names.includes(q.parent))q.parent=null;if(q.members)q.members=q.members.filter(m=>!names.includes(m))});
  setSel(sels.filter(q=>objs.includes(q)));changed();say('Deleted '+names.join(', '))})}
unv('Delete Objects Tool','children of a deleted node move to the scene root, as AfterImage\'s Delete does');
// ---------------------------------------------------------------- Remove Cluster (uixsiscripts.vbs RemoveCluster: deletes the selected clusters)
function removeCluster(){if(!sel||!(sel.clusters||[]).length)return say('Remove Cluster: '+(sel?sel.name+' has no clusters':'select the object and its cluster\'s components'));
 const pick=sel.clusters.filter(c=>c.comp===comp&&cs.size&&c.ids.every(i=>cs.has(i)));const rm=pick.length?pick:(comp==='object'||!cs.size?sel.clusters.slice(-1):[]);
 if(!rm.length)return say('Remove Cluster: no cluster of '+sel.name+' is selected');snap();sel.clusters=sel.clusters.filter(c=>!rm.includes(c));changed();say('Removed cluster '+rm.map(c=>c.name).join(', ')+' from '+sel.name)}
unv('Remove Cluster','a cluster counts as selected when all its components are selected; with no components selected the newest cluster of the object goes');
// ---------------------------------------------------------------- keys
function keyGo(last){const fs=[...new Set(sels.flatMap(o=>Object.keys(o.keys||{}).map(Number)))].sort((a,b)=>a-b);if(!fs.length)return say(sels.length?'No keys on '+sels.map(o=>o.name).join(', '):'Select an animated object');setFrame(last?fs[fs.length-1]:fs[0]);say((last?'Last':'First')+' Key: frame '+frame)}
function keyOn(grp){if(!sels.length)return say('Select an object to key');snap();const f=frame;sels.forEach(o=>{o.keys=o.keys||{};if(!o.keys[f]){const fs=Object.keys(o.keys).map(Number).sort((a,b)=>a-b),at=k=>fs.length?[0,1,2].map(i=>fcEval(fs,fs.map(q=>o.keys[q][k][i]),f,o.interp,o.extrap)):o[k].slice();o.keys[f]={pos:at('pos'),rot:at('rot'),scl:at('scl')}}
  o.keys[f][grp]=o[grp].slice()});applyAnim();changed();say('Key set at frame '+f+' on '+sels.map(o=>o.name+'.'+grp+'x/y/z').join(', '))}
unv('Save Key on Pos/Rot/Scl','AfterImage keeps the nine transform values in one key per frame: the other six are keyed at the value their curves have at that frame');
// ---------------------------------------------------------------- Reset Active Transform: the transform tool last used when no S/R/T tool is on
let lastSRT=null;{const _st=setTool;setTool=function(t){if(['t','r','s'].includes(t))lastSRT=t;return _st.apply(this,arguments)}}
{const _c=cmd;cmd=function(P,label){if(P==='MCP Transform'&&label==='Reset Active Transform'){const f=_c.apply(this,arguments);return f&&(()=>{if(['t','r','s'].includes(tool)||!lastSRT)return f();const t=tool;tool=lastSRT;try{f()}finally{tool=t}})}
  if(P==='MCP Edit'){if(label==='Remove Cluster')return removeCluster;if(label==='Duplicate/Instantiate > Duplicate Tool')return dupTool;if(label==='Duplicate/Instantiate > Duplicate Multiple')return()=>{if(!sels.length)return say('Select an object first');wizard('Duplicate Multiple',0)};
   if(label==='Duplicate/Instantiate > Instantiate Single (Models only)')return()=>instantiate(1,PREF);if(label==='Duplicate/Instantiate > Instantiate Single without Options (Models only)')return()=>instantiate(1,null);
   if(label==='Duplicate/Instantiate > Instantiate Multiple (Models only)')return()=>{if(!sels.some(isModel))return say('Instantiate: instances are made of models only (select a model, made with Create > Model)');wizard('Instantiate Multiple',1)}}
  return _c.apply(this,arguments)}}
unv('Reset Active Transform','with the select tool on, the transform tool used last is the active one');
// ---------------------------------------------------------------- Inspect Local Transform: the object's local SRT on a page like the Global Transform one
if(typeof PPG29!=='undefined'&&PPG29.pages['kine.global']&&!PPG29.pages['kine.local']){const pg=JSON.parse(JSON.stringify(PPG29.pages['kine.global']));pg.title='Local Transform';PPG29.pages['kine.local']=pg}
let LOCAL=null;{const _k=kineB29;kineB29=function(o){if(LOCAL!==o)return _k.apply(this,arguments);const b=_k.apply(this,arguments),XF=['sclx','scly','sclz','rotx','roty','rotz','posx','posy','posz'],K=['scl','scl','scl','rot','rot','rot','pos','pos','pos'];
  return{...b,get:(si,id,P)=>{const i=XF.indexOf(id.toLowerCase());return i>=0?+o[K[i]][i%3].toFixed(6):b.get(si,id,P)},set:(si,id,v)=>{const i=XF.indexOf(id.toLowerCase());if(i<0)return b.set(si,id,v);snap();o[K[i]][i%3]=+v;dirty(o);changed()},
   note:()=>'the object\'s local transform (relative to its parent)',refresh:()=>inspectLocal(o)}}}
function inspectLocal(o){o=o||sel;if(!o)return say('Select an object first');LOCAL=o;try{open29('kine.local',o)}finally{LOCAL=null}say('Inspect Local Transform: '+o.name)}
return{duplicateN,instantiate,wizard,dupTool,delTool,removeCluster,keyGo,keyOn,inspectLocal,PREF,isModel,get SES(){return SES},endSes}})();

// ================================================================ the Tweak tool: rotate / scale manipulators, slide, weld; proportional distance and falloff bias
const T31=(()=>{const unv=E31.unv;const TW={m:'t',slide:false,weld:false};let ADJ=null,AD=null;window.propBias=window.propBias==null?.5:window.propBias;
// proportional falloff with a bias: weight (1 - d/distance)^(4*bias), so the starting bias 0.5 keeps AfterImage's (1 - d/distance)^2
spread=function(o,ids,fn){const done=new Set(ids),base=[...ids].map(i=>o.v[i].slice());ids.forEach(i=>{o.v[i]=fn(o.v[i],1)});
 if(on('Prop')){const PR=window.propR||3,ex=4*(window.propBias==null?.5:window.propBias);o.v.forEach((p,i)=>{if(done.has(i))return;const d=Math.min(...base.map(b=>Math.hypot(p[0]-b[0],p[1]-b[1],p[2]-b[2])));if(d<PR)o.v[i]=fn(p,Math.pow(1-d/PR,ex))})}
 if(on('Sym')){[...ids].forEach((i,n)=>{const b=base[n],j=o.v.findIndex((p,k)=>!done.has(k)&&Math.abs(p[0]+b[0])<1e-3&&Math.abs(p[1]-b[1])<1e-3&&Math.abs(p[2]-b[2])<1e-3);if(j>=0&&Math.abs(b[0])>1e-3){const q=fn([-o.v[j][0],o.v[j][1],o.v[j][2]],1);o.v[j]=[-q[0],q[1],q[2]]}})}dirty(o)};
unv('Proportional falloff bias','weight (1-d/distance)^(4*bias); bias starts at 0.5 (AfterImage\'s old curve); Shift+Up/Down change it by 0.05');
const NAMES={t:'Translate',r:'Rotate',s:'Scale'};
const setM=m=>()=>{TW.m=m;say('Tweak Component Tool: '+NAMES[m]+' manipulator'+(TW.slide?' (slide on)':'')+(TW.weld?' (weld on)':''))};
const cycle=d=>()=>{const L=['t','r','s'];TW.m=L[(L.indexOf(TW.m)+d+3)%3];say('Tweak Component Tool: '+NAMES[TW.m]+' manipulator (Tab for next)')};
const tog=k=>()=>{TW[k]=!TW[k];say('Tweak Component Tool: '+(k==='slide'?'Slide Components':'Weld Components')+' '+(TW[k]?'on':'off'))};
unv('Tweak rotate / scale manipulators','drag left-right turns the grabbed component about its centre round the view axis (0.6 degree a pixel) or scales it about its centre (1% a pixel); an object turns about the view\'s own axis');
unv('Tweak Slide (J)','a slid component moves only along the surface: the drag loses its part along the average normal of the polygons round the component');
unv('Tweak Weld (L)','a point dropped within 10 pixels of another point of the same object is merged into it');
const viewAxis=v=>{const pr=proj(v,v.c.clientWidth,v.c.clientHeight);return cross(pr.right,pr.up)};
function rodr(p,c,a,ang){const q=[p[0]-c[0],p[1]-c[1],p[2]-c[2]],co=Math.cos(ang),si=Math.sin(ang),d=a[0]*q[0]+a[1]*q[1]+a[2]*q[2],x=[a[1]*q[2]-a[2]*q[1],a[2]*q[0]-a[0]*q[2],a[0]*q[1]-a[1]*q[0]];
 return[0,1,2].map(k=>c[k]+q[k]*co+x[k]*si+a[k]*d*(1-co))}
function avgNormal(o,ids){const N=[0,0,0];o.f.forEach(l=>{if(!l.some(i=>ids.has(i)))return;const n=faceN(o.v,l);N[0]+=n[0];N[1]+=n[1];N[2]+=n[2]});const L=Math.hypot(...N);return L>1e-9?N.map(x=>x/L):null}
window.addEventListener('mousemove',e=>{if(!drag||tool!=='tweak'||drag.orbit||drag.vi<0||ADJ)return;const obj=comp==='object';if(TW.m==='t'&&!(TW.slide&&!obj))return;
 e.stopImmediatePropagation();const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;if(!sel)return;if(!drag.snapped){snap();drag.snapped=1}
 const v=drag.v,pr=proj(v,v.c.clientWidth,v.c.clientHeight);
 if(obj){sels.forEach(o=>{if(TW.m==='r')o.rot[pr.axis]+=dx*.6;else if(TW.m==='s')o.scl=o.scl.map(x=>Math.max(.01,x*(1+dx*.01)));else{const wd=[0,1,2].map(k=>(pr.right[k]*dx-pr.up[k]*dy)*pr.k);o.pos=o.pos.map((x,k)=>x+wd[k])}});fields();return draw()}
 const o=sel,ids=twIds(drag.vi),c=[0,1,2].map(k=>[...ids].reduce((s,i)=>s+o.v[i][k],0)/ids.size);
 if(TW.m==='r'){const a0=toLocal(o,viewAxis(v)),L=Math.hypot(...a0)||1,a=a0.map(x=>x/L),ang=dx*.6*Math.PI/180;spread(o,ids,(p,w)=>rodr(p,c,a,ang*w))}
 else if(TW.m==='s'){const k=1+dx*.01;spread(o,ids,(p,w)=>p.map((x,i)=>c[i]+(x-c[i])*(1+(k-1)*w)))}
 else{const wd=[0,1,2].map(k=>(pr.right[k]*dx-pr.up[k]*dy)*pr.k);let d=toLocal(o,wd);const N=avgNormal(o,ids);if(N){const t=d[0]*N[0]+d[1]*N[1]+d[2]*N[2];d=d.map((x,k)=>x-N[k]*t)}spread(o,ids,(p,w)=>[p[0]+d[0]*w,p[1]+d[1]*w,p[2]+d[2]*w])}draw()},true);
// weld: when a dragged point is let go near another point of the same object, the two become one
function weldPt(o,i,j){const v=o.v.slice(),f=[];o.f.forEach(l=>{const m=l.map(x=>x===i?j:x),q=m.filter((x,k)=>x!==m[(k+1)%m.length]);if(new Set(q).size>=3)f.push(q)});
 v.splice(i,1);o.v=v;o.f=f.map(l=>l.map(x=>x>i?x-1:x));if(o.rest&&o.rest.length===v.length+1)o.rest.splice(i,1);delete o.hp;cs.clear();hot=-1;dirty(o)}
window.addEventListener('mouseup',e=>{if(!drag||tool!=='tweak'||!TW.weld||comp!=='point'||drag.vi<0||drag.moved<4||!sel)return;const d=drag,o=sel,i=d.vi,v=d.v,{P}=proj(v,v.c.clientWidth,v.c.clientHeight),W=world(o),pv=ev(o).map(p=>P(W(p))),me=pv[i];if(!me)return;
 let j=-1,bd=10;pv.forEach((q,k)=>{if(k===i||!q)return;const dd=Math.hypot(q[0]-me[0],q[1]-me[1]);if(dd<bd){bd=dd;j=k}});if(j<0)return;if(!d.snapped){snap();d.snapped=1}
 weldPt(o,i,j);d.vi=-1;setTimeout(()=>{changed();say('Welded point '+i+' into point '+(j>i?j-1:j)+' of '+o.name)},0)},true);
// R / Shift+R: drag in a view to set the proportional distance / falloff bias (status bar: "Proportional distance : %.3f")
const adj=k=>()=>{ADJ=k;say(k==='dist'?'Proportional distance : '+(window.propR||3).toFixed(3)+'  (drag left or right in a view)':'Proportional falloff (bias): '+window.propBias.toFixed(3)+'  (drag left or right in a view)')};
window.addEventListener('mousedown',e=>{if(!ADJ)return;const v=V.find(q=>q.c===e.target);if(!v)return;e.preventDefault();e.stopImmediatePropagation();AD={x:e.clientX}},true);
window.addEventListener('mousemove',e=>{if(!ADJ||!AD)return;e.stopImmediatePropagation();const dx=e.clientX-AD.x;AD.x=e.clientX;
 if(ADJ==='dist'){window.propR=Math.max(.01,(window.propR||3)*Math.exp(dx*.01));say('Proportional distance : '+window.propR.toFixed(3))}else{window.propBias=Math.max(0,Math.min(1,window.propBias+dx*.005));say('Proportional falloff (bias): '+window.propBias.toFixed(3))}},true);
window.addEventListener('mouseup',e=>{if(!ADJ||!AD)return;e.stopImmediatePropagation();AD=null;ADJ=null},true);
{const _st=setTool;setTool=function(){ADJ=null;AD=null;return _st.apply(this,arguments)}}
unv('Adjust proportional distance / bias (R, Shift+R)','press the key, then drag in a view: distance x e^(0.01 a pixel), bias +0.005 a pixel; the next mouse-up ends it');
const bias=d=>()=>{window.propBias=Math.max(0,Math.min(1,+(window.propBias+d).toFixed(4)));say('Proportional falloff (bias): '+window.propBias.toFixed(3))};
return{TW,setM,cycle,tog,adj,bias,weldPt,get ADJ(){return ADJ}}})();
// ================================================================ key bindings (filled in by the sections above and below)
const K31=(kl,name,fn)=>{const b=KM28.B.find(x=>x.kl===kl&&x.name===name);if(!b)throw new Error('engine31: no key-map binding '+kl+' | '+name);b.run=fn;KM28.X[kl+'|'+name]=fn};
K31('XSI','Navigation Tool',E31.navTool('nav'));K31('XSI','Orbit Tool',E31.navTool('orbit'));K31('XSI','Dolly Tool',E31.navTool('dolly'));
K31('XSI','Roll Tool',E31.navTool('roll'));K31('XSI','Pan and Zoom Tool',E31.navTool('panzoom'));
K31('XSI','Frame Selection',E31.frameSel(0));K31('XSI','Frame Selection (All 3D Views)',E31.frameSel(1));K31('XSI','Frame All',E31.frameAll(0));K31('XSI','Frame All (All 3D Views)',E31.frameAll(1));
K31('XSI','Center Selection',E31.centerSel(0));K31('XSI','Center Selection (All 3D Views)',E31.centerSel(1));K31('XSI','Reset Camera',E31.resetCam(0));
K31('XSI','Undo Camera',()=>E31.camUndo(E31.actV(),0));K31('XSI','Redo Camera',()=>E31.camUndo(E31.actV(),1));
K31('XSI','View Nudge Left',E31.nudge(1,0,'Left'));K31('XSI','View Nudge Right',E31.nudge(-1,0,'Right'));K31('XSI','View Nudge Up',E31.nudge(0,1,'Up'));K31('XSI','View Nudge Down',E31.nudge(0,-1,'Down'));

// selection
K31('XSI','Lasso Select Tool',S31.selTool('lasso'));K31('XSI','Freeform Select Tool',S31.selTool('freeform'));K31('XSI','Raycast Select Tool',S31.selTool('raycast'));
K31('XSI','Rectangle Raycast Select Tool',S31.selTool('rectray'));K31('XSI','Paint Select Tool',S31.selTool('paint'));
K31('XSI','Raycast Edge Select Tool',S31.selTool('raycast','edge'));K31('XSI','Raycast Edge Select Tool (Extended Selection)',S31.selTool('raycast','edge'));
K31('XSI','Raycast Polygon Select Tool',S31.selTool('raycast','polygon'));K31('XSI','Raycast Polygon Select Tool (Extended Selection)',S31.selTool('raycast','polygon'));
{const r=KM28.X['XSI|Rectangle Select Tool'];K31('XSI','Rectangle Select Tool',e=>{S31.SELT='rect';return r(e)})}
K31('XSI','Grow Selection',()=>act('MCP Select','Grow Selection'));K31('XSI','Shrink Selection',()=>act('MCP Select','Shrink Selection'));
K31('XSI','Select Tree',()=>act('MCP Select','Select Tree'));K31('XSI','Select Model',()=>act('MCP Select','Select Model'));
[['Select Parent','up'],['Select First Child','down'],['Select Next Sibling','right'],['Select Previous Sibling','left'],['Select First','first'],['Select Last','last']].forEach(([n,d])=>{
 K31('XSI',n,S31.selectNeighbor(d,0,0));K31('XSI',n+' in Branch',S31.selectNeighbor(d,1,0))});
K31('XSI','Add Parent to Selection',S31.selectNeighbor('up',0,1));K31('XSI','Add First Child to Selection',S31.selectNeighbor('down',0,1));
K31('XSI','Add Next Sibling to Selection',S31.selectNeighbor('right',0,1));K31('XSI','Add Previous Sibling to Selection',S31.selectNeighbor('left',0,1));
K31('XSI','Add Next Sibling Branch to Selection',S31.selectNeighbor('right',1,1));K31('XSI','Add Previous Sibling Branch to Selection',S31.selectNeighbor('left',1,1));
{const h=KM28.X['XSI|Hide/Unhide Selection'],u=KM28.X['XSI|Hide Unselected Objects/Polygons'];
 K31('XSI','Hide/Unhide Selection',e=>S31.hidePolys('toggle')?undefined:h(e));K31('XSI','Hide Unselected Objects/Polygons',e=>S31.hidePolys('unselected')?undefined:u(e));
 K31('XSI','Unhide All Polygons',()=>S31.unhidePolys())}

// objects and transforms
K31('XSI','Duplicate Tool',()=>act('MCP Edit','Duplicate/Instantiate > Duplicate Tool'));
{const x=KM28.X['XSI|Duplicate/Extrude Single'];K31('XSI','Duplicate/Extrude Multiple',e=>{if(comp!=='object'&&cs.size&&sel)return x(e);act('MCP Edit','Duplicate/Instantiate > Duplicate Multiple')})}
K31('XSI','Instantiate Single',()=>act('MCP Edit','Duplicate/Instantiate > Instantiate Single (Models only)'));
K31('XSI','Instantiate Single w/o Options',()=>act('MCP Edit','Duplicate/Instantiate > Instantiate Single without Options (Models only)'));
K31('XSI','Instantiate Multiple',()=>act('MCP Edit','Duplicate/Instantiate > Instantiate Multiple (Models only)'));
K31('XSI','Remove Group',()=>act('MCP Edit','Remove Group'));K31('XSI','Remove Cluster',()=>act('MCP Edit','Remove Cluster'));
K31('XSI','Reset Active Transform',()=>act('MCP Transform','Reset Active Transform'));K31('XSI','Reset All Transforms',()=>act('MCP Transform','Reset All Transforms'));
K31('XSI','First Key',()=>O31.keyGo(0));K31('XSI','Last Key',()=>O31.keyGo(1));
K31('XSI','Save Key on Pos (X,Y,Z)',()=>O31.keyOn('pos'));K31('XSI','Save Key on Rot (X,Y,Z)',()=>O31.keyOn('rot'));K31('XSI','Save Key on Scl (X,Y,Z)',()=>O31.keyOn('scl'));
K31('XSI','Delete Objects Tool',()=>O31.delTool());
K31('XSI','Info Scene',()=>act('MCP Edit','Info Scene...'));K31('XSI','Info Selection',()=>act('MCP Edit','Info Selection...'));
K31('XSI','Inspect Local Transform',()=>O31.inspectLocal());
{const x=KM28.X['XSI|Escape Pick Session'];K31('XSI','Escape Pick Session',e=>{if(O31.SES){O31.endSes();return}if(T31.ADJ){return}return x(e)})}
// the Tweak tool
['Tweak Tool','Tweak Tool Proportional'].forEach(kl=>{const tr=KM28.X[kl+'|Translate Manipulator'];K31(kl,'Translate Manipulator',e=>{T31.TW.m='t';return tr(e)});
 K31(kl,'Rotate Manipulator',T31.setM('r'));K31(kl,'Scale Manipulator',T31.setM('s'));K31(kl,'Show Next Manipulator',T31.cycle(1));K31(kl,'Show Prev Manipulator',T31.cycle(-1));
 K31(kl,'Slide Components',T31.tog('slide'));K31(kl,'Weld Components',T31.tog('weld'))});
['Tweak Tool Proportional','Transform Tool Proportional'].forEach(kl=>{K31(kl,'Adjust proportional distance',T31.adj('dist'));K31(kl,'Adjust proportional falloff bias',T31.adj('bias'));
 K31(kl,'Increase proportional falloff (bias)',T31.bias(.05));K31(kl,'Decrease proportional falloff (bias)',T31.bias(-.05))});
// the help texts: S now tracks with the left button (Softimage's status-bar help), so say so
{const n=$('#note');if(n)n.textContent=n.textContent.replace(/hold S \(or Alt\) and drag to orbit, or tap S to stay in navigation/,'hold S and drag: left tracks, middle dollies, right orbits (Alt-drag also orbits); tap S to stay in navigation. O orbit, P dolly, L roll, Z pan/zoom, F / A frame, R reset camera')}
KEYS.push('Navigation (as Softimage): S left track / middle dolly / right orbit (Shift: constrained track / roll / constrained orbit); O orbit; P dolly; L roll; Z pan and zoom; F frame selection, A frame all (Shift: all views); Alt+C centre; R reset camera; Alt+Z / Alt+Y undo / redo camera; Shift+Home/End/PgUp/PgDn nudge',
 'Selection tools: F7 rectangle, F8 lasso, F9 freeform, F10 raycast (Shift: rectangle raycast), F11 paint, I / U raycast edges / polygons; Shift+= / Shift+- grow / shrink; Alt+arrows, Alt+Home/End parent / child / siblings / first / last (Ctrl: branch, Shift: add); Ctrl+T tree, Ctrl+Shift+T model; Ctrl+H unhide polygons',
 'D duplicate tool, Ctrl+Shift+D duplicate multiple, Ctrl+I / Ctrl+Shift+I instantiate (models), Backspace delete tool, Shift+R / Ctrl+Shift+R reset transforms, Ctrl+Up/Down first/last key, Num1/4/7 key position/rotation/scaling, Ctrl+K local transform, Ctrl+Enter / Shift+Enter info',
 'In Tweak: V / C / X translate / rotate / scale manipulator, Tab cycles, J slide, L weld; with Prop: R / Shift+R drag to set distance / bias, Shift+Up/Down bias');
