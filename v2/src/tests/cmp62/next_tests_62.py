# Next Softimage tests (workspace a62): the NURBS generators still DIFFERENT in the Model ledger. Names start with "m62.".
# Every generator test prints the new object's control points (NEWGEO27 / GEO), its curve knots (CRV27), its surface knots (SRF10 and SRF46)
# and the operator's settings. No dialogs, picks, isoline selections, ContinuityManager or InsertNurbsCrvKnot.
# Why:
#  - Curve Net: measured twice (4 lines -> one bilinear patch; three curved u lines -> a patch with the MIDDLE line's shape at both ends,
#    v knots 0,0.7808). Which u line gives the shape, and where 0.7808 comes from, needs the variants below.
#  - Extrusion - 2 Profiles: measured once (arc;arc1;circle -> 19 x 19 control points). Simple straight / single-arc inputs show the roles.
#  - Birail: straight, symmetric curved and widening rails match; rails whose two ends differ in height or turn (climb, bent, mixed) do not:
#    the end row is not a linear image of the profile. Straight profiles and a rail that only climbs isolate the rule.
#  - Fillet Intersection (surfaces): measured once (two crossing grids, Rad 0.1): 20 rows, interior spacing 0.56, ends uneven.
#  - Intersect Surfaces: the fitted curve's data points look like the crossings of the FIRST surface's knot lines; sphere / cylinder with other
#    U subdivisions test that.
#  - Shift UV: measured only as "no change" on the cylinder; print knots on open and closed surfaces with whole-span shifts.
#  - Extend to Curve: measured once (bndry[0] to a rotated arc); other boundaries and a straight target line.
if __name__ == "__main__":
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    HELP = ''
H62 = '  NewScene , False\n  Dim o, o2, o3, ops, op, s, n0, x, i, k, a\n  On Error Resume Next\n  s = ""\n'
HELP += '''
Function NEWS62(n0, ops)
  Dim s, o
  s = ""
  On Error Resume Next
  If ActiveSceneRoot.Children.Count > n0 Then
    Set o = LASTOBJ()
    s = s & NEWGEO27(n0) & CRV27(o) & SRF10(o) & SRF46(o)
    s = s & PARAMS10(OPOF10(ops, o))
  Else
    s = s & " nothing-created"
  End If
  Err.Clear
  NEWS62 = s & ERRS("NEWS62")
End Function
Function GEN62(preset, fam, forms, n0)
  Dim f, s, ops
  s = ""
  On Error Resume Next
  For Each f In forms
    If ActiveSceneRoot.Children.Count = n0 Then
      Set ops = ApplyGenOp(preset, fam, f, 3, siPersistentOperation, siKeepGenOpInputs)
      s = s & " try(" & f & ")" & ERRS("apply")
    End If
  Next
  GEN62 = s & NEWS62(n0, ops)
End Function
Function TOPO62(preset, conn, o)
  Dim s, ops
  s = ""
  On Error Resume Next
  Set ops = ApplyTopoOp(preset, conn)
  s = s & ERRS("ApplyTopoOp") & " " & GEO(o) & CRV27(o) & SRF10(o) & SRF46(o) & HIST27(o)
  s = s & PARAMS10(OPOF10(ops, o))
  Err.Clear
  TOPO62 = s & ERRS("TOPO62")
End Function
'''
def gen(name, setup, preset, fams, forms):
    for fam in fams:
        T('%s.%s' % (name, 'Nurbs' if fam == 'NurbsSurface' else 'Mesh' if fam == 'MeshSurface' else 'Crv'), H62 + setup + '''
  n0 = ActiveSceneRoot.Children.Count
  s = s & GEN62("%s", "%s", Array(%s), n0)
  T = s & ERRS("end")''' % (preset, fam, ', '.join('"%s"' % f for f in forms)))
