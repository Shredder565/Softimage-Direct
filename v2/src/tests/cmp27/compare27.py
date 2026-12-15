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
    k = r.find(' NEW '); r = r[k:] if k >= 0 else r
    m = re.search(r'(polymsh|crvlist|surfmsh|pointcloud) pts=(\d+)(?: polys=(\d+))?', r)
    P = [[float(x) for x in p.split(',')] for p in re.search(r' P=([^ ]*)', r).group(1).split(';') if p.count(',') == 2]
    F = None; mf = re.search(r' F=([\d,]*)', r)
    if mf:
        a = [int(x) for x in mf.group(1).split(',') if x]; F = []; i = 0
        while i < len(a): F.append(a[i + 1:i + 1 + a[i]]); i += a[i] + 1
    return dict(pts=int(m.group(2)), polys=int(m.group(3)) if m.group(3) else None, P=P, F=F)
CASES = [('results4 opall.ApplyGenOp.CurveListToMesh', 'softimage-results4.txt', 'opall.ApplyGenOp.CurveListToMesh',
          "()=>{objs=[];setSel([]);prim('Circle','crvlist',1);const c=sel;prim('Arc','crvlist',1);setSel([c,sel]);const n=objs.length;act('Create > Poly. Mesh','Curves To Mesh');const o=objs[n];return o?{v:o.v,f:o.f}:{v:[],f:[]}}")]
GEOJS = "const g=o=>o?{v:((o.kind==='crvlist'||o.kind==='surfmsh')&&o.cp&&o.cp.p?o.cp.p:o.v),f:o.kind==='polymsh'?o.f:null}:{v:[],f:[]};"
def menu(P, L, setup=''):
    return "()=>{" + GEOJS + "objs=[];setSel([]);comp='object';cs.clear();" + setup + "const n=objs.length;act('" + P + "','" + L + "');return g(objs[n]||null)}"
R7 = 'softimage-results7b.txt'
for p in ['Cone', 'Cube', 'Cylinder', 'Disc', 'Grid', 'Sphere', 'Torus', 'Empty']:
    CASES.append(('results7b m27.prim.PointCloud.' + p, R7, 'm27.prim.PointCloud.' + p, menu('Get > Primitive > Point Cloud', p)))
for p, l in [('Empty', 'Empty'), ('Rhombicosidodecahedron', 'Rhombicosidodecahedron'), ('SoccerBall', 'Soccer Ball')]:
    CASES.append(('results7b m27.prim.Mesh.' + p, R7, 'm27.prim.Mesh.' + p, menu('Get > Primitive > Polygon Mesh', l)))
XFJS = "()=>{objs=[];setSel([]);act('Get > Primitive > %s','%s');return [sel.pos,sel.rot]}"
XFC = []
for t, m, l in [('Camera.Perspective','Camera','Perspective'),('Camera.Telephoto','Camera','Telephoto'),('Camera.WideAngle','Camera','Wide Angle'),('Camera.Orthographic','Camera','Orthographic'),
                ('Light.Infinite','Light','Infinite'),('Light.LightBox','Light','Light Box'),('Light.Neon','Light','Neon'),('Light.Point','Light','Point'),('Light.Spot','Light','Spot'),('Light.Flat','Light','Flat')]:
    XFC.append((t, XFJS % (m, l)))
