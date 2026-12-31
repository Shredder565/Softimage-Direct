# Next Softimage tests (workspace a52): the Loft V knot for sections of different size.
# Measured so far (m46 / m50): the knot equals the mean distance between matching control points for straight lines (any lengths, offsets,
# reversed) and for equal circles (moved along or across their axis); for a circle and a scaled circle it is smaller, as if the circle's
# control points were at 0.9955 of their radius. These separate "control points of a smooth curve" from "circle": open cubic curves scaled,
# and concentric circles in one plane (the knot is then the radius difference times that factor alone). Names start with "m52.".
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
T('m52.loft.cubic4.scaled', H + '''
  POLY7 "a", 3, Array(Array(0, 0, 0), Array(1, 2, 0), Array(3, 2, 0), Array(4, 0, 0))
  POLY7 "b", 3, Array(Array(0, 0, 3), Array(2, 4, 3), Array(6, 4, 3), Array(8, 0, 3))
  s = s & CRV27(Dictionary.GetObject("a"))''' + GEN('a,b'))
T('m52.loft.cubic7.scaled', H + '''
  POLY7 "a", 3, Array(Array(0, 0, 0), Array(1, 1, 0), Array(2, 0, 0), Array(3, 1, 0), Array(4, 0, 0), Array(5, 1, 0), Array(6, 0, 0))
  POLY7 "b", 3, Array(Array(0, 0, 3), Array(2, 2, 3), Array(4, 0, 3), Array(6, 2, 3), Array(8, 0, 3), Array(10, 2, 3), Array(12, 0, 3))
  s = s & CRV27(Dictionary.GetObject("a"))''' + GEN('a,b'))
for nm, r in [('r3', '3'), ('r2', '2')]:
    T('m52.loft.circle.flat.' + nm, H + '''
  CreatePrim "Circle", "NurbsCurve"
  CreatePrim "Circle", "NurbsCurve"
  SetValue "circle.circle.radius", 1
  SetValue "circle1.circle.radius", %s''' % r + GEN('circle,circle1'))
