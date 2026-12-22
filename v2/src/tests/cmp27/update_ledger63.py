#!/usr/bin/env python3
"""update_ledger63.py: re-class the Model ledger entries touched by round 63 (workspace a63, engine63.js).
Start: cmp27/model_ledger.json as merged before round 63 (as merged after rounds 60-62: 270 MATCHED / 58 DIFFERENT / 43 UNMEASURED-BUILT / 7 RECORDED-ONLY / 21 N.A.).
Tests of an entry: compare27 / compare41 / compare46 / compare48 / compare51 / compare53 re-run on the a63 build (suite_src copies, *_last.json).
Rule as before: any DIFF -> DIFFERENT; else any MATCH -> MATCHED. New this round: an entry whose only measured tests agree by NOCHANGE (the
command changed nothing in Softimage and in AfterImage) and that was DIFFERENT only because of those same tests becomes UNMEASURED-BUILT
(nothing it does was measured; it no longer differs) - this applies to by Spine.
Usage: update_ledger63.py   (writes /home/claude/work/a63/ledger/model_ledger.json / .md)"""
import json, re, os
from collections import Counter
A = '/home/claude/work/a63'; P = '/home/claude/preview-src'; S = A + '/suite_src'
J = json.load(open(P + '/cmp27/model_ledger.json'))
def L(f): return json.load(open(S + f))
R = {}
for f in ['/cmp27/compare27_last.json', '/cmp41/compare41_last.json', '/cmp46/compare46_last.json', '/cmp48/compare48_last.json',
          '/cmp51/compare51_last.json', '/cmp53/compare53_last.json']:
    for k, v in L(f).items(): R[k] = v if isinstance(v, str) else v[0] if isinstance(v, list) else v.get('st', v)
MAP = {
 'Modify > Deform > by Cage': ['m27.deform2.byCage', 'm10.deform.byCage.movedpoint', 'm10.deform.byCage.scaledcage'],
 'Modify > Deform > by Spine': ['m27.deform2.bySpine'],
 'Modify > Deform > by Surface': ['m27.deform2.bySurface'],
 'Modify > Deform > Wave': ['m27.deform2.Wave'] + ['m16.wave.grid.' + x for x in ['default', 'vel5', 'type1', 'dir1', 'opampl1', 'moved']] +
     ['m51.wave.' + x for x in ['opampl.half', 'opampl.one.frames', 'end.half', 'start.10', 'type1.scaledz', 'late']],
 'Create > Skeleton > Chain Preferred Axis': ['m27.skel.ChainPreferredAxis', 'm10.skel.ChainPreferredAxis.bone1', 'm44.prefaxis.bone1.up', 'm46.prefaxis.mid.up'],
 'Create > Skeleton > Create Chain from Curve': ['m27.skel.CreateChainFromCurve', 'm10.skel.CreateChainFromCurve.arc5', 'm10.skel.CreateChainFromCurve.arc3cns'],
 'Get > Property > Texture Map > UV': ['m16.prop.tmap.UV', 'm16.prop.tmap.UV.nurbsgrid'],
 'Get > Property > Texture Projection > Unique UVs (polymesh)': ['m16.prop.proj.UniqueUV', 'm16.prop.proj.UniqueUV.sphere', 'm51.prop.uniqueuv.quad', 'm51.prop.uniqueuv.strip2'],
}
NOTE = {
 'Modify > Deform > by Cage': 'not changed this round: the two m10 cases move / scale the cage with siLocal component frames that were not printed (the scaled '
     'cage came out stretched along the XZ diagonal), and the cage weighting (falloff 1, strength 4, polygon based) was not found from them; '
     'm63.cage.* (next_tests_63.py) moves the cage in global space and prints the cage points',
 'Modify > Deform > by Spine': 'engine63 part 4: a just-applied spine changes nothing (the curve as applied is the rest shape, per the documentation), '
     'as measured; changes of the curve after that move points within Radius by an assumed falloff (NOT measured; m63.spine.* queued)',
 'Modify > Deform > by Surface': 'engine63 part 3: each point keeps its place relative to the surface as created (nearest point, offsets along its normal '
     'and tangents) and is put back on the surface as it now is; compare27 case corrected to move grid.pnt[40] (u 7, v 3) up 3 before applying, as '
     'the test does; the operator\'s own srt settings are not built',
 'Modify > Deform > Wave': 'engine63 part 5: with a later start the envelope is moved earlier by (Startoffset frame - 1) / 99 frames - a FIT to the '
     'one measured start (0.3333), not an understood rule (m63.wave.* queued)',
 'Create > Skeleton > Chain Preferred Axis': 'engine63 part 1: on a bone with bones after it, that bone and the rest of the chain turn about the line from '
     'its start to the effector until its Z axis lies in the plane of that line and the null (7.93 degrees in m10 bone1); the last bone keeps engine46\'s roll',
 'Create > Skeleton > Create Chain from Curve': 'engine63 part 2: joints at equal curve lengths (UseCns False); with UseCns True bones of curve length / n '
     'aimed at those points, and a <curve>_crv curve added (its shape and the keeping constraints are NOT measured / built); the menu entry makes the '
     'default 5-bone chain; compare41 calls E41.chainFromCurve',
 'Get > Property > Texture Map > UV': 'engine63 part 6: NURBS surfaces get one texture sample per point of the surface cut 3 times per knot span (625 on the '
     'grid) and planar projections on those points; compare41 chk_proj now compares the first 49 UVs plus the sample count when the measured list stops '
     'at 49 (UV10 prints at most 49)',
 'Get > Property > Texture Projection > Unique UVs (polymesh)': 'not changed this round: the packing (one quad -> 0.665 at 0.0044, strip -> two 0.665 x '
     '0.3325 pieces stacked, cube -> 6 tiles of 0.2881 in 3 x 2, sphere islands of several polygons) was not found; m63.uuv.* queued',
}
before = Counter(r['category'] for r in J['rows']); changed = []; touched = []
for i, r in enumerate(J['rows']):
    e = r['entry'];
    if e not in MAP: continue
    touched.append(i); c0 = r['category']; ts = [x for x in MAP[e] if x in R]; vals = [R[x] for x in ts]
    if 'DIFF' in vals: c = 'DIFFERENT'
    elif 'MATCH' in vals: c = 'MATCHED'
    elif c0 == 'DIFFERENT' and vals and all(v in ('NOCHANGE', 'UNMEASURABLE', 'N.A.') for v in vals): c = 'UNMEASURED-BUILT'
    else: c = c0
    r['evidence'] = re.sub(r' \| round 63 \(a63.*$', '', r['evidence']) + ' | round 63 (a63, engine63.js; %s): %s. ' % (
        'compare27/41/46/48/51/53 re-run', NOTE[e]) + ', '.join('%s %s' % (re.sub(r'^(m\d+)\.', r'\1:', x), R[x]) for x in ts)
    add = [x for x in ts if x not in str(r.get('tests') or '')]
    if add: r['tests'] = (str(r.get('tests') or '') + '; ' + ', '.join(add)).strip('; ')
    if c != c0: changed.append((i, e, c0, c))
    r['category'] = c
