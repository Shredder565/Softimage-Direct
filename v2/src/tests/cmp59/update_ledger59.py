#!/usr/bin/env python3
"""update_ledger59.py: re-describe the six Boolean entries of the Model ledger after round 59 (workspace a59, engine59.js).
Start: the CURRENT /home/claude/preview-src/cmp27/model_ledger.json / .md (read only).
Evidence: compare27 re-run on the a59 build (suite_src/cmp27/compare27_last.json) and compare59.py (point set and polygon set, numbering apart; also the
three older Softimage measurements in softimage-direct data/dump/si_boolean_mesh_golden.json).
Class rule as before: any compare27 DIFF -> DIFFERENT. compare27 needs the same numbering, which engine59 does not reproduce, so the six stay DIFFERENT;
the evidence says what now matches.
Usage: update_ledger59.py [compare59 output file]   (writes /home/claude/work/a59/ledger/model_ledger.json / .md)"""
import json, re, sys, os
from collections import Counter
A = '/home/claude/work/a59'; L = '/home/claude/preview-src/cmp27'
J = json.load(open(L + '/model_ledger.json'))
R27 = json.load(open(A + '/suite_src/cmp27/compare27_last.json'))
C59 = {}
for line in open(sys.argv[1] if len(sys.argv) > 1 else A + '/compare59_last.txt'):
    m = re.match(r'(\w+)\s+(\S+)\s+ours (\d+)/(\d+) measured (\d+)/(\d+)', line)
    if m: C59[m.group(2)] = m.groups()
OURS = {'Difference': (44, 38), 'Intersect': (38, 35), 'Union': (57, 52)}
before = Counter(r['category'] for r in J['rows']); changed = []; touched = []
for i, r in enumerate(J['rows']):
    m = re.match(r'(Create|Modify) > Poly\. Mesh > Boolean > (Union|Difference|Intersect)$', r['entry'])
    if not m: continue
    touched.append(i); kind = m.group(2); gen = m.group(1) == 'Create'; t = 'm27.%s.Boolean.%s' % ('gen' if gen else 'poly', kind)
    c0 = r['category']; v27 = R27.get(t); c59 = C59.get(t)
    old = C59.get('old.si_boolean_mesh_golden.poly.Boolean.' + kind)
    p, f = OURS[kind]
    r['afterimage'] = ('live; new polymsh polymsh (%dpts/%df); selection cube,sphere->polymsh / says: Boolean %s of cube and sphere made polymsh (%d points, %d polygons; the originals are kept)' % (p, f, kind.lower(), p, f)
                       if gen else 'live; geometry cube 8/6->%d/%d; selection cube,sphere->cube / says: Boolean %s applied to cube (sphere is hidden): %d points, %d polygons' % (p, f, kind.lower(), p, f))
    ev = re.sub(r' \| round 59 \(a59\):.*$', '', r['evidence'])
    ev += (' | round 59 (a59, engine59.js: polygons cut along the other mesh, one polygon per region, kept by inside/outside): compare27 %s (numbering only: '
           'same point count, polygon count, point positions and polygons, other order); compare59 %s%s' % (
               v27, ('%s %s/%s' % (c59[0], c59[2], c59[3])) if c59 else 'not run',
               ('; old si_boolean_mesh_golden (sphere at x 1.5, holed face) %s' % old[0]) if (old and not gen) else ''))
    r['evidence'] = ev
    c = 'DIFFERENT' if v27 == 'DIFF' else 'MATCHED' if v27 == 'MATCH' else c0
    if c != c0: changed.append((i, r['entry'], c0, c))
    r['category'] = c
after = Counter(r['category'] for r in J['rows'])
J['totals_round57'] = dict(before); J['totals'] = dict(after)
os.makedirs(A + '/ledger', exist_ok=True)
json.dump(J, open(A + '/ledger/model_ledger.json', 'w'), indent=1)
md = open(L + '/model_ledger.md').read()
tab = '| class | before round 59 (as merged) | round 59 (a59: engine59.js, Boolean) |\n|---|---|---|\n'
for k in ['MATCHED', 'DIFFERENT', 'UNMEASURED-BUILT', 'RECORDED-ONLY', 'NOT-APPLICABLE']: tab += '| %s | %s | %s |\n' % (k, before.get(k, 0), after.get(k, 0))
tab += '| total | %d | %d |\n' % (sum(before.values()), sum(after.values()))
md = re.sub(r'## Totals\n\n.*?\n\n## Entries', '## Totals\n\n' + tab + '\nRound 59 (workspace a59): Boolean Union / Difference / Intersect rebuilt (engine59.js); the six entries now give Softimage\'s points and polygons '
            'but not its numbering, so compare27 still says DIFF (update_ledger59.py). Earlier rounds: model_ledger.json totals_round*.\n\n## Entries', md, flags=re.S)
lines = md.split('\n'); rows = J['rows']; k = 0
for i, l in enumerate(lines):
    if re.match(r'\| \d+ \|', l):
        cells = l.split(' | '); r = rows[k]; k += 1
        if k - 1 in touched: cells[3] = r['afterimage'].replace('|', '/'); cells[4] = r['category']; cells[5] = r['evidence'].replace('|', '/').replace('\n', ' '); lines[i] = ' | '.join(cells)
open(A + '/ledger/model_ledger.md', 'w').write('\n'.join(lines))
print('before', dict(before)); print('after ', dict(after))
for e in changed: print('  %d %s: %s -> %s' % e)
for i in touched: print('  %d %s: %s | %s' % (i, rows[i]['entry'], rows[i]['category'], rows[i]['evidence'][-260:]))
