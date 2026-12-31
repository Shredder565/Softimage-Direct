#!/usr/bin/env python3
"""compare69: Animate and Render commands measured in golden/results28.txt and results29.txt (tests cmp69/next_tests_69.py, next_tests_70.py) against AfterImage.
Each case replays the test's own commands through AfterImage's script commands and compares every number within 0.001; rotation from a curve's tangent within 0.01 degree, and
the percentages and positions of a path converted from keys within 0.01 (the original measures curve length more coarsely than AfterImage).
Usage: compare69.py [regex] [-v]     AI_OUT = the build to test.   A case is only listed here when it checks an effect, not just that a command exists."""
import sys,re,json,os,asyncio
from playwright.async_api import async_playwright
G='/home/claude/preview-src/golden/'; HTML='file://'+os.environ.get('AI_OUT','/home/claude/afterimage.html')
PAT=([a for a in sys.argv[1:] if not a.startswith('-')]+['.'])[0]; V='-v' in sys.argv
M={}
for f in('results28.txt','results29.txt'):
    for l in open(G+f,errors='replace'):
        if '\t' in l: n,v=l.rstrip('\r\n').split('\t',1); M[n]=v
num=lambda s:[float(x) for x in re.findall(r'-?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?',s)]
def at(v,p,k=0):
    L=re.findall(r'at69\['+re.escape(p)+r':([^\]]*)\]',v); return {float(a):float(b) for a,b in(q.split('=') for q in L[k].split(';') if q)}
def key(v,p,k=-1):
    s=re.findall(r'key69\['+re.escape(p)+r':([^\]]*)\]',v)[k]; m=re.search(r'keys=([^n]*)n=',s)
    return dict(anim='anim=True' in s,df=(re.search(r'def=(.*)$',s) or [0,None])[1],keys=[(float(a),float(b),float(c),float(d),float(e),float(g)) for a,b,c,d,e,g in re.findall(r'(-?[\d.]+):(-?[\d.]+)\(([-\d.]+),([-\d.]+),([-\d.]+),([-\d.]+)\)',m[1])] if m else None,v=float(re.match(r'v=(-?[\d.]+)',s)[1]))
def env(v,k=0):
    s=re.findall(r'env69\[([^\]]*)\]',v)[k]; d=re.match(r'def:([^ ]*) w:(.*)',s)
    return dict(d=[x for x in d[1].split(',') if x],w=[num(r) for r in d[2].split(';') if r.strip()]) if d else None
def pts(v,k=0): return [num(q.split(':',1)[1]) for q in re.findall(r'pts44\[([^\]]*)\]',v)[k].split(';') if q]
def pa(v): return {float(q.split('>')[0]):[num(r) for r in q.split('>')[1].split(';') if r][:8] for q in re.findall(r'\d+>[^>\]]*?(?=\d+>|\])',re.search(r'ptsat69\[(.*?\])',v)[1])}
def passes(v): return [re.sub(r'\.Hardware Renderer/HardwareRenderer\.mental ray/mentalray','',x) for x in re.findall(r'pass70\[(.*?;)\](?= |$)',v)]
JS=r'''
const P='cube.kine.local.',o=()=>objs.find(q=>q.name==='cube'),by=n=>objs.find(q=>q.name===n);
const reset=()=>{objs=[];setSel([]);SC.actions=[];SC.passes=[{name:'Default_Pass',type:'beauty',parts:[]}];SC.cur=0;SC.mixer66=null;if(E66.mixReset)E66.mixReset();frame=1;MS45.MK&&0};
const cube=()=>{prim('Cube','polymsh',1)},sphere=()=>{prim('Sphere','polymsh',1)},nul=(x,y,z)=>{cmd('Get > Primitive','Null')();sel.pos=[x,y,z];dirty(sel);changed()};
const at=(n,sp,c,F)=>{const k=frame,r={};F.forEach(f=>{frame=f;applyAnim();const q=by(n);r[f]=sp==='local'?chGet(q,c):c[0]==='p'?gx20(q).pos['xyz'.indexOf(c[3])]:eul20(gx20(q).M,q.rot)['xyz'.indexOf(c[3])]});frame=k;applyAnim();return r};
const kk=L=>L.map(([f,v])=>[f,v]),keyL=c=>({anim:!!(A69.chK(o(),c).length||(o().expr&&o().expr[c])),df:o().expr&&o().expr[c]||null,keys:kk(A69.chK(o(),c))});
const sk=(c,f,v,n='cube')=>{const q=by(n),L=A69.chK(q,c).filter(k=>k[0]!==f).concat([[f,v]]);A69.setCh(q,{[c]:L});applyAnim()};
const envL=q=>q.env?{d:q.env.refs,w:q.env.w.map(w=>q.env.refs.map((_,j)=>100*((w.find(x=>x[0]===j)||[0,0])[1])))}:null;
const lights=()=>{cmd('Get > Primitive > Light','Infinite')();objs=objs.filter(o=>/light/i.test(o.name)).slice(0,1);setSel(objs.slice());sel.name='light';setSel([])};
'''
C={}
def case(n,js,chk): C[n]=(js,chk)
near=lambda a,b,e=1.05e-3:abs(a-b)<=e
def cat(m,r,e=1.05e-3):
    bad=[(f,v,r.get(str(int(f)))) for f,v in m.items() if r.get(str(int(f))) is None or not near(v,r[str(int(f))],e)]; return not bad,bad[:3]
