#!/usr/bin/env python3
"""update_ledger64.py: add the round-64 evidence (engine64.js; the m62 tests of softimage-results25 via cmp64/compare64.py) to the NURBS-generator entries.
Start: the CURRENT /home/claude/preview-src/cmp27/model_ledger.json / .md (read only; 274/53/44/7/21 at the start of round 64).
Class rule as before: MATCHED only when every comparable measured line agrees; an entry whose comparisons are all NOCHANGE proves nothing
(as Modify > Surf. Mesh > Reparameterize: UNMEASURED-BUILT).
Usage: update_ledger64.py   (writes /home/claude/work/a64/ledger/model_ledger.json / .md)"""
import json, re, os
from collections import Counter
A = '/home/claude/work/a64'; L = '/home/claude/preview-src/cmp27'
J = json.load(open(L + '/model_ledger.json'))
C64 = {}
for line in open(A + '/cmp64/compare64_last.txt'):
    m = re.match(r'(MATCH|DIFF|NOCHANGE|NOT-LISTED)\s+(m62\.\S+)', line)
    if m: C64[m.group(2)] = m.group(1)
TOT = [l.strip() for l in open(A + '/cmp64/compare64_last.txt') if l.startswith('TOTAL')][0]
fam = lambda pre: ', '.join('%s %s' % (k.replace('m62.', 'm62:'), v) for k, v in C64.items() if k.startswith(pre))
NOTE = {
 'Curve Net': ('round 64 (a64, engine64.js; m62 tests of softimage-results25 via cmp64/compare64.py): built where the measurements settle it - '
     'all-straight nets -> the bilinear patch on the outer corners; two curved curves crossed by two lines -> the ruled surface between them, '
     'across-knots 0..E with E = mean paired control-point distance / mean control-polygon length; fast index along the family with more curves '
     '(a tie: the second group); mesh = the surface read once per span. %s; compare41 m10.gen.CurveNet.*.groups MATCH, .curved DIFF. '
     'Still DIFFERENT: three curved curves in one family (curved3*) give a ruled surface whose ends do not follow the outer curves; rule not found '
     '(AfterImage keeps its loft there and says so)'),
 'Extend to Curve': ('round 64 (a64, engine64.js): rebuilt from the m62 sweep - edge and target on one knot vector (union of both, line raised to '
     'a cubic), one cubic extension span of length E (original domain normalised to 1), continuity 0: L, thirds, B, original row (triple knot); '
     'continuity 2: L, L+(B-L)/3, Q2 so the surface still passes through B, original row without its first two points. E = mean |L_j-B_j| / '
     'mean control-row length: exact for 0.25, 1.25, 0.2862, 0.8224, 1.2046. %s; compare41 m10.srfmod.ExtendToCurve.bndry DIFF. Still DIFFERENT: '
     'the four cases whose mean ratio is near 1 (0.9112, 0.9193, 1.0223 twice) were measured with E exactly 1; with E = 1 given by hand they '
     'match to 5e-5 (every point), so only that choice is unexplained; no rule found, no threshold fitted'),
 'Shift UV': ('round 64 (a64): m62 tests via cmp64/compare64.py: %s - in Softimage the control points and knots stay as they were for shiftu/shiftv '
     '0, 0.5 and 1 on the cylinder, grid and sphere; setting 2 is refused (set failed). AfterImage leaves them too. Every comparison is NOCHANGE '
     '(agrees, proves nothing), so the entry moves to UNMEASURED-BUILT like Modify > Surf. Mesh > Reparameterize'),
 'Birail': ('round 64 (a64): no change in AfterImage; %s. The polyline profile on a climbing rail keeps its foot on the chord and its height '
     'along world Y scaled by the chord ratio (exact), but a cubic profile on the same rails deviates from that affine map (0.004-0.015 along, '
     '0.02-0.05 up, growing with the chord turn), so the end row is not an affine image of the profile; rule not found'),
 'Extrusion - 2 Profiles': ('round 64 (a64): no change; %s. The straight-input results are degenerate (repeated control points, a 3-point '
     'mesh) and depend on input order in a way not yet understood'),
 'Fillet Intersection#srf': ('round 64 (a64): no change; %s. Cross-section: rational quadratic, 3 control points (tangent point, corner, '
     'tangent point), knots 0,0,2r,2r; along the cut 20 / 18 / 15 rows for Rad 0.1 / 0.5 / 1 with interior knot spacing 0.56 / 0.667 / 0.8 and '
     'uneven end knots - the fitting rule is not found'),
 'Intersect Surfaces': ('round 64 (a64): no change; %s. Data points follow the first surface\'s knot lines (12 U spans -> 12 curve spans, '
     'rotated sphere -> start rotated with it) but the 4-span sphere gives 15 uneven spans, so the marching / fitting tolerance decides; not reproduced'),
}
PRE = {'Curve Net': 'm62.crvnet.', 'Extend to Curve': 'm62.extend.', 'Shift UV': 'm62.shiftuv.', 'Birail': 'm62.birail.', 'Extrusion - 2 Profiles': 'm62.e2p.',
       'Fillet Intersection#srf': 'm62.srffillet.', 'Intersect Surfaces': 'm62.intersect.'}
