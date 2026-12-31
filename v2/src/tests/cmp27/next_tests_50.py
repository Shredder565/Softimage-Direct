# Next Softimage tests (workspace a50): the Loft V knot. Round 48's m48.loft.* tests printed the control points only (NEWGEO27 has no
# knots), so the V knot of sections of different size is still unmeasured. These print the knots with SRF46 (round 46 helper; the batch
# generator now carries all earlier helpers). Names start with "m50.". No dialogs, picks or isoline/isopnt selections.
if __name__ == "__main__":
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    HELP = ''
H = '  NewScene , False\n  Dim o, ops, s, n0\n  On Error Resume Next\n  s = ""\n'
def GEN(inp): return '''
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("Loft", "NurbsSurface", "%s", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("apply")
  If ActiveSceneRoot.Children.Count > n0 Then
    Set o = LASTOBJ()
    s = s & NEWGEO27(n0) & SRF46(o)
  End If
  T = s & ERRS("end")''' % inp
# two straight lines of different length (round 48 rule: L = mean distance of matching control points)
for nm, a, b in [('len', 'Array(0, 0, 0), Array(4, 0, 0)', 'Array(0, 0, 3), Array(2, 0, 3)'),
                 ('len.shift', 'Array(0, 0, 0), Array(4, 0, 0)', 'Array(1, 0, 3), Array(3, 0, 3)'),
                 ('len.rev', 'Array(0, 0, 0), Array(4, 0, 0)', 'Array(2, 0, 3), Array(0, 0, 3)'),
                 ('far', 'Array(0, 0, 0), Array(4, 0, 0)', 'Array(0, 0, 10), Array(1, 0, 10)')]:
    T('m50.loft.lines.' + nm, H + '  LINE3 "a", %s\n  LINE3 "b", %s' % (a, b) + GEN('a,b'))
# circles of radius 1 and r, 3 apart along Z
for nm, r in [('half', '0.5'), ('double', '2'), ('ten', '10'), ('same', '1')]:
    T('m50.loft.circle.' + nm, H + '''
  CreatePrim "Circle", "NurbsCurve"
  CreatePrim "Circle", "NurbsCurve"
  SetValue "circle.circle.radius", 1
  SetValue "circle1.circle.radius", %s
  Translate "circle1", 0, 0, 3, siRelative, siView, siObj, siXYZ''' % r + GEN('circle,circle1'))
# a circle against a moved copy (offset sideways, not along the axis)
T('m50.loft.circle.side', H + '''
  CreatePrim "Circle", "NurbsCurve"
  CreatePrim "Circle", "NurbsCurve"
  Translate "circle1", 2, 0, 3, siRelative, siView, siObj, siXYZ''' + GEN('circle,circle1'))
