// ---------------------------------------------------------------- 6. the meshes of each preset, fitted to the measured boxes
E67.PARTS={'Body - Man':()=>[E67.person({arms:'T',level:1})],'Body - Woman':()=>[E67.person({arms:'T',level:1,woman:1})],'Mesh - Male':()=>[E67.person({arms:'A',level:2})],'Mesh - Bull':()=>[E67.bull()],'Mesh - Fish':()=>[E67.fish()],
 'Mesh - Horse':()=>[E67.horse()],'Mesh - Lizard':()=>[E67.lizard()],'Mesh - T.rex':()=>[E67.trex()],
 'Mesh - Car':()=>[E67.car(),...[1,-1,1,-1].map(s=>{const w=E67.wheel();if(s<0){w.v=w.v.map(p=>[-p[0],p[1],p[2]]);w.f=w.f.map(l=>l.slice().reverse())}return w})],
 'Character - Man':()=>{const B=E67.person({arms:'T',level:2,hair:.16});return[B,E67.ball(16,10,1),E67.ball(8,6,1),E67.ball(16,10,1),E67.ball(8,6,1)]}};
E67.CACHE={};
E67.parts=function(label){if(E67.CACHE[label])return E67.CACHE[label];let L;const D=E67.DATA.meshes[label];
 if(/^Face/.test(label)){const H=E67.head(/Woman/.test(label)),e=H.marks.eye;L=[{n:'face',v:H.v,f:H.f},...[1,-1].map(s=>{const b=E67.ball(16,10,.52);return{n:s>0?'left_eye':'right_eye',v:b.v,f:b.f,pos:[s*e[0],e[1],e[2]]}})]}
 else{const B=E67.PARTS[label]();L=D.p.map(([n,box],i)=>{B[i].fit(box[0],box[1]);return{n,v:B[i].v,f:B[i].f}});if(label==='Mesh - Fish')L[0].pos=[0,-D.p[0][1][0][1],0]; // stands on y = 0
  if(label==='Character - Man'){const e=B[0].marks.eye;L.slice(1).forEach(q=>{const s=/^left/.test(q.n)?1:-1;q.pos=[s*e[0],e[1],e[2]-.05]})}}
 return E67.CACHE[label]=L};
E67.mesh=function(label){const L=E67.parts(label),D=E67.DATA.meshes[label];snap();const top={kind:'group',name:uniq(D.m),v:[],f:[],members:[],model:true,pos:[0,0,0],rot:[0,0,0],scl:[1,1,1],stack:[],si67:label};objs.push(top);
 L.forEach(p=>{const q={kind:'polymsh',name:uniq(p.n),v:p.v.map(a=>a.slice()),f:p.f.map(a=>a.slice()),pos:(p.pos||[0,0,0]).slice(),rot:[0,0,0],scl:[1,1,1],stack:[],parent:top.name,si67type:'polymsh'};if(q.name!==p.n)q.si67name=p.n;q.rest=q.v.map(a=>a.slice());objs.push(q);top.members.push(q.name)});return top};
// ---------------------------------------------------------------- 7. the menu entries. A build that carries the user's own preset files (MODELS has data) keeps using them.
E67.make=function(label){const rig=E67.DATA.rigs[label],n0=objs.length,m=rig?E67.rig(label,rig):E67.mesh(label);setSel([m]);changed();const N=objs.slice(n0+1),np=N.reduce((s,o)=>s+(o.kind==='polymsh'?o.v.length:0),0),nf=N.reduce((s,o)=>s+(o.kind==='polymsh'?o.f.length:0),0);
 say(label+": AfterImage's own stand-in, not Softimage's preset. "+(rig?m.name+' has '+(N.length+1)+' objects with the measured names and types on our own figure (its pose and shapes are ours)'
  :m.name+' holds '+N.map(o=>o.name).join(', ')+' ('+np+' points, '+nf+' polygons), our own shape'+(/^Face/.test(label)?'; its size and parts are ours too, only the model name and the number of objects were measured':', fitted to the measured size')));return m};
E67.makeBall=function(){const D=E67.DATA.ball,[v,f]=E67.soccer(D.r);snap();const q={kind:'polymsh',name:uniq(D.n),v,f,pos:[0,0,0],rot:[0,0,0],scl:[1,1,1],stack:[],si67type:'polymsh'};q.rest=v.map(p=>p.slice());objs.push(q);setSel([q]);changed();
 say(q.name+": AfterImage's own stand-in with the measured size and counts ("+v.length+' points, '+f.length+' polygons); the point layout is ours, not Softimage\'s');return q};
(()=>{const _c=cmd;cmd=function(P,label){const f=_c(P,label);
 if(/Primitive > Model$/.test(P)&&(E67.DATA.rigs[label]||E67.DATA.meshes[label])){if(MODELS[label]&&MODELS[label].length)return f;return()=>{lastCmd=[P,label];E67.make(label)}}
 if(/Primitive > Polygon Mesh$/.test(P)&&label==='Soccer Ball')return()=>{lastCmd=[P,label];E67.makeBall()};
 return f}})();