before = Counter(r['category'] for r in J['rows']); changed = []; touched = []
for i, r in enumerate(J['rows']):
    e = r['entry']; last = e.split(' > ')[-1]
    key = 'Fillet Intersection#srf' if e == 'Create > Surf. Mesh > Fillet Intersection' else last
    if key not in NOTE or e == 'Create > Curve > Fillet Intersection': continue
    c0 = r['category']; r['evidence'] += ' | ' + NOTE[key] % fam(PRE[key])
    r['tests'] = (str(r.get('tests') or '') + '; ' + PRE[key] + '*').strip('; ')
    if key == 'Shift UV': r['category'] = 'UNMEASURED-BUILT'
    if key in ('Curve Net', 'Extend to Curve'):
        r['afterimage'] = r['afterimage'] + (' / round 64: ApplyGenOp "CrvNet" and the menu build the measured nets (straight nets, two curved curves)' if key == 'Curve Net'
                                             else ' / round 64: ApplyTopoOp "ExtendSrfToCrv" "surface.bndry[N];curve" builds the measured extension')
    touched.append(i)
    if r['category'] != c0: changed.append((i, e, c0, r['category']))
after = Counter(r['category'] for r in J['rows'])
J['totals_round63'] = dict(before); J['totals'] = dict(after)
os.makedirs(A + '/ledger', exist_ok=True); json.dump(J, open(A + '/ledger/model_ledger.json', 'w'), indent=1)
md = open(L + '/model_ledger.md').read()
tab = '| class | before round 64 (as merged) | round 64 (a64: engine64.js, NURBS generators) |\n|---|---|---|\n'
for k in ['MATCHED', 'DIFFERENT', 'UNMEASURED-BUILT', 'RECORDED-ONLY', 'NOT-APPLICABLE']: tab += '| %s | %s | %s |\n' % (k, before.get(k, 0), after.get(k, 0))
tab += '| total | %d | %d |\n' % (sum(before.values()), sum(after.values()))
md, nsub = re.subn(r'## Totals\n\n.*?\n\n## Entries', lambda m: '## Totals\n\n' + tab + '\nRound 64 (workspace a64): the m62 measurements (softimage-results25, '
    'cmp64/compare64.py: ' + TOT.replace('|', '/') + '). Curve Net and Extend to Curve rebuilt where the data settle them (still DIFFERENT on '
    'the unsettled cases); Shift UV measured as no change everywhere -> UNMEASURED-BUILT; Birail, Extrusion - 2 Profiles, surface Fillet '
    'Intersection and Intersect Surfaces unchanged (update_ledger64.py). Earlier rounds: model_ledger.json totals_round*.\n\n## Entries', md, flags=re.S)
assert nsub == 1
lines = md.split('\n'); rows = J['rows']; k = 0
for i, l in enumerate(lines):
    if re.match(r'\| \d+ \|', l):
        cells = l.split(' | '); r = rows[k]; k += 1
        if k - 1 in touched:
            cells[3] = r['afterimage'].replace('|', '/'); cells[4] = r['category']; cells[5] = r['evidence'].replace('|', '/').replace('\n', ' ')
            if len(cells) > 6: cells[6] = str(r.get('tests') or '').replace('|', '/') + (' |' if cells[6].endswith('|') else '')
            lines[i] = ' | '.join(cells)
assert k == len(rows)
open(A + '/ledger/model_ledger.md', 'w').write('\n'.join(lines))
print('before', dict(before)); print('after ', dict(after))
for e in changed: print('  %d %s: %s -> %s' % e)
for i in touched: print('  %d %s: %s' % (i, rows[i]['entry'], rows[i]['category']))
