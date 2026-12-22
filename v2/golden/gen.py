# Builds the measurement bundle for Softimage's batch runner: run.bat, run.vbs, tests.txt
DIR = r"C:\Users\Neil\Documents\AfterImageProbe" + "\\"
HELP = r'''
Function R(x)
  R = CStr(Round(x, 4))
End Function
Function GEO(o)
  Dim g, a, n, i, s, lo(2), hi(2), k, vv, pp, cap
  Set g = o.ActivePrimitive.Geometry
  a = g.Points.PositionArray
  n = UBound(a, 2) + 1
  For k = 0 To 2
    lo(k) = 1E+30 : hi(k) = -1E+30
  Next
  For i = 0 To n - 1
    For k = 0 To 2
      If a(k, i) < lo(k) Then lo(k) = a(k, i)
      If a(k, i) > hi(k) Then hi(k) = a(k, i)
    Next
  Next
  s = o.Type & " pts=" & n
  If o.Type = "polymsh" Then s = s & " polys=" & g.Polygons.Count
  s = s & " box=" & R(lo(0)) & "," & R(lo(1)) & "," & R(lo(2)) & ":" & R(hi(0)) & "," & R(hi(1)) & "," & R(hi(2)) & " P="
  cap = n - 1
  If cap > 99 Then cap = 99
  For i = 0 To cap
    s = s & R(a(0, i)) & "," & R(a(1, i)) & "," & R(a(2, i)) & ";"
  Next
  GEO = s
  If o.Type = "polymsh" Then
    If g.Polygons.Count <= 150 Then
      On Error Resume Next
      g.Get vv, pp
      If Err.Number = 0 Then
        s = s & " F="
        For i = 0 To UBound(pp)
          s = s & pp(i) & ","
        Next
        GEO = s
      End If
    End If
  End If
End Function
Function PARAMS(x)
  Dim p, s, v
  s = " {" & x.Name & ": "
  On Error Resume Next
  For Each p In x.Parameters
    v = "?"
    v = p.Value
    If IsNumeric(v) And Not IsEmpty(v) Then
      If VarType(v) = 5 Or VarType(v) = 4 Then v = Round(v, 4)
    End If
    s = s & p.ScriptName & "=" & CStr(v) & " "
    Err.Clear
  Next
  PARAMS = s & "}"
End Function
Function POS(o)
  Dim k, s, n
  Set k = o.Kinematics.Global
  s = o.Name & "@"
  For Each n In Array("posx", "posy", "posz", "rotx", "roty", "rotz", "sclx", "scly", "sclz")
    s = s & R(k.Parameters(n).Value) & ","
  Next
  POS = s
End Function
Function LASTOBJ()
  Dim c, o
  For Each c In ActiveSceneRoot.Children
    Set o = c
  Next
  Set LASTOBJ = o
End Function
Function TREE(o)
  Dim c, s
  s = POS(o) & " "
  For Each c In o.Children
    s = s & TREE(c)
  Next
  TREE = s
End Function
'''
tests = []
def T(name, body):
    tests.append((name, "Function T()\n" + body.strip("\n") + "\nEnd Function\n"))

prims = "Arc Circle Cone Cube Cylinder Disc Grid Icosahedron Octahedron Sphere Spiral Square Tetrahedron Torus Dodecahedron".split()
for fam in ["MeshSurface", "NurbsCurve", "NurbsSurface", "Implicit"]:
    for p in prims:
        T(f"prim.{fam}.{p}", f'''
  NewScene , False
  Dim o
  Set o = CreatePrim("{p}", "{fam}")
  T = PARAMS(o.ActivePrimitive)
  On Error Resume Next
  T = GEO(o) & T
''')
T("prim.Null", 'NewScene , False\n  Dim o\n  Set o = GetPrim("Null")\n  T = POS(o) & PARAMS(o.ActivePrimitive)')
T("prim.Lattice", 'NewScene , False\n  Dim o\n  Set o = GetPrim("Lattice")\n  T = POS(o) & PARAMS(o.ActivePrimitive)')

deform = "Bend Bulge Fold Noise Push QStretch Randomize Relax Shear Smooth Taper Twist Wave ShapeJitter Vortex Spherify Inflate".split()
for base in ["Sphere", "Cube", "Grid"]:
    for d in deform:
        T(f"deform.{d}.{base}", f'''
  NewScene , False
  Dim o, ops
  Set o = CreatePrim("{base}", "MeshSurface")
  Set ops = ApplyOp("{d}", o)
  T = GEO(o)
  On Error Resume Next
  T = T & PARAMS(ops(0))
''')
for d in ["Randomize", "ShapeJitter", "Noise"]:
    for fr in [1, 2, 10]:
        T(f"deform.{d}.Cube.frame{fr}", f'''
  NewScene , False
  Dim o, ops
  Set o = CreatePrim("Cube", "MeshSurface")
  Set ops = ApplyOp("{d}", o)
  SetValue "PlayControl.Current", {fr}
  T = GEO(o)
''')
# Randomize with other settings, to work out its number sequence
for i, sets in enumerate(["seed=1", "seed=2", "seed=100", "ampl=2", "amplx=2", "disx=0.5"]):
    n, v = sets.split("=")
    T(f"deform.Randomize.Cube.{n}{v}", f'''
  NewScene , False
  Dim o, ops
  Set o = CreatePrim("Cube", "MeshSurface")
  Set ops = ApplyOp("Randomize", o)
  ops(0).Parameters("{n}").Value = {v}
  T = GEO(o)
''')

