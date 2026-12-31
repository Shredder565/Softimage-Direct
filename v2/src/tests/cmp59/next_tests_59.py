# Next Softimage tests (workspace a59): Boolean Surface (Modify > Poly. Mesh > Boolean) and Boolean Generator (Create > Poly. Mesh > Boolean).
# Names start with "m59.". Every point and every polygon is printed (GEOALL59 has no 100-point / 150-polygon cap).
# Why: m27.*.Boolean.* (cube + sphere at 2,2,2) are matched by point set and by polygon set (same cycles, same direction), but not by NUMBERING:
# the order Softimage lists the output polygons in (points then follow in first-use order, as measured) and the start corner of a cut polygon
# could not be worked out from that one, very degenerate case (sphere corners lie exactly on cube edges and faces).
# These small, general-position cases show the polygon order and the start corners, plus things never measured: coplanar faces, a hole cut
# through a face, a tunnel, an open grid, disjoint and nested meshes, the A/B role (selection order), the object's own transform (Modify
# version works in which space?) and what happens to the second object (hidden? deleted?).
if __name__ == "__main__":
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    HELP = ''
H59 = '  NewScene , False\n  Dim o, o2, ops, s, n0\n  On Error Resume Next\n  s = ""\n'
HELP += '''
Function GEOALL59(o)
  Dim g, a, n, i, s, vv, pp
  s = ""
  On Error Resume Next
  Set g = o.ActivePrimitive.Geometry
  a = g.Points.PositionArray
  n = UBound(a, 2) + 1
  s = " " & o.Name & ":" & o.Type & " pts=" & n & " polys=" & g.Polygons.Count & " P="
  For i = 0 To n - 1
    s = s & R(a(0, i)) & "," & R(a(1, i)) & "," & R(a(2, i)) & ";"
  Next
  g.Get vv, pp
  s = s & " F="
  For i = 0 To UBound(pp)
    s = s & pp(i) & ","
  Next
  GEOALL59 = s & ERRS("geo")
End Function
Function VIS59(nm)
  Dim x, s
  s = " " & nm & ":"
  On Error Resume Next
  Set x = Dictionary.GetObject(nm, False)
  If TypeName(x) = "Nothing" Or IsEmpty(x) Then
    VIS59 = s & "gone"
    Exit Function
  End If
  s = s & "viewvis=" & x.Properties("Visibility").Parameters("viewvis").Value & ",rendvis=" & x.Properties("Visibility").Parameters("rendvis").Value
  VIS59 = s & ERRS("vis")
End Function
Function SCENE59()
  Dim c, s
  s = " scene["
  For Each c In ActiveSceneRoot.Children
    s = s & c.Name & ":" & c.Type & ","
  Next
  SCENE59 = s & "]"
End Function
Function BOOLTOPO59(op, conn, target)
  Dim ops, s, o
  s = ""
  On Error Resume Next
  Set ops = ApplyTopoOp(op, conn)
  s = s & ERRS("ApplyTopoOp")
  Set o = Dictionary.GetObject(target)
  BOOLTOPO59 = s & GEOALL59(o) & PARAMS(ops(0)) & SCENE59()
End Function
Function BOOLGEN59(op, conn)
  Dim ops, s, n0, c, i
  s = ""
  On Error Resume Next
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp(op, "MeshSurface", conn, 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("ApplyGenOp")
  i = 0
  For Each c In ActiveSceneRoot.Children
    i = i + 1
    If i > n0 Then s = s & " NEW " & POS(c) & GEOALL59(c)
  Next
  BOOLGEN59 = s & PARAMS(ops(0)) & SCENE59()
End Function
'''
TOPO = [("Union", "BooleanUnion"), ("Difference", "BooleanDifference"), ("Intersect", "BooleanIntersection")]
GEN = [("Union", "BooleanGenUnion"), ("Difference", "BooleanGenDifference"), ("Intersect", "BooleanGenIntersection")]
TWO_CUBES = '''
  CreatePrim "Cube", "MeshSurface"
  CreatePrim "Cube", "MeshSurface"
  Translate "cube1", %s
'''
# 1. two cubes in general position (no shared planes): the smallest real case
for nm, op in TOPO:
    T('m59.cubes.%s' % nm, H59 + TWO_CUBES % '2, 3, 4' + '''
  s = s & BOOLTOPO59("%s", "cube;cube1", "cube") & VIS59("cube1")
  T = s & ERRS("end")''' % op)
for nm, op in GEN:
    T('m59.gen.cubes.%s' % nm, H59 + TWO_CUBES % '2, 3, 4' + '''
  s = s & BOOLGEN59("%s", "cube;cube1") & VIS59("cube") & VIS59("cube1")
  T = s & ERRS("end")''' % op)
# 2. the same with the selection order swapped (A/B roles)
T('m59.cubes.swap.Difference', H59 + TWO_CUBES % '2, 3, 4' + '''
  s = s & BOOLTOPO59("BooleanDifference", "cube1;cube", "cube1")
  T = s & ERRS("end")''')
