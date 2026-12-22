#!/usr/bin/env python3
"""compare57.py: the m55 tests (softimage-results23; scripts golden/tests23.txt) against AfterImage.
Curves: control points (every one within 0.001, same order) AND the knot list. User normals: every element of the property, in cluster order.
Usage: compare57.py [file:///...html] [regex] [-v]   (default build: $AI_OUT or /home/claude/afterimage.html)"""
import re, os, sys, json, asyncio
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
HTML = 'file://' + os.environ.get('AI_OUT', '/home/claude/afterimage.html')
if len(sys.argv) > 1 and sys.argv[1].startswith('file:'): HTML = sys.argv.pop(1)
PAT = ([a for a in sys.argv[1:] if not a.startswith('-')] + ['.'])[0]; VERB = '-v' in sys.argv
MEAS = {}
for l in open(os.path.join(ROOT, 'golden', 'softimage-results23.txt')):
    if l.startswith('m55.') and '\t' in l: n, r = l.rstrip('\n').split('\t', 1); MEAS[n] = r
def crv(seg):
    m = re.search(r'crvlist pts=(\d+) \S+ P=([^ )]*)', seg); n = int(m.group(1)); ch = [c for c in m.group(2).split(';') if c]
    P = [[float(x) for x in c.split(',')] for c in ch[:n]]; K = [float(x) for x in ch[n].split(',') if x] if len(ch) > n else []
    return P, K
def unrm(seg):
    m = re.search(r'unrm\[sample/User_Normal_Property=([^\]]*)\]', seg); return [[float(x) for x in c.split(',')] for c in m.group(1).split(';') if c]
# ours: arc (Get > Primitive > Curve > Arc), WAVE as a curve drawn point by point (Draw Cubic by CVs / Draw Linear: degree 1, 2 or 3 control points)
WAVE = [[0, 0, 0], [1, 1, 0], [2, 1.2, 0], [3, 1.3, 0], [4, 1.35, 0], [5, 1.3, 0], [6, 1, 0], [7, 0, 0], [8, -2, 0]]
DRAWN = "const drawn=(deg)=>{const o=H27.crv('c',deg,%s);o.crvCreate57=1;return o};" % json.dumps(WAVE)
CG = "const CG=o=>{const c=cpOf11(o);return{p:c.p.map(q=>q.map(x=>+x.toFixed(6))),k:E41.knots(c)}};"
SMP = "const SMP=o=>E55.store(o)?o.uns34.map(n=>n.slice()):[];"
CASES = []
for tol in ['0.005', '0.01', '0.02', '0.03', '0.04', '0.045', '0.055', '0.06', '0.07']:
    CASES.append(('m55.crvclean.arc.tol' + tol.replace('.', '_'), 'crv', '', "H27.P('Arc','crvlist');H27.pick('arc');E55.opt.crvClean.cleantol=%s;act('Modify > Curve','Clean');E55.opt.crvClean.cleantol=.05;return CG(H27.by('arc'))" % tol))
for tol in ['0.01', '0.05', '0.2']:
    js = DRAWN + "const o=drawn(3);const b=CG(o);H27.pick('c');E55.opt.crvClean.cleantol=%s;act('Modify > Curve','Clean');E55.opt.crvClean.cleantol=.05;return %s" % (tol, '%s')
    CASES.append(('m55.crvclean.wave.tol' + tol.replace('.', '_') + '#before', 'crv', 'before:', js % 'b'))
    CASES.append(('m55.crvclean.wave.tol' + tol.replace('.', '_'), 'crv', ' crvlist pts=', js % "CG(H27.by('c'))"))
for i in ['0', '1', '17', '18']:
    CASES.append(('m55.delpt.arc.' + i, 'crv', '', "H27.P('Arc','crvlist');delCurvePoint34(H27.by('arc'),%s);return CG(H27.by('arc'))" % i))
ADD = "H27.pick('%s');act('Modify > Curve','Add-Point Tool by CVs');tmp.pts=[%s];endDraw();"
for d in ['1', '2']:
    CASES.append(('m55.delpt.deg%s.2#before' % d, 'crv', 'before:', DRAWN + "return CG(drawn(%s))" % d))
    CASES.append(('m55.delpt.deg%s.2' % d, 'crv', 'after:', DRAWN + "const o=drawn(%s);delCurvePoint34(o,2);return CG(o)" % d))
    CASES.append(('m55.addpt.deg%s' % d, 'crv', 'after:', DRAWN + "drawn(%s);" % d + ADD % ('c', '[10,0,0]') + "return CG(H27.by('c'))"))
