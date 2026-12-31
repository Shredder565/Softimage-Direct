# Further Softimage tests for inverse kinematics (ik3.*). Paste into gen.py after the ik2.* block of next_batch_cns_ik.py and BEFORE the lines that write
# tests.txt / helpers.txt. Uses T(), HELP and the helpers R, POS, TREE, PARAMS, plus STEP from next_batch_cns_ik.py (IK_HELP). Nothing here repeats an ik2.* test.
# Style is the one that already worked in tests2.txt: chain made by Create2DSkeleton, bones added with AppendBone "eff", effector moved with Translate "eff" ... siAbsolute, siGlobal.
IK3_HELP = r'''
Function PROP(o, nm)
  Dim x
  Set PROP = Nothing
  For Each x In o.Properties
    If x.Name = nm Then Set PROP = x
  Next
End Function
Function JOINT(nm)
  Dim j
  JOINT = ""
  On Error Resume Next
  Set j = PROP(Dictionary.GetObject(nm), "Kinematic Joint")
  JOINT = " " & nm & ".pref=" & R(j.Parameters("prefx").Value) & "," & R(j.Parameters("prefy").Value) & "," & R(j.Parameters("prefz").Value) & _
          " prefrot=" & R(j.Parameters("prefrotx").Value) & "," & R(j.Parameters("prefroty").Value) & "," & R(j.Parameters("prefrotz").Value) & _
          " up=" & R(j.Parameters("upx").Value) & "," & R(j.Parameters("upy").Value) & "," & R(j.Parameters("upz").Value) & _
          " resplane=" & j.Parameters("resplane").Value & " roll=" & R(j.Parameters("roll").Value) & " chntype=" & j.Parameters("chntype").Value
  Err.Clear
End Function
Function LOCALS(names)
  Dim n, k, t
  t = ""
  On Error Resume Next
  For Each n In names
    Set k = Dictionary.GetObject(n).Kinematics.Local
    t = t & " " & n & ".local=" & R(k.Parameters("posx").Value) & "," & R(k.Parameters("posy").Value) & "," & R(k.Parameters("posz").Value) & "," & R(k.Parameters("rotx").Value) & "," & R(k.Parameters("roty").Value) & "," & R(k.Parameters("rotz").Value)
    Err.Clear
  Next
  LOCALS = t
End Function
'''
HELP = HELP + IK3_HELP
C2 = '''
  NewScene , False
  Dim r, out, p, j
  On Error Resume Next
'''
def moves(pts):
    return "Array(" + ", ".join(f"Array({x}, {y}, {z})" for x, y, z in pts) + ")"
