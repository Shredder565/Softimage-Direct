#!/usr/bin/env python3
"""fillet68.py: Fillet Intersection at the three measured radii (E68.fillet; the menu entry uses Softimage's starting radius 0.1), rows and max
control-point difference when the counts agree, plus how far the measured control points lie from our section (the shape, whatever the rows)."""
import asyncio, os
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE); HTML='file://'+os.environ.get('AI_OUT','/home/claude/afterimage.html')
L={l.split('\t')[0]:l for l in open(ROOT+'/golden/softimage-results25.txt') if '\t' in l}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(); e=[]; pg.on('pageerror',lambda x:e.append(str(x))); await pg.goto(HTML); await pg.wait_for_timeout(400); await pg.click('#note'); await pg.evaluate(open(ROOT+'/cmp27/h27.js').read())
        for t,r in (('rad0p1',.1),('rad0p5',.5),('rad1',1)):
            P=[[float(a) for a in q.split(',')] for q in L['m62.srffillet.grids.'+t].split(' P=')[1].split(';') if q.count(',')==2]
            o=await pg.evaluate("r=>{objs=[];H27.P('Grid','surfmsh');H27.P('Grid','surfmsh');H27.ro('grid1',90,0,0);const S=E68.fillet(objs[0],objs[1],r);return S&&{p:S[0].R.flat(),w:S[0].w[3],k:S[0].K}}",r)
            q=o['p']; mx=max(max(abs(x-y) for x,y in zip(a,c)) for a,c in zip(P,q)) if len(P)==len(q) else None
            sec=max(max(abs(P[i][k]-q[i%3][k]) for k in (1,2)) for i in range(len(P)))
            print('%-8s measured %d x 3 rows, ours %d x 3; section difference %.5f; max control point difference %s; corner weight %.4f'%(t,len(P)//3,len(q)//3,sec,'%.4f'%mx if mx is not None else '- (row counts differ)',o['w']))
        # curved surfaces: every point of the drawn fillet at radius r from the ball's centre line is not measured; only that it is made
        print(await pg.evaluate("()=>{objs=[];H27.P('Cylinder','surfmsh');H27.P('Grid','surfmsh');H27.pick('cylinder','grid');const n=objs.length;H27.menu('Create > Surf. Mesh','Fillet Intersection');return objs.slice(n).map(o=>[o.name,o.cp.nu,o.cp.nv,Math.max(...o.v.map(p=>Math.hypot(p[0],p[2]))),Math.max(...o.v.map(p=>p[1]))])}"),e[:2]); await b.close()
asyncio.run(main())