topo = "BevelComponent BridgePolygon Cap Collapse DicePolygons DissolveComponent ExtrudeComponent ExtrudeComponentAxis ExtrudeComponentNormal FilterEdge FilterPoints FilterPolygon InsetPolygons MeshLocalSubdivision MeshSubdivide MeshSubdivideWithCenter OffsetPolygons PolygonReduction Quadrangulate SlicePolygons SpinEdge SplitEdge SplitPolygon SubdivideEdge SubdividePolygon SymmetrizePolygon WeldEdges WeldPoints DeleteComponent InvertPolygon Triangulate DuplicateMeshComponent AddEdge DissolveAndCleanAdjacentVertices".split()
targets = {"obj": "", "poly0": ".poly[0]", "poly01": ".poly[0,1]", "edge0": ".edge[0]", "edge01": ".edge[0,1]", "pnt0": ".pnt[0]", "pnt01": ".pnt[0,1]"}
for base, nm in [("Cube", "cube"), ("Grid", "grid"), ("Sphere", "sphere")]:
    for t in topo:
        for tn, suf in targets.items():
            if base != "Cube" and tn not in ("obj", "poly0", "edge0", "pnt0"): continue
            T(f"topo.{t}.{base}.{tn}", f'''
  NewScene , False
  Dim o, ops
  Set o = CreatePrim("{base}", "MeshSurface")
  Set ops = ApplyTopoOp("{t}", "{nm}{suf}")
  T = GEO(o)
  On Error Resume Next
  T = T & PARAMS(ops(0))
''')
# settings that matter for building: extrude length / subdivisions, bevel distance, reduction ratio
for name, t, tgt, sets in [
    ("extrude.len2", "ExtrudeComponentAxis", "cube.poly[0]", [("length", 2)]),
    ("extrude.subdiv3", "ExtrudeComponentAxis", "cube.poly[0]", [("length", 2), ("subdivs", 3)]),
    ("extrude.subdiv3b", "ExtrudeComponentAxis", "cube.poly[0]", [("length", 2), ("numsubdivs", 3)]),
    ("extrude.inset", "ExtrudeComponentAxis", "cube.poly[0]", [("inset", 0.5)]),
    ("bevel.edge.d1", "BevelComponent", "cube.edge[0]", [("distance", 1)]),
    ("bevel.pnt.d1", "BevelComponent", "cube.pnt[0]", [("distance", 1)]),
    ("reduce.ratio25", "PolygonReduction", "sphere", [("ratio", 25)]),
    ("reduce.ratio75", "PolygonReduction", "sphere", [("ratio", 75)]),
    ("reduce.ratio90", "PolygonReduction", "sphere", [("ratio", 90)]),
]:
    base = "Sphere" if tgt.startswith("sphere") else "Cube"
    body = f'  NewScene , False\n  Dim o, ops\n  Set o = CreatePrim("{base}", "MeshSurface")\n  Set ops = ApplyTopoOp("{t}", "{tgt}")\n'
    for k, v in sets: body += f'  ops(0).Parameters("{k}").Value = {v}\n'
    body += "  T = GEO(o)\n  On Error Resume Next\n  T = T & PARAMS(ops(0))"
    T("topo." + name, body)

gens = [("Extrusion", "circle;arc"), ("ExtrusionAlongAxis", "circle"), ("Loft", "circle;circle1"), ("Revolution", "arc;circle"), ("RevolutionAroundAxis", "arc"), ("CrvFillet", "arc;circle"), ("CurveToMesh", "circle"), ("Birail", "circle;arc;square")]
for g, cs in gens:
    for fam in ["MeshSurface", "NurbsSurface"]:
        T(f"gen.{g}.{fam}", f'''
  NewScene , False
  Dim ops, o
  CreatePrim "Circle", "NurbsCurve"
  CreatePrim "Arc", "NurbsCurve"
  CreatePrim "Circle", "NurbsCurve"
  Translate "circle1", 0, 0, 5
  CreatePrim "Square", "NurbsCurve"
  Set ops = ApplyGenOp("{g}", "{fam}", "{cs}")
  Set o = LASTOBJ()
  T = GEO(o)
  On Error Resume Next
  T = T & PARAMS(ops(0))
''')

cns = [("Position", "cube"), ("Orientation", "cube"), ("Direction", "cube"), ("Pose", "cube"), ("Distance", "cube"), ("Scaling", "cube"), ("Symmetry", "cube"),
       ("Path", "arc"), ("Curve", "arc"), ("Surface", "grid"), ("TwoPoints", "cube,cube1"), ("ThreePoints", "cube,cube1,cube2"), ("NPoints", "cube,cube1,cube2"),
       ("ObjectToCluster", "cube.pnt[0]"), ("BoundingVolume", "cube"), ("BoundingPlane", "cube"), ("Trajectory", "arc"), ("ParentPose", "cube")]