def ckey(m,r,df=True):
    if m['anim']!=r['anim']: return False,('animated',m['anim'],r['anim'])
    if m['df'] is not None: return m['df']==r['df'],(m['df'],r['df'])
    a=[(k[0],k[1]) for k in m['keys'] or []]; b=r['keys']; ok=len(a)==len(b) and all(near(x[0],y[0]) and near(x[1],y[1]) for x,y in zip(a,b)); return ok,(a,b)
def cmat(m,r,e=1.05e-3):
    if len(m)!=len(r): return False,('count',len(m),len(r))
    bad=[(i,a,[round(x,4) for x in b]) for i,(a,b) in enumerate(zip(m,r)) if len(a)!=len(b) or any(not near(x,y,e) for x,y in zip(a,b))]; return not bad,(len(bad),bad[:2])
def both(*L):
    for x in L:
        if not x[0]: return x
    return True,''
# expressions
for n,v in M.items():
    m=re.match(r'a70\.fn\.\d+',n)
    if m:
        e=re.search(r'fn70=(.*?) :',v)[1]
        case(n,'cube();sphere();prim("Cone","polymsh",1);sel.pos=[0,0,5];sk("posx",1,1,"sphere");sk("posx",30,12,"sphere");by("sphere").pos[1]=4;run(%s);return{k:keyL("posy"),a:at("cube","local","posy",[1,10,25])}'%json.dumps('SetExpr "cube.kine.local.posy", "%s"'%e),
             lambda v,r:both(ckey(key(v,'cube.kine.local.posy'),r['k']),cat(at(v,'cube.kine.local.posy'),r['a'])))
for n,e in {'fc':'Fc/10','t':'T','sin':'sin(Fc*10)','cond':'cond(Fc>50, 1, 2)','ref':'cube.kine.local.posx * 2 + 1','min':'min(Fc, 20)','at':'at(cube.kine.local.posx, Fc-5)','dist':'ctr_dist(cube., sphere.)','noise':'noise(Fc)','pow':'pow(2, 3)','mod':'mod(Fc, 7)','deg':'atan2(1, 1)'}.items():
    def f(v,r,n=n):
        m=at(v,'cube.kine.local.posy'); a=ckey(key(v,'cube.kine.local.posy'),r['k'])
        return both(a,cat(m,r['a']))
    pre='by("sphere").pos=[3,4,0];' if n!='dist' else 'by("sphere").pos=[3,4,0];'
    case('a69.expr.'+n,'cube();sphere();'+pre+('' if n=='dist' else 'sk("posx",1,0);sk("posx",50,10);')+'run(%s);return{k:keyL("posy"),a:at("cube","local","posy",[1,5,10,30,51,100])}'%json.dumps('SetExpr "cube.kine.local.posy", "%s"'%e),f)
