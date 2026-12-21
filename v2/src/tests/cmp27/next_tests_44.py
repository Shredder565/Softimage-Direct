# Next Softimage tests (workspace a44): what round 44 could not settle from the measurements it had.
# Style of /home/claude/probe/gen3.py / cmp27/next_tests_39.py: exec with T(name, body) and HELP in the namespace. Uses the helpers of
# golden/helpers10.txt (GEO, ERRS, POS, KIDS27, JOINT, NEWGEO27, SRF10, OPOF10, PARAMS10) and adds PTS44 (new name; no helper redefined).
# Names start with "m44.". No modal dialogs, picks, isoline/isopnt selections, ContinuityManager or InsertNurbsCrvKnot.
if __name__ == "__main__":
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    HELP = open('/home/claude/preview-src/golden/helpers10.txt').read().replace('\r', '')

HELP += r'''
Function PTS44(o)
  Dim a, i, s, n
  s = " pts44["
  On Error Resume Next
  a = o.ActivePrimitive.Geometry.Points.PositionArray
  n = UBound(a, 2) + 1
  For i = 0 To n - 1
    s = s & i & ":" & R(a(0, i)) & "," & R(a(1, i)) & "," & R(a(2, i)) & ";"
  Next
  PTS44 = s & "]"
End Function
'''
H = '  NewScene , False\n  Dim o, o2, o3, ops, op, s, n0, rt\n  On Error Resume Next\n  s = ""\n'

# ---- Weld Points: which selected point keeps its number. Measured so far (m10.weld.*, m27.poly.WeldPointTool): cube {0,1},{0,1,2},{0,1,2,3},
# {0,1,6,7} keep 1; cube {0,7} keeps 0; grid {0,1,2} keeps 0, {40,41,49,50} keeps 40, {0,80} keeps 0. No edge-order rule fits all eight.
for nm, prim, ids in [('cube.p02', 'Cube', '0,2'), ('cube.p13', 'Cube', '1,3'), ('cube.p23', 'Cube', '2,3'), ('cube.p013', 'Cube', '0,1,3'),
                      ('cube.p123', 'Cube', '1,2,3'), ('cube.p0145', 'Cube', '0,1,4,5'), ('cube.p4567', 'Cube', '4,5,6,7'), ('cube.p26', 'Cube', '2,6'),
                      ('grid.p0_9', 'Grid', '0,9'), ('grid.p0_1', 'Grid', '0,1'), ('grid.p0_1_9_10', 'Grid', '0,1,9,10'), ('grid.p1_2', 'Grid', '1,2'),
                      ('grid.p10_11_19_20', 'Grid', '10,11,19,20')]:
    T('m44.weld.' + nm, H + '''
  Set o = CreatePrim("%s", "MeshSurface")
  Set ops = ApplyTopoOp("WeldPoints", o.Name & ".pnt[%s]")
  s = s & ERRS("WeldPoints") & " " & GEO(o)
  T = s & ERRS("end")''' % (prim, ids))

# ---- Mesh Merge: which point of a welded pair keeps its number (m10.gen.MeshMerge.*: the corner pair kept the SECOND grid's point, the
# other eight pairs the first grid's). Other side, other order of inputs, touching along Z.
for nm, tr, inp in [('left', '-8.2, 0, 0', 'grid,grid1'), ('swapped', '8.2, 0, 0', 'grid1,grid'), ('alongz', '0, 0, 8.2', 'grid,grid1')]:
    T('m44.meshmerge.' + nm, H + '''
  CreatePrim "Grid", "MeshSurface"
  CreatePrim "Grid", "MeshSurface"
  Translate "grid1", %s, siRelative, siView, siObj, siXYZ
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("MeshMerge", "MeshSurface", "%s", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("apply") & NEWGEO27(n0)
  T = s & ERRS("end")''' % (tr, inp))

# ---- Bridge Boundary Edges: nothing happened with two holes 8 apart (distance=1). Holes closer than 1, and distance raised.
T('m44.bridge.near', H + '''
  Set o = CreatePrim("Cube", "MeshSurface")
  SetValue "cube.polymsh.geom.length", 0.5
  ApplyTopoOp "DeleteComponent", "cube.poly[0,5]"
  s = s & ERRS("delete") & " holed:" & GEO(o)
  Set ops = ApplyTopoOp("BridgeEdges", "cube.pnt[0,1,2,3,4,5,6,7]")
  s = s & ERRS("BridgeEdges") & " " & GEO(o)
  Set op = OPOF10(ops, o)
  s = s & PARAMS10(op)
  T = s & ERRS("end")''')
