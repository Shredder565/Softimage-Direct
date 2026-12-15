# Next Softimage tests for the constraint group (round 25): constraints on parented objects, Pose stretch order, Surface tangent.
# Style of /home/claude/probe/gen3.py and next_batch_cns_ik.py. Use it like next_batch_cns_ik.py: exec it from a generator that has T(), HELP and the
# helpers R, POS, LPOS, PARAMS (gen3.py's HELP has them all), e.g.  exec(open('/home/claude/work/a25/next_tests.py').read(), ns)  with ns={'T':T,'HELP':HELP}.
# Run on its own (python3 next_tests.py) it writes tests25.txt / helpers25.txt / run25.vbs next to itself, with the HELP of gen.py + gen3.py.
# Every test name starts with cns3. Output format is the usual one: stage:sphere@<global 9 values>, local@<local 9 values>, {constraint settings}.
#
# The parent nulls use the same transforms as AfterImage's consistency check (/home/claude/work/a25/consistency.py), so a measured line can be
# compared with that check directly:  null  = Translate 1,-2,0.5  Rotate 25,-40,60  Scale 1.5,0.7,2
#                                      null1 = Translate -2,1,3    Rotate -70,15,110  Scale 0.6,1.8,1.2
if __name__ == "__main__":
    import re as _re
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    _g3 = open('/home/claude/probe/gen3.py').read()
    _src = open('/home/claude/preview-src/golden/gen.py').read()
    HELP = _re.search(r"HELP = r'''(.*?)'''", _src, _re.S).group(1).lstrip("\n") + _re.search(r"HELP\+=r'''(.*?)'''", _g3, _re.S).group(1)
HELP += r'''
Function ERRS(label)
  ERRS = ""
  If Err.Number <> 0 Then ERRS = " [" & label & " failed: " & Err.Description & "]"
  Err.Clear
End Function
Function BOTHPOS(o)
  BOTHPOS = POS(o) & LPOS(o)
End Function
'''
SCENE25 = '''
  NewScene , False
  Dim s, k, out, c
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
  GetPrim "Null"
  GetPrim "Null"
  Translate "null", 1, -2, 0.5 : Rotate "null", 25, -40, 60 : Scale "null", 1.5, 0.7, 2
  Translate "null1", -2, 1, 3 : Rotate "null1", -70, 15, 110 : Scale "null1", 0.6, 1.8, 1.2
'''
DRV25 = {"Position":"cube","Orientation":"cube","Direction":"cube","Pose":"cube","Scaling":"cube","Distance":"cube","Symmetry":"cube",
         "TwoPoints":"cube,cube1","ThreePoints":"cube,cube1,cube2","Path":"arc","Surface":"grid"}
# 1. constraints on parented objects: constrained object parented (obj), drivers parented (drv), both (under different nulls); compensation off / on.
#    Stages: applied; driver moved, turned, scaled (global absolute, as in cns2.*.drivermoved); the constrained object's parent turned and moved
#    (does the constraint keep the GLOBAL result, and what local values does the object get); the drivers' parent turned (are parented drivers read
#    at their global transform).
for c, drv in DRV25.items():
    first = drv.split(",")[0]
    for par in ["obj", "drv", "both"]:
        lines = []
        if par in ("obj", "both"): lines.append('ParentObj "null", "sphere"')
        dpar = "null" if par == "drv" else "null1"
        if par in ("drv", "both"): lines.append(f'ParentObj "{dpar}", "{drv}"')
        setup = "\n  ".join(lines)
        for comp in ["False", "True"]:
            T(f"cns3.{c}.{par}.comp{comp}", SCENE25 + f'''
  {setup}
  out = "before:" & BOTHPOS(s)
  On Error Resume Next
  ApplyCns "{c}", "sphere", "{drv}", {comp}
  out = out & ERRS("ApplyCns") & " applied:" & BOTHPOS(s)
  Translate "{first}", 2, 3, 1, siAbsolute, siGlobal
  out = out & " moved:" & BOTHPOS(s)
  Rotate "{first}", 20, -30, 70, siAbsolute, siGlobal
  out = out & " turned:" & BOTHPOS(s)
  Scale "{first}", 2, 1, 3, siAbsolute, siGlobal
  out = out & " scaled:" & BOTHPOS(s)
  Rotate "null", 0, 30, 0, siRelative, siGlobal : Translate "null", 1, 1, 1, siRelative, siGlobal
  out = out & ERRS("null moved") & " nullmoved:" & BOTHPOS(s)
  Rotate "null1", 15, 0, 0, siRelative, siGlobal
  out = out & ERRS("null1 moved") & " null1moved:" & BOTHPOS(s) & " driver:" & POS(Dictionary.GetObject("{first}"))
  T = out & PARAMS(s.Kinematics.Constraints(0))
''')
# 1b. constrained object parented to its own driver (a common rig): Position / Orientation / Pose with and without compensation
for c in ["Position", "Orientation", "Pose", "Direction"]:
    for comp in ["False", "True"]:
        T(f"cns3.{c}.childofdriver.comp{comp}", SCENE25 + f'''
  ParentObj "cube", "sphere"
  out = "before:" & BOTHPOS(s)
  On Error Resume Next
  ApplyCns "{c}", "sphere", "cube1", {comp}
  out = out & ERRS("ApplyCns") & " applied:" & BOTHPOS(s)
  Rotate "cube", 0, 90, 0, siAbsolute, siGlobal
  out = out & " parentturned:" & BOTHPOS(s)
  Translate "cube1", 0, 0, 0, siAbsolute, siGlobal
  T = out & " drivermoved:" & BOTHPOS(s) & PARAMS(s.Kinematics.Constraints(0))
''')

