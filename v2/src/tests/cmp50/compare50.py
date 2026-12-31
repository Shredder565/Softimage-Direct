#!/usr/bin/env python3
"""compare50.py: the m48.* tests (golden/tests18.txt, measured in golden/softimage-results18.txt) against AfterImage.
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
for l in open(os.path.join(ROOT, 'golden', 'softimage-results18.txt')):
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
# Loft (NURBS) through two curves: the test printed the control points only (no knots), so these check the rows, not the V knot
for nm, a, b in [('len', '[0,0,0],[4,0,0]', '[0,0,3],[2,0,3]'), ('len.shift', '[0,0,0],[4,0,0]', '[1,0,3],[3,0,3]'), ('len.rev', '[0,0,0],[4,0,0]', '[2,0,3],[0,0,3]')]:
    G('m48.loft.lines.' + nm, gen("H27.line('a',%s);H27.line('b',%s);" % (a, b), CS, 'Loft', ['a', 'b']), ' NEW ')
for nm, r in [('half', .5), ('quarter', .25), ('double', 2), ('ten', 10)]:
    G('m48.loft.circle.' + nm, gen("H27.P('Circle','crvlist');H27.P('Circle','crvlist');H27.sc('circle',.25,.25,.25);H27.sc('circle1',%s,%s,%s);H27.tr('circle1',0,0,3);" % (r / 4, r / 4, r / 4), CS, 'Loft', ['circle', 'circle1']), ' NEW ')
# Mesh Merge of 3 x 3 grids (subdivisions 2)
SM = "H27.P('Grid','polymsh');H27.P('Grid','polymsh');for(const nm of ['grid','grid1']){const g=H27.by(nm);const v=[],f=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)v.push([-4+4*i,0,-4+4*j]);for(let i=0;i<2;i++)for(let j=0;j<2;j++){const a=i*3+j;f.push([a,a+1,a+4,a+3])}g.v=v;g.f=f;g.rest=v.map(p=>p.slice());g.stack=[];dirty(g)}"
def chk_src(nm):
    return "return H41.by('%s')" % nm
G('m48.meshmerge.px#grid', SM + chk_src('grid'), ' grid:')
for nm, tr, pick in [('px', '8,0,0', ['grid', 'grid1']), ('px.swapped', '8,0,0', ['grid1', 'grid']), ('mz', '0,0,-8', ['grid', 'grid1']), ('pz', '0,0,8', ['grid', 'grid1'])]:
    G('m48.meshmerge.' + nm, gen(SM + "H27.tr('grid1',%s);" % tr, CP, 'Merge', pick), ' NEW ')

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
    for n in [n for n in L if n.startswith('m48.')]:
        if not re.search(PAT, n): continue
        if n in res:
            ok = all(o for o, _ in res[n]); cls[n] = ('NOCHANGE' if n in SAME or all(o == 'same' for o, _ in res[n]) else 'MATCH') if ok else 'DIFF'
            txt = ' | '.join(t for _, t in res[n])
        elif n in UNM: cls[n] = 'UNMEASURABLE'; txt = UNM[n]
        else: cls[n] = 'NOT-LISTED'; txt = ''
        print('%-12s %s  %s' % (cls[n], n, txt if VERB or cls[n] != 'MATCH' else txt[:160]))
    c = Counter(cls.values())
    print('m48 tests %d: %s' % (sum(c.values()), dict(c)))
    print('TOTAL %d/%d  (MATCH / compared)  page errors: %s' % (c['MATCH'], c['MATCH'] + c['DIFF'], errs[:3]))
    if PAT == '.': json.dump(cls, open(os.path.join(HERE, 'compare50_last.json'), 'w'), indent=1)
asyncio.run(main())