T('m44.bridge.distance10', H + '''
  Set o = CreatePrim("Cube", "MeshSurface")
  ApplyTopoOp "DeleteComponent", "cube.poly[0,5]"
  Set ops = ApplyTopoOp("BridgeEdges", "cube.pnt[0,1,2,3,4,5,6,7]")
  s = s & ERRS("BridgeEdges")
  Set op = OPOF10(ops, o)
  SetValue op & ".distance", 10
  s = s & ERRS("distance") & " " & GEO(o) & PARAMS10(op)
  T = s & ERRS("end")''')
T('m44.bridge.edges.distance10', H + '''
  Set o = CreatePrim("Cube", "MeshSurface")
  ApplyTopoOp "DeleteComponent", "cube.poly[0,5]"
  Set ops = ApplyTopoOp("BridgeEdges", "cube.edge[0,1,2,3,9,10,11,5]")
  s = s & ERRS("BridgeEdges")
  Set op = OPOF10(ops, o)
  SetValue op & ".distance", 10
  s = s & ERRS("distance") & " " & GEO(o) & PARAMS10(op)
  T = s & ERRS("end")''')

# ---- Loft (NURBS): the V knot value between two sections (3.2888 for circle r4 -> circle r2 at 3 above; 3.4924 for the next pair).
for nm, setup in [('equal', 'Translate "circle1", 0, 3, 0, siRelative, siView, siObj, siXYZ'),
                  ('equal.z', 'Translate "circle1", 0, 0, 3, siRelative, siView, siObj, siXYZ'),
                  ('half.z', 'Translate "circle1", 0, 0, 3, siRelative, siView, siObj, siXYZ\n  Scale "circle1", 0.5, 0.5, 0.5, siRelative, siLocal, siObj, siXYZ'),
                  ('double.z', 'Translate "circle1", 0, 0, 3, siRelative, siView, siObj, siXYZ\n  Scale "circle1", 2, 2, 2, siRelative, siLocal, siObj, siXYZ')]:
    T('m44.loft.' + nm, H + '''
  CreatePrim "Circle", "NurbsCurve"
  CreatePrim "Circle", "NurbsCurve"
  %s
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("Loft", "NurbsSurface", "circle,circle1", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("apply")
  If ActiveSceneRoot.Children.Count > n0 Then
    Set o = LASTOBJ()
    s = s & NEWGEO27(n0) & SRF10(o)
  End If
  T = s & ERRS("end")''' % setup)
T('m44.loft.lines', H + '''
  LINE3 "a", Array(0, 0, 0), Array(4, 0, 0)
  LINE3 "b", Array(0, 0, 3), Array(4, 0, 3)
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("Loft", "NurbsSurface", "a,b", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("apply")
  If ActiveSceneRoot.Children.Count > n0 Then
    Set o = LASTOBJ()
    s = s & NEWGEO27(n0) & SRF10(o)
  End If
  T = s & ERRS("end")''')

# ---- Volume deform: the volume moved AFTER the operator (moving it before changed nothing: m27.deform2.byVolume).
T('m44.volume.moveafter', H + '''
  Set o = CreatePrim("Sphere", "MeshSurface")
  Set o2 = GetPrim("SphereVolume")
  Translate o2.Name, 3, 0, 0, siRelative, siView, siObj, siXYZ
  Set ops = ApplyOp("PropVolume", "sphere;" & o2.Name, 3, siPersistentOperation)
  s = s & ERRS("apply") & " vol=" & POS(o2)
  Translate o2.Name, 1, 0, 0, siRelative, siView, siObj, siXYZ
  s = s & ERRS("move") & " moved:" & GEO(o)
  Translate o2.Name, 0, 0, 5, siRelative, siView, siObj, siXYZ
  s = s & " far:" & GEO(o)
  T = s & ERRS("end")''')

# ---- Lattice: where the default lattice's points are (m27.deform2.byLattice moved point 13 and only x<0 points of the sphere moved).
T('m44.lattice.points', H + '''
  Set o = CreatePrim("Sphere", "MeshSurface")
  Set o2 = GetPrim("Lattice")
  s = s & ERRS("GetPrim") & " " & POS(o2) & PTS44(o2)
  T = s & ERRS("end")''')

# ---- Chain Preferred Axis on a later bone: a plain case (null straight above the joint).
T('m44.prefaxis.bone1.up', H + '''
  Set rt = Create2DSkeleton(0, 0, 0, 4, 0, 0, 0, 0, 1, 0)
  AppendBone rt.Effector, 6, 3, 0
  GetPrim "Null"
  Translate "null", 0, 0, 5, siAbsolute, siView, siObj, siXYZ
  Set ops = ApplyOp("SkeletonPrefAxis", "bone1;null", 3, siPersistentOperation)
  s = s & ERRS("SkeletonPrefAxis") & KIDS27(rt) & JOINT("bone") & JOINT("bone1")
  T = s & ERRS("end")''')
