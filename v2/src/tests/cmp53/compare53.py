#!/usr/bin/env python3
"""compare53.py: the m51.* tests (golden/tests16.txt, measured in golden/softimage-results21.txt) against AfterImage.
Classes as compare41.py (whose parse / cmpgeo it reuses): MATCH / DIFF / NOCHANGE (the measured command left the printed result unchanged
and AfterImage too: proves nothing) / UNMEASURABLE (Softimage refused the scripted command or the test did not produce the result; reason given) /
N.A. (nothing in AfterImage can be compared; reason given).
Usage: compare53.py [file:///...html] [regex] [-v]   (default build: $AI_OUT or /home/claude/afterimage.html)"""
import re, os, sys, json, asyncio
from collections import Counter
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, os.path.join(ROOT, 'cmp41')); sys.path.insert(0, os.path.join(ROOT, 'cmp27')); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(ROOT, 'cmp51'))
src = open(os.path.join(ROOT, 'cmp41', 'compare41.py')).read(); src = src[:src.index('import cases41')]
argv = sys.argv; sys.argv = [argv[0]] + [a for a in argv[1:] if a.startswith('file:')]; ns = {'__file__': os.path.join(ROOT, 'cmp41', 'compare41.py')}; exec(src, ns); sys.argv = argv
parse, cmpgeo, HTML = ns['parse'], ns['cmpgeo'], ns['HTML']
if len(sys.argv) > 1 and sys.argv[1].startswith('file:'): sys.argv.pop(1)
PAT = ([a for a in sys.argv[1:] if not a.startswith('-')] + ['.'])[0]; VERB = '-v' in sys.argv
L = {}
for l in open(os.path.join(ROOT, 'golden', 'softimage-results21.txt')):
    if '\t' in l:
        n, r = l.rstrip('\r\n').split('\t', 1); L[n] = r
import cases53 as cases51

async def main():
    res = {}
    H = ''.join(open(os.path.join(ROOT, *p)).read() for p in (('cmp27', 'h27.js'), ('cmp41', 'h41.js'), ('cmp51', 'h51.js')))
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
            if k % 20 == 0: await fresh()
            try: return await pg.evaluate(js)
            except Exception as e:
                await fresh(); return {'err': str(e).split('\n')[0][:150]}
        for name, js, marker, idx in cases51.GEO:
            base = name.split('#')[0]
            if not re.search(PAT, name): continue
            if base not in L: res.setdefault(base, []).append((False, 'no measured line')); continue
            m = parse(L[base], marker, idx)
            if m is None: res.setdefault(base, []).append((False, 'no measured geometry after %r' % marker)); continue
            r = await ev("()=>H27.run(()=>{" + js + "})")
            ok, t = cmpgeo(m, r)
            if ok and isinstance(r, dict) and r.get('pre') and cmpgeo(m, r['pre'])[0] and not cases51.NOPRE.get(base): ok, t = 'same', t + ' (measured: unchanged; ours too)'
            res.setdefault(base, []).append((ok, ('[' + name.split('#')[1] + '] ' if '#' in name else '') + t))
        for name, js, check in cases51.CASES:
            base = name.split('#')[0]
            if not re.search(PAT, name): continue
            r = await ev("()=>H27.run(()=>{" + js + "})")
            try: ok, t = check(L[base], r)
            except Exception as e: ok, t = False, 'compare error %s; ours %s' % (e, json.dumps(r)[:300])
            res.setdefault(base, []).append((ok, ('[' + name.split('#')[1] + '] ' if '#' in name else '') + t))
        await b.close()
    cls = {}
    for n in [n for n in L if n.startswith('m51.')]:
        if not re.search(PAT, n): continue
        if n in res:
            ok = all(o for o, _ in res[n]); cls[n] = ('NOCHANGE' if all(o == 'same' for o, _ in res[n]) else 'MATCH') if ok else 'DIFF'
            txt = ' | '.join(t for _, t in res[n])
        elif n in cases51.UNM:
            cls[n] = 'UNMEASURABLE'; txt = cases51.UNM[n]
        elif n in cases51.NA:
            cls[n] = 'N.A.'; txt = cases51.NA[n]
        else:
            cls[n] = 'NOT-LISTED'; txt = ''
        print('%-12s %s  %s' % (cls[n], n, txt if VERB or cls[n] != 'MATCH' else txt[:200]))
    c = Counter(cls.values())
    print('m51 tests %d: %s' % (sum(c.values()), dict(c)))
    print('TOTAL %d/%d  (MATCH / compared)  page errors: %s' % (c['MATCH'], c['MATCH'] + c['DIFF'], errs[:3]))
    if PAT == '.': json.dump(cls, open(os.path.join(HERE, 'compare53_last.json'), 'w'), indent=0)
asyncio.run(main())
