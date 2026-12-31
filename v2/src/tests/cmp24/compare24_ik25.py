# compare25: all ik25.* lines (softimage-results6.txt, tests6.txt); setting one global pos parameter = a one-axis Translate.  Was compare24_ik24: all ik24.* lines of softimage-results6.txt (scripts tests4.txt).  Was compare24: compare19 pointed at the a24 build (engine24 = the Skeleton Operator solver read from kinechain.dll).
# Compares AfterImage's chains / IK with every ik2.* and ik3.* line of softimage-results3.txt, stage by stage.
# The measured VBScript (probe/tests3.txt) is replayed: For Each loops expanded, MOVEEFF = three global position sets (x, then y, then z, as the
# script sets them one by one), j.Parameters(..).Value = .. -> SetValue "obj.<joint|chain>.param", every TREE(r) -> one stage.
# Per stage: object names and order, global pos (0.001), global rot (0.01 degree, literal angles), scl (0.001); plus, where the line reports them:
# bone length, local rot (BONES), local pos/rot (LOCALS), joint settings (JOINT: pref, prefrot, up, resplane, roll, chntype).
import asyncio, re, sys
from playwright.async_api import async_playwright
sys.path.insert(0,'/home/claude/preview-src/cmp19/tools')
from meas import stages as _stages
def stages(r): return _stages(re.sub(r'([^:\s])(root@)',r'\1 \2',r))
def load():
    out={}
    for l in open('/home/claude/preview-src/golden/softimage-results6.txt'):
        if l.startswith('ik25.') and '\t' in l:
            n,r=l.rstrip('\n').split('\t',1);out[n]=r
    if len(sys.argv)>1: out={k:v for k,v in out.items() if any(k.startswith(a) for a in sys.argv[1:])}
    return out
URL='file:///home/claude/afterimage.html'
TESTS=open('/home/claude/preview-src/golden/tests6.txt').read()
def script(name):
    m=re.search(r"'=== "+re.escape(name)+r"\n(.*?)(?=\n'=== |\Z)",TESTS,re.S); return m.group(1) if m else ''
def arr(s):
    return [[x.strip() for x in a.split(',')] for a in re.findall(r'Array\(([^()]*)\)',s)]
def steps(name):
    out=[];lines=script(name).split('\n');i=0;prop=None
    def do(l,p=None):
        nonlocal prop
        if p is not None:
            for k in range(3): l=l.replace('p(%d)'%k,p[k])
        l=l.strip()
        m=re.match(r'Set r = (Create[23]DSkeleton)\((.*)\)$',l)
        if m: out.append(('cmd',m[1]+' '+m[2]))
        m=re.match(r'AppendBone (?:r\.Effector|"eff"), (.*)$',l)
        if m: out.append(('cmd','AppendBone "eff", '+m[1]))
        m=re.match(r'MOVEEFF r, (.*)$',l)
        if m:
            v=[x.strip() for x in m[1].split(',')]
            for k in range(3): out.append(('cmd','Translate "eff", '+', '.join(v[k] if j==k else '' for j in range(3))+', siAbsolute, siGlobal, siObj, si'+'XYZ'[k]))
        mg=re.match(r'Dictionary\.GetObject\("(\w+)"\)\.Kinematics\.Global\.Parameters\("pos([xyz])"\)\.Value = (\S+)$',l)
        if mg:
            k='xyz'.index(mg[2]);out.append(('cmd','Translate "%s", '%mg[1]+', '.join(mg[3] if j==k else '' for j in range(3))+', siAbsolute, siGlobal, siObj, si'+'XYZ'[k]))
        if re.match(r'(Translate|Rotate|Scale) "',l):
            # VBScript passes an omitted argument as Empty, which Softimage's Translate takes as 0 (measured: ik24.3d.axisbyaxis, effpos after
            # 'Translate "eff", , 1, , siAbsolute' is (0, 0.9908, 0)); AfterImage's command keeps omitted axes, so the harness writes the 0 out
            a=l.split(',')
            if len(a)>=4: a=[a[0]]+[(x if x.strip() else ' 0') for x in a[1:4]]+a[4:];l=','.join(a)
            out.append(('cmd',l))
        m=re.match(r'Set j = PROP\(Dictionary\.GetObject\("(\w+)"\), "Kinematic (Joint|Chain)"\)',l)
        if m: prop=(m[1],m[2].lower())
        for pm in re.finditer(r'j\.Parameters\("(\w+)"\)\.Value = ([^:]+)',l):
            out.append(('cmd','SetValue "%s.%s.%s", %s'%(prop[0],prop[1],pm[1],pm[2].strip())))
        for _ in re.findall(r'TREE\(r\)',l): out.append(('tree',''))
    while i<len(lines):
        l=lines[i]
        mi=re.match(r'\s*For i = 1 To (\d+)\s*$',l)
        if mi:
            body=[];i+=1
            while not lines[i].strip().startswith('Next'): body.append(lines[i]);i+=1
            for _ in range(int(mi[1])):
                for b in body: do(b)
            i+=1;continue
        m=re.match(r'\s*For Each p In (Array\(.*\))\s*$',l)
        if m:
            body=[];i+=1
            while not lines[i].strip().startswith('Next'): body.append(lines[i]);i+=1
            for p in arr(m[1][6:-1]):
                for b in body: do(b,p)
        else: do(l)
        i+=1
    return out
