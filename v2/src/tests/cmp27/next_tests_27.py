# Next Softimage tests for the Model tab (workspace a27).
# Covers every Model-tab entry (left command panel Get / Create / Modify, main Edit menu) that the ledger
# (/home/claude/work/a27/model_ledger.md) lists as UNMEASURED-BUILT or RECORDED-ONLY and that changes geometry, selection or transforms.
# Style of /home/claude/probe/gen3.py: exec this file with T(name, body) and HELP in the namespace; it appends its own helpers
# (all named ...27, none of the existing helper names is redefined) to HELP.  Helpers used from helpers5.txt: R, GEO, PARAMS, POS, LPOS,
# LASTOBJ, SWEEP, ERRS, LINE3.
# Every test starts with a fresh scene, runs with On Error Resume Next and records each failed step as " [step failed: ...]",
# so one refused command does not lose the rest of the line.  Names start with "m27.".
# Result pieces: GEO(...) as usual; " NEW name: GEO" for objects a command made; " sel[...]" selection; " hist[...]" construction history
# (newest first); PARAMS of the operator; SWEEP of the operator (each setting changed once, as gen3.py).
#
# Run on its own (python3 next_tests_27.py) it writes tests27.txt / helpers27.txt / run27.vbs next to itself, using helpers5.txt.
if __name__ == "__main__":
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    HELP = open('/home/claude/probe/helpers5.txt').read().replace('\r', '')

HELP += r'''
Function NEWGEO27(n0)
  Dim c, i, s
  s = ""
  i = 0
  On Error Resume Next
  For Each c In ActiveSceneRoot.Children
    i = i + 1
    If i > n0 Then
      s = s & " NEW " & c.Name & ":" & c.Type & " "
      s = s & POS(c) & " "
      s = s & GEO(c)
      Err.Clear
    End If
  Next
  NEWGEO27 = s
End Function
Function SCN27()
  Dim c, s, n
  s = " scene["
  On Error Resume Next
  For Each c In ActiveSceneRoot.FindChildren()
    n = -1
    n = c.ActivePrimitive.Geometry.Points.Count
    Err.Clear
    s = s & c.Name & ":" & c.Type & ":" & c.Parent.Name & "#" & n & " " & POS(c) & ";"
    Err.Clear
  Next
  SCN27 = s & "]"
End Function
Function SELN27()
  Dim x, s
  s = " sel["
  On Error Resume Next
  For Each x In Selection
    s = s & x.FullName & ";"
  Next
  SELN27 = s & "]"
End Function
Function TOPOP27(o)
  Dim x
  Set TOPOP27 = Nothing
  On Error Resume Next
  For Each x In o.ActivePrimitive.ConstructionHistory
    Set TOPOP27 = x
    Exit Function
  Next
End Function
Function HIST27(o)
  Dim x, s
  s = " hist["
  On Error Resume Next
  For Each x In o.ActivePrimitive.ConstructionHistory
    s = s & x.Type & ";"
  Next
  HIST27 = s & "]"
End Function
Function OPSW27(o)
  Dim x
  OPSW27 = ""
  On Error Resume Next
  Set x = TOPOP27(o)
  If Not x Is Nothing Then OPSW27 = PARAMS(x) & SWEEP(o, x)
End Function
Function CRV27(o)
  Dim c, s, k, a
  s = ""
  On Error Resume Next
  For Each c In o.ActivePrimitive.Geometry.Curves
    s = s & " crv(deg=" & c.Degree & " closed=" & c.Closed & " ncv=" & c.ControlPoints.Count & " knots="
    a = c.Knots.Array
    For k = 0 To UBound(a)
      s = s & R(a(k)) & ","
    Next
    s = s & ")"
    Err.Clear
  Next
  CRV27 = s
End Function
Function SRF27(o)
  Dim c, s
  s = ""
  On Error Resume Next
  For Each c In o.ActivePrimitive.Geometry.Surfaces
    s = s & " srf(ncv=" & c.ControlPoints.Count & " udeg=" & c.UDegree & " vdeg=" & c.VDegree & " uclosed=" & c.UClosed & " vclosed=" & c.VClosed & ")"
    Err.Clear
  Next
  SRF27 = s
End Function
Function UNRM27(o)
  Dim c, p, s, a, i
  s = " unrm["
  On Error Resume Next
  For Each c In o.ActivePrimitive.Geometry.Clusters
    For Each p In c.Properties
      If InStr(LCase(p.Type & p.Name), "normal") > 0 Then
        a = p.Elements.Array
        s = s & c.Type & "/" & p.Name & "="
        For i = 0 To UBound(a, 2)
          s = s & R(a(0, i)) & "," & R(a(1, i)) & "," & R(a(2, i)) & ";"
          If i > 47 Then Exit For
        Next
        Err.Clear
      End If
    Next
  Next
  UNRM27 = s & "]"
End Function
Function HARD27(o)
  Dim e, s
  s = " hard["
  On Error Resume Next
  For Each e In o.ActivePrimitive.Geometry.Edges
    If e.IsHard Then s = s & e.Index & ","
    Err.Clear
  Next
  s = s & "] crease["
  For Each e In o.ActivePrimitive.Geometry.Edges
    If e.Crease > 0 Then s = s & e.Index & "=" & R(e.Crease) & ","
    Err.Clear
  Next
  HARD27 = s & "]"
End Function
Function KIDS27(o)
  Dim c, s
  s = ""
  On Error Resume Next
  For Each c In o.FindChildren()
    s = s & " " & c.Name & ":" & c.Type & " " & POS(c) & LPOS(c)
    Err.Clear
  Next
  KIDS27 = s
End Function
Function RUN27(nm)
  RUN27 = ""
  On Error Resume Next
  Application.Commands(nm).Execute
  RUN27 = ERRS("command " & nm)
End Function
'''

HEAD = '''
  NewScene , False
  Dim o, o2, o3, ops, op, s, n0, x, r
  On Error Resume Next
  s = ""
'''
def V(name, body):
    T("m27." + name, HEAD + body.strip("\n") + '\n  T = s & ERRS("end")\n')

def topo(name, prim, comps, preset, sweep=True, setup=""):
    V(name, f'''
  Set o = CreatePrim("{prim}", "MeshSurface")
  {setup}
  Set ops = ApplyTopoOp("{preset}", "{comps}")
  s = s & ERRS("apply") & " " & GEO(o) & HIST27(o)
  s = s & PARAMS(ops(0)){' & SWEEP(o, ops(0))' if sweep else ''}
''')

def genop(name, preset, fam, inputs, setup, sweep=True, extra=""):
    V(name, f'''
{setup}
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("{preset}", "{fam}", "{inputs}", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("apply")
  Set o = LASTOBJ()
  s = s & NEWGEO27(n0) {extra}
  s = s & PARAMS(ops(0)){' & SWEEP(o, ops(0))' if sweep else ''}
''')

