#!/usr/bin/env python3
"""compare27.py: the Model ledger tests (m27.*, softimage-results7b; plus results4 opall.ApplyGenOp.CurveListToMesh) against AfterImage.
Every m27 test of results7b gets one line:
  MATCH / DIFF   the scene of the test (golden/tests7b.txt) rebuilt in AfterImage (cmp27/cases27.py, cmp27/special27.py) and compared;
  UNMEASURABLE   Softimage refused the scripted command (the line shows the failure and no result of the command) or crashed;
  NOCHANGE       Softimage's scripted command left the printed result unchanged, and AfterImage too: agrees, but proves nothing (not counted as MATCH);
  N.A.           AfterImage has no counterpart that can be compared (reason given).
Geometry: MATCH = same point count, polygon count and every point within 0.001 in the same order (curves and NURBS surfaces on their
control points, meshes on their points after the deformer stack); polygon lists reported F=same / F=same-set (other start corner) / F=different.
'#suffix' lines compare a second geometry of the same test (a source object, a state before the command) and count with that test.
Usage: compare27.py [file:///...html] [regex] [-v]"""
import re, os, sys, json, asyncio
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
HTML = 'file:///home/claude/afterimage.html'; G = '/home/claude/preview-src/golden/'
if len(sys.argv) > 1 and sys.argv[1].startswith('file:'): HTML = sys.argv.pop(1)
PAT = ([a for a in sys.argv[1:] if not a.startswith('-')] + ['.'])[0]; VERB = '-v' in sys.argv
import cases27, special27
R7 = 'softimage-results7b.txt'

def lines(file):
    d = {}
    for l in open(G + file):
        if '\t' in l:
            n, r = l.rstrip('\n').split('\t', 1)
            if n in d and r.startswith('ERROR'): continue          # a test run twice: keep the run that finished
            if n in d and d[n].startswith('ERROR') or n not in d: d[n] = r
    return d
GEORE = re.compile(r'(polymsh|crvlist|surfmsh|pointcloud) pts=(\d+)(?: polys=(\d+))?')
def parse(r, marker='', idx=0):
    if marker:
        k = r.find(marker)
        if k < 0: return None
        r = r[k + len(marker):]
    r = r.split(' <<', 1)[0]
    ms = list(GEORE.finditer(r))
    if len(ms) <= idx: return None
    m = ms[idx]; seg = r[m.start():(ms[idx + 1].start() if idx + 1 < len(ms) else len(r))]
    mp = re.search(r' P=([^ ]*)', seg)
    P = [[float(x) for x in p.split(',')] for p in mp.group(1).split(';') if p.count(',') == 2] if mp else []
    F = None; mf = re.search(r' F=([\d,]*)', seg)
    if mf:
        a = [int(x) for x in mf.group(1).split(',') if x]; F = []; i = 0
        while i < len(a): F.append(a[i + 1:i + 1 + a[i]]); i += a[i] + 1
    return dict(kind=m.group(1), pts=int(m.group(2)), polys=int(m.group(3)) if m.group(3) else None, P=P, F=F)
canon = lambda l: tuple(l[l.index(min(l)):] + l[:l.index(min(l))]) if l else ()
def cmpgeo(m, r):
    """measured m (parse) vs ours r ({v,f}); returns (ok, text)"""
    if r is None: return False, 'ours: nothing made'
    if r.get('err'): return False, 'ours: error ' + r['err']
    why = []
    if len(r['v']) != m['pts']: why.append('points %d, measured %d' % (len(r['v']), m['pts']))
    if m['polys'] is not None and r.get('f') is not None and len(r['f']) != m['polys']: why.append('polygons %d, measured %d' % (len(r['f']), m['polys']))
    if not why:
        ds = [max(abs(a - c) for a, c in zip(p_, q)) for p_, q in zip(m['P'], r['v'])] or [0]; d = max(ds)
        if d > 1e-3:
            i = ds.index(d)
            same_set = sorted(tuple(round(x, 3) for x in p) for p in m['P']) == sorted(tuple(round(x, 3) for x in p) for p in r['v'][:len(m['P'])]) if len(m['P']) == m['pts'] else False
            why.append('max point difference %.4f at %d: measured %s ours %s%s' % (d, i, m['P'][i], [round(x, 4) for x in r['v'][i]], ' (same points, other order)' if same_set else ''))
    fn = ''
    if not why and m['F'] and r.get('f') is not None:
        fn = 'F=same' if r['f'] == m['F'] else ('F=same-set (same polygons, other start corner)' if sorted(map(canon, r['f'])) == sorted(map(canon, m['F'])) else 'F=different')
        if fn == 'F=different': why.append(fn)
    return (not why), (fn if not why else '; '.join(why))

