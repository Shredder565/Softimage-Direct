#!/usr/bin/env python3
"""update_ledger68.py: re-class the Model ledger entries touched by round 68 (engine68.js). Starts from the CURRENT cmp27/model_ledger.json / .md.
MATCHED: every measured case matches ("fitted" in the evidence where a fitted constant did it). BEST-GUESS (new class): closer than before but some case
differs, or every case matches only because of a table of the measured values / a rule taken from a single measurement. DIFFERENT entries that were only
examined get a note. Results are read from the compare*_last.json of a suite run (SUITE) and src/cmp68.
Usage: update_ledger68.py [ledger folder] [suite copy folder] [output folder]"""
import json, re, os, sys
from collections import Counter
A = '/home/claude/work/a68'; arg = sys.argv[1:] + [None] * 3
LED = arg[0] or '/home/claude/preview-src/cmp27'; SUITE = arg[1] or A + '/suite_src'; OUT = arg[2] or A + '/ledger'
J = json.load(open(LED + '/model_ledger.json')); R = {}
for f in ['27', '41', '42', '46', '48', '51', '53', '60', '64', '65']:
    p = '%s/cmp%s/compare%s_last.json' % (SUITE, f, f)
    if os.path.exists(p):
        for k, v in json.load(open(p)).items(): R[k] = v if isinstance(v, str) else v[0] if isinstance(v, list) else v.get('st', str(v))
pre = lambda *p: sorted(k for k in R if k.startswith(p))
S1, S2, M, B = 'Create > Surf. Mesh > ', 'Create > Poly. Mesh > ', 'MATCHED', 'BEST-GUESS'
bir = ('part 11: the profile is turned once to the first rail chord and never again; control point i goes to A + t W + (|W| / |chord|)(p - t chord), t = smoothstep of its knot average (no fitted number). '
       'm62.birail.* 5/5 (were 2/5; max error 1.015 -> 0), gen6.Birail 41/43 (were 30/43; max error 0.42 -> 0; cmp22/compare_gen7.py). Still different: a closed circle as the profile (Softimage makes an unrelated '
       '28-point / 13-point stand-in shape; ours sweeps the circle). Snap off rests on one measurement')
e2p = ('part 12: first curve = shape, third and second = rails; turned and sized once, each end carried by its own rail and turned with that rail\'s tangent, blended by smoothstep (no fitted number). m62.e2p.* 4/4 (were 0/4), '
       'm10 ... Mesh.forms MATCH (288 points), m10 ... Nurbs.forms every listed control point within 0.001 (was: 48 points against 361) but the rail knots run 0..16 here and 0..1 in Softimage. Still different: m27.gen (closed circle as the shape: Softimage\'s stand-in shape)')
net = ('part 10: three curved curves crossed by two lines: the surface goes straight across through the middle curve along the mean of its two chord slopes. Every measured case matches (m62.crvnet 10/10, were 7/10; m10 CurveNet.*.curved MATCH). '
       'fitted: the across knot E = sum of the two mean distances / mean polygon length of the FIRST TWO curves (0.7808 three times, 0.7183 once) is a reading of the numbers. Four or more curved curves are not measured')
