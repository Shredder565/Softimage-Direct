#!/usr/bin/env python3
"""update_ledger62.py: add the round-62 evidence (engine62.js: Curve Fillet, Trim by Projection) to the NURBS-generator entries.
Start: the CURRENT /home/claude/preview-src/cmp27/model_ledger.json / .md (read only; totals 268/60/43/7/21 at the start of round 62).
Evidence (re-run on the a62 build): cmp62/compare_gen7_62.py (= cmp22/compare_gen7.py, NaN-aware), cmp22/compare_gen7.py, cmp22/compare_gen5.py,
cmp62/compare62.py (script command and menu entry), cmp41/compare41.py, cmp27/compare27.py. Numbers are passed in RESULTS below (from those runs).
Class rule: MATCHED only when every measured line that can be compared agrees (MATCH or NOCHANGE), as in the earlier rounds.
Usage: update_ledger62.py   (writes /home/claude/work/a62/ledger/model_ledger.json / .md)"""
import json, re, os
from collections import Counter
A = '/home/claude/work/a62'; L = '/home/claude/preview-src/cmp27'
J = json.load(open(L + '/model_ledger.json'))
FIL = ('round 62 (a62, engine62.js): Curve Fillet rebuilt from the gen6/fil7 sweeps - the circle tangent to both curves, on a degree-1 curve '
       'each end point slid back by Rad along the curve, then the Blend rule between the two points (handles 2|C|/(3(1+cos)), reversed tangent '
       'at the first curve\'s start: the measured NaN and -96 handle cases), lines extended to find the circle, skew lines across their gap, '
       'touching curves -> the stand-in. cmp62/compare_gen7_62.py: gen6.CrvFillet 90/90, fil7 14/14 (NaN-aware copy of compare_gen7); '
       'cmp22/compare_gen7.py as is: gen6.CrvFillet 88/90, fil7 13/14 (the 3 rest are measured NaN, which that script counts DIFF by construction; '
       'ours is NaN too); cmp22/compare_gen5.py: gen5.CrvFillet 8/8, gen6.CrvFillet.case* 13/15 (the 2 rest: measured stand-in at Rad 3, the '
       'script compares TOPO22.fillet without the stand-in; filletObj gives the stand-in); cmp62/compare62.py 14/14 (gen.CrvFillet x2, '
       'opall.ApplyGenOp.CrvFillet, gen4.CrvFillet x3, gen4.CrvFillet.lines x3 via ApplyGenOp "CrvFillet", and 5 gen6 scenes through the menu entry, '
       'which now uses this fillet instead of engine7\'s parabola). compare11 gen.CrvFillet.* stays NOTBUILT (that script does not rebuild it; '
       'compare62 rebuilds the same lines: MATCH)')
TRIM = ('round 62 (a62, engine62.js): projection along the normal of the curve\'s average plane (Softimage documentation: parallel projection '
        'following that normal, both directions) instead of straight down: compare41 TrimByProjection.rotated.above MATCH, .flat.above MATCH, '
        '.flat.on MATCH (was DIFF); compare27 TrimByProjection / DeleteTrim NOCHANGE (agree). Only whether a trim curve is made is compared '
        '(the measurements print no trimmed geometry); the trim itself stays whole faces')