# ---------------------------------------------------------------- the earlier cases (workspace a27): results4 CurveListToMesh, prim lines
GEOJS = "const g=o=>o?{v:((o.kind==='crvlist'||o.kind==='surfmsh')&&o.cp&&o.cp.p?o.cp.p:o.v),f:o.kind==='polymsh'?o.f:null}:{v:[],f:[]};"
def menu(P, L, setup=''):
    return "()=>{" + GEOJS + "objs=[];setSel([]);comp='object';cs.clear();" + setup + "const n=objs.length;act('" + P + "','" + L + "');return g(objs[n]||null)}"
OLD = [('results4 opall.ApplyGenOp.CurveListToMesh', 'softimage-results4.txt', 'opall.ApplyGenOp.CurveListToMesh',
        "()=>{objs=[];setSel([]);prim('Circle','crvlist',1);const c=sel;prim('Arc','crvlist',1);setSel([c,sel]);const n=objs.length;act('Create > Poly. Mesh','Curves To Mesh');const o=objs[n];return o?{v:o.v,f:o.f}:{v:[],f:[]}}")]
for p in ['Cone', 'Cube', 'Cylinder', 'Disc', 'Grid', 'Sphere', 'Torus', 'Empty']:
    OLD.append(('m27.prim.PointCloud.' + p, R7, 'm27.prim.PointCloud.' + p, menu('Get > Primitive > Point Cloud', p)))
for p, l in [('Empty', 'Empty'), ('Rhombicosidodecahedron', 'Rhombicosidodecahedron'), ('SoccerBall', 'Soccer Ball')]:
    OLD.append(('m27.prim.Mesh.' + p, R7, 'm27.prim.Mesh.' + p, menu('Get > Primitive > Polygon Mesh', l)))
# round 58: the whole rig is compared (every new object of the measured scene listing: name, type, parent, global transform; local where listed)
XFJS = "()=>{objs=[];setSel([]);act('Get > Primitive > %s','%s');return objs.map(o=>({n:o.name,t:o.si58||o.kind,p:o.parent||'Scene_Root',g:xf20(o).g,l:xf20(o).l}))}"
XFC = []
for t, m, l in [('Camera.Perspective','Camera','Perspective'),('Camera.Telephoto','Camera','Telephoto'),('Camera.WideAngle','Camera','Wide Angle'),('Camera.Orthographic','Camera','Orthographic'),
                ('Light.Infinite','Light','Infinite'),('Light.LightBox','Light','Light Box'),('Light.Neon','Light','Neon'),('Light.Point','Light','Point'),('Light.Spot','Light','Spot'),('Light.Flat','Light','Flat')]:
    XFC.append(('m27.prim.' + t, XFJS % (m, l)))

