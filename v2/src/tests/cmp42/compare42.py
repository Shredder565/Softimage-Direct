#!/usr/bin/env python3
"""compare42.py: the m39.* follow-up tests (golden/softimage-results11.txt, scripts golden/tests11.txt) against AfterImage.
Geometry: MATCH = same point and polygon counts and every point within 0.001 in the same order; polygons F=same or F=same-set (same polygons,
other start corner / other polygon order). Scenes: names, parents and global positions of the objects the test lists (camera rig and light skipped).
Usage: compare42.py [file:///...html] [regex]"""
import re, os, sys, json, asyncio
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.dirname(HERE)
HTML = 'file:///home/claude/afterimage.html'
if len(sys.argv) > 1 and sys.argv[1].startswith('file:'): HTML = sys.argv.pop(1)
PAT = (sys.argv[1:] + ['.'])[0]
G = '/home/claude/preview-src/golden/softimage-results11.txt'
ns = {'__file__': os.path.join(SRC, 'cmp27', 'compare27.py')}
exec(open(os.path.join(SRC, 'cmp27', 'compare27.py')).read().split('# ----------------------------------------------------------------')[0].replace('import cases27, special27', ''), ns)
parse, cmpgeo = ns['parse'], ns['cmpgeo']
L = {}
for l in open(G):
    if '\t' in l:
        n, r = l.rstrip('\n').split('\t', 1); L[n] = r
CASES = []   # (name, js, kind) kind: 'geo' (returns H27.G(obj)) | 'newgeo' | 'scene'
def C(n, js, kind='geo'): CASES.append((n, js, kind))
NEW = "const n0=objs.length;H27.pick('circle','circle1');act('Create > Poly. Mesh','Curves To Mesh');return H27.G(objs[n0]||null)"
C('m39.ctm.radius', "H27.P('Circle','crvlist');H27.P('Circle','crvlist');const c=H27.by('circle1'),cp=cpOf11(c);c.cp={...cp,p:cp.p.map(p=>p.map(x=>x/2))};c.v=c.v.map(p=>p.map(x=>x/2));c.cpSig=sig11(c.v);dirty(c);" + NEW, 'newgeo')
C('m39.ctm.moved', "H27.P('Circle','crvlist');H27.P('Circle','crvlist');H27.tr('circle1',20,0,0);" + NEW, 'newgeo')
SCN = "const XF=()=>{const r={};objs.forEach(o=>{r[o.name]={g:xf20(o).g.map(x=>+x.toFixed(5)),p:o.parent||'Scene_Root'}});return r};"
C('m39.model.place', SCN + "H27.P('Cube','polymsh');H27.P('Grid','polymsh');H27.tr('grid',10,0,0);H27.sc('grid',3,1,1);H27.pick('cube','grid');act('Create > Model','New Model');return XF()", 'scene')
for nm, prim, comp, ix in [('cube.pnt5', 'Cube', 'point', '[5]'), ('cube.pnt07', 'Cube', 'point', '[0,7]'), ('sphere.pnt20', 'Sphere', 'point', '[20]'),
                           ('cube.poly3', 'Cube', 'polygon', '[3]'), ('sphere.poly30', 'Sphere', 'polygon', '[30]'), ('grid.poly40', 'Grid', 'polygon', '[40]')]:
    C('m39.disconnect.' + nm, "H27.P('%s','polymsh');H27.comps('%s','%s',%s);act('Modify > Poly. Mesh','Disconnect Components');return H27.G(H27.by('%s'))" % (prim, prim.lower(), comp, ix, prim.lower()))
for nm, prim, ix in [('cube.poly3', 'Cube', '[3]'), ('cube.poly25', 'Cube', '[2,5]'), ('sphere.poly30', 'Sphere', '[30]'), ('grid.poly40', 'Grid', '[40]')]:
    C('m39.duplicate.' + nm, "H27.P('%s','polymsh');H27.comps('%s','polygon',%s);act('Modify > Poly. Mesh','Duplicate Polygons');return H27.G(H27.by('%s'))" % (prim, prim.lower(), ix, prim.lower()))
