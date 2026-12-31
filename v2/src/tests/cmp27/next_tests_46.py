# Next Softimage tests (workspace a46). Style of cmp27/next_tests_44.py: exec with T(name, body) and HELP in the namespace.
# Batch 13 ran with the helpers7b base, so SRF10 / OPOF10 / PARAMS10 were undefined there and ten m44 tests lost their results: this file
# defines its OWN helpers (names ending 46) and appends them to HELP; it uses only GEO, ERRS, POS, LASTOBJ, NEWGEO27, KIDS27, PARAMS, LINE3, R
# from the base. Names start with "m46.". No modal dialogs, picks, isoline/isopnt selections, ContinuityManager or InsertNurbsCrvKnot.
if __name__ == "__main__":
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    HELP = open('/home/claude/preview-src/golden/helpers7b.txt').read().replace('\r', '')

HELP += r'''
Function SRF46(o)
  Dim sf, s, a, k
  s = ""
  On Error Resume Next
  For Each sf In o.ActivePrimitive.Geometry.Surfaces
    s = s & " srf46(ncv=" & sf.ControlPoints.Count & " uclosed=" & sf.UClosed & " vclosed=" & sf.VClosed & " uknots="
    a = Empty
    a = sf.UKnots.Array
    If IsArray(a) Then
      For k = 0 To UBound(a)
        s = s & R(a(k)) & ","
      Next
    End If
    s = s & " vknots="
    a = Empty
    a = sf.VKnots.Array
    If IsArray(a) Then
      For k = 0 To UBound(a)
        s = s & R(a(k)) & ","
      Next
    End If
    s = s & ")"
  Next
  Err.Clear
  SRF46 = s
End Function
Function OP46(o)
  Dim h, y
  Set OP46 = Nothing
  On Error Resume Next
  Set y = Nothing
  For Each h In o.ActivePrimitive.ConstructionHistory
    If y Is Nothing Then
      If InStr(LCase(h.Type), "marker") = 0 Then Set y = h
    End If
  Next
  Err.Clear
  Set OP46 = y
End Function
Function PAR46(o)
  Dim y
  PAR46 = " {none}"
  On Error Resume Next
  Set y = OP46(o)
  If Not y Is Nothing Then PAR46 = PARAMS(y)
  Err.Clear
End Function
'''
H = '  NewScene , False\n  Dim o, o2, o3, ops, op, s, n0, rt, nm\n  On Error Resume Next\n  s = ""\n'
GENNEW = '''
  s = s & ERRS("apply")
  If ActiveSceneRoot.Children.Count > n0 Then
    Set o = LASTOBJ()
    s = s & NEWGEO27(n0)
    s = s & SRF46(o)
  Else
    s = s & " nothing-created"
  End If
  T = s & ERRS("end")'''

# ---- Loft (NURBS) V knot between two sections (lost in batch 13)
for nm, setup in [('equal', 'Translate "circle1", 0, 3, 0, siRelative, siView, siObj, siXYZ'),
                  ('equal.z', 'Translate "circle1", 0, 0, 3, siRelative, siView, siObj, siXYZ'),
                  ('half.z', 'Translate "circle1", 0, 0, 3, siRelative, siView, siObj, siXYZ\n  Scale "circle1", 0.5, 0.5, 0.5, siRelative, siLocal, siObj, siXYZ'),
                  ('double.z', 'Translate "circle1", 0, 0, 3, siRelative, siView, siObj, siXYZ\n  Scale "circle1", 2, 2, 2, siRelative, siLocal, siObj, siXYZ'),
                  ('half.y', 'Translate "circle1", 0, 3, 0, siRelative, siView, siObj, siXYZ\n  Scale "circle1", 0.5, 0.5, 0.5, siRelative, siLocal, siObj, siXYZ')]:
    T('m46.loft.' + nm, H + '''
  CreatePrim "Circle", "NurbsCurve"
  CreatePrim "Circle", "NurbsCurve"
  %s
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("Loft", "NurbsSurface", "circle,circle1", 3, siPersistentOperation, siKeepGenOpInputs)''' % setup + GENNEW)
T('m46.loft.lines', H + '''
  LINE3 "a", Array(0, 0, 0), Array(4, 0, 0)
  LINE3 "b", Array(0, 0, 3), Array(4, 0, 3)
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("Loft", "NurbsSurface", "a,b", 3, siPersistentOperation, siKeepGenOpInputs)''' + GENNEW)
T('m46.loft.lines.slant', H + '''
  LINE3 "a", Array(0, 0, 0), Array(4, 0, 0)
  LINE3 "b", Array(0, 0, 3), Array(4, 2, 3)
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("Loft", "NurbsSurface", "a,b", 3, siPersistentOperation, siKeepGenOpInputs)''' + GENNEW)

