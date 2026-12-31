#!/usr/bin/env python3
"""compare64.py: the 44 m62.* tests (golden/tests25.txt, measured in golden/softimage-results25.txt) against AfterImage.
Classes as compare41.py (its parse / cmpgeo code is reused unchanged): MATCH = same counts, every control point within 0.001 in order, and
the knots when both sides have them; DIFF; NOCHANGE = Softimage left the object unchanged and so does AfterImage (agrees, proves nothing).
Usage: compare64.py [regex] [-v]   (AI_OUT = the build, default /home/claude/afterimage.html)"""
import re, os, sys, json, asyncio
from collections import Counter
from playwright.async_api import async_playwright
SRC = open('/home/claude/preview-src/cmp41/compare41.py').read(); SRC = SRC[:SRC.index('import cases41')]
sys.argv = [sys.argv[0]] + sys.argv[1:]; ARGS = sys.argv[1:]; sys.argv = sys.argv[:1]
ns = {'__file__': '/home/claude/preview-src/cmp41/compare41.py'}; exec(SRC, ns); parse, cmpgeo = ns['parse'], ns['cmpgeo']
HTML = 'file://' + os.environ.get('AI_OUT', '/home/claude/afterimage.html'); G = '/home/claude/preview-src/golden/'
PAT = ([a for a in ARGS if not a.startswith('-')] + ['.'])[0]; VERB = '-v' in ARGS
H = open('/home/claude/preview-src/cmp27/h27.js').read() + open('/home/claude/preview-src/cmp41/h41.js').read()
L = {l.split('\t')[0]: l.rstrip('\n').split('\t', 1)[1] for l in open(G + 'softimage-results25.txt') if '\t' in l}
CASES = []   # (test, js, marker)
def C(n, js, marker=' NEW '): CASES.append((n, js, marker))
NEWEST = "const n0=objs.length;run('ApplyGenOp \"%s\", \"%s\", \"%s\"');return H41.newest(n0)"
# ---- Curve Net
U3 = lambda nm, z, y: "H27.crv('%s',3,[[0,0,%g],[1.3,%g,%g],[2.7,%g,%g],[4,0,%g]]);" % (nm, z, y, z, y, z, z)
VL = "H27.line('v0',[0,0,0],[0,0,4]);H27.line('v1',[4,0,0],[4,0,4]);"
L3 = "H27.line('u0',[0,0,0],[4,0,0]);H27.line('u1',[0,0,2],[4,0,2]);H27.line('u2',[0,0,4],[4,0,4]);"
net = {'lines3': (L3 + VL, 'u0,u1,u2;v0,v1'), 'curved2': (U3('u0', 0, 1) + U3('u1', 4, 1) + VL, 'u0,u1;v0,v1'),
       'curved2b': (U3('u0', 0, 1) + U3('u1', 4, 2) + VL, 'u0,u1;v0,v1'), 'curved3mid1': (U3('u0', 0, 2) + U3('u1', 2, 1) + U3('u2', 4, 2) + VL, 'u0,u1,u2;v0,v1'),
       'curved3first': (U3('u0', 0, 3) + U3('u1', 2, 1) + U3('u2', 4, 2) + VL, 'u0,u1,u2;v0,v1'),
       'curved3.vfirst': (U3('u0', 0, 1) + U3('u1', 2, 2) + U3('u2', 4, 1) + VL, 'v0,v1;u0,u1,u2'),
       'square3x3': (L3 + "H27.line('v0',[0,0,0],[0,0,4]);H27.line('v1',[2,0,0],[2,0,4]);H27.line('v2',[4,0,0],[4,0,4]);", 'u0,u1,u2;v0,v1,v2')}
for k, (setup, conn) in net.items():
    for fam, tag in (('NurbsSurface', 'Nurbs'), ('MeshSurface', 'Mesh')):
        if 'm62.crvnet.%s.%s' % (k, tag) in L: C('m62.crvnet.%s.%s' % (k, tag), setup + NEWEST % ('CrvNet', fam, conn))
# ---- Extrusion - 2 Profiles, Birail: through the menu-free generator entry points that exist
E2 = "H27.line('p1',[-2,0,0],[-2,0,4]);H27.line('p2',[2,0,0],[2,0,4]);H27.line('x',[-2,0,0],[2,0,0]);"
for n_, setup, conn in [('m62.e2p.lines.Nurbs', E2, 'p1;p2;x'), ('m62.e2p.lines.xfirst.Nurbs', E2, 'x;p1;p2'),
                        ('m62.e2p.arcprofile.Nurbs', "H27.crv('p1',3,[[-2,0,0],[-2,1,1.3],[-2,1,2.7],[-2,0,4]]);H27.line('p2',[2,0,0],[2,0,4]);H27.line('x',[-2,0,0],[2,0,0]);", 'p1;p2;x')]:
    C(n_, setup + "H27.pick(%s);const n0=objs.length;H27.menu('Create > Surf. Mesh','Extrusion - 2 Profiles');return H41.newest(n0)" % ','.join("'%s'" % x for x in conn.split(';')))
