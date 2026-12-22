#!/usr/bin/env python3
"""update_ledger61.py: add the round-61 evidence (engine61.js, the m59 Boolean measurements of softimage-results24) to the six Boolean entries.
Start: the CURRENT /home/claude/preview-src/cmp27/model_ledger.json / .md (read only).
Evidence: compare27 re-run on the a61 build (a61/suite_src/cmp27/compare27_last.json) and cmp61/compare61.py output (a61/compare61_last.txt).
Class rule as before: any compare27 DIFF -> DIFFERENT (compare27 needs Softimage's numbering, which is still not reproduced).
Usage: update_ledger61.py   (writes /home/claude/work/a61/ledger/model_ledger.json / .md)"""
import json, re, os
from collections import Counter
A = '/home/claude/work/a61'; L = '/home/claude/preview-src/cmp27'
J = json.load(open(L + '/model_ledger.json'))
R27 = json.load(open(A + '/suite_src/cmp27/compare27_last.json'))
C61 = {}; TOT = ''
for line in open(A + '/compare61_last.txt'):
    m = re.match(r'(\w+)\s+(\S+)\s+ours (\d+)/(\d+) measured (\d+)/(\d+)', line)
    if m: C61[m.group(2)] = m.group(1)
    if line.startswith('TOTAL'): TOT = line.strip()
fam = lambda gen: [k for k in C61 if k.startswith('m59.gen.' if gen else 'm59.') and (gen or not k.startswith('m59.gen.'))]
before = Counter(r['category'] for r in J['rows']); changed = []; touched = []
for i, r in enumerate(J['rows']):
    m = re.match(r'(Create|Modify) > Poly\. Mesh > Boolean > (Union|Difference|Intersect)$', r['entry'])
    if not m: continue
    touched.append(i); kind = m.group(2); gen = m.group(1) == 'Create'
    t = 'm27.%s.Boolean.%s' % ('gen' if gen else 'poly', kind); c0 = r['category']; v27 = R27.get(t)
    mine = [k for k in fam(gen) if k.endswith('.' + kind)]
    lv = Counter(C61[k] for k in mine)
    if not gen:
        r['afterimage'] = r['afterimage'].replace('(sphere is hidden)', '(sphere is kept)')
    ev = re.sub(r' \| round 61 \(a61\):.*$', '', r['evidence'])
    ev += (' | round 61 (a61, engine61.js; m59 tests of softimage-results24 via cmp61/compare61.py): compare27 %s; m59 %s tests: %s '
           '(POLYS = same points and polygons, other numbering; CORNERS = also same start corners; ORDER = same numbering)%s' % (
               v27, kind, ', '.join('%s %s' % (k.replace('m59.', 'm59:'), C61[k]) for k in sorted(mine)),
               '; second object stays visible (measured), as now in AfterImage; result in the first object\'s local space, its transform kept (m59.xf)' if not gen else
               '; new object polymsh at the origin in world space, both inputs stay visible (measured)'))
    r['evidence'] = ev
    r['tests'] = (str(r.get('tests') or '') + '; ' + ', '.join(sorted(mine))).strip('; ')
    c = 'DIFFERENT' if v27 == 'DIFF' else 'MATCHED' if v27 == 'MATCH' else c0
    if c != c0: changed.append((i, r['entry'], c0, c))
    r['category'] = c
after = Counter(r['category'] for r in J['rows'])
J['totals_round59'] = dict(before); J['totals'] = dict(after)
os.makedirs(A + '/ledger', exist_ok=True)
json.dump(J, open(A + '/ledger/model_ledger.json', 'w'), indent=1)
md = open(L + '/model_ledger.md').read()
tab = '| class | before round 61 (as merged) | round 61 (a61: engine61.js, Boolean follow-up) |\n|---|---|---|\n'
for k in ['MATCHED', 'DIFFERENT', 'UNMEASURED-BUILT', 'RECORDED-ONLY', 'NOT-APPLICABLE']: tab += '| %s | %s | %s |\n' % (k, before.get(k, 0), after.get(k, 0))
tab += '| total | %d | %d |\n' % (sum(before.values()), sum(after.values()))
md = re.sub(r'## Totals\n\n.*?\n\n## Entries', '## Totals\n\n' + tab + '\nRound 61 (workspace a61): Boolean follow-up from the m59 tests (engine61.js): open-mesh sides, re-joined pieces, '
            'empty results, second object kept visible. Points and polygons now agree on every measured Boolean case, numbering does not, so compare27 '
            'still says DIFF (update_ledger61.py; ' + TOT.replace('|', '/') + '). Earlier rounds: model_ledger.json totals_round*.\n\n## Entries', md, flags=re.S)
lines = md.split('\n'); rows = J['rows']; k = 0
for i, l in enumerate(lines):
    if re.match(r'\| \d+ \|', l):
        cells = l.split(' | '); r = rows[k]; k += 1
        if k - 1 in touched: cells[3] = r['afterimage'].replace('|', '/'); cells[4] = r['category']; cells[5] = r['evidence'].replace('|', '/').replace('\n', ' '); lines[i] = ' | '.join(cells)
open(A + '/ledger/model_ledger.md', 'w').write('\n'.join(lines))
print('before', dict(before)); print('after ', dict(after))
for e in changed: print('  %d %s: %s -> %s' % e)
for i in touched: print('  %d %s: %s | %s' % (i, rows[i]['entry'], rows[i]['category'], rows[i]['evidence'][-300:]))
