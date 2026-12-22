#!/usr/bin/env python3
"""compare23: Polygon Reduction (engine23) against Softimage.
Cases: reduce.steps.* (softimage-results3.txt, one point more removed each step), topo.PolygonReduction.*.obj and topo.reduce.ratio* (softimage-results.txt),
toposweep.PolygonReduction.* settings that change the result (results3).
MATCH = same counts, every point within 0.001, same polygon loops (point ORDER may differ: printed as MATCH(order) when it differs);
MATCH(set) = polygons equal as point sets.
--r7b: only the red7.* lines of softimage-results7b (STEPS / Ratio loops on one operator are replayed in order on one live operator;
.fresh groups get a new operator per line).
--guided: also runs the Python model in py/guided.py, which follows the MEASURED sequence and reports, step by step, whether the measured edge was
in the cheapest class of the rule (shows the rule is right where the original's choice among equal-cost edges cannot be predicted)."""
import sys,re,asyncio,collections
sys.path.insert(0,'/home/claude/preview-src/cmp16/cmp'); sys.path.insert(0,'/home/claude/preview-src/cmp23/py')
import gold
from common import compare
from playwright.async_api import async_playwright
HTML='file:///home/claude/afterimage.html'
G='/home/claude/preview-src/golden/'
def lines(fn):
    d={}
    for l in open(G+fn,encoding='utf-8',errors='replace'):
        if '\t' in l: k,v=l.rstrip('\n').split('\t',1); d[k]=v
    return d
def conv(v):
    if v in('True','False'): return v=='True'
    try: return int(v)
    except: pass
    try: return float(v)
    except: return v
def pparams(s):
    m=re.search(r'\{[^:]*:(.*?)\}',s or ''); d={}
    if m:
        for k,v in re.findall(r'(\w+)=(\S*)',m.group(1)): d[k]=conv(v)
    return d
N={'Cube':8,'Octahedron':6,'Icosahedron':12,'Sphere':58,'Grid':81,'Torus':64}
JS="""(a)=>{const[base,params,mesh,psets]=a;objs=[];setSel([]);prim(base,'polymsh',1);if(psets)psets.forEach(([k,v])=>primSet17(sel,k,v));if(mesh){sel.v=mesh[0].map(p=>p.slice());sel.f=mesh[1].map(l=>l.slice());if(typeof dirty==='function')dirty(sel)}comp='object';cs.clear();
 let ok;try{ok=topo12('PolygonReduction',params,1)}catch(e){return{err:'exception '+e.message}}return{ok,v:sel.v,f:sel.f}}"""
JSLIVE="""(a)=>{const[base,mesh,sets,seq]=a;objs=[];setSel([]);prim(base,'polymsh',1);if(mesh){sel.v=mesh[0].map(p=>p.slice());sel.f=mesh[1].map(l=>l.slice());if(typeof dirty==='function')dirty(sel)}comp='object';cs.clear();
 const o=sel,out=[];try{topo12('PolygonReduction',{},1);sets.forEach(([k,v])=>setTopo16('PolygonReduction',k,v));seq.forEach(([k,v])=>{setTopo16('PolygonReduction',k,v);out.push({v:o.v.map(p=>p.slice()),f:o.f.map(l=>l.slice())})})}catch(e){return{err:e.message}}return{out}}"""
def order_same(g,r):
    return len(g['P'])==len(r['v']) and all(max(abs(a[k]-b[k]) for k in range(3))<1e-3 for a,b in zip(g['P'],r['v']))