BOTH = ['NurbsSurface', 'MeshSurface']
# ---------------------------------------------------------------- 1. Curve Net
U3 = lambda nm, z, y: '  CURVE3 "%s", Array(0, 0, %g), Array(1.3, %g, %g), Array(2.7, %g, %g), Array(4, 0, %g)\n' % (nm, z, y, z, y, z, z)
VL = '  LINE3 "v0", Array(0, 0, 0), Array(0, 0, 4)\n  LINE3 "v1", Array(4, 0, 0), Array(4, 0, 4)\n'
gen('m62.crvnet.lines3', '  LINE3 "u0", Array(0, 0, 0), Array(4, 0, 0)\n  LINE3 "u1", Array(0, 0, 2), Array(4, 0, 2)\n  LINE3 "u2", Array(0, 0, 4), Array(4, 0, 4)\n' + VL,
    'CrvNet', BOTH, ['u0,u1,u2;v0,v1'])
gen('m62.crvnet.curved2', U3('u0', 0, 1) + U3('u1', 4, 1) + VL, 'CrvNet', BOTH, ['u0,u1;v0,v1'])
gen('m62.crvnet.curved2b', U3('u0', 0, 1) + U3('u1', 4, 2) + VL, 'CrvNet', BOTH, ['u0,u1;v0,v1'])
gen('m62.crvnet.curved3mid1', U3('u0', 0, 2) + U3('u1', 2, 1) + U3('u2', 4, 2) + VL, 'CrvNet', ['NurbsSurface'], ['u0,u1,u2;v0,v1'])
gen('m62.crvnet.curved3first', U3('u0', 0, 3) + U3('u1', 2, 1) + U3('u2', 4, 2) + VL, 'CrvNet', ['NurbsSurface'], ['u0,u1,u2;v0,v1'])
gen('m62.crvnet.curved3.vfirst', U3('u0', 0, 1) + U3('u1', 2, 2) + U3('u2', 4, 1) + VL, 'CrvNet', ['NurbsSurface'], ['v0,v1;u0,u1,u2'])
gen('m62.crvnet.square3x3', '  LINE3 "u0", Array(0, 0, 0), Array(4, 0, 0)\n  LINE3 "u1", Array(0, 0, 2), Array(4, 0, 2)\n  LINE3 "u2", Array(0, 0, 4), Array(4, 0, 4)\n'
    '  LINE3 "v0", Array(0, 0, 0), Array(0, 0, 4)\n  LINE3 "v1", Array(2, 0, 0), Array(2, 0, 4)\n  LINE3 "v2", Array(4, 0, 0), Array(4, 0, 4)\n', 'CrvNet', ['NurbsSurface'], ['u0,u1,u2;v0,v1,v2'])
# ---------------------------------------------------------------- 2. Extrusion - 2 Profiles (which input is which)
gen('m62.e2p.lines', '  LINE3 "p1", Array(-2, 0, 0), Array(-2, 0, 4)\n  LINE3 "p2", Array(2, 0, 0), Array(2, 0, 4)\n  LINE3 "x", Array(-2, 0, 0), Array(2, 0, 0)\n',
    'ExtrusionTwoProfiles', BOTH, ['p1;p2;x'])
gen('m62.e2p.lines.xfirst', '  LINE3 "p1", Array(-2, 0, 0), Array(-2, 0, 4)\n  LINE3 "p2", Array(2, 0, 0), Array(2, 0, 4)\n  LINE3 "x", Array(-2, 0, 0), Array(2, 0, 0)\n',
    'ExtrusionTwoProfiles', ['NurbsSurface'], ['x;p1;p2'])
gen('m62.e2p.arcprofile', '  CURVE3 "p1", Array(-2, 0, 0), Array(-2, 1, 1.3), Array(-2, 1, 2.7), Array(-2, 0, 4)\n  LINE3 "p2", Array(2, 0, 0), Array(2, 0, 4)\n  LINE3 "x", Array(-2, 0, 0), Array(2, 0, 0)\n',
    'ExtrusionTwoProfiles', ['NurbsSurface'], ['p1;p2;x'])
