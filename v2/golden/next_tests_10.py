# Softimage measurement batch 10 (workspace a10t): the Model ledger's UNMEASURED-BUILT entries (cmp27/model_ledger.md) and follow-ups for
# DIFFERENT entries whose earlier measurement does not settle the rule.
# Style of /home/claude/preview-src/cmp36/next_tests_36.py and cmp32/next_tests_32.py: exec this file with T(name, body) and HELP in the
# namespace; it appends its own helpers (all named ...10; no existing helper name is redefined) to HELP.
# Helpers used from helpers9.txt (all also in helpers8.txt): R, GEO, PARAMS, POS, LPOS, ERRS, LASTOBJ, SWEEP, OPSET, JOINT, RUN27, NEWGEO27,
# SCN27, KIDS27, CRV27, HIST27, EDG, CURVE3, LINE3, POLY7.
# Every test starts with NewScene , False, runs with On Error Resume Next and ends with ERRS("end"). Names start with "m10.".
# Lessons from batches 7b-9 applied here:
#  - every printed piece is its own statement (s = s & ...): one failing piece (e.g. ops(0) of a refused command) no longer loses the line
#    ("[end failed: Type mismatch]" in results7b lost every srfmod.* line);
#  - the operator is found with OPOF10 (returned collection, else the newest non-marker operator of the construction history);
#  - no variable named t / r (VBScript is case-insensitive: they would hide Function T / Function R);
#  - no ContinuityManager, no InsertNurbsCrvKnot (crashed), no pick session, no interactive tool, no Instantiate;
#  - tests that try an input form never measured before on a component type that once crashed (isopnt / isoline inputs) and the rig
#    scripts (CreateSpine, MakeTail, StoreAction) are in the last group "m10.z*", so a crash there cannot hide the rest.
# Result pieces: GEO as usual; " NEW name:type POS GEO" (NEWGEO27); " crv(...)" (CRV27); " srf10(... uknots= vknots=)" (SRF10);
# " trims[...]" (TRIM10); " uv[...]" (UV10); " cls10[...]" (CLS10); " mat10[...]" (MAT10); " keys10[...]" (KEYS10); " sel10[...]" (SEL10);
# " model10[...]" (MODEL10, compact geometry of every object under a model); " {op: settings}" (PARAMS10).
_STANDALONE10 = __name__ == "__main__" and "T" not in globals()
if _STANDALONE10:
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    HELP = open('/home/claude/preview-src/golden/helpers9.txt').read().replace('\r', '')

HELP += r'''
Function OPOF10(ops, o)
  Dim y, h
  Set OPOF10 = Nothing
  On Error Resume Next
  Set y = Nothing
  Set y = ops(0)
  Err.Clear
  If y Is Nothing Then
    For Each h In o.ActivePrimitive.ConstructionHistory
      If y Is Nothing Then
        If InStr(LCase(h.Type), "marker") = 0 Then Set y = h
      End If
    Next
  End If
  Err.Clear
  Set OPOF10 = y
End Function
Function PARAMS10(x)
  PARAMS10 = " {none}"
  On Error Resume Next
  If Not x Is Nothing Then PARAMS10 = PARAMS(x)
  Err.Clear
End Function
Function SRF10(o)
  Dim sf, s, a, k, n
  s = ""
  SRF10 = ""
  On Error Resume Next
  If o.Type <> "surfmsh" Then Exit Function
  For Each sf In o.ActivePrimitive.Geometry.Surfaces
    s = s & " srf10(udeg=" & sf.UDegree
    s = s & " vdeg=" & sf.VDegree
    s = s & " uclosed=" & sf.UClosed
    s = s & " vclosed=" & sf.VClosed
    n = -1
    n = sf.ControlPoints.Count
    s = s & " ncv=" & n & " uknots="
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
    Err.Clear
  Next
  SRF10 = s
End Function
Function TRIM10(o)
  Dim sf, s, n, x
  s = " trims["
  TRIM10 = " trims[not a surface]"
  On Error Resume Next
  If o.Type <> "surfmsh" Then Exit Function
  For Each sf In o.ActivePrimitive.Geometry.Surfaces
    n = "?"
    n = sf.Trims.Count
    s = s & "count=" & n
    n = "?"
    n = sf.IsTrimmed
    s = s & " trimmed=" & n & ";"
    Err.Clear
  Next
  SelectObj o.Name & ".trimcrv[*]"
  If Err.Number <> 0 Then
    s = s & " trimcrv-select failed"
    Err.Clear
  Else
    s = s & " trimcrv-selected:"
    For Each x In Selection
      s = s & x.FullName & ";"
    Next
  End If
  DeselectAll
  Err.Clear
  TRIM10 = s & "]"
End Function
Function UV10(o)
  Dim c, p, s, a, i
  s = " uv["
  On Error Resume Next
  For Each c In o.ActivePrimitive.Geometry.Clusters
    For Each p In c.Properties
      If LCase(p.Type) = "uvspace" Then
        a = Empty
        a = p.Elements.Array
        s = s & p.Name & "="
        If IsArray(a) Then
          For i = 0 To UBound(a, 2)
            s = s & R(a(0, i)) & "," & R(a(1, i)) & "," & R(a(2, i)) & ";"
            If i > 47 Then Exit For
          Next
        End If
        s = s & " "
      End If
      Err.Clear
    Next
  Next
  UV10 = s & "]"
End Function
Function CLS10(o)
  Dim c, p, s
  s = " cls10["
  On Error Resume Next
  For Each c In o.ActivePrimitive.Geometry.Clusters
    s = s & c.Name & ":" & c.Type & ":" & c.Elements.Count & "{"
    For Each p In c.Properties
      s = s & p.Name & "/" & p.Type & ";"
    Next
    s = s & "};"
    Err.Clear
  Next
  s = s & "] props10["
  For Each p In o.Properties
    s = s & p.Name & "/" & p.Type & ";"
  Next
  CLS10 = s & "]"
End Function
Function MAT10(o)
  Dim m, sh, s, n
  s = " mat10[" & o.Name & ":"
  On Error Resume Next
  Set m = Nothing
  Set m = o.Material
  If m Is Nothing Then
    MAT10 = s & "none]"
    Exit Function
  End If
  s = s & m.FullName
  n = "?"
  n = m.UsedBy.Count
  s = s & " usedby=" & n
  n = "?"
  n = o.LocalProperties.Count
  s = s & " localprops=" & n
  For Each sh In m.Shaders
    s = s & " shader:" & sh.Name & "/" & sh.ProgID
    Err.Clear
  Next
  For Each sh In m.Shaders
    s = s & PARAMS(sh)
    Exit For
  Next
  Err.Clear
  MAT10 = s & "]"
End Function
Function KEYS10(o)
  Dim n, p, s, fc, k
  s = " keys10[" & o.Name & ":"
  On Error Resume Next
  For Each n In Array("rotx", "roty", "rotz", "posx", "posy", "posz")
    Set p = Nothing
    Set p = o.Kinematics.Local.Parameters(n)
    Set fc = Nothing
    Set fc = p.Source
    If Not fc Is Nothing Then
      s = s & n & "=" & TypeName(fc)
      For Each k In fc.Keys
        s = s & "@" & R(k.Time) & ":" & R(k.Value)
      Next
      s = s & ";"
    End If
    Err.Clear
  Next
  KEYS10 = s & "]"
End Function
Function SEL10()
  Dim x, s, a, n
  s = " sel10["
  On Error Resume Next
  For Each x In Selection
    s = s & x.FullName & ":" & x.Type
    n = "?"
    n = x.SubComponent.Type
    s = s & " subtype=" & n
    a = Empty
    a = x.SubComponent.ElementArray
    If IsArray(a) Then
      s = s & " n=" & (UBound(a) + 1)
      s = s & " first=" & CStr(a(0))
    End If
    s = s & ";"
    Err.Clear
  Next
  SEL10 = s & "]"
End Function
Function SUM10(o)
  Dim g, a, n, i, k, lo(2), hi(2), s
  SUM10 = ""
  On Error Resume Next
  Set g = o.ActivePrimitive.Geometry
  a = g.Points.PositionArray
  If Not IsArray(a) Then Exit Function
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
  For i = 0 To n - 1
    If i > 7 Then Exit For
    s = s & R(a(0, i)) & "," & R(a(1, i)) & "," & R(a(2, i)) & ";"
  Next
  SUM10 = s
End Function
Function MODEL10(m)
  Dim c, s, n
  s = " model10[" & m.Name & ":" & m.Type
  On Error Resume Next
  n = 0
  For Each c In m.FindChildren()
    n = n + 1
    s = s & " | " & c.Name & ":" & c.Type & " " & POS(c)
    If c.Type = "polymsh" Or c.Type = "surfmsh" Or c.Type = "crvlist" Then s = s & " " & SUM10(c)
    Err.Clear
  Next
  MODEL10 = s & " | count=" & n & "]"
End Function
Function CONST10(names)
  Dim n, v, s
  s = " const10["
  On Error Resume Next
  For Each n In names
    v = "?"
    v = Eval(n)
    s = s & n & "=" & CStr(v) & ";"
    Err.Clear
  Next
  CONST10 = s & "]"
End Function
Function GENTRY10(preset, fam, forms, n0)
  Dim f, s, ops
  s = ""
  On Error Resume Next
  For Each f In forms
    If ActiveSceneRoot.Children.Count = n0 Then
      Set ops = ApplyGenOp(preset, fam, f, 3, siPersistentOperation, siKeepGenOpInputs)
      s = s & " try(" & f & ")" & ERRS("apply")
    End If
  Next
  GENTRY10 = s
End Function
'''

