#!/usr/bin/env python3
"""compare.py (workspace a22): the polygon-tool settings round 16 left different.
Part 1: BevelComponent and DicePolygons toposweep lines, each run as one setting changed from the starting settings (runs cmp/compare16.py,
        which is src/cmp16/compare16.py pointed at this build).
Part 2: PolygonReduction toposweep lines (cube and grid, whole object), REPLAYED IN ORDER on one live operator, as the Softimage sweep did:
        apply the tool, then for each setting: SetValue to the new value, read the mesh, SetValue back. Empty measured meshes are compared too.
MATCH = same counts, every point within 0.001 (point order free), same polygons (MATCH(set): same polygons as point sets).
Usage: compare.py [-v] [--part 1|2]"""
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
def main():
    verbose='-v' in sys.argv; part=sys.argv[sys.argv.index('--part')+1] if '--part' in sys.argv else 'all'
    if part in('all','1'):
        out=subprocess.run([sys.executable,'/home/claude/preview-src/cmp22/cmp/compare16.py','toposweep\\.(BevelComponent|DicePolygons)']+(['-v'] if verbose else []),capture_output=True,text=True).stdout
        print(out.split('\n== summary ==')[0]); m=re.search(r'TOTAL (\d+)/(\d+)',out); print('part 1 (Bevel, Dice, one setting at a time): %s/%s'%m.groups())
    if part in('all','2'): asyncio.run(part2(verbose))
main()
