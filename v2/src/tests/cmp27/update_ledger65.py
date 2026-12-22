#!/usr/bin/env python3
"""update_ledger65.py: re-class the Model ledger entries touched by round 65 (workspace a65, engine65.js; the m63 tests of softimage-results26 via
cmp65/compare65.py). Start: the CURRENT preview-src cmp27/model_ledger.json (274 / 53 / 44 / 7 / 21 when written).
Rule as before: any DIFF -> DIFFERENT; else any MATCH -> MATCHED; otherwise the class stays. The entry's earlier tests count too (their classes
from the a65 suite run: compare27/41/46/48/51/53 *_last.json).
Usage: update_ledger65.py   (writes /home/claude/work/a65/ledger/model_ledger.json / .md)"""
import json, re, os
from collections import Counter
A = '/home/claude/work/a65'; P = '/home/claude/preview-src'; S = A + '/suite_src'
J = json.load(open(P + '/cmp27/model_ledger.json'))
R = {}
for f in ['cmp27/compare27_last.json', 'cmp41/compare41_last.json', 'cmp46/compare46_last.json', 'cmp48/compare48_last.json', 'cmp51/compare51_last.json',
          'cmp53/compare53_last.json', 'cmp65/compare65_last.json']:
    for k, v in json.load(open(os.path.join(S, f))).items(): R[k] = v if isinstance(v, str) else v[0] if isinstance(v, list) else v.get('st', v)
m63 = lambda p: sorted(k for k in R if k.startswith(p))
MAP = {
 'Modify > Deform > by Cage': ['m27.deform2.byCage', 'm10.deform.byCage.movedpoint', 'm10.deform.byCage.scaledcage'] + m63('m63.cage.'),
 'Modify > Deform > by Spine': ['m27.deform2.bySpine'] + m63('m63.spine.'),
 'Modify > Deform > by Surface': ['m27.deform2.bySurface'] + m63('m63.srfdef.'),
 'Modify > Deform > Wave': ['m27.deform2.Wave'] + ['m16.wave.grid.' + x for x in ['default', 'vel5', 'type1', 'dir1', 'opampl1', 'moved']] +
     ['m51.wave.' + x for x in ['opampl.half', 'opampl.one.frames', 'end.half', 'start.10', 'type1.scaledz', 'late']] + m63('m63.wave.'),
 'Create > Skeleton > Chain Preferred Axis': ['m27.skel.ChainPreferredAxis', 'm10.skel.ChainPreferredAxis.bone1', 'm44.prefaxis.bone1.up', 'm46.prefaxis.mid.up'] + m63('m63.prefaxis.'),
 'Create > Skeleton > Create Chain from Curve': ['m27.skel.CreateChainFromCurve', 'm10.skel.CreateChainFromCurve.arc5', 'm10.skel.CreateChainFromCurve.arc3cns'] + m63('m63.chaincrv.'),
 'Get > Property > Texture Map > UV': ['m16.prop.tmap.UV', 'm16.prop.tmap.UV.nurbsgrid'] + m63('m63.tmapuv.'),
 'Get > Property > Texture Projection > Unique UVs (polymesh)': ['m16.prop.proj.UniqueUV', 'm16.prop.proj.UniqueUV.sphere', 'm51.prop.uniqueuv.quad', 'm51.prop.uniqueuv.strip2'] + m63('m63.uuv.'),
}
NOTE = {
 'Modify > Deform > by Cage': 'm63.cage: moving the cage object or every cage point by the same amount moves the deformed object with it (MATCH: the weights '
     'sum to 1); single-point moves and a global X scale give a non-affine result (scale x2: 4,0,0 -> 9.7352) that neither engine4\'s inverse-distance-cubed '
     'point weights nor inverse-distance face weights (tried, exponents 2..8, error 0.3 median) reproduce; a corner moved only in Y also moves grid points in '
     'X / Z. Rule NOT found; setting strength / falloff by OP46 changed nothing (they sit on the Automatic Cage Assignment property, not on the operator)',
 'Modify > Deform > by Spine': 'engine65 part 1: rest = the spine when applied; moving / turning the curve object or one of its points moves each point '
     'within Radius by w x (the move of its nearest rest-curve point), offset not turned, w = 1 - smoothstep(d / Radius) (3 of 4 m63 cases match; pntmove.r4: '
     '2 points out of the curve plane next to the moved end get 0.2615 instead of ours 0.2749 - the nearest-point / distance rule there is not found)',
 'Modify > Deform > by Surface': 'm63.srfdef: the point moved after applying, or moved and frozen before applying, give the same result as moved before '
     'applying (MATCH with engine63): the rest is not the top of the surface\'s stack',
 'Modify > Deform > Wave': 'm63.wave (start 5 / 20, start 10 with End 1.6667 / 5): the envelope span is exactly End x 30 + 1 - Startoffset x 30 frames and '
     'the rise exactly its first tenth (fits to 3e-5), but the whole curve comes earlier by a shift of 0.0391 / 0.1891 frames (start 5 / 20, End 3.3333) '
     'and 0.0414 / 0.0909 / 0.1405 (start 10, End 1.6667 / 3.3333 / 5) = span x k(start), k = 0.000407 / 0.0010 / 0.002335 for start frame 5 / 10 / 20; '
     'no rule found for k. engine63\'s (a - 1) / 99 fit is kept (it matches start 5 and 10 with End 3.3333, not the others)',
 'Create > Skeleton > Chain Preferred Axis': 'm63.prefaxis: on the first bone and after the null moves the engine63 swivel rule MATCHES; after the effector '
     'moves (7,4,1) Softimage keeps the first bone where it was and re-solves bone1 / bone2 only - AfterImage\'s 3-bone solve moves all three (DIFF)',
 'Create > Skeleton > Create Chain from Curve': 'engine65 parts 3-4: bones after the first are aimed with local rz kept within -90..90 (the spiral\'s 2nd and '
     '4th bones are turned over: MATCH), one bone (MATCH), <curve>_crv = the equal-length points (MATCH); moving the curve\'s point afterwards moves the '
     'constrained chain (Deform by Curve on _crv, path constraints): not built (DIFF)',
 'Get > Property > Texture Map > UV': 'engine65 part 2: closed directions also get spans x 3 + 1 samples (NURBS sphere 625, cylinder 475: MATCH, every UV)',
 'Get > Property > Texture Projection > Unique UVs (polymesh)': 'm63.uuv: a connected flat grid is ONE island scaled 0.665 / 8 per unit at 0.0044 '
     '(SetValue ulength/vlength did not change the grid: all 8 x 8); its turn differs between grids (3-subdivision grids u = -x, v = z; the others u = -z, '
     'v = -x) and no rule for it was found; cube faces are separate 0.2881 tiles. Packing NOT built. (cmp53\'s m51 strip2 case uses the wrong polygon '
     'numbering; the measured strip is one connected island.)',
}
before = Counter(r['category'] for r in J['rows']); changed = []; touched = []
for i, r in enumerate(J['rows']):
    e = r['entry']
    if e not in MAP: continue
    touched.append(i); c0 = r['category']; ts = [x for x in MAP[e] if x in R]; vals = [R[x] for x in ts]
    c = 'DIFFERENT' if 'DIFF' in vals else 'MATCHED' if 'MATCH' in vals else c0
    r['evidence'] = re.sub(r' \| round 65 \(a65.*$', '', r['evidence']) + ' | round 65 (a65, engine65.js; m63 via cmp65/compare65.py): %s. ' % NOTE[e] + \
        ', '.join('%s %s' % (re.sub(r'^(m\d+)\.', r'\1:', x), R[x]) for x in ts if x.startswith('m63.'))
    add = [x for x in ts if x not in str(r.get('tests') or '')]
    if add: r['tests'] = (str(r.get('tests') or '') + '; ' + ', '.join(add)).strip('; ')
    if c != c0: changed.append((i, e, c0, c))
    r['category'] = c