JS="""(steps)=>{objs=[];setSel([]);const st=[];let root=null;
 const report=()=>{const out=[],ex={};const walk=o=>{const r=ikRep19(o);out.push([o.name,...r.g]);ex[o.name]={l:r.l,len:o.chain&&o.chain.length,joint:o.chain&&o.chain.joint?Object.assign({},o.chain.joint):null};
   objs.filter(q=>q.parent===o.name).forEach(walk)};if(root)walk(root);return{tree:out,ex}};
 for(const [k,t] of steps){if(k==='cmd'){run(t);const r=objs.filter(o=>o.chain&&o.chain.role==='root').pop();if(r)root=r}else st.push(report())}
 return st}"""
def ang(a,b): return abs(a-b)
def cmpstage(want,got):
    d=[]
    wn=[n for n,_ in want['objs']];gn=[g[0] for g in got['tree']]
    if wn!=gn: return ['objects want %s got %s'%(wn,gn)]
    for (n,w),g in zip(want['objs'],got['tree']):
        for i,lab in enumerate(['posx','posy','posz','rotx','roty','rotz','sclx','scly','sclz']):
            tol=0.01 if 3<=i<6 else 0.001
            if abs(w[i]-g[1+i])>tol: d.append('%s.%s %s/%s'%(n,lab,w[i],round(g[1+i],4)))
    ex=got['ex']
    for t in want['extra']:
        m=re.match(r'(\w+)\.(length|localrot|local)=([-\d.,]+)$',t)
        if m:
            n,k,v=m[1],m[2],[float(x) for x in m[3].split(',')]
            if n not in ex: d.append('no '+n); continue
            if k=='length': g=[ex[n]['len']];tl=[.001]
            elif k=='localrot': g=ex[n]['l'][3:6];tl=[.01]*3
            else: g=ex[n]['l'][0:6];tl=[.001]*3+[.01]*3
            for a,b,tt in zip(v,g,tl):
                if b is None or abs(a-b)>tt: d.append('%s.%s %s/%s'%(n,k,m[3],[round(x,4) for x in g])); break
    # JOINT blocks: "bone.pref=a,b,c prefrot=... up=... resplane=0 roll=0 chntype=1"
    toks=want['extra'];i=0
    while i<len(toks):
        m=re.match(r'(\w+)\.pref=([-\d.,]+)$',toks[i])
        if m and i+5<len(toks):
            n=m[1];J=(ex.get(n) or {}).get('joint')
            vals={'pref':m[2]}
            for t in toks[i+1:i+6]:
                k,v=t.split('=');vals[k]=v
            if not J: d.append('no joint '+n)
            else:
                g={'pref':[J['prefx'],J['prefy'],J['prefz']],'prefrot':[J['prefrotx'],J['prefroty'],J['prefrotz']],'up':[J['upx'],J['upy'],J['upz']],'resplane':[J['resplane']],'roll':[J['roll']],'chntype':[J['chntype']]}
                for k,v in vals.items():
                    w=[float(x) for x in v.split(',')]
                    if any(abs(a-b)>0.001 for a,b in zip(w,g[k])): d.append('%s.%s %s/%s'%(n,k,v,[round(x,4) for x in g[k]]))
            i+=6
        else: i+=1
    return d
async def main():
    L=load();ok=bad=0;stg_ok=stg_n=0
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(400); await pg.click('#note')
        for n,r in L.items():
            if r.startswith('ERROR'): print(n,'SKIP'); continue
            want=stages(r);s=steps(n);got=await pg.evaluate(JS,s)
            if len(got)!=len(want): print('%s: DIFF stage count want %d got %d'%(n,len(want),len(got)));bad+=1;continue
            lines=[]
            for w,g in zip(want,got):
                dd=cmpstage(w,g);stg_n+=1
                if dd: lines.append('  [%s] '%w['label']+'; '.join(dd[:8])+(' ...+%d'%(len(dd)-8) if len(dd)>8 else ''))
                else: stg_ok+=1
            if not lines: print('%s: MATCH (%d stage%s)'%(n,len(want),'s' if len(want)>1 else ''));ok+=1
            else: print('%s: DIFF %d of %d stages'%(n,len(lines),len(want)));print('\n'.join(lines));bad+=1
        print('page errors:',errs[:5]); await b.close()
    print('TOTAL lines=%d match=%d different=%d   stages=%d matched stages=%d'%(ok+bad,ok,bad,stg_n,stg_ok))
asyncio.run(main())
