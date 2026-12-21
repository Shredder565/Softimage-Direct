#!/usr/bin/env python3
"""compare.py (workspace a22): the polygon-tool settings round 16 left different.
Part 1: BevelComponent and DicePolygons toposweep lines, each run as one setting changed from the starting settings (runs cmp/compare16.py,
        which is src/cmp16/compare16.py pointed at this build).
Part 2: PolygonReduction toposweep lines (cube and grid, whole object), REPLAYED IN ORDER on one live operator, as the Softimage sweep did:
        apply the tool, then for each setting: SetValue to the new value, read the mesh, SetValue back. Empty measured meshes are compared too.
MATCH = same counts, every point within 0.001 (point order free), same polygons (MATCH(set): same polygons as point sets).
Part 3: softimage-results4 bevel22.*, dice22.*, reduce22.* (tests from next_tests.py), fresh operator per test.
Part r7b (--r7b): softimage-results7b bev7b.* (one edge of a measured base mesh, default bevel).
Usage: compare.py [-v] [--part 1|2|3] [--pat regex] | compare.py --r7b [--pat regex] [-v]"""
import sys,re,asyncio,subprocess
sys.path.insert(0,'/home/claude/preview-src/cmp16/cmp'); sys.path.insert(0,'/home/claude/preview-src/cmp16/tools')
import gold
from common import compare
from sweep import load3,split_sweep,start_of
from playwright.async_api import async_playwright
HTML='file:///home/claude/afterimage.html'
def conv(v):
    if v in('True','False'): return v=='True'
    try: return int(v)
    except: pass
    try: return float(v)
    except: return v
def pparams(s):
    m=re.search(r'\{[^:]*:(.*)\}',s or ''); d={}
    if m:
        for k,v in re.findall(r'(\w+)=(\S*)',m.group(1)): d[k]=conv(v)
    return d
# nbpts / nbtris are not forced at the start: in Softimage they follow the result while Ratio Method is 0 (the start line at Ratio 50 shows 4 = half the cube), so they are outputs of that run, not settings the sweep made.
JS_START="""(a)=>{const[base,P0]=a;objs=[];setSel([]);prim(base,'polymsh',1);comp='object';cs.clear();const ok=run('ApplyTopoOp "PolygonReduction"');
 for(const k in P0){const L=TOPO16.live;if(k==='nbpts'||k==='nbtris')continue;if(k in TOPO16.DEFS.PolygonReduction.start&&L.P[k]!==P0[k])setTopo16('PolygonReduction',k,P0[k])}return{ok:!!ok,n:sel.v.length}}"""
JS_STEP="""(a)=>{const[k,nv,old]=a;const L=TOPO16.live,has=k in TOPO16.DEFS.PolygonReduction.start;if(has)setTopo16('PolygonReduction',k,nv);const o=L.o,r={v:o.v.map(p=>p.slice()),f:o.f.map(l=>l.slice()),skipped:!has};
 if(has)setTopo16('PolygonReduction',k,old);return r}"""
async def part2(verbose):
    d3=load3(); g1=gold.load(); tot=[0,0]
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(400); await pg.click('#note')
        for base in ['Cube','Grid']:
            n='toposweep.PolygonReduction.%s.obj'%base; sw=split_sweep(d3[n]); P0=pparams(g1['topo.PolygonReduction.%s.obj'%base])
            starts={}
            for s_,v_,g_ in sw:
                x=P0.get(s_); nv=conv(v_)
                fits=x is not None and ((isinstance(x,bool) and nv==(not x)) or (not isinstance(x,bool) and (abs(x*1.5-nv)<1e-6 or abs(x+1-nv)<1e-6 or (x==0 and nv==0.5))))
                starts[s_]=x if fits else start_of(v_)
            # the sweep ran from Ratio 0 (its own printed value): start the operator there
            P0['ratio']=starts['ratio']
            r=await pg.evaluate(JS_START,[base,{k:v for k,v in P0.items() if isinstance(v,(int,float,bool))}])
            for s,v,g in sw:
                r=await pg.evaluate(JS_STEP,[s,conv(v),starts[s]])
                tot[1]+=1
                if g['pts']==0:
                    ok=len(r['v'])==0 and len(r['f'])==0; st='MATCH' if ok else 'DIFF'; why=[] if ok else ['measured an empty mesh, ours %d points %d polygons'%(len(r['v']),len(r['f']))]
                else: st,why=compare(g,r)
                tot[0]+=st.startswith('MATCH')
                print('%-10s %s <<%s=%s>>%s'%(st,n,s,v,' (not a setting of the page: read without change)' if r['skipped'] else ''))
                for w in why: print('           ',w if verbose else w[:400])
        await b.close()
    print('part 2 (Polygon Reduction, replayed in order): %d/%d   page errors: %s'%(tot[0],tot[1],errs[:3]))