# 2. Pose compensation: which stretch factor goes on which axis (settles cns2.Pose.scl4). Object rotation / scaling, driver rotation / scaling.
#    The first group has a uniformly scaled object (AfterImage: factors on the driver's axes), the rest non-uniform objects (AfterImage: the order
#    an unsorted Golub-Kahan SVD of the offset gives). Each line also reads back the stored sclx/y/z and sclori, which is where the order shows.
POSE25 = [("10, 20, 30", "2, 2, 2", "40, 50, 60", "3, 2, 0.5"), ("0, 0, 0", "1, 1, 1", "30, 0, 0", "1, 3, 2"), ("-20, 70, 10", "0.5, 0.5, 0.5", "10, 20, 30", "4, 1, 2"),
          ("10, 20, 30", "1, 2, 3", "0, 0, 0", "1, 1, 1"), ("10, 20, 30", "3, 2, 1", "0, 0, 0", "1, 1, 1"), ("0, 0, 0", "1, 2, 3", "0, 0, 30", "1, 1, 1"),
          ("0, 0, 0", "1, 2, 3", "40, 50, 60", "3, 2, 0.5"), ("10, 20, 30", "3, 2, 1", "40, 50, 60", "3, 2, 0.5"), ("10, 20, 30", "1, 2, 3", "40, 50, 60", "0.5, 2, 3"),
          ("40, 50, 60", "1, 2, 3", "10, 20, 30", "3, 2, 0.5"), ("10, 20, 30", "1, 2, 3", "-40, 50, -60", "3, 2, 0.5"), ("80, -30, 15", "2, 0.5, 1.5", "5, 75, -20", "1, 3, 0.7"),
          ("10, 20, 30", "1, 2, 3", "40, 50, 60", "3, 2, 2"), ("10, 20, 30", "1, 1, 3", "40, 50, 60", "3, 2, 0.5")]
for i, (srot, sscl, crot, cscl) in enumerate(POSE25):
    T(f"cns3.Pose.scl{i}", SCENE25 + f'''
  Rotate "sphere", {srot}, siAbsolute, siGlobal : Scale "sphere", {sscl}, siAbsolute, siGlobal
  Rotate "cube", {crot}, siAbsolute, siGlobal : Scale "cube", {cscl}, siAbsolute, siGlobal
  out = "before:" & POS(s)
  ApplyCns "Pose", "sphere", "cube", True
  out = out & " applied:" & POS(s)
  Rotate "cube", 0, 0, 0, siAbsolute, siGlobal : Scale "cube", 1, 1, 1, siAbsolute, siGlobal
  T = out & " cubereset:" & POS(s) & PARAMS(s.Kinematics.Constraints(0))
''')
# 2b. (rerun: the first run failed with 'Name redefined' because a variable t clashed with the function T) the decomposition itself, without constraints: a sheared matrix through SITransformation (scaling, scaling orientation, rotation read back).
#     The matrices are the offsets N of cns2.Pose.scl0 and scl4 (rows, row-vector convention = transpose of the column form) and two more.
MATS25 = {"scl0": "0.2724,0.2349,0.6672,-0.1424,0.4413,-0.3929,-0.1289,0.009,1.844",
          "scl4": "0.2617,-0.0503,1.2223,0.1497,0.9658,-0.5186,-0.5772,0.3585,4.6849",
          "shearA": "1,0,0,0.5,1,0,0,0,2", "shearB": "2,0.3,0.1,0,1,0.4,0.2,0,0.5"}