CIRC_ARC = '''
  CreatePrim "Circle", "NurbsCurve"
  CreatePrim "Arc", "NurbsCurve"
'''
TWO_GRIDS_SIDE = '''
  CreatePrim "Grid", "NurbsSurface"
  CreatePrim "Grid", "NurbsSurface"
  Translate "grid1", 10, 0, 0
'''

# ---------------------------------------------------------------- Get > Primitive (never measured)
for nm, tries in [("Rhombicosidodecahedron", ['CreatePrim "Rhombicosidodecahedron", "MeshSurface"', 'GetPrim "Rhombicosidodecahedron", , , "MeshSurface"', 'RUN27_ "Mesh Rhombicosidodecahedron"']),
                  ("SoccerBall", ['CreatePrim "SoccerBall", "MeshSurface"', 'CreatePrim "Soccer_Ball", "MeshSurface"', 'RUN27_ "Mesh Soccer Ball"']),
                  ("Empty", ['CreatePrim "EmptyPolygonMesh", "MeshSurface"', 'RUN27_ "Mesh Empty"'])]:
    body = "  n0 = ActiveSceneRoot.Children.Count\n"
    for t in tries:
        line = f'  s = s & RUN27({t[7:]})' if t.startswith('RUN27_') else f'  {t}\n  s = s & ERRS("{t.split()[0]}")'
        body += f"  If ActiveSceneRoot.Children.Count = n0 Then\n  {line}\n  End If\n"
    body += "  s = s & NEWGEO27(n0)\n  Set o = LASTOBJ()\n  s = s & PARAMS(o.ActivePrimitive)\n"
    V(f"prim.Mesh.{nm}", body)
for p in "Cone Cube Cylinder Disc Grid Sphere Torus".split():
    V(f"prim.PointCloud.{p}", f'''
  n0 = ActiveSceneRoot.Children.Count
  CreatePrim "{p}", "PointCloud"
  s = s & ERRS("CreatePrim")
  If ActiveSceneRoot.Children.Count = n0 Then s = s & RUN27("Point Cloud {p}")
  s = s & NEWGEO27(n0)
''')
V("prim.PointCloud.Empty", '''
  n0 = ActiveSceneRoot.Children.Count
  s = s & RUN27("Point Cloud Empty")
  If ActiveSceneRoot.Children.Count = n0 Then
    CreatePrim "EmptyPointCloud", "PointCloud"
    s = s & ERRS("CreatePrim")
  End If
  s = s & NEWGEO27(n0)
''')
for p in "Arc Circle Spiral Square Bone Cone Cube Cylinder Disc Grid Sphere Torus".split():
    V(f"prim.Implicit.{p}", f'''
  n0 = ActiveSceneRoot.Children.Count
  Set o = GetPrim("{p}")
  s = s & ERRS("GetPrim")
  If ActiveSceneRoot.Children.Count = n0 Then s = s & RUN27("Implicit {p}")
  Set o = LASTOBJ()
  s = s & " type=" & o.Type & " " & POS(o) & PARAMS(o.ActivePrimitive) & NEWGEO27(n0)
''')
for nm, preset in [("Wave", "Wave"), ("Attractor", "Attractor"), ("Drag", "Drag"), ("Eddy", "Eddy"), ("Fan", "Fan"), ("Gravity", "Gravity"),
                   ("Toric", "ToricForce"), ("Turbulence", "Turbulence"), ("Vortex", "Vortex"), ("Wind", "Wind"), ("VolumeDeform", "SphereVolume"),
                   ("StandIn", "StandIn"), ("Annotation", "AnnotationObject"), ("GeometryShader", "CustomPrimitive")]:
    V(f"prim.Object.{nm}", f'''
  n0 = ActiveSceneRoot.Children.Count
  Set o = GetPrim("{preset}")
  s = s & ERRS("GetPrim")
  Set o = LASTOBJ()
  s = s & " type=" & o.Type & " " & POS(o) & PARAMS(o.ActivePrimitive) & SCN27()
''')
for nm, preset in [("Perspective", "Camera"), ("Telephoto", "Telephoto"), ("WideAngle", "Wide_Angle"), ("Orthographic", "Orthographic")]:
    V(f"prim.Camera.{nm}", f'''
  n0 = ActiveSceneRoot.Children.Count
  GetPrimCamera "{preset}"
  s = s & ERRS("GetPrimCamera")
  Set o = LASTOBJ()
  s = s & SCN27() & PARAMS(o) & KIDS27(o)
''')
for nm, preset in [("Infinite", "Infinite"), ("LightBox", "Light_Box"), ("Neon", "Neon"), ("Point", "Point"), ("Spot", "Spot"), ("Flat", "LightFlat")]:
    V(f"prim.Light.{nm}", f'''
  GetPrimLight "{preset}"
  s = s & ERRS("GetPrimLight")
  If ActiveSceneRoot.Children.Count < 3 Then s = s & RUN27("Light {nm}")
  s = s & SCN27()
''')
for nm in ["Get Skeleton Man Basic", "Get Skeleton Man Complete", "Get Skeleton Woman Basic", "Get Skeleton Woman Complete", "Get Biped Box",
           "Get Biped SI|3D Skeleton", "Get Biped Skeleton", "Get Biped Rig", "Get Quadruped Rig"]:
    V("prim.Model." + nm.replace("Get ", "").replace(" ", "").replace("|", ""), f'''
  s = s & RUN27("{nm}")
  s = s & " count=" & ActiveSceneRoot.FindChildren().Count
  Set o = LASTOBJ()
  s = s & " model=" & o.Name & ":" & o.Type & KIDS27(o)
''')

for nm in ["Face Man", "Face Woman"]:
    V("prim.Model." + nm.replace(" ", ""), f'''
  n0 = ActiveSceneRoot.FindChildren().Count
  s = s & RUN27("Get {nm}")
  If ActiveSceneRoot.FindChildren().Count = n0 Then s = s & RUN27("Get Model {nm}")
  If ActiveSceneRoot.FindChildren().Count = n0 Then s = s & RUN27("Get {nm.split()[1]} {nm.split()[0]}")
  s = s & " count " & n0 & "->" & ActiveSceneRoot.FindChildren().Count
  Set o = LASTOBJ()
  s = s & " model=" & o.Name & ":" & o.Type & NEWGEO27(0)
''')