HEAD10 = '''
  NewScene , False
  Dim o, o2, o3, ops, op, s, n0, x, rt, i, nd, icet, vol, a, k
  On Error Resume Next
  s = ""
'''
def V(name, body):
    T("m10." + name, HEAD10 + body.strip("\n") + '\n  T = s & ERRS("end")\n')

# common report of a generator: every new object, its curve / surface data and the operator
GENOUT = '''
  If ActiveSceneRoot.Children.Count > n0 Then
    Set o = LASTOBJ()
    s = s & NEWGEO27(n0)
    s = s & CRV27(o)
    s = s & SRF10(o)
    Set op = OPOF10(ops, o)
    s = s & PARAMS10(op)
  Else
    s = s & " nothing-created"
  End If
'''
def genop(name, preset, fam, forms, setup, extra=""):
    fl = ", ".join('"%s"' % f for f in forms)
    V(name, f'''
{setup}
  n0 = ActiveSceneRoot.Children.Count
  s = s & GENTRY10("{preset}", "{fam}", Array({fl}), n0)
{GENOUT}{extra}
''')

# topology operator on an existing object: geometry, curve / surface data, history and operator
def topo(name, setup, preset, comps, extra="", sweep=False):
    V(name, f'''
{setup}
  Set ops = ApplyTopoOp("{preset}", "{comps}")
  s = s & ERRS("ApplyTopoOp")
  s = s & " " & GEO(o)
  s = s & CRV27(o)
  s = s & SRF10(o)
  s = s & HIST27(o)
  Set op = OPOF10(ops, o)
  s = s & PARAMS10(op){extra}
''' + ('''  If Not op Is Nothing Then s = s & SWEEP(o, op)\n''' if sweep else ''))

ARC = '  Set o = CreatePrim("Arc", "NurbsCurve")\n'
CIRCLE = '  Set o = CreatePrim("Circle", "NurbsCurve")\n'
NGRID = '  Set o = CreatePrim("Grid", "NurbsSurface")\n'
TWO_GRIDS = '''
  Set o = CreatePrim("Grid", "NurbsSurface")
  Set o2 = CreatePrim("Grid", "NurbsSurface")
  Translate "grid1", 10, 0, 0, siRelative, siView, siObj, siXYZ
'''
PTS7 = "Array(Array(-6, 0, 0), Array(-4, 3, 0), Array(-2, 0, 0), Array(0, -3, 0), Array(2, 0, 0), Array(4, 3, 0), Array(6, 0, 0))"
CUBIC7 = f'''
  SICreateCurve "crv", 3, 0
  For Each x In {PTS7}
    SIAddPointOnCurveAtEnd "crv", x(0), x(1), x(2), False
  Next
  Set o = Dictionary.GetObject("crv")
  s = s & ERRS("curve")
'''

# =====================================================================================================================================
# 1. component-name probes: which subcomponent strings Softimage accepts (selection only; nothing is applied)
# names found in the Softimage install (converter.dll / sicoresdk.dll): isolineu isolinev uisoline visoline knotcrvu knotcrvv bndry isopnt
# knot subcrv subsrf trimcrv
for i, (setup, comp) in enumerate([
        (NGRID, "grid.isolineu[0.5]"), (NGRID, "grid.isolinev[0.5]"), (NGRID, "grid.uisoline[0.5]"), (NGRID, "grid.isolineu[(0.5)]"),
        (NGRID, "grid.knotcrvu[3]"), (NGRID, "grid.knotcrvv[3]"), (NGRID, "grid.bndry[0]"), (NGRID, "grid.bndry[2]"), (NGRID, "grid.bndry[*]"),
        (NGRID, "grid.subsrf[0]"), (NGRID, "grid.knot[(3,3)]"), (NGRID, "grid.isopnt[(0.5,0.5)]"), (NGRID, "grid.trimcrv[*]"),
        (ARC, "arc.knot[3]"), (ARC, "arc.isopnt[0.3]"), (ARC, "arc.subcrv[0]"), (ARC, "arc.bndry[0]"), (ARC, "arc.bndry[1]"),
        (ARC, "arc.knot[*]")]):
    V(f"compname.{i:02d}.{comp.split('.')[1].split('[')[0]}", f'''
{setup}
  SelectObj "{comp}"
  s = s & " <{comp}>" & ERRS("SelectObj")
  s = s & SEL10()
''')

# =====================================================================================================================================
# 2. Get > Primitive > Model (ledger 85, 86, 89-96): the preset model files AfterImage reads; counts, transforms, compact geometry
for nm in ["Get Man", "Get Woman", "Get Man Character", "Get Bull", "Get Car", "Get Fish", "Get Horse", "Get Lizard", "Get Male", "Get Trex"]:
    V("model." + nm[4:].replace(" ", ""), f'''
  n0 = ActiveSceneRoot.FindChildren().Count
  s = s & RUN27("{nm}")
  s = s & " count " & n0 & "->" & ActiveSceneRoot.FindChildren().Count
  Set o = LASTOBJ()
  s = s & MODEL10(o)
''')

