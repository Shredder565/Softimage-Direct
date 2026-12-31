#!/usr/bin/env python3
"""update_ledger58.py: re-class the Model ledger entries touched by round 58 (workspace a58, engine58.js).
Start: cmp27/model_ledger.json as merged after round 57 (261 MATCHED / 67 DIFFERENT / 43 UNMEASURED-BUILT / 7 RECORDED-ONLY / 21 N.A.).
Round 58: (1) Get > Primitive > Camera / Light build the measured rigs; compare27's camera/light check now compares the whole rig (every new
object of the measured scene listing: name, type, parent, global transform, and the listed locals) instead of the selected object's
pos/rot only. (2) Disconnect Components on points: new numbering rule (engine58 part 2), m39 tests via cmp42/compare42.py.
Tests of an entry: its own m27 tests (compare27 re-run on the a58 build) plus the cmp42 tests listed in MAP58.
Rule as before: any DIFF -> DIFFERENT; else any MATCH -> MATCHED; otherwise the class stays.
Usage: update_ledger58.py   (writes /home/claude/work/a58/ledger/model_ledger.json / .md)"""
import json, re, os
from collections import Counter
A = '/home/claude/work/a58'; SRC = A + '/src'
J = json.load(open(SRC + '/cmp27/model_ledger.json'))
R27 = json.load(open(A + '/suite_src/cmp27/compare27_last.json')); R42 = json.load(open(A + '/suite_src/cmp42/compare42_last.json'))
R42 = {k: (v if isinstance(v, str) else v[0] if isinstance(v, list) else v.get('st', v)) for k, v in R42.items()}
CAM = ['Perspective', 'Telephoto', 'Wide Angle', 'Orthographic']; LIG = ['Infinite', 'Light Box', 'Neon', 'Point', 'Spot', 'Flat']
MAP58 = {**{'Get > Primitive > Camera > ' + c: [] for c in CAM}, **{'Get > Primitive > Light > ' + l: [] for l in LIG},
         'Modify > Poly. Mesh > Disconnect Components': sorted(k for k in R42 if k.startswith('m39.disconnect.'))}
NOTE = {'Get > Primitive > Camera': 'rig built (engine58): Camera_Root1 (CameraRoot) with Camera1 (camera) and Camera_Interest1 (CameraInterest) under it, '
        'names, types, parents, global transforms and the listed locals as measured; root selected (primitives.vbs); the camera keeps -Z on its '
        'interest (Y up, no roll: not measured after a move); the preset lens values are not built (not measured)',
        'Get > Primitive > Light': 'light named light1 as measured; Spot and Light Box build _Root (SpotRoot) with light1 and _Interest (SpotInterest) '
        'under it, aimed like the camera; preset light values not built (not measured)',
        'Modify > Poly. Mesh > Disconnect': 'points: polygons round the point by number, the first takes a copy and is replaced by the last, the one left keeps the point (engine58)'}
before = Counter(r['category'] for r in J['rows']); changed = []; touched = []
for i, r in enumerate(J['rows']):
    if r['entry'] not in MAP58: continue
    t27 = [x.strip() for x in re.split(r'[;,]', str(r.get('tests') or '')) if x.strip().startswith('m27.') and x.strip() in R27]
    t27 += [x for x in R27 if x.startswith('m27.poly.DisconnectComponent.') and 'Disconnect' in r['entry'] and x not in t27]
    t42 = MAP58[r['entry']]; touched.append(i); c0 = r['category']
    vals = [R27[x] for x in t27] + [R42[x] for x in t42]
    c = 'DIFFERENT' if 'DIFF' in vals else 'MATCHED' if 'MATCH' in vals else c0
    note = next((v for k, v in NOTE.items() if r['entry'].startswith(k)), '')
    r['evidence'] = re.sub(r' \| round 58 \(a58.*$', '', r['evidence']) + ' | round 58 (a58, engine58.js; compare27 whole-rig check%s): %s. ' % (
        ', cmp42/compare42.py' if t42 else '', note) + ', '.join(['%s %s' % (x.replace('m27.', 'm27:'), R27[x]) for x in t27] + ['%s %s' % (x.replace('m39.', 'm39:'), R42[x]) for x in t42])
    if t42 and not all(x in str(r.get('tests') or '') for x in t42): r['tests'] = (str(r.get('tests') or '') + '; ' + ', '.join(t42)).strip('; ')
    if c != c0: changed.append((i, r['entry'], c0, c))
    r['category'] = c
after = Counter(r['category'] for r in J['rows'])
J['totals_round57'] = dict(before); J['totals'] = dict(after)
os.makedirs(A + '/ledger', exist_ok=True)
json.dump(J, open(A + '/ledger/model_ledger.json', 'w'), indent=1)
md = open(SRC + '/cmp27/model_ledger.md').read()
tab = '| class | before round 58 (as merged) | round 58 (a58: engine58.js) |\n|---|---|---|\n'
for k in ['MATCHED', 'DIFFERENT', 'UNMEASURED-BUILT', 'RECORDED-ONLY', 'NOT-APPLICABLE']: tab += '| %s | %s | %s |\n' % (k, before.get(k, 0), after.get(k, 0))
tab += '| total | %d | %d |\n' % (sum(before.values()), sum(after.values()))
md = re.sub(r'## Totals\n\n.*?\n\n## Entries', lambda m: '## Totals\n\n' + tab + '\nRound 58 (workspace a58): camera and spot rigs (engine58.js part 1, compare27 now checks the whole rig) and Disconnect '
            'Components on points (engine58.js part 2, cmp42); entries re-classed by update_ledger58.py. Earlier rounds: model_ledger.json totals_round*.\n\n## Entries', md, flags=re.S)
lines = md.split('\n'); rows = J['rows']; k = 0
for i, l in enumerate(lines):
    if re.match(r'\| \d+ \|', l):
        cells = l.split(' | '); r = rows[k]; k += 1; cells[4] = r['category']; cells[5] = r['evidence'].replace('|', '/').replace('\n', ' ')
        if len(cells) == 7 and (k - 1) in touched: cells[6] = str(r.get('tests') or '') + (' |' if cells[6].endswith(' |') else '')
        lines[i] = ' | '.join(cells)
open(A + '/ledger/model_ledger.md', 'w').write('\n'.join(lines))
print('before', dict(before)); print('after ', dict(after))
for e in changed: print('  %d %s: %s -> %s' % e)
for i in touched: print('  %d %s: %s' % (i, rows[i]['entry'], rows[i]['category']))
