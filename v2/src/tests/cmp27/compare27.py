#!/usr/bin/env python3
"""compare27.py: what workspace a27 claims, against the measurements.
 - Create > Poly. Mesh > Curves To Mesh, run through the menu (act) on circle + arc selected, against softimage-results4 opall.ApplyGenOp.CurveListToMesh.
MATCH = same point count, polygon count, every point within 0.001 in the same order; polygons reported as F=same / F=same-set (rotated start)."""
import re, asyncio
from playwright.async_api import async_playwright
HTML = 'file:///home/claude/afterimage.html'; G = '/home/claude/preview-src/golden/'
def meas(file, name):
    for l in open(G + file):
        if l.startswith(name + '\t'): return l.rstrip('\n').split('\t', 1)[1]
def parse(r):
    m = re.search(r'(polymsh|crvlist|surfmsh) pts=(\d+)(?: polys=(\d+))?', r)
    P = [[float(x) for x in p.split(',')] for p in re.search(r' P=([^ ]*)', r).group(1).split(';') if p]
    F = None; mf = re.search(r' F=([\d,]*)', r)
    if mf:
        a = [int(x) for x in mf.group(1).split(',') if x]; F = []; i = 0
        while i < len(a): F.append(a[i + 1:i + 1 + a[i]]); i += a[i] + 1
    return dict(pts=int(m.group(2)), polys=int(m.group(3)) if m.group(3) else None, P=P, F=F)
CASES = [('results4 opall.ApplyGenOp.CurveListToMesh', 'softimage-results4.txt', 'opall.ApplyGenOp.CurveListToMesh',
          "()=>{objs=[];setSel([]);prim('Circle','crvlist',1);const c=sel;prim('Arc','crvlist',1);setSel([c,sel]);const n=objs.length;act('Create > Poly. Mesh','Curves To Mesh');const o=objs[n];return o?{v:o.v,f:o.f}:{v:[],f:[]}}")]
canon = lambda l: tuple(l[l.index(min(l)):] + l[:l.index(min(l))])
async def main():
    ok = 0
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(300); await pg.click('#note')
        for label, file, name, js in CASES:
            m = parse(meas(file, name)); r = await pg.evaluate(js); why = []
            if len(r['v']) != m['pts']: why.append('points %d, measured %d' % (len(r['v']), m['pts']))
            if m['polys'] is not None and len(r['f']) != m['polys']: why.append('polygons %d, measured %d' % (len(r['f']), m['polys']))
            if not why:
                d = max(max(abs(a - c) for a, c in zip(p_, q)) for p_, q in zip(m['P'], r['v']))
                if d > 1e-3: why.append('max point difference %.4f' % d)
            fn = ''
            if not why and m['F']:
                fn = 'F=same' if r['f'] == m['F'] else ('F=same-set (same polygon, other start corner)' if sorted(map(canon, r['f'])) == sorted(map(canon, m['F'])) else 'F=different')
                if fn == 'F=different': why.append(fn)
            ok += not why; print('%-6s %s %s' % ('MATCH' if not why else 'DIFF', label, fn if not why else '; '.join(why)))
        await b.close()
    print('TOTAL %d/%d  page errors: %s' % (ok, len(CASES), errs[:3]))
asyncio.run(main())
