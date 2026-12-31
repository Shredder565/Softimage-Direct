#!/usr/bin/env python3
"""update_ledger52.py: re-class the Model ledger entries touched by round 50 (workspace a50, engine50.js: Mesh Merge numbering).
Start: cmp27/model_ledger.json / .md as merged after round 48 (198 MATCHED / 82 DIFFERENT / 62 UNMEASURED-BUILT / 36 RECORDED-ONLY / 21 N.A.).
Tests of an entry: its m27 and m10 tests (as update_ledger41.py), the m44 / m46 tests listed in its 'tests' column, and its m48 tests (MAP48).
Touched: entries with an m48 test, or any test whose result changed from the merged results (preview-src) to round 50's (suite_src).
Rule as before: any DIFF -> DIFFERENT; else any MATCH -> MATCHED; a DIFFERENT entry left with only NOCHANGE / UNMEASURABLE -> UNMEASURED-BUILT."""
import json, re, os
from collections import Counter
A = '/home/claude/work/a52'; SRC = A + '/src'; NEW = A + '/suite_src'; PV = '/home/claude/preview-src'
J27 = lambda b, f: json.load(open(b + f)) if os.path.exists(b + f) else {}
old = {**J27(PV, '/cmp27/compare27_last.json'), **J27(PV, '/cmp41/compare41_last.json'), **J27(PV, '/cmp46/compare46_last.json'), **J27(PV, '/cmp48/compare48_last.json'), **J27(PV, '/cmp50/compare50_last.json')}
new = {**J27(NEW, '/cmp27/compare27_last.json'), **J27(NEW, '/cmp41/compare41_last.json'), **J27(NEW, '/cmp46/compare46_last.json'), **J27(NEW, '/cmp48/compare48_last.json'), **J27(NEW, '/cmp50/compare50_last.json')}
r50 = json.load(open(SRC + '/cmp52/compare52_last.json'))
src41 = open(SRC + '/cmp41/update_ledger41.py').read(); src41 = src41[:src41.index('KEEP_DIFF')]
src41 = src41.replace("R27 = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(L27, 'compare27_last.json')))", 'R27 = NEW27')
src41 = src41.replace("R41 = json.load(open(sys.argv[2] if len(sys.argv) > 2 else os.path.join(H, 'compare41_last.json')))", 'R41 = NEW41')
src41 = src41.replace("H = os.path.dirname(os.path.abspath(__file__))", "H = '%s/cmp41'" % SRC)
ns = {'NEW27': J27(NEW, '/cmp27/compare27_last.json'), 'NEW41': J27(NEW, '/cmp41/compare41_last.json'), '__file__': SRC + '/cmp41/update_ledger41.py'}; exec(src41, ns)
J = ns['J']; expand, M10, SKIP41 = ns['expand'], ns['M10'], ns['SKIP41']
MAP48 = {'Create > Surf. Mesh > Loft': [k for k in r50 if k.startswith('m50.loft.') or k.startswith('m52.loft.')]}
before = Counter(r['category'] for r in J['rows']); changed = []
for i, r in enumerate(J['rows']):
    num = i + 1
    if num in SKIP41: continue
    col = str(r.get('tests') or '')
    t = expand(col) + M10.get(num, []) + [x for x in re.findall(r'm4[468]\.[\w.]+', col) if x in new]
    m48 = {x: r50[x] for x in MAP48.get(r['entry'], [])}
    moved = {x: (old.get(x), new.get(x)) for x in t if old.get(x) != new.get(x)}
    if not moved and not m48: continue
    vals = [new.get(x) for x in t] + list(m48.values()); c0 = r['category']
    c = 'DIFFERENT' if 'DIFF' in vals else 'MATCHED' if 'MATCH' in vals else ('UNMEASURED-BUILT' if c0 == 'DIFFERENT' else c0)
    r['evidence'] = re.sub(r' \| round 52 \(a52.*$', '', r['evidence']) + ' | round 52 (a52, engine52.js; softimage-results19/20 via cmp52/compare52.py): ' + ', '.join(
        ['%s %s->%s' % (x, a, b) for x, (a, b) in moved.items()] + ['%s %s' % (x, v) for x, v in m48.items()])
    if m48: r['tests'] = (col + '; ' + ', '.join(m48)).strip('; ')
    if c != c0: changed.append((num, r['entry'], c0, c))
    r['category'] = c
after = Counter(r['category'] for r in J['rows'])
J['totals_round50'] = dict(before); J['totals'] = dict(after)
os.makedirs(A + '/ledger', exist_ok=True); json.dump(J, open(A + '/ledger/model_ledger.json', 'w'), indent=1)
md = open(SRC + '/cmp27/model_ledger.md').read()
order = ['MATCHED', 'DIFFERENT', 'UNMEASURED-BUILT', 'RECORDED-ONLY', 'NOT-APPLICABLE']
tab = '| class | before round 52 (as merged after round 50) | round 52 (a52: engine52.js, m50 / m52 tests) |\n|---|---|---|\n'
for k in order: tab += '| %s | %s | %s |\n' % (k, before.get(k, 0), after.get(k, 0))
tab += '| total | %d | %d |\n' % (sum(before.values()), sum(after.values()))
md = re.sub(r'## Totals\n\n.*?\n\n## Entries', '## Totals\n\n' + tab + '\nRound 52 (workspace a52): the m50 / m52 tests (softimage-results19 / 20) compared by cmp52/compare52.py and engine52.js (Loft V knots); '
            'entries re-classed by update_ledger52.py (same rule as rounds 41-48). Earlier rounds: see model_ledger.json totals_round33/39/41/43/44/46/48/50.\n\n## Entries', md, flags=re.S)
lines = md.split('\n'); rows = J['rows']; k = 0
for i, l in enumerate(lines):
    if re.match(r'\| \d+ \|', l):
        cells = l.split(' | '); r = rows[k]; k += 1
        cells[4] = r['category']; cells[5] = r['evidence'].replace('|', '/').replace('\n', ' ')
        lines[i] = ' | '.join(cells)
open(A + '/ledger/model_ledger.md', 'w').write('\n'.join(lines))
print('before', dict(before)); print('after ', dict(after))
for e in changed: print('  %d %s: %s -> %s' % e)