NOTE = {
 'Create > Surf. Mesh > Birail': 'round 62 (a62): unchanged; cmp22/compare_gen7 gen6.Birail 30/43 (bent, climb, mixed NURBS, straight.circle, snap=0 differ: '
     'the end row of a climbing / turning pair of rails is not a linear image of the profile - fitted residual 0.13 - so the rule is not the '
     'per-row similarity AfterImage uses); new tests m62.birail.* (straight, polyline and cubic profiles on climbing / turning rails)',
 'Create > Surf. Mesh > Curve Net': 'round 62 (a62): unchanged; the two measured nets disagree with any one rule found (4 lines -> bilinear patch; '
     'three curved u lines -> the MIDDLE line\'s shape at both ends, v knots 0,0.7808); new tests m62.crvnet.* isolate it',
 'Create > Surf. Mesh > Extrusion - 2 Profiles': 'round 62 (a62): unchanged; one measured case (19 x 19 CVs) does not settle the roles of the '
     'inputs; new tests m62.e2p.* (straight and single-arc inputs, both orders)',
 'Create > Surf. Mesh > Fillet Intersection': 'round 62 (a62): unchanged; the one measurement (Rad 0.1) is a rational quarter-circle section '
     '(3 CVs: tangent point, corner, tangent point) on 20 rows whose spacing (0.56 inside, uneven ends) comes from a tolerance fit not found; '
     'new tests m62.srffillet.* (Rad 0.1 / 0.5 / 1, 2 x 2 grids)',
 'Create > Curve > Intersect Surfaces': 'round 62 (a62): unchanged; the fitted curves look like a cubic interpolation (chord-length knots) '
     'through the crossings of the FIRST surface\'s knot lines (sphere: 8 points 45 degrees apart, CV radius r/0.9024), but the exact data '
     'points / end conditions are not reproduced; new tests m62.intersect.* (sphere / cylinder with 4 and 12 U spans, rotated sphere)',
 'Modify > Surf. Mesh > Extend to Curve': 'round 62 (a62): unchanged; one measurement; new tests m62.extend.* (other boundaries, straight target, cont=0)',
 'Modify > Surf. Mesh > Shift UV': 'round 62 (a62): unchanged (measured only as no change); new tests m62.shiftuv.* print knots after whole- and half-span shifts',
}
NOTE['Create > Poly. Mesh > Birail'] = NOTE['Create > Surf. Mesh > Birail']
NOTE['Create > Poly. Mesh > Curve Net'] = NOTE['Create > Surf. Mesh > Curve Net']
NOTE['Create > Poly. Mesh > Extrusion - 2 Profiles'] = NOTE['Create > Surf. Mesh > Extrusion - 2 Profiles']
before = Counter(r['category'] for r in J['rows']); changed = []; touched = []
for i, r in enumerate(J['rows']):
    e = r['entry']; c0 = r['category']
    if e == 'Create > Curve > Fillet Intersection':
        r['afterimage'] = ('live; ApplyGenOp "CrvFillet" and the menu make the measured fillet (4 CVs, cubic) from the first two selected curves, '
                           'Rad 1; no fillet -> the measured stand-in curve; a fillet on the first curve\'s start with the tangent along the chord -> NaN curve')
        r['evidence'] = r['evidence'] + ' | ' + FIL; r['category'] = 'MATCHED'
        r['tests'] = (str(r.get('tests') or '') + '; gen6.CrvFillet.*, fil7.*, gen5.CrvFillet.*, gen4.CrvFillet.*, gen.CrvFillet.*, opall.ApplyGenOp.CrvFillet').strip('; ')
    elif e == 'Modify > Surf. Mesh > Trim by Projection':
        r['afterimage'] = r['afterimage'].replace('seen from above', 'projected along the normal of its own plane')
        r['evidence'] = r['evidence'] + ' | ' + TRIM; r['category'] = 'MATCHED'
        r['tests'] = (str(r.get('tests') or '') + '; m10.srfmod.TrimByProjection.*').strip('; ')
    elif e in NOTE:
        r['evidence'] = r['evidence'] + ' | ' + NOTE[e]
        r['tests'] = (str(r.get('tests') or '') + '; next: ' + {'Birail': 'm62.birail.*', 'Curve Net': 'm62.crvnet.*', 'Extrusion - 2 Profiles': 'm62.e2p.*',
            'Fillet Intersection': 'm62.srffillet.*', 'Intersect Surfaces': 'm62.intersect.*', 'Extend to Curve': 'm62.extend.*', 'Shift UV': 'm62.shiftuv.*'}[e.split(' > ')[-1]]).strip('; ')
    else: continue
    touched.append(i)
    if r['category'] != c0: changed.append((i, e, c0, r['category']))
after = Counter(r['category'] for r in J['rows'])
J['totals_round61'] = dict(before); J['totals'] = dict(after)
os.makedirs(A + '/ledger', exist_ok=True)
json.dump(J, open(A + '/ledger/model_ledger.json', 'w'), indent=1)
md = open(L + '/model_ledger.md').read()
tab = '| class | before round 62 (as merged) | round 62 (a62: engine62.js, NURBS generators) |\n|---|---|---|\n'
for k in ['MATCHED', 'DIFFERENT', 'UNMEASURED-BUILT', 'RECORDED-ONLY', 'NOT-APPLICABLE']: tab += '| %s | %s | %s |\n' % (k, before.get(k, 0), after.get(k, 0))
tab += '| total | %d | %d |\n' % (sum(before.values()), sum(after.values()))
md, nsub = re.subn(r'## Totals\n\n.*?\n\n## Entries', lambda m: '## Totals\n\n' + tab + '\nRound 62 (workspace a62): Create > Curve > Fillet Intersection and Modify > Surf. Mesh > '
            'Trim by Projection now match every measured case (update_ledger62.py); Birail, Curve Net, Extrusion - 2 Profiles, Fillet Intersection '
            '(surfaces), Intersect Surfaces, Extend to Curve and Shift UV stay DIFFERENT, with new Softimage tests m62.* written (a62/next_tests_62.py). '
            'Earlier rounds: model_ledger.json totals_round*.\n\n## Entries', md, flags=re.S)
assert nsub == 1
lines = md.split('\n'); rows = J['rows']; k = 0
for i, l in enumerate(lines):
    if re.match(r'\| \d+ \|', l):
        cells = l.split(' | '); r = rows[k]; k += 1
        if k - 1 in touched:
            cells[3] = r['afterimage'].replace('|', '/'); cells[4] = r['category']; cells[5] = r['evidence'].replace('|', '/').replace('\n', ' ')
            if len(cells) > 6: cells[6] = str(r.get('tests') or '').replace('|', '/') + (' |' if cells[6].endswith('|') else '')
            lines[i] = ' | '.join(cells)
assert k == len(rows), (k, len(rows))
open(A + '/ledger/model_ledger.md', 'w').write('\n'.join(lines))
print('before', dict(before)); print('after ', dict(after))
for e in changed: print('  %d %s: %s -> %s' % e)
for i in touched: print('  %d %s: %s' % (i, rows[i]['entry'], rows[i]['category']))
