#!/usr/bin/env python3
"""update_ledger48.py: re-class the Model ledger entries touched by round 46 (workspace a46, engine46.js).
Start: cmp27/model_ledger.json / .md as merged after round 44 (196 MATCHED / 84 DIFFERENT / 62 UNMEASURED-BUILT / 36 RECORDED-ONLY / 21 N.A.).
Tests of an entry: its m27 tests and m10 tests (as update_ledger41/44.py), plus its m44 tests (MAP44 below, results of cmp46/compare46.py).
Touched: entries with an m44 test, or an m27 / m10 test whose result changed from the merged results (preview-src) to round 46's (suite_src).
Rule as rounds 34/41/44: any DIFF -> DIFFERENT; else any MATCH -> MATCHED; a DIFFERENT entry left with only NOCHANGE / UNMEASURABLE ->
UNMEASURED-BUILT; otherwise the class stays.
Usage: update_ledger48.py   (writes /home/claude/work/a48/ledger/model_ledger.json / .md)"""
import json, re, os
from collections import Counter
A = '/home/claude/work/a48'; SRC = A + '/src'; NEW = A + '/suite_src'
old27 = json.load(open(SRC + '/cmp27/compare27_last.json')); old41 = json.load(open(SRC + '/cmp41/compare41_last.json'))
new27 = json.load(open(NEW + '/cmp27/compare27_last.json')); new41 = json.load(open(NEW + '/cmp41/compare41_last.json'))
r46 = json.load(open(SRC + '/cmp48/compare48_last.json'))
src41 = open(SRC + '/cmp41/update_ledger41.py').read(); src41 = src41[:src41.index('KEEP_DIFF')]
src41 = src41.replace("R27 = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(L27, 'compare27_last.json')))", 'R27 = NEW27')
src41 = src41.replace("R41 = json.load(open(sys.argv[2] if len(sys.argv) > 2 else os.path.join(H, 'compare41_last.json')))", 'R41 = NEW41')
src41 = src41.replace("H = os.path.dirname(os.path.abspath(__file__))", "H = '%s/cmp41'" % SRC)
ns = {'NEW27': new27, 'NEW41': new41, '__file__': SRC + '/cmp41/update_ledger41.py'}; exec(src41, ns)
J = ns['J']; expand, M10, SKIP41 = ns['expand'], ns['M10'], ns['SKIP41']
P44 = lambda pre: [k for k in r46 if k.startswith('m46.' + pre)]
MAP44 = {'Modify > Poly. Mesh > Weld Point Tool': P44('weld.'), 'Create > Poly. Mesh > Merge': P44('meshmerge.'),
         'Create > Surf. Mesh > Snap Boundary': P44('snap.'), 'Create > Poly. Mesh > Nurbs To Mesh': P44('n2m.'),
         'Create > Skeleton > Chain Preferred Axis': P44('prefaxis.'), 'Create > Skeleton > Chain Up-Vector': P44('upvector.'),
         'Modify > Component > Attach/Detach Volume Deform': P44('volume.'), 'Modify > Deform > by Volume': P44('volume.'),
         'Get > Primitive > Lattice': P44('lattice.'), 'Modify > Poly. Mesh > Bridge Boundary Points/Edges': P44('bridge.'),
         'Create > Surf. Mesh > Loft': P44('loft.'), 'Modify > Surf. Mesh > Stitch': P44('stitch.'), 'Create > Surf. Mesh > Merge': P44('srfmerge.'),
         'Create > Surf. Mesh > Blend': P44('blend.')}
before = Counter(r['category'] for r in J['rows']); changed = []
for i, r in enumerate(J['rows']):
    num = i + 1
    t = ([] if num in SKIP41 else expand(str(r.get('tests') or '')) + M10.get(num, []))
    old = {x: (old27 if x.startswith('m27.') else old41).get(x) for x in t}; new = {x: (new27 if x.startswith('m27.') else new41).get(x) for x in t}
    m44 = {x: r46[x] for x in MAP44.get(r['entry'], [])}
    moved = {x: (old[x], new[x]) for x in t if old[x] != new[x]}
    if not moved and not m44: continue
    vals = list(new.values()) + list(m44.values()); c0 = r['category']
    if 'DIFF' in vals: c = 'DIFFERENT'
    elif 'MATCH' in vals: c = 'MATCHED'
    elif c0 == 'DIFFERENT': c = 'UNMEASURED-BUILT'
    else: c = c0
    r['evidence'] = re.sub(r' \| round 48 \(a48\):.*$', '', r['evidence']) + ' | round 48 (a48, engine48.js; softimage-results15 via cmp48/compare48.py): ' + ', '.join(
        ['%s %s->%s' % (x.split('.', 1)[1], a, b) for x, (a, b) in moved.items()] + ['%s %s' % (x.replace('m46.', 'm46:'), v) for x, v in m44.items()])
    r['tests'] = (str(r.get('tests') or '') + ('; ' + ', '.join(m44) if m44 else '')).strip('; ')
    if c != c0: changed.append((num, r['entry'], c0, c))
    r['category'] = c
after = Counter(r['category'] for r in J['rows'])
J['totals_round46'] = dict(before); J['totals'] = dict(after)
json.dump(J, open(A + '/ledger/model_ledger.json', 'w'), indent=1)
md = open(SRC + '/cmp27/model_ledger.md').read()
order = ['MATCHED', 'DIFFERENT', 'UNMEASURED-BUILT', 'RECORDED-ONLY', 'NOT-APPLICABLE']
tab = '| class | before round 48 (as merged after round 46) | round 48 (a48: engine48.js, m46 tests) |\n|---|---|---|\n'
for k in order: tab += '| %s | %s | %s |\n' % (k, before.get(k, 0), after.get(k, 0))
tab += '| total | %d | %d |\n' % (sum(before.values()), sum(after.values()))
md = re.sub(r'## Totals\n\n.*?\n\n## Entries', '## Totals\n\n' + tab + '\nRound 48 (workspace a48): the m46 follow-up tests (softimage-results15) compared by cmp48/compare48.py and engine48.js; entries re-classed '
            'by update_ledger48.py (a DIFF makes it DIFFERENT, MATCHes alone MATCHED, a DIFFERENT entry left with only NOCHANGE / unmeasurable tests UNMEASURED-BUILT). '
            'Earlier rounds: see model_ledger.json totals_round33/39/41/43/44/46.\n\n## Entries', md, flags=re.S)
lines = md.split('\n'); rows = J['rows']; k = 0
for i, l in enumerate(lines):
    if re.match(r'\| \d+ \|', l):
        cells = l.split(' | '); r = rows[k]; k += 1
        cells[4] = r['category']; cells[5] = r['evidence'].replace('|', '/').replace('\n', ' ')
        lines[i] = ' | '.join(cells)
open(A + '/ledger/model_ledger.md', 'w').write('\n'.join(lines))
print('before', dict(before)); print('after ', dict(after))
for e in changed: print('  %d %s: %s -> %s' % e)
