#!/usr/bin/env python3
"""compare65.py: the m63.* tests (golden/tests26.txt, measured in golden/softimage-results26.txt) against AfterImage.
MATCH = every compared value within 0.001 (points in the same order); DIFF otherwise; NOCHANGE = Softimage left the printed result as it was before
the command and AfterImage too (agrees, proves nothing); N.A. = nothing comparable in AfterImage (reason given).
'#suffix' cases compare a second item of the same test and count with that test.
Usage: compare65.py [file:///...html] [regex] [-v]   (default build: $AI_OUT or /home/claude/afterimage.html)"""
import re, os, sys, json, asyncio
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); sys.path.insert(0, HERE)
HTML = 'file://' + os.environ.get('AI_OUT', '/home/claude/afterimage.html')
if len(sys.argv) > 1 and sys.argv[1].startswith('file:'): HTML = sys.argv.pop(1)
PAT = ([a for a in sys.argv[1:] if not a.startswith('-')] + ['.'])[0]; VERB = '-v' in sys.argv
L = {}
for l in open(os.path.join(ROOT, 'golden', 'softimage-results26.txt')):
    if '\t' in l: n, r = l.rstrip('\n').split('\t', 1); L[n] = r
from cases65 import CASES, NA
async def main():
    cls = {}; errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1400, 'height': 900}); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(400); await pg.click('#note')
        await pg.evaluate(open(os.path.join(ROOT, 'cmp27', 'h27.js')).read()); await pg.evaluate(open(os.path.join(ROOT, 'cmp41', 'h41.js')).read())
        for name, js, chk in CASES:
            if not re.search(PAT, name): continue
            base = name.split('#')[0]
            if base not in L: print('%-12s %s  not in results26' % ('UNMEASURED', name)); continue
            try: r = await pg.evaluate("()=>H27.run(()=>{" + js + "})")
            except Exception as e: r = {'err': str(e)[:300]}
            try: st, msg = chk(L[base], r)
            except Exception as e: st, msg = False, 'check failed: %s / ours %s' % (e, str(r)[:200])
            c = 'NOCHANGE' if st == 'same' else 'MATCH' if st else 'DIFF'
            cls[base] = 'DIFF' if 'DIFF' in (c, cls.get(base)) else c if base not in cls else cls[base]
            print('%-12s %-34s %s' % (c, name, msg if (VERB or c != 'MATCH') else msg[:150]))
        await b.close()
    for n, why in NA.items():
        if re.search(PAT, n): cls[n] = 'N.A.'; print('%-12s %-34s %s' % ('N.A.', n, why))
    from collections import Counter
    c = Counter(cls.values()); print('m63 tests %d: %s' % (len(cls), dict(c)))
    print('TOTAL %d/%d  (MATCH / compared)  page errors: %s' % (c['MATCH'], c['MATCH'] + c['DIFF'], errs[:3]))
    if PAT == '.': json.dump(cls, open(os.path.join(HERE, 'compare65_last.json'), 'w'), indent=0)
asyncio.run(main())