T('m59.cubes.swap.Union', H59 + TWO_CUBES % '2, 3, 4' + '''
  s = s & BOOLTOPO59("BooleanUnion", "cube1;cube", "cube1")
  T = s & ERRS("end")''')
# 3. cubes sharing face planes (coplanar overlap)
for nm, op in TOPO:
    T('m59.cubes.cop.%s' % nm, H59 + TWO_CUBES % '4, 0, 0' + '''
  s = s & BOOLTOPO59("%s", "cube;cube1", "cube")
  T = s & ERRS("end")''' % op)
# 4. a small cube through the top face only (the face gets a hole)
for nm, op in TOPO:
    T('m59.cubes.hole.%s' % nm, H59 + '''
  CreatePrim "Cube", "MeshSurface"
  Set o2 = CreatePrim("Cube", "MeshSurface")
  Scale "cube1", 0.25, 0.25, 0.25, siAbsolute
  Translate "cube1", 0.5, 4, 0.3
  s = s & BOOLTOPO59("%s", "cube;cube1", "cube")
  T = s & ERRS("end")''' % op)
# 5. a tunnel: a thin box right through the cube (two holed faces, a genus-1 result)
T('m59.cubes.tunnel.Difference', H59 + '''
  CreatePrim "Cube", "MeshSurface"
  Set o2 = CreatePrim("Cube", "MeshSurface")
  Scale "cube1", 0.25, 1.5, 0.25, siAbsolute
  Translate "cube1", 0.5, 0, 0.3
  s = s & BOOLTOPO59("BooleanDifference", "cube;cube1", "cube")
  T = s & ERRS("end")''')
# 6. cube and sphere in general position (no corner on the other surface)
for nm, op in TOPO:
    T('m59.cubesph.%s' % nm, H59 + '''
  CreatePrim "Cube", "MeshSurface"
  CreatePrim "Sphere", "MeshSurface"
  Translate "sphere", 1.3, 0.7, 0.4
  s = s & BOOLTOPO59("%s", "cube;sphere", "cube")
  T = s & ERRS("end")''' % op)
# 7. two spheres
T('m59.spheres.Union', H59 + '''
  CreatePrim "Sphere", "MeshSurface"
  CreatePrim "Sphere", "MeshSurface"
  Translate "sphere1", 3, 1, 0.5
  s = s & BOOLTOPO59("BooleanUnion", "sphere;sphere1", "sphere")
  T = s & ERRS("end")''')
# 8. an open grid and a cube, both ways round
for nm, op in TOPO:
    T('m59.gridcube.%s' % nm, H59 + '''
  CreatePrim "Grid", "MeshSurface"
  CreatePrim "Cube", "MeshSurface"
  Scale "cube", 0.5, 0.5, 0.5, siAbsolute
  Translate "cube", 0.3, 0.5, 0.2
  s = s & BOOLTOPO59("%s", "grid;cube", "grid")
  T = s & ERRS("end")''' % op)
    T('m59.cubegrid.%s' % nm, H59 + '''
  CreatePrim "Cube", "MeshSurface"
  CreatePrim "Grid", "MeshSurface"
  Translate "grid", 0, 0.5, 0
  s = s & BOOLTOPO59("%s", "cube;grid", "cube")
  T = s & ERRS("end")''' % op)
# 9. disjoint and nested
for nm, op in TOPO:
    T('m59.disjoint.%s' % nm, H59 + TWO_CUBES % '20, 0, 0' + '''
  s = s & BOOLTOPO59("%s", "cube;cube1", "cube")
  T = s & ERRS("end")''' % op)
    T('m59.nested.%s' % nm, H59 + '''
  CreatePrim "Cube", "MeshSurface"
  Set o2 = CreatePrim("Cube", "MeshSurface")
  Scale "cube1", 0.25, 0.25, 0.25, siAbsolute
  s = s & BOOLTOPO59("%s", "cube;cube1", "cube")
  T = s & ERRS("end")''' % op)
# 10. the first object moved and rotated: which space is the result in (Modify keeps the cube's transform?)
T('m59.xf.Difference', H59 + TWO_CUBES % '2, 3, 4' + '''
  Rotate "cube", 0, 30, 0, siAbsolute
  Translate "cube", 1, 0, 0, siAbsolute
  s = s & BOOLTOPO59("BooleanDifference", "cube;cube1", "cube") & " " & POS(Dictionary.GetObject("cube"))
  T = s & ERRS("end")''')
T('m59.gen.xf.Difference', H59 + TWO_CUBES % '2, 3, 4' + '''
  Rotate "cube", 0, 30, 0, siAbsolute
  Translate "cube", 1, 0, 0, siAbsolute
  s = s & BOOLGEN59("BooleanGenDifference", "cube;cube1")
  T = s & ERRS("end")''')