LOOP = '''
  For Each p In {arr}
    Translate "eff", p(0), p(1), p(2), siAbsolute, siGlobal
    out = out & " eff(" & p(0) & "," & p(1) & "," & p(2) & "):" & TREE(r) & STEP("move")
  Next
  T = out
'''
# 1. two bones of DIFFERENT length (5 and 2): which bone the triangle rule turns, and a target nearer to the root than the bones allow (inside radius 3):
#    does the chain fold flat and the effector jump back onto the tip (as it does out of reach), and on which side is the joint just before it folds
T("ik3.unequal.5and2", C2 + '''
  Set r = Create2DSkeleton(0, 0, 0, 5, 0, 0, 0, 0, 1, 4)
  AppendBone "eff", 7, 0, 0
  out = "rest:" & TREE(r) & JOINT("bone") & JOINT("bone1")
''' + LOOP.format(arr=moves([(4, 3, 0), (0, 6, 0), (3.1, 0, 0), (3, 0, 0), (2, 0, 0), (1, 1, 0), (0, 0, 0), (0, -2.9, 0), (9, 0, 0), (7, 0, 0)])))
T("ik3.unequal.2and5", C2 + '''
  Set r = Create2DSkeleton(0, 0, 0, 2, 0, 0, 0, 0, 1, 4)
  AppendBone "eff", 7, 0, 0
  out = "rest:" & TREE(r)
''' + LOOP.format(arr=moves([(4, 3, 0), (3.1, 0, 0), (2, 0, 0), (1, 1, 0), (0, 0, 0)])))
# 2. each test ONE move, on a fresh chain (no history): target on / next to the preferred axis, where "plane normal = preferred axis squared to the target" has no answer
for i, (x, y, z) in enumerate([(0, 0, 5), (0, 0, -5), (0.01, 0, 5), (0, 0.01, 5), (-0.01, 0, 5), (0, 3, 4), (0, -3, 4), (-3, 0, 4), (3, 0, -4), (0, 0, 9)]):
    T(f"ik3.alongaxis{i}", C2 + f'''
  Set r = Create2DSkeleton(0, 0, 0, 4, 0, 0, 0, 0, 1, 4)
  AppendBone "eff", 8, 0, 0
  Translate "eff", {x}, {y}, {z}, siAbsolute, siGlobal
  T = STEP("move") & TREE(r) & LOCALS(Array("bone", "bone1", "eff"))
''')
# 3. where the preferred axis comes from: the normal given at creation (also one that is not square to the bone, and its opposite), reported settings, then one move in the
#    drawing plane and one out of it. Normal 0,0,-1 shows whether the bend side follows the normal (joint on normal x target) or is always "up".
for i, (ex, ey, ez, ax, ay, az, nx, ny, nz) in enumerate([(4, 0, 0, 8, 0, 0, 0, 0, -1), (4, 0, 0, 8, 0, 0, 0, 1, 0), (4, 0, 0, 8, 0, 0, 0, 1, 1), (4, 0, 0, 8, 0, 0, 1, 0, 1),
                                                          (0, 4, 0, 0, 8, 0, 0, 0, 1), (0, 0, 4, 0, 0, 8, 1, 0, 0), (3, 0, 4, 6, 0, 8, 0, 1, 0), (4, 0, 0, 8, 0, 0, 1, 0, 0)]):
    T(f"ik3.prefaxis{i}", C2 + f'''
  Set r = Create2DSkeleton(0, 0, 0, {ex}, {ey}, {ez}, {nx}, {ny}, {nz}, 4)
  out = STEP("create") & "one:" & TREE(r) & JOINT("bone")
  AppendBone "eff", {ax}, {ay}, {az}
  out = out & STEP("append") & " rest:" & TREE(r) & JOINT("bone") & JOINT("bone1")
''' + LOOP.format(arr=moves([(3, 3, 0), (3, 0, 3), (0, 3, 3), (2, 3, 4), (-3, -2, 1)])))
# 4. setting the preferred axis and the resolution-plane settings by hand on a finished chain (which of them the solver reads, and when)
for i, (param, val) in enumerate([("prefx", "1 : j.Parameters(\"prefz\").Value = 0"), ("prefy", "1 : j.Parameters(\"prefz\").Value = 0"), ("prefz", "-1"), ("roll", "30"), ("resplane", "1"), ("resplane", "2"),
                                  ("pref_relroot", "True"), ("upvct_relroot", "True")]):
    T(f"ik3.jointsetting{i}.{param}", C2 + f'''
  Set r = Create2DSkeleton(0, 0, 0, 4, 0, 0, 0, 0, 1, 4)
  AppendBone "eff", 8, 0, 0
  Set j = PROP(Dictionary.GetObject("bone"), "Kinematic Joint")
  j.Parameters("{param}").Value = {val}
  out = STEP("set {param}") & "set:" & TREE(r) & JOINT("bone")
''' + LOOP.format(arr=moves([(6, 2, 0), (5, 1, 3), (0, 3, 4)])))
# 5. which way a chain bends that was made straight versus one given a preferred rotation on the second bone (both signs), and one made already bent to either side.
#    The straight chain always put the joint on the +side (second bone's angle negative); this shows whether that is a rule or the sign of a zero preferred angle.
for i, v in enumerate([20, -20, 0.5, -0.5, 170]):
    T(f"ik3.prefrot{i}", C2 + f'''
  Set r = Create2DSkeleton(0, 0, 0, 4, 0, 0, 0, 0, 1, 4)
  AppendBone "eff", 8, 0, 0
  Set j = PROP(Dictionary.GetObject("bone1"), "Kinematic Joint")
  j.Parameters("prefrotz").Value = {v}
  out = STEP("set prefrotz") & "set:" & TREE(r) & JOINT("bone1")
''' + LOOP.format(arr=moves([(6, 2, 0), (6, -2, 0), (2, 0, 0), (12, 0, 0), (7.9, 0, 0), (5, 1, 3)])))
for i, (jx, jy) in enumerate([(3, 2), (3, -2), (3, 0.01), (3, -0.01)]):
    T(f"ik3.bentrest{i}", C2 + f'''
  Set r = Create2DSkeleton(0, 0, 0, {jx}, {jy}, 0, 0, 0, 1, 4)
  AppendBone "eff", 6, 0, 0
  out = "rest:" & TREE(r) & JOINT("bone") & JOINT("bone1") & LOCALS(Array("bone", "bone1"))
''' + LOOP.format(arr=moves([(5, 2, 0), (5, -2, 0), (2, 0, 0), (-4, 1, 0), (4, 1, 3), (0, 0, 4), (20, 0, 0), (6, 0, 0)])))
# 6. out of reach: is the effector really put back on the tip, or only reported there? A relative move afterwards tells (tip at 8: -1 gives 7 if it was put back, 11 if it kept 12).
T("ik3.outofreach.then.relative", C2 + '''
  Set r = Create2DSkeleton(0, 0, 0, 4, 0, 0, 0, 0, 1, 4)
  AppendBone "eff", 8, 0, 0
  Translate "eff", 12, 0, 0, siAbsolute, siGlobal
  out = "far:" & TREE(r) & LOCALS(Array("eff"))
  Translate "eff", -1, 0, 0, siRelative, siGlobal
  out = out & STEP("relative") & " back1:" & TREE(r) & LOCALS(Array("eff"))
  Translate "eff", 0, 30, 0, siAbsolute, siGlobal
  out = out & " up30:" & TREE(r)
  Translate "eff", 6, 30, 8, siAbsolute, siGlobal
  T = out & " far3d:" & TREE(r)
''')
# 7. the root carries the chain: root moved, turned and scaled after the effector was placed; then the effector moved again (is the preferred axis turned with the root?)
T("ik3.root.moved.turned", C2 + '''
  Set r = Create2DSkeleton(0, 0, 0, 4, 0, 0, 0, 0, 1, 4)
  AppendBone "eff", 8, 0, 0
  Translate "eff", 6, 2, 0, siAbsolute, siGlobal
  Translate "root", 1, 2, 3, siAbsolute, siGlobal
  out = "rootmoved:" & TREE(r) & LOCALS(Array("bone", "bone1", "eff"))
  Rotate "root", 0, 0, 90, siAbsolute, siGlobal
  out = out & STEP("rotz") & " rootz90:" & TREE(r)
  Rotate "root", 90, 0, 0, siAbsolute, siGlobal
  out = out & " rootx90:" & TREE(r) & JOINT("bone")
  Translate "eff", 5, 4, 3, siAbsolute, siGlobal
  out = out & " eff(5,4,3):" & TREE(r)
  Translate "eff", 4, 2, 7, siAbsolute, siGlobal
  out = out & " eff(4,2,7):" & TREE(r)
  Scale "root", 2, 2, 2, siAbsolute, siGlobal
  T = out & STEP("scale") & " rootscaled:" & TREE(r) & LOCALS(Array("bone", "bone1", "eff"))
''')
# 8. effector rotation: does it always copy the last bone, what happens when it is turned by hand, and with the chain's "effori" switched off
T("ik3.effector.rotation", C2 + '''
  Set r = Create2DSkeleton(0, 0, 0, 4, 0, 0, 0, 0, 1, 4)
  AppendBone "eff", 8, 0, 0
  Translate "eff", 6, 2, 0, siAbsolute, siGlobal
  Rotate "eff", 10, 20, 30, siAbsolute, siGlobal
  out = STEP("rotate eff") & "effturned:" & TREE(r) & LOCALS(Array("bone1", "eff"))
  Translate "eff", 4, 4, 0, siAbsolute, siGlobal
  out = out & " moved:" & TREE(r)
  Set j = PROP(Dictionary.GetObject("bone"), "Kinematic Chain")
  j.Parameters("effori").Value = False
  out = out & STEP("effori off") & " efforioff:" & TREE(r)
  Translate "eff", 6, 2, 0, siAbsolute, siGlobal
  T = out & " moved2:" & TREE(r) & PARAMS(j)
''')
# 9. three bones and more: the one measurement (ik.2D.bent) fits no rule tried. These give the same chain many targets, each on a FRESH chain (no history), so the rule can be fitted:
#    targets along the rest direction, along a line across it, tiny moves (first-order behaviour = which joint turns how much), out of the plane, out of reach and nearly so.
B3 = '''
  Set r = Create2DSkeleton(0, 0, 0, 3, 2, 0, 0, 0, 1, 4)
  AppendBone "eff", 6, 0, 0
  AppendBone "eff", 9, 1, 0
'''
for i, (x, y, z) in enumerate([(9.01, 1, 0), (9, 1.01, 0), (8.99, 1, 0), (9, 0.99, 0), (9.1, 1, 0), (9, 1.1, 0), (8.5, 1.5, 0), (8, 2, 0), (7.5, 2.5, 0), (7, 3, 0), (6, 4, 0), (4.5, 0.5, 0), (2, 0, 0), (0.5, 0, 0),
                               (9, -1, 0), (7, -3, 0), (-7, 3, 0), (10, 1.5, 0), (10.3, 1, 0), (12, 0, 0), (7, 3, 2), (0, 5, 5)]):
    T(f"ik3.bent3.fresh{i}", C2 + B3 + f'''
  Translate "eff", {x}, {y}, {z}, siAbsolute, siGlobal
  T = STEP("move") & TREE(r) & LOCALS(Array("bone", "bone1", "bone2"))
''')
#    the same target reached directly and in two different two-step ways (does the answer depend on the way there?), and with the chain's solver settings changed
T("ik3.bent3.history", C2 + B3 + '''
  Translate "eff", 7, 3, 0, siAbsolute, siGlobal
  out = "direct:" & TREE(r)
  Translate "eff", 4, 0, 0, siAbsolute, siGlobal
  Translate "eff", 7, 3, 0, siAbsolute, siGlobal
  out = out & " via(4,0,0):" & TREE(r)
  Translate "eff", 9, -4, 0, siAbsolute, siGlobal
  Translate "eff", 7, 3, 0, siAbsolute, siGlobal
  out = out & " via(9,-4,0):" & TREE(r)
  Translate "eff", 9, 1, 0, siAbsolute, siGlobal
  T = out & " backtorest:" & TREE(r) & PARAMS(PROP(Dictionary.GetObject("bone"), "Kinematic Chain"))
''')
for i, (param, val) in enumerate([("solverangles", 0), ("solverangles", 2), ("solver", 1), ("defaultthreshold", "False : j.Parameters(\"userthreshold\").Value = 0.0001"), ("forceik", "True")]):
    T(f"ik3.bent3.chainsetting{i}.{param}", C2 + B3 + f'''
  Set j = PROP(Dictionary.GetObject("bone"), "Kinematic Chain")
  j.Parameters("{param}").Value = {val}
  out = STEP("set {param}")
  Translate "eff", 7, 3, 0, siAbsolute, siGlobal
  out = out & "direct:" & TREE(r)
  Translate "eff", 4, 0, 0, siAbsolute, siGlobal
  Translate "eff", 7, 3, 0, siAbsolute, siGlobal
  T = out & " via(4,0,0):" & TREE(r)
''')
#    other shapes: three equal bones in a zigzag and in an arc, a straight three-bone chain, four bones, and very unequal lengths
for i, pts in enumerate([[(3, 3, 0), (6, 0, 0), (9, 3, 0)], [(3, 2, 0), (6, 3, 0), (9, 2, 0)], [(3, 0, 0), (6, 0, 0), (9, 0, 0)], [(2, 1, 0), (4, 0, 0), (6, 1, 0), (8, 0, 0)], [(1, 0.5, 0), (6, -1, 0), (7, 0, 0)]]):
    app = "\n".join(f'  AppendBone "eff", {x}, {y}, {z}' for x, y, z in pts[1:])
    T(f"ik3.shape{i}", C2 + f'''
  Set r = Create2DSkeleton(0, 0, 0, {pts[0][0]}, {pts[0][1]}, {pts[0][2]}, 0, 0, 1, 4)
{app}
  out = "rest:" & TREE(r)
''' + LOOP.format(arr=moves([(pts[-1][0] - 0.01, pts[-1][1], 0), (pts[-1][0], pts[-1][1] + 0.01, 0), (6, 3, 0), (3, 0, 0), (6, -3, 0), (5, 2, 3), (30, 0, 0)])))
# 10. one bone only: the effector cannot leave the circle; where is it put, and does the bone leave the drawing plane
T("ik3.onebone", C2 + '''
  Set r = Create2DSkeleton(0, 0, 0, 4, 0, 0, 0, 0, 1, 4)
  out = "rest:" & TREE(r)
''' + LOOP.format(arr=moves([(0, 4, 0), (2, 2, 0), (8, 3, 0), (1, 0, 0), (2, 1, 3), (0, 0, 5), (0, 0, 0)])))