# ---------------------------------------------------------------- part 3: softimage-results4 (bevel22.*, dice22.*, reduce22.* from next_tests.py)
# Each test is a fresh scene and a fresh operator. Resized primitives are made by scaling the standard one (exact for the cube and grid).
# Sequence tests (dice22.*.sweepreplay, reduce22.*.cache.history) are replayed with SetValue on the live operator, step by step.
R4='/home/claude/preview-src/golden/softimage-results4.txt'; T4='/home/claude/preview-src/golden/tests4.txt'
import sys as _s
if '--r6' in _s.argv: R4='/home/claude/preview-src/golden/softimage-results6.txt'; T4='/home/claude/preview-src/golden/tests6.txt'
if '--r7' in _s.argv: R4='/home/claude/preview-src/golden/softimage-results7a.txt'; T4='/home/claude/preview-src/golden/tests7a.txt'
OCTA_EDGES={0:(0,2)}   # the octahedron's edge 0 (between (4,0,0) and (0,4,0)): read off the measured results, edges.* has no octahedron list
JS4="""(a)=>{const[base,size,ttype,tids,seq,gP,gF,gE,op]=a;objs=[];setSel([]);prim(base,'polymsh',1);const o=sel;
 for(const[k,v]of size){if(k==='length')o.v=o.v.map(p=>p.map(x=>x*v/8));if(k==='ulength')o.v=o.v.map(p=>[p[0]*v/8,p[1],p[2]]);if(k==='vlength')o.v=o.v.map(p=>[p[0],p[1],p[2]*v/8])}
 const sub17=size.filter(([k])=>!['length','ulength','vlength'].includes(k));let direct=false;
 if(sub17.length){if(!o.gen17)return{err:'no primitive settings'};sub17.forEach(([k,v])=>{o.gen17.p[k]=v});PRIM17.build(o);direct=true}
 const near=(p,q)=>Math.abs(p[0]-q[0])<2e-3&&Math.abs(p[1]-q[1])<2e-3&&Math.abs(p[2]-q[2])<2e-3;
 // a primitive with other subdivisions than the measured standard one: its own numbering is used (engine17 numbers points, polygons and edges as Softimage)
 const pm=direct?o.v.map((_,i)=>i):gP.map(p=>o.v.findIndex(q=>near(p,q)));if(!direct&&(pm.some(i=>i<0)||o.v.length!==gP.length))return{err:'primitive differs'};
 let ids=[];if(direct)ids=tids.slice();else if(ttype==='pnt')ids=tids.map(i=>pm[i]);else if(ttype==='poly')ids=tids.map(i=>{const s=gF[i].map(j=>pm[j]).sort().join();return o.f.findIndex(l=>l.slice().sort().join()===s)});
 else if(ttype==='edge'){const E=edges(o);ids=tids.map(i=>{const a=pm[gE[i][0]],b=pm[gE[i][1]];return E.findIndex(e=>(e[0]===a&&e[1]===b)||(e[0]===b&&e[1]===a))})}
 if(ids.some(i=>i<0))return{err:'target not found'};comp={obj:'object',pnt:'point',edge:'edge',poly:'polygon'}[ttype];cs.clear();ids.forEach(i=>cs.add(i));
 const ok=topo12(op,{},1);if(!ok)return{err:'tool refused'};const L=TOPO16.live,snaps=[];
 for(const st of seq){if(st[0]==='set'){if(!setTopo16(op,st[1],st[2]))snaps.push({err:'set '+st[1]+' failed'})}else snaps.push({v:L.o.v.map(p=>p.slice()),f:L.o.f.map(l=>l.slice()),P:Object.assign({},L.P)})}
 return{snaps}}"""
def conv4(v):
    v=v.strip()
    if v in('True','False'): return v=='True'
    return float(v) if '.' in v else int(v)
def parse4():
    R={};B={};cur=None
    for l in open(R4):
        if '\t' in l: n,r=l.rstrip('\n').split('\t',1); R[n]=r.strip()
    for l in open(T4):
        l=l.rstrip('\r\n')
        if l.startswith("'=== "): cur=l[5:]; B[cur]=[]
        elif cur: B[cur].append(l)
    return R,B