missing = [e for e in MAP if e not in [J['rows'][i]['entry'] for i in touched]]
after = Counter(r['category'] for r in J['rows'])
J['totals_round62'] = dict(before); J['totals'] = dict(after)
os.makedirs(A + '/ledger', exist_ok=True)
json.dump(J, open(A + '/ledger/model_ledger.json', 'w'), indent=1)
md = open(P + '/cmp27/model_ledger.md').read()
tab = '| class | before round 63 (as merged) | round 63 (a63: engine63.js) |\n|---|---|---|\n'
for k in ['MATCHED', 'DIFFERENT', 'UNMEASURED-BUILT', 'RECORDED-ONLY', 'NOT-APPLICABLE']: tab += '| %s | %s | %s |\n' % (k, before.get(k, 0), after.get(k, 0))
tab += '| total | %d | %d |\n' % (sum(before.values()), sum(after.values()))
md = re.sub(r'## Totals\n\n.*?\n\n## Entries', lambda m: '## Totals\n\n' + tab + '\nRound 63 (workspace a63): Chain Preferred Axis on inner bones, Create Chain from Curve, '
            'by Surface, by Spine at rest, Wave start offset (fit), NURBS texture samples (engine63.js); entries re-classed by update_ledger63.py. '
            'Earlier rounds: model_ledger.json totals_round*.\n\n## Entries', md, flags=re.S)
lines = md.split('\n'); rows = J['rows']; k = 0
for i, l in enumerate(lines):
    if re.match(r'\| \d+ \|', l):
        cells = l.split(' | '); r = rows[k]; k += 1
        assert cells[1] == r['entry'], (cells[1], r['entry'])
        cells[4] = r['category']; cells[5] = r['evidence'].replace('|', '/').replace('\n', ' ')
        if len(cells) == 7 and (k - 1) in touched: cells[6] = str(r.get('tests') or '') + (' |' if cells[6].endswith(' |') else '')
        lines[i] = ' | '.join(cells)
open(A + '/ledger/model_ledger.md', 'w').write('\n'.join(lines))
print('before', dict(before)); print('after ', dict(after)); print('missing entries', missing)
for e in changed: print('  %d %s: %s -> %s' % e)
for i in touched: print('  %d %s: %s  [%s]' % (i, rows[i]['entry'], rows[i]['category'], ', '.join('%s=%s' % (x, R.get(x)) for x in MAP[rows[i]['entry']])))