for nm, m in MATS25.items():
    a = m.split(",")
    T(f"cns3.decomp.{nm}", f'''
  NewScene , False
  Dim mx, tf, vv, out
  On Error Resume Next
  Set mx = XSIMath.CreateMatrix4({a[0]}, {a[1]}, {a[2]}, 0, {a[3]}, {a[4]}, {a[5]}, 0, {a[6]}, {a[7]}, {a[8]}, 0, 0, 0, 0, 1)
  out = ERRS("matrix")
  Set tf = XSIMath.CreateTransform
  tf.SetMatrix4 mx
  out = out & ERRS("SetMatrix4")
  Set vv = XSIMath.CreateVector3
  tf.GetScaling vv
  out = out & " scl=" & R(vv.X) & "," & R(vv.Y) & "," & R(vv.Z) & ERRS("GetScaling")
  tf.GetScalingOrientationXYZAngles vv
  out = out & " sclori=" & R(vv.X * 57.29577951) & "," & R(vv.Y * 57.29577951) & "," & R(vv.Z * 57.29577951) & ERRS("GetScalingOrientationXYZAngles")
  tf.GetRotationXYZAngles vv
  T = out & " rot=" & R(vv.X * 57.29577951) & "," & R(vv.Y * 57.29577951) & "," & R(vv.Z * 57.29577951) & ERRS("GetRotationXYZAngles")
''')

# 3. Surface constraint with Tangent on (settles cns2.Surface.tangent: AfterImage = shortest turn of the object's own axis onto the U direction).
#    Different start rotations of the sphere, other U/V, a turned grid, a bent grid (one row of control points lifted), another axis (dir),
#    Point Along Path Normal, the up vector, and the sphere turned AFTER the constraint is on (is the start rotation read live or kept).
SURF25 = [("0, 0, 0", "0", "0", "", "a"), ("10, 20, 30", "0.5", "0.5", "", "b"), ("170, 10, 170", "0", "0", "", "c"), ("0, 90, 0", "0.3", "0.8", "", "d"),
          ("10, 20, 30", "0.3", "0.8", 'Rotate "grid", 30, 0, 45, siAbsolute, siGlobal', "e"),
          ("10, 20, 30", "0.5", "0.5", 'Translate "grid.pnt[(4,0),(4,1),(4,2),(4,3),(4,4),(4,5),(4,6),(4,7),(4,8)]", 0, 2, 0, siRelative, siGlobal', "f"),
          ("10, 20, 30", "0.25", "0.5", 'Translate "grid.pnt[(4,0),(4,1),(4,2),(4,3),(4,4),(4,5),(4,6),(4,7),(4,8)]", 0, 2, 0, siRelative, siGlobal', "g")]
for srot, u, v, extra, tag in SURF25:
    T(f"cns3.Surface.tangent.{tag}", SCENE25 + f'''
  Rotate "sphere", {srot}, siAbsolute, siGlobal
  On Error Resume Next
  {extra}
  out = ERRS("grid change") & "before:" & POS(s)
  ApplyCns "Surface", "sphere", "grid", False
  Set c = s.Kinematics.Constraints(0)
  c.Parameters("posu").Value = {u}
  c.Parameters("posv").Value = {v}
  out = out & " placed:" & POS(s)
  c.Parameters("tangent").Value = True
  out = out & " tangent:" & POS(s)
  c.Parameters("dirx").Value = 0 : c.Parameters("diry").Value = 0 : c.Parameters("dirz").Value = 1
  out = out & ERRS("dir") & " dirZ:" & POS(s)
  c.Parameters("dirx").Value = 1 : c.Parameters("dirz").Value = 0
  c.Parameters("pointalongpathnrm").Value = True
  out = out & " nrm:" & POS(s)
  c.Parameters("upvct_active").Value = True
  out = out & ERRS("upvct") & " upvct:" & POS(s)
  c.Parameters("upvct_active").Value = False : c.Parameters("pointalongpathnrm").Value = False
  Rotate "sphere", 0, 0, 40, siAbsolute, siLocal
  out = out & ERRS("rotate") & " sphereturned:" & BOTHPOS(s)
  c.Parameters("posu").Value = 0.75
  T = out & " moved:" & POS(s) & ERRS("end") & PARAMS(c) & " grid:" & GEO(Dictionary.GetObject("grid"))
''')
# 3b. the same question on a curve: Path with Tangent on, from different start rotations (does Path also turn the object's own axis, or set it outright)
for srot in ["0, 0, 0", "10, 20, 30", "170, 10, 170"]:
    T(f"cns3.Path.tangent.{srot.replace(', ', '_')}", SCENE25 + f'''
  Rotate "sphere", {srot}, siAbsolute, siGlobal
  ApplyCns "Path", "sphere", "arc", False
  Set c = s.Kinematics.Constraints(0)
  c.Parameters("perc").Value = 30
  out = "placed:" & POS(s)
  c.Parameters("tangent").Value = True
  T = out & " tangent:" & POS(s)
''')