def spec4(body):
    b='\n'.join(body); base=re.search(r'CreatePrim\("(\w+)"',b).group(1); size=[(k,float(v)) for k,v in re.findall(r'PSET7? o, "(\w+)", ([-\d.]+)',b)]
    op,tgt=re.search(r'ApplyTopoOp\("(\w+)", "([^"]*)"\)',b).groups(); seq=[];marks=[]
    if 'OPSET' in b or 'result:' in b:
        for k,v in re.findall(r'OPSET7?\(ops\(0\), "(\w+)", ([^)]+)\)',b): seq.append(('set',k,conv4(v)))
        seq.append(('read',)); marks=['end']
    else:
        for l in body:
            m=re.match(r'\s*x\.Parameters\("(\w+)"\)\.Value = (\S+)',l)
            if m: seq.append(('set',m.group(1),conv4(m.group(2))))
            m=re.search(r'<<([^>]*)>>',l)
            if m: seq.append(('read',)); marks.append(m.group(1))
            elif re.search(r'^\s*s = GEO\(o\)',l): seq.insert(0,('read',)); marks.insert(0,'start')
    m=re.match(r'\w+(?:\.(pnt|edge|poly)\[([\d,]+)\])?$',tgt); tt={'pnt':'pnt','edge':'edge','poly':'poly',None:'obj'}[m.group(1)]; ids=[int(x) for x in m.group(2).split(',')] if m.group(2) else []
    return dict(base=base,size=size,op=op,tt=tt,ids=ids,seq=seq,marks=marks)
def split4(res,marks):
    if 'result:' in res: res=res.split('result:',1)[1]
    if marks==['end']: return [res[res.index('polymsh'):] if 'polymsh' in res else res]
    parts=re.split(r' <<[^>]*>> ',' '+res if not res.startswith('polymsh') else res)
    parts=[p.strip() for p in parts if p.strip()]
    return [p for p in parts if 'polymsh' in p] if len(parts)>len(marks) else parts
async def part3(verbose,pat):
    R,B=parse4(); g1=gold.load(); from common import edges2; E=edges2(); E['Octahedron']=[OCTA_EDGES.get(i,(0,0)) for i in range(12)]; tot={}
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(400); await pg.click('#note')
        for n in sorted(R):
            if not re.match(r'(bevel22|dice22|reduce22|bevel23|reduce23|bevel7)\.',n) or not re.search(pat,n): continue
            sp=spec4(B[n]); pr=gold.parse(g1['prim.MeshSurface.'+sp['base']]); P0=[list(q) for q in pr['P']]
            for k,v in sp['size']:
                if k not in ('length','ulength','vlength'): continue
                if k=='length': P0=[[x*v/8 for x in q] for q in P0]
                if k=='ulength': P0=[[q[0]*v/8,q[1],q[2]] for q in P0]
                if k=='vlength': P0=[[q[0],q[1],q[2]*v/8] for q in P0]
            parts=split4(R[n],sp['marks'])
            try: r=await pg.evaluate(JS4,[sp['base'],sp['size'],sp['tt'],sp['ids'],sp['seq'],P0,pr['F'],E.get(sp['base'],[]),sp['op']])
            except Exception as e: r={'err':'exception '+str(e).split(chr(10))[0][:200]}
            grp='.'.join(n.split('.')[:2]); tot.setdefault(grp,[0,0,[]])
            if r.get('err'): snaps=[{'err':r['err']}]*len(parts)
            else: snaps=r['snaps']
            for i,(txt,sn) in enumerate(zip(parts,snaps)):
                g=gold.parse(txt[txt.index('polymsh'):] if 'polymsh' in txt else txt); label=n+('' if len(parts)==1 else ' #%d %s'%(i,sp['marks'][i]))
                if g is None: continue
                if sn.get('err'): st,why='DIFF',[sn['err']]
                elif g['pts']==0: ok=len(sn['v'])==0; st,why=('MATCH',[]) if ok else ('DIFF',['measured empty, ours %d points'%len(sn['v'])])
                else: st,why=compare(g,sn)
                tot[grp][1]+=1
                if st.startswith('MATCH'): tot[grp][0]+=1
                else: tot[grp][2].append(n.split('.',2)[2]+('' if len(parts)==1 else '#%d'%i))
                print('%-10s %s'%(st,label))
                for w in why: print('           ',w if verbose else w[:300])
        await b.close()
    a=c=0
    for k,(m,t,bad) in sorted(tot.items()): print('%-28s %d/%d %s'%(k,m,t,' '.join(bad) if verbose else ' '.join(bad)[:400])); a+=m; c+=t
    print('part 3 (results4: fresh operators): %d/%d   page errors: %s'%(a,c,errs[:3]))
