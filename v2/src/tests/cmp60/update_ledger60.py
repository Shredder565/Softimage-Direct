#!/usr/bin/env python3
"""update_ledger60.py: re-class the Model ledger entries touched by round 60 (workspace a60, engine60.js; the m58 tests of softimage-results24).
Start: cmp27/model_ledger.json as merged after round 58/59 (268 MATCHED / 60 DIFFERENT / 43 UNMEASURED-BUILT / 7 RECORDED-ONLY / 21 N.A.).
Tests of an entry: the m58 tests listed in MAP60 (results: cmp60/compare60.py, file compare60_last.json, which also holds the dice.strict.* by-number
checks) plus, for Dice Polygons, the cmp16 toposweep line now that the sweep's carried slice counts are replayed (cmp16 Dice 36/36), and the other
earlier comparisons already named in the entry's evidence (their DIFFs still count: an entry with any differing case stays DIFFERENT).
Usage: update_ledger60.py [results json]   (writes /home/claude/work/a60/ledger/model_ledger.json / .md)"""
import json, re, os, sys
from collections import Counter
A = '/home/claude/work/a60'; SRC = A + '/src'
J = json.load(open(SRC + '/cmp27/model_ledger.json'))
R = json.load(open(sys.argv[1] if len(sys.argv) > 1 else A + '/suite_src/cmp60/compare60_last.json'))
P = lambda pre: sorted(k for k in R if k.startswith(pre))
CAM = ['Perspective', 'Telephoto', 'Wide Angle', 'Orthographic']
MAP60 = {**{'Get > Primitive > Camera > ' + c: ['m58.cam.preset.' + c.replace(' ', '_').replace('Perspective', 'Camera')] + (P('m58.cam.move.') + ['m58.cam.two'] if c == 'Perspective' else []) for c in CAM},
         'Get > Primitive > Light > Spot': ['m58.light.preset.Spot'] + P('m58.spot.move.'), 'Get > Primitive > Light > Light Box': ['m58.light.preset.Light_Box'],
         'Get > Primitive > Light > Infinite': ['m58.light.preset.Infinite'], 'Get > Primitive > Light > Point': ['m58.light.preset.Point'],
         'Get > Primitive > Light > Neon': ['m58.light.preset.Neon'], 'Get > Primitive > Light > Flat': ['m58.light.preset.Flat'],
         'Modify > Poly. Mesh > Apply Slice Between Two Vertices': P('m58.slice2v.'), 'Modify > Poly. Mesh > Duplicate Polygons': P('m58.dup.'),
         'Modify > Poly. Mesh > Dice Polygons': P('m58.dice.') + P('dice.strict.'), 'Modify > Poly. Mesh > Quadrangulate': P('m58.quad.')}
NOTE = {'Modify > Poly. Mesh > Dice Polygons': 'engine60: Grid-like writes the odd slice count 2*floor(size/(2*grid size))+1; pieces and new points numbered as measured '
        '(first piece stays, second appended; polygons walked from the highest number); cmp16 toposweep now replays the carried slice counts: 36/36 '
        '(was 30/36). Still different: cmp22 dice22.cubeobj.gridlike.g1.5.disconnect (one polygon beyond the 100 listed points) and the by-number check '
        'dice.strict 15/34 (cube Grid-like cuts and sphere polygon 0 numbered otherwise; by position they match)',
        'Modify > Poly. Mesh > Quadrangulate': 'engine60: Max Corner Right Angle Deviation, Test Corner Angle and the polygon angle act (m58: 44 joins none, '
        '45.1 and up all); still different: cmp12 topo.Quadrangulate.Sphere.obj at exactly 45 (Softimage joins 7 of 8 pairs by rounding, ours 8)',
        'Modify > Poly. Mesh > Apply Slice Between Two Vertices': 'engine60: plane through both points and the object Y axis, crossed edges cut only on the '
        'up-vector null side, pieces as Dice; the null Slice_Up_Vector is made (moving it does not re-slice). Different: the sphere case numbers the 6 new '
        'points otherwise (same places, same polygons by position)',
        'Modify > Poly. Mesh > Duplicate Polygons': 'not changed: grid polygons on the border number their copies in an order not found (interior ones match)',
        'Get > Primitive > Camera': 'm58: aim after moving the interest, root or camera, roll and rotation overridden, a turned root, two cameras, and the preset '
        'lens values (engine60 records them on the camera)', 'Get > Primitive > Light': 'm58: selection, rig, aim after moves and the preset light values '
        '(engine60 records them on the light); Flat could not be measured (GetPrimLight "Flat" was refused)'}