C('m39.thick.grid2', "H27.P('Grid','polymsh');run('SetValue \"grid.polymsh.geom.subdivu\", 2');run('SetValue \"grid.polymsh.geom.subdivv\", 2');H27.pick('grid');act('Modify > Poly. Mesh','Apply Thickness');return H27.G(H27.by('grid'))")
C('m39.thick.cube', "H27.P('Cube','polymsh');H27.pick('cube');act('Modify > Poly. Mesh','Apply Thickness');return H27.G(H27.by('cube'))")
C('m39.extrude.arc', "H27.P('Cube','polymsh');H27.P('Arc','crvlist');H27.tr('arc',0,4,0);setSel([H27.by('cube'),H27.by('arc')]);comp='polygon';cs=new Set([2]);act('Modify > Poly. Mesh','Extrude Along Curve');return H27.G(H27.by('cube'))")
C('m39.clsctr.edge', SCN + "H27.P('Sphere','polymsh');H27.comps('sphere','edge',[1,2]);act('Modify > Deform','Cluster Center');return XF()", 'scene')
C('m39.symm.bone', SCN + "run('Create2DSkeleton 0,0,0,4,0,0,0,0,1,0');run('AppendBone \"eff\",6,3,0');H27.pick('bone1');act('Create > Skeleton','Duplicate Symmetry');return XF()", 'scene')
SKIP = {'Scene_Root', 'Camera_Root', 'Camera', 'Camera_Interest', 'light'}
def chk_scene(line, r):
    meas = {m.group(1): (m.group(2), [float(x) for x in m.group(3).strip(',').split(',')]) for m in re.finditer(r'(\w+):[#\w]+:(\w+) \1@([-\d.,E+]+)', line)}
    bad = []
    for n, (par, g) in meas.items():
        if n in SKIP: continue
        if n not in r: bad.append('%s missing' % n); continue
        if r[n]['p'] != par: bad.append('%s parent %s, measured %s' % (n, r[n]['p'], par))
        if max(abs(a - b) for a, b in zip(g, r[n]['g'])) > 1e-3: bad.append('%s global %s, measured %s' % (n, r[n]['g'], g))
    extra = [n for n in r if n not in meas]
    if extra: bad.append('ours also has %s' % extra)
    return not bad, '; '.join(bad) or 'names, parents, global transforms of %s' % ','.join(n for n in meas if n not in SKIP)
async def main():
    H = open(os.path.join(SRC, 'cmp27', 'h27.js')).read(); out = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('dialog', lambda d: asyncio.ensure_future(d.dismiss()))
        async def fresh():
            await pg.goto(HTML); await pg.wait_for_timeout(250)
            try: await pg.click('#note', timeout=1500)
            except Exception: pass
            await pg.evaluate("()=>{" + H + "}")
        await fresh()
        for n, js, kind in CASES:
            if not re.search(PAT, n): continue
            try: r = await pg.evaluate("()=>H27.run(()=>{" + js + "})")
            except Exception as e: await fresh(); r = {'err': str(e)[:150]}
            line = L[n]
            if kind == 'scene': ok, t = chk_scene(line, r) if r and not r.get('err') else (False, 'ours: %s' % r)
            else:
                m = parse(line, ' NEW ' if kind == 'newgeo' else '')
                if m is None: ok, t = False, 'no measured geometry'
                elif m['pts'] == 0: ok, t = (r is not None and not r.get('err') and len(r['v']) == 0 and not r.get('f')), 'measured an empty mesh; ours %s' % ('empty' if r and not r.get('err') and len(r['v']) == 0 else (r.get('err') if r and r.get('err') else '%d points' % len(r['v'])) if r else 'nothing made')
                else: ok, t = cmpgeo(m, r)
            out[n] = 'MATCH' if ok else 'DIFF'
            print('%-6s %s  %s' % (out[n], n, t))
        await b.close()
    from collections import Counter
    c = Counter(out.values()); print('TOTAL %d/%d  page errors: %s' % (c['MATCH'], len(out), errs[:3]))
    json.dump(out, open(os.path.join(HERE, 'compare42_last.json'), 'w'), indent=0)
asyncio.run(main())
