#!/usr/bin/env python3
"""compare48.py: the m46.* tests (golden/tests15.txt, measured in golden/softimage-results15.txt) against AfterImage.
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
for l in open(os.path.join(ROOT, 'golden', 'softimage-results15.txt')):
    if '\t' in l:
        n, r = l.rstrip('\r\n').split('\t', 1); L[n] = re.sub(r';([-\d.,E]*), vknots=', r'; uknots=\1, vknots=', r)   # GEO prints a surface's U knots after P without a label
from cases41 import chk_xf, nums, close
CP = "Create > Poly. Mesh"; MP = "Modify > Poly. Mesh"; MD = "Modify > Deform"; MK = "Create > Skeleton"
GEO = []; CASES = []
def G(n, js, marker='', idx=0): GEO.append((n, js, marker, idx))
def C(n, js, chk): CASES.append((n, js, chk))
def gen(setup, P, Lb, pick): return setup + "H27.pick(%s);const n0=objs.length;H27.menu('%s','%s');return H41.newest(n0)" % (','.join("'%s'" % x for x in pick), P, Lb)
UNM = {}
CS = "Create > Surf. Mesh"
# loft knots (NURBS)
LOFTS = {'equal': "H27.tr('circle1',0,3,0);", 'equal.z': "H27.tr('circle1',0,0,3);", 'half.z': "H27.tr('circle1',0,0,3);H27.sc('circle1',.5,.5,.5);",
         'double.z': "H27.tr('circle1',0,0,3);H27.sc('circle1',2,2,2);", 'half.y': "H27.tr('circle1',0,3,0);H27.sc('circle1',.5,.5,.5);"}
for nm, st in LOFTS.items():
    G('m46.loft.' + nm, gen("H27.P('Circle','crvlist');H27.P('Circle','crvlist');" + st, CS, 'Loft', ['circle', 'circle1']), ' NEW ')
G('m46.loft.lines', gen("H27.line('a',[0,0,0],[4,0,0]);H27.line('b',[0,0,3],[4,0,3]);", CS, 'Loft', ['a', 'b']), ' NEW ')
G('m46.loft.lines.slant', gen("H27.line('a',[0,0,0],[4,0,0]);H27.line('b',[0,0,3],[4,2,3]);", CS, 'Loft', ['a', 'b']), ' NEW ')
# stitch second surface, merge with a gap, blend on a "curved" boundary
G('m46.stitch.second', "H27.P('Grid','surfmsh');H27.P('Grid','surfmsh');H27.tr('grid1',9,0.5,0);E41.stitchSrf(H27.by('grid'),2,H27.by('grid1'),0);return H41.by('grid1')", ' grid1:')
G('m46.srfmerge.gap', gen("H27.P('Grid','surfmsh');H27.P('Grid','surfmsh');H27.tr('grid1',9,0,0);", CS, 'Merge', ['grid', 'grid1']), ' NEW ')
BUMP = "const g=H27.by('grid'),R=E41.srfRows(g);R[5][5][1]+=2;lastGrid=null;G11.surf(g,R,{...g.cp.u,knots:E41.fullK(g.cp.u,g.cp.nu)},{...g.cp.v,knots:E41.fullK(g.cp.v,g.cp.nv)});"
G('m46.blend.curved', gen("H27.P('Grid','surfmsh');H27.P('Grid','surfmsh');" + BUMP + "H27.tr('grid1',12,3,0);", CS, 'Blend', ['grid', 'grid1']), ' NEW ')
# bridge
HOLED = "H27.P('Cube','polymsh');%sH27.comps('cube','polygon',[0,5]);H27.menu('%s','Delete Components');" % ('%s', MP)
G('m46.bridge.near', HOLED % "const c=H27.by('cube');c.v=c.v.map(p=>p.map(x=>x*0.1));dirty(c);" + "H27.comps('cube','point',[0,1,2,3,4,5,6,7]);H27.menu('%s','Bridge Boundary Points/Edges');return H41.by('cube')" % MP, ' holed:', 1)
G('m46.bridge.distance10.points', HOLED % "" + "H27.comps('cube','point',[0,1,2,3,4,5,6,7]);if(typeof E48!=='undefined')E48.bridgeDist=10;H27.menu('%s','Bridge Boundary Points/Edges');return H41.by('cube')" % MP, ' op=')
G('m46.bridge.distance10.edges', HOLED % "" + "H27.comps('cube','edge',[0,1,2,3,9,10,11,5]);if(typeof E48!=='undefined')E48.bridgeDist=10;H27.menu('%s','Bridge Boundary Points/Edges');return H41.by('cube')" % MP, ' op=')
# weld on whole polygons
for nm, prim, ids in [('cube.p2367', 'Cube', '2,3,6,7'), ('cube.p0246', 'Cube', '0,2,4,6'), ('cube.p1357', 'Cube', '1,3,5,7'),
                      ('grid.p1_2_10_11', 'Grid', '1,2,10,11'), ('grid.p30_31_39_40', 'Grid', '30,31,39,40'), ('grid.p0_1_2_9_10_11', 'Grid', '0,1,2,9,10,11')]:
    G('m46.weld.' + nm, "H27.P('%s','polymsh');H27.comps('%s','point',[%s]);H27.menu('%s','Weld Point Tool');return H41.by('%s')" % (prim, prim.lower(), ids, MP, prim.lower()), ' ')
# mesh merge
G('m46.meshmerge.minusz', gen("H27.P('Grid','polymsh');H27.P('Grid','polymsh');H27.tr('grid1',0,0,-8.2);", CP, 'Merge', ['grid', 'grid1']), ' NEW ')
G('m46.meshmerge.diag', gen("H27.P('Grid','polymsh');H27.P('Grid','polymsh');H27.tr('grid1',8.2,0,0.5);", CP, 'Merge', ['grid', 'grid1']), ' NEW ')
G('m46.meshmerge.cubes', gen("H27.P('Cube','polymsh');H27.P('Cube','polymsh');H27.tr('cube1',8.1,0,0);", CP, 'Merge', ['cube', 'cube1']), ' NEW ')
# volume deform (measured: the sphere never moves)
VI = "H27.P('Sphere','polymsh');H27.menu('Get > Primitive > Control Object','Volume Deform');const V=sel;H27.pick('sphere',V.name);H27.menu('%s','by Volume');V.pos[0]+=2;dirty(V);changed();" % MD
G('m46.volume.inside', VI + "return H41.by('sphere')", ' moved:')
G('m46.volume.inside#frame5', VI + "return H41.by('sphere')", ' frame5:')
G('m46.volume.scaled', "H27.P('Sphere','polymsh');H27.menu('Get > Primitive > Control Object','Volume Deform');const V=sel;V.pos[0]+=3;dirty(V);H27.pick('sphere',V.name);H27.menu('%s','by Volume');V.scl=[2,2,2];dirty(V);changed();return H41.by('sphere')" % MD, ' scaled:')
# Chain Preferred Axis on a middle bone, null already in its Z direction (measured unchanged)
CHAIN3 = "run('Create2DSkeleton 0,0,0,3,4,0,0,0,1,0');run('AppendBone \"eff\",6,4,0');run('AppendBone \"eff\",8,6,0');"
OURXF = "const XF=()=>{const r={};objs.forEach(o=>{r[o.name]=[xf20(o).g.map(x=>+x.toFixed(5)),o.parent||'Scene_Root']});return r};"
C('m46.prefaxis.mid.up', OURXF + CHAIN3 + "act('Get > Primitive','Null');const nl=sel;nl.pos=[3,4,5];dirty(nl);H27.pick('bone1',nl.name);const pre=XF();act('%s','Chain Preferred Axis');return {xf:XF(),pre}" % MK,
  chk_xf(['bone', 'bone1', 'bone2', 'eff'], pre=True))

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
    SAME = {'m46.volume.inside', 'm46.volume.scaled'}
    cls = {}
    for n in [n for n in L if n.startswith('m46.')]:
        if not re.search(PAT, n): continue
        if n in res:
            ok = all(o for o, _ in res[n]); cls[n] = ('NOCHANGE' if n in SAME or all(o == 'same' for o, _ in res[n]) else 'MATCH') if ok else 'DIFF'
            txt = ' | '.join(t for _, t in res[n])
        elif n in UNM: cls[n] = 'UNMEASURABLE'; txt = UNM[n]
        else: cls[n] = 'NOT-LISTED'; txt = ''
        print('%-12s %s  %s' % (cls[n], n, txt if VERB or cls[n] != 'MATCH' else txt[:160]))
    c = Counter(cls.values())
    print('m46 tests %d: %s' % (sum(c.values()), dict(c)))
    print('TOTAL %d/%d  (MATCH / compared)  page errors: %s' % (c['MATCH'], c['MATCH'] + c['DIFF'], errs[:3]))
    if PAT == '.': json.dump(cls, open(os.path.join(HERE, 'compare48_last.json'), 'w'), indent=1)
asyncio.run(main())
