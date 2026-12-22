# compare59.py: the six Boolean measurements (m27.gen.Boolean.*, m27.poly.Boolean.*) against AfterImage's build in this workspace.
# Per test: COUNTS (point and polygon counts), SET (every measured point is one of ours and v.v., within 0.001), POLYS (the same polygons, each as its
# cycle of point positions; start corner ignored, direction kept), ORDER (same numbering = what compare27 calls MATCH).
import asyncio, re, sys, json
from playwright.async_api import async_playwright
HTML = 'file:///home/claude/afterimage.html'
G = '/home/claude/preview-src/golden/softimage-results7b.txt'
def parse(r):
    P = [list(map(float, x.split(','))) for x in re.search(r' P=([^ ]*)', r).group(1).strip(';').split(';')]
    a = list(map(int, re.search(r' F=([^ ]*)', r).group(1).strip(',').split(','))); F = []; i = 0
    while i < len(a): F.append(a[i+1:i+1+a[i]]); i += a[i] + 1
    return P, F
key = lambda p: tuple(round(x, 3) + 0.0 for x in p)
def canon(l):
    k = l.index(min(l)); return tuple(l[k:] + l[:k])
def polys(P, F): return sorted(canon([key(P[i]) for i in l]) for l in F)
M = {}
for line in open(G):
    n, _, r = line.partition('\t')
    if re.match(r'm27\.(gen|poly)\.Boolean\.', n) and 'P=' in r: M[n] = parse(r)
OLD = json.load(open('/home/claude/softimage-direct/data/dump/si_boolean_mesh_golden.json'))
for k, c in OLD['cases'].items():   # Softimage 13.2.163 (XSIBATCH), Modify Boolean on the cube, sphere moved 1.5 in X: one cube face gets a hole
    M['old.si_boolean_mesh_golden.poly.Boolean.' + k] = (c['cube']['pts'], c['cube']['polys'])
SET = "H=(n)=>objs.find(o=>o.name===n);objs=[];setSel([]);prim('Cube','polymsh',1);prim('Sphere','polymsh',1);const s=H('sphere');s.pos=[2,2,2];changed();setSel([H('cube'),s]);"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(400); await pg.click('#note')
        tot = {}
        for n, (P, F) in sorted(M.items()):
            kind = n.split('.')[-1].lower(); kind = {'intersect': 'intersect'}.get(kind, kind)
            inplace = '.poly.' in n
            st0 = SET.replace('s.pos=[2,2,2]', 's.pos=[1.5,0,0]') if n.startswith('old.') else SET
            r = await pg.evaluate("()=>{" + st0 + "const n0=objs.length;boolean('%s',%s);const o=%s;return o?{v:ev(o),f:o.f}:null}" % (kind, 'true' if inplace else 'false', "H('cube')" if inplace else "objs[n0]||null"))
            v, f = r['v'], r['f']
            c = len(v) == len(P) and len(f) == len(F)
            mp = {}
            for i, a in enumerate(v):
                js = [j for j, q in enumerate(P) if max(abs(x - y) for x, y in zip(a, q)) <= 1e-3 and j not in mp.values()]
                if js: mp[i] = js[0]
            st = c and len(mp) == len(v)
            pl = st and sorted(canon([mp[i] for i in l]) for l in f) == sorted(canon(l) for l in F)
            od = pl and all(mp[i] == i for i in mp) and f == F
            res = 'ORDER' if od else 'POLYS' if pl else 'SET' if st else 'COUNTS' if c else 'DIFF'
            tot[res] = tot.get(res, 0) + 1
            print('%-7s %-30s ours %d/%d measured %d/%d' % (res, n, len(v), len(f), len(P), len(F)))
            if not pl and '-v' in sys.argv:
                a, b2 = set(map(key, v)), set(map(key, P)); print('   only ours', sorted(a - b2)[:8], 'only measured', sorted(b2 - a)[:8])
                pa, pb = polys(v, f), polys(P, F); print('   polys only ours', [x for x in pa if x not in pb][:4]); print('   polys only measured', [x for x in pb if x not in pa][:4])
        print('TOTAL', tot, 'page errors:', errs[:3])
        await b.close()
asyncio.run(main())