# ---- Chain Up-Vector: the null moved afterwards, and the up vector on the other side (round 44 rule: plane normal u x (null - root)).
T('m44.upvector.moved', H + '''
  Set rt = Create2DSkeleton(0, 0, 0, 4, 0, 0, 0, 0, 1, 0)
  AppendBone rt.Effector, 6, 3, 0
  GetPrim "Null"
  Translate "null", 0, 0, 5
  ApplyOp "SkeletonUpVector", "bone;null", 3, siPersistentOperation
  s = s & ERRS("SkeletonUpVector")
  Translate "null", 0, 5, -5, siRelative, siView, siObj, siXYZ
  s = s & ERRS("move") & KIDS27(rt)
  T = s & ERRS("end")''')

# ---- Snap Boundary / Stitch / Merge with whole objects refused; boundary numbers 1 and 3 (V rows) are not measured.
T('m44.snap.vrows', H + '''
  Set o = CreatePrim("Grid", "NurbsSurface")
  Set o2 = CreatePrim("Grid", "NurbsSurface")
  Translate "grid1", 0.5, 0.5, 9, siRelative, siView, siObj, siXYZ
  Set ops = ApplyOp("SnapFace", "grid.bndry[1];grid1.bndry[3]", 3, siPersistentOperation)
  s = s & ERRS("1-3") & " grid:" & GEO(o)
  T = s & ERRS("end")''')
T('m44.snap.vrows2', H + '''
  Set o = CreatePrim("Grid", "NurbsSurface")
  Set o2 = CreatePrim("Grid", "NurbsSurface")
  Translate "grid1", 0.5, 0.5, 9, siRelative, siView, siObj, siXYZ
  Set ops = ApplyOp("SnapFace", "grid.bndry[3];grid1.bndry[1]", 3, siPersistentOperation)
  s = s & ERRS("3-1") & " grid:" & GEO(o)
  T = s & ERRS("end")''')
# Stitch: the second surface's knots (round 44 left them as they were; the first surface's came out scaled to 0..1).
T('m44.stitch.second', H + '''
  Set o = CreatePrim("Grid", "NurbsSurface")
  Set o2 = CreatePrim("Grid", "NurbsSurface")
  Translate "grid1", 9, 0.5, 0, siRelative, siView, siObj, siXYZ
  Set ops = ApplyTopoOp("SrfStitch", "grid.bndry[2];grid1.bndry[0]")
  s = s & ERRS("stitch") & " grid1:" & GEO(o2) & SRF10(o2)
  T = s & ERRS("end")''')
# Surface Merge with a gap (round 44 builds touching surfaces only).
T('m44.srfmerge.gap', H + '''
  CreatePrim "Grid", "NurbsSurface"
  CreatePrim "Grid", "NurbsSurface"
  Translate "grid1", 9, 0, 0, siRelative, siView, siObj, siXYZ
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("SrfMerge", "NurbsSurface", "grid.bndry[2];grid1.bndry[0]", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("apply")
  If ActiveSceneRoot.Children.Count > n0 Then
    Set o = LASTOBJ()
    s = s & NEWGEO27(n0) & SRF10(o)
  End If
  T = s & ERRS("end")''')
# Blend between curved boundaries (round 44 builds straight boundaries only).
T('m44.blend.curved', H + '''
  CreatePrim "Grid", "NurbsSurface"
  CreatePrim "Grid", "NurbsSurface"
  Translate "grid.pnt[60]", 0, 2, 0, siRelative, siView, siObj, siXYZ
  Translate "grid1", 12, 3, 0, siRelative, siView, siObj, siXYZ
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("BlendSrf", "NurbsSurface", "grid.bndry[2];grid1.bndry[0]", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("apply")
  If ActiveSceneRoot.Children.Count > n0 Then
    Set o = LASTOBJ()
    s = s & NEWGEO27(n0) & SRF10(o)
  End If
  T = s & ERRS("end")''')
# Nurbs To Mesh on surfaces closed in V and both ways (round 44 built the sphere, closed in U).
for nm, prim in [('cylinder', 'Cylinder'), ('torus', 'Torus'), ('cone', 'Cone')]:
    T('m44.n2m.' + nm, H + '''
  Set o = CreatePrim("%s", "NurbsSurface")
  s = s & SRF10(o)
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("NurbsToMesh", "MeshSurface", o.Name, 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("apply") & NEWGEO27(n0)
  T = s & ERRS("end")''' % prim)
