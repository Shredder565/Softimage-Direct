#!/usr/bin/env python3
"""ball68.py: the Soccer Ball primitive against its 100 listed points: counts, distance of each listed point to our nearest point (order not compared), closed mesh."""
import asyncio, os, math
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE); HTML='file://'+os.environ.get('AI_OUT','/home/claude/afterimage.html')
r=[l for l in open(ROOT+'/golden/softimage-results7b.txt') if l.startswith('m27.prim.Mesh.SoccerBall')][0]; P=[[float(a) for a in q.split(',')] for q in r.split('P=')[1].split(' ')[0].split(';') if q]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(); await pg.goto(HTML); await pg.wait_for_timeout(400); await pg.click('#note'); await pg.evaluate(open(ROOT+'/cmp27/h27.js').read())
        o=await pg.evaluate("()=>{objs=[];const f=cmd('Get > Primitive > Polygon Mesh','Soccer Ball');f();return {v:sel.v,f:sel.f,n:sel.name}}"); await b.close()
    d=[min(math.dist(a,c) for c in o['v']) for a in P]; e={}
    for l in o['f']:
        for a,c in zip(l,l[1:]+l[:1]): e[(a,c)]=e.get((a,c),0)+1
    closed=all(v==1 and e.get((c,a))==1 for (a,c),v in e.items())
    print('%s: %d points %d polygons (measured 542 / 540), closed and evenly turned: %s; listed points: mean distance %.4f, max %.4f'%(o['n'],len(o['v']),len(o['f']),closed,sum(d)/len(d),max(d)))
asyncio.run(main())