async def main():
    verbose='-v' in sys.argv; R1=lines('softimage-results.txt'); R3=lines('softimage-results3.txt')
    cases=[]
    for n,res in R3.items():
        if not n.startswith('reduce.steps.'): continue
        base=n.split('.')[2]; P0=pparams(res.split('<<')[0])
        for m in re.finditer(r'<<keep(\d+) ratio=([\d.]+)>> (polymsh[^<]*?)(?= <<|$)',res):
            k=int(m.group(1)); cases.append(('reduce.steps.'+base,'keep%d'%k,base,dict(P0,ratio=100*(1-(k-0.5)/N[base])),gold.parse(m.group(3).strip()),None))
    for n,res in R1.items():
        if (n.startswith('topo.PolygonReduction.') and n.endswith('.obj')) or n.startswith('topo.reduce.'):
            base=n.split('.')[2] if n.startswith('topo.PolygonReduction') else 'Sphere'; P0=pparams(res)
            if n.startswith('topo.reduce.'): P0['ratio']=float(n.split('ratio')[-1])
            cases.append((n,'',base,P0,gold.parse(res),None))
    for n,res in R3.items():
        if not (n.startswith('toposweep.PolygonReduction.') and n.endswith('.obj')): continue
        base=n.split('.')[2]; P0=dict(pparams(R1.get('topo.PolygonReduction.%s.obj'%base,'')),ratio=0)
        seen_ct=False
        for m in re.finditer(r'<<(\w+)=([^>]*)>> (polymsh[^<]*?)(?= <<|$)',res):
            if m.group(1)=='cachetype': seen_ct=True
            g=gold.parse(m.group(3).strip())
            if g['pts']==N.get(base,-1): continue   # unchanged by the setting (ratio 0): not a reduction test
            P1=dict(P0,**{m.group(1):conv(m.group(2))})
            if seen_ct: P1['ratio']=100   # Cache Type 2 earlier in the sweep wrote Ratio 100 (engine22)
            cases.append((n,'%s=%s'%(m.group(1),m.group(2)),base,P1,g,None))
    R4=lines('softimage-results4.txt'); T4=open(G+'tests4.txt',encoding='utf-8',errors='replace').read()
    def mdef(name):
        m=re.search(r"'=== "+re.escape(name)+r"\r?\n(.*?)End Function",T4,re.S); m=re.search(r'AddPolygonMesh\(Array\(([^)]*)\), Array\(([^)]*)\)',m.group(1))
        a=[float(x) for x in m.group(1).split(',')]; b=[int(x) for x in m.group(2).split(',')]; P=[a[i:i+3] for i in range(0,len(a),3)]; F=[];i=0
        while i<len(b): n=b[i]; F.append(b[i+1:i+1+n]); i+=n+1
        return [P,F]
    errs4=[]
    for n,res in R4.items():
        if not n.startswith('red23.'): continue
        if res.startswith('ERROR'): errs4.append('%s %s'%(n,res.strip())); continue
        kind=n.split('.')[1]
        if kind=='mesh':
            base=n[len('red23.mesh.'):].replace('.nosym',''); mesh=mdef('red23.mesh.'+base); nn=len(mesh[0])
            P0=dict(pparams(res.split('<<')[0]) or {}); 
            if n.endswith('.nosym'): P0['enforcesymmetry']=False
            for m in re.finditer(r'<<keep(\d+)>> (polymsh[^<]*?)(?= <<|$)',res):
                k=int(m.group(1)); cases.append((n,'keep%d'%k,'Cube',dict(P0,ratio=100*(1-(k-0.5)/nn)),gold.parse(m.group(2).strip()),mesh))
        elif kind=='nosym':
            base=n.split('.')[2]
            for m in re.finditer(r'<<keep(\d+)>> (polymsh[^<]*?)(?= <<|$)',res):
                k=int(m.group(1)); cases.append((n,'keep%d'%k,base,dict(enforcesymmetry=False,ratio=100*(1-(k-0.5)/N[base])),gold.parse(m.group(2).strip()),None))
        elif kind=='set':
            _,_,base,rest=n.split('.',3); P0=pparams(res.split('<<')[0])
            mm=re.match(r'ratiomethod=(\d)\.(\w+)=(\S+)',rest)
            if mm:
                P0.update(ratiomethod=int(mm.group(1)),**{mm.group(2):conv(mm.group(3))}); g=gold.parse(res.split('}',1)[1].strip())
                cases.append((n,'',base,P0,g,None)); continue
            for m in re.finditer(r'<<ratio(\d+)>> (polymsh[^<]*?)(?= <<|$)',res):
                cases.append((n,'ratio'+m.group(1),base,dict(P0,ratio=float(m.group(1))),gold.parse(m.group(2).strip()),None))
    R6=lines('softimage-results6.txt'); T6=open(G+'tests6.txt',encoding='utf-8',errors='replace').read()
    import glob as _g,os as _o
    RT=[(R6,T6,'red5.')]
    for f in sorted(_g.glob(G+'softimage-results*.txt')):
        num=re.findall(r'results(\d+)\.txt',f)
        if not num or int(num[0])<7 or not _o.path.exists(G+'tests%s.txt'%num[0]): continue
        RT.append((lines(_o.path.basename(f)),open(G+'tests%s.txt'%num[0],encoding='utf-8',errors='replace').read(),'red7.'))
    R7B='--r7b' in sys.argv
    if R7B:
        cases.clear(); psets23_skip=True
        RT=[(lines('softimage-results7b.txt'),open(G+'tests7b.txt',encoding='utf-8',errors='replace').read(),'red7.')]
    for R6x,T6x,pre in RT:
     for n,res in R6x.items():
        T6=T6x
        if not n.startswith(pre): continue
        if res.startswith('ERROR'): errs4.append('%s %s'%(n,res.strip())); continue
        m=re.search(r"'=== "+re.escape(n)+r"\r?\n(.*?)End Function",T6,re.S); body=m.group(1)
        mm=re.search(r'AddPolygonMesh\(Array\(([^)]*)\), Array\(([^)]*)\)',body); mesh=None
        if mm:
            a=[float(x) for x in mm.group(1).split(',')]; b=[int(x) for x in mm.group(2).split(',')]; P=[a[i:i+3] for i in range(0,len(a),3)]; Fp=[];i=0
            while i<len(b): k=b[i]; Fp.append(b[i+1:i+1+k]); i+=k+1
            mesh=[P,Fp]; base='Cube'; nn=len(P)
        else:
            base=re.search(r'CreatePrim\("(\w+)"',body).group(1); nn=N.get(base) or {'Torus':64}[base]
        P0={}
        for k,v in re.findall(r'Parameters\("(\w+)"\)\.Value = ([^\s]+)',body):
            if v in ('k','r') or k=='ratio': continue
            P0[k]=conv(v)
        for m2 in re.finditer(r'<<(keep|ratio|nbpts)([\d.]+)>> (polymsh[^<]*?)(?= <<|$)',res):
            kind,val=m2.group(1),float(m2.group(2)); P1=dict(P0)
            if kind=='keep': P1['ratio']=100*(1-(val-0.5)/nn)
            elif kind=='ratio': P1['ratio']=val
            else: P1['nbpts']=int(val)
            g=gold.parse(re.sub(r' EDGES=\S*','',m2.group(3)).strip())
            cases.append((n,kind+m2.group(2),base,P1,g,mesh))
    T6=open(G+'tests6.txt',encoding='utf-8',errors='replace').read()
    psets23={}
    for n,res in ({} if R7B else R6).items():
        if not n.startswith('reduce23.') or res.startswith('ERROR'): continue
        m=re.search(r"'=== "+re.escape(n)+r"\r?\n(.*?)End Function",T6,re.S); body=m.group(1)
        base=re.search(r'CreatePrim\("(\w+)"',body).group(1); P0={}
        for k,v in re.findall(r'OPSET\(ops\(0\), "(\w+)", ([^)]+)\)',body): P0[k]=conv(v.strip())
        ps=[[k,conv(v)] for k,v in re.findall(r'PSET o, "(\w+)", (\S+)',body)]
        if ps: psets23[n]=ps
        g=gold.parse(res.split('{')[0].strip()); cases.append((n,'',base,P0,g,None))
    tot=collections.OrderedDict()
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(400); await pg.click('#note')
        pat=[a for a in sys.argv[1:] if not a.startswith('-')]
        live={}
        # operators changed in turn (one operator, Ratio changed again and again): with Preserve Volume the original re-runs from its cache, so these
        # are replayed through the live operator page (setTopo16) in the measured order
        for grp in sorted(set(c[0] for c in cases)):
            cs_=[c for c in cases if c[0]==grp]
            r7live=R7B and grp.startswith('red7.') and '.fresh' not in grp
            if not cs_ or (not r7live and (not cs_[0][3].get('preservevolumeamount') or grp.endswith('.fresh') or not (grp.startswith('red5.') or grp.startswith('red23.set')))): continue
            if pat and not re.search(pat[0],grp): continue
            P0=dict(cs_[0][3]); sets=[[k,v] for k,v in P0.items() if k not in ('ratio',) and k in ('preservevolumeamount','sharpnessratio','metric','quadlineweight','geomorph','fullquadloopcollapse')] if not r7live else [[k,v] for k,v in P0.items() if k not in ('ratio','nbpts')]
            r=await pg.evaluate(JSLIVE,[cs_[0][2],cs_[0][5],sets,[['ratio',c[3]['ratio']] for c in cs_]])
            if r.get('out'):
                for c,o in zip(cs_,r['out']): live[(grp,c[1])]=o
        for grp,label,base,params,g,mesh in cases:
            if pat and not re.search(pat[0],grp): continue
            t=tot.setdefault(grp,[0,0,[]])
            if g['pts']==0 and R7B:
                # results7b: an empty mesh here is a real result (Geomorph's last step complete), not the broken Cache Type 2 sweep: counted
                t[1]+=1; r=live.get((grp,label)) or await pg.evaluate(JS,[base,params,mesh,psets23.get(grp)]); ok=not r.get('err') and len(r['v'])==0
                if ok: t[0]+=1
                else: t[2].append(label)
                print('%-12s %s %s (measured empty)%s'%('MATCH' if ok else 'DIFF',grp,label,'' if ok else ' ours %d points'%len(r.get('v') or []))); continue
            if g['pts']==0:
                print('SKIP         %s %s: measured an empty mesh (0 points): the sweep is broken from Cache Type 2 on, not counted'%(grp,label)); continue
            t[1]+=1
            r=live.get((grp,label)) or await pg.evaluate(JS,[base,params,mesh,psets23.get(grp)])
            if r.get('err'): st,why='DIFF',[r['err']]
            else:
                st,why=compare(g,r)
                if st=='MATCH' and not order_same(g,r): st='MATCH(order)'
            if st.startswith('MATCH'): t[0]+=1
            else: t[2].append(label or 'obj')
            print('%-12s %s %s'%(st,grp,label))
            if not st.startswith('MATCH'):
                for w in why: print('            ',w[:300] if not verbose else w)
        await b.close()
    print('\n== summary ==')
    a=c=0
    for k,(m,n,bad) in tot.items(): print('%-45s %d/%d  still different: %s'%(k,m,n,' '.join(bad))); a+=m; c+=n
    print('TOTAL %d/%d   page errors: %s'%(a,c,errs[:3]))
    print('red23 lines refused by Softimage (not counted):',errs4)
    grp=collections.OrderedDict()
    for k,(m,n,bad) in tot.items():
        g='.'.join(k.split('.')[:3]) if k.startswith('reduce23') else '.'.join(k.split('.')[:2]) if k.startswith('red') else k.split('.')[0]+'.'+k.split('.')[1]
        x=grp.setdefault(g,[0,0]); x[0]+=m; x[1]+=n
    print('by group:',' | '.join('%s %d/%d'%(g,m,n) for g,(m,n) in grp.items()))
    if '--guided' in sys.argv:
        import guided, gen
        print('\n== guided (measured sequence followed; measured edge in the cheapest class of the rule?) ==')
        for nm,P in [('Cube',None),('Octahedron',None),('Grid',None),('Icosahedron',gen.icosa()),('Torus',gen.torus()),('Sphere',gen.sphere('d'))]:
            print(nm,'%d of %d collapses in the cheapest class'%guided.guided(nm,P,verbose=verbose))
asyncio.run(main())
