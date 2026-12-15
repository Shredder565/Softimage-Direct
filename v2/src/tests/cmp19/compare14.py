# (a19 copy: global values read through ikRep19, since with engine20 an object's pos/rot are local to its parent)
# Compares AfterImage's chains / inverse kinematics with the Softimage measurements: every non-ERROR ik.* line of softimage-results2.txt plus ik.chain2 of softimage-results.txt.
# Positions and scalings must agree within 0.001, rotations within 0.01 degrees AS LITERAL ANGLES (no "same rotation, other angles" allowance), quaternion parts within 0.0002.
import asyncio, re
from playwright.async_api import async_playwright
G='/home/claude/preview-src/golden/'
URL='file:///home/claude/afterimage.html'
TESTS=open('/home/claude/probe/tests2.txt').read()
def script(name):
    m=re.search(r"'=== "+re.escape(name)+r"\n(.*?)(?=\n'=== |\Z)",TESTS,re.S); return m.group(1) if m else ''
def commands(name):
    # the chain-building lines of the measured VBScript, turned into command-line text (Create2DSkeleton(...) -> Create2DSkeleton ...)
    out=[]
    for l in script(name).split('\n'):
        l=l.strip()
        m=re.match(r'Set r = (Create[23]DSkeleton)\((.*)\)$',l)
        if m: out.append(('cmd',m[1]+' '+m[2]))
        elif re.match(r'(AppendBone|Translate) ',l): out.append(('cmd',l))
        elif l.startswith('s = TREE(r)') and name=='ik.2D.bent': out.append(('tree',''))
    return out
JS="""(steps)=>{objs=[];setSel([]);const trees=[];
 const tree=()=>{const out=[];const walk=o=>{out.push([o.name,...ikRep19(o).g]);objs.filter(q=>q.parent===o.name).forEach(walk)};objs.filter(o=>!o.parent).forEach(walk);return out};
 for(const [k,t] of steps){if(k==='cmd')run(t);else trees.push(tree())}
 trees.push(tree());const st=n=>chainSettings14(n),lc=ikLocal14('bone');
 return {trees,len:[st('bone').length,st('bone1').length],local:lc,set:st('bone'),roles:['root','bone','bone1','eff'].map(n=>st(n).role)}}"""
def parse_tree(s):
    return [(x.split('@')[0],[float(v) for v in x.split('@')[1].strip(',').split(',')]) for x in s.split() if '@' in x]
def cmp_tree(want,got):
    if [w[0] for w in want]!=[g[0] for g in got]: return ['objects: want %s got %s'%([w[0] for w in want],[g[0] for g in got])]
    d=[]
    for (n,w),g in zip(want,got):
        for i,lab in enumerate(['posx','posy','posz','rotx','roty','rotz','sclx','scly','sclz']):
            tol=0.01 if 3<=i<6 else 0.001
            if abs(w[i]-g[1+i])>tol: d.append('%s.%s want %s got %s'%(n,lab,w[i],round(g[1+i],4)))
    return d
def block(r,title,nth=0):
    m=re.findall(r'\{'+re.escape(title)+r': ([^}]*)\}',r); 
    return dict(x.split('=',1) for x in m[nth].split()) if len(m)>nth else None
async def main():
    lines={}
    for f in ('softimage-results.txt','softimage-results2.txt'):
        for l in open(G+f):
            if '\t' in l:
                n,r=l.rstrip('\n').split('\t',1)
                if n.startswith('ik.') and (f.endswith('2.txt') or n=='ik.chain2'): lines[n]=r
    ok=bad=skip=0
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(400); await pg.click('#note')
        for n,r in lines.items():
            if r.startswith('ERROR'): print(f'{n}: SKIP (Softimage refused: {r})'); skip+=1; continue
            steps=commands(n) if n!='ik.chain2' else [('cmd','Create2DSkeleton 0, 0, 0, 4, 0, 0, 0, 0, 1, 4'),('cmd','AppendBone "eff", 8, 0, 0')]
            got=await pg.evaluate(JS,steps); d=[]
            if n=='ik.params':
                for i in (0,1):
                    w=float(block(r,'Chain Bone',i)['length'])
                    if abs(w-got['len'][i])>0.001: d.append('bone%d length want %s got %s'%(i,w,got['len'][i]))
                j=block(r,'Kinematic Joint'); c=block(r,'Kinematic Chain')
                for k in ('prefx','prefy','prefz'):
                    if abs(float(j[k])-got['set'][k])>0.001: d.append('%s want %s got %s'%(k,j[k],got['set'][k]))
                if (c['effori']=='True')!=got['set']['effori']: d.append('effori')
                if got['roles']!=['root','bone','bone','eff'] or not all(block(r,t) for t in ('Chain Root','Chain Bone','Chain End Effector')): d.append('element kinds '+str(got['roles']))
                note=' (compared: the four element kinds, both bone lengths, preferred axis, effori; the other listed settings are display/visibility settings AfterImage does not have)'
            else:
                parts=r.split(' MOVED '); note=''
                for i,part in enumerate(parts):
                    dd=cmp_tree(parse_tree(part.split('{')[0]),got['trees'][i]); d+=[('rest ' if len(parts)>1 and i==0 else 'moved ' if len(parts)>1 else '')+x for x in dd]
                if '{Chain Bone' in r:
                    for i in (0,1):
                        w=float(block(r,'Chain Bone',i)['length'])
                        if abs(w-got['len'][i])>0.001: d.append('bone%d length want %s got %s'%(i,w,got['len'][i]))
                    lt=block(r,'Local Transform'); L=got['local']
                    for k,v,tol in [('posx',L['pos'][0],.001),('posy',L['pos'][1],.001),('posz',L['pos'][2],.001),('rotx',L['rot'][0],.01),('roty',L['rot'][1],.01),('rotz',L['rot'][2],.01),
                                    ('quatw',L['quat'][0],.0002),('quatx',L['quat'][1],.0002),('quaty',L['quat'][2],.0002),('quatz',L['quat'][3],.0002)]:
                        if abs(float(lt[k])-v)>tol: d.append('bone local %s want %s got %s'%(k,lt[k],round(v,4)))
                    note=' (tree of 4 objects, both bone lengths, first bone local pos/rot/quaternion)'
            if not d: print(f'{n}: MATCH{note}'); ok+=1
            else: print(f'{n}: DIFF '+'; '.join(d)); bad+=1
        print('page errors:',errs[:5]); await b.close()
    print(f'TOTAL lines={ok+bad} match={ok} different={bad} skipped(ERROR lines)={skip}')
asyncio.run(main())
