// ---------------------------------------------------------------- 5. rigs: measured names, types and parents on our own figure
// The figure: standing height = 1, arms out. Segment lengths are the usual textbook shares of body height (upper arm .186, forearm .146, hand .108,
// half shoulder width .129, knee .285, hip .530, foot .152 ...), the bends are our own; nothing here is read from a Softimage position. The whole rig is
// then stretched along X, Y and Z (each side of the origin on its own) so that the box around all object centres is the measured one.
E67.HUM=(()=>{const F={thumb:[.012,.028,[.022,.018,.015]],index:[.05,.019,[.027,.017,.013]],middle:[.052,.006,[.03,.019,.014]],ring:[.05,-.007,[.027,.018,.013]],pinky:[.045,-.019,[.02,.013,.011]]},
  X={sh:.129,el:.315,wr:.461},spine=[[0,.565,-.012],[0,.635,-.03],[0,.715,-.037],[0,.785,-.028],[0,.845,-.014]],chest=[0,.73,-.037],mix=(a,b,t)=>a.map((x,k)=>x+(b[k]-x)*t);
 const J={spine:()=>spine,head:()=>[[0,.845,-.014],[0,.888,-.012],[0,.952,-.006]],shoulder:s=>[[s*.022,.838,-.02],[s*X.sh,.836,-.012]],arm:s=>[[s*X.sh,.836,-.012],[s*X.el,.834,-.024],[s*X.wr,.832,-.014]],
  hand:s=>[[s*X.wr,.832,-.014],[s*(X.wr+.055),.83,-.014]],leg:s=>[[s*.055,.53,-.012],[s*.066,.285,.002],[s*.076,.045,-.022]],foot:s=>[[s*.076,.045,-.022],[s*.08,.014,.07],[s*.082,.008,.118]],jaw:()=>[[0,.925,.006],[0,.893,.056]],
  finger:(s,n)=>{const[x,z,L]=F[n],th=n==='thumb',P=[[X.wr+x,.83,-.014+z]];L.forEach(l=>{const q=P[P.length-1];P.push(th?[q[0]+l*.72,q[1]-l*.2,q[2]+l*.62]:[q[0]+l,q[1]-l*.05,q[2]+l*(z-.004)*4])});return P.map(p=>[s*p[0],p[1],p[2]])}};
 const FACE={adamapple:[0,.872,.022],ceyebrow:[0,.95,.062],forehead:[0,.972,.054],lceyebrow:[.012,.95,.06],leyebrow:[.027,.95,.052],lcheek:[.024,.916,.05],lcheekfix:[.034,.928,.036],leye:[.018,.94,.05],lmouthcorner:[.015,.902,.053],lnostril:[.008,.918,.062],
  nosefix:[0,.938,.064],nosetip:[0,.92,.074],undernose:[0,.913,.064],upperjaw:[0,.907,.052],ctoplip:[0,.906,.066],ltoplip:[.008,.906,.062],clowlip:[0,.9,.065],llowlip:[.008,.9,.061],ljaw:[.022,.892,.042]};
 // place of an object that is no chain element
 const at=n=>{const l=n.toLowerCase();if(FACE[l])return FACE[l];const m=l.match(/^([lr])(eft|ight)?(.*)$/),s=m&&m[1]==='l'?1:-1;
  if(m&&m[1]==='r'&&FACE['l'+m[3]]&&!m[2])return[-FACE['l'+m[3]][0],...FACE['l'+m[3]].slice(1)];const k=m?m[3]:l,L=J.leg(s),T=J.foot(s);let q;
  if(/^(skeleton|globalsrt|controls|spinecurve1?)$/.test(l))return'origin';
  if(/^(cog|upperbody|hip|spinestart)$/.test(l))return l==='cog'?spine[0]:[0,.6,-.02];if(l==='hipplate')return spine[0];
  if(l==='hipdepth')return[0,.65,-.033];if(l==='chestdepth')return[0,.685,-.036];if(/^(chestbone|chest|spineend)$/.test(l))return chest;
  if((q=l.match(/^spinevertebra(\d?)$/)))return mix([0,.6,-.02],chest,(+(q[1]||0)+1)/4);
  if(/^(head|topvertebra)$/.test(l))return[0,.945,-.008];if((q=l.match(/^neckvertebra(\d?)$/)))return mix(spine[4],[0,.945,-.008],(+(q[1]||0)+1)/3);
  if(l==='neckbase')return spine[4];if(l==='basedepth')return[0,.875,-.013];if(l==='topdepth')return[0,.915,-.01];
  if(!m)return null;
  if(k==='armupvector')return[s*(X.el+.01),.83,-.15];if(k==='legupvector')return[s*.14,.37,.34];if(k==='armupv')return[s*X.sh,.836,-.31];if(k==='legupv')return[s*.055,.53,-.52];if(k==='hand_grab')return J.hand(s)[1];
  if(/^(foot|roll|footguide3)$/.test(k))return T[0];if(/^(tip|footguide1|footbind2)$/.test(k))return T[2];if(/^(footguide2|footbind1|toeoffset1)$/.test(k))return T[1];
  if(/^(pivotbase|placepivot)$/.test(k))return[s*.076,.005,-.05];if(k==='pivotright')return[s*.076-.025,.005,-.05];if(k==='pivotleft')return[s*.076+.025,.005,-.05];if(k==='footupv1')return[s*.076,.01,-.022];if(k==='footupv2')return[s*.08,-.02,.07];
  return null};
 // class of a chain from its bones' names -> joints
 const chain=(bones)=>{const l=bones[0].toLowerCase(),s=l[0]==='r'?-1:1,q=l.match(/^[lr]?(thumb|index|middle|ring|pinky)/);if(q)return J.finger(s,q[1]);
  if(/^(spine|lumber)/.test(l))return J.spine();if(l==='neck')return J.head();if(l==='jawbone')return J.jaw();for(const[re,k]of[[/shoulder/,'shoulder'],[/bicep/,'arm'],[/hand/,'hand'],[/thigh/,'leg'],[/foot/,'foot']])if(re.test(l))return J[k](s);return null};
 // Biped - Box: each box runs from its joint to the next; [from, to, half height, half depth]
 const box=n=>{const l=n.toLowerCase(),s=l[0]==='r'?-1:1,k=l.replace(/^[lr](?!umbar)/,'');let q;const S=(P,i,a,b)=>[P[i],P[i+1],a,b];if(l==='upperbody')return[spine[0],spine[1],.08,.05];
  if((q=l.match(/^lumbar(\d)/)))return[mix(spine[0],chest,(+q[1]+1)/4),mix(spine[0],chest,(+q[1]+2)/4),.066+.004*q[1],.045];if(l==='chest')return[chest,spine[4],.09,.056];if(l==='neck')return S(J.head(),0,.026,.028);if(l==='head')return S(J.head(),1,.04,.052);
  if((q=k.match(/^(thumb|index|middle|ring|pinky)(\d)/)))return S(J.finger(s,q[1]),q[2]-1,.0055,.006);
  return{thigh:S(J.leg(s),0,.038,.042),foreleg:S(J.leg(s),1,.027,.031),foot:S(J.foot(s),0,.022,.026),foot1:S(J.foot(s),1,.012,.026),shoulder:S(J.shoulder(s),0,.026,.032),bicep:S(J.arm(s),0,.025,.027),forearm:S(J.arm(s),1,.02,.022),hand:S(J.hand(s),0,.01,.024)}[k]||null};
 return{at,chain,box}})();
