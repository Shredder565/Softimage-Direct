# Next Softimage tests (workspace a39): checks for the rules round 39 inferred from one measurement each.
# Style of /home/claude/probe/gen3.py: exec with T(name, body) and HELP in the namespace. Uses helpers5.txt (GEO, POS, PARAMS, ERRS, LINE3,
# LASTOBJ) and adds SCN39 / NEWGEO39 (new names; no existing helper is redefined). Names start with "m39.".
if __name__ == "__main__":
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    HELP = open('/home/claude/probe/helpers5.txt').read().replace('\r', '')

HELP += r'''
Function SCN39()
  Dim c, s
  s = " scene["
  On Error Resume Next
  For Each c In ActiveSceneRoot.FindChildren("*")
    s = s & c.Name & ":" & c.Type & ":" & c.Parent.Name & " " & POS(c) & ";"
  Next
  SCN39 = s & "]"
End Function
Function NEWGEO39(n0)
  Dim c, i, s
  s = ""
  i = 0
  On Error Resume Next
  For Each c In ActiveSceneRoot.Children
    i = i + 1
    If i > n0 Then s = s & " NEW " & c.Name & ":" & c.Type & " " & GEO(c)
  Next
  NEWGEO39 = s
End Function
'''
H = '  NewScene , False\n  Dim o, o2, ops, s, n0\n  On Error Resume Next\n  s = ""\n'

# Curves To Mesh: two closed circles that differ in their OWN points (radius setting), and two equal circles one moved: is the result a ring,
# empty, or the outer disc? (round 39 assumed: local control points, coincident contours cancel)
T('m39.ctm.radius', H + '''
  CreatePrim "Circle", "NurbsCurve"
  Set o2 = CreatePrim("Circle", "NurbsCurve")
  SetValue o2.Name & ".circle.radius", 2
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("CurveListToMesh", "MeshSurface", "circle;circle1", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("apply") & NEWGEO39(n0)
  T = s & ERRS("end")''')
T('m39.ctm.moved', H + '''
  CreatePrim "Circle", "NurbsCurve"
  CreatePrim "Circle", "NurbsCurve"
  Translate "circle1", 20, 0, 0
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("CurveListToMesh", "MeshSurface", "circle;circle1", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("apply") & NEWGEO39(n0)
  T = s & ERRS("end")''')
# New Model: where the model goes when the middle of the centres and the middle of the bounding box differ
T('m39.model.place', H + '''
  CreatePrim "Cube", "MeshSurface"
  CreatePrim "Grid", "MeshSurface"
  Translate "grid", 10, 0, 0
  Scale "grid", 3, 1, 1
  CreateModel "cube,grid"
  s = s & ERRS("CreateModel") & SCN39()
  T = s & ERRS("end")''')
# Disconnect / Duplicate numbering on other components (first-corner exception, point walk)
for nm, prim, comp in [('cube.pnt5', 'Cube', 'pnt[5]'), ('cube.pnt07', 'Cube', 'pnt[0,7]'), ('sphere.pnt20', 'Sphere', 'pnt[20]'),
                       ('cube.poly3', 'Cube', 'poly[3]'), ('sphere.poly30', 'Sphere', 'poly[30]'), ('grid.poly40', 'Grid', 'poly[40]')]:
    T('m39.disconnect.' + nm, H + '  Set o = CreatePrim("%s", "MeshSurface")\n  Set ops = ApplyTopoOp("DisconnectComponent", o.Name & ".%s")\n  s = s & ERRS("apply") & " " & GEO(o)\n  T = s & ERRS("end")' % (prim, comp))
for nm, prim, comp in [('cube.poly3', 'Cube', 'poly[3]'), ('cube.poly25', 'Cube', 'poly[2,5]'), ('sphere.poly30', 'Sphere', 'poly[30]'), ('grid.poly40', 'Grid', 'poly[40]')]:
    T('m39.duplicate.' + nm, H + '  Set o = CreatePrim("%s", "MeshSurface")\n  DuplicateMeshComponent o.Name & ".%s"\n  s = s & ERRS("apply") & " " & GEO(o)\n  T = s & ERRS("end")' % (prim, comp))
# Apply Thickness on a small grid (all points printed) and on a cube (closed)
T('m39.thick.grid2', H + '''
  Set o = CreatePrim("Grid", "MeshSurface")
  SetValue o.Name & ".polymsh.geom.subdivu", 2
  SetValue o.Name & ".polymsh.geom.subdivv", 2
  ApplyThickness o.Name
  s = s & ERRS("ApplyThickness") & " " & GEO(o)
  T = s & ERRS("end")''')
T('m39.thick.cube', H + '''
  Set o = CreatePrim("Cube", "MeshSurface")
  ApplyThickness o.Name
  s = s & ERRS("ApplyThickness") & " " & GEO(o)
  T = s & ERRS("end")''')
# Extrude along a curved (cubic) path
T('m39.extrude.arc', H + '''
  Set o = CreatePrim("Cube", "MeshSurface")
  Set o2 = CreatePrim("Arc", "NurbsCurve")
  Translate o2.Name, 0, 4, 0
  Set ops = ApplyTopoOp("ExtrudeComponent", o.Name & ".poly[2];" & o2.Name)
  s = s & ERRS("apply") & " " & GEO(o) & PARAMS(ops(0))
  T = s & ERRS("end")''')
# Cluster centre on edges / polygons: name
T('m39.clsctr.edge', H + '''
  Set o = CreatePrim("Sphere", "MeshSurface")
  CreateClusterCenterWithNull "sphere.edge[1,2]"
  s = s & ERRS("CreateClusterCenterWithNull") & SCN39()
  T = s & ERRS("end")''')
# Duplicate Symmetry on a bone (not the root)
T('m39.symm.bone', H + '''
  Set o = Create2DSkeleton(0, 0, 0, 4, 0, 0, 0, 0, 1, 0)
  AppendBone o.Effector, 6, 3, 0
  DuplicateSymmetry "bone1"
  s = s & ERRS("DuplicateSymmetry") & SCN39()
  T = s & ERRS("end")''')
