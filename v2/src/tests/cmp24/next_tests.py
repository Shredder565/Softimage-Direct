# Softimage tests for the IK solver follow-up (round 24).  Paste into gen.py after the ik3.* block of next_batch_ik3.py (needs its IK3_HELP: PROP, JOINT,
# LOCALS, plus C2, moves(), LOOP, and T(), HELP, R, TREE, STEP from gen.py / next_batch_cns_ik.py) and BEFORE the lines that write tests.txt / helpers.txt.
# What AfterImage now does (engine24.js, read from kinechain.dll's Skeleton Operator):
#   2D chains: start from the preferred angles (+-0.05 rad for joints near 0), turn the tip onto the target line, then pseudo-inverse steps with
#   halving (midpoint solved with 2x the tolerance), tolerance 5e-5 x chain length, depth 20, 1000 steps.          -> matches all 3+ bone lines
#   3D chains: same with tolerance 0.005 x chain length, depth 40, midpoint with the same tolerance; every Translate re-solves toward the shown tip;
#   a target on the root leaves the effector there.                                                               -> 4 of 5 chain3d stages
#   solver=1: a third solver (not read) - stand-in only.
# The tests below separate what is still assumed.
IK24_HELP = r'''
Function CHAINP(nm)
  Dim j
  CHAINP = ""
  On Error Resume Next
  Set j = PROP(Dictionary.GetObject(nm), "Kinematic Chain")
  CHAINP = " chain.solver=" & j.Parameters("solver").Value & " solverangles=" & j.Parameters("solverangles").Value & _
           " defaultthreshold=" & j.Parameters("defaultthreshold").Value & " userthreshold=" & R(j.Parameters("userthreshold").Value) & _
           " forceik=" & j.Parameters("forceik").Value & " blendik=" & R(j.Parameters("blendik").Value)
  Err.Clear
End Function
Function EFFP()
  Dim k
  On Error Resume Next
  Set k = Dictionary.GetObject("eff").Kinematics.Global
  EFFP = " effpos=" & R(k.Parameters("posx").Value) & "," & R(k.Parameters("posy").Value) & "," & R(k.Parameters("posz").Value)
  Err.Clear
End Function
'''
HELP = HELP + IK24_HELP
C3 = '''
  NewScene , False
  Dim r, out, p, j, i
  On Error Resume Next
'''
# ---- 1. 3D chain, ONE Translate with all three numbers (no one-axis-at-a-time effects): is the stop 0.005 x length, from the preferred angles each time?
for i, (x, y, z) in enumerate([(5, 1, 3), (6, 2, 0), (2, 0, 0), (0, 5, 5), (5, 0, 0), (7, 0, 0), (7.9, 0, 0), (1, 0, 0)]):
    T(f"ik24.3d.single{i}", C3 + f'''
  Set r = Create3DSkeleton(0, 0, 0, 4, 0, 0)
  AppendBone r.Effector, 8, 0, 0
  out = CHAINP("bone")
  Translate "eff", {x}, {y}, {z}, siAbsolute, siGlobal
  T = out & STEP("move") & TREE(r) & LOCALS(Array("bone", "bone1")) & JOINT("bone") & JOINT("bone1")
''')
# ---- 2. 3D chain moved one axis at a time with a TREE after every single Translate: does each Translate re-aim at the shown tip (other axes taken from the
#      tip), and does the effector stay on the root when a step puts the target there ((2,0,0) -> (0,0,0) -> (0,5,0) -> (0,5,5))?
T("ik24.3d.axisbyaxis", C3 + '''
  Set r = Create3DSkeleton(0, 0, 0, 4, 0, 0)
  AppendBone r.Effector, 8, 0, 0
  out = ""
  For Each p In Array(Array(5, 1, 3), Array(6, 2, 0), Array(2, 0, 0), Array(0, 5, 5))
    Translate "eff", p(0), , , siAbsolute, siGlobal
    out = out & " x" & p(0) & ":" & TREE(r) & EFFP()
    Translate "eff", , p(1), , siAbsolute, siGlobal
    out = out & " y" & p(1) & ":" & TREE(r) & EFFP()
    Translate "eff", , , p(2), siAbsolute, siGlobal
    out = out & " z" & p(2) & ":" & TREE(r) & EFFP()
  Next
  T = out
''')
# ---- 3. the same Translate repeated: if every Translate re-aims at the (short) tip, the tip creeps inward step by step; if the target is kept, nothing moves.
for dim in (2, 3):
    T(f"ik24.repeat{dim}d", C3 + f'''
  Set r = Create{dim}DSkeleton(0, 0, 0, 4, 0, 0)
  AppendBone r.Effector, 8, 0, 0
  out = ""
  For i = 1 To 6
    Translate "eff", 5, 1, 3, siAbsolute, siGlobal
    out = out & " n" & i & ":" & TREE(r)
  Next
  For i = 1 To 3
    Translate "eff", 0, 0, 0, siRelative, siGlobal
    out = out & " rel" & i & ":" & TREE(r)
  Next
  T = out
''')
# ---- 4. 3D chain drawn bent, three bones (same points as ik3.bent3): is the 3D solve the 2D one with only the tolerance changed (0.005 x 10.3734 = 0.0519)?
#      And with defaultthreshold off / userthreshold 0.0001 it should then give exactly the 2D chain's ik3.bent3.chainsetting3 values.
for i, (x, y, z) in enumerate([(9.1, 1, 0), (8.5, 1.5, 0), (7, 3, 0), (4.5, 0.5, 0), (7, 3, 2)]):
    for thr in (None, 0.0001):
        nm = f"ik24.3d.bent3.{i}" + ("" if thr is None else ".thr")
        st = "" if thr is None else '''
  Set j = PROP(Dictionary.GetObject("bone"), "Kinematic Chain")
  j.Parameters("defaultthreshold").Value = False : j.Parameters("userthreshold").Value = 0.0001'''
        T(nm, C3 + f'''
  Set r = Create3DSkeleton(0, 0, 0, 3, 2, 0)
  AppendBone "eff", 6, 0, 0
  AppendBone "eff", 9, 1, 0{st}
  out = "rest:" & TREE(r) & CHAINP("bone")
  Translate "eff", {x}, {y}, {z}, siAbsolute, siGlobal
  T = out & STEP("move") & " moved:" & TREE(r) & LOCALS(Array("bone", "bone1", "bone2"))
''')
# ---- 5. 3D two-bone chains of UNEQUAL length and drawn bent: with equal bones the tip stays on the root-target line in our model; Softimage's (0,5,5) tip was
#      0.0048 off it.  Off-line tips here tell whether the 3D solver aims the chain first, and whether the extra joint angles move.
for i, (ax, ay, az, bx, by, bz) in enumerate([(5, 0, 0, 7, 0, 0), (2, 0, 0, 7, 0, 0), (3, 2, 0, 7, 0, 0), (4, 0, 0, 8, 0, 0)]):
    T(f"ik24.3d.two{i}", C3 + f'''
  Set r = Create3DSkeleton(0, 0, 0, {ax}, {ay}, {az})
  AppendBone r.Effector, {bx}, {by}, {bz}
  out = "rest:" & TREE(r) & JOINT("bone") & JOINT("bone1")
''' + LOOP.format(arr=moves([(4, 3, 0), (0, 5, 5), (3, 1, -2), (0, 0, 6), (-4, 1, 1)])))
# ---- 6. solver=1 (a third solver, not read): fresh bent3 chain, one move each, with the default and two user thresholds; and on a 3D chain
for i, (x, y, z) in enumerate([(9.01, 1, 0), (9.1, 1, 0), (8.5, 1.5, 0), (7, 3, 0), (4.5, 0.5, 0), (2, 0, 0)]):
    for thr in (None, 0.01, 0.000001):
        nm = f"ik24.solver1.{i}" + ("" if thr is None else (".t2" if thr == 0.01 else ".t6"))
        st = "" if thr is None else f''' : j.Parameters("defaultthreshold").Value = False : j.Parameters("userthreshold").Value = {thr}'''
        T(nm, C3 + f'''
  Set r = Create2DSkeleton(0, 0, 0, 3, 2, 0, 0, 0, 1, 4)
  AppendBone "eff", 6, 0, 0
  AppendBone "eff", 9, 1, 0
  Set j = PROP(Dictionary.GetObject("bone"), "Kinematic Chain")
  j.Parameters("solver").Value = 1{st}
  out = CHAINP("bone")
  Translate "eff", {x}, {y}, {z}, siAbsolute, siGlobal
  T = out & STEP("move") & TREE(r) & LOCALS(Array("bone", "bone1", "bone2"))
''')
T("ik24.solver1.two", C3 + '''
  Set r = Create2DSkeleton(0, 0, 0, 4, 0, 0, 0, 0, 1, 4)
  AppendBone "eff", 8, 0, 0
  Set j = PROP(Dictionary.GetObject("bone"), "Kinematic Chain")
  j.Parameters("solver").Value = 1
  out = CHAINP("bone")
''' + LOOP.format(arr=moves([(6, 2, 0), (2, 0, 0), (5, 1, 3)])))
# ---- 7. 2D tolerance = 5e-5 x chain length: the same chain 10x larger must stop 10x as far short and bend exactly the same.
T("ik24.scale10", C3 + '''
  Set r = Create2DSkeleton(0, 0, 0, 30, 20, 0, 0, 0, 1, 4)
  AppendBone "eff", 60, 0, 0
  AppendBone "eff", 90, 10, 0
  out = "rest:" & TREE(r)
''' + LOOP.format(arr=moves([(85, 15, 0), (70, 30, 0), (45, 5, 0)])))
# ---- 8. straight 2D chain (first approach in 0.718 stages) and the step caps: five equal bones, single fresh moves; then a tiny user threshold (1e-9),
#      where the 1000-step / depth-20 caps must stop the solve early (the effector then stops short by more than the threshold)
for i, (x, y, z) in enumerate([(9.99, 0, 0), (9.5, 0, 0), (6, 3, 0), (2, 0, 0)]):
    T(f"ik24.straight5.{i}", C3 + f'''
  Set r = Create2DSkeleton(0, 0, 0, 2, 0, 0, 0, 0, 1, 4)
  AppendBone "eff", 4, 0, 0
  AppendBone "eff", 6, 0, 0
  AppendBone "eff", 8, 0, 0
  AppendBone "eff", 10, 0, 0
  Translate "eff", {x}, {y}, {z}, siAbsolute, siGlobal
  T = STEP("move") & TREE(r) & LOCALS(Array("bone", "bone1", "bone2", "bone3", "bone4"))
''')
for i, thr in enumerate([1e-9, 1e-6, 0.001, 0.05]):
    T(f"ik24.thr{i}", C3 + f'''
  Set r = Create2DSkeleton(0, 0, 0, 3, 2, 0, 0, 0, 1, 4)
  AppendBone "eff", 6, 0, 0
  AppendBone "eff", 9, 1, 0
  Set j = PROP(Dictionary.GetObject("bone"), "Kinematic Chain")
  j.Parameters("defaultthreshold").Value = False : j.Parameters("userthreshold").Value = {thr}
  out = CHAINP("bone")
''' + LOOP.format(arr=moves([(9.1, 1, 0), (7, 3, 0), (4.5, 0.5, 0), (0.5, 0, 0)])))
# ---- 9. stiffness and joint limits (switch the solver's other branches: tolerance x 2n, depth 80, column weights 1 - stiffness, angle clamping)
for i, (bone, par) in enumerate([("bone1", 'j.Parameters("stiffness_active").Value = True : j.Parameters("stiffness").Value = 0.5'),
                                 ("bone1", 'j.Parameters("stiffness_active").Value = True : j.Parameters("stiffness").Value = 0.9'),
                                 ("bone1", 'j.Parameters("rotlim_active").Value = True : j.Parameters("rotminz").Value = -90 : j.Parameters("rotmaxz").Value = 0'),
                                 ("bone", 'j.Parameters("rotlim_active").Value = True : j.Parameters("rotminz").Value = 0 : j.Parameters("rotmaxz").Value = 50')]):
    T(f"ik24.joint{i}", C3 + f'''
  Set r = Create2DSkeleton(0, 0, 0, 3, 2, 0, 0, 0, 1, 4)
  AppendBone "eff", 6, 0, 0
  AppendBone "eff", 9, 1, 0
  Set j = PROP(Dictionary.GetObject("{bone}"), "Kinematic Joint")
  {par}
  out = JOINT("{bone}")
''' + LOOP.format(arr=moves([(9.1, 1, 0), (7, 3, 0), (4.5, 0.5, 0)])))