KEYS='cube();sk("posx",1,0);sk("posx",20,10);sk("rotz",5,0);sk("rotz",15,90);'
case('a69.key.default','cube();sk("posx",1,0);sk("posx",20,10);sk("posx",40,-5);return{a:at("cube","local","posx",[1,5,10,15,20,25,30,35,40,60])}',lambda v,r:cat(at(v,'cube.kine.local.posx'),r['a']))
# paths
ARC='cube();cmd("Get > Primitive > Curve","Arc")();'; FR='[1,10,25,50,75,90,100]'
GL=lambda n:'x:at("%s","global","posx",%s),y:at("%s","global","posy",%s),z:at("%s","global","rotz",%s)'%(n,FR,n,FR,n,FR)
pk='p:(A69.pathC(o())||{}).pk69||null'
def cpath(v,r,tol=2e-3):
    m=key(v,'cube.kine.pathcns.perc')['keys']; b=r['p'] or []; ok=len(m)==len(b) and all(near(x[0],y[0]) and near(x[1],y[1],tol) for x,y in zip(m,b))
    return both((ok,([k[:2] for k in m],b)),*[cat(at(v,'cube.kine.global.'+c),r[q],tol if c!='rotz' else 1e-2) for c,q in(('posx','x'),('posy','y'),('rotz','z'))])
for n,a in {'plain':'1, 100','linear':'1, 100, 2, True','tangent':'1, 100, 2, False, True','five':'1, 100, 5'}.items():
    case('a70.path.'+n,ARC+'run(\'ApplyPath "cube", "arc", %s\');return{%s,%s}'%(a,pk,GL('cube')),cpath)
case('a70.path.savekey','cube();run(\'SaveKeyOnPath "cube", 1, 0, 0, 0\');run(\'SaveKeyOnPath "cube", 50, 5, 5, 0\');run(\'SaveKeyOnPath "cube", 100, 10, 0, 0\');return{%s,%s}'%(pk,GL('cube')),cpath)
case('a70.path.convert','cube();[["posx",[0,10,10]],["posy",[0,0,5]],["posz",[0,0,0]]].forEach(([c,V])=>V.forEach((v,i)=>sk(c,[1,50,100][i],v)));o().pos=[10,5,0];run(\'ConvertPosAnimToPath "cube", "Path", 1, 100, 10\');return{%s,%s}'%(pk,GL('cube')),lambda v,r:cpath(v,r,1e-2))
# randomize: the ranges, sampled 400 times
for n in [k for k in M if k.startswith('a70.rand.')]:
    rel,pc=n.split('.')[2],float(n.split('.',3)[3])
    def f(v,r,rel=rel=='true',pc=pc):
        h=(50*pc,180*pc); V=[num(x) for x in re.findall(r'cube@([^ ]*)',v)]; inside=all(abs(V[0][i]-(10 if rel else 0))<=h[0] for i in(0,1)) and abs(V[0][5])<=h[1]
        return both((inside,'measured outside'),(abs(r['hx']/h[0]-1)<.05 and abs(r['hz']/h[1]-1)<.05,(r['hx'],r['hz'],h)))
    case(n,'cube();let hx=0,hz=0;for(let i=0;i<400;i++){o().pos=[10,10,0];o().rot=[0,0,0];run(\'RandomizeParameters "cube.kine.local.posx,cube.kine.local.posy,cube.kine.local.rotz", %s, %s, 0\');hx=Math.max(hx,Math.abs(o().pos[0]-%d));hz=Math.max(hz,Math.abs(o().rot[2]))}return{hx,hz}'%(pc,rel,10 if rel=='true' else 0),f)
