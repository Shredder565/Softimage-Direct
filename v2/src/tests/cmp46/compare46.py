#!/usr/bin/env python3
"""compare46.py: the m44.* tests (golden/tests13.txt, measured in golden/softimage-results13.txt) against AfterImage.
Classes as compare41.py (whose parse / cmpgeo it reuses): MATCH / DIFF / NOCHANGE (measured unchanged and ours too: proves nothing) /
UNMEASURABLE (the test did not produce its result; reason given).
Usage: compare46.py [file:///...html] [regex] [-v]   (default build: $AI_OUT or /home/claude/afterimage.html)"""
import re, os, sys, json, asyncio
from collections import Counter
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, 'cmp41')); sys.path.insert(0, os.path.join(ROOT, 'cmp27'))
src = open(os.path.join(ROOT, 'cmp41', 'compare41.py')).read(); src = src[:src.index('import cases41')]
argv = sys.argv; sys.argv = [argv[0]] + [a for a in argv[1:] if a.startswith('file:')]; ns = {'__file__': os.path.join(ROOT, 'cmp41', 'compare41.py')}; exec(src, ns); sys.argv = argv
parse, cmpgeo, HTML = ns['parse'], ns['cmpgeo'], ns['HTML']
if len(sys.argv) > 1 and sys.argv[1].startswith('file:'): sys.argv.pop(1)
PAT = ([a for a in sys.argv[1:] if not a.startswith('-')] + ['.'])[0]; VERB = '-v' in sys.argv
L = {}
for l in open(os.path.join(ROOT, 'golden', 'softimage-results13.txt')):
    if '\t' in l:
        n, r = l.rstrip('\r\n').split('\t', 1); L[n] = r
from cases41 import chk_xf, nums, close
CP = "Create > Poly. Mesh"; MP = "Modify > Poly. Mesh"; MD = "Modify > Deform"; MK = "Create > Skeleton"
GEO = []; CASES = []
def G(n, js, marker='', idx=0): GEO.append((n, js, marker, idx))
def C(n, js, chk): CASES.append((n, js, chk))
def gen(setup, P, Lb, pick): return setup + "H27.pick(%s);const n0=objs.length;H27.menu('%s','%s');return H41.newest(n0)" % (','.join("'%s'" % x for x in pick), P, Lb)
UNM = {}
# weld
for nm, prim, ids in [('cube.p02', 'Cube', '0,2'), ('cube.p13', 'Cube', '1,3'), ('cube.p23', 'Cube', '2,3'), ('cube.p013', 'Cube', '0,1,3'), ('cube.p123', 'Cube', '1,2,3'),
                      ('cube.p0145', 'Cube', '0,1,4,5'), ('cube.p4567', 'Cube', '4,5,6,7'), ('cube.p26', 'Cube', '2,6'), ('grid.p0_9', 'Grid', '0,9'), ('grid.p0_1', 'Grid', '0,1'),
                      ('grid.p0_1_9_10', 'Grid', '0,1,9,10'), ('grid.p1_2', 'Grid', '1,2'), ('grid.p10_11_19_20', 'Grid', '10,11,19,20')]:
    G('m44.weld.' + nm, "H27.P('%s','polymsh');H27.comps('%s','point',[%s]);H27.menu('%s','Weld Point Tool');return H41.by('%s')" % (prim, prim.lower(), ids, MP, prim.lower()), ' ')
# mesh merge
for nm, tr, pick in [('left', '-8.2,0,0', ['grid', 'grid1']), ('swapped', '8.2,0,0', ['grid1', 'grid']), ('alongz', '0,0,8.2', ['grid', 'grid1'])]:
    G('m44.meshmerge.' + nm, gen("H27.P('Grid','polymsh');H27.P('Grid','polymsh');H27.tr('grid1',%s);" % tr, CP, 'Merge', pick), ' NEW ')
# lost tests (batch 13 ran with an older helper file: SRF10 / OPOF10 / PARAMS10 undefined -> "Type mismatch", result line empty)
for n in ['m44.bridge.distance10', 'm44.bridge.edges.distance10', 'm44.loft.equal', 'm44.loft.equal.z', 'm44.loft.half.z', 'm44.loft.double.z', 'm44.loft.lines',
          'm44.stitch.second', 'm44.srfmerge.gap', 'm44.blend.curved']:
    UNM[n] = 'result lost: the test called SRF10 / OPOF10 / PARAMS10, which the batch-13 helper file does not define (Type mismatch)'
UNM['m44.bridge.near'] = 'the test itself failed: SetValue on the cube length and the DeleteComponent were refused; the holed cube was not made'
# volume moved after applying
VOL = "H27.P('Sphere','polymsh');H27.menu('Get > Primitive > Control Object','Volume Deform');const V=sel;V.pos[0]+=3;dirty(V);H27.pick('sphere',V.name);H27.menu('%s','by Volume');V.pos[0]+=1;dirty(V);changed();" % MD
G('m44.volume.moveafter', VOL + "return H41.by('sphere')", ' moved:')
G('m44.volume.moveafter#far', VOL + "V.pos[2]+=5;dirty(V);changed();return H41.by('sphere')", ' far:')
# lattice points
def chk_lat(line, r):
    meas = {int(a): nums(b) for a, b in re.findall(r'(\d+):([-\d.,E]+);', line.split('pts44[', 1)[1])}
    if not isinstance(r, list) or len(r) != len(meas): return False, 'ours %s points, measured %d' % (len(r) if isinstance(r, list) else r, len(meas))
    bad = [i for i in meas if not close(meas[i], r[i])]
    return not bad, 'all %d lattice points in order' % len(meas) if not bad else 'differ at %s' % bad[:5]
