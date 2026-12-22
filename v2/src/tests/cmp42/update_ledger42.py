#!/usr/bin/env python3
"""update_ledger42.py: re-class the Model ledger entries that the m39 follow-up tests (softimage-results11, cmp42/compare42.py) cover.
Start: cmp27/model_ledger.json / .md as merged after round 41 (191 MATCHED). Rule as before: a DIFF (m39 or m27 test of the entry) makes the
entry DIFFERENT; MATCHes with no DIFF make it MATCHED. Writes the ledger in place; prints what changed."""
import json, re, os
H = os.path.dirname(os.path.abspath(__file__)); L27 = os.path.join(os.path.dirname(H), 'cmp27')
J = json.load(open(os.path.join(L27, 'model_ledger.json')))
R42 = json.load(open(os.path.join(H, 'compare42_last.json'))); R27 = json.load(open(os.path.join(L27, 'compare27_last.json')))
MAP = {'Create > Poly. Mesh > Curves To Mesh': ['m39.ctm.radius', 'm39.ctm.moved'],
       'Create > Model > New Model': ['m39.model.place'],
       'Modify > Poly. Mesh > Disconnect Components': [k for k in R42 if k.startswith('m39.disconnect.')],
       'Modify > Poly. Mesh > Duplicate Polygons': [k for k in R42 if k.startswith('m39.duplicate.')],
       'Modify > Poly. Mesh > Apply Thickness': ['m39.thick.grid2', 'm39.thick.cube'],
       'Modify > Poly. Mesh > Extrude Along Curve': ['m39.extrude.arc'],
       'Modify > Deform > Cluster Center': ['m39.clsctr.edge'],
       'Create > Skeleton > Duplicate Symmetry': ['m39.symm.bone']}
from collections import Counter
before = Counter(r['category'] for r in J['rows']); changed = []
for r in J['rows']:
    if r['entry'] not in MAP: continue
    st = {t: R42[t] for t in MAP[r['entry']] if t in R42}
    m27 = {t: v for t, v in R27.items() if t.startswith('m27.') and any(t.startswith(x.split('/')[0].split('(')[0].rstrip('.')) for x in re.split(r'[;,]\s*', str(r.get('tests') or '')) if x.startswith('m27.'))}
    allv = list(st.values()) + list(m27.values()); c0 = r['category']
    c = 'DIFFERENT' if 'DIFF' in allv else ('MATCHED' if 'MATCH' in allv else c0)
    r['evidence'] = re.sub(r' \| round 42 \(a42\):.*$', '', r['evidence']) + ' | round 42 (a42, softimage-results11 via cmp42/compare42.py): ' + ', '.join('%s %s' % (t.replace('m39.', ''), v) for t, v in st.items())
    r['tests'] = (str(r.get('tests') or '') + '; ' + ', '.join(st)).strip('; ')
    if c != c0: changed.append((r['entry'], c0, c))
    r['category'] = c
after = Counter(r['category'] for r in J['rows'])
J['totals_round41'] = J.get('totals_round41') or J['totals']; J['totals'] = dict(after)
json.dump(J, open(os.path.join(L27, 'model_ledger.json'), 'w'), indent=1)
md = open(os.path.join(L27, 'model_ledger.md')).read()
order = ['MATCHED', 'DIFFERENT', 'UNMEASURED-BUILT', 'RECORDED-ONLY', 'NOT-APPLICABLE']
tab = '| class | before round 42 (as merged after round 41) | round 42 (a42: m39 follow-up tests) |\n|---|---|---|\n'
for k in order: tab += '| %s | %s | %s |\n' % (k, before.get(k, 0), after.get(k, 0))
tab += '| total | %d | %d |\n' % (sum(before.values()), sum(after.values()))
md = re.sub(r'## Totals\n\n.*?\n\n## Entries', '## Totals\n\n' + tab + '\nRound 42 (workspace a42): the m39 follow-up tests (softimage-results11) compared by cmp42/compare42.py; entries they cover re-classed by '
            'cmp42/update_ledger42.py (a DIFF of the entry makes it DIFFERENT, MATCHes alone MATCHED). Earlier rounds: see model_ledger.json totals_round33/39/41.\n\n## Entries', md, flags=re.S)
lines = md.split('\n'); rows = J['rows']; k = 0
for i, l in enumerate(lines):
    if re.match(r'\| \d+ \|', l):
        cells = l.split(' | '); r = rows[k]; k += 1
        cells[4] = r['category']; cells[5] = r['evidence'].replace('|', '/').replace('\n', ' ')
        lines[i] = ' | '.join(cells)
open(os.path.join(L27, 'model_ledger.md'), 'w').write('\n'.join(lines))
print('before', dict(before)); print('after ', dict(after))
for e in changed: print('  %s: %s -> %s' % e)
