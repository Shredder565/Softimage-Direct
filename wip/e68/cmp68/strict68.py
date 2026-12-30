#!/usr/bin/env python3
"""strict68.py: by-number checks (every listed point at its number, every polygon with the same corners in the same order, point / polygon counts) of
whole-object cases whose measurement lists only the first 100 points: compare12 matches polygons by position and so cannot find polygons that use
unlisted points. A polygon's corner numbers ARE listed, so equal numbering proves them (the unlisted points' positions stay unproved)."""
import asyncio, json, os
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE); HTML='file://'+os.environ.get('AI_OUT','/home/claude/afterimage.html')
L={}
for l in open(ROOT+'/golden/softimage-results.txt'):
    if '\t' in l: n,r=l.rstrip('\n').split('\t',1); L[n]=r
CASES=[('topo.SymmetrizePolygon.Sphere.obj','Sphere','SymmetrizePolygon'),('topo.SymmetrizePolygon.Cube.obj','Cube','SymmetrizePolygon'),('topo.SymmetrizePolygon.Grid.obj','Grid','SymmetrizePolygon')]
async def main():
    ok=0; res={}
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(); await pg.goto(HTML); await pg.wait_for_timeout(400); await pg.click('#note')
        for n,prim,op in CASES:
            r=L[n]; P=[[float(a) for a in q.split(',')] for q in r.split('P=')[1].split(' ')[0].split(';') if q]; s=[int(x) for x in r.split('F=')[1].split(' ')[0].split(',') if x.strip()]; F=[]; i=0
            while i<len(s): F.append(s[i+1:i+1+s[i]]); i+=s[i]+1
            np_,nf=int(r.split('pts=')[1].split(' ')[0]),int(r.split('polys=')[1].split(' ')[0])
            o=await pg.evaluate("([p,op])=>{objs=[];setSel([]);prim(p,'polymsh',1);comp='object';cs=new Set();topo12(op,{},1);return {v:ev(sel),f:sel.f}}",[prim,op])
            bad=[]
            if (len(o['v']),len(o['f']))!=(np_,nf): bad.append('counts %d/%d measured %d/%d'%(len(o['v']),len(o['f']),np_,nf))
            k=next((i for i,(a,c) in enumerate(zip(P,o['v'])) if max(abs(x-y) for x,y in zip(a,c))>1e-3),None)
            if k is not None: bad.append('point %d measured %s ours %s'%(k,P[k],o['v'][k]))
            k=next((i for i,(a,c) in enumerate(zip(F,o['f'])) if a!=c),None)
            if k is not None: bad.append('polygon %d measured %s ours %s'%(k,F[k],o['f'][k]))
            res[n]='DIFF' if bad else 'MATCH'; ok+=not bad; print('%-6s %s  %s'%(res[n],n,'; '.join(bad) or 'all %d listed points and all %d polygons by number'%(len(P),len(F))))
        await b.close()
    print('TOTAL %d/%d'%(ok,len(CASES))); json.dump(res,open(HERE+'/strict68_last.json','w'))
asyncio.run(main())