# envelopes
gr='prim("Grid","polymsh",1);'; g='by("grid")'; EV='A(ev(%s))'%g
N3=gr+'nul(-3,0,0);nul(0,0,1);nul(3,0,0);'
for d in(1,2,3): case('a69.env.nulls.d%d'%d,N3+'run(\'ApplyFlexEnv "grid;null,null1,null2", False, %d\');const e=envL(%s);by("null1").pos[1]+=5;dirty(by("null1"));return{e,p:ev(%s)}'%(d,g,g),lambda v,r:both((env(v)['d']==r['e']['d'],r['e']['d']),cmat(env(v)['w'],r['e']['w']),cmat(pts(v),r['p'])))
N2=gr+'nul(-3,0,0);nul(3,0,0);run(\'ApplyFlexEnv "grid;null,null1", False, 2\');'
case('a69.env.rotate',N2+'const n=by("null1");n.rot=[0,0,60];const p=ev(%s);n.scl=[2,1,1];return{p,q:ev(%s)}'%(g,g),lambda v,r:both(cmat(pts(v),r['p']),cmat(pts(v,1),r['q'])))
case('a69.env.remove',N2+'by("null1").pos[1]+=5;run(\'RemoveFlexEnv "grid"\');return{p:ev(%s),e:envL(%s)}'%(g,g),lambda v,r:both((r['e'] is None,'still enveloped'),cmat(pts(v),r['p'])))
case('a69.env.setref',N2+'by("null1").pos[1]+=5;const p=ev(%s);run(\'ResetActor "grid"\');return{p,q:ev(%s),n:by("null1").pos}'%(g,g),lambda v,r:both(cmat(pts(v),r['p']),cmat(pts(v,1),r['q']),(r['n']==[3,0,0],r['n'])))
case('a70.env.removedef',N2+'run(\'RemoveFlexEnvDeformer "grid;null1", False\');return{e:envL(%s)}'%g,lambda v,r:both((env(v)['d']==r['e']['d'],r['e']['d']),cmat(env(v)['w'],r['e']['w'])))
for t in('true','false'): case('a70.env.add.'+t,N2+'nul(0,0,3);run(\'ApplyFlexEnv "grid;null2", %s, 2\');return{e:envL(%s)}'%(t,g),lambda v,r:both((env(v)['d']==r['e']['d'],r['e']['d']),cmat(env(v)['w'],r['e']['w'])))
CY='prim("Cylinder","polymsh",1);'
def cbent(v,r): return both((env(v)['d']==r['e']['d'],r['e']['d']),cmat(env(v)['w'],r['e']['w']),cmat(pts(v),r['p']),cmat(pts(v,1),r['q']))
def chain(cr,ap): return CY+'run(\'Create2DSkeleton %s\');run(\'AppendBone "eff", %s\');run(\'ApplyFlexEnv "cylinder;root,bone,bone1,eff", False, 2\');const c=by("cylinder"),e=envL(c),p=ev(c);run(\'Rotate "bone1", 0, 0, 45, siRelative, siLocal, siObj, siXYZ\');return{e,p,q:ev(c),b:by("bone1").rot}'%(cr,ap)
case('a69.env.chain',chain('0,-2,0,0,0,0,0,0,0,4','0, 2, 0'),cbent); case('a70.env.bent',chain('-4,-2,0,0,0,0,0,0,0,4','3, 2, 0'),cbent)
# shape keys
MV='o().v[7]=[4,7,4];dirty(o());changed();'
def cshape(v,r): m=pa(v); return both(*[cmat(m[f],r['p'][str(int(f))]) for f in m])
SH='const p={};%s.forEach(f=>{frame=f;applyAnim();p[f]=ev(o()).map(q=>q.slice())});return{p}'
for m in('Object','Local','Absolute'): case('a70.shape.key.'+m.lower(),'cube();run(\'SaveShapeKey "cube", , , 1\');'+MV+'run(\'SaveShapeKey "cube", , , 21\');'+SH%'[1,6,11,16,21,30]',cshape)
case('a70.shape.store','cube();o().rest=o().v.map(p=>p.slice());'+MV+'run(\'StoreShapeKey "cube", "Bump"\');const s=o().shapes[0];return{p:{1:ev(o())},n:s.name,d:s.v.map((q,i)=>q.map((x,k)=>x-o().rest[i][k]))}',lambda v,r:both(cshape(v,r),(r['n']=='Bump',r['n']),cmat([num(q) for q in re.search(r'Bump/clskey=([^}]*)}',v)[1].split(';') if q],r['d'])))
# actions and plotting
AP='run(\'StoreAction , "cube.kine.local.posx,cube.kine.local.rotz", 2, "Act", False, 1, 20\');'
two='return{x:keyL("posx"),z:keyL("rotz")}'
c2=lambda v,r:both(ckey(key(v,'cube.kine.local.posx'),r['x']),ckey(key(v,'cube.kine.local.rotz'),r['z']))
for n,a in {'plain':'','time':', , True','time11':', , True, 11','range':', , True, 11, 30','ripple':', , True, 11, 30, True','norange':', , False, 11, 30'}.items(): case('a70.action.apply.'+n,KEYS+AP+'sk("posx",40,3);run(\'ApplyAction "Act"%s\');'%a+two,c2)
def cstore(v,r):
    m=re.search(r'srcs16\[(?:Act:ActionSource ([^\]]*?) ?items=(\d+);)?\]',v); a=sorted(x for x in(m[1] or '').split() if x); return a==sorted(r['i'] or []),(a,r['i'])
