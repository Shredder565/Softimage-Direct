# Next-batch Softimage tests for the constraint / skeleton group. Paste into gen.py after the existing constraint block and BEFORE the lines that
# write tests.txt / helpers.txt (uses its T(), HELP, and the POS, PARAMS, TREE, R helpers).
SCENE = '''
  NewScene , False
  Dim s, k, out
  Set s = CreatePrim("Sphere", "MeshSurface")
  CreatePrim "Cube", "MeshSurface"
  CreatePrim "Cube", "MeshSurface"
  CreatePrim "Cube", "MeshSurface"
  CreatePrim "Arc", "NurbsCurve"
  CreatePrim "Grid", "NurbsSurface"
  Translate "sphere", 1, 2, 3 : Rotate "sphere", 10, 20, 30
  Translate "cube", 5, 1, -2 : Rotate "cube", 0, 45, 0 : Scale "cube", 1, 2, 1
  Translate "cube1", -3, 4, 2
  Translate "cube2", 0, -2, 6
'''
# 1. what a compensated (and an uncompensated) constraint does when the driver is moved, turned and scaled AFTERWARDS
for c, drv in [("Position","cube"),("Orientation","cube"),("Direction","cube"),("Pose","cube"),("Distance","cube"),("Scaling","cube"),("Symmetry","cube"),
               ("TwoPoints","cube,cube1"),("ThreePoints","cube,cube1,cube2"),("Path","arc"),("Surface","grid"),("ObjectToCluster","cube.pnt[0]")]:
    for comp in ["False", "True"]:
        T(f"cns2.{c}.comp{comp}.drivermoved", SCENE + f'''
  ApplyCns "{c}", "sphere", "{drv}", {comp}
  out = "applied:" & POS(s)
  Translate "cube", 2, 3, 1, siAbsolute, siGlobal
  out = out & " moved:" & POS(s)
  Rotate "cube", 20, -30, 70, siAbsolute, siGlobal
  out = out & " turned:" & POS(s)
  Scale "cube", 2, 1, 3, siAbsolute, siGlobal
  out = out & " scaled:" & POS(s)
  Translate "cube", 2, 3, 1, siAbsolute, siGlobal
  T = out & " cube:" & POS(Dictionary.GetObject("cube"))
  On Error Resume Next
  T = T & PARAMS(s.Kinematics.Constraints(0))
''')
# 2. Direction: does the turn start from the object's rotation at the time of applying? (three starting rotations, driver then moved twice)
for i, rot in enumerate(["0, 0, 0", "10, 20, 30", "170, 10, 170", "0, 0, 90"]):
    T(f"cns2.Direction.startrot{i}", SCENE + f'''
  Rotate "sphere", {rot}, siAbsolute, siGlobal
  ApplyCns "Direction", "sphere", "cube", False
  out = "applied:" & POS(s)
  Translate "cube", -4, 6, 1, siAbsolute, siGlobal
  out = out & " moved1:" & POS(s)
  Translate "cube", 1, 2, 9, siAbsolute, siGlobal
  out = out & " moved2:" & POS(s)
  Translate "cube", 5, 1, -2, siAbsolute, siGlobal
  T = out & " back:" & POS(s)
''')
# 3. Pose compensation with scalings that are all different, with and without turned objects (which factor lands on which axis)
for i, (srot, sscl, crot, cscl) in enumerate([("10, 20, 30", "1, 1, 1", "0, 45, 0", "3, 2, 0.5"), ("0, 0, 0", "1, 2, 3", "0, 0, 0", "1, 1, 1"), ("0, 0, 0", "1, 2, 3", "0, 0, 0", "2, 4, 0.5"),
                                               ("0, 0, 90", "1, 2, 3", "0, 0, 0", "1, 1, 1"), ("10, 20, 30", "1, 2, 3", "40, 50, 60", "3, 2, 0.5")]):
    T(f"cns2.Pose.scl{i}", SCENE + f'''
  Rotate "sphere", {srot}, siAbsolute, siGlobal : Scale "sphere", {sscl}, siAbsolute, siGlobal
  Rotate "cube", {crot}, siAbsolute, siGlobal : Scale "cube", {cscl}, siAbsolute, siGlobal
  ApplyCns "Pose", "sphere", "cube", True
  T = POS(s)
  On Error Resume Next
  T = T & PARAMS(s.Kinematics.Constraints(0))
''')
# 4. Two Points: which driver's scaling bends the X axis, in which axes, and whether Percentage matters
for i, (c0rot, c0scl, c1rot, c1scl, perc) in enumerate([("0, 0, 0", "1, 1, 1", "0, 0, 0", "1, 1, 1", 50), ("0, 0, 0", "1, 2, 1", "0, 0, 0", "1, 1, 1", 50), ("30, 0, 0", "1, 2, 1", "0, 0, 0", "1, 1, 1", 50),
                                                         ("0, 0, 60", "3, 1, 1", "0, 0, 0", "1, 1, 1", 50), ("0, 0, 0", "1, 1, 1", "0, 0, 0", "1, 2, 1", 50), ("0, 45, 0", "1, 2, 1", "0, 0, 0", "1, 1, 1", 25),
                                                         ("0, 45, 0", "1, 2, 1", "0, 0, 0", "1, 1, 1", 100)]):
    T(f"cns2.TwoPoints.case{i}", SCENE + f'''
  Rotate "cube", {c0rot}, siAbsolute, siGlobal : Scale "cube", {c0scl}, siAbsolute, siGlobal
  Rotate "cube1", {c1rot}, siAbsolute, siGlobal : Scale "cube1", {c1scl}, siAbsolute, siGlobal
  ApplyCns "TwoPoints", "sphere", "cube,cube1", False
  s.Kinematics.Constraints(0).Parameters("perc").Value = {perc}
  T = POS(s)
''')
# 5. which of the two equal sets of angles is reported: same Two Points setup, different rotation of the sphere beforehand
for i, rot in enumerate(["0, 0, 0", "170, 10, 170", "-170, -20, 140", "0, 100, 0"]):
    T(f"cns2.TwoPoints.euler{i}", SCENE + f'''
  Rotate "sphere", {rot}, siAbsolute, siGlobal
  out = "before:" & POS(s)
  ApplyCns "TwoPoints", "sphere", "cube,cube1", False
  T = out & " after:" & POS(s)
''')
# 6. Trajectory at other frames and start frames; Path / Curve / Surface at other settings
for fr in [0, 1, 2, 2.5, 5, 16, 17, 30, -3]:
    T(f"cns2.Trajectory.frame{fr}", SCENE + f'''
  ApplyCns "Trajectory", "sphere", "arc", False
  SetValue "PlayControl.Current", {fr}
  T = POS(s)
''')
T("cns2.Trajectory.start5", SCENE + '''
  ApplyCns "Trajectory", "sphere", "arc", False
  s.Kinematics.Constraints(0).Parameters("startframe").Value = 5
  out = ""
  For Each k In Array(1, 5, 6, 10, 25)
    SetValue "PlayControl.Current", k
    out = out & k & ":" & POS(s) & " "
  Next
  T = out
''')
T("cns2.Trajectory.circle", SCENE + '''
  CreatePrim "Circle", "NurbsCurve"
  ApplyCns "Trajectory", "sphere", "circle", False
  out = ""
  For Each k In Array(0, 1, 2, 7, 8, 9, 20)
    SetValue "PlayControl.Current", k
    out = out & k & ":" & POS(s) & " "
  Next
  T = out
''')
for u, v in [(0.25, 0), (0, 0.25), (0.5, 0.5), (1, 1), (0.3, 0.8)]:
    T(f"cns2.Surface.u{u}.v{v}", SCENE + f'''
  Translate "grid", 0, 1, 0 : Rotate "grid", 30, 0, 0
  ApplyCns "Surface", "sphere", "grid", False
  s.Kinematics.Constraints(0).Parameters("posu").Value = {u}
  s.Kinematics.Constraints(0).Parameters("posv").Value = {v}
  T = POS(s)
''')
T("cns2.Surface.tangent", SCENE + '''
  ApplyCns "Surface", "sphere", "grid", False
  s.Kinematics.Constraints(0).Parameters("tangent").Value = True
  out = "tangent:" & POS(s)
  s.Kinematics.Constraints(0).Parameters("pointalongpathnrm").Value = True
  T = out & " normal:" & POS(s)
''')
# 7. Object to Cluster with more than one point, and after the driver is deformed
T("cns2.ObjectToCluster.pnt015", SCENE + '''
  ApplyCns "ObjectToCluster", "sphere", "cube.pnt[0,1,5]", False
  out = "applied:" & POS(s)
  ApplyOp "Twist", "cube"
  out = out & " twisted:" & POS(s)
  Translate "cube.pnt[0]", 0, -3, 0
  T = out & " pointmoved:" & POS(s)
''')
# 8. Bounding Plane: does it use the object's bounding box (sphere turned and unturned, cone, and a tilted driver)
for i, (srot, crot) in enumerate([("0, 0, 0", "0, 45, 0"), ("10, 20, 30", "0, 45, 0"), ("45, 0, 0", "0, 0, 0"), ("10, 20, 30", "0, 0, 30")]):
    T(f"cns2.BoundingPlane.case{i}", SCENE + f'''
  Rotate "sphere", {srot}, siAbsolute, siGlobal
  Rotate "cube", {crot}, siAbsolute, siGlobal
  ApplyCns "BoundingPlane", "sphere", "cube", False
  T = POS(s)
''')
# 9. ParentPose: does ApplyCns make anything at all?
T("cns2.ParentPose.what", SCENE + '''
  Dim r
  On Error Resume Next
  Set r = ApplyCns("ParentPose", "sphere", "cube", False)
  out = "err=" & Err.Number & ":" & Err.Description & " constraints=" & s.Kinematics.Constraints.Count
  Err.Clear
  out = out & " returned=" & TypeName(r) & " count=" & r.Count & " name=" & r(0).FullName & " type=" & r(0).Type
  Err.Clear
  Translate "cube", 2, 3, 1, siAbsolute, siGlobal
  T = out & " aftermove:" & POS(s) & " parent=" & s.Parent.Name
''')

