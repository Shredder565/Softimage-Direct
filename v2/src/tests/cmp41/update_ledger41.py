#!/usr/bin/env python3
"""update_ledger41.py: reclassify the Model ledger (cmp27/model_ledger.json / .md) from compare27.py (m27 tests, cmp27/compare27_last.json) AND
compare41.py (m10 tests, cmp41/compare41_last.json). Same rules as update_ledger34.py: for the tests of an entry (its m27 tests from the ledger's
'tests' column, its m10 tests from M10 below), any DIFF -> DIFFERENT; else any MATCH -> MATCHED (unless the entry's earlier evidence names a
structural difference, kept DIFFERENT); NOCHANGE, UNMEASURABLE and N.A. tests prove nothing: the class stays.
Entries whose m10 tests reach AfterImage only through a function the menu entry does not call are listed in SKIP41 and keep their class.
Usage: update_ledger41.py [compare27_last.json] [compare41_last.json]   (writes model_ledger.json / .md in place, prints the counts)"""
import json, re, os, sys
from collections import Counter
H = os.path.dirname(os.path.abspath(__file__)); L27 = os.path.join(os.path.dirname(H), 'cmp27')
R27 = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(L27, 'compare27_last.json')))
R41 = json.load(open(sys.argv[2] if len(sys.argv) > 2 else os.path.join(H, 'compare41_last.json')))
J = json.load(open(os.path.join(L27, 'model_ledger.json')))
names27 = [k for k in R27 if k.startswith('m27.')]
def expand(t):   # as update_ledger34.py
    out = []
    for part in re.split(r'\s*/\s+|;\s*|,\s*', t):
        part = part.strip()
        if not part.startswith('m27.') and out: part = out[-1].rsplit('.', 1)[0] + '.' + part.lstrip('.')
        if not part.startswith('m27.'): continue
        m = re.match(r'(m27\.[\w.]*?)\(([+.]?\w+)\)$', part)
        if m:
            b = m.group(1).rstrip('.'); out += [b, b + m.group(2).lstrip('+') if m.group(2).startswith('+') else b + m.group(2)]; continue
        m = re.match(r'(m27\.[\w.]*?)(\w+?)(\d+)-(\d+)$', part)
        if m: out += ['%s%s%d' % (m.group(1), m.group(2), i) for i in range(int(m.group(3)), int(m.group(4)) + 1)]; continue
        if part.endswith('.*'): out += [n for n in names27 if n.startswith(part[:-1])]; continue
        segs = part.split('/')
        out.append(segs[0])
        for s in segs[1:]: out.append(segs[0].rsplit('.', 1)[0] + '.' + s.lstrip('.'))
    return [o for o in out if o in R27]
P = lambda *pre: [n for n in R41 if any(n == 'm10.' + p or n.startswith('m10.' + p + '.') for p in pre)]
MATS = ['Phong', 'Lambert', 'Blinn', 'CookTorrance', 'Strauss', 'Anisotropic', 'Constant', 'ICEParticleVolume', 'AmbientOcclusion', 'Architectural', 'CarPaint',
        'ToonHost', 'ToonPaint', 'ToonPaintAmbient', 'ToonPaintandHost', 'ToonPaintHighlight', 'ToonPaintRimlight', 'ToonPaintRounded']
M10 = {59: P('zprim.StandIn'), 60: P('zprim.GeoShader'), 85: P('model.Man'), 86: P('model.Woman'), 89: P('model.ManCharacter'), 90: P('model.Bull'),
       91: P('model.Car'), 92: P('model.Fish'), 93: P('model.Horse'), 94: P('model.Lizard'), 95: P('model.Male'), 96: P('model.Trex'),
       97: P('mat.Assign'), 98: P('mat.UnAssign'), 99: P('mat.MakeLocal')}