# ---- Stitch: the second surface's knots; Surface Merge with a gap; Blend on a curved boundary (lost in batch 13)
T('m46.stitch.second', H + '''
  Set o = CreatePrim("Grid", "NurbsSurface")
  Set o2 = CreatePrim("Grid", "NurbsSurface")
  Translate "grid1", 9, 0.5, 0, siRelative, siView, siObj, siXYZ
  Set ops = ApplyTopoOp("SrfStitch", "grid.bndry[2];grid1.bndry[0]")
  s = s & ERRS("stitch") & " grid1:" & GEO(o2) & SRF46(o2) & " grid:" & SRF46(o)
  T = s & ERRS("end")''')
T('m46.srfmerge.gap', H + '''
  CreatePrim "Grid", "NurbsSurface"
  CreatePrim "Grid", "NurbsSurface"
  Translate "grid1", 9, 0, 0, siRelative, siView, siObj, siXYZ
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("SrfMerge", "NurbsSurface", "grid.bndry[2];grid1.bndry[0]", 3, siPersistentOperation, siKeepGenOpInputs)''' + GENNEW)
T('m46.blend.curved', H + '''
  CreatePrim "Grid", "NurbsSurface"
  CreatePrim "Grid", "NurbsSurface"
  Translate "grid.pnt[60]", 0, 2, 0, siRelative, siView, siObj, siXYZ
  Translate "grid1", 12, 3, 0, siRelative, siView, siObj, siXYZ
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("BlendSrf", "NurbsSurface", "grid.bndry[2];grid1.bndry[0]", 3, siPersistentOperation, siKeepGenOpInputs)''' + GENNEW)

# ---- Bridge Boundary Edges: holes close together (cube points scaled to 0.1), and distance raised to 10 (lost / failed in batch 13)
T('m46.bridge.near', H + '''
  Set o = CreatePrim("Cube", "MeshSurface")
  Scale "cube.pnt[*]", 0.1, 0.1, 0.1, siRelative, siLocal, siObj, siXYZ
  ApplyTopoOp "DeleteComponent", "cube.poly[0,5]"
  s = s & ERRS("delete") & " holed:" & GEO(o)
  Set ops = ApplyTopoOp("BridgeEdges", "cube.pnt[0,1,2,3,4,5,6,7]")
  s = s & ERRS("BridgeEdges") & " " & GEO(o) & PAR46(o)
  T = s & ERRS("end")''')
for nm, comp in [('points', 'cube.pnt[0,1,2,3,4,5,6,7]'), ('edges', 'cube.edge[0,1,2,3,9,10,11,5]')]:
    T('m46.bridge.distance10.' + nm, H + '''
  Set o = CreatePrim("Cube", "MeshSurface")
  ApplyTopoOp "DeleteComponent", "cube.poly[0,5]"
  Set ops = ApplyTopoOp("BridgeEdges", "%s")
  s = s & ERRS("BridgeEdges")
  Set op = OP46(o)
  nm = op.FullName
  SetValue nm & ".distance", 10
  s = s & ERRS("distance") & " op=" & nm & " " & GEO(o) & PAR46(o)
  T = s & ERRS("end")''' % comp)