C('m44.lattice.points', "H27.menu('Get > Primitive','Lattice');return sel.v.map(p=>p.slice())", chk_lat)
# chains
CHAIN = "run('Create2DSkeleton 0,0,0,4,0,0,0,0,1,0');run('AppendBone \"eff\",6,3,0');"
OURXF = "const XF=()=>{const r={};objs.forEach(o=>{r[o.name]=[xf20(o).g.map(x=>+x.toFixed(5)),o.parent||'Scene_Root']});return r};"
C('m44.prefaxis.bone1.up', OURXF + CHAIN + "act('Get > Primitive','Null');const nl=sel;nl.pos=[0,0,5];dirty(nl);H27.pick('bone1',nl.name);const pre=XF();act('%s','Chain Preferred Axis');return {xf:XF(),pre}" % MK,
  chk_xf(['bone', 'bone1', 'eff'], pre=True))
C('m44.upvector.moved', OURXF + CHAIN + "act('Get > Primitive','Null');const nl=sel;nl.pos=[0,0,5];dirty(nl);H27.pick('bone',nl.name);act('%s','Chain Up-Vector');nl.pos=[0,5,0];dirty(nl);changed();const pre=XF();return {xf:XF()}" % MK,
  chk_xf(['bone', 'bone1', 'eff']))
# NURBS boundary numbers 1 / 3 (scripted boundary pick: E44.snapBoundary with the boundary numbers)
SN = "H27.P('Grid','surfmsh');H27.P('Grid','surfmsh');H27.tr('grid1',0.5,0.5,9);"
G('m44.snap.vrows', SN + "E44.snapBoundary(H27.by('grid'),H27.by('grid1'),1,3);return H41.by('grid')", ' grid:')
G('m44.snap.vrows2', SN + "E44.snapBoundary(H27.by('grid'),H27.by('grid1'),3,1);return H41.by('grid')", ' grid:')
# Nurbs To Mesh
for nm in ['cylinder', 'torus', 'cone']:
    G('m44.n2m.' + nm, gen("H27.P('%s','surfmsh');" % nm.capitalize(), CP, 'Nurbs To Mesh', [nm]), ' NEW ')

async def main():
    res = {}
    H = open(os.path.join(ROOT, 'cmp27', 'h27.js')).read() + open(os.path.join(ROOT, 'cmp41', 'h41.js')).read()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('dialog', lambda d: asyncio.ensure_future(d.dismiss()))
        async def fresh():
            await pg.goto(HTML); await pg.wait_for_timeout(250)
            try: await pg.click('#note', timeout=1500)
            except Exception: pass
            await pg.evaluate("()=>{" + H + "}")
        async def ev(js):
            await fresh()
            try: return await pg.evaluate("()=>H27.run(()=>{" + js + "})")
            except Exception as e: return {'err': str(e).split('\n')[0][:150]}
        for name, js, marker, idx in GEO:
            base = name.split('#')[0]
            if not re.search(PAT, name): continue
            m = parse(L[base], marker, idx)
            if m is None: res.setdefault(base, []).append((False, 'no measured geometry after %r' % marker)); continue
            r = await ev(js); ok, t = cmpgeo(m, r)
            res.setdefault(base, []).append((ok, ('[' + name.split('#')[1] + '] ' if '#' in name else '') + t))
        for name, js, chk in CASES:
            if not re.search(PAT, name): continue
            r = await ev(js)
            try: ok, t = chk(L[name], r)
            except Exception as e: ok, t = False, 'compare error %s; ours %s' % (e, json.dumps(r)[:200])
            res.setdefault(name, []).append((ok, t))
        await b.close()
    # measured unchanged: volume (sphere as created) -> NOCHANGE, not MATCH
    SAME = {'m44.volume.moveafter'}
    cls = {}
    for n in [n for n in L if n.startswith('m44.')]:
        if not re.search(PAT, n): continue
        if n in res:
            ok = all(o for o, _ in res[n]); cls[n] = ('NOCHANGE' if n in SAME or all(o == 'same' for o, _ in res[n]) else 'MATCH') if ok else 'DIFF'
            txt = ' | '.join(t for _, t in res[n])
        elif n in UNM: cls[n] = 'UNMEASURABLE'; txt = UNM[n]
        else: cls[n] = 'NOT-LISTED'; txt = ''
        print('%-12s %s  %s' % (cls[n], n, txt if VERB or cls[n] != 'MATCH' else txt[:160]))
    c = Counter(cls.values())
    print('m44 tests %d: %s' % (sum(c.values()), dict(c)))
    print('TOTAL %d/%d  (MATCH / compared)  page errors: %s' % (c['MATCH'], c['MATCH'] + c['DIFF'], errs[:3]))
    if PAT == '.': json.dump(cls, open(os.path.join(HERE, 'compare46_last.json'), 'w'), indent=1)
asyncio.run(main())