# ---------------------------------------------------------------- part r7b: softimage-results7b bev7b.* (one edge of a primitive, default bevel)
# The object is built from the MEASURED base mesh (base: in each line) so the test is the bevel alone; Softimage numbers edges in order of
# first appearance walking the polygons (checked on all 7 primitives' measured edge lists), which is also AfterImage's edges(o) order.
# A second check (prim) reports whether AfterImage's own primitive equals the measured base.
R7B='/home/claude/preview-src/golden/softimage-results7b.txt'; T7B='/home/claude/preview-src/golden/tests7b.txt'
JS7B="""(a)=>{const[P,F,eid,base,sub,mv]=a;objs=[];setSel([]);prim(base,'polymsh',1);const o=sel;
 if(sub.length){sub.forEach(([k,v])=>{o.gen17.p[k]=v});PRIM17.build(o)}mv.forEach(([i,d])=>{o.v[i]=o.v[i].map((x,k)=>x+d[k])});
 const same=o.v.length===P.length&&o.f.length===F.length&&o.v.every((p,i)=>p.every((x,k)=>Math.abs(x-P[i][k])<2e-3))&&o.f.every((l,i)=>l.join()===F[i].join());
 o.v=P.map(p=>p.slice());o.f=F.map(l=>l.slice());if(typeof dirty==='function')dirty(o);comp='edge';cs.clear();cs.add(eid);
 let ok;try{ok=topo12('BevelComponent',{},1)}catch(e){return{err:'exception '+e.message}}if(!ok)return{err:'tool refused'};return{v:sel.v.map(p=>p.slice()),f:sel.f.map(l=>l.slice()),same}}"""
async def part_r7b(verbose,pat):
    R={};B={};cur=None
    for l in open(R7B):
        if '\t' in l: n,r=l.rstrip('\n').split('\t',1); R[n]=r.strip()
    for l in open(T7B):
        l=l.rstrip('\r\n')
        if l.startswith("'=== "): cur=l[5:]; B[cur]=[]
        elif cur: B[cur].append(l)
    tot={}; primbad=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(400); await pg.click('#note')
        for n in R:
            if not n.startswith('bev7b.') or not re.search(pat,n): continue
            res=R[n]; body='\n'.join(B[n]); gb=gold.parse(res.split('base:',1)[1].split(' result:')[0].strip()); gr=gold.parse(res.split('result:',1)[1].strip())
            base=re.search(r'CreatePrim\("(\w+)"',body).group(1); eid=int(re.search(r'\.edge\[(\d+)\]',body).group(1))
            sub=[[k,int(v)] for k,v in re.findall(r'SetValue "\w+\.polymsh\.geom\.(\w+)", (\d+)',body)]
            mv=[[int(i),[float(x),float(y),float(z)]] for i,x,y,z in re.findall(r'Translate "\w+\.pnt\[(\d+)\]", ([-\d.]+), ([-\d.]+), ([-\d.]+)',body)]
            r=await pg.evaluate(JS7B,[gb['P'],gb['F'],eid,base,sub,mv]); grp='.'.join(n.split('.')[:2]); t=tot.setdefault(grp,[0,0,[]]); t[1]+=1
            if r.get('err'): st,why='DIFF',[r['err']]
            else:
                st,why=compare(gr,r)
                if not r['same']: primbad.append(n)
            if st.startswith('MATCH'): t[0]+=1
            else: t[2].append(n.split('.',2)[2])
            print('%-10s %s'%(st,n))
            for w in why: print('           ',w if verbose else w[:300])
        await b.close()
    a=c=0
    for k,(m,t_,bad) in sorted(tot.items()): print('%-28s %d/%d %s'%(k,m,t_,' '.join(bad))); a+=m; c+=t_
    print('our primitive differs from the measured base in:',sorted(set('.'.join(x.split('.')[:2]) for x in primbad)) or 'none')
    print('part r7b (results7b bev7b, fresh operators): %d/%d   page errors: %s'%(a,c,errs[:3]))
def main():
    verbose='-v' in sys.argv; part=sys.argv[sys.argv.index('--part')+1] if '--part' in sys.argv else 'all'
    if '--r7b' in sys.argv: asyncio.run(part_r7b(verbose,sys.argv[sys.argv.index('--pat')+1] if '--pat' in sys.argv else '.')); return
    if part in('all','1'):
        out=subprocess.run([sys.executable,'/home/claude/preview-src/cmp22/cmp/compare16.py','toposweep\\.(BevelComponent|DicePolygons)']+(['-v'] if verbose else []),capture_output=True,text=True).stdout
        print(out.split('\n== summary ==')[0]); m=re.search(r'TOTAL (\d+)/(\d+)',out); print('part 1 (Bevel, Dice, one setting at a time): %s/%s'%m.groups())
    if part in('all','2'): asyncio.run(part2(verbose))
    if part in('all','3'): asyncio.run(part3(verbose,sys.argv[sys.argv.index('--pat')+1] if '--pat' in sys.argv else '.'))
main()