ENT = {
 'Modify > Deform > Wave': (B, ['m27.deform2.Wave'] + pre('m16.wave.', 'm51.wave.', 'm63.wave.'), 'part 1: the envelope comes earlier by span x k(start frame); k is a TABLE of the three measured starts (5: 0.0004073, 10: 0.000999, 20: 0.0023346, 0 at 1, straight lines between), so the measured starts match '
   'because they are in the table (before: m63.wave 1/4, max error 0.36); other starts are interpolated guesses. A frame set by value may now pass 100 (measured at 140 and 151)'),
 'Modify > Surf. Mesh > Extend to Curve': (M, ['m27.srfmod.ExtendToCurve', 'm10.srfmod.ExtendToCurve.bndry'] + pre('m62.extend.'), 'part 2, fitted: the extension span is taken as exactly 1 when the length ratio lies in 0.8668..1.1135 (the midpoints between the measured kept 0.8224 / 1.2046 and snapped 0.9112 / 1.0223 ratios). Before: 5 of 9 (span 0.02..0.09 off)'),
 'Get > Property > Texture Projection > Unique UVs (polymesh)': (B, ['m16.prop.proj.UniqueUV', 'm16.prop.proj.UniqueUV.sphere'] + pre('m51.prop.uniqueuv.', 'm63.uuv.'), 'part 3: islands by merging neighbours by normal angle (fitted limit 60 degrees), flattened on the mean normal, turned to the smallest rectangle, packed in rows (fitted: order and scale from one '
   'flat island and the cube). Before: no UVs at all (0/17). Still different: 3 x 1 / 3 x 3 grids (Softimage turns them 90 degrees), cylinder and sphere (layout not reproduced), m51 strip2 (the test object has other point numbers than the measured one)'),
 'Create > Skeleton > Chain Preferred Axis': (B, ['m27.skel.ChainPreferredAxis', 'm10.skel.ChainPreferredAxis.bone1', 'm44.prefaxis.bone1.up', 'm46.prefaxis.mid.up'] + pre('m63.prefaxis.'), 'part 4: after the effector moves the bones before the preferred-axis bone stay and the last two are solved with that bone\'s Z towards the null. '
   'Every measured case matches (moveeff was 1.4 units off), but why the first bone stays, and longer tails, are unknown: a rule from ONE measurement, hence BEST-GUESS'),
 'Create > Skeleton > Create Chain from Curve': (B, ['m10.skel.CreateChainFromCurve.arc5', 'm10.skel.CreateChainFromCurve.arc3cns'] + pre('m63.chaincrv.'), 'part 14: a constrained chain now follows its curve: targets at k x the ORIGINAL length along the changed curve. m63.chaincrv.arc3cns.crv: bone angles 0.08 / 0.11 degrees off (were 0.08 / 6.6), effector 0.0017 off (was 0.23); the middle target\'s extra 0.012 is not explained'),
 'Create > Curve > Intersect Surfaces': (B, None, 'part 5: cubic curves through the crossings of the first surface\'s U knot lines, split at seams and where the cut touches a border, refined to the 0.01 tolerance (cmp68/isect68.py). Largest distance between the measured and our curve over 13 curved cuts 0.018 (was 0.024..0.55); same pieces in all; '
   'same control-point count in 8 of 13, control points within 0.003..0.03 in the 7 of them listed in the same order. None within 0.001: Softimage\'s fit carries its own noise (up to 0.02 off the true cut), so only the straight cut MATCHES'),
 S1 + 'Fillet Intersection': (B, ['m27.gen.SurfaceFillet'] + pre('m62.srffillet.'), 'part 9: a true rolling-ball fillet of 3 control points across (cmp68/fillet68.py: section exact at Rad 0.1 / 0.5 / 1; before a blend of another shape, 85 points). fitted: row spacing (8 + 4 Rad) / 15. Rows 20 / 18 / 16 (measured 20 / 18 / 15); along the cut control points up to 0.034 / 0.167 off; '
   'the end knots are guessed. The menu entry uses Rad 0.1. Curved surfaces work but are not measured'),
 S1 + 'Birail': (B, None, bir), S2 + 'Birail': (B, None, bir),
 S1 + 'Curve Net': (M, ['m27.gen.CurveNet.Nurbs', 'm10.gen.CurveNet.Nurbs.groups', 'm10.gen.CurveNet.Nurbs.curved'] + [k for k in pre('m62.crvnet.') if 'Nurbs' in k], net),
 S2 + 'Curve Net': (M, ['m27.gen.CurveNet.Mesh', 'm10.gen.CurveNet.Mesh.groups', 'm10.gen.CurveNet.Mesh.curved'] + [k for k in pre('m62.crvnet.') if 'Mesh' in k], net),
 S1 + 'Extrusion - 2 Profiles': (B, ['m27.gen.Extrusion2Profiles.Nurbs', 'm10.gen.Extrusion2Profiles.Nurbs.forms'] + [k for k in pre('m62.e2p.') if 'Nurbs' in k], e2p),
 S2 + 'Extrusion - 2 Profiles': (B, ['m27.gen.Extrusion2Profiles.Mesh', 'm10.gen.Extrusion2Profiles.Mesh.forms'] + [k for k in pre('m62.e2p.') if 'Mesh' in k], e2p),
 'Modify > Poly. Mesh > Weld Point Tool': (B, pre('m10.weld.', 'm44.weld.', 'm46.weld.') + ['m27.poly.WeldPointTool'], 'part 6: when the edge that closes a loop runs into the point kept so far, its first point is kept (fitted to m10 cube 0,1,2,3, which now matches; no other case changes). Still different: cube 0,1,4,5 (same points and polygons, another number kept)'),
 'Modify > Poly. Mesh > Duplicate Polygons': (M, ['m27.poly.DuplicatePolygons'] + pre('m39.duplicate.', 'm58.dup.'), 'part 7: with k outline edges on the mesh border the last k copies and walls come first, highest first: one rule, every point and polygon by number (before 7 of 12)'),
 'Modify > Poly. Mesh > Dice Polygons': (B, pre('m58.dice.'), 'part 8: one numbering rule for parallel cuts, no fitted number: by number 31 of 34 fresh measurements (cmp60 dice.strict; before 15). Still different by number: the three Grid-like cases with Disconnect Edges on (same places); cmp22 part 1 120/120, cmp16 unchanged'),
 'Modify > Poly. Mesh > Symmetrize Polygons': (M, None, 'no change in AfterImage: the one open case (cmp12 Sphere.obj, "4 polygons not found") was a limit of that script, which looks polygons up by position while only 100 of 116 points are listed. By number (cmp68/strict68.py) all 100 listed points and all 128 polygons are the same; Cube and Grid too; cmp16 has no differing Symmetrize line'),
 'Modify > Deform > by Cage': (M, ['m27.deform2.byCage'] + pre('m63.cage.'), 'part 15: each point keeps its place and height over every triangle of the rest cage; weights 1 / (distance + 1)^4. Every printed point of all cases within 0.0001 (max error was 2.6). fitted: the form 1 / (d + c)^p gave p 3.9998, c 0.9996, taken as 4 and 1. compare41\'s two byCage lines still say DIFF: that script moves / '
   'scales the cage points in the object\'s frame, Softimage used each point\'s own; with the cage points Softimage printed (m63.cage.m10moved / m10scaled, the same two measurements) both MATCH'),
 'Get > Primitive > Polygon Mesh > Soccer Ball': (B, None, 'part 13 (takes the place of engine67\'s ball, which had the counts but another pose): a football built from its pattern: 542 points / 540 polygons as measured (was 60 / 32), closed; the 100 listed points lie 0.020 on average, at most 0.050, from ours (radius 9.4). fitted: mean angles and radii. Softimage\'s ball is hand-shaped (0.07 uneven): not exact; point order and unlisted points are guesses'),
}
bo = 'examined, unchanged: Softimage numbers the points by first use, cut pieces come before whole polygons, whole cube faces come in the order 1,3,0,2,5 and cut ones 4,3,5 whichever mesh is first, but the second mesh\'s pieces change order between modes (0,1,2 / 1,2,0 / 3,2,0,5) and start corners follow no rule found'
NOTE = {x + ' > Poly. Mesh > Boolean > ' + m: bo for x in ('Create', 'Modify') for m in ('Difference', 'Intersect', 'Union')}
NOTE.update({
 'Modify > Deform > by Spine': 'examined, unchanged: the two points of pntmove.r4 (2.8284, 0, +-2.8284) are exactly level with the curve\'s end; their nearest point is the end, yet they move as if it were 0.02 span before it: looks like a search that stops early; not reproduced (max error 0.0134)',
 'Modify > Poly. Mesh > Quadrangulate': 'examined, unchanged: at exactly 45 degrees all pole pairs differ from the limit by 3e-14 only, alike for the pair Softimage leaves and those it joins; no tie rule justified (57 polygons, ours 56)',
 'Modify > Poly. Mesh > Apply Slice Between Two Vertices': 'examined, unchanged: 6 of 7; the sphere case makes the 6 new points in another order (same places); one case only, no rule found',
 'Modify > Poly. Mesh > Bevel Components': 'not worked on: rounded junction middles and some miters stay as described above',
 'Modify > Poly. Mesh > Polygon Reduction': 'not worked on',
 'Create > Text > Curves': 'unchanged: AfterImage draws its own font; Softimage\'s glyph outlines are font data and are not copied', 'Create > Text > Planar Mesh': 'unchanged: own font, see Text > Curves', 'Create > Text > Solid Mesh': 'unchanged: own font, see Text > Curves',
 'Modify > Curve > Add-Point Tool by Bezier-Knot Points': 'unchanged: no measurement of Bezier-knot input exists, so there is nothing to fit a guess to'})
