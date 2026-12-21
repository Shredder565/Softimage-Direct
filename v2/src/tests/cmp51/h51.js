// helpers for compare51.py (hand-written; loaded after cmp27/h27.js and cmp41/h41.js)
window.H51 = {
 // knot vectors as Softimage prints them: open n+deg-1 values, closed n+1 values
 kn(D,n){if(!D)return null;return D.closed?(typeof E51!=='undefined'&&E51.closedK?E51.closedK(D,n):null):E41.fullK(D,n)},
 S(o){if(!o||!o.cp||!o.cp.u)return null;const c=o.cp;return{v:c.p.map(p=>p.slice()),nu:c.nu,nv:c.nv,ku:H51.kn(c.u,c.nu),kv:H51.kn(c.v,c.nv),cu:!!c.u.closed,cv:!!c.v.closed,sig:o.cpSig===sig11(o.v)}},
 bez(P,K){const o=H27.crv('crv',3,P);E41.setCurve(o,{p:P.map(p=>p.slice()),deg:3,closed:false,knots:K.slice()});return o},
 XF(){const r={};objs.forEach(o=>{r[o.name]=[xf20(o).g.map(x=>+x.toFixed(5)),o.parent||'Scene_Root']});return r},
 CHAIN3(){run('Create2DSkeleton 0,0,0,3,4,0,0,0,1,0');run('AppendBone "eff",6,4,0');run('AppendBone "eff",8,6,0')},
 drag(n,p){const e=H27.by(n);e.pos=p.slice();dirty(e);changed()}
};
