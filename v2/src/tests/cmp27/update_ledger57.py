#!/usr/bin/env python3
"""update_ledger57.py: re-class the Model ledger entries touched by round 57 (workspace a57, engine57.js; the m55 tests of softimage-results23).
Start: cmp27/model_ledger.json as merged after round 55/56 (260 MATCHED / 68 DIFFERENT / 43 UNMEASURED-BUILT / 7 RECORDED-ONLY / 21 N.A.).
Tests of an entry: its own m27 tests (results: compare27 re-run on the a57 build) plus the m55 tests listed in MAP57 (results: cmp57/compare57.py).
Rule as before: any DIFF -> DIFFERENT; else any MATCH -> MATCHED; otherwise the class stays.
Usage: update_ledger57.py   (writes /home/claude/work/a57/ledger/model_ledger.json / .md)"""
import json, re
from collections import Counter
A = '/home/claude/work/a57'; SRC = A + '/src'
J = json.load(open(SRC + '/cmp27/model_ledger.json'))
R27 = json.load(open(A + '/suite_src/cmp27/compare27_last.json')); R57 = json.load(open(A + '/suite_src/cmp57/compare57_last.json'))
P = lambda pre: sorted(k for k in R57 if k.startswith('m55.' + pre))
MAP57 = {'Modify > Curve > Clean': P('crvclean.'), 'Modify > Curve > Delete Point Tool': P('delpt.'), 'Modify > Curve > Add-Point Tool by CVs': P('addpt.'),
         'Modify > Component > Set User Normals > User': ['m55.unrm.CreateOnPoints', 'm55.unrm.sphere.User'],
         'Modify > Component > Set User Normals > Average': ['m55.unrm.AverageAfterInvert'], 'Modify > Component > Set User Normals > Vertex': ['m55.unrm.VertexAfterInvert'],
         'Modify > Component > Set User Normals > Polygon': ['m55.unrm.AutoThenPolygon'], 'Modify > Component > Set User Normals > Auto': ['m55.unrm.AutoThenPolygon']}
before = Counter(r['category'] for r in J['rows']); changed = []; touched = []
for i, r in enumerate(J['rows']):
    if r['entry'] not in MAP57: continue
    t27 = [x.strip() for x in str(r.get('tests') or '').replace(';', ',').split(',') if x.strip().startswith('m27.') and x.strip() in R27]
    t55 = MAP57[r['entry']]; touched.append(i); c0 = r['category']
    vals = [R27[x] for x in t27] + [R57[x] for x in t55]
    c = 'DIFFERENT' if 'DIFF' in vals else 'MATCHED' if 'MATCH' in vals else c0
    r['evidence'] = re.sub(r' \| round 57 \(a57\):.*$', '', r['evidence']) + ' | round 57 (a57, engine57.js; softimage-results23 via cmp57/compare57.py, compare27 re-run): ' + ', '.join(
        ['%s %s' % (x.replace('m27.', 'm27:'), R27[x]) for x in t27] + ['%s %s' % (x.replace('m55.', 'm55:'), R57[x]) for x in t55])
    r['tests'] = (str(r.get('tests') or '') + ('; ' + ', '.join(t55) if t55 else '')).strip('; ')
    if c != c0: changed.append((i, r['entry'], c0, c))
    r['category'] = c
after = Counter(r['category'] for r in J['rows'])
J['totals_round56'] = dict(before); J['totals'] = dict(after)
json.dump(J, open(A + '/ledger/model_ledger.json', 'w'), indent=1)
md = open(SRC + '/cmp27/model_ledger.md').read()
tab = '| class | before round 57 (as merged) | round 57 (a57: engine57.js, m55 tests) |\n|---|---|---|\n'
for k in ['MATCHED', 'DIFFERENT', 'UNMEASURED-BUILT', 'RECORDED-ONLY', 'NOT-APPLICABLE']: tab += '| %s | %s | %s |\n' % (k, before.get(k, 0), after.get(k, 0))
tab += '| total | %d | %d |\n' % (sum(before.values()), sum(after.values()))
md = re.sub(r'## Totals\n\n.*?\n\n## Entries', '## Totals\n\n' + tab + '\nRound 57 (workspace a57): the m55 follow-up tests (softimage-results23) compared by cmp57/compare57.py and engine57.js '
            '(Curve Clean, Delete / Add Point, user normals); entries re-classed by update_ledger57.py. Earlier rounds: model_ledger.json totals_round*.\n\n## Entries', md, flags=re.S)
lines = md.split('\n'); rows = J['rows']; k = 0
for i, l in enumerate(lines):
    if re.match(r'\| \d+ \|', l):
        cells = l.split(' | '); r = rows[k]; k += 1; cells[4] = r['category']; cells[5] = r['evidence'].replace('|', '/').replace('\n', ' '); lines[i] = ' | '.join(cells)
open(A + '/ledger/model_ledger.md', 'w').write('\n'.join(lines))
print('before', dict(before)); print('after ', dict(after))
for e in changed: print('  %d %s: %s -> %s' % e)
for i in touched: print('  %d %s: %s' % (i, rows[i]['entry'], rows[i]['category']))
