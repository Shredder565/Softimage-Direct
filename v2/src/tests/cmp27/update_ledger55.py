#!/usr/bin/env python3
"""update_ledger55.py: re-class the Model ledger entries touched by round 55 (workspace a55, engine55.js: user normals per sample; knot-level curve edits).
Start: cmp27/model_ledger.json as merged after round 53 (245 MATCHED / 83 DIFFERENT / 43 UNMEASURED-BUILT / 7 RECORDED-ONLY / 21 N.A.).
Tests of an entry: its own m27 tests (the ledger's 'tests' field), results from compare27 re-run on the a55 build (suite_src/cmp27/compare27_last.json).
Rule as before: any DIFF -> DIFFERENT; else any MATCH -> MATCHED; otherwise the class stays.
Usage: update_ledger55.py   (writes /home/claude/work/a55/ledger/model_ledger.json / .md)"""
import json, re, os
from collections import Counter
A = '/home/claude/work/a55'; SRC = A + '/src'
J = json.load(open(SRC + '/cmp27/model_ledger.json')); R27 = json.load(open(A + '/suite_src/cmp27/compare27_last.json'))
KEYS = ['m27.unrm.', 'm27.crvmod.AddPointBy', 'm27.crvmod.DeletePoint', 'm27.crvmod.RemoveKnots', 'm27.crvmod.Clean', 'm27.srfmod.Clean']
before = Counter(r['category'] for r in J['rows']); changed = []; touched = []
for i, r in enumerate(J['rows']):
    ts = [x.strip() for x in str(r.get('tests') or '').replace(';', ',').split(',') if x.strip()]
    ts = [x for x in ts if any(x.startswith(k) for k in KEYS) and x in R27]
    if not ts: continue
    touched.append(i); c0 = r['category']; vals = [R27[x] for x in ts]
    c = 'DIFFERENT' if 'DIFF' in vals else 'MATCHED' if 'MATCH' in vals else c0
    r['evidence'] = re.sub(r' \| round 55 \(a55\):.*$', '', r['evidence']) + ' | round 55 (a55, engine55.js; compare27 re-run): ' + ', '.join('%s %s' % (x.replace('m27.', ''), R27[x]) for x in ts)
    if c != c0: changed.append((i, r['entry'], c0, c))
    r['category'] = c
after = Counter(r['category'] for r in J['rows'])
J['totals_round53'] = dict(before); J['totals'] = dict(after)
os.makedirs(A + '/ledger', exist_ok=True)
json.dump(J, open(A + '/ledger/model_ledger.json', 'w'), indent=1)
md = open(SRC + '/cmp27/model_ledger.md').read()
tab = '| class | before round 55 (as merged) | round 55 (a55: engine55.js) |\n|---|---|---|\n'
for k in ['MATCHED', 'DIFFERENT', 'UNMEASURED-BUILT', 'RECORDED-ONLY', 'NOT-APPLICABLE']: tab += '| %s | %s | %s |\n' % (k, before.get(k, 0), after.get(k, 0))
tab += '| total | %d | %d |\n' % (sum(before.values()), sum(after.values()))
md = re.sub(r'## Totals\n\n.*?\n\n## Entries', '## Totals\n\n' + tab + '\nRound 55 (workspace a55): user normals kept per sample and knot-level curve edits (engine55.js), compared by '
            'cmp27/compare27.py; entries re-classed by update_ledger55.py. Earlier rounds: model_ledger.json totals_round*.\n\n## Entries', md, flags=re.S)
lines = md.split('\n'); rows = J['rows']; k = 0
for i, l in enumerate(lines):
    if re.match(r'\| \d+ \|', l):
        cells = l.split(' | '); r = rows[k]; k += 1; cells[4] = r['category']; cells[5] = r['evidence'].replace('|', '/').replace('\n', ' '); lines[i] = ' | '.join(cells)
open(A + '/ledger/model_ledger.md', 'w').write('\n'.join(lines))
print('before', dict(before)); print('after ', dict(after))
for e in changed: print('  %d %s: %s -> %s' % e)
for i in touched: print('  %d %s: %s' % (i, rows[i]['entry'], rows[i]['category']))