# ---------------------------------------------------------------- 3. Birail with simple inputs
RAILS = '  LINE3 "rail1", Array(-2, 0, -4), Array(-2, %s, 4)\n  LINE3 "rail2", Array(2, 0, -4), Array(2, 0, 4)\n'
gen('m62.birail.line.climb', RAILS % '2' + '  LINE3 "prof", Array(-2, 0, -4), Array(2, 0, -4)\n', 'Birail', ['NurbsSurface'], ['prof;rail1;rail2'])
gen('m62.birail.poly.climb', RAILS % '2' + '  POLY7 "prof", 1, Array(Array(-2, 0, -4), Array(0, 1, -4), Array(2, 0, -4))\n', 'Birail', ['NurbsSurface'], ['prof;rail1;rail2'])
gen('m62.birail.cubic.climb', RAILS % '2' + '  CURVE3 "prof", Array(-2, 0, -4), Array(-1, 1, -4), Array(1, 1, -4), Array(2, 0, -4)\n', 'Birail', ['NurbsSurface'], ['prof;rail1;rail2'])
gen('m62.birail.cubic.climb4', RAILS % '4' + '  CURVE3 "prof", Array(-2, 0, -4), Array(-1, 1, -4), Array(1, 1, -4), Array(2, 0, -4)\n', 'Birail', ['NurbsSurface'], ['prof;rail1;rail2'])
gen('m62.birail.cubic.sideways', '  LINE3 "rail1", Array(-2, 0, -4), Array(-3, 0, 4)\n  LINE3 "rail2", Array(2, 0, -4), Array(2, 0, 4)\n'
    '  CURVE3 "prof", Array(-2, 0, -4), Array(-1, 1, -4), Array(1, 1, -4), Array(2, 0, -4)\n', 'Birail', ['NurbsSurface'], ['prof;rail1;rail2'])
# ---------------------------------------------------------------- 4. Fillet Intersection (surfaces)
for rad in ['0.1', '0.5', '1']:
    T('m62.srffillet.grids.rad' + rad.replace('.', 'p'), H62 + '''  CreatePrim "Grid", "NurbsSurface"
  CreatePrim "Grid", "NurbsSurface"
  Rotate "grid1", 90, 0, 0, siRelative, siLocal, siObj, siXYZ
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("SrfFillet", "NurbsSurface", "grid;grid1", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("apply")
  ops(0).Parameters("startrad").Value = %s
  ops(0).Parameters("endrad").Value = %s
  s = s & NEWS62(n0, ops)
  T = s & ERRS("end")''' % (rad, rad))
T('m62.srffillet.grids.small', H62 + '''  Set o = CreatePrim("Grid", "NurbsSurface")
  SetValue "grid.surfmsh.geom.subdivu", 2
  SetValue "grid.surfmsh.geom.subdivv", 2
  Set o2 = CreatePrim("Grid", "NurbsSurface")
  SetValue "grid1.surfmsh.geom.subdivu", 2
  SetValue "grid1.surfmsh.geom.subdivv", 2
  Rotate "grid1", 90, 0, 0, siRelative, siLocal, siObj, siXYZ
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("SrfFillet", "NurbsSurface", "grid;grid1", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("apply") & NEWS62(n0, ops)
  T = s & ERRS("end")''')
