# Next Softimage tests (workspace a48): the Loft V knot for sections of different size, and Mesh Merge numbering.
# Style of cmp27/next_tests_46.py (exec with T and HELP); uses GEO, ERRS, NEWGEO27, LINE3, POLY7, SRF46 (round 46) only. Names start with "m48.".
if __name__ == "__main__":
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    HELP = open('/home/claude/preview-src/golden/helpers15.txt').read().replace('\r', '') if __import__('os').path.exists('/home/claude/preview-src/golden/helpers15.txt') else ''
H = '  NewScene , False\n  Dim o, o2, ops, s, n0\n  On Error Resume Next\n  s = ""\n'
GEN = '''
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("Loft", "NurbsSurface", "a,b", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("apply")
  If ActiveSceneRoot.Children.Count > n0 Then
    Set o = LASTOBJ()
    s = s & NEWGEO27(n0)
  End If
  T = s & ERRS("end")'''
# Loft V knot L (round 46: mean control-point distance fits equal sections, not sections of different size). Straight lines of different
# length (2-point and 4-point) and a square opened against a smaller square, to tell control points from curve points from lengths.
for nm, a, b in [('len', 'Array(0, 0, 0), Array(4, 0, 0)', 'Array(0, 0, 3), Array(2, 0, 3)'),
                 ('len.shift', 'Array(0, 0, 0), Array(4, 0, 0)', 'Array(1, 0, 3), Array(3, 0, 3)'),
                 ('len.rev', 'Array(0, 0, 0), Array(4, 0, 0)', 'Array(2, 0, 3), Array(0, 0, 3)')]:
    T('m48.loft.lines.' + nm, H + '  LINE3 "a", %s\n  LINE3 "b", %s' % (a, b) + GEN)
for nm, sc in [('half', '0.5'), ('quarter', '0.25'), ('double', '2'), ('ten', '10')]:
    T('m48.loft.circle.' + nm, H + '''
  CreatePrim "Circle", "NurbsCurve"
  CreatePrim "Circle", "NurbsCurve"
  SetValue "circle.circle.radius", 1
  SetValue "circle1.circle.radius", %s
  Translate "circle1", 0, 0, 3, siRelative, siView, siObj, siXYZ
  ''' % sc + GEN.replace('"a,b"', '"circle,circle1"'))
# Mesh Merge numbering: one pair of grids touching, both orders, and a 2x1 grid against a 1x1 grid
for nm, tr, inp in [('px', '8, 0, 0', 'grid,grid1'), ('px.swapped', '8, 0, 0', 'grid1,grid'), ('mz', '0, 0, -8', 'grid,grid1'), ('pz', '0, 0, 8', 'grid,grid1')]:
    T('m48.meshmerge.' + nm, H + '''
  CreatePrim "Grid", "MeshSurface"
  CreatePrim "Grid", "MeshSurface"
  SetValue "grid.polymsh.geom.subdivu", 2
  SetValue "grid.polymsh.geom.subdivv", 2
  SetValue "grid1.polymsh.geom.subdivu", 2
  SetValue "grid1.polymsh.geom.subdivv", 2
  Translate "grid1", %s, siRelative, siView, siObj, siXYZ
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("MeshMerge", "MeshSurface", "%s", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("apply") & " grid:" & GEO(Dictionary.GetObject("grid")) & " grid1:" & GEO(Dictionary.GetObject("grid1")) & NEWGEO27(n0)
  T = s & ERRS("end")''' % (tr, inp))