before = Counter(r['category'] for r in J['rows']); touched = set(); seen = set()
strip = lambda s: re.sub(r' \| round 68 \(.*$', '', s, flags=re.S)
for i, r in enumerate(J['rows']):
    e = r['entry']
    if e in ENT:
        cls, ts, note = ENT[e]; seen.add(e); c0 = r['category']; det = ''
        if ts is not None:
            c = [(t, R[t]) for t in ts if R.get(t) in ('MATCH', 'DIFF')]; m = sum(v == 'MATCH' for _, v in c); det = '. Cases now %d/%d%s' % (m, len(c), '; DIFF: ' + ', '.join(t for t, v in c if v == 'DIFF') if m < len(c) else '')
            assert c or e.endswith('Dice Polygons'), e
            if cls == M: assert m == len(c), (e, c)
            for t in ts:
                if t in R and t not in str(r.get('tests') or ''): r['tests'] = (str(r.get('tests') or '') + ', ' + t).strip(', ')
        r['category'] = cls; r['evidence'] = strip(r['evidence']) + ' | round 68 (a68, engine68.js): ' + note + det; touched.add(i); print('%-62s %s -> %s %s' % (e, c0, cls, det[2:]))
    elif e in NOTE: seen.add(e); r['evidence'] = strip(r['evidence']) + ' | round 68 (a68): ' + NOTE[e]; touched.add(i)