before = Counter(r['category'] for r in J['rows']); changed = []; touched = []
for i, r in enumerate(J['rows']):
    if r['entry'] not in MAP60: continue
    ts = MAP60[r['entry']]; touched.append(i); c0 = r['category']
    vals = [R[x] for x in ts if x in R]
    old_diff = c0 == 'DIFFERENT' and r['entry'].startswith('Modify')   # earlier differing cases named in the evidence still stand
    if r['entry'] == 'Modify > Poly. Mesh > Dice Polygons': old_diff = True   # cmp22 dice22.cubeobj.gridlike.g1.5.disconnect
    c = 'DIFFERENT' if ('DIFF' in vals or old_diff) else 'MATCHED' if 'MATCH' in vals else c0
    note = next((v for k, v in NOTE.items() if r['entry'].startswith(k)), '')
    cnt = Counter(vals)
    r['evidence'] = re.sub(r' \| round 60 \(a60.*$', '', r['evidence']) + ' | round 60 (a60, engine60.js; softimage-results24 via cmp60/compare60.py): %s. m58 %s' % (
        note, ', '.join('%s %s' % (x.replace('m58.', 'm58:'), R.get(x, 'not run')) for x in ts if not x.startswith('dice.strict.'))) + (
        '; dice.strict by number %d/%d' % (sum(1 for x in ts if x.startswith('dice.strict.') and R.get(x) == 'MATCH'), sum(1 for x in ts if x.startswith('dice.strict.'))) if any(x.startswith('dice.strict.') for x in ts) else '')
    add = [x for x in ts if x.startswith('m58.')]
    if add and not all(x in str(r.get('tests') or '') for x in add): r['tests'] = (str(r.get('tests') or '') + '; ' + ', '.join(add)).strip('; ')
    if c != c0: changed.append((i, r['entry'], c0, c))
    r['category'] = c
after = Counter(r['category'] for r in J['rows'])
J['totals_round59'] = dict(before); J['totals'] = dict(after)
os.makedirs(A + '/ledger', exist_ok=True)
json.dump(J, open(A + '/ledger/model_ledger.json', 'w'), indent=1)
md = open(SRC + '/cmp27/model_ledger.md').read()
tab = '| class | before round 60 (as merged) | round 60 (a60: engine60.js, m58 tests) |\n|---|---|---|\n'
for k in ['MATCHED', 'DIFFERENT', 'UNMEASURED-BUILT', 'RECORDED-ONLY', 'NOT-APPLICABLE']: tab += '| %s | %s | %s |\n' % (k, before.get(k, 0), after.get(k, 0))
tab += '| total | %d | %d |\n' % (sum(before.values()), sum(after.values()))
md = re.sub(r'## Totals\n\n.*?\n\n## Entries', lambda m: '## Totals\n\n' + tab + '\nRound 60 (workspace a60): the m58 follow-up tests (softimage-results24) compared by cmp60/compare60.py and engine60.js '
            '(preset camera / light values, Dice write-back and numbering, Quadrangulate settings, Apply Slice Between Two Vertices); entries re-classed by update_ledger60.py. '
            'Earlier rounds: model_ledger.json totals_round*.\n\n## Entries', md, flags=re.S)
lines = md.split('\n'); rows = J['rows']; k = 0
for i, l in enumerate(lines):
    if re.match(r'\| \d+ \|', l):
        cells = l.split(' | '); r = rows[k]; k += 1; cells[4] = r['category']; cells[5] = r['evidence'].replace('|', '/').replace('\n', ' ')
        if len(cells) == 7 and (k - 1) in touched: cells[6] = str(r.get('tests') or '') + ' |'
        lines[i] = ' | '.join(cells)
open(A + '/ledger/model_ledger.md', 'w').write('\n'.join(lines))
print('before', dict(before)); print('after ', dict(after))
for e in changed: print('  %d %s: %s -> %s' % e)
for i in touched: print('  %d %s: %s' % (i, rows[i]['entry'], rows[i]['category']))