// a four-legged figure of our own: height of the neck's upper end = 1, body along Z
E67.QUAD=(()=>{const hip=[0,.765,-.3],wi=[0,.775,.31],mix=(a,b,t)=>a.map((x,k)=>x+(b[k]-x)*t),foot=(s,z)=>[[s*.2,.066,z],[s*.203,.044,z+.045],[s*.205,.028,z+.09],[s*.203,.02,z+.14]],
  hind=s=>[[s*.105,.67,-.35],[s*.165,.43,-.3],[s*.2,.245,-.53],[s*.2,.066,-.56]],fore=s=>[[s*.1,.63,.42],[s*.165,.41,.31],[s*.2,.066,.33]],tail=[[0,.75,-.34],[0,.725,-.46],[0,.765,-.57],[0,.8,-.68]];
 const at=n=>{const l=n.toLowerCase();let q;if(/^(globalsrt|spinecurve|tailcurve|tailcurve_crv)$/.test(l))return'origin';
  if(/^(upperbody|hip|spinestart)$/.test(l))return hip;if(l==='hipplate')return[0,.73,-.31];if(l==='hipdepth')return mix(hip,wi,.38);if(l==='chestdepth')return mix(hip,wi,.56);if(/^(chest|spineend|topvertebra)$/.test(l))return wi;
  if((q=l.match(/^vertebra(\d?)$/)))return mix(hip,wi,(+(q[1]||0)+1)/4);
  if((q=l.match(/^tailctrl(\d?)$/))||(q=l.match(/^springtarget(\d?)$/)))return tail[+(q[1]||0)+1];if((q=l.match(/^tailctrl_upv(\d?)$/)))return v67.add(tail[+(q[1]||0)],[.11,0,0]);
  if((q=l.match(/^(basenull|lastboneupv)(1?)$/))){const s=q[2]?-1:1;return q[1]==='basenull'?[s*.2,.245,-.9]:[s*.15,.46,-.93]}
  if(!(q=l.match(/^(b?)([lr])(eft|ight)?(.*)$/)))return null;const s=q[2]==='l'?1:-1,H=hind(s),F=fore(s),z=q[1]?-.56:.33,T=foot(s,z),k=q[4];
  if(/^upvector(parent)?$/.test(k))return[s*.105,.67,-1];if(k==='kneeguide')return H[1];if(k==='tarsusguide')return H[2];if(k==='legupv')return[s*.1,.63,1];
  if(/^(foot|roll|extension|footguide4)$/.test(k))return T[0];if(/^(footguide3|footbind1|toeoffset1)$/.test(k))return T[1];if(/^(footguide2|footbind2|toeoffset2)$/.test(k))return T[2];if(/^(tip|footguide1|footbind3)$/.test(k))return T[3];
  if(/^(pivotbase|placepivot)$/.test(k))return[s*.2,.002,z-.035];if(k==='pivotright')return[s*.2-.055,.002,z-.035];if(k==='pivotleft')return[s*.2+.055,.002,z-.035];if(k==='footupv1')return[s*.2,.015,z];if(k==='footupv2')return[s*.203,-.005,z+.045];if(k==='footupv3')return[s*.205,-.028,z+.09];return null};
 const chain=(bones)=>{const l=bones[0].toLowerCase(),b=l[0]==='b'&&/^b[lr]/.test(l),s=(b?l[1]:l[0])==='r'?-1:1;let q;if((q=l.match(/^bone(\d?)$/)))return[tail[+(q[1]||0)],tail[+(q[1]||0)+1]];if(/^tail/.test(l))return tail;if(l==='neck')return[wi,[0,1,.41],[0,.955,.66]];
  if(/femur/.test(l))return hind(s);if(/thigh/.test(l))return fore(s);if(/shoulder/.test(l))return[[s*.08,.775,.31],fore(s)[0]];if(/foot/.test(l))return foot(s,b?-.56:.33);return null};
 return{at,chain,box:()=>null}})();
