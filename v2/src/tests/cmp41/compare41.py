#!/usr/bin/env python3
"""compare41.py: the m10.* tests (golden/tests10.txt, measured in golden/softimage-results10.txt) against AfterImage.
Every m10 test gets one line, classified as compare27.py does:
  MATCH / DIFF   the scene of the test rebuilt in AfterImage (cmp41/cases41.py) and compared;
  UNMEASURABLE   Softimage refused the scripted command, crashed, or the test was not run (reason given);
  NOCHANGE       Softimage's scripted command left the printed result unchanged, and AfterImage too (agrees, proves nothing; not counted as MATCH);
  N.A.           AfterImage has no counterpart that can be compared (reason given).
Geometry: MATCH = same point count, polygon count and every point within 0.001 in the same order (curves and NURBS surfaces on their
control points, meshes on their points after the deformer stack); polygon lists reported F=same / F=same-set / F=different (different = DIFF).
'#suffix' cases compare a second item of the same test and count with that test.
Usage: compare41.py [file:///...html] [regex] [-v]"""
import re, os, sys, json, asyncio
from collections import Counter
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
HTML = 'file://' + os.environ.get('AI_OUT', '/home/claude/afterimage.html'); G = os.path.join(os.path.dirname(HERE), 'golden') + '/'
if len(sys.argv) > 1 and sys.argv[1].startswith('file:'): HTML = sys.argv.pop(1)
PAT = ([a for a in sys.argv[1:] if not a.startswith('-')] + ['.'])[0]; VERB = '-v' in sys.argv
R10 = 'softimage-results10.txt'

def lines(file):
    d = {}
    for l in open(G + file):
        if '\t' in l:
            n, r = l.rstrip('\n').split('\t', 1); d[n] = r
    return d
GEORE = re.compile(r'(polymsh|crvlist|surfmsh|pointcloud) pts=(\d+)(?: polys=(\d+))?')
def parse(r, marker='', idx=0):
    if marker:
        k = r.find(marker)
        if k < 0: return None
        r = r[k + len(marker):]
    ms = list(GEORE.finditer(r))
    if len(ms) <= idx: return None
    m = ms[idx]; seg = r[m.start():(ms[idx + 1].start() if idx + 1 < len(ms) else len(r))]
    mp = re.search(r' P=([^ ]*)', seg)
    P = [[float(x) for x in p.split(',')] for p in mp.group(1).split(';') if p.count(',') == 2] if mp else []
    F = None; mf = re.search(r' F=([\d,]*)', seg)
    if mf:
        a = [int(x) for x in mf.group(1).split(',') if x]; F = []; i = 0
        while i < len(a): F.append(a[i + 1:i + 1 + a[i]]); i += a[i] + 1
    # curve knots printed by GEO / CRV27 right after P: ";k0,k1,...,)"
    K = None
    if mp:
        tail = seg[mp.end(1):]
        mk = re.match(r'([-\d.,E]+),\)', mp.group(1).split(';')[-1] + tail[:0]) if False else None
        lastp = mp.group(1).split(';')[-1]
        if lastp.count(',') != 2 and re.match(r'^[-\d.,E]+\)$', lastp):
            K = [float(x) for x in lastp.rstrip(')').split(',') if x != '']
    U = V = None
    mu = re.search(r'uknots=([-\d.,E]*)', seg); mv = re.search(r'vknots=([-\d.,E]*)', seg)
    if mu: U = [float(x) for x in mu.group(1).split(',') if x]
    if mv: V = [float(x) for x in mv.group(1).split(',') if x]
    return dict(kind=m.group(1), pts=int(m.group(2)), polys=int(m.group(3)) if m.group(3) else None, P=P, F=F, K=K, U=U, V=V)
canon = lambda l: tuple(l[l.index(min(l)):] + l[:l.index(min(l))]) if l else ()
def cmpgeo(m, r, order=True):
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
    if not why and m.get('K') is not None and r.get('closed') is not None and r.get('deg') != 2:
        mc = len(m['K']) == m['pts'] + 1
        if mc != bool(r['closed']): why.append('measured %s, ours %s' % ('closed' if mc else 'open', 'closed' if r['closed'] else 'open'))
        elif mc: fn += ' closed'
    for key, rk, nm in (('K', 'k', 'knots'), ('U', 'ku', 'u knots'), ('V', 'kv', 'v knots')):
        if not why and m.get(key) is not None and r.get(rk) is not None:
            a, b = m[key], r[rk]
            if len(a) != len(b) or any(abs(x - y) > 1e-3 for x, y in zip(a, b)):
                why.append('%s measured %s ours %s' % (nm, a, [round(x, 4) for x in b]))
            else: fn += ' ' + nm
    return (not why), (fn.strip() if not why else '; '.join(why))

import cases41

async def main():
    L = lines(R10); res = {}
    H = open(os.path.join(os.path.dirname(HERE), 'cmp27', 'h27.js')).read() + open(os.path.join(HERE, 'h41.js')).read()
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
        for name, js, marker, idx in cases41.GEO:
            base = name.split('#')[0]
            if not re.search(PAT, name): continue
            if base not in L: res.setdefault(base, []).append((False, 'no measured line')); continue
            m = parse(L[base], marker, idx)
            if m is None: res.setdefault(base, []).append((False, 'no measured geometry after %r' % marker)); continue
            r = await ev("()=>H27.run(()=>{" + js + "})")
            ok, t = cmpgeo(m, r)
            if ok and isinstance(r, dict) and r.get('pre') and cmpgeo(m, r['pre'])[0] and not cases41.NOPRE.get(base): ok, t = 'same', t + ' (measured: the command left it unchanged; ours too)'
            res.setdefault(base, []).append((ok, ('[' + name.split('#')[1] + '] ' if '#' in name else '') + t))
        for name, js, check in cases41.CASES:
            base = name.split('#')[0]
            if not re.search(PAT, name): continue
            r = await ev("()=>H27.run(()=>{" + js + "})")
            try: ok, t = check(L[base], r)
            except Exception as e: ok, t = False, 'compare error %s; ours %s' % (e, json.dumps(r)[:200])
            res.setdefault(base, []).append((ok, ('[' + name.split('#')[1] + '] ' if '#' in name else '') + t))
        await b.close()
    cls = {}
    for n in [n for n in L if n.startswith('m10.')]:
        if not re.search(PAT, n): continue
        if n in res:
            ok = all(o for o, _ in res[n]); cls[n] = ('NOCHANGE' if all(o == 'same' for o, _ in res[n]) else 'MATCH') if ok else 'DIFF'
            txt = ' | '.join(t for _, t in res[n])
        elif L[n].startswith('ERROR'):
            cls[n] = 'UNMEASURABLE'; txt = L[n][:120]
        elif n in cases41.UNMEASURABLE:
            cls[n] = 'UNMEASURABLE'; txt = cases41.UNMEASURABLE[n]
        elif n in cases41.NA:
            cls[n] = 'N.A.'; txt = cases41.NA[n]
        else:
            cls[n] = 'NOT-LISTED'; txt = ''
        print('%-12s %s  %s' % (cls[n], n, txt if VERB or cls[n] != 'MATCH' else txt[:160]))
    c = Counter(cls.values())
    print('m10 tests %d: %s' % (sum(c.values()), dict(c)))
    print('TOTAL %d/%d  (MATCH / compared)  page errors: %s' % (c['MATCH'], c['MATCH'] + c['DIFF'], errs[:3]))
    if PAT == '.': json.dump(cls, open(os.path.join(HERE, 'compare41_last.json'), 'w'), indent=0)
asyncio.run(main())
