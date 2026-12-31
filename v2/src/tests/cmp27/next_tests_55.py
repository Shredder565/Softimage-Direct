# Next Softimage tests (workspace a55): Curve Clean's knot-removal bookkeeping, Delete Point at the ends / on other degrees, Add Point on other
# degrees, and user normals on points whose samples left the cluster. Names start with "m55.".
# Why: m27.crvmod.Clean (arc, cleantol 0.05) keeps knot 7 of 1..15; AfterImage's bookkeeping keeps knot 8. The removal formula itself is matched
# (cleantol 0.075 and the 0.05 points, given which knot stays). A tolerance ladder on the arc and two uneven curves show which knots go first.
if __name__ == "__main__":
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    HELP = ''
H55 = '  NewScene , False\n  Dim o, ops, s, n0\n  On Error Resume Next\n  s = ""\n'
HELP += '''
Function CLEAN55(o, tol)
  Dim ops, s
  s = ""
  On Error Resume Next
  Set ops = ApplyTopoOp("CrvClean", o.FullName)
  s = s & ERRS("ApplyTopoOp")
  SetValue ops(0).FullName & ".cleantol", tol
  s = s & ERRS("SetValue")
  CLEAN55 = s & " " & GEO(o) & CRV27(o)
End Function
'''
for tol in ['0.005', '0.01', '0.02', '0.03', '0.04', '0.045', '0.055', '0.06', '0.07']:
    T('m55.crvclean.arc.tol' + tol.replace('.', '_'), H55 + '''
  Set o = CreatePrim("Arc", "NurbsCurve")
  s = s & CLEAN55(o, %s)
  T = s & ERRS("end")''' % tol)
# an uneven cubic: knots not all alike, so the order of removal shows
WAVE = 'Array(Array(0, 0, 0), Array(1, 1, 0), Array(2, 1.2, 0), Array(3, 1.3, 0), Array(4, 1.35, 0), Array(5, 1.3, 0), Array(6, 1, 0), Array(7, 0, 0), Array(8, -2, 0))'
for tol in ['0.01', '0.05', '0.2']:
    T('m55.crvclean.wave.tol' + tol.replace('.', '_'), H55 + '''
  Set o = POLY7("wave", 3, %s)
  s = s & " before:" & GEO(o) & CRV27(o)
  s = s & CLEAN55(o, %s)
  T = s & ERRS("end")''' % (WAVE, tol))
for i in ['0', '1', '17', '18']:
    T('m55.delpt.arc.' + i, H55 + '''
  Set o = CreatePrim("Arc", "NurbsCurve")
  SIDeletePointOnCurve "arc", %s
  s = s & ERRS("cmd") & " " & GEO(o) & CRV27(o)
  T = s & ERRS("end")''' % i)
for deg in ['1', '2']:
    T('m55.delpt.deg%s.2' % deg, H55 + '''
  Set o = POLY7("c", %s, %s)
  s = s & " before:" & GEO(o) & CRV27(o)
  SIDeletePointOnCurve "c", 2
  s = s & ERRS("cmd") & " after:" & GEO(o) & CRV27(o)
  T = s & ERRS("end")''' % (deg, WAVE))
    T('m55.addpt.deg%s' % deg, H55 + '''
  Set o = POLY7("c", %s, %s)
  s = s & " before:" & GEO(o) & CRV27(o)
  SIAddPointOnCurveAtEnd "c", 10, 0, 0, False
  s = s & ERRS("cmd") & " after:" & GEO(o) & CRV27(o)
  T = s & ERRS("end")''' % (deg, WAVE))
T('m55.addpt.arc.twice', H55 + '''
  Set o = CreatePrim("Arc", "NurbsCurve")
  SIAddPointOnCurveAtEnd "arc", 6, 2, 0, False
  SIAddPointOnCurveAtEnd "arc", 8, 2, 0, False
  s = s & ERRS("cmd") & " " & GEO(o) & CRV27(o)
  T = s & ERRS("end")''')
T('m55.addpt.arc.start', H55 + '''
  Set o = CreatePrim("Arc", "NurbsCurve")
  SIAddPointOnCurveAtEnd "arc", -2, 6, 0, False
  s = s & ERRS("cmd") & " " & GEO(o) & CRV27(o)
  T = s & ERRS("end")''')
# user normals: Average versus Vertex once the samples differ; commands on points whose samples left the cluster
T('m55.unrm.AverageAfterInvert', H55 + '''
  Set o = CreatePrim("Cube", "MeshSurface")
  CreateUserNormals "cube"
  InvertUserNormals "cube.poly[0]"
  AverageUserNormals "cube.pnt[0]"
  s = s & ERRS("cmd") & UNRM27(o)
  T = s & ERRS("end")''')
T('m55.unrm.VertexAfterInvert', H55 + '''
  Set o = CreatePrim("Cube", "MeshSurface")
  CreateUserNormals "cube"
  InvertUserNormals "cube.poly[0]"
  SetVertexUserNormals "cube.pnt[0]"
  s = s & ERRS("cmd") & UNRM27(o)
  T = s & ERRS("end")''')
T('m55.unrm.AutoThenPolygon', H55 + '''
  Set o = CreatePrim("Cube", "MeshSurface")
  CreateUserNormals "cube"
  RemoveUserNormals "cube.pnt[0,1]"
  s = s & ERRS("Remove") & " mid:" & UNRM27(o)
  SetPolygonUserNormals "cube.pnt[0]"
  s = s & ERRS("cmd") & " after:" & UNRM27(o)
  T = s & ERRS("end")''')
T('m55.unrm.CreateOnPoints', H55 + '''
  Set o = CreatePrim("Cube", "MeshSurface")
  CreateUserNormals "cube.pnt[0,1]"
  s = s & ERRS("cmd") & UNRM27(o)
  T = s & ERRS("end")''')
T('m55.unrm.sphere.User', H55 + '''
  Set o = CreatePrim("Sphere", "MeshSurface")
  SetValue "sphere.polymsh.geom.subdivu", 4
  SetValue "sphere.polymsh.geom.subdivv", 3
  CreateUserNormals "sphere"
  s = s & ERRS("cmd") & UNRM27(o)
  T = s & ERRS("end")''')