# ---------------------------------------------------------------- 5. Intersect Surfaces: data points at the first surface's knot lines?
for nm, setup, conn in [
        ('sphere4.grid', '  Set o = CreatePrim("Sphere", "NurbsSurface")\n  SetValue "sphere.surfmsh.geom.subdivu", 4\n  CreatePrim "Grid", "NurbsSurface"\n  Translate "grid", 0, 1, 0, siRelative, siView, siObj, siXYZ\n', 'sphere;grid'),
        ('sphere12.grid', '  Set o = CreatePrim("Sphere", "NurbsSurface")\n  SetValue "sphere.surfmsh.geom.subdivu", 12\n  CreatePrim "Grid", "NurbsSurface"\n  Translate "grid", 0, 1, 0, siRelative, siView, siObj, siXYZ\n', 'sphere;grid'),
        ('sphere.gridy0', '  CreatePrim "Sphere", "NurbsSurface"\n  CreatePrim "Grid", "NurbsSurface"\n', 'sphere;grid'),
        ('grid2.sphere', '  CreatePrim "Sphere", "NurbsSurface"\n  Set o = CreatePrim("Grid", "NurbsSurface")\n  SetValue "grid.surfmsh.geom.subdivu", 2\n  SetValue "grid.surfmsh.geom.subdivv", 2\n  Translate "grid", 0, 1, 0, siRelative, siView, siObj, siXYZ\n', 'grid;sphere'),
        ('cylinder4.grid', '  Set o = CreatePrim("Cylinder", "NurbsSurface")\n  SetValue "cylinder.surfmsh.geom.subdivu", 4\n  CreatePrim "Grid", "NurbsSurface"\n  Translate "grid", 0, 0.5, 0, siRelative, siView, siObj, siXYZ\n', 'cylinder;grid'),
        ('sphere.rot.grid', '  CreatePrim "Sphere", "NurbsSurface"\n  Rotate "sphere", 0, 30, 0, siRelative, siLocal, siObj, siXYZ\n  CreatePrim "Grid", "NurbsSurface"\n  Translate "grid", 0, 1, 0, siRelative, siView, siObj, siXYZ\n', 'sphere;grid')]:
    T('m62.intersect.' + nm, H62 + setup + '''  n0 = ActiveSceneRoot.Children.Count
  s = s & GEN62("SrfIntersect", "NurbsCurve", Array("%s"), n0)
  T = s & ERRS("end")''' % conn)
# ---------------------------------------------------------------- 6. Shift UV (whole-span and half-span shifts, open and closed)
for prim_, vals in [('Cylinder', [('1', '0'), ('0', '1'), ('2', '0'), ('0.5', '0')]), ('Grid', [('1', '0'), ('0.5', '0.5')]), ('Sphere', [('1', '0')])]:
    for u, v in vals:
        T('m62.shiftuv.%s.u%s.v%s' % (prim_.lower(), u.replace('.', 'p'), v.replace('.', 'p')), H62 + '''  Set o = CreatePrim("%s", "NurbsSurface")
  s = s & " before:" & GEO(o) & SRF10(o)
  Set ops = ApplyTopoOp("SrfShift", "%s")
  s = s & ERRS("ApplyTopoOp")
  Set op = OPOF10(ops, o)
  op.Parameters("shiftu").Value = %s
  op.Parameters("shiftv").Value = %s
  s = s & ERRS("set") & " after:" & GEO(o) & SRF10(o) & SRF46(o) & HIST27(o) & PARAMS10(op)
  T = s & ERRS("end")''' % (prim_, prim_.lower(), u, v))
# ---------------------------------------------------------------- 7. Extend to Curve: other boundaries, straight target
ARC = '  CreatePrim "Arc", "NurbsCurve"\n  Rotate "arc", 90, 0, 0, siRelative, siLocal, siObj, siXYZ\n  Translate "arc", -2, 0, -8, siRelative, siView, siObj, siXYZ\n'
for b in ['1', '2', '3']:
    T('m62.extend.arc.bndry' + b, H62 + '  Set o = CreatePrim("Grid", "NurbsSurface")\n' + ARC + '  s = s & TOPO62("ExtendSrfToCrv", "grid.bndry[%s];arc", o)\n  T = s & ERRS("end")' % b)
for b in ['0', '1', '2', '3']:
    T('m62.extend.line.bndry' + b, H62 + '  Set o = CreatePrim("Grid", "NurbsSurface")\n  LINE3 "ln", Array(-4, 0, -6), Array(4, 0, -6)\n'
      '  s = s & TOPO62("ExtendSrfToCrv", "grid.bndry[%s];ln", o)\n  T = s & ERRS("end")' % b)
T('m62.extend.line.cont0', H62 + '  Set o = CreatePrim("Grid", "NurbsSurface")\n  LINE3 "ln", Array(-4, 0, -6), Array(4, 0, -6)\n'
  '  Set ops = ApplyTopoOp("ExtendSrfToCrv", "grid.bndry[0];ln")\n  s = s & ERRS("apply")\n  Set op = OPOF10(ops, o)\n  op.Parameters("cont").Value = 0\n'
  '  s = s & ERRS("set") & " " & GEO(o) & SRF10(o) & SRF46(o) & PARAMS10(op)\n  T = s & ERRS("end")')