CASES.append(('m55.addpt.arc.twice', 'crv', '', "H27.P('Arc','crvlist');" + ADD % ('arc', '[6,2,0]') + ADD % ('arc', '[8,2,0]') + "return CG(H27.by('arc'))"))
CASES.append(('m55.addpt.arc.start', 'crv', '', "H27.P('Arc','crvlist');" + ADD % ('arc', '[-2,6,0]') + "return CG(H27.by('arc'))"))
U = "act('Modify > Component > Set User Normals','%s');"
CUBE = "H27.P('Cube','polymsh');H27.pick('cube');"
CASES.append(('m55.unrm.AverageAfterInvert', 'un', '', CUBE + U % 'User' + "H27.comps('cube','polygon',[0]);" + U % 'Invert' + "H27.comps('cube','point',[0]);" + U % 'Average' + "return SMP(H27.by('cube'))"))
CASES.append(('m55.unrm.VertexAfterInvert', 'un', '', CUBE + U % 'User' + "H27.comps('cube','polygon',[0]);" + U % 'Invert' + "H27.comps('cube','point',[0]);" + U % 'Vertex' + "return SMP(H27.by('cube'))"))
CASES.append(('m55.unrm.AutoThenPolygon#mid', 'un', 'mid:', CUBE + U % 'User' + "H27.comps('cube','point',[0,1]);" + U % 'Auto' + "return SMP(H27.by('cube'))"))
CASES.append(('m55.unrm.AutoThenPolygon', 'un', 'after:', CUBE + U % 'User' + "H27.comps('cube','point',[0,1]);" + U % 'Auto' + "H27.comps('cube','point',[0]);" + U % 'Polygon' + "return SMP(H27.by('cube'))"))
CASES.append(('m55.unrm.CreateOnPoints', 'un', '', "H27.P('Cube','polymsh');H27.comps('cube','point',[0,1]);" + U % 'User' + "return SMP(H27.by('cube'))"))
CASES.append(('m55.unrm.sphere.User', 'un', '', "H27.P('Sphere','polymsh');const o=H27.by('sphere');H27.setSub(o,4,3);H27.pick('sphere');" + U % 'User' + "return SMP(H27.by('sphere'))"))
def seg(line, marker):
    if not marker: return line
    k = line.find(marker); return line[k:] if k >= 0 else None
def check(kind, line, r):
    if r is None or (isinstance(r, dict) and r.get('err')): return False, 'ours: %s' % r
    if kind == 'crv':
        P, K = crv(line)
        if len(P) != len(r['p']): return False, 'points %d, measured %d' % (len(r['p']), len(P))
        d = max(max(abs(a - b) for a, b in zip(p, q)) for p, q in zip(P, r['p']))
        kok = len(K) == len(r['k']) and all(abs(a - b) <= 1e-3 for a, b in zip(K, r['k']))
        why = ([] if d <= 1e-3 else ['max point difference %.4f' % d]) + ([] if kok else ['knots %s, measured %s' % ([round(x, 4) for x in r['k']], K)])
        return not why, '; '.join(why) or '%d control points and knots %s' % (len(P), ','.join('%g' % x for x in K))
    M = unrm(line)
    if len(M) != len(r): return False, 'ours %d elements, measured %d' % (len(r), len(M))
    bad = [i for i, (a, b) in enumerate(zip(M, r)) if max(abs(x - y) for x, y in zip(a, b)) > 1e-3]
    return not bad, ('%d of %d differ (first %d: measured %s ours %s)' % (len(bad), len(M), bad[0], M[bad[0]], [round(x, 4) for x in r[bad[0]]])) if bad else 'all %d elements' % len(M)
async def main():
    out = {}; errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(400); await pg.click('#note')
        await pg.evaluate(open(os.path.join(ROOT, 'cmp27', 'h27.js')).read())
        # sphere subdivisions as SetValue subdivu / subdivv: through the primitive's own settings when AfterImage keeps them
        await pg.evaluate("()=>{H27.setSub=(o,u,v)=>{primSet17(o,'subdivu',u);primSet17(o,'subdivv',v)}}")
        for name, kind, marker, js in CASES:
            base = name.split('#')[0]
            if not re.search(PAT, name) or base not in MEAS: continue
            try: r = await pg.evaluate('()=>{H27.reset();' + CG + SMP + js + '}')
            except Exception as e: r = {'err': str(e).split('\n')[0][:150]}
            s = seg(MEAS[base], marker)
            ok, why = check(kind, s, r) if s else (False, 'marker not found')
            if base not in out or not ok: out[base] = 'MATCH' if ok and out.get(base, 'MATCH') == 'MATCH' else 'DIFF'
            print('%-6s %-34s %s' % ('MATCH' if ok else 'DIFF', name, why[:300]))
        await b.close()
    from collections import Counter
    print('m55 tests %d: %s' % (len(out), dict(Counter(out.values()))))
    print('TOTAL %d/%d  (MATCH / compared)  page errors: %s' % (sum(v == 'MATCH' for v in out.values()), len(out), errs[:3]))
    if PAT == '.': json.dump(out, open(os.path.join(HERE, 'compare57_last.json'), 'w'), indent=0)
asyncio.run(main())
