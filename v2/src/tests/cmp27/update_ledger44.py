#!/usr/bin/env python3
"""update_ledger44.py: re-class the Model ledger entries whose m27 / m10 test results changed in round 44 (workspace a44, engine44.js).
Start: cmp27/model_ledger.json / .md as merged (189 MATCHED / 93 DIFFERENT / 60 UNMEASURED-BUILT / 36 RECORDED-ONLY / 21 N.A.).
Tests of an entry: its m27 tests (ledger 'tests' column, expanded as update_ledger41.py does) and its m10 tests (update_ledger41.py's M10 table).
Only entries with at least one test whose result changed between the round-43 results (src copies of compare27_last.json / compare41_last.json)
and the round-44 results are touched. Rule (as rounds 34/41): any DIFF -> DIFFERENT; else any MATCH -> MATCHED; an entry that was DIFFERENT
and now has only NOCHANGE / UNMEASURABLE / N.A. tests -> UNMEASURED-BUILT (its earlier DIFF is gone, but agreeing on "no change" proves nothing).
Usage: update_ledger44.py  (reads /home/claude/work/a44/{src,suite_src}, writes /home/claude/work/a44/ledger/model_ledger.json / .md)"""
import json, re, os
from collections import Counter
A = '/home/claude/work/a44'
SRC = A + '/src'; NEW = A + '/suite_src'
old27 = json.load(open(SRC + '/cmp27/compare27_last.json')); old41 = json.load(open(SRC + '/cmp41/compare41_last.json'))
new27 = json.load(open(NEW + '/cmp27/compare27_last.json')); new41 = json.load(open(NEW + '/cmp41/compare41_last.json'))
# reuse update_ledger41.py's expand() and M10 / SKIP41 tables (its code up to the re-classing loop), with the new results
src41 = open(SRC + '/cmp41/update_ledger41.py').read(); src41 = src41[:src41.index('KEEP_DIFF')]
src41 = src41.replace("R27 = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(L27, 'compare27_last.json')))", 'R27 = NEW27')
src41 = src41.replace("R41 = json.load(open(sys.argv[2] if len(sys.argv) > 2 else os.path.join(H, 'compare41_last.json')))", 'R41 = NEW41')
src41 = src41.replace("H = os.path.dirname(os.path.abspath(__file__))", "H = '%s/cmp41'" % SRC)
ns = {'NEW27': new27, 'NEW41': new41, '__file__': SRC + '/cmp41/update_ledger41.py'}; exec(src41, ns)
J = ns['J']; expand, M10, SKIP41 = ns['expand'], ns['M10'], ns['SKIP41']
before = Counter(r['category'] for r in J['rows']); changed = []
for i, r in enumerate(J['rows']):
    num = i + 1
    if num in SKIP41: continue
    tests = expand(str(r.get('tests') or '')) + M10.get(num, [])
    old = {t: (old27 if t.startswith('m27.') else old41).get(t) for t in tests}; new = {t: (new27 if t.startswith('m27.') else new41).get(t) for t in tests}
    moved = {t: (old[t], new[t]) for t in tests if old[t] != new[t]}
    if not moved: continue
    vals = list(new.values()); c0 = r['category']
    if 'DIFF' in vals: c = 'DIFFERENT'
    elif 'MATCH' in vals: c = 'MATCHED'
    elif c0 == 'DIFFERENT': c = 'UNMEASURED-BUILT'
    else: c = c0
    r['evidence'] = re.sub(r' \| round 44 \(a44\):.*$', '', r['evidence']) + ' | round 44 (a44, engine44.js): ' + ', '.join(
        '%s %s->%s' % (t.split('.', 1)[1], a, b) for t, (a, b) in moved.items()) + ('; still: ' + ', '.join('%s %s' % (t.split('.', 1)[1], v) for t, v in new.items() if t not in moved) if len(moved) < len(tests) else '')
    if c != c0: changed.append((num, r['entry'], c0, c))
    r['category'] = c
after = Counter(r['category'] for r in J['rows'])
J['totals_round43'] = dict(before); J['totals'] = dict(after)
json.dump(J, open(A + '/ledger/model_ledger.json', 'w'), indent=1)
md = open(SRC + '/cmp27/model_ledger.md').read()
order = ['MATCHED', 'DIFFERENT', 'UNMEASURED-BUILT', 'RECORDED-ONLY', 'NOT-APPLICABLE']
tab = '| class | before round 44 (as merged) | round 44 (a44: engine44.js) |\n|---|---|---|\n'
for k in order: tab += '| %s | %s | %s |\n' % (k, before.get(k, 0), after.get(k, 0))
tab += '| total | %d | %d |\n' % (sum(before.values()), sum(after.values()))
md = re.sub(r'## Totals\n\n.*?\n\n## Entries', '## Totals\n\n' + tab + '\nRound 44 (workspace a44): engine44.js (surface / mesh generators, Chain Up-Vector, volume deform); entries whose m27 / m10 results changed '
            're-classed by update_ledger44.py (a DIFF makes it DIFFERENT, MATCHes alone MATCHED, a DIFFERENT entry left with only NOCHANGE / unmeasurable tests '
            'UNMEASURED-BUILT). Earlier rounds: see model_ledger.json totals_round33/39/41/43.\n\n## Entries', md, flags=re.S)
lines = md.split('\n'); rows = J['rows']; k = 0
for i, l in enumerate(lines):
    if re.match(r'\| \d+ \|', l):
        cells = l.split(' | '); r = rows[k]; k += 1
        cells[4] = r['category']; cells[5] = r['evidence'].replace('|', '/').replace('\n', ' ')
        lines[i] = ' | '.join(cells)
open(A + '/ledger/model_ledger.md', 'w').write('\n'.join(lines))
print('before', dict(before)); print('after ', dict(after))
for e in changed: print('  %d %s: %s -> %s' % e)