C('m62.e2p.lines.Mesh', E2 + "H27.pick('p1','p2','x');const n0=objs.length;H27.menu('Create > Poly. Mesh','Extrusion - 2 Profiles');return H41.newest(n0)")
RA = lambda y: "H27.line('rail1',[-2,0,-4],[-2,%s,4]);H27.line('rail2',[2,0,-4],[2,0,4]);" % y
BIR = "const n0=objs.length;const o=TOPO22.birail('surfmsh',H27.by('prof'),H27.by('rail1'),H27.by('rail2'));return H41.G(o)"
for n_, setup in [('line.climb', RA(2) + "H27.line('prof',[-2,0,-4],[2,0,-4]);"), ('poly.climb', RA(2) + "H27.crv('prof',1,[[-2,0,-4],[0,1,-4],[2,0,-4]]);"),
                  ('cubic.climb', RA(2) + "H27.crv('prof',3,[[-2,0,-4],[-1,1,-4],[1,1,-4],[2,0,-4]]);"), ('cubic.climb4', RA(4) + "H27.crv('prof',3,[[-2,0,-4],[-1,1,-4],[1,1,-4],[2,0,-4]]);"),
                  ('cubic.sideways', "H27.line('rail1',[-2,0,-4],[-3,0,4]);H27.line('rail2',[2,0,-4],[2,0,4]);H27.crv('prof',3,[[-2,0,-4],[-1,1,-4],[1,1,-4],[2,0,-4]]);")]:
    C('m62.birail.%s.Nurbs' % n_, setup + BIR)
# ---- surface Fillet Intersection, Intersect Surfaces (menu entries)
for r in ['0p1', '0p5', '1']:
    C('m62.srffillet.grids.rad' + r, "H27.P('Grid','surfmsh');H27.P('Grid','surfmsh');H27.ro('grid1',90,0,0);H27.pick('grid','grid1');const n0=objs.length;H27.menu('Create > Surf. Mesh','Fillet Intersection');return H41.newest(n0)")
INT = {'sphere.gridy0': "H27.P('Sphere','surfmsh');H27.P('Grid','surfmsh');H27.pick('sphere','grid');",
       'sphere.rot.grid': "H27.P('Sphere','surfmsh');H27.ro('sphere',0,30,0);H27.P('Grid','surfmsh');H27.tr('grid',0,1,0);H27.pick('sphere','grid');"}
for k, s in INT.items(): C('m62.intersect.' + k, s + "const n0=objs.length;H27.menu('Create > Curve','Intersect Surfaces');return H41.newest(n0)")
# ---- Shift UV: the object after the command (measured unchanged in every case)
for n_ in [k for k in L if k.startswith('m62.shiftuv.')]:
    pr = n_.split('.')[2]; C(n_, "H27.P('%s','surfmsh');H27.pick('%s');H27.menu('Modify > Surf. Mesh','Shift UV');return H41.by('%s')" % (pr.capitalize(), pr, pr), ' after:')
# ---- Extend to Curve (script command ApplyTopoOp "ExtendSrfToCrv")
ARCX = "H27.P('Arc','crvlist');H27.ro('arc',90,0,0);H27.tr('arc',-2,0,-8);"
for b in '123': C('m62.extend.arc.bndry' + b, "H27.P('Grid','surfmsh');" + ARCX + "run('ApplyTopoOp \"ExtendSrfToCrv\", \"grid.bndry[%s];arc\"');return H41.by('grid')" % b, '')
for b in '0123': C('m62.extend.line.bndry' + b, "H27.P('Grid','surfmsh');H27.line('ln',[-4,0,-6],[4,0,-6]);run('ApplyTopoOp \"ExtendSrfToCrv\", \"grid.bndry[%s];ln\"');return H41.by('grid')" % b, '')
C('m62.extend.line.cont0', "H27.P('Grid','surfmsh');H27.line('ln',[-4,0,-6],[4,0,-6]);E64.extendToCurve(H27.by('grid'),0,H27.by('ln'),{cont:0});return H41.by('grid')", '')
async def main():
    res = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('dialog', lambda d: asyncio.ensure_future(d.dismiss()))
        async def fresh():
            await pg.goto(HTML); await pg.wait_for_timeout(250)
            try: await pg.click('#note', timeout=1500)
            except Exception: pass
            await pg.evaluate("()=>{" + H + "}")
        await fresh(); k = 0
        for name, js, marker in CASES:
            if not re.search(PAT, name): continue
            k += 1
            if k % 20 == 0: await fresh()
            m = parse(L[name], marker, 0)
            try: r = await pg.evaluate("()=>H27.run(()=>{" + js + "})")
            except Exception as e: await fresh(); r = {'err': str(e).split('\n')[0][:150]}
            if m is None: res[name] = ('DIFF', 'no measured geometry'); continue
            ok, t = cmpgeo(m, r)
            if ok and 'after:' in marker:
                before = parse(L[name], ' before:', 0); same = before and before['P'] == m['P']
                if same and isinstance(r, dict) and r.get('pre') and cmpgeo(m, r['pre'])[0]: res[name] = ('NOCHANGE', t + ' (measured: control points and knots unchanged; ours too)'); continue
            res[name] = ('MATCH' if ok else 'DIFF', t)
        await b.close()
    for n in [n for n in L if n.startswith('m62.') and re.search(PAT, n)]:
        st, t = res.get(n, ('NOT-LISTED', ''))
        print('%-10s %-40s %s' % (st, n, t if VERB or st != 'MATCH' else t[:120]))
    c = Counter(v[0] for v in res.values()); print('m62 tests %d: %s' % (sum(c.values()), dict(c)))
    print('TOTAL %d/%d  (MATCH / compared)  page errors: %s' % (c['MATCH'], c['MATCH'] + c['DIFF'], errs[:3]))
    if PAT == '.': json.dump({k: v[0] for k, v in res.items()}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'compare64_last.json'), 'w'), indent=0)
asyncio.run(main())