# =====================================================================================================================================
# 3. Get > Material (ledger 97-117): the material each command makes and its first shader's settings
for nm in ["Phong", "Lambert", "Blinn", "Cook-Torrance", "Strauss", "Anisotropic", "Constant", "ICE Particle Volume", "Ambient Occlusion",
           "Architectural", "Car Paint", "Toon Host", "Toon Paint", "Toon Paint Ambient", "Toon Paint and Host", "Toon Paint Highlight",
           "Toon Paint Rimlight", "Toon Paint Rounded"]:
    V("mat." + nm.replace(" ", "").replace("-", ""), f'''
  Set o = CreatePrim("Cube", "MeshSurface")
  s = s & " before:" & MAT10(o)
  SelectObj "cube"
  s = s & RUN27("{nm} Shader")
  s = s & " after:" & MAT10(o)
''')
V("mat.Phong.ApplyShader", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  ApplyShader "Material\\Phong", "cube", , , siLetLocalMaterialsOverlap
  s = s & ERRS("ApplyShader")
  s = s & MAT10(o)
''')
V("mat.Assign", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  Set o2 = CreatePrim("Sphere", "MeshSurface")
  SelectObj "cube"
  s = s & RUN27("Phong Shader")
  s = s & MAT10(o)
  AssignMaterial o.Material.FullName & ",sphere"
  s = s & ERRS("AssignMaterial")
  s = s & " cube:" & MAT10(o)
  s = s & " sphere:" & MAT10(o2)
''')
V("mat.UnAssign", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  SelectObj "cube"
  s = s & RUN27("Phong Shader")
  s = s & " assigned:" & MAT10(o)
  SIUnAssignMaterial "cube"
  s = s & ERRS("SIUnAssignMaterial")
  s = s & " unassigned:" & MAT10(o)
''')
V("mat.MakeLocal.shared", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  Set o2 = CreatePrim("Sphere", "MeshSurface")
  SelectObj "cube,sphere"
  s = s & RUN27("Phong Shader")
  s = s & " shared:" & MAT10(o) & MAT10(o2)
  MakeLocal "cube.material", siDefaultPropagation
  s = s & ERRS("MakeLocal")
  s = s & " local:" & MAT10(o) & MAT10(o2)
''')
V("mat.MakeLocal.scene", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  s = s & " scene:" & MAT10(o)
  MakeLocal "cube.material", siDefaultPropagation
  s = s & ERRS("MakeLocal")
  s = s & " local:" & MAT10(o)
''')

# =====================================================================================================================================
# 4. Create > Curve
# 173 / 285 Draw Cubic by Bezier-Knot Points / Make Knots Bezier: SICreateCurve(.., 3, 2) is refused, so a cubic drawn by CVs whose
# interior knots are then made Bezier (multiplicity 3), as the Softimage script ValidateBezierKnots does
V("crv.MakeKnotsBezier.interior", CUBIC7 + '''
  s = s & " before:" & GEO(o)
  s = s & CRV27(o)
  SetCurveKnotMultiplicity "crv.knot[1,2,3]", 3, siPersistentOperation
  s = s & ERRS("SetCurveKnotMultiplicity")
  s = s & " after:" & GEO(o)
  s = s & CRV27(o)
  s = s & HIST27(o)
  Set op = OPOF10(Empty, o)
  s = s & PARAMS10(op)
''')
V("crv.MakeKnotsBezier.all", CUBIC7 + '''
  SetCurveKnotMultiplicity "crv.knot[*]", 3, siPersistentOperation
  s = s & ERRS("SetCurveKnotMultiplicity")
  s = s & " after:" & GEO(o)
  s = s & CRV27(o)
''')
V("crv.MakeKnotsNonBezier", CUBIC7 + '''
  SetCurveKnotMultiplicity "crv.knot[1,2,3]", 3, siPersistentOperation
  s = s & ERRS("to bezier")
  s = s & " bezier:" & GEO(o)
  s = s & CRV27(o)
  SetCurveKnotMultiplicity "crv.knot[2]", 1, siPersistentOperation
  s = s & ERRS("to 1")
  s = s & " after:" & GEO(o)
  s = s & CRV27(o)
''')
V("crv.KnotPointsCubic", '''
  SICreateCurve "crv", 3, 1
  For Each x In Array(Array(-6, 0, 0), Array(-3, 3, 0), Array(0, 0, 0), Array(3, -3, 0), Array(6, 0, 0))
    SIAddPointOnCurveAtEnd "crv", x(0), x(1), x(2), True
  Next
  Set o = Dictionary.GetObject("crv")
  s = s & ERRS("curve")
  s = s & GEO(o)
  s = s & CRV27(o)
''')
# 179 Extract from Surface: one input form per test (results7b: grid.uisoline[0.5] and grid.knotcrv[(0,4)] refused)
for nm, comp in [("isolineu", "grid.isolineu[0.5]"), ("isolinev", "grid.isolinev[0.5]"), ("knotcrvu", "grid.knotcrvu[3]"),
                 ("knotcrvv", "grid.knotcrvv[3]"), ("bndry0", "grid.bndry[0]"), ("bndry1", "grid.bndry[1]")]:
    genop(f"crv.ExtractFromSurface.{nm}", "CrvExtract", "NurbsCurve", [comp], NGRID)
# 185 Merge: results7b "arc;arc1" refused; a single port group with comma-separated curves
genop("crv.Merge.comma", "CrvMerge", "NurbsCurve", ["arc,arc1"], '''
  CreatePrim "Arc", "NurbsCurve"
  CreatePrim "Arc", "NurbsCurve"
  Rotate "arc1", 0, 0, 90, siRelative, siLocal, siObj, siXYZ
''')
genop("crv.Merge.gap", "CrvMerge", "NurbsCurve", ["arc,arc1", "arc;arc1"], '''
  CreatePrim "Arc", "NurbsCurve"
  CreatePrim "Arc", "NurbsCurve"
  Translate "arc1", 6, 0, 0, siRelative, siView, siObj, siXYZ
''')
genop("crv.Merge.three", "CrvMerge", "NurbsCurve", ["a,b,c"], '''
  LINE3 "a", Array(0, 0, 0), Array(2, 0, 0)
  LINE3 "b", Array(2, 0, 0), Array(2, 2, 0)
  LINE3 "c", Array(2, 2, 0), Array(4, 3, 0)
''')

# =====================================================================================================================================
# 5. Create > Surf. Mesh / Poly. Mesh generators refused in results7b: other connection-set forms (a port group of several curves is
# comma-separated; ";" separates port groups)
LOFT3 = '''
  CreatePrim "Circle", "NurbsCurve"
  CreatePrim "Circle", "NurbsCurve"
  CreatePrim "Circle", "NurbsCurve"
  Translate "circle1", 0, 3, 0, siRelative, siView, siObj, siXYZ
  Translate "circle2", 0, 6, 0, siRelative, siView, siObj, siXYZ
  Scale "circle1", 0.5, 0.5, 0.5, siRelative, siLocal, siObj, siXYZ
'''
NET4 = '''
  LINE3 "u0", Array(0, 0, 0), Array(4, 0, 0)
  LINE3 "u1", Array(0, 0, 4), Array(4, 0, 4)
  LINE3 "v0", Array(0, 0, 0), Array(0, 0, 4)
  LINE3 "v1", Array(4, 0, 0), Array(4, 0, 4)
'''
NET6 = '''
  CURVE3 "u0", Array(0, 0, 0), Array(1.3, 1, 0), Array(2.7, 1, 0), Array(4, 0, 0)
  CURVE3 "u1", Array(0, 0, 2), Array(1.3, 2, 2), Array(2.7, 2, 2), Array(4, 0, 2)
  CURVE3 "u2", Array(0, 0, 4), Array(1.3, 1, 4), Array(2.7, 1, 4), Array(4, 0, 4)
  LINE3 "v0", Array(0, 0, 0), Array(0, 0, 4)
  LINE3 "v1", Array(4, 0, 0), Array(4, 0, 4)
'''
BLEND2 = '''
  Set o2 = CreatePrim("Grid", "NurbsSurface")
  Set o3 = CreatePrim("Grid", "NurbsSurface")
  Translate "grid1", 12, 3, 0, siRelative, siView, siObj, siXYZ
'''
for fam, f in [("NurbsSurface", "Nurbs"), ("MeshSurface", "Mesh")]:
    genop(f"gen.Loft.{f}.comma", "Loft", fam, ["circle,circle1,circle2"], LOFT3)
    genop(f"gen.Loft.{f}.two", "Loft", fam, ["circle,circle1", "circle;circle1"], LOFT3)
    genop(f"gen.CurveNet.{f}.groups", "CrvNet", fam, ["u0,u1;v0,v1"], NET4)
    genop(f"gen.CurveNet.{f}.curved", "CrvNet", fam, ["u0,u1,u2;v0,v1", "u0,u1,u2,v0,v1"], NET6)
    genop(f"gen.Blend.{f}.bndry", "BlendSrf" if f == "Nurbs" else "MeshBlend", fam,
          ["grid.bndry[2];grid1.bndry[0]", "grid.bndry[(2)];grid1.bndry[(0)]", "grid,grid1"], BLEND2)
    genop(f"gen.Extrusion2Profiles.{f}.forms", "ExtrusionTwoProfiles", fam, ["arc;arc1;circle", "circle;arc,arc1", "arc,arc1;circle"], '''
  CreatePrim "Circle", "NurbsCurve"
  CreatePrim "Arc", "NurbsCurve"
  CreatePrim "Arc", "NurbsCurve"
  Translate "arc1", 0, 0, 3, siRelative, siView, siObj, siXYZ
''')
genop("gen.Blend.Mesh.meshgrids", "MeshBlend", "MeshSurface", ["grid.edge[0,1,2,3,4,5,6,7];grid1.edge[0,1,2,3,4,5,6,7]", "grid;grid1"], '''
  Set o2 = CreatePrim("Grid", "MeshSurface")
  Set o3 = CreatePrim("Grid", "MeshSurface")
  Translate "grid1", 12, 3, 0, siRelative, siView, siObj, siXYZ
''')
genop("gen.SurfaceMerge.comma", "SrfMerge", "NurbsSurface", ["grid,grid1", "grid.bndry[2];grid1.bndry[0]"], '''
  Set o2 = CreatePrim("Grid", "NurbsSurface")
  Set o3 = CreatePrim("Grid", "NurbsSurface")
  Translate "grid1", 8, 0, 0, siRelative, siView, siObj, siXYZ
''')
genop("gen.MeshMerge.comma", "MeshMerge", "MeshSurface", ["grid,grid1"], '''
  CreatePrim "Grid", "MeshSurface"
  CreatePrim "Grid", "MeshSurface"
  Translate "grid1", 8.2, 0, 0, siRelative, siView, siObj, siXYZ
''')
genop("gen.MeshMerge.touching", "MeshMerge", "MeshSurface", ["grid,grid1", "grid;grid1"], '''
  CreatePrim "Grid", "MeshSurface"
  CreatePrim "Grid", "MeshSurface"
  Translate "grid1", 8, 0, 0, siRelative, siView, siObj, siXYZ
''')
for nm, cs in [("objects", "grid;grid1"), ("bndry", "grid.bndry[2];grid1.bndry[0]")]:
    V(f"gen.SnapBoundary.{nm}", TWO_GRIDS + f'''
  Translate "grid1", -1.5, 0.5, 0, siRelative, siView, siObj, siXYZ
  Set ops = ApplyOp("SnapFace", "{cs}", 3, siPersistentOperation)
  s = s & ERRS("ApplyOp SnapFace")
  s = s & " grid:" & GEO(o)
  s = s & " grid1:" & GEO(o2)
  Set op = OPOF10(ops, o)
  s = s & PARAMS10(op)
''')
# 215 Extract Polygons (delete): the command form with the delete argument
for nm, call in [("cmd", 'ExtractFromComponents "ExtractPolygonsOp", "cube.poly[0,1]"'),
                 ("cmd.delete", 'ExtractFromComponents "ExtractPolygonsOp", "cube.poly[0,1]", , , siPersistentOperation, True')]:
    V(f"gen.ExtractPolygons.{nm}", f'''
  Set o2 = CreatePrim("Cube", "MeshSurface")
  n0 = ActiveSceneRoot.Children.Count
  {call}
  s = s & ERRS("ExtractFromComponents")
  s = s & NEWGEO27(n0)
  s = s & " source: " & GEO(o2)
  s = s & HIST27(o2)
''')

# =====================================================================================================================================
# 6. Create > Skeleton (scripted forms; never the drawing tools)
CHAIN3 = '''
  Set rt = Create2DSkeleton(0, 0, 0, 3, 4, 0, 0, 0, 1, 0)
  AppendBone rt.Effector, 6, 4, 0
  AppendBone rt.Effector, 8, 6, 0
  s = s & ERRS("chain")
'''
V("skel.ChainPreferredAxis.bone1", CHAIN3 + '''
  GetPrim "Null"
  Translate "null", 2, 3, 4, siAbsolute, siView, siObj, siXYZ
  Set ops = ApplyOp("SkeletonPrefAxis", "bone1;null", 3, siPersistentOperation)
  s = s & ERRS("SkeletonPrefAxis")
  s = s & KIDS27(rt)
  s = s & JOINT("bone") & JOINT("bone1") & JOINT("bone2")
''')
V("skel.ChainPreferredAxis.root", CHAIN3 + '''
  GetPrim "Null"
  Translate "null", 0, 0, -5, siAbsolute, siView, siObj, siXYZ
  Set ops = ApplyOp("SkeletonPrefAxis", "root;null", 3, siPersistentOperation)
  s = s & ERRS("SkeletonPrefAxis")
  s = s & KIDS27(rt)
  s = s & JOINT("bone") & JOINT("bone1") & JOINT("bone2")
''')
V("skel.BreakChainAtBone.bone1", CHAIN3 + '''
  BreakChainAtBone "bone1"
  s = s & ERRS("BreakChainAtBone")
  s = s & SCN27()
''')
V("skel.BreakChainAtBone.selected", CHAIN3 + '''
  SelectObj "bone1"
  BreakChainAtBone
  s = s & ERRS("BreakChainAtBone")
  s = s & SCN27()
''')
V("skel.ResetBoneToPreferredRotation.selected", CHAIN3 + '''
  Rotate "bone", 0, 0, 30, siRelative, siLocal, siObj, siXYZ
  s = s & " before:" & LPOS(Dictionary.GetObject("bone")) & JOINT("bone")
  SelectObj "bone"
  ResetBoneToPreferredRotation
  s = s & ERRS("ResetBoneToPreferredRotation")
  s = s & " after:" & KIDS27(rt)
''')
V("skel.ResetBoneToPreferredRotation.collection", CHAIN3 + '''
  Rotate "bone1", 0, 0, -20, siRelative, siLocal, siObj, siXYZ
  s = s & " before:" & LPOS(Dictionary.GetObject("bone1")) & JOINT("bone1")
  Set a = CreateObject("XSI.Collection")
  a.Add Dictionary.GetObject("bone1")
  ResetBoneToPreferredRotation a
  s = s & ERRS("ResetBoneToPreferredRotation")
  s = s & " after:" & KIDS27(rt)
''')
V("skel.AlignRootToFirstBone.slanted", CHAIN3 + '''
  AlignRootToFirstBone "root"
  s = s & ERRS("AlignRootToFirstBone")
  s = s & " root:" & POS(rt) & LPOS(rt)
  s = s & KIDS27(rt)
  s = s & SCN27()
''')
V("skel.AlignRootToFirstBone.movedroot", CHAIN3 + '''
  Rotate "root", 0, 30, 0, siRelative, siLocal, siObj, siXYZ
  AlignRootToFirstBone "eff"
  s = s & ERRS("AlignRootToFirstBone")
  s = s & " root:" & POS(rt) & LPOS(rt)
  s = s & KIDS27(rt)
''')
for nm, inp in [("eff", "eff"), ("root", "root")]:
    V(f"skel.KeyAllBoneRotations.{nm}", CHAIN3 + f'''
  Rotate "bone1", 0, 0, 15, siRelative, siLocal, siObj, siXYZ
  KeyAllBoneRotations "{inp}"
  s = s & ERRS("KeyAllBoneRotations")
  For Each x In Array("root", "bone", "bone1", "bone2", "eff")
    s = s & KEYS10(Dictionary.GetObject(x))
  Next
''')
for nm, args in [("arc5", '"arc", 5, False'), ("arc3cns", '"arc", 3, True')]:
    V(f"skel.CreateChainFromCurve.{nm}", f'''
  Set o = CreatePrim("Arc", "NurbsCurve")
  CreateChainfromCurve {args}
  s = s & ERRS("CreateChainfromCurve")
  s = s & SCN27()
''')
for nm, call in [("srt", 'RemoveNeutralPose "cube", siSRT, True'), ("srt.nokeep", 'RemoveNeutralPose "cube", siSRT, False')]:
    V(f"skel.RemoveNeutralPose.{nm}", f'''
  Set o = CreatePrim("Cube", "MeshSurface")
  Translate "cube", 1, 2, 3, siRelative, siView, siObj, siXYZ
  Rotate "cube", 10, 20, 30, siRelative, siLocal, siObj, siXYZ
  SetNeutralPose "cube", siSRT, True
  s = s & ERRS("SetNeutralPose") & " set:" & POS(o) & LPOS(o)
  Translate "cube", 0, 1, 0, siRelative, siLocal, siObj, siXYZ
  s = s & " moved:" & POS(o) & LPOS(o)
  {call}
  s = s & ERRS("RemoveNeutralPose") & " removed:" & POS(o) & LPOS(o)
''')

# =====================================================================================================================================
# 7. Create > Text > Planar Mesh / Solid Mesh (249, 250): the text curves through the text-mesh operators
for nm, preset in [("Planar", "CurveListToPlanarMeshForText"), ("Solid", "CurveListToSolidMeshForText")]:
    V(f"text.{nm}Mesh", f'''
  CreatePrim "Text", "NurbsCurve"
  s = s & ERRS("CreatePrim Text")
  Set o2 = LASTOBJ()
  s = s & " text:" & o2.Name & " " & SUM10(o2)
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("{preset}", "MeshSurface", o2.Name, 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("ApplyGenOp")
  If ActiveSceneRoot.Children.Count > n0 Then
    Set o = LASTOBJ()
    s = s & " NEW " & o.Name & " " & POS(o) & " " & GEO(o)
    Set op = OPOF10(ops, o)
    s = s & PARAMS10(op)
  End If
''')

# =====================================================================================================================================
# 8. Modify > Component > Attach/Detach Volume Deform (271): results7b ApplyOp("VolumeDeform", ..) refused
for nm, call in [("propvolume.points", 'Set ops = ApplyOp("PropVolume", "sphere.pnt[*];" & vol.Name, 3, siPersistentOperation)'),
                 ("volumedeform.reversed", 'Set ops = ApplyOp("VolumeDeform", vol.Name & ";sphere", 3, siPersistentOperation)')]:
    V(f"comp.AttachVolumeDeform.{nm}", f'''
  Set o = CreatePrim("Sphere", "MeshSurface")
  Set vol = GetPrim("SphereVolume")
  s = s & ERRS("GetPrim") & " vol=" & vol.Name & " " & POS(vol)
  Translate vol.Name, 3, 0, 0, siRelative, siView, siObj, siXYZ
  {call}
  s = s & ERRS("apply")
  s = s & " " & GEO(o)
  s = s & HIST27(o)
  Set op = OPOF10(ops, o)
  s = s & PARAMS10(op)
''')

# =====================================================================================================================================
# 9. Modify > Curve
# 282-284, 286, 287 Align Bezier Handles / Make Bezier-Knots Corners / Make Knot Segments Linear: AlignBezierKnotsTangents(connection set,
# operation mode, align mode) on Bezier knots (results7b passed the align mode as the operation mode on a curve that failed to build)
V("crvmod.AlignBezier.constants", '''
  s = s & CONST10(Array("siCurveKnotLinearizeBothSegments", "siCurveKnotLinearizePrevSegment", "siCurveKnotLinearizeNextSegment", _
    "siCurveKnotLinearizeInterSegments", "siCurveKnotAlignTangentsBackToForward", "siCurveKnotAlignTangentsForwardToBack", _
    "siCurveKnotAlignTangents", "siCurveKnotMakeCorner", "siCurveKnotAlignTangentsMean"))
''')
for mode in range(7):
    V(f"crvmod.AlignBezier.mode{mode}", CUBIC7 + f'''
  SetCurveKnotMultiplicity "crv.knot[1,2,3]", 3, siPersistentOperation
  s = s & ERRS("to bezier")
  s = s & " bezier:" & GEO(o)
  s = s & CRV27(o)
  AlignBezierKnotsTangents "crv.knot[2]", siPersistentOperation, {mode}
  s = s & ERRS("AlignBezierKnotsTangents")
  s = s & " after:" & GEO(o)
  s = s & CRV27(o)
  s = s & HIST27(o)
  Set op = OPOF10(ops, o)
  s = s & PARAMS10(op)
''')
V("crvmod.AlignBezier.mode0.knot3", CUBIC7 + '''
  SetCurveKnotMultiplicity "crv.knot[1,2,3]", 3, siPersistentOperation
  AlignBezierKnotsTangents "crv.knot[1,3]", siPersistentOperation, 0
  s = s & ERRS("AlignBezierKnotsTangents")
  s = s & " after:" & GEO(o)
  s = s & CRV27(o)
''')
# 291 Inverse: the operator preset is CrvInverse (results7b tried "Inverse")
topo("crvmod.Inverse.arc", ARC, "CrvInverse", "arc")
topo("crvmod.Inverse.cubic", CUBIC7, "CrvInverse", "crv")
# 292 Open/Close: an open cubic and the circle, with degree, closed flag and knots
topo("crvmod.OpenClose.cubic", CUBIC7, "CrvOpenClose", "crv", sweep=True)
topo("crvmod.OpenClose.circle", CIRCLE, "CrvOpenClose", "circle")
topo("crvmod.OpenClose.line", '''
  Set o = LINE3("ln", Array(0, 0, 0), Array(4, 0, 0))
  SIAddPointOnCurveAtEnd "ln", 4, 3, 0, False
''', "CrvOpenClose", "ln")
# 296 Reparameterize: unevenly spaced CVs (a uniform arc showed no change)
UNEVEN = '''
  SICreateCurve "crv", 3, 0
  For Each x In Array(Array(0, 0, 0), Array(0.2, 1, 0), Array(0.5, 1.5, 0), Array(4, 2, 0), Array(9, 0, 0), Array(9.5, -1, 0))
    SIAddPointOnCurveAtEnd "crv", x(0), x(1), x(2), False
  Next
  Set o = Dictionary.GetObject("crv")
'''
topo("crvmod.Reparameterize.uneven", UNEVEN, "CrvReparam", "crv", sweep=True)
# 297 Set Knots Multiplicity (command form)
for m in (2, 3):
    V(f"crvmod.SetKnotsMultiplicity.arc.m{m}", ARC + f'''
  SetCurveKnotMultiplicity "arc.knot[3]", {m}, siPersistentOperation
  s = s & ERRS("SetCurveKnotMultiplicity")
  s = s & " " & GEO(o)
  s = s & CRV27(o)
  s = s & HIST27(o)
  Set op = OPOF10(Empty, o)
  s = s & PARAMS10(op)
''')
# 298 Stitch (curves): results7b lost the whole line on ops(0)
V("crvmod.Stitch.arcs", ARC + '''
  Set o2 = CreatePrim("Arc", "NurbsCurve")
  Translate "arc1", 6, 0, 0, siRelative, siView, siObj, siXYZ
  Set ops = ApplyTopoOp("CrvStitch", "arc;arc1")
  s = s & ERRS("ApplyTopoOp")
  s = s & " arc:" & GEO(o)
  s = s & CRV27(o)
  s = s & HIST27(o)
  s = s & " arc1:" & GEO(o2)
  Set op = OPOF10(ops, o)
  s = s & PARAMS10(op)
  If Not op Is Nothing Then s = s & SWEEP(o, op)
''')
V("crvmod.Stitch.bndry", ARC + '''
  Set o2 = CreatePrim("Arc", "NurbsCurve")
  Translate "arc1", 6, 0, 0, siRelative, siView, siObj, siXYZ
  Set ops = ApplyTopoOp("CrvStitch", "arc.bndry[1];arc1.bndry[0]")
  s = s & ERRS("ApplyTopoOp")
  s = s & " arc:" & GEO(o)
  s = s & CRV27(o)
  s = s & " arc1:" & GEO(o2)
  Set op = OPOF10(ops, o)
  s = s & PARAMS10(op)
''')

# =====================================================================================================================================
# 10. Modify > Surf. Mesh (safe input forms; the isoline forms are in group z)
topo("srfmod.RemoveKnot.knotcrvu", NGRID, "RemoveSrfKnot", "grid.knotcrvu[3]")
topo("srfmod.RemoveKnot.knotcrvv", NGRID, "RemoveSrfKnot", "grid.knotcrvv[3]")
topo("srfmod.OpenClose.grid", NGRID, "SrfOpenClose", "grid", sweep=True)
topo("srfmod.OpenClose.cylinder", '  Set o = CreatePrim("Cylinder", "NurbsSurface")\n', "SrfOpenClose", "cylinder")
topo("srfmod.Reparameterize.moved", NGRID + '''
  Translate "grid.pnt[0-10]", 0, 0, -3, siRelative, siLocal, siObj, siXYZ
''', "SrfReparam", "grid", sweep=True)
for nm, comps in [("bndry", "grid.bndry[0];arc"), ("object", "grid;arc")]:
    topo(f"srfmod.ExtendToCurve.{nm}", '''
  Set o = CreatePrim("Grid", "NurbsSurface")
  CreatePrim "Arc", "NurbsCurve"
  Rotate "arc", 90, 0, 0, siRelative, siLocal, siObj, siXYZ
  Translate "arc", -2, 0, -8, siRelative, siView, siObj, siXYZ
''', "ExtendSrfToCrv", comps)
for nm, comps in [("objects", "grid;grid1"), ("bndry", "grid.bndry[2];grid1.bndry[0]")]:
    topo(f"srfmod.Stitch.{nm}", '''
  Set o = CreatePrim("Grid", "NurbsSurface")
  Set o2 = CreatePrim("Grid", "NurbsSurface")
  Translate "grid1", 9, 0.5, 0, siRelative, siView, siObj, siXYZ
''', "SrfStitch", comps, extra='''
  s = s & " grid1:" & GEO(o2)''')
# 310 / 311 Trim by Projection, Delete Trim: the trim is not a point change, so its trim curves are printed
for nm, place in [("rotated.above", '  Rotate "circle", 90, 0, 0, siRelative, siLocal, siObj, siXYZ\n  Translate "circle", 0, 3, 0, siRelative, siView, siObj, siXYZ\n'),
                  ("flat.above", '  Translate "circle", 0, 3, 0, siRelative, siView, siObj, siXYZ\n'),
                  ("flat.on", '')]:
    V(f"srfmod.TrimByProjection.{nm}", f'''
  Set o = CreatePrim("Grid", "NurbsSurface")
  Set o2 = CreatePrim("Circle", "NurbsCurve")
  Scale "circle", 0.5, 0.5, 0.5, siRelative, siLocal, siObj, siXYZ
{place}
  s = s & " circle:" & POS(o2) & " " & SUM10(o2)
  Set ops = ApplyTopoOp("TrimByProjection", "grid;circle")
  s = s & ERRS("ApplyTopoOp")
  s = s & HIST27(o)
  s = s & SRF10(o)
  s = s & TRIM10(o)
  Set op = OPOF10(ops, o)
  s = s & PARAMS10(op)
''')
V("srfmod.DeleteTrim.flat", '''
  Set o = CreatePrim("Grid", "NurbsSurface")
  Set o2 = CreatePrim("Circle", "NurbsCurve")
  Scale "circle", 0.5, 0.5, 0.5, siRelative, siLocal, siObj, siXYZ
  Translate "circle", 0, 3, 0, siRelative, siView, siObj, siXYZ
  ApplyTopoOp "TrimByProjection", "grid;circle"
  s = s & ERRS("trim")
  s = s & " trimmed:" & TRIM10(o)
  Set ops = ApplyTopoOp("DeleteTrim", "grid.trimcrv[0]")
  s = s & ERRS("DeleteTrim")
  s = s & " deleted:" & TRIM10(o)
  s = s & HIST27(o)
  Set op = OPOF10(ops, o)
  s = s & PARAMS10(op)
''')

# =====================================================================================================================================
# 11. Modify > Poly. Mesh
topo("poly.AddPolygon.points", '  Set o = CreatePrim("Cube", "MeshSurface")\n', "PolygonAdd", "cube.pnt[0,1,4]")
topo("poly.CreatePolygon.cube", '  Set o = CreatePrim("Cube", "MeshSurface")\n  ApplyTopoOp "DeleteComponent", "cube.poly[0]"\n', "CreatePolygon", "cube.pnt[0,1,2,3]")
V("poly.AddEdge.edges", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  s = s & EDG(o)
  Set ops = ApplyTopoOp("AddEdge", "cube.edge[0,2]")
  s = s & ERRS("ApplyTopoOp")
  s = s & " " & GEO(o)
  Set op = OPOF10(ops, o)
  s = s & PARAMS10(op)
''')
for nm, how in [("topo.poly", 'Set ops = ApplyTopoOp("TurnEdgeOp", "grid.poly[0,1]")'), ("applyop.poly", 'Set ops = ApplyOp("TurnEdgeOp", "grid.poly[0,1]")'),
                ("topo.edges", 'Set ops = ApplyTopoOp("TurnEdgeOp", "grid.edge[*]")')]:
    V(f"poly.TurnPolygonInternalEdges.{nm}", f'''
  Set o = CreatePrim("Grid", "MeshSurface")
  SetValue "grid.polymsh.geom.subdivu", 2
  SetValue "grid.polymsh.geom.subdivv", 2
  ApplyTopoOp "TriangulatePolygons", "grid.poly[0,1]"
  s = s & ERRS("triangulate") & " tri:" & GEO(o)
  {how}
  s = s & ERRS("TurnEdgeOp")
  s = s & " " & GEO(o)
  s = s & HIST27(o)
  Set op = OPOF10(ops, o)
  s = s & PARAMS10(op)
  If Not op Is Nothing Then s = s & SWEEP(o, op)
''')
for nm, comps in [("points", "cube.pnt[0,1,2,3,4,5,6,7]"), ("edges", "cube.edge[*]"), ("twosets", "cube.pnt[0,1,2,3];cube.pnt[4,5,6,7]")]:
    V(f"poly.BridgeBoundary.{nm}", f'''
  Set o = CreatePrim("Cube", "MeshSurface")
  ApplyTopoOp "DeleteComponent", "cube.poly[0,5]"
  s = s & ERRS("delete") & " holed:" & GEO(o)
  Set ops = ApplyTopoOp("BridgeEdges", "{comps}")
  s = s & ERRS("BridgeEdges")
  s = s & " " & GEO(o)
  s = s & HIST27(o)
  Set op = OPOF10(ops, o)
  s = s & PARAMS10(op)
''')

# =====================================================================================================================================
# 12. Modify > Deform
V("deform.byCage.movedpoint", '''
  Set o = CreatePrim("Sphere", "MeshSurface")
  Set o2 = CreatePrim("Cube", "MeshSurface")
  Scale "cube", 1.5, 1.5, 1.5, siRelative, siLocal, siObj, siXYZ
  Set ops = ApplyDeformByCage("sphere;cube")
  s = s & ERRS("ApplyDeformByCage")
  s = s & " applied:" & GEO(o)
  Translate "cube.pnt[7]", 3, 3, 3, siRelative, siLocal, siObj, siXYZ
  s = s & ERRS("move cage point")
  s = s & " moved:" & GEO(o)
  s = s & HIST27(o)
  Set op = OPOF10(ops, o)
  s = s & PARAMS10(op)
''')
V("deform.byCage.scaledcage", '''
  Set o = CreatePrim("Sphere", "MeshSurface")
  Set o2 = CreatePrim("Cube", "MeshSurface")
  Scale "cube", 1.5, 1.5, 1.5, siRelative, siLocal, siObj, siXYZ
  Set ops = ApplyDeformByCage("sphere;cube")
  s = s & ERRS("ApplyDeformByCage")
  Scale "cube.pnt[*]", 2, 1, 1, siRelative, siLocal, siObj, siXYZ
  s = s & ERRS("scale cage points")
  s = s & " scaled:" & GEO(o)
''')
V("deform.Footprints.feet", '''
  Set o = CreatePrim("Grid", "MeshSurface")
  Set o2 = CreatePrim("Sphere", "MeshSurface")
  Translate "sphere", 0, 3, 0, siRelative, siView, siObj, siXYZ
  ApplyICEOp "Footprints", o
  s = s & ERRS("ApplyICEOp")
  For Each icet In o.ActivePrimitive.ICETrees
    For Each nd In icet.Nodes
      nd.InputPorts("feet").Value = "sphere"
      s = s & ERRS("set feet")
    Next
  Next
  s = s & " " & GEO(o)
  s = s & HIST27(o)
''')
V("deform.Wave.frames", '''
  Set o = CreatePrim("Sphere", "MeshSurface")
  Set o2 = GetPrim("Wave")
  s = s & ERRS("GetPrim") & " " & POS(o2) & PARAMS(o2.ActivePrimitive)
  Set ops = ApplyOp("Wave", "sphere;" & o2.Name, 3, siPersistentOperation)
  s = s & ERRS("ApplyOp")
  Set op = OPOF10(ops, o)
  s = s & PARAMS10(op)
  For Each x In Array(1, 10, 25)
    SetValue "PlayControl.Current", x
    s = s & " frame" & x & ":" & GEO(o)
    Err.Clear
  Next
''')
V("deform.Wave.moved", '''
  Set o = CreatePrim("Grid", "MeshSurface")
  Set o2 = GetPrim("Wave")
  Translate o2.Name, 2, 0, 0, siRelative, siView, siObj, siXYZ
  Set ops = ApplyOp("Wave", "grid;" & o2.Name, 3, siPersistentOperation)
  s = s & ERRS("ApplyOp")
  For Each x In Array(1, 12)
    SetValue "PlayControl.Current", x
    s = s & " frame" & x & ":" & GEO(o)
    Err.Clear
  Next
''')

# =====================================================================================================================================
# 13. Edit > Cut / Copy / Paste (394-396)
V("edit.CopyPaste", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  Translate "cube", 2, 0, 0, siRelative, siView, siObj, siXYZ
  Copy "cube"
  s = s & ERRS("Copy")
  n0 = ActiveSceneRoot.Children.Count
  Paste
  s = s & ERRS("Paste")
  s = s & SCN27()
  s = s & SELN27()
''')
V("edit.CutPaste", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  Translate "cube", 2, 0, 0, siRelative, siView, siObj, siXYZ
  Cut "cube"
  s = s & ERRS("Cut")
  s = s & " cut:" & SCN27()
  Paste
  s = s & ERRS("Paste")
  s = s & " pasted:" & SCN27()
  s = s & SELN27()
''')

# =====================================================================================================================================
# 14. DIFFERENT follow-ups
# 14a. Set Edge/Vertex Crease Value + Local Subdivision: results8 has level 2 only; levels 1-3 and other values to work out the rule
for comps in ["edge[0,1]", "pnt[0]"]:
    tag = comps.replace('[', '.').replace(']', '').replace(',', '_')
    for val in ["0.5", "1", "2"]:
        for lvl in (1, 2, 3):
            V(f"crease.{tag}.v{val.replace('.', 'p')}.lvl{lvl}", f'''
  Set o = CreatePrim("Cube", "MeshSurface")
  Set ops = ApplyOp("SetEdgeCreaseValueOp", "cube.{comps}")
  s = s & ERRS("crease")
  Set op = OPOF10(ops, o)
  s = s & OPSET(op, "CreaseValue", {val})
  s = s & HARD27(o)
  Set ops = ApplyTopoOp("MeshLocalSubdivision", "cube.poly[0-5]")
  s = s & ERRS("subdivide")
  Set op = OPOF10(ops, o)
  s = s & OPSET(op, "subdivisionlevel", {lvl})
  s = s & " result: " & GEO(o)
''')
    for val in ["0.25", "0.75", "1.5"]:
        V(f"crease.{tag}.v{val.replace('.', 'p')}.lvl1", f'''
  Set o = CreatePrim("Cube", "MeshSurface")
  Set ops = ApplyOp("SetEdgeCreaseValueOp", "cube.{comps}")
  s = s & ERRS("crease")
  Set op = OPOF10(ops, o)
  s = s & OPSET(op, "CreaseValue", {val})
  Set ops = ApplyTopoOp("MeshLocalSubdivision", "cube.poly[0-5]")
  s = s & ERRS("subdivide")
  s = s & " result: " & GEO(o)
''')
for nm, prim, comps, val in [("cube.edge0.v0p5", "Cube", "edge[0]", "0.5"), ("cube.edge0.v1", "Cube", "edge[0]", "1"),
                             ("grid.edge60.v1", "Grid", "edge[60,61]", "1"), ("grid.pnt40.v0p5", "Grid", "pnt[40]", "0.5")]:
    V(f"crease.{nm}.lvl1", f'''
  Set o = CreatePrim("{prim}", "MeshSurface")
  s = s & EDG(o)
  Set ops = ApplyOp("SetEdgeCreaseValueOp", "{prim.lower()}.{comps}")
  s = s & ERRS("crease")
  Set op = OPOF10(ops, o)
  s = s & OPSET(op, "CreaseValue", {val})
  Set ops = ApplyTopoOp("MeshLocalSubdivision", "{prim.lower()}.poly[*]")
  s = s & ERRS("subdivide")
  s = s & " result: " & GEO(o)
''')

# 14b. Texture maps: the number in the map name (_0 PlanarXY, _3 Cylindrical, _7 UV measured) for every other projection type
V("tmap.constants", '''
  s = s & CONST10(Array("siTxtPlanarXY", "siTxtPlanarXZ", "siTxtPlanarYZ", "siTxtCylindrical", "siTxtSpherical", "siTxtSpatial", _
    "siTxtCubic", "siTxtUV", "siTxtUniqueUV", "siTxtCamera", "siTxtLollipop", "siTxtImplicit", "siTxtDefaultSpherical", "siTxtDefaultPlanarXY"))
''')
for ty in ["siTxtPlanarXZ", "siTxtPlanarYZ", "siTxtSpherical", "siTxtSpatial", "siTxtCubic", "siTxtUniqueUV", "siTxtLollipop", "siTxtCylindrical"]:
    V(f"tmap.{ty[5:]}.cube", f'''
  Set o = CreatePrim("Cube", "MeshSurface")
  s = s & " type=" & CStr({ty})
  Create2DMapWithProjection "cube", {ty}
  s = s & ERRS("Create2DMapWithProjection")
  s = s & CLS10(o)
  s = s & KIDS27(o)
  s = s & UV10(o)
''')
V("tmap.twice.cube", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  Create2DMapWithProjection "cube", siTxtPlanarXY
  Create2DMapWithProjection "cube", siTxtPlanarXY
  s = s & ERRS("Create2DMapWithProjection")
  s = s & CLS10(o)
''')

# 14c. Texture support placement on an off-centre object (results8: cylinder with points moved by 1,2,3 gave a support at -1,2,-3);
# the moved points, the support's transforms and the UVs
MOVES = [("px3", 'Translate "cube.pnt[*]", 3, 0, 0, siRelative, siLocal, siObj, siXYZ'),
         ("py2", 'Translate "cube.pnt[*]", 0, 2, 0, siRelative, siLocal, siObj, siXYZ'),
         ("pzm5", 'Translate "cube.pnt[*]", 0, 0, -5, siRelative, siLocal, siObj, siXYZ'),
         ("p123", 'Translate "cube.pnt[*]", 1, 2, 3, siRelative, siLocal, siObj, siXYZ')]
for mv, cmd in MOVES:
    for ty in ["siTxtPlanarXY", "siTxtCylindrical", "siTxtSpherical", "siTxtCubic", "siTxtSpatial"]:
        V(f"proj.place.cube.{mv}.{ty[5:]}", f'''
  Set o = CreatePrim("Cube", "MeshSurface")
  {cmd}
  s = s & ERRS("move")
  s = s & " moved:" & GEO(o)
  CreateProjection "cube", {ty}, siTxtDefaultSpherical, "Texture_Support", "Texture_Projection"
  s = s & ERRS("CreateProjection")
  s = s & KIDS27(o)
  s = s & UV10(o)
''')
for ty in ["siTxtPlanarXY", "siTxtCylindrical", "siTxtSpherical", "siTxtUV"]:
    V(f"proj.place.cylinder.p123.{ty[5:]}", f'''
  Set o = CreatePrim("Cylinder", "MeshSurface")
  Translate "cylinder.pnt[*]", 1, 2, 3, siRelative, siLocal, siObj, siXYZ
  s = s & ERRS("move")
  s = s & " moved:" & GEO(o)
  CreateProjection "cylinder", {ty}, siTxtDefaultSpherical, "Texture_Support", "Texture_Projection"
  s = s & ERRS("CreateProjection")
  s = s & KIDS27(o)
''')
for nm, cmd, ty in [("objscale.Cylindrical", 'Scale "cube", 2, 1, 1, siRelative, siLocal, siObj, siXYZ', "siTxtCylindrical"),
                    ("objrot.PlanarXY", 'Rotate "cube", 0, 0, 45, siRelative, siLocal, siObj, siXYZ', "siTxtPlanarXY"),
                    ("pntscale.PlanarXY", 'Scale "cube.pnt[*]", 2, 1, 0.5, siRelative, siLocal, siObj, siXYZ', "siTxtPlanarXY"),
                    ("pntscale.Cylindrical", 'Scale "cube.pnt[*]", 2, 1, 0.5, siRelative, siLocal, siObj, siXYZ', "siTxtCylindrical"),
                    ("pntrot.Spherical", 'Rotate "cube.pnt[*]", 0, 30, 0, siRelative, siLocal, siObj, siXYZ', "siTxtSpherical")]:
    V(f"proj.place.cube.{nm}", f'''
  Set o = CreatePrim("Cube", "MeshSurface")
  {cmd}
  s = s & ERRS("transform")
  s = s & " " & POS(o) & " moved:" & GEO(o)
  CreateProjection "cube", {ty}, siTxtDefaultSpherical, "Texture_Support", "Texture_Projection"
  s = s & ERRS("CreateProjection")
  s = s & KIDS27(o)
  s = s & UV10(o)
''')

# 14d. Assemble (gen.Assemble MATCH by point count; the knot vectors of the joined surface were not measured)
for nm, setup in [("gap2", '  Translate "grid1", 10, 0, 0, siRelative, siView, siObj, siXYZ\n'),
                  ("touching", '  Translate "grid1", 8, 0, 0, siRelative, siView, siObj, siXYZ\n'),
                  ("corner", '  Rotate "grid1", 0, 0, 90, siRelative, siLocal, siObj, siXYZ\n  Translate "grid1", 4, 4, 0, siRelative, siView, siObj, siXYZ\n'),
                  ("vgap", '  Translate "grid1", 0, 0, 10, siRelative, siView, siObj, siXYZ\n')]:
    V(f"assemble.{nm}", f'''
  Set o = CreatePrim("Grid", "NurbsSurface")
  Set o2 = CreatePrim("Grid", "NurbsSurface")
{setup}
  s = s & " grid:" & SRF10(o)
  n0 = ActiveSceneRoot.Children.Count
  SelectObj "grid,grid1"
  s = s & RUN27("Assemble Surface Mesh")
  Set o3 = LASTOBJ()
  s = s & NEWGEO27(n0)
  s = s & SRF10(o3)
  s = s & HIST27(o3)
''')

# 14e. Four-Sided with curved borders (only straight borders were measured)
FOUR_CURVED = '''
  CURVE3 "a", Array(0, 0, 0), Array(1.3, 0, -1), Array(2.7, 0, -1), Array(4, 0, 0)
  CURVE3 "b", Array(4, 0, 0), Array(5, 0, 1.3), Array(5, 0, 2.7), Array(4, 0, 4)
  CURVE3 "c", Array(4, 0, 4), Array(2.7, 0, 5), Array(1.3, 0, 5), Array(0, 0, 4)
  CURVE3 "d", Array(0, 0, 4), Array(-1, 0, 2.7), Array(-1, 0, 1.3), Array(0, 0, 0)
'''
FOUR_3D = '''
  CURVE3 "a", Array(0, 0, 0), Array(1.3, 2, 0), Array(2.7, 2, 0), Array(4, 0, 0)
  LINE3 "b", Array(4, 0, 0), Array(4, 0, 4)
  CURVE3 "c", Array(4, 0, 4), Array(2.7, -1, 4), Array(1.3, -1, 4), Array(0, 0, 4)
  LINE3 "d", Array(0, 0, 4), Array(0, 0, 0)
'''
FOUR_DENSE = '''
  POLY7 "a", 3, Array(Array(0, 0, 0), Array(1, 1, 0), Array(2, 0, 0), Array(3, 1, 0), Array(4, 0, 0))
  LINE3 "b", Array(4, 0, 0), Array(4, 0, 4)
  LINE3 "c", Array(4, 0, 4), Array(0, 0, 4)
  LINE3 "d", Array(0, 0, 4), Array(0, 0, 0)
'''
FOUR_REV = '''
  LINE3 "a", Array(0, 0, 0), Array(4, 0, 0)
  LINE3 "b", Array(4, 0, 4), Array(4, 0, 0)
  CURVE3 "c", Array(4, 0, 4), Array(2.7, 0, 5), Array(1.3, 0, 5), Array(0, 0, 4)
  LINE3 "d", Array(0, 0, 0), Array(0, 0, 4)
'''
for fam, f in [("MeshSurface", "Mesh"), ("NurbsSurface", "Nurbs")]:
    for nm, setup in [("curved", FOUR_CURVED), ("bulge3d", FOUR_3D), ("dense", FOUR_DENSE), ("reversed", FOUR_REV)]:
        extra = '\n  If Not op Is Nothing Then s = s & SWEEP(o, op)' if (nm == "curved" and f == "Mesh") else ""
        genop(f"foursided.{f}.{nm}", "FourSided", fam, ["a;b;c;d"], setup, extra=extra)

# 14f. Weld Point Tool: the WeldPoints operator on 3 or more points
for nm, prim, comps in [("cube.p012", "Cube", "pnt[0,1,2]"), ("cube.p0123", "Cube", "pnt[0,1,2,3]"), ("cube.p07", "Cube", "pnt[0,7]"),
                        ("cube.p0167", "Cube", "pnt[0,1,6,7]"), ("grid.p012", "Grid", "pnt[0,1,2]"), ("grid.p40_41_49_50", "Grid", "pnt[40,41,49,50]"),
                        ("grid.p0_80", "Grid", "pnt[0,80]")]:
    V(f"weld.{nm}", f'''
  Set o = CreatePrim("{prim}", "MeshSurface")
  Set ops = ApplyTopoOp("WeldPoints", "{prim.lower()}.{comps}")
  s = s & ERRS("WeldPoints")
  s = s & " " & GEO(o)
  Set op = OPOF10(ops, o)
  s = s & PARAMS10(op)
''')

# 14g. Raise Degree on curves that are already degree 2 or 3, and other target degrees
DEG2 = '''
  SICreateCurve "crv", 2, 0
  For Each x In Array(Array(-4, 0, 0), Array(-2, 3, 0), Array(0, 0, 0), Array(2, -3, 0), Array(4, 0, 0))
    SIAddPointOnCurveAtEnd "crv", x(0), x(1), x(2), False
  Next
  Set o = Dictionary.GetObject("crv")
'''
DEG1 = '''
  Set o = POLY7("crv", 1, Array(Array(-4, 0, 0), Array(-2, 3, 0), Array(0, 0, 0), Array(2, -3, 0), Array(4, 0, 0)))
'''
CUB4 = '''
  Set o = CURVE3("crv", Array(0, 0, 0), Array(1, 2, 0), Array(3, 2, 0), Array(4, 0, 0))
'''
for nm, setup, comp, deg in [("arc", ARC, "arc", None), ("arc.d4", ARC, "arc", 4), ("arc.d5", ARC, "arc", 5), ("circle", CIRCLE, "circle", None),
                             ("cubic4", CUB4, "crv", None), ("deg2", DEG2, "crv", None), ("deg1.d2", DEG1, "crv", 2), ("deg1.d5", DEG1, "crv", 5)]:
    extra = f'''
  s = s & OPSET(op, "Degree", {deg})
  s = s & " set:" & GEO(o)
  s = s & CRV27(o)''' if deg else ""
    topo(f"raisedeg.{nm}", setup, "RaiseNurbsCrvDegree", comp, extra=extra)

# 14h. Intersect Surfaces with curved cuts (results7b: a flat cut and sphere x grid through the centre)
for nm, setup, cs in [
        ("sphere.gridy1", '  CreatePrim "Sphere", "NurbsSurface"\n  CreatePrim "Grid", "NurbsSurface"\n  Translate "grid", 0, 1, 0, siRelative, siView, siObj, siXYZ\n', "sphere;grid"),
        ("sphere.gridvertical", '  CreatePrim "Sphere", "NurbsSurface"\n  CreatePrim "Grid", "NurbsSurface"\n  Rotate "grid", 90, 0, 0, siRelative, siLocal, siObj, siXYZ\n', "sphere;grid"),
        ("sphere.grid45", '  CreatePrim "Sphere", "NurbsSurface"\n  CreatePrim "Grid", "NurbsSurface"\n  Rotate "grid", 45, 0, 0, siRelative, siLocal, siObj, siXYZ\n  Translate "grid", 0, 1, 0, siRelative, siView, siObj, siXYZ\n', "sphere;grid"),
        ("cylinder.grid", '  CreatePrim "Cylinder", "NurbsSurface"\n  CreatePrim "Grid", "NurbsSurface"\n  Translate "grid", 0, 0.5, 0, siRelative, siView, siObj, siXYZ\n', "cylinder;grid"),
        ("sphere.sphere", '  CreatePrim "Sphere", "NurbsSurface"\n  CreatePrim "Sphere", "NurbsSurface"\n  Translate "sphere1", 3, 0, 0, siRelative, siView, siObj, siXYZ\n', "sphere;sphere1"),
        ("torus.grid", '  CreatePrim "Torus", "NurbsSurface"\n  CreatePrim "Grid", "NurbsSurface"\n  Translate "grid", 0, 0.5, 0, siRelative, siView, siObj, siXYZ\n', "torus;grid"),
        ("grid.sphere.order", '  CreatePrim "Sphere", "NurbsSurface"\n  CreatePrim "Grid", "NurbsSurface"\n  Translate "grid", 0, 1, 0, siRelative, siView, siObj, siXYZ\n', "grid;sphere")]:
    genop(f"intersect.{nm}", "SrfIntersect", "NurbsCurve", [cs], setup)

# =====================================================================================================================================
# z. last: input forms on component types that crashed once (curve isopnt) or never ran, and rig scripts whose arguments are not certain.
# Kept to the end of the batch so that a crash cannot hide the tests above.
for nm, comp in [("isolineu", "grid.isolineu[0.3]"), ("isolinev", "grid.isolinev[0.3]")]:
    topo(f"zsrf.InsertKnotCurve.{nm}", NGRID, "InsertSrfKnot", comp)
    topo(f"zsrf.Snip.{nm}", NGRID + "  n0 = ActiveSceneRoot.Children.Count\n", "Snip", comp.replace("0.3", "0.5"), extra='''
  s = s & NEWGEO27(n0)''')
topo("zsrf.ExtendToCurve.knotcrvu", '''
  Set o = CreatePrim("Grid", "NurbsSurface")
  CreatePrim "Arc", "NurbsCurve"
  Rotate "arc", 90, 0, 0, siRelative, siLocal, siObj, siXYZ
  Translate "arc", -2, 0, -8, siRelative, siView, siObj, siXYZ
''', "ExtendSrfToCrv", "grid.knotcrvu[0];arc")
topo("zcrv.ShiftU.isopnt", CIRCLE, "CrvShift", "circle.isopnt[0.25]")
topo("zcrv.ShiftU.knot", CIRCLE, "CrvShift", "circle.knot[4]")
topo("zcrv.ShiftU.object", CIRCLE, "CrvShift", "circle", sweep=True)
V("zprim.StandIn", '''
  n0 = ActiveSceneRoot.Children.Count
  GetPrim "StandIn", "standin10"
  s = s & ERRS("GetPrim")
  If ActiveSceneRoot.Children.Count = n0 Then s = s & RUN27("StandIn")
  s = s & " count " & n0 & "->" & ActiveSceneRoot.Children.Count
  Set o = LASTOBJ()
  s = s & " last=" & o.Name & ":" & o.Type & " " & POS(o)
  s = s & PARAMS(o.ActivePrimitive)
''')
V("zprim.GeoShader", '''
  n0 = ActiveSceneRoot.Children.Count
  GetPrim "GeoShader"
  s = s & ERRS("GetPrim GeoShader")
  If ActiveSceneRoot.Children.Count = n0 Then
    GetPrim "CustomPrimitive"
    s = s & ERRS("GetPrim CustomPrimitive")
  End If
  If ActiveSceneRoot.Children.Count = n0 Then s = s & RUN27("GeoShader")
  s = s & " count " & n0 & "->" & ActiveSceneRoot.Children.Count
  Set o = LASTOBJ()
  s = s & " last=" & o.Name & ":" & o.Type & " " & POS(o)
  s = s & PARAMS(o.ActivePrimitive)
''')
V("zskel.StoreApplySkeletonPose", CHAIN3 + '''
  Set a = StoreAction(ActiveSceneRoot, "bone,bone1,bone2", 2, "pose10", False, 1, 1)
  s = s & ERRS("StoreAction")
  s = s & " stored=" & TypeName(a)
  Rotate "bone", 0, 0, 40, siRelative, siLocal, siObj, siXYZ
  s = s & " rotated:" & KIDS27(rt)
  ApplyAction a
  s = s & ERRS("ApplyAction")
  s = s & " applied:" & KIDS27(rt)
''')
V("zskel.CreateSpine", '''
  Set o = GetPrim("Null", "hip")
  Set o2 = GetPrim("Null", "chest")
  Translate "chest", 0, 6, 0, siAbsolute, siView, siObj, siXYZ
  n0 = ActiveSceneRoot.FindChildren().Count
  CreateSpine "hip", "chest", 4, False, False
  s = s & ERRS("CreateSpine")
  s = s & " count " & n0 & "->" & ActiveSceneRoot.FindChildren().Count
  s = s & SCN27()
''')
V("zskel.MakeTail", '''
  Set a = CreateObject("XSI.Collection")
  For Each x In Array(Array(0, 0, 0), Array(0, -2, -2), Array(0, -3, -5))
    Set o = GetPrim("Null")
    Translate o.Name, x(0), x(1), x(2), siAbsolute, siView, siObj, siXYZ
    a.Add o
  Next
  n0 = ActiveSceneRoot.FindChildren().Count
  Set o2 = MakeTail(, a, 5)
  s = s & ERRS("MakeTail")
  s = s & " count " & n0 & "->" & ActiveSceneRoot.FindChildren().Count
  s = s & SCN27()
''')

if _STANDALONE10:
    import os, collections
    d = os.path.dirname(os.path.abspath(__file__))
    open(os.path.join(d, 'tests10.txt'), 'w', newline='\r\n').write(''.join("'=== %s\n%s" % (n, b) for n, b in tests))
    open(os.path.join(d, 'helpers10.txt'), 'w', newline='\r\n').write(HELP)
    print(len(tests), 'tests', collections.Counter(n.split('.')[1] for n, _ in tests))