# ---------------------------------------------------------------- Create > Curve
PTS = "Array(Array(-4, 0, 0), Array(-2, 3, 0), Array(0, 0, 0), Array(2, -3, 0), Array(4, 0, 0))"
for nm, deg, interp in [("DrawCubicByCVs", 3, 0), ("DrawCubicByKnotPoints", 3, 1), ("DrawCubicByBezierKnotPoints", 3, 2), ("DrawLinear", 1, 0)]:
    V(f"crv.{nm}", f'''
  SICreateCurve "crv", {deg}, {interp}
  s = s & ERRS("SICreateCurve")
  For Each x In {PTS}
    SIAddPointOnCurveAtEnd "crv", x(0), x(1), x(2), False
  Next
  s = s & ERRS("SIAddPointOnCurveAtEnd")
  Set o = Dictionary.GetObject("crv")
  s = s & GEO(o) & CRV27(o)
''')
V("crv.ExtractSegment", CIRC_ARC + '''
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("CrvExtractSeg", "NurbsCurve", "arc.isopnt[0.25,0.75]", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("isopnt")
  If ActiveSceneRoot.Children.Count = n0 Then
    Set ops = ApplyGenOp("CrvExtractSeg", "NurbsCurve", "arc.knot[3,8]", 3, siPersistentOperation, siKeepGenOpInputs)
    s = s & ERRS("knot")
  End If
  Set o = LASTOBJ()
  s = s & NEWGEO27(n0) & CRV27(o) & PARAMS(ops(0)) & SWEEP(o, ops(0))
''')
V("crv.ExtractFromEdges", '''
  CreatePrim "Cube", "MeshSurface"
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("CrvExtract", "NurbsCurve", "cube.edge[0,1,2]", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("CrvExtract")
  If ActiveSceneRoot.Children.Count = n0 Then
    Set ops = ApplyGenOp("ExtractEdgeLoopOp", "NurbsCurve", "cube.edge[0,1,2]", 3, siPersistentOperation, siKeepGenOpInputs)
    s = s & ERRS("ExtractEdgeLoopOp")
  End If
  Set o = LASTOBJ()
  s = s & NEWGEO27(n0) & CRV27(o) & PARAMS(ops(0))
''')
V("crv.ExtractFromSurface", '''
  CreatePrim "Grid", "NurbsSurface"
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("CrvExtract", "NurbsCurve", "grid.uisoline[0.5]", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("uisoline")
  If ActiveSceneRoot.Children.Count = n0 Then
    Set ops = ApplyGenOp("CrvExtract", "NurbsCurve", "grid.knotcrv[(0,4)]", 3, siPersistentOperation, siKeepGenOpInputs)
    s = s & ERRS("knotcrv")
  End If
  Set o = LASTOBJ()
  s = s & NEWGEO27(n0) & CRV27(o) & PARAMS(ops(0)) & SWEEP(o, ops(0))
''')
V("crv.ExtractFromSubcurves", CIRC_ARC + '''
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("ExtractSubCrvOp", "NurbsCurve", "circle.subcrv[0]", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("apply")
  Set o = LASTOBJ()
  s = s & NEWGEO27(n0) & CRV27(o) & PARAMS(ops(0))
''')
genop("crv.FitOnCurve.circle", "CrvFit", "NurbsCurve", "circle", CIRC_ARC, extra="& CRV27(o)")
genop("crv.FitOnCurve.arc", "CrvFit", "NurbsCurve", "arc", CIRC_ARC, extra="& CRV27(o)")
for i, (setup, cs) in enumerate([('''
  LINE3 "a", Array(-4, 0, 0), Array(0, 0, 0)
  LINE3 "b", Array(4, 2, 0), Array(8, 2, 0)
''', "a;b"), ('''
  LINE3 "a", Array(0, 0, 0), Array(4, 0, 0)
  LINE3 "b", Array(8, 0, 0), Array(8, 4, 0)
''', "a;b"), (CIRC_ARC, "arc;circle"), ('''
  CreatePrim "Arc", "NurbsCurve"
  CreatePrim "Arc", "NurbsCurve"
  Translate "arc1", 6, 0, 0
''', "arc;arc1")]):
    genop(f"crv.Blend.case{i}", "CrvBlend", "NurbsCurve", cs, setup, extra="& CRV27(o)")
V("crv.IntersectSurfaces", '''
  CreatePrim "Grid", "NurbsSurface"
  CreatePrim "Grid", "NurbsSurface"
  Rotate "grid1", 90, 0, 0
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("SrfIntersect", "NurbsCurve", "grid;grid1", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("apply")
  Set o = LASTOBJ()
  s = s & NEWGEO27(n0) & CRV27(o) & PARAMS(ops(0))
''')
V("crv.IntersectSurfaces.sphere", '''
  CreatePrim "Sphere", "NurbsSurface"
  CreatePrim "Grid", "NurbsSurface"
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("SrfIntersect", "NurbsCurve", "sphere;grid", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("apply")
  Set o = LASTOBJ()
  s = s & NEWGEO27(n0) & CRV27(o)
''')
genop("crv.Merge", "CrvMerge", "NurbsCurve", "arc;arc1", '''
  CreatePrim "Arc", "NurbsCurve"
  CreatePrim "Arc", "NurbsCurve"
  Rotate "arc1", 0, 0, 90
''', extra="& CRV27(o)")

# ---------------------------------------------------------------- Create > Surf. Mesh / Poly. Mesh generators never measured
for fam in ["MeshSurface", "NurbsSurface"]:
    f = "Mesh" if fam == "MeshSurface" else "Nurbs"
    genop(f"gen.Loft.{f}", "Loft", fam, "circle;circle1;circle2", '''
  CreatePrim "Circle", "NurbsCurve"
  CreatePrim "Circle", "NurbsCurve"
  CreatePrim "Circle", "NurbsCurve"
  Translate "circle1", 0, 3, 0
  Translate "circle2", 0, 6, 0
  Scale "circle1", 0.5, 0.5, 0.5
''', extra="& SRF27(o)")
    genop(f"gen.CurveNet.{f}", "CrvNet", fam, "u0;u1;v0;v1", '''
  LINE3 "u0", Array(0, 0, 0), Array(4, 0, 0)
  LINE3 "u1", Array(0, 0, 4), Array(4, 0, 4)
  LINE3 "v0", Array(0, 0, 0), Array(0, 0, 4)
  LINE3 "v1", Array(4, 0, 0), Array(4, 0, 4)
''', extra="& SRF27(o)")
    genop(f"gen.Extrusion2Profiles.{f}", "ExtrusionTwoProfiles", fam, "circle;arc;arc1", CIRC_ARC + '''
  CreatePrim "Arc", "NurbsCurve"
  Translate "arc1", 0, 0, 3
''', extra="& SRF27(o)")
    genop(f"gen.FourSided.{f}", "FourSided", fam, "a;b;c;d", '''
  LINE3 "a", Array(0, 0, 0), Array(4, 0, 0)
  LINE3 "b", Array(4, 0, 0), Array(4, 0, 4)
  LINE3 "c", Array(4, 0, 4), Array(0, 0, 4)
  LINE3 "d", Array(0, 0, 4), Array(0, 0, 0)
''', extra="& SRF27(o)")
    genop(f"gen.Blend.{f}", "BlendSrf" if f == "Nurbs" else "MeshBlend", fam, "grid;grid1", TWO_GRIDS_SIDE, extra="& SRF27(o)")