for i, m in enumerate(MATS): M10[100 + i] = [n for n in R41 if n == 'm10.mat.' + m]
M10[100] += P('mat.Phong.ApplyShader')
pp = lambda ty: [n for n in R41 if n.startswith('m10.proj.place.') and n.endswith('.' + ty)]
M10.update({120: pp('UV'), 121: pp('PlanarXY'), 124: pp('Cylindrical'), 125: pp('Spherical'), 126: pp('Spatial'), 127: pp('Cubic'),
            136: P('tmap.twice.cube'), 137: P('tmap.PlanarYZ'), 138: P('tmap.PlanarXZ'), 139: P('tmap.Cylindrical'), 140: P('tmap.Spherical'),
            142: P('tmap.Cubic'), 143: P('tmap.Spatial'),
            173: P('crv.MakeKnotsBezier', 'crv.KnotPointsCubic'), 184: P('intersect'), 185: P('crv.Merge'), 187: P('gen.CurveNet.Nurbs'),
            190: P('gen.Extrusion2Profiles.Nurbs'), 191: P('foursided.Nurbs'), 192: P('gen.Loft.Nurbs'), 195: P('gen.Blend.Nurbs'), 198: P('gen.SurfaceMerge'),
            199: P('assemble'), 201: P('gen.SnapBoundary'), 203: P('gen.CurveNet.Mesh'), 206: P('gen.Extrusion2Profiles.Mesh'), 207: P('foursided.Mesh'),
            208: P('gen.Loft.Mesh'), 211: P('gen.Blend.Mesh'), 217: P('gen.MeshMerge'), 225: P('skel.ChainPreferredAxis'),
            227: P('skel.BreakChainAtBone'), 231: P('skel.ResetBoneToPreferredRotation'), 232: P('skel.AlignRootToFirstBone'), 233: P('skel.KeyAllBoneRotations'),
            234: P('skel.CreateChainFromCurve'), 235: P('zskel.CreateSpine'), 236: P('zskel.MakeTail'), 239: P('zskel.StoreApplySkeletonPose'),
            240: P('zskel.StoreApplySkeletonPose'), 242: P('skel.RemoveNeutralPose'), 249: P('text.PlanarMesh'), 250: P('text.SolidMesh'),
            271: P('comp.AttachVolumeDeform'), 275: P('crease'), 285: P('crv.MakeKnotsBezier'), 288: P('crv.MakeKnotsNonBezier'),
            291: P('crvmod.Inverse'), 292: P('crvmod.OpenClose'), 295: P('raisedeg'), 296: P('crvmod.Reparameterize'), 297: P('crvmod.SetKnotsMultiplicity'),
            298: P('crvmod.Stitch'), 299: P('zsrf.InsertKnotCurve'), 302: P('srfmod.OpenClose'), 306: P('srfmod.Reparameterize'),
            307: P('srfmod.ExtendToCurve', 'zsrf.ExtendToCurve'), 308: P('srfmod.Stitch'), 309: P('zsrf.Snip'), 310: P('srfmod.TrimByProjection'),
            311: P('srfmod.DeleteTrim'), 312: P('poly.AddPolygon', 'poly.CreatePolygon'), 313: P('poly.AddEdge'), 319: P('weld'),
            345: P('poly.TurnPolygonInternalEdges'), 357: P('poly.BridgeBoundary'), 359: P('deform.byCage'), 370: P('deform.Footprints'),
            376: P('deform.Wave'), 394: P('edit.CutPaste'), 395: P('edit.CopyPaste'), 396: P('edit.CopyPaste', 'edit.CutPaste')})