# ---------------------------------------------------------------- round 25b follow-ups (after softimage-results4)
# 4. Direction without up vector: does READING local values reset the turn's reference? Same driver moves, read with POS only / with LPOS / with
#    a plain parameter read of rotx only.
for mode, rd in [("pos", "POS(s)"), ("lpos", "BOTHPOS(s)"), ("rotx", 'POS(s) & " rx=" & R(s.Kinematics.Local.Parameters("rotx").Value)')]:
    T(f"cns4.Direction.read.{mode}", SCENE25 + f'''
  ApplyCns "Direction", "sphere", "cube", False
  out = "applied:" & {rd}
  Translate "cube", -4, 6, 1, siAbsolute, siGlobal
  out = out & " moved1:" & {rd}
  Translate "cube", 1, 2, 9, siAbsolute, siGlobal
  out = out & " moved2:" & {rd}
  Translate "cube", 5, 1, -2, siAbsolute, siGlobal
  T = out & " back:" & {rd}
''')
# 5. Symmetry acts both ways? Move / turn the CONSTRAINED object and read the driver; with and without compensation.
for comp in ["False", "True"]:
    T(f"cns4.Symmetry.twoway.comp{comp}", SCENE25 + f'''
  ApplyCns "Symmetry", "sphere", "cube", {comp}
  out = "applied:" & POS(s) & " cube:" & POS(Dictionary.GetObject("cube"))
  Translate "sphere", 3, 1, 2, siAbsolute, siGlobal
  out = out & " spheremoved:" & POS(s) & " cube:" & POS(Dictionary.GetObject("cube"))
  Rotate "sphere", 0, 30, 0, siAbsolute, siGlobal
  out = out & " sphereturned:" & POS(s) & " cube:" & POS(Dictionary.GetObject("cube"))
  Rotate "cube", 20, -30, 70, siAbsolute, siGlobal
  out = out & " cubeturned:" & POS(s) & LPOS(s)
  Scale "cube", 2, 1, 3, siAbsolute, siGlobal
  T = out & " cubescaled:" & POS(s) & LPOS(s) & " again:" & POS(s)
''')
# 6. Pose with a uniformly scaled object (offset N N' diagonal): which order then (cns3.Pose.scl2 gave 0.125,0.25,0.5, not the driver's 0.125,0.5,0.25)
for i, (srot, sscl, crot, cscl) in enumerate([("-20, 70, 10", "0.5, 0.5, 0.5", "10, 20, 30", "4, 1, 2"), ("-20, 70, 10", "1, 1, 1", "10, 20, 30", "4, 1, 2"),
                                               ("0, 0, 0", "1, 1, 1", "10, 20, 30", "4, 1, 2"), ("10, 20, 30", "1, 1, 1", "0, 45, 0", "1, 4, 2"), ("10, 20, 30", "1, 1, 1", "0, 45, 0", "2, 4, 1")]):
    T(f"cns4.Pose.uniform{i}", SCENE25 + f'''
  Rotate "sphere", {srot}, siAbsolute, siGlobal : Scale "sphere", {sscl}, siAbsolute, siGlobal
  Rotate "cube", {crot}, siAbsolute, siGlobal : Scale "cube", {cscl}, siAbsolute, siGlobal
  ApplyCns "Pose", "sphere", "cube", True
  T = POS(s) & PARAMS(s.Kinematics.Constraints(0))
''')

if __name__ == "__main__":
    import os, collections
    here = os.path.dirname(os.path.abspath(__file__))
    open(os.path.join(here, "tests25.txt"), "w", newline="\r\n").write("".join(f"'=== {n}\n{b}" for n, b in tests))
    open(os.path.join(here, "helpers25.txt"), "w", newline="\r\n").write(HELP)
    run = open('/home/claude/probe/run.vbs').read().replace("tests.txt", "tests25.txt").replace("results.txt", "results25.txt").replace("helpers.txt", "helpers25.txt")
    open(os.path.join(here, "run25.vbs"), "w", newline="").write(run)
    print(len(tests), collections.Counter(".".join(n.split('.')[:2]) for n, _ in tests))