IT='const a=SC.actions[0];return{i:a?a.items.flatMap(it=>Object.keys(it.ch69).map(c=>it.n+".kine.local."+c).concat(Object.entries(it.st69).map(([c,v])=>it.n+".kine.local."+c+"="+ +v.toFixed(4)))):[]}'
for m in(1,2,5,6): case('a69.action.store.m%d'%m,KEYS+'o().rot=[0,0,0];o().pos=[0,0,0];run(\'StoreAction , "cube.kine.local.posx,cube.kine.local.posy,cube.kine.local.rotz", %d, "Act", False, 1, 20\');'%m+IT,cstore)
for m in(1,2): case('a70.action.marked.m%d'%m,KEYS+'setSel([o()]);const k=MS45.MK;MS45.MK=null;setTool("t");run(\'StoreAction , , %d, "Act", False\');MS45.MK=k;'%m+IT,cstore)
def cplot(v,r):
    m=key(v,'cube.kine.local.posy'); return ckey(m,r['y'])
for k in(3,): case('a70.plot.seg%d'%k,'cube();run(\'SetExpr "cube.kine.local.posy", "sin(Fc*10)"\');run(\'PlotAndApplyActions "cube.kine.local.posy", "plot", 1, 10, 3, 20, %d, False\');return{y:keyL("posy")}'%k,cplot)
case('a69.plot.expr','cube();run(\'SetExpr "cube.kine.local.posy", "sin(Fc*10)"\');run(\'PlotAndApplyActions "cube.kine.local.posy", "plot", 1, 10, 1, 20, 3, False\');return{y:keyL("posy")}',cplot)
CL='E66.mixReset();SC.mixer66=null;%s;return{x:at("cube","local","posx",%s),z:at("cube","local","rotz",%s)}'
ST='run(\'StoreAction , "cube.kine.local.posx,cube.kine.local.rotz", 2, "Act", True, 1, 20\');o().pos=[0,0,0];o().rot=[0,0,0];'
FC='[1,5,10,11,15,20,25,30,40]'
case('a70.clip.two',KEYS+ST+CL%('run(\'AddClip "Scene_Root", "Act", , , 1, "C1"\');run(\'AddClip "Scene_Root", "Act", , , 11, "C2"\')',FC,FC),lambda v,r:both(cat(at(v,'cube.kine.local.posx'),r['x']),cat(at(v,'cube.kine.local.rotz'),r['z'])))
case('a69.action.clip',KEYS+ST+CL%('run(\'AddClip "Scene_Root", "Act", , , 31\')','[1,31,40,50,60]','[1]'),lambda v,r:cat(at(v,'cube.kine.local.posx'),r['x']))
# passes: names, partitions, members and overrides
PJ='''const pj=()=>'cur='+pass().name+' '+SC.passes.map(p=>p.name+'/Pass('+A69.parts(p).map(q=>q.name+'/'+q.kind+'{'+q.objs.map(n=>n+',').join('')+'}'+q.props.map(x=>'+'+x).join('')).join('')+')'+(p.props||[]).map(x=>'.'+x).join('')+';').join('');lights();'''
clean=lambda s:re.sub(r'(?<=[+.])([A-Za-z_]+)/(#Override|material|dglow|LightLensFlare|VolumicLight|visibility)',r'\1',s).replace(' ;',';')
def cpass(v,r):
    m=[clean(x) for x in passes(v)]; bad=[(a,b) for a,b in zip(m,r['p']) if a!=b]; return len(m)==len(r['p']) and not bad,bad[:1] or(len(m),len(r['p']))