assert not (set(ENT) | set(NOTE)) - seen, (set(ENT) | set(NOTE)) - seen
after = Counter(r['category'] for r in J['rows']); merged = 'class_note_round68' in J; before = Counter(J['totals_round65']) if merged else before; J['totals_round65'] = dict(before); J['totals'] = dict(after)  # (run again on its own output: the earlier totals are kept)
J['class_note_round68'] = 'BEST-GUESS: closer than before by a stated approximation; some measured case still differs, or the cases match only through a table of measured values / a rule from one measurement'
os.makedirs(OUT, exist_ok=True); json.dump(J, open(OUT + '/model_ledger.json', 'w'), indent=1)
md = open(LED + '/model_ledger.md').read(); K = ['MATCHED', 'BEST-GUESS', 'DIFFERENT', 'UNMEASURED-BUILT', 'RECORDED-ONLY', 'NOT-APPLICABLE']
md = md.replace('DIFFERENT (measured, not matching), UNMEASURED', 'BEST-GUESS (round 68: %s), DIFFERENT (measured, not matching), UNMEASURED' % J['class_note_round68'].split(': ', 1)[1], 1)
tab = '| class | before round 68 | round 68 (engine68.js) |\n|---|---|---|\n' + ''.join('| %s | %d | %d |\n' % (k, before.get(k, 0), after.get(k, 0)) for k in K) + '| total | %d | %d |\n' % (sum(before.values()), sum(after.values()))
md = re.sub(r'## Totals\n\n.*?\n\n## Entries', lambda _: '## Totals\n\n' + tab + '\nRound 68 (workspace a68): best guesses and newly found rules (engine68.js, src/cmp68), entries re-classed by update_ledger68.py. Earlier rounds: model_ledger.json totals_round*.\n\n## Entries', md, flags=re.S)
lines = md.split('\n'); k = 0
for i, l in enumerate(lines):
    if re.match(r'\| \d+ \|', l):
        c = l.split(' | '); r = J['rows'][k]
        assert c[1] == r['entry'], (c[1], r['entry'])
        if k in touched or c[4] != r['category']:
            c[4] = r['category']; c[5] = r['evidence'].replace('|', '/').replace('\n', ' ')
            if len(c) == 7: c[6] = str(r.get('tests') or '').replace('|', '/') + ' |'
            lines[i] = ' | '.join(c)
        k += 1
assert k == len(J['rows']); open(OUT + '/model_ledger.md', 'w').write('\n'.join(lines)); print(dict(before)); print(dict(after))