after = Counter(r['category'] for r in J['rows'])
J['totals_round64'] = dict(before); J['totals'] = dict(after)
os.makedirs(A + '/ledger', exist_ok=True); json.dump(J, open(A + '/ledger/model_ledger.json', 'w'), indent=1)
md = open(P + '/cmp27/model_ledger.md').read()
tab = '| class | before round 65 (as merged) | round 65 (a65: engine65.js) |\n|---|---|---|\n'
for k in ['MATCHED', 'DIFFERENT', 'UNMEASURED-BUILT', 'RECORDED-ONLY', 'NOT-APPLICABLE']: tab += '| %s | %s | %s |\n' % (k, before.get(k, 0), after.get(k, 0))
tab += '| total | %d | %d |\n' % (sum(before.values()), sum(after.values()))
md = re.sub(r'## Totals\n\n.*?\n\n## Entries', lambda m: '## Totals\n\n' + tab + '\nRound 65 (workspace a65): the m63 measurements (softimage-results26) compared by cmp65/compare65.py; '
            'by Spine moves, NURBS samples on closed surfaces, bone aiming past 90 degrees, one-bone chains and the _crv curve (engine65.js); entries re-classed by '
            'update_ledger65.py. Earlier rounds: model_ledger.json totals_round*.\n\n## Entries', md, flags=re.S)
lines = md.split('\n'); rows = J['rows']; k = 0
for i, l in enumerate(lines):
    if re.match(r'\| \d+ \|', l):
        cells = l.split(' | '); r = rows[k]; k += 1; assert cells[1] == r['entry']
        cells[4] = r['category']; cells[5] = r['evidence'].replace('|', '/').replace('\n', ' ')
        if len(cells) == 7 and (k - 1) in touched: cells[6] = str(r.get('tests') or '') + (' |' if cells[6].endswith(' |') else '')
        lines[i] = ' | '.join(cells)
open(A + '/ledger/model_ledger.md', 'w').write('\n'.join(lines))
print('before', dict(before)); print('after ', dict(after))
for e in changed: print('  %d %s: %s -> %s' % e)
for i in touched: print('  %d %s: %s' % (i, rows[i]['entry'], rows[i]['category']))