for n in [k for k in M if k.startswith('a70.pass.new.')]:
    pr={'toon':'Toon','rgba_matte_pass':'RGBA_Matte_Pass'}.get(n[13:],'_'.join(w.capitalize() for w in n[13:].split('_')))
    case(n,PJ+'cube();run(\'CreatePass "%s", "%s"\');return{p:[pj()]}'%(pr,pr.replace('_Pass','')),cpass)
case('a70.pass.partition',PJ+'cube();const p=[],R=t=>{run(t);p.push(pj())};run(\'CreatePass "Pass", "P2"\');R(\'CreatePartition "Passes.P2", "Part1", "cube"\');sphere();p.push(pj());R(\'AddToPartition "Passes.P2.Part1", "sphere"\');R(\'RemoveFromPartition "Passes.P2.Part1", "cube"\');R(\'DeleteObj "Passes.P2.Part1"\');return{p}',cpass)
case('a70.pass.partname',PJ+'cube();const p=[],R=t=>{run(t);p.push(pj())};run(\'CreatePartition "Passes.Default_Pass", , "cube"\');R(\'CreatePartition "Passes.Default_Pass", , "light"\');R(\'CreateEmptyPartition "Passes.Default_Pass", "Empty1"\');return{p}',cpass)
case('a70.pass.current',PJ+'cube();const p=[],R=t=>{run(t);p.push(pj())};run(\'CreatePass "Pass", "P2"\');R(\'SetCurrentPass "Passes.Default_Pass"\');R(\'CreatePass "Pass", ""\');R(\'CreatePass "Pass", "P2"\');R(\'DeleteObj "Passes.P2"\');return{p}',cpass)
case('a70.pass.withpartition',PJ+'cube();run(\'CreatePassWithPartition "Pass", "WP", , "cube"\');return{p:[pj()]}',cpass)
case('a70.pass.fromlayers',PJ+'cube();run(\'CreatePassFromLayers "FL"\');return{p:[pj()]}',cpass)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1500,'height':900}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        await pg.goto(HTML); await pg.wait_for_timeout(600); out={}; ok=0; L=[n for n in C if re.search(PAT,n)]
        for n in L:
            js,chk=C[n]
            try:
                r=await pg.evaluate('()=>{'+JS+'reset();'+js+'}'); g,w=chk(M[n],r)
            except Exception as e: g,w=False,'%s: %s'%(type(e).__name__,str(e)[:300])
            out[n]=dict(ok=bool(g),why='' if g else str(w)[:600]); ok+=bool(g)
            if V or not g: print('MATCH' if g else 'DIFF ',n,'' if g else out[n]['why'][:420])
        print('compare69: %d of %d match'%(ok,len(L)),'page errors',errs[:3])
        json.dump(out,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'compare69_last.json'),'w'),indent=1); await b.close()
asyncio.run(main())