CASES += [
 ('results7b m27.crv.ExtractFromEdges', R7, 'm27.crv.ExtractFromEdges', menu('Create > Curve', 'Extract from Edges', "prim('Cube','polymsh',1);comp='edge';cs=new Set([0,1,2]);")),
 ('results7b m27.crv.ExtractFromSubcurves', R7, 'm27.crv.ExtractFromSubcurves', menu('Create > Curve', 'Extract from Subcurves', "prim('Circle','crvlist',1);const c=sel;prim('Arc','crvlist',1);setSel([c]);")),
 ('results7b m27.crv.FitOnCurve.circle', R7, 'm27.crv.FitOnCurve.circle', menu('Create > Curve', 'Fit on Curve', "prim('Circle','crvlist',1);const c=sel;prim('Arc','crvlist',1);setSel([c]);")),
 ('results7b m27.crv.FitOnCurve.arc', R7, 'm27.crv.FitOnCurve.arc', menu('Create > Curve', 'Fit on Curve', "prim('Circle','crvlist',1);prim('Arc','crvlist',1);")),
 ('results7b m27.crv.Blend.case2 (arc;circle)', R7, 'm27.crv.Blend.case2', menu('Create > Curve', 'Blend', "prim('Circle','crvlist',1);const c=sel;prim('Arc','crvlist',1);setSel([sel,c]);")),
 ('results7b m27.crv.IntersectSurfaces', R7, 'm27.crv.IntersectSurfaces', menu('Create > Curve', 'Intersect Surfaces', "prim('Grid','surfmsh',2);const a=sel;prim('Grid','surfmsh',2);sel.rot=[90,0,0];setSel([a,sel]);")),
 ('results7b m27.gen.FourSided.Mesh', R7, 'm27.gen.FourSided.Mesh', menu('Create > Poly. Mesh', 'Four-Sided', "const L=(n,p,q)=>add({kind:'crvlist',name:n,v:[p,q],f:[[0,1]],open:true});const a=L('a',[0,0,0],[4,0,0]),b=L('b',[4,0,0],[4,0,4]),c=L('c',[4,0,4],[0,0,4]),d=L('d',[0,0,4],[0,0,0]);setSel([a,b,c,d]);")),
 ('results7b m27.gen.SurfaceFit', R7, 'm27.gen.SurfaceFit', menu('Create > Surf. Mesh', 'Fit', "prim('Grid','surfmsh',2);")),
]

canon = lambda l: tuple(l[l.index(min(l)):] + l[:l.index(min(l))])
async def main():
    ok = 0; total_x = [0]
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(300); await pg.click('#note')
        for label, file, name, js in CASES:
            m = parse(meas(file, name)); r = await pg.evaluate(js); why = []
            if len(r['v']) != m['pts']: why.append('points %d, measured %d' % (len(r['v']), m['pts']))
            if m['polys'] is not None and r['f'] is not None and len(r['f']) != m['polys']: why.append('polygons %d, measured %d' % (len(r['f']), m['polys']))
            if not why:
                d = max([max(abs(a - c) for a, c in zip(p_, q)) for p_, q in zip(m['P'], r['v'])] or [0])
                if d > 1e-3: why.append('max point difference %.4f' % d)
            fn = ''
            if not why and m['F'] and r['f'] is not None:
                fn = 'F=same' if r['f'] == m['F'] else ('F=same-set (same polygon, other start corner)' if sorted(map(canon, r['f'])) == sorted(map(canon, m['F'])) else 'F=different')
                if fn == 'F=different': why.append(fn)
            ok += not why; print('%-6s %s %s' % ('MATCH' if not why else 'DIFF', label, fn if not why else '; '.join(why)))
        for t, js in XFC:
            line = meas(R7, 'm27.prim.' + t)
            mm = re.findall(r';(\w+):(camera|light):[^#]*#-?\d+ \1@([-\d.,]+)', line); mm = [x for x in mm if x[0] not in ('Camera', 'light')][-1]; vals = [float(x) for x in mm[2].strip(',').split(',')]  # the new one: the last camera / light listed
            r = await pg.evaluate(js); got = r[0] + r[1]; d = max(abs(a - c) for a, c in zip(vals[:6], got))
            st = d <= 1e-3; ok += st; total_x[0] += 1
            print('%-6s results7b m27.prim.%s global pos+rot: measured %s ours %s' % ('MATCH' if st else 'DIFF', t, vals[:6], [round(x, 4) for x in got]))
        await b.close()
    print('TOTAL %d/%d  page errors: %s' % (ok, len(CASES) + total_x[0], errs[:3]))
asyncio.run(main())