# ---- Weld Points on a whole polygon: cube 0,1,2,3 kept 1 and 0,1,4,5 kept 4 (no rule found); the other four cube faces and two grid quads
for nm, prim, ids in [('cube.p2367', 'Cube', '2,3,6,7'), ('cube.p0246', 'Cube', '0,2,4,6'), ('cube.p1357', 'Cube', '1,3,5,7'),
                      ('grid.p1_2_10_11', 'Grid', '1,2,10,11'), ('grid.p30_31_39_40', 'Grid', '30,31,39,40'), ('grid.p0_1_2_9_10_11', 'Grid', '0,1,2,9,10,11')]:
    T('m46.weld.' + nm, H + '''
  Set o = CreatePrim("%s", "MeshSurface")
  Set ops = ApplyTopoOp("WeldPoints", o.Name & ".pnt[%s]")
  s = s & ERRS("WeldPoints") & " " & GEO(o)
  T = s & ERRS("end")''' % (prim, ids))

# ---- Mesh Merge numbering: the first welded pair keeps the other side from the rest (grid + grid1 at x 8.2 / -8.2 / z 8.2 measured)
for nm, tr in [('minusz', '0, 0, -8.2'), ('diag', '8.2, 0, 0.5')]:
    T('m46.meshmerge.' + nm, H + '''
  CreatePrim "Grid", "MeshSurface"
  CreatePrim "Grid", "MeshSurface"
  Translate "grid1", %s, siRelative, siView, siObj, siXYZ
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("MeshMerge", "MeshSurface", "grid,grid1", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("apply") & NEWGEO27(n0)
  T = s & ERRS("end")''' % tr)
T('m46.meshmerge.cubes', H + '''
  CreatePrim "Cube", "MeshSurface"
  CreatePrim "Cube", "MeshSurface"
  Translate "cube1", 8.1, 0, 0, siRelative, siView, siObj, siXYZ
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("MeshMerge", "MeshSurface", "cube,cube1", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("apply") & NEWGEO27(n0)
  T = s & ERRS("end")''')

# ---- Volume deform: does it act at all? (m27 / m10 / m44: the sphere never moved.) Volume inside the sphere, and a frame change after the move.
T('m46.volume.inside', H + '''
  Set o = CreatePrim("Sphere", "MeshSurface")
  Set o2 = GetPrim("SphereVolume")
  Set ops = ApplyOp("PropVolume", "sphere;" & o2.Name, 3, siPersistentOperation)
  s = s & ERRS("apply") & PAR46(o)
  Translate o2.Name, 2, 0, 0, siRelative, siView, siObj, siXYZ
  Refresh
  s = s & ERRS("move") & " moved:" & GEO(o)
  SetValue "PlayControl.Current", 5
  Refresh
  s = s & " frame5:" & GEO(o)
  T = s & ERRS("end")''')
T('m46.volume.scaled', H + '''
  Set o = CreatePrim("Sphere", "MeshSurface")
  Set o2 = GetPrim("SphereVolume")
  Translate o2.Name, 3, 0, 0, siRelative, siView, siObj, siXYZ
  Set ops = ApplyOp("PropVolume", "sphere;" & o2.Name, 3, siPersistentOperation)
  Scale o2.Name, 2, 2, 2, siRelative, siLocal, siObj, siXYZ
  Refresh
  s = s & ERRS("scale") & " scaled:" & GEO(o)
  T = s & ERRS("end")''')

# ---- Chain Preferred Axis on a bone that has bones after it (m10.skel.ChainPreferredAxis.bone1 re-solved the rest): a plain case
T('m46.prefaxis.mid.up', H + '''
  Set rt = Create2DSkeleton(0, 0, 0, 3, 4, 0, 0, 0, 1, 0)
  AppendBone rt.Effector, 6, 4, 0
  AppendBone rt.Effector, 8, 6, 0
  GetPrim "Null"
  Translate "null", 3, 4, 5, siAbsolute, siView, siObj, siXYZ
  Set ops = ApplyOp("SkeletonPrefAxis", "bone1;null", 3, siPersistentOperation)
  s = s & ERRS("SkeletonPrefAxis") & KIDS27(rt) & JOINT("bone1")
  T = s & ERRS("end")''')