for c, drv in cns:
    for comp in ["False", "True"]:
        T(f"cns.{c}.comp{comp}", f'''
  NewScene , False
  Dim s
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
  ApplyCns "{c}", "sphere", "{drv}", {comp}
  T = POS(s)
  On Error Resume Next
  T = T & PARAMS(s.Kinematics.Constraints(0))
''')

# skeletons and inverse kinematics
T("ik.chain2", '''
  NewScene , False
  Dim r
  Set r = Create2DSkeleton(0, 0, 0, 4, 0, 0, 0, 0, 1, 4)
  AppendBone "eff", 8, 0, 0
  T = TREE(r)
''')
for i, (x, y, z) in enumerate([(6, 2, 0), (4, 4, 0), (2, 0, 0), (5, 1, 3), (12, 0, 0)]):
    T(f"ik.chain2.move{i}", f'''
  NewScene , False
  Dim r
  Set r = Create2DSkeleton(0, 0, 0, 4, 0, 0, 0, 0, 1, 4)
  AppendBone "eff", 8, 0, 0
  Translate "eff", {x}, {y}, {z}, siAbsolute, siGlobal
  T = TREE(r) & PARAMS(Dictionary.GetObject("bone")) & PARAMS(Dictionary.GetObject("bone").Kinematics.Joint)
''')
T("ik.chain3d", '''
  NewScene , False
  Dim r
  Set r = Create3DSkeleton(0, 0, 0, 4, 0, 0, 0, 0, 1, 4)
  AppendBone "eff", 8, 0, 0
  Translate "eff", 5, 1, 3, siAbsolute, siGlobal
  T = TREE(r)
''')
# function curves: values between keys for each interpolation and extrapolation
for interp in [1, 2, 3]:
    for extrap in [1, 2, 3, 4]:
        T(f"fcurve.interp{interp}.extrap{extrap}", f'''
  NewScene , False
  Dim o, fc, s, f
  Set o = GetPrim("Null")
  SaveKey "null.kine.local.posx", 1, 0
  SaveKey "null.kine.local.posx", 10, 5
  SaveKey "null.kine.local.posx", 20, -2
  SaveKey "null.kine.local.posx", 30, 4
  Set fc = o.Kinematics.Local.Parameters("posx").Source
  fc.Interpolation = {interp}
  fc.Extrapolation = {extrap}
  s = ""
  For Each f In Array(-10, -5, 1, 3, 5.5, 8, 10, 13, 15, 18, 20, 25, 30, 35, 40, 55)
    s = s & f & ":" & R(fc.Eval(f)) & " "
  Next
  T = s
''')

open("tests.txt", "w", newline="\r\n").write("".join(f"'=== {n}\n{b}" for n, b in tests))
RUN = r'''
' AfterImage measurement run. Each test builds a small scene in Softimage, applies one command and writes what came out to results.txt.
' Nothing outside this folder is written.
Dim fso, dir, parts, i, nm, code, r, out, helpers, nl
dir = "''' + DIR + r'''"
Set fso = CreateObject("Scripting.FileSystemObject")
helpers = fso.OpenTextFile(dir & "helpers.txt").ReadAll
parts = Split(fso.OpenTextFile(dir & "tests.txt").ReadAll, "'=== ")
If fso.FileExists(dir & "results.txt") Then fso.DeleteFile dir & "results.txt"
For i = 1 To UBound(parts)
  nl = InStr(parts(i), vbCrLf)
  nm = Left(parts(i), nl - 1)
  code = Mid(parts(i), nl + 2)
  r = ""
  On Error Resume Next
  Err.Clear
  r = Application.ExecuteScriptCode(helpers & vbCrLf & code, "VBScript", "T")
  If Err.Number <> 0 Then r = "ERROR " & Err.Description
  On Error GoTo 0
  Set out = fso.OpenTextFile(dir & "results.txt", 8, True)
  out.WriteLine nm & vbTab & Replace(Replace(CStr(r), vbCr, " "), vbLf, " ")
  out.Close
Next
Set out = fso.OpenTextFile(dir & "results.txt", 8, True)
out.WriteLine "DONE" & vbTab & UBound(parts)
out.Close
'''
open("run.vbs", "w", newline="\r\n").write(RUN.lstrip("\n"))
open("helpers.txt", "w", newline="\r\n").write(HELP.lstrip("\n"))
BAT = '@echo off\r\nrem AfterImage measurement run: starts Softimage without a window, runs the tests, writes results.txt next to this file.\r\necho Running the AfterImage measurements in Softimage. This can take several minutes...\r\ncall "C:\\Program Files\\Autodesk\\Softimage 2015 SP2\\Application\\bin\\xsibatch.bat" -script "%~dp0run.vbs" > "%~dp0log.txt" 2>&1\r\necho Finished. You can close this window.\r\npause\r\n'
open("run-measurements.bat", "w", newline="").write(BAT)
print(len(tests), "tests")