genop("gen.SurfaceFit", "SrfFit", "NurbsSurface", "grid", '  CreatePrim "Grid", "NurbsSurface"\n', extra="& SRF27(o)")
genop("gen.SurfaceFillet", "SrfFillet", "NurbsSurface", "grid;grid1", '''
  CreatePrim "Grid", "NurbsSurface"
  CreatePrim "Grid", "NurbsSurface"
  Rotate "grid1", 90, 0, 0
''', extra="& SRF27(o)")
genop("gen.SurfaceMerge", "SrfMerge", "NurbsSurface", "grid;grid1", TWO_GRIDS_SIDE, extra="& SRF27(o)")
V("gen.Assemble", TWO_GRIDS_SIDE + '''
  n0 = ActiveSceneRoot.Children.Count
  SelectObj "grid,grid1"
  s = s & RUN27("Assemble Surface Mesh")
  Set o = LASTOBJ()
  s = s & NEWGEO27(n0) & SRF27(o)
''')
V("gen.SnapBoundary", TWO_GRIDS_SIDE + '''
  Translate "grid1", -1, 0.5, 0
  ApplySnapFaceOp "grid,grid1"
  s = s & ERRS("ApplySnapFaceOp")
  s = s & " grid1: " & GEO(Dictionary.GetObject("grid1")) & " grid: " & GEO(Dictionary.GetObject("grid"))
''')
V("gen.ContinuityManager", TWO_GRIDS_SIDE + '''
  Translate "grid1", -2, 0.5, 0
  SelectObj "grid,grid1"
  s = s & RUN27("Continuity Manager")
  s = s & " grid1: " & GEO(Dictionary.GetObject("grid1")) & HIST27(Dictionary.GetObject("grid1")) & OPSW27(Dictionary.GetObject("grid1"))
''')
BOOLSET = '''
  CreatePrim "Cube", "MeshSurface"
  CreatePrim "Sphere", "MeshSurface"
  Translate "sphere", 2, 2, 2
'''
for nm, op in [("Difference", "BooleanGenDifference"), ("Intersect", "BooleanGenIntersection"), ("Union", "BooleanGenUnion")]:
    genop(f"gen.Boolean.{nm}", op, "MeshSurface", "cube;sphere", BOOLSET, sweep=False)
for nm, keep in [("delete", "False"), ("keep", "True")]:
    V(f"gen.ExtractPolygons.{nm}", f'''
  Set o2 = CreatePrim("Cube", "MeshSurface")
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("ExtractPolygonsOp", "MeshSurface", "cube.poly[0,1]", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("apply")
  Set o = LASTOBJ()
  s = s & PARAMS(ops(0))
  For Each x In ops(0).Parameters
    If InStr(LCase(x.ScriptName), "delete") > 0 Or InStr(LCase(x.ScriptName), "keep") > 0 Then s = s & " <<" & x.ScriptName & ">>"
  Next
  s = s & NEWGEO27(n0) & " source: " & GEO(o2) & HIST27(o2)
''')
genop("gen.MeshMerge", "MeshMerge", "MeshSurface", "grid;grid1", '''
  CreatePrim "Grid", "MeshSurface"
  CreatePrim "Grid", "MeshSurface"
  Translate "grid1", 8.2, 0, 0
''')
genop("gen.MeshSubdivide.cube", "MeshSubdivide", "MeshSurface", "cube", '  CreatePrim "Cube", "MeshSurface"\n')
genop("gen.MeshSubdivide.grid", "MeshSubdivide", "MeshSurface", "grid", '  CreatePrim "Grid", "MeshSurface"\n', sweep=False)
genop("gen.CurvesToMesh.circle", "CurveListToMesh", "MeshSurface", "circle", '  CreatePrim "Circle", "NurbsCurve"\n')
genop("gen.CurvesToMesh.square", "CurveListToMesh", "MeshSurface", "square", '  CreatePrim "Square", "NurbsCurve"\n', sweep=False)
genop("gen.CurvesToMesh.hole", "CurveListToMesh", "MeshSurface", "circle;circle1", '''
  CreatePrim "Circle", "NurbsCurve"
  CreatePrim "Circle", "NurbsCurve"
  Scale "circle1", 0.5, 0.5, 0.5
''', sweep=False)
genop("gen.CurvesToMesh.arc", "CurveListToMesh", "MeshSurface", "arc", '  CreatePrim "Arc", "NurbsCurve"\n', sweep=False)
genop("gen.NurbsToMesh.grid", "NurbsToMesh", "MeshSurface", "grid", '  CreatePrim "Grid", "NurbsSurface"\n')
genop("gen.NurbsToMesh.sphere", "NurbsToMesh", "MeshSurface", "sphere", '  CreatePrim "Sphere", "NurbsSurface"\n', sweep=False)