// n + 1 points along a line of points, evenly by length (when the rig has another number of bones than our line has pieces)
E67.along=(P,n)=>{if(P.length===n+1)return P;const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(...v67.sub(P[i],P[i-1])));return Array.from({length:n+1},(_,k)=>{const d=L[L.length-1]*k/n;let i=0;while(i<P.length-2&&L[i+1]<d)i++;const t=(d-L[i])/(L[i+1]-L[i]);return P[i].map((x,q)=>x+(P[i+1][q]-x)*t)})};
E67.TYPE={n:'null',r:'root',b:'bone',e:'eff',c:'crvlist',p:'polymsh',q:'cube',s:'surfmsh'};
E67.boxMesh=(lo,hi)=>({v:[[0,0,0],[1,0,0],[1,0,1],[0,0,1],[0,1,0],[1,1,0],[1,1,1],[0,1,1]].map(p=>p.map((t,k)=>t?hi[k]:lo[k])),f:[[0,1,2,3],[7,6,5,4],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]]});
E67.rig=function(label,D){const O=D.o.split(';').map(s=>{const[n,t,p,h]=s.split(',');return{n,t,p:+p,h}}),FIG=/^Quadruped/.test(label)?E67.QUAD:E67.HUM,N=O.length,pos=Array(N).fill(null),chain=[];
 // chains: root -> its bones; the effector is the one listed in the chain, or (hung elsewhere in the original) the one with the same name stem
 const up=i=>{let p=O[i].p;while(p>=0&&O[p].t==='b')p=O[p].p;return p>=0&&O[p].t==='r'?p:-1};
 O.forEach((o,i)=>{if(o.t==='r')chain[i]={bones:[],eff:-1};if(o.t==='b')chain[up(i)].bones.push(i)});
 O.forEach((o,i)=>{if(o.t==='e'){const r=up(i);if(r>=0&&chain[r].eff<0){chain[r].eff=i;o.r=r}}});const stem=s=>s.toLowerCase().replace(/(root|effector|eff)$/,'');
 O.forEach((o,i)=>{if(o.t==='e'&&o.r==null){const r=O.findIndex((q,k)=>q.t==='r'&&chain[k].eff<0&&stem(q.n)===stem(o.n));if(r<0)throw new Error('engine67: no chain for '+o.n);chain[r].eff=i;o.r=r}});
 O.forEach((o,i)=>{if(o.t!=='r')return;const c=chain[i];c.J=E67.along(FIG.chain(c.bones.map(b=>O[b].n)),c.bones.length);pos[i]=c.J[0];c.bones.forEach((b,k)=>pos[b]=c.J[k]);pos[c.eff]=c.J[c.J.length-1]});
 O.forEach((o,i)=>{if(pos[i])return;const b=o.t==='p'?FIG.box(o.n):null;if(b){o.box=b;pos[i]=b[0]}else pos[i]=FIG.at(o.n);if(!pos[i])throw new Error('engine67: no place for '+o.n);if(pos[i]==='origin')pos[i]=[0,0,0]});
 // stretch onto the measured box
 const lo=[0,1,2].map(k=>Math.min(...pos.map(p=>p[k]))),hi=[0,1,2].map(k=>Math.max(...pos.map(p=>p[k]))),fit=p=>p.map((x,k)=>x>0?x*D.b[1][k]/hi[k]:x<0?x*(D.b[0][k]<0?D.b[0][k]/lo[k]:0):0),H=D.b[1][1];
 chain.forEach(c=>{if(c)c.J=c.J.map(fit)});const P=pos.map(fit),name=[];snap();
 const top={kind:'group',name:uniq(D.m),v:[],f:[],members:[],model:true,pos:[0,0,0],rot:[0,0,0],scl:[1,1,1],stack:[],si67:label};objs.push(top);
 const used=new Set(objs.map(o=>o.name)),free=b=>{let n=b,i=0;while(used.has(n))n=b+(++i);used.add(n);return n};O.forEach((o,i)=>name[i]=free(o.n));
 const S=H*.011,wire=(segs,q)=>{const v=[],f=[];segs.forEach(l=>f.push(l.map(p=>v.push(p.map(x=>x*q))-1)));return{v,f,open:true}},X3=[[[-1,0,0],[1,0,0]],[[0,-1,0],[0,1,0]],[[0,0,-1],[0,0,1]]],
  circ=(n,ax)=>Array.from({length:n+1},(_,i)=>{const a=i/n*2*Math.PI,c=Math.cos(a),s=Math.sin(a);return ax===0?[0,c,s]:ax===1?[s,0,c]:[c,s,0]}),kid=O.map(()=>[]);O.forEach((o,i)=>{if(o.p>=0)kid[o.p].push(i)});
 const shape=(o,i)=>{const n=o.n.toLowerCase();if(o.t==='n')return wire(X3,S*(/upv|guide|pivot|null|spring|depth/.test(n)?.7:1));if(o.t==='r')return wire([...X3,circ(12,1)],S*.8);if(o.t==='e')return wire([...X3,circ(12,0)],S*.6);if(o.t==='b')return{v:[[0,0,0],[1,0,0]],f:[[0,1]],open:true};
  if(o.t==='q')return E67.boxMesh([-1.3*S,-.7*S,-1.3*S],[1.3*S,.7*S,1.3*S]);
  if(o.t==='s'){const nu=8,nv=6,R=[];for(let j=0;j<=nv;j++){const b=(j/nv-.5)*Math.PI;R.push(Array.from({length:nu},(_,k)=>[Math.cos(b)*Math.cos(k/nu*2*Math.PI),Math.sin(b),Math.cos(b)*Math.sin(k/nu*2*Math.PI)].map(x=>x*S*1.6)))}return{grid:R}}
  if(o.t==='p'){if(!o.box)return E67.boxMesh([-1.4*S,-1.4*S,-1.4*S],[1.4*S,1.4*S,1.4*S]);const L=Math.hypot(...v67.sub(fit(o.box[1]),fit(o.box[0]))),a=o.box[2]*H,b=o.box[3]*H;return E67.boxMesh([L*.03,-b,-a],[L*.97,b,a])}
  if(/curve/.test(n)){const tail=/tail/.test(n),K=tail?chain.find(c=>c&&/^tail1$/i.test(O[c.bones[0]].n)).J:n==='spinecurve1'?['ChestBone','NeckBase','NeckVertebra','NeckVertebra1','TopVertebra'].map(q=>P[O.findIndex(o=>o.n===q)])
    :['SpineStart',...O.filter(o=>/^(spine)?vertebra\d?$/i.test(o.n)).map(o=>o.n),'SpineEnd'].map(q=>P[O.findIndex(o=>o.n===q)]);return wire([catmull(K,false,4)],1)}
  const big=/^globalsrt$/.test(n)?17:/^(upperbody)$/.test(n)?13:/^(hip|chest)$/.test(n)?10.5:/^hipplate|chestbone/.test(n)?8.5:/^head$/.test(n)?7:/upv/.test(n)?1.6:/foot$/.test(n)?4.4:/roll|extension/.test(n)?3.4:2.2;
  if(/upv/.test(n))return wire([[[0,1,0],[1,0,0],[0,-1,0],[-1,0,0],[0,1,0]],[[0,1,0],[0,0,1],[0,-1,0],[0,0,-1],[0,1,0]]],S*big);
  if(/^(hipplate|chestbone)$/.test(n))return wire([[[-1,0,-.7],[1,0,-.7],[1,0,.7],[-1,0,.7],[-1,0,-.7]]],S*big);
  if(/foot$/.test(n))return wire([[[-.6,0,-.7],[.6,0,-.7],[.6,0,2.1],[-.6,0,2.1],[-.6,0,-.7]]],S*big);
  return wire([circ(24,/roll|extension|bind|offset|tip/.test(n)?0:1)],S*big)};
 const made=O.map((o,i)=>{const T=E67.TYPE[o.t],kind={r:'null',b:'null',e:'null',q:'polymsh'}[o.t]||T,q={kind,name:name[i],...shape(o,i),pos:[0,0,0],rot:[0,0,0],scl:[1,1,1],stack:[],si67type:T};if(q.name!==o.n)q.si67name=o.n;if(q.grid){const R=q.grid;delete q.grid;q.v=[];q.f=[];setGrid(q,R,true,false)}
  if(kind!=='null'&&kind!=='crvlist')q.rest=q.v.map(p=>p.slice());const par=o.t==='e'?o.r:o.p;q.parent=par<0?top.name:name[par];
  if(par!==o.p)q.si67parent=o.p<0?top.name:name[o.p];if(o.h!=='f')q.si67parentguess=o.h==='m'?'several objects fit':'worked out from the listing order';
  const c=chain[i];if(o.t==='r')q.chain={role:'root',dim:2,nrm:[0,0,1],bones:c.bones.map(b=>name[b]),eff:name[c.eff]};if(o.t==='b')q.chain={role:'bone',root:name[up(i)],length:1};if(o.t==='e')q.chain={role:'eff',root:name[o.r],last:name[chain[o.r].bones.slice(-1)[0]]};
  objs.push(q);return q});
 top.members=made.filter((q,i)=>O[i].p<0).map(q=>q.name);
 made.forEach((q,i)=>{const t=O[i].t;if(t==='b'||t==='e')return;let M=I20();if(O[i].box)M=R19(boneRot13(fit(O[i].box[0]),fit(O[i].box[1]),/foot|thigh|foreleg|spine|lumbar|chest|neck|head|upperbody/i.test(O[i].n)?[-1,0,0]:[0,-1,0]));setG20(q,{pos:P[i],M});if(t==='r')rest19(q,chain[i].J,q.rot)});
 made.forEach(dirty);return top};