async def main():
    L7 = lines(R7); res = {}   # test -> list of (ok, text)
    H = open(os.path.join(HERE, 'h27.js')).read()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('dialog', lambda d: asyncio.ensure_future(d.dismiss()))
        async def fresh():
            await pg.goto(HTML); await pg.wait_for_timeout(250)
            try: await pg.click('#note', timeout=1500)
            except Exception: pass
            await pg.evaluate("()=>{" + H + "}")
        await fresh(); k = 0
        async def ev(js):
            nonlocal k
            k += 1
            if k % 25 == 0: await fresh()
            try: return await pg.evaluate(js)
            except Exception as e:
                await fresh(); return {'err': str(e).split('\n')[0][:150]}
        for label, file, name, js in OLD:
            if not re.search(PAT, label): continue
            m = parse(lines(file)[name]); r = await ev(js)
            ok, t = cmpgeo(m, r); res.setdefault(label, []).append((ok, t))
        for name, js in XFC:
            if not re.search(PAT, name): continue
            line = L7[name]
            scene = line.split('scene[', 1)[1].split(']', 1)[0]
            meas = [(a, t, pa, [float(x) for x in v.strip(',').split(',')]) for a, t, pa, v in re.findall(r'(\w+):(\w+):(\w+)#-?\d+ \w+@([-\d.,]+)', scene) if a not in ('Camera_Root', 'Camera', 'Camera_Interest', 'light')]
            loc = {a: [float(x) for x in v.strip(',').split(',')] for a, v in re.findall(r'(\w+):\w+ \1@[-\d.,]+ local@([-\d.,]+)', line.split(']', 1)[1])}
            r = await ev(js); bad = []
            if not isinstance(r, list): res.setdefault(name, []).append((False, 'ours: %s' % r)); continue
            ours = {o['n']: o for o in r}
            for a, t, pa, g in meas:
                o = ours.get(a)
                if not o: bad.append('%s missing (ours: %s)' % (a, sorted(ours))); continue
                if o['t'] != t: bad.append('%s type %s, measured %s' % (a, o['t'], t))
                if o['p'] != pa: bad.append('%s parent %s, measured %s' % (a, o['p'], pa))
                if max(abs(x - y) for x, y in zip(g, o['g'])) > 1e-3: bad.append('%s global %s, measured %s' % (a, [round(x, 4) for x in o['g']], g))
                if a in loc and max(abs(x - y) for x, y in zip(loc[a], o['l'])) > 1e-3: bad.append('%s local %s, measured %s' % (a, [round(x, 4) for x in o['l']], loc[a]))
            extra = [n for n in ours if n not in [m[0] for m in meas] and n != 'sphere']
            if extra: bad.append('ours also makes %s' % extra)
            res.setdefault(name, []).append((not bad, '; '.join(bad) or 'rig %s: names, types, parents, global transforms%s' % (','.join(m[0] for m in meas), ' and locals of ' + ','.join(sorted(loc)) if loc else '')))
        for name, js, marker, idx in cases27.GEO:
            base = name.split('#')[0]
            if not re.search(PAT, name): continue
            m = parse(L7[base], marker, idx)
            if m is None: res.setdefault(base, []).append((False, 'no measured geometry after %r' % marker)); continue
            r = await ev("()=>H27.run(()=>{" + js + "})")
            ok, t = cmpgeo(m, r)
            if ok and r and r.get('pre') and cmpgeo(m, r['pre'])[0]: ok, t = 'same', t + ' (measured: the command left it unchanged; ours too)'
            res.setdefault(base, []).append((ok, ('[' + name.split('#')[1] + '] ' if '#' in name else '') + t))
        for name, js, check in special27.CASES:
            if not re.search(PAT, name): continue
            r = await ev("()=>H27.run(()=>{" + js + "})")
            try: ok, t = check(L7[name], r)
            except Exception as e: ok, t = False, 'compare error %s; ours %s' % (e, json.dumps(r)[:200])
            res.setdefault(name, []).append((ok, t))
        await b.close()
    # ---------------------------------------------------------------- one line per test
    allm27 = [n for n in L7 if n.startswith('m27.')]
    cls = {}
    for n in ['results4 opall.ApplyGenOp.CurveListToMesh'] + allm27:
        if not re.search(PAT, n): continue
        if n in res:
            ok = all(o for o, _ in res[n]); cls[n] = ('NOCHANGE' if all(o == 'same' for o, _ in res[n]) else 'MATCH') if ok else 'DIFF'
            print('%-12s %s  %s' % (cls[n], n, ' | '.join(t for _, t in res[n])))
        elif n in special27.UNMEASURABLE:
            cls[n] = 'UNMEASURABLE'; print('%-12s %s  %s' % (cls[n], n, special27.UNMEASURABLE[n]))
        elif n in special27.NA:
            cls[n] = 'N.A.'; print('%-12s %s  %s' % (cls[n], n, special27.NA[n]))
        else:
            cls[n] = 'NOT-LISTED'; print('%-12s %s' % (cls[n], n))
    from collections import Counter
    c = Counter(v for k, v in cls.items() if k.startswith('m27.'))
    print('m27 tests (unique names) %d: %s' % (sum(c.values()), dict(c)))
    comparable = c['MATCH'] + c['DIFF']
    print('TOTAL %d/%d  (MATCH / compared; results4 CurveListToMesh %s)  page errors: %s' % (
        c['MATCH'] + (cls.get('results4 opall.ApplyGenOp.CurveListToMesh') == 'MATCH'), comparable + ('results4 opall.ApplyGenOp.CurveListToMesh' in cls),
        cls.get('results4 opall.ApplyGenOp.CurveListToMesh'), errs[:3]))
    json.dump(cls, open(os.path.join(HERE, 'compare27_last.json'), 'w'), indent=0)
asyncio.run(main())