# ---------------------------------------------------------------- Create > Skeleton
CHAIN = '''
  Set r = Create2DSkeleton(0, 0, 0, 4, 0, 0, 0, 0, 1, 0)
  AppendBone r.Effector, 6, 3, 0
  s = s & ERRS("chain")
'''
V("skel.BreakChainAtBone", CHAIN + '''
  BreakChainAtBone "bone1"
  s = s & ERRS("BreakChainAtBone") & SCN27()
''')
for nm, cmd in [("SetMinRotLimit", "SetBoneMinRotLimit"), ("SetMaxRotLimit", "SetBoneMaxRotLimit")]:
    V(f"skel.{nm}", CHAIN + f'''
  Rotate "bone", 0, 0, 20, siRelative, siLocal
  {cmd} "bone"
  s = s & ERRS("{cmd}") & JOINT("bone")
  For Each x In Dictionary.GetObject("bone").Properties
    If x.Name = "Kinematic Joint" Then s = s & PARAMS(x)
  Next
''')
V("skel.ResetBoneToPreferredRotation", CHAIN + '''
  Rotate "bone", 0, 0, 30, siRelative, siLocal
  s = s & " before:" & LPOS(Dictionary.GetObject("bone"))
  ResetBoneToPreferredRotation "bone"
  s = s & ERRS("ResetBoneToPreferredRotation") & " after:" & LPOS(Dictionary.GetObject("bone")) & KIDS27(r)
''')
V("skel.AlignRootToFirstBone", CHAIN + '''
  AlignRootToFirstBone "root"
  s = s & ERRS("AlignRootToFirstBone") & KIDS27(ActiveSceneRoot)
''')
V("skel.KeyAllBoneRotations", CHAIN + '''
  SelectObj "bone,bone1"
  KeyAllBoneRotations "root"
  s = s & ERRS("KeyAllBoneRotations") & KIDS27(r)
''')
V("skel.CreateChainFromCurve", '''
  CreatePrim "Arc", "NurbsCurve"
  CreateChainFromCurve "arc", 5, False, False
  s = s & ERRS("CreateChainFromCurve")
  If ActiveSceneRoot.Children.Count < 2 Then
    SelectObj "arc"
    s = s & RUN27("Create Chain from Curve")
  End If
  s = s & KIDS27(ActiveSceneRoot)
''')
V("skel.CreateSpine", CHAIN + '''
  n0 = ActiveSceneRoot.FindChildren().Count
  SelectObj "root"
  s = s & RUN27("Create Spine")
  s = s & " count " & n0 & "->" & ActiveSceneRoot.FindChildren().Count & SCN27()
''')
V("skel.CreateTail", '''
  n0 = ActiveSceneRoot.FindChildren().Count
  s = s & RUN27("MakeTail")
  s = s & " count " & n0 & "->" & ActiveSceneRoot.FindChildren().Count & SCN27()
''')
V("skel.CreateControlSplines", CHAIN + '''
  n0 = ActiveSceneRoot.FindChildren().Count
  SelectObj "root"
  s = s & RUN27("Create Control Splines")
  s = s & " count " & n0 & "->" & ActiveSceneRoot.FindChildren().Count & SCN27()
''')
V("skel.DuplicateSymmetry.chain", CHAIN + '''
  Translate "root", 2, 1, 0
  DuplicateSymmetry "root"
  s = s & ERRS("DuplicateSymmetry") & SCN27() & SELN27()
''')
V("skel.DuplicateSymmetry.cube", '''
  CreatePrim "Cube", "MeshSurface"
  Translate "cube", 3, 1, 2
  Rotate "cube", 10, 20, 30
  DuplicateSymmetry "cube"
  s = s & ERRS("DuplicateSymmetry") & SCN27() & SELN27()
''')
V("skel.StoreApplySkeletonPose", CHAIN + '''
  SelectObj "root", "BRANCH"
  s = s & RUN27("Store Action Skeleton Pose")
  Rotate "bone", 0, 0, 40, siRelative, siLocal
  s = s & " moved:" & LPOS(Dictionary.GetObject("bone"))
  SelectObj "root", "BRANCH"
  s = s & RUN27("Apply Skeleton Pose") & " applied:" & KIDS27(r)
''')
V("skel.SetRemoveNeutralPose", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  Translate "cube", 1, 2, 3
  Rotate "cube", 10, 20, 30
  SetNeutralPose "cube"
  s = s & ERRS("SetNeutralPose") & " set:" & POS(o) & LPOS(o)
  RemoveNeutralPose "cube"
  s = s & ERRS("RemoveNeutralPose") & " removed:" & POS(o) & LPOS(o)
''')
V("skel.ChainUpVector", CHAIN + '''
  GetPrim "Null"
  Translate "null", 0, 0, 5
  ApplyOp "SkeletonUpVector", "bone;null", 3, siPersistentOperation
  s = s & ERRS("SkeletonUpVector") & KIDS27(r)
''')
V("skel.ChainPreferredAxis", CHAIN + '''
  GetPrim "Null"
  Translate "null", 0, 0, 5
  ApplyOp "SkeletonPrefAxis", "bone;null", 3, siPersistentOperation
  s = s & ERRS("SkeletonPrefAxis") & KIDS27(r) & JOINT("bone")
''')

# ---------------------------------------------------------------- Create > Model, Create > Text
V("model.NewModel", '''
  CreatePrim "Cube", "MeshSurface"
  CreatePrim "Sphere", "MeshSurface"
  Translate "sphere", 5, 0, 0
  CreateModel "cube,sphere"
  s = s & ERRS("CreateModel") & SCN27() & SELN27()
''')
V("model.NewEmptyReferencedModel", '''
  s = s & RUN27("Create Empty Referenced Model") & SCN27() & SELN27()
''')
for nm, cmd in [("Curves", 'CreatePrim "Text", "NurbsCurve"'), ("PlanarMesh", 'RUN27_ "Create Planar Mesh Text"'), ("SolidMesh", 'RUN27_ "Create Solid Mesh Text"')]:
    line = f'  s = s & RUN27({cmd[7:]})' if cmd.startswith('RUN27_') else f'  {cmd}\n  s = s & ERRS("CreatePrim")'
    V(f"text.{nm}", f'''
  n0 = ActiveSceneRoot.Children.Count
{line}
  Set o = LASTOBJ()
  s = s & NEWGEO27(n0) & CRV27(o) & HIST27(o) & OPSW27(o)
''')

# ---------------------------------------------------------------- Modify > Component: user normals, hard edges, creases, volume deform
for nm, cmd in [("Average", "AverageUserNormals"), ("Vertex", "SetVertexUserNormals"), ("Polygon", "SetPolygonUserNormals"), ("Invert", "InvertUserNormals"),
                ("Normalize", "NormalizeUserNormals"), ("Reset", "ResetUserNormals"), ("User", "CreateUserNormals"), ("Auto", "RemoveUserNormals")]:
    V(f"unrm.{nm}", f'''
  Set o = CreatePrim("Cube", "MeshSurface")
  CreateUserNormals "cube"
  s = s & ERRS("CreateUserNormals") & " start:" & UNRM27(o)
  {cmd} "cube.pnt[0,1]"
  s = s & ERRS("{cmd}") & " after:" & UNRM27(o)
''')
V("unrm.CopyPaste", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  CreateUserNormals "cube"
  SetPolygonUserNormals "cube.pnt[0]"
  CopyUserNormals "cube.pnt[0]"
  s = s & ERRS("CopyUserNormals")
  PasteUserNormals "cube.pnt[1,2]"
  s = s & ERRS("PasteUserNormals") & UNRM27(o)
''')
for comps in ["edge[0,1]", "pnt[0]"]:
    V(f"comp.MarkHardEdgeVertex.{comps.split('[')[0]}", f'''
  Set o = CreatePrim("Cube", "MeshSurface")
  Set ops = ApplyOp("MarkHardEdgeVertex", "cube.{comps}")
  s = s & ERRS("apply") & GEO(o) & HARD27(o) & PARAMS(ops(0)) & HIST27(o)
''')
    V(f"comp.SetEdgeCreaseValue.{comps.split('[')[0]}", f'''
  Set o = CreatePrim("Cube", "MeshSurface")
  Set ops = ApplyOp("SetEdgeCreaseValueOp", "cube.{comps}")
  s = s & ERRS("apply") & GEO(o) & HARD27(o) & PARAMS(ops(0)) & SWEEP(o, ops(0)) & HIST27(o)
''')
V("comp.AttachVolumeDeform", '''
  Set o = CreatePrim("Sphere", "MeshSurface")
  Set o2 = GetPrim("SphereVolume")
  s = s & ERRS("GetPrim") & " vol=" & o2.Name
  Translate o2.Name, 3, 0, 0
  Set ops = ApplyOp("VolumeDeform", "sphere;" & o2.Name, 3, siPersistentOperation)
  s = s & ERRS("VolumeDeform") & GEO(o) & HIST27(o) & OPSW27(o)
''')