SKIP41 = {179: 'm10.crv.ExtractFromSurface.* MATCH through E41.extractSurfCurve, which the menu entry does not call (no knot-curve / boundary pick in AfterImage)',
          215: 'm10.gen.ExtractPolygons.cmd.delete: the measured source kept its polygons (the delete argument form was not honoured); the delete is not measured',
          282: 'm10.crvmod.AlignBezier.mode0-2: which menu entry runs which align mode is not established (their constants printed empty)',
          283: 'see entry 282', 284: 'see entry 282', 286: 'MakeCorner (7) not measured', 287: 'which mode Make Knot Segments Linear runs is not established',
          293: 'm10.zcrv.ShiftU.knot MATCH through E41.shiftU, which the menu entry does not call',
          300: 'm10.srfmod.RemoveKnot.* MATCH through E41.removeSrfKnot, which the menu entry does not call',
          242: 'Softimage refused RemoveNeutralPose in m27.skel.SetRemoveNeutralPose and in m10.skel.RemoveNeutralPose.*: not measured (as update_ledger34.py)'}
KEEP_DIFF = re.compile(r'but the original (makes|also makes)')
before = Counter(r['category'] for r in J['rows']); changed = []
for i, r in enumerate(J['rows']):
    num = i + 1
    t27 = [] if num in SKIP41 else expand(str(r.get('tests') or '')); t10 = [] if num in SKIP41 else M10.get(num, [])
    st = {t: R27[t] for t in t27}; st.update({t: R41[t] for t in t10})
    r['evidence'] = re.sub(r' \| compare41 round 41 \(a41\):.*$', '', r['evidence'])
    if num in SKIP41: r['evidence'] += ' | compare41 round 41 (a41): class kept: ' + SKIP41[num]
    if not t10: continue
    c0 = r['category']
    if any(v == 'DIFF' for v in st.values()): c = 'DIFFERENT'
    elif any(v == 'MATCH' for v in st.values()): c = 'DIFFERENT' if (c0 == 'DIFFERENT' and KEEP_DIFF.search(r['evidence'])) else 'MATCHED'
    else: c = c0
    r['evidence'] += ' | compare41 round 41 (a41): ' + ', '.join('%s %s' % (t.replace('m10.', ''), v) for t, v in st.items() if t.startswith('m10.'))
    if c != c0: changed.append((num, r['entry'], c0, c))
    r['category'] = c
after = Counter(r['category'] for r in J['rows'])
J['totals_round39'] = dict(before); J['totals'] = dict(after)
json.dump(J, open(os.path.join(L27, 'model_ledger.json'), 'w'), indent=1)
md = open(os.path.join(L27, 'model_ledger.md')).read()
order = ['MATCHED', 'DIFFERENT', 'UNMEASURED-BUILT', 'RECORDED-ONLY', 'NOT-APPLICABLE']
tab = '| class | before round 41 (ledger as merged with engine39) | round 41 (a41: compare27 + compare41) |\n|---|---|---|\n'
for k in order: tab += '| %s | %s | %s |\n' % (k, before.get(k, 0), after.get(k, 0))
tab += '| total | %d | %d |\n' % (sum(before.values()), sum(after.values()))
md = re.sub(r'## Totals\n\n.*?\n\n## Entries', '## Totals\n\n' + tab + '\nRound 41 (workspace a41): every m10 test of softimage-results10.txt compared by cmp41/compare41.py and every m27 test by '
            'cmp27/compare27.py; entries re-classed by cmp41/update_ledger41.py (a DIFF makes the entry DIFFERENT, a MATCH with no DIFF MATCHED; NOCHANGE, '
            'UNMEASURABLE and N.A. leave the class; entries whose m10 matches go through a function the menu does not call keep their class).\n\n## Entries', md, flags=re.S)
lines = md.split('\n'); rows = J['rows']; k = 0
for i, l in enumerate(lines):
    if re.match(r'\| \d+ \|', l):
        cells = l.split(' | '); r = rows[k]; k += 1
        cells[4] = r['category']; cells[5] = r['evidence'].replace('|', '/').replace('\n', ' ')
        lines[i] = ' | '.join(cells)
open(os.path.join(L27, 'model_ledger.md'), 'w').write('\n'.join(lines))
print('before', dict(before)); print('after ', dict(after))
for e in changed: print('  %d %s: %s -> %s' % e)
