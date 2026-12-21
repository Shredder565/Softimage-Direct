#!/usr/bin/env python3
"""compare52.py: the m50.* tests (golden/tests19.txt, softimage-results19.txt) and m52.* tests (golden/tests20.txt, softimage-results20.txt): Loft (NURBS) through two curves, control points and knots against AfterImage.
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
for l in open(os.path.join(ROOT, 'golden', 'softimage-results19.txt')).readlines() + open(os.path.join(ROOT, 'golden', 'softimage-results20.txt')).readlines():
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
for nm, a, b in [('len', '[0,0,0],[4,0,0]', '[0,0,3],[2,0,3]'), ('len.shift', '[0,0,0],[4,0,0]', '[1,0,3],[3,0,3]'), ('len.rev', '[0,0,0],[4,0,0]', '[2,0,3],[0,0,3]'), ('far', '[0,0,0],[4,0,0]', '[0,0,10],[1,0,10]')]:
    G('m50.loft.lines.' + nm, gen("H27.line('a',%s);H27.line('b',%s);" % (a, b), CS, 'Loft', ['a', 'b']), ' NEW ')
# circle radius 1 (scaling 0.25 of the radius-4 circle: the same world control points) and radius r
for nm, r in [('half', .5), ('double', 2), ('ten', 10), ('same', 1)]:
    G('m50.loft.circle.' + nm, gen("H27.P('Circle','crvlist');H27.P('Circle','crvlist');H27.sc('circle',.25,.25,.25);H27.sc('circle1',%s,%s,%s);H27.tr('circle1',0,0,3);" % (r / 4, r / 4, r / 4), CS, 'Loft', ['circle', 'circle1']), ' NEW ')
G('m50.loft.circle.side', gen("H27.P('Circle','crvlist');H27.P('Circle','crvlist');H27.tr('circle1',2,0,3);", CS, 'Loft', ['circle', 'circle1']), ' NEW ')

# m52 (results20): open cubic curves and a copy scaled x2 three above, concentric circles in one plane
CV3 = lambda nm, pts: "H27.crv('%s',3,%s);" % (nm, pts)
G('m52.loft.cubic4.scaled', gen(CV3('a', '[[0,0,0],[1,2,0],[3,2,0],[4,0,0]]') + CV3('b', '[[0,0,3],[2,4,3],[6,4,3],[8,0,3]]'), CS, 'Loft', ['a', 'b']), ' NEW ')
G('m52.loft.cubic7.scaled', gen(CV3('a', '[[0,0,0],[1,1,0],[2,0,0],[3,1,0],[4,0,0],[5,1,0],[6,0,0]]') + CV3('b', '[[0,0,3],[2,2,3],[4,0,3],[6,2,3],[8,0,3],[10,2,3],[12,0,3]]'), CS, 'Loft', ['a', 'b']), ' NEW ')
for nm, r in [('r3', 3), ('r2', 2)]:
    G('m52.loft.circle.flat.' + nm, gen("H27.P('Circle','crvlist');H27.P('Circle','crvlist');H27.sc('circle',.25,.25,.25);H27.sc('circle1',%s,%s,%s);" % (r / 4, r / 4, r / 4), CS, 'Loft', ['circle', 'circle1']), ' NEW ')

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
    SAME = set()
    cls = {}
    for n in [n for n in L if n.startswith('m50.') or n.startswith('m52.')]:
        if not re.search(PAT, n): continue
        if n in res:
            ok = all(o for o, _ in res[n]); cls[n] = ('NOCHANGE' if n in SAME or all(o == 'same' for o, _ in res[n]) else 'MATCH') if ok else 'DIFF'
            txt = ' | '.join(t for _, t in res[n])
        elif n in UNM: cls[n] = 'UNMEASURABLE'; txt = UNM[n]
        else: cls[n] = 'NOT-LISTED'; txt = ''
        print('%-12s %s  %s' % (cls[n], n, txt if VERB or cls[n] != 'MATCH' else txt[:160]))
    c = Counter(cls.values())
    print('m50/m52 tests %d: %s' % (sum(c.values()), dict(c)))
    print('TOTAL %d/%d  (MATCH / compared)  page errors: %s' % (c['MATCH'], c['MATCH'] + c['DIFF'], errs[:3]))
    if PAT == '.': json.dump(cls, open(os.path.join(HERE, 'compare52_last.json'), 'w'), indent=1)
asyncio.run(main())