# ---------------------------------------------------------------- Modify > Curve
CVS = "Array(Array(-4, 0, 0), Array(-2, 3, 0), Array(0, 0, 0), Array(2, -3, 0), Array(4, 0, 0))"
def crvop(nm, preset, comps="arc", setup='  Set o = CreatePrim("Arc", "NurbsCurve")\n', sweep=True):
    V(f"crvmod.{nm}", f'''
{setup}
  Set ops = ApplyTopoOp("{preset}", "{comps}")
  s = s & ERRS("ApplyTopoOp")
  If IsEmpty(ops) Then
    Set ops = ApplyOp("{preset}", "{comps}")
    s = s & ERRS("ApplyOp")
  End If
  s = s & " " & GEO(o) & CRV27(o) & HIST27(o) & PARAMS(ops(0)){' & SWEEP(o, ops(0))' if sweep else ''}
''')
for nm, cmd in [("AddPointByCVs", 'SIAddPointOnCurveAtEnd "arc", 6, 2, 0, False'), ("AddPointByKnotPoints", 'SIAddPointOnCurveAtEnd "arc", 6, 2, 0, True'),
                ("DeletePoint", 'SIDeletePointOnCurve "arc", 3')]:
    V(f"crvmod.{nm}", f'''
  Set o = CreatePrim("Arc", "NurbsCurve")
  {cmd}
  s = s & ERRS("cmd") & " " & GEO(o) & CRV27(o) & HIST27(o)
''')
crvop("RemoveKnots", "RemoveNurbsCrvKnot", "arc.knot[3]")
crvop("InsertKnot", "InsertNurbsCrvKnot", "arc.isopnt[0.3]")
crvop("Inverse", "Inverse")
crvop("OpenClose", "CrvOpenClose")
crvop("OpenClose.circle", "CrvOpenClose", "circle", '  Set o = CreatePrim("Circle", "NurbsCurve")\n')
crvop("ShiftU", "CrvShift", "circle", '  Set o = CreatePrim("Circle", "NurbsCurve")\n')
crvop("Clean", "CrvClean")
crvop("RaiseDegree", "RaiseNurbsCrvDegree", "crv", f'''
  SICreateCurve "crv", 1, 0
  For Each x In {CVS}
    SIAddPointOnCurveAtEnd "crv", x(0), x(1), x(2), False
  Next
  Set o = Dictionary.GetObject("crv")
''')
crvop("Reparameterize", "CrvReparam")
crvop("SetKnotsMultiplicity", "SetNurbsCrvKnotMultiplicity", "arc.knot[3]")
for nm, mode in [("AlignBezierHandles", 0), ("AlignBezierHandlesBackToForward", 1), ("AlignBezierHandlesForwardToBack", 2)]:
    V(f"crvmod.{nm}", f'''
  SICreateCurve "crv", 3, 2
  For Each x In {CVS}
    SIAddPointOnCurveAtEnd "crv", x(0), x(1), x(2), False
  Next
  Set o = Dictionary.GetObject("crv")
  s = s & ERRS("setup") & " before:" & GEO(o) & CRV27(o)
  AlignBezierKnotsTangents "crv.knot[1,2]", {mode}
  s = s & ERRS("AlignBezierKnotsTangents") & " after:" & GEO(o) & CRV27(o) & HIST27(o) & OPSW27(o)
''')
for nm in ["Make Knots Bezier", "Make Bezier-Knots Corners", "Make Knot Segments Linear", "Make Knots Non-Bezier", "Insert Bezier-Knot"]:
    V("crvmod." + nm.replace(" ", "").replace("-", ""), f'''
  Set o = CreatePrim("Arc", "NurbsCurve")
  SelectGeometryComponents "arc.knot[2,3]"
  s = s & ERRS("select") & RUN27("{nm}")
  s = s & " " & GEO(o) & CRV27(o) & HIST27(o) & OPSW27(o)
''')
V("crvmod.Stitch", '''
  Set o = CreatePrim("Arc", "NurbsCurve")
  CreatePrim "Arc", "NurbsCurve"
  Translate "arc1", 6, 0, 0
  Set ops = ApplyTopoOp("CrvStitch", "arc;arc1")
  s = s & ERRS("apply") & " arc:" & GEO(o) & CRV27(o) & " arc1:" & GEO(Dictionary.GetObject("arc1")) & PARAMS(ops(0)) & SWEEP(o, ops(0))
''')

# ---------------------------------------------------------------- Modify > Surf. Mesh
def srfop(nm, preset, comps="grid", setup='  Set o = CreatePrim("Grid", "NurbsSurface")\n', sweep=True, extra=""):
    V(f"srfmod.{nm}", f'''
{setup}
  Set ops = ApplyTopoOp("{preset}", "{comps}")
  s = s & ERRS("apply") & " " & GEO(o) & SRF27(o) & HIST27(o) {extra} & PARAMS(ops(0)){' & SWEEP(o, ops(0))' if sweep else ''}
''')
srfop("InsertKnotCurve", "InsertSrfKnot", "grid.uisoline[0.3]")
srfop("RemoveKnot", "RemoveSrfKnot", "grid.knotcrv[(0,3)]")
srfop("InvertNormals", "SrfInverse")
srfop("OpenClose", "SrfOpenClose")
srfop("ShiftUV", "SrfShift", "cylinder", '  Set o = CreatePrim("Cylinder", "NurbsSurface")\n')
srfop("SwapUV", "SrfSwap")
srfop("Clean", "SrfClean")
srfop("Reparameterize", "SrfReparam")
srfop("ExtendToCurve", "ExtendSrfToCrv", "grid.knotcrv[(0,0)];arc", '''
  Set o = CreatePrim("Grid", "NurbsSurface")
  CreatePrim "Arc", "NurbsCurve"
  Translate "arc", 0, 0, -8
''')
srfop("Stitch", "SrfStitch", "grid;grid1", '  Set o = CreatePrim("Grid", "NurbsSurface")\n  CreatePrim "Grid", "NurbsSurface"\n  Translate "grid1", 9, 0.5, 0\n',
      extra='& " grid1:" & GEO(Dictionary.GetObject("grid1"))')
