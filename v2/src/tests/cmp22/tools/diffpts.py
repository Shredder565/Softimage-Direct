import sys,asyncio,json,re,numpy as np
sys.path.insert(0,'/home/claude/work/a22'); sys.path.insert(0,'/home/claude/preview-src/cmp16/cmp')
import importlib.util
spec=importlib.util.spec_from_file_location('cmpmod','/home/claude/work/a22/compare.py')
src=open('/home/claude/work/a22/compare.py').read().replace('\nmain()','\n')
import os
if os.environ.get('R6'): src=src.replace("if '--r6' in _s.argv:","if True:")
ns={}; exec(compile(src,'cmp','exec'),ns)
from playwright.async_api import async_playwright
async def run(n):
    R,B=ns['parse4'](); g1=ns['gold'].load(); sp=ns['spec4'](B[n]); from common import edges2; E=edges2(); E['Octahedron']=[ns['OCTA_EDGES'].get(i,(0,0)) for i in range(12)]
    pr=ns['gold'].parse(g1['prim.MeshSurface.'+sp['base']]); P0=[list(q) for q in pr['P']]
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(); await pg.goto(ns['HTML']); await pg.wait_for_timeout(300); await pg.click('#note')
        r=await pg.evaluate(ns['JS4'],[sp['base'],sp['size'],sp['tt'],sp['ids'],sp['seq'],P0,pr['F'],E.get(sp['base'],[]),sp['op']]); await b.close()
    g=ns['gold'].parse(ns['split4'](R[n],sp['marks'])[-1]); M=np.array(g['P']); O=np.array(r['snaps'][-1]['v'])
    for i,p in enumerate(M):
        d=np.abs(O-p).max(1); j=int(d.argmin())
        if d[j]>1e-3: print(i,p.round(4),'ours nearest',O[j].round(4),'d',round(float(d[j]),4))
asyncio.run(run(sys.argv[1]))