# ---------------------------------------------------------------- skeletons and inverse kinematics (corrected)
# The failed tests asked for bone.Kinematics.Joint, which does not exist: the joint settings are the bone's own Joint property. Every step now records its own
# error so that one refused line no longer loses the whole test. The effector is moved by setting its global position values (no Translate constants).
IK_HELP = r'''
Function STEP(label)
  STEP = ""
  If Err.Number <> 0 Then STEP = " [" & label & " failed: " & Err.Description & "]"
  Err.Clear
End Function
Function BONES(root)
  Dim q, t
  t = ""
  On Error Resume Next
  For Each q In root.Bones
    t = t & " " & q.Name & ".length=" & R(q.Length.Value)
    t = t & " " & q.Name & ".localrot=" & R(q.Kinematics.Local.Parameters("rotx").Value) & "," & R(q.Kinematics.Local.Parameters("roty").Value) & "," & R(q.Kinematics.Local.Parameters("rotz").Value)
    Err.Clear
  Next
  BONES = t
End Function
Sub MOVEEFF(root, x, y, z)
  Dim g
  Set g = root.Effector.Kinematics.Global
  g.Parameters("posx").Value = x : g.Parameters("posy").Value = y : g.Parameters("posz").Value = z
End Sub
'''
HELP = HELP + IK_HELP   # VBScript cannot define a Function inside Function T, so these go into helpers.txt with the others
IKH = '''
  Dim r, e, b, p, out, i
'''
T("ik2.chain2.rest", "  NewScene , False\n" + IKH + '''
  On Error Resume Next
  Set r = Create2DSkeleton(0, 0, 0, 4, 0, 0, 0, 0, 1, 4)
  out = STEP("Create2DSkeleton")
  AppendBone r.Effector, 8, 0, 0
  out = out & STEP("AppendBone")
  out = out & TREE(r) & BONES(r)
  out = out & " effparent=" & r.Effector.Parent.Name & " bone1parent=" & r.Bones(1).Parent.Name & STEP("parents")
  out = out & PARAMS(r.Bones(0)) & STEP("bone params")
  out = out & PARAMS(r.Bones(0).Joint) & STEP("joint params")
  out = out & PARAMS(r.Bones(0).Properties("Kinematic Chain")) & STEP("chain property")
  out = out & PARAMS(r.Effector) & STEP("effector params")
  T = out
''')
for i, (x, y, z) in enumerate([(6, 2, 0), (4, 4, 0), (2, 0, 0), (5, 1, 3), (12, 0, 0), (0, 0, 0), (-6, 2, 0), (6, -2, 0), (0, 6, 0), (7.9, 0, 0), (3, 3, 3)]):
    T(f"ik2.chain2.move{i}", "  NewScene , False\n" + IKH + f'''
  On Error Resume Next
  Set r = Create2DSkeleton(0, 0, 0, 4, 0, 0, 0, 0, 1, 4)
  AppendBone r.Effector, 8, 0, 0
  out = STEP("create")
  MOVEEFF r, {x}, {y}, {z}
  out = out & STEP("move effector")
  T = out & TREE(r) & BONES(r)
''')
# a chain that does not start straight, and a path of effector moves on ONE chain (shows whether the answer depends on where the chain was before)
T("ik2.chain2.bent.sequence", "  NewScene , False\n" + IKH + '''
  On Error Resume Next
  Set r = Create2DSkeleton(0, 0, 0, 3, 2, 0, 0, 0, 1, 4)
  AppendBone r.Effector, 7, 0, 0
  out = STEP("create") & "rest:" & TREE(r) & BONES(r)
  For Each p In Array(Array(5, 3, 0), Array(2, 0, 0), Array(5, -3, 0), Array(7, 0, 0), Array(4, 1, 4), Array(20, 0, 0), Array(7, 0, 0))
    MOVEEFF r, p(0), p(1), p(2)
    out = out & " eff(" & p(0) & "," & p(1) & "," & p(2) & "):" & TREE(r) & STEP("move")
  Next
  T = out
''')
T("ik2.chain3.rest.and.moves", "  NewScene , False\n" + IKH + '''
  On Error Resume Next
  Set r = Create2DSkeleton(0, 0, 0, 3, 1, 0, 0, 0, 1, 4)
  AppendBone r.Effector, 6, -1, 0
  AppendBone r.Effector, 9, 0, 0
  out = STEP("create") & "rest:" & TREE(r) & BONES(r)
  For Each p In Array(Array(7, 3, 0), Array(4, 0, 0), Array(9, 0, 0), Array(5, 5, 2))
    MOVEEFF r, p(0), p(1), p(2)
    out = out & " eff(" & p(0) & "," & p(1) & "," & p(2) & "):" & TREE(r) & STEP("move")
  Next
  T = out
''')
# 3D chain: the earlier test stopped with "Type mismatch" somewhere; this one reports which line
T("ik2.chain3d", "  NewScene , False\n" + IKH + '''
  On Error Resume Next
  Set r = Create3DSkeleton(0, 0, 0, 4, 0, 0, 0, 0, 1, 4)
  out = STEP("Create3DSkeleton 10 args") & " type=" & TypeName(r)
  If TypeName(r) = "Nothing" Or TypeName(r) = "Empty" Then
    Set r = Create3DSkeleton(0, 0, 0, 4, 0, 0)
    out = out & STEP("Create3DSkeleton 6 args") & " type=" & TypeName(r)
  End If
  AppendBone r.Effector, 8, 0, 0
  out = out & STEP("AppendBone") & " rest:" & TREE(r) & BONES(r)
  For Each p In Array(Array(5, 1, 3), Array(6, 2, 0), Array(2, 0, 0), Array(0, 5, 5))
    MOVEEFF r, p(0), p(1), p(2)
    out = out & " eff(" & p(0) & "," & p(1) & "," & p(2) & "):" & TREE(r) & STEP("move")
  Next
  T = out
''')
# a chain drawn off the X axis: bone rotations at rest (which way a bone's Y and Z axes face)
for i, (ex, ey, ez, nx, ny, nz) in enumerate([(0, 4, 0, 0, 0, 1), (3, 4, 0, 0, 0, 1), (3, 0, 4, 0, 1, 0), (2, 3, 6, 0, 0, 1), (-4, 0, 0, 0, 0, 1)]):
    T(f"ik2.rest.dir{i}", "  NewScene , False\n" + IKH + f'''
  On Error Resume Next
  Set r = Create2DSkeleton(1, 1, 0, {ex}, {ey}, {ez}, {nx}, {ny}, {nz}, 4)
  out = STEP("2D") & "2d:" & TREE(r) & BONES(r)
  Set r = Create3DSkeleton(1, 1, 0, {ex}, {ey}, {ez}, {nx}, {ny}, {nz}, 4)
  T = out & STEP("3D") & " 3d:" & TREE(r) & BONES(r)
''')