V("srfmod.Snip", '''
  Set o = CreatePrim("Grid", "NurbsSurface")
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyTopoOp("Snip", "grid.uisoline[0.5]")
  s = s & ERRS("apply") & " " & GEO(o) & SRF27(o) & NEWGEO27(n0) & PARAMS(ops(0))
''')
srfop("TrimByProjection", "TrimByProjection", "grid;circle", '''
  Set o = CreatePrim("Grid", "NurbsSurface")
  CreatePrim "Circle", "NurbsCurve"
  Scale "circle", 0.5, 0.5, 0.5
  Rotate "circle", 90, 0, 0
  Translate "circle", 0, 3, 0
''')
V("srfmod.DeleteTrim", '''
  Set o = CreatePrim("Grid", "NurbsSurface")
  CreatePrim "Circle", "NurbsCurve"
  Scale "circle", 0.5, 0.5, 0.5
  Rotate "circle", 90, 0, 0
  Translate "circle", 0, 3, 0
  ApplyTopoOp "TrimByProjection", "grid;circle"
  s = s & ERRS("trim") & " trimmed:" & GEO(o) & HIST27(o)
  Set ops = ApplyTopoOp("DeleteTrim", "grid.trimcrv[0]")
  s = s & ERRS("DeleteTrim") & " deleted:" & GEO(o) & HIST27(o) & PARAMS(ops(0))
''')

# ---------------------------------------------------------------- Modify > Poly. Mesh: commands never measured (or measured only as ERROR)
topo("poly.AddPolygon", "Cube", "cube", "PolygonAdd", sweep=False)
V("poly.AddEdge.pnts", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  Set ops = ApplyTopoOp("AddEdge", "cube.pnt[0,3]")
  s = s & ERRS("apply") & " " & GEO(o) & PARAMS(ops(0))
''')
V("poly.AddVertex", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  SplitEdge "cube.edge[0]", 0.25
  s = s & ERRS("SplitEdge") & " " & GEO(o) & HIST27(o) & OPSW27(o)
''')
V("poly.WeldPointTool", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  Set ops = ApplyTopoOp("WeldPoints", "cube.pnt[0,1]")
  s = s & ERRS("WeldPoints") & " " & GEO(o) & PARAMS(ops(0)) & SWEEP(o, ops(0))
''')
V("poly.WeldTwoEdges", '''
  Set o = CreatePrim("Grid", "MeshSurface")
  Set ops = ApplyTopoOp("WeldTwoEdges", "grid.edge[0,3]")
  s = s & ERRS("apply") & " " & GEO(o) & PARAMS(ops(0))
''')
for nm, comps in [("poly", "cube.poly[0]"), ("edge", "cube.edge[0]"), ("pnt", "cube.pnt[0]")]:
    topo(f"poly.DisconnectComponent.{nm}", "Cube", comps, "DisconnectComponent")
for nm, prim, comps in [("Cube.pnt0", "Cube", "cube.pnt[0]"), ("Grid.pnt40", "Grid", "grid.pnt[40]"), ("Grid.edge", "Grid", "grid.edge[60,61]"), ("Cube.poly0", "Cube", "cube.poly[0]")]:
    topo(f"poly.DissolveClean.{nm}", prim, comps, "DissolveClean")
V("poly.DuplicatePolygons", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  DuplicateMeshComponent "cube.poly[0,1]"
  s = s & ERRS("DuplicateMeshComponent") & " " & GEO(o) & HIST27(o) & OPSW27(o)
''')
for nm, preset in [("DuplicatePolygonsAlongCurve", "DuplicatePolygonsAlongCurve"), ("ExtrudeAlongCurve", "ExtrudeComponent")]:
    V(f"poly.{nm}", f'''
  Set o = CreatePrim("Cube", "MeshSurface")
  LINE3 "path", Array(0, 4, 0), Array(0, 10, 3)
  Set ops = ApplyTopoOp("{preset}", "cube.poly[2];path")
  s = s & ERRS("apply") & " " & GEO(o) & HIST27(o) & PARAMS(ops(0)) & SWEEP(o, ops(0))
''')
V("poly.ApplyThickness.grid", '''
  Set o = CreatePrim("Grid", "MeshSurface")
  ApplyThickness "grid"
  s = s & ERRS("ApplyThickness") & " " & GEO(o) & HIST27(o)
''')
V("poly.ApplySliceBetweenTwoVertices", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  ApplySliceBetweenTwoVertices "cube.pnt[0,3]"
  s = s & ERRS("ApplySliceBetweenTwoVertices") & " " & GEO(o) & HIST27(o)
''')
V("poly.CapHole", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  ApplyTopoOp "DeleteComponent", "cube.poly[0]"
  s = s & ERRS("delete") & " holed:" & GEO(o)
  CapHole "cube.pnt[0]"
  s = s & ERRS("CapHole") & " capped:" & GEO(o) & HIST27(o)
''')
V("poly.FillHole", '''
  Set o = CreatePrim("Cylinder", "MeshSurface")
  ApplyTopoOp "DeleteComponent", "cylinder.poly[0]"
  Set ops = ApplyTopoOp("FillHole", "cylinder.edge[0]")
  s = s & ERRS("FillHole") & " " & GEO(o) & PARAMS(ops(0))
''')
for nm, prim, comps in [("Cube.obj", "Cube", "cube"), ("Cube.poly0", "Cube", "cube.poly[0]"), ("Sphere.obj", "Sphere", "sphere"), ("Grid.poly01", "Grid", "grid.poly[0,1]")]:
    topo(f"poly.Triangulate.{nm}", prim, comps, "TriangulatePolygons")
for nm, prim, comps in [("Cube.obj", "Cube", "cube"), ("Grid.obj", "Grid", "grid"), ("Cube.edge0", "Cube", "cube.edge[0]")]:
    topo(f"poly.MeshSubdivideWithCenter.{nm}", prim, comps, "MeshSubdivideWithCenter")
V("poly.TurnPolygonInternalEdges", '''
  Set o = CreatePrim("Grid", "MeshSurface")
  ApplyTopoOp "TriangulatePolygons", "grid.poly[0,1]"
  s = s & " tri:" & GEO(o)
  Set ops = ApplyTopoOp("TurnEdgeOp", "grid.poly[0,1]")
  s = s & ERRS("TurnEdgeOp") & " " & GEO(o) & PARAMS(ops(0)) & SWEEP(o, ops(0))
''')
for nm, op in [("Difference", "BooleanDifference"), ("Intersect", "BooleanIntersection"), ("Union", "BooleanUnion")]:
    V(f"poly.Boolean.{nm}", BOOLSET + f'''
  Set o = Dictionary.GetObject("cube")
  Set ops = ApplyTopoOp("{op}", "cube;sphere")
  s = s & ERRS("apply") & " " & GEO(o) & PARAMS(ops(0))
''')
V("poly.BridgeBoundaryEdges", '''
  Set o = CreatePrim("Cylinder", "MeshSurface")
  ApplyTopoOp "DeleteComponent", "cylinder.poly[0-7]"
  s = s & ERRS("delete") & " holed:" & GEO(o)
  Set ops = ApplyTopoOp("BridgeEdges", "cylinder.edge[0,8]")
  s = s & ERRS("BridgeEdges") & " " & GEO(o) & PARAMS(ops(0))
''')
V("poly.BridgeBoundaryEdges.grids", '''
  Set o = CreatePrim("Grid", "MeshSurface")
  Set ops = ApplyTopoOp("WeldEdges", "grid.edge[0,1,2,3]")
  s = s & ERRS("WeldEdges") & " " & GEO(o) & PARAMS(ops(0))
''')
V("poly.AddSmoothEdgeLoop", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  s = s & RUN27("Add Smooth Edge Loop Tool")
  Set ops = ApplyTopoOp("SplitEdge", "cube.edge[0]")
  ops(0).Parameters("paralleledgeloop").Value = True
  s = s & ERRS("SplitEdge loop") & " " & GEO(o) & PARAMS(ops(0))
''')
topo("poly.DeleteComponent.Grid.edge", "Grid", "grid.edge[60,61]", "DeleteComponent", sweep=False)

# ---------------------------------------------------------------- Modify > Deform deformers that need a second object (all refused as ApplyOp with one input)
DEF2 = [("byLattice", 'Set o2 = GetPrim("Lattice")\n  Translate "lattice.pnt[13]", 0, 3, 0', 'ApplyOp("Lattice", "sphere;" & o2.Name, 3, siPersistentOperation)'),
        ("byCurve", 'Set o2 = CreatePrim("Arc", "NurbsCurve")', 'ApplyOp("CrvDeform", "sphere;arc", 3, siPersistentOperation)'),
        ("bySurface", 'Set o2 = CreatePrim("Grid", "NurbsSurface")\n  Translate "grid.pnt[40]", 0, 3, 0', 'ApplyOp("SrfDeform", "sphere;grid", 3, siPersistentOperation)'),
        ("bySpine", 'Set o2 = CreatePrim("Arc", "NurbsCurve")', 'ApplyDeformBySpine("sphere;arc")'),
        ("byCage", 'Set o2 = CreatePrim("Cube", "MeshSurface")\n  Scale "cube", 1.5, 1.5, 1.5', 'ApplyDeformByCage("sphere;cube")'),
        ("byVolume", 'Set o2 = GetPrim("SphereVolume")\n  Translate o2.Name, 3, 0, 0', 'ApplyOp("PropVolume", "sphere;" & o2.Name, 3, siPersistentOperation)'),
        ("ShrinkWrap", 'Set o2 = CreatePrim("Cube", "MeshSurface")\n  Scale "cube", 0.5, 0.5, 0.5', 'ApplyOp("ShrinkWrap", "sphere;cube", 3, siPersistentOperation)'),
        ("Wave", 'Set o2 = GetPrim("Wave")', 'ApplyOp("Wave", "sphere;" & o2.Name, 3, siPersistentOperation)'),
        ("ClusterCenter", 'Set o2 = GetPrim("Null")\n  Translate "null", 0, 2, 0', 'ApplyOp("ClusterCenter", "sphere.pnt[1,10,11,12];null", 3, siPersistentOperation)')]
for nm, setup, cmd in DEF2:
    V(f"deform2.{nm}", f'''
  Set o = CreatePrim("Sphere", "MeshSurface")
  {setup}
  s = s & ERRS("setup")
  Set ops = {cmd}
  s = s & ERRS("apply") & " " & GEO(o) & HIST27(o) & PARAMS(ops(0)) & SWEEP(o, ops(0))
''')
V("deform2.ClusterCenterWithNull", '''
  Set o = CreatePrim("Sphere", "MeshSurface")
  CreateClusterCenterWithNull "sphere.pnt[1,10,11,12]"
  s = s & ERRS("CreateClusterCenterWithNull") & SCN27() & HIST27(o)
  Translate LASTOBJ().Name, 0, 2, 0
  s = s & " moved:" & GEO(o)
''')
V("deform2.Footprints", '''
  Set o = CreatePrim("Grid", "MeshSurface")
  Set o2 = CreatePrim("Sphere", "MeshSurface")
  Translate "sphere", 0, 2, 0
  ApplyICEOp "Footprints", "grid;sphere"
  s = s & ERRS("ApplyICEOp") & " " & GEO(o)
''')

# ---------------------------------------------------------------- Edit menu
V("edit.SelectAll", '''
  CreatePrim "Cube", "MeshSurface"
  CreatePrim "Sphere", "MeshSurface"
  SelectObj "cube"
  SelectAll
  s = s & ERRS("SelectAll") & SELN27()
''')
V("edit.DeleteSelected", '''
  CreatePrim "Cube", "MeshSurface"
  CreatePrim "Sphere", "MeshSurface"
  SelectObj "cube"
  DeleteObj
  s = s & ERRS("DeleteObj") & SCN27() & SELN27()
''')
V("edit.UndoRedo", '''
  CreatePrim "Cube", "MeshSurface"
  Translate "cube", 1, 2, 3
  Undo
  s = s & ERRS("Undo") & " undo:" & SCN27()
  Redo
  s = s & ERRS("Redo") & " redo:" & SCN27()
''')
V("edit.CutCopyPaste", '''
  CreatePrim "Cube", "MeshSurface"
  Translate "cube", 1, 2, 3
  SelectObj "cube"
  s = s & RUN27("Copy")
  s = s & RUN27("Paste") & " pasted:" & SCN27() & SELN27()
  SelectObj "cube"
  s = s & RUN27("Cut") & " cut:" & SCN27()
''')
V("edit.Repeat", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  ApplyOp "Bend", "cube"
  SelectObj "cube"
  s = s & RUN27("Repeat")
  s = s & HIST27(o) & " " & GEO(o)
''')

if __name__ == "__main__":
    import collections, os
    d = os.path.dirname(os.path.abspath(__file__))
    open(os.path.join(d, "tests27.txt"), "w", newline="\r\n").write("".join(f"'=== {n}\n{b}" for n, b in tests))
    open(os.path.join(d, "helpers27.txt"), "w", newline="\r\n").write(HELP)
    run = open('/home/claude/probe/run7.vbs').read().replace("results6.txt", "results27.txt").replace("tests6.txt", "tests27.txt").replace("helpers6.txt", "helpers27.txt")
    open(os.path.join(d, "run27.vbs"), "w", newline="").write(run)
    print(len(tests), collections.Counter(n.split('.')[1] for n, _ in tests))
