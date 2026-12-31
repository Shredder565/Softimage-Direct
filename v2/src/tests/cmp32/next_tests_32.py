# Next Softimage tests for workspace a32 (Model ledger RECORDED-ONLY entries built in engine32.js; none of them measured yet).
# Style of /home/claude/probe/gen3.py and /home/claude/work/a27/next_tests_27.py: exec this file with T(name, body) and HELP in the namespace;
# it appends its own helpers (all named ...32; no existing helper name is redefined) to HELP. Helpers used from helpers5.txt: R, GEO, PARAMS,
# POS, LPOS, ERRS, SWEEP.
# Every test starts with a fresh scene, passes every input explicitly (no pick session, no dialog, no menu command by name) and runs with
# On Error Resume Next; each failed step is recorded as " [step failed: ...]" (ERRS), so one refused call does not lose the rest of the line.
# Names start with "m32.".
# Result pieces: GEO(...) as usual; " hard[...] crease[...]" edges (index=pointA-pointB) and points flagged; " cls[...]" every cluster of the
# object (name:type:element count{properties}); " kids[...]" children (name:type, global and local transform); " sel[...]" selection.
# Run on its own (python3 next_tests_32.py) it writes tests32.txt / helpers32.txt next to itself, using helpers5.txt.
_STANDALONE32 = __name__ == "__main__" and "T" not in globals()
if _STANDALONE32:
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    HELP = open('/home/claude/probe/helpers5.txt').read().replace('\r', '')

HELP += r'''
Function HARD32(o)
  Dim e, s, v, p, h
  s = " hard["
  On Error Resume Next
  For Each e In o.ActivePrimitive.Geometry.Edges
    h = False
    h = e.IsHard
    If h = True Then
      v = e.Vertices
      s = s & e.Index & "=" & v(0).Index & "-" & v(1).Index & ","
    End If
    Err.Clear
  Next
  s = s & "] hardpnt["
  For Each p In o.ActivePrimitive.Geometry.Vertices
    h = False
    h = p.IsHard
    If h = True Then s = s & p.Index & ","
    Err.Clear
  Next
  s = s & "] crease["
  For Each e In o.ActivePrimitive.Geometry.Edges
    h = 0
    h = e.Crease
    If h > 0 Then
      v = e.Vertices
      s = s & e.Index & "=" & v(0).Index & "-" & v(1).Index & ":" & R(e.Crease) & ","
    End If
    Err.Clear
  Next
  s = s & "] pntcrease["
  For Each p In o.ActivePrimitive.Geometry.Vertices
    h = 0
    h = p.Crease
    If h > 0 Then s = s & p.Index & ":" & R(h) & ","
    Err.Clear
  Next
  HARD32 = s & "]"
End Function
Function CLS32(o)
  Dim c, p, s
  s = " cls["
  On Error Resume Next
  For Each c In o.ActivePrimitive.Geometry.Clusters
    s = s & c.Name & ":" & c.Type & ":" & c.Elements.Count & "{"
    For Each p In c.Properties
      s = s & p.Name & "/" & p.Type & ";"
    Next
    s = s & "};"
    Err.Clear
  Next
  s = s & "] props["
  For Each p In o.Properties
    s = s & p.Name & "/" & p.Type & ";"
  Next
  CLS32 = s & "]"
End Function
Function KIDS32(o)
  Dim c, s
  s = " kids["
  On Error Resume Next
  For Each c In o.Children
    s = s & c.Name & ":" & c.Type & " " & POS(c) & LPOS(c) & ";"
    Err.Clear
  Next
  KIDS32 = s & "]"
End Function
Function SEL32()
  Dim x, s
  s = " sel["
  On Error Resume Next
  For Each x In Selection
    s = s & x.FullName & ";"
  Next
  SEL32 = s & "]"
End Function
Function NEWGEN32(n0)
  Dim c, i, s
  s = ""
  i = 0
  On Error Resume Next
  For Each c In ActiveSceneRoot.Children
    i = i + 1
    If i > n0 Then s = s & " NEW " & c.Name & ":" & c.Type & " " & GEO(c)
    Err.Clear
  Next
  NEWGEN32 = s
End Function
Function CREASESET32(op, v)
  Dim p, s, h
  s = ""
  On Error Resume Next
  For Each p In op.Parameters
    h = 0
    h = InStr(LCase(p.ScriptName), "crease")
    If h > 0 Then
      p.Value = v
      s = s & " set " & p.ScriptName & "=" & CStr(v)
    End If
    Err.Clear
  Next
  CREASESET32 = s
End Function
'''

HEAD32 = '''
  NewScene , False
  Dim o, o2, ops, op, s, n0, x
  On Error Resume Next
  s = ""
'''
def V32(name, body):
    T("m32." + name, HEAD32 + body.strip("\n") + '\n  T = s & ERRS("end")\n')

# ---------------------------------------------------------------- Mark Hard Edge/Vertex, Set Edge/Vertex Crease Value: effect on subdivision
for comps in ["edge[0,1]", "edge[0,1,2]", "pnt[0]", "pnt[0,1,2,3]"]:
    tag = comps.replace('[', '.').replace(']', '').replace(',', '_')
    V32(f"hard.{tag}.localsubdiv", f'''
  Set o = CreatePrim("Cube", "MeshSurface")
  Set ops = ApplyOp("MarkHardEdgeVertex", "cube.{comps}")
  s = s & ERRS("mark") & HARD32(o)
  Set ops = ApplyTopoOp("MeshLocalSubdivision", "cube.poly[0-5]")
  s = s & ERRS("subdivide") & " result: " & GEO(o) & HARD32(o)
''')
    V32(f"hard.{tag}.meshsubdivide", f'''
  Set o = CreatePrim("Cube", "MeshSurface")
  Set ops = ApplyOp("MarkHardEdgeVertex", "cube.{comps}")
  s = s & ERRS("mark")
  n0 = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("MeshSubdivide", "MeshSurface", "cube", 3, siPersistentOperation, siKeepGenOpInputs)
  s = s & ERRS("generate") & NEWGEN32(n0) & PARAMS(ops(0))
''')
V32("hard.grid.edge.localsubdiv", '''
  Set o = CreatePrim("Grid", "MeshSurface")
  Set ops = ApplyOp("MarkHardEdgeVertex", "grid.edge[20,21,22,23]")
  s = s & ERRS("mark") & HARD32(o)
  Set ops = ApplyTopoOp("MeshLocalSubdivision", "grid.poly[0-63]")
  s = s & ERRS("subdivide") & " result: " & GEO(o) & HARD32(o)
''')
for comps in ["edge[0,1]", "pnt[0]"]:
    tag = comps.replace('[', '.').replace(']', '').replace(',', '_')
    for val in ["0.5", "1", "2"]:
        V32(f"crease.{tag}.v{val.replace('.', 'p')}.localsubdiv2", f'''
  Set o = CreatePrim("Cube", "MeshSurface")
  Set ops = ApplyOp("SetEdgeCreaseValueOp", "cube.{comps}")
  s = s & ERRS("crease") & PARAMS(ops(0)) & CREASESET32(ops(0), {val}) & HARD32(o)
  Set ops = ApplyTopoOp("MeshLocalSubdivision", "cube.poly[0-5]")
  s = s & ERRS("subdivide")
  SetValue ops(0).FullName & ".subdivisionlevel", 2
  s = s & ERRS("level2") & " result: " & GEO(o) & HARD32(o)
''')

# ---------------------------------------------------------------- Weight Map, Symmetry Map, Color At Vertices Map: clusters and properties
V32("wmap.object", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  CreateWeightMap "WeightMap", "cube", "Weight_Map", "Weight Map Property", False
  s = s & ERRS("CreateWeightMap") & CLS32(o) & SEL32()
  CreateWeightMap "WeightMap", "cube", "Weight_Map", "Weight Map Property", False
  s = s & ERRS("again") & " again:" & CLS32(o)
''')
V32("wmap.object.defaultname", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  CreateWeightMap "WeightMap", "cube"
  s = s & ERRS("CreateWeightMap") & CLS32(o) & SEL32()
''')
V32("wmap.points", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  CreateWeightMap "WeightMap", "cube.pnt[1,2]", "Weight_Map", "Weight Map Property", False
  s = s & ERRS("CreateWeightMap") & CLS32(o) & SEL32()
  CreateWeightMap "WeightMap", "cube.pnt[3]", "Weight_Map", "Weight Map Property", False
  s = s & ERRS("again") & " again:" & CLS32(o)
''')
V32("wmap.edges", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  CreateWeightMap "WeightMap", "cube.edge[1,2]", "Weight_Map", "Weight Map Property", False
  s = s & ERRS("CreateWeightMap") & CLS32(o)
''')
V32("wmap.curve", '''
  Set o = CreatePrim("Circle", "NurbsCurve")
  CreateWeightMap "WeightMap", "circle", "Weight_Map", "Weight Map Property", False
  s = s & ERRS("CreateWeightMap") & CLS32(o)
''')
V32("symmap.object", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  Set x = CreateSymmetryMap("SymmetryMap", "cube", "Symmetry Map", "Symmetry Map Property")
  s = s & ERRS("CreateSymmetryMap") & CLS32(o) & SEL32()
  For Each op In o.ActivePrimitive.ConstructionHistory
    s = s & " op " & op.Type & PARAMS(op)
  Next
''')
V32("symmap.points", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  Set x = CreateSymmetryMap("SymmetryMap", "cube.pnt[0,1]", "Symmetry Map", "Symmetry Map Property")
  s = s & ERRS("CreateSymmetryMap") & CLS32(o)
''')
V32("vcolor.object", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  CreateVertexColorSupport , "Vertex_Color", "cube"
  s = s & ERRS("CreateVertexColorSupport") & CLS32(o) & SEL32()
  CreateVertexColorSupport , "Vertex_Color", "cube"
  s = s & ERRS("again") & " again:" & CLS32(o)
''')

# ---------------------------------------------------------------- texture projections: properties and the Texture_Support child
for ty in ["siTxtUV", "siTxtPlanarXY", "siTxtPlanarYZ", "siTxtPlanarXZ", "siTxtCylindrical", "siTxtSpherical", "siTxtSpatial", "siTxtCubic", "siTxtUniqueUV"]:
    for prim, setup in [("cube", '  Set o = CreatePrim("Cube", "MeshSurface")\n'),
                        ("cylinder", '  Set o = CreatePrim("Cylinder", "MeshSurface")\n  Translate "cylinder.pnt[*]", 1, 2, 3, siRelative, siLocal, siObj, siXYZ\n'),
                        ("grid", '  Set o = CreatePrim("Grid", "MeshSurface")\n')]:
        if prim == "grid" and ty not in ("siTxtPlanarXY", "siTxtPlanarXZ", "siTxtSpherical"): continue
        V32(f"proj.{ty[5:]}.{prim}", f'''
{setup}  CreateProjection "{prim}", {ty}, siTxtDefaultSpherical, "Texture_Support", "Texture_Projection"
  s = s & ERRS("CreateProjection") & CLS32(o) & KIDS32(o) & SEL32()
''')
V32("proj.twice.cube", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  CreateProjection "cube", siTxtPlanarXY, siTxtDefaultSpherical, "Texture_Support", "Texture_Projection"
  CreateProjection "cube", siTxtPlanarXZ, siTxtDefaultSpherical, "Texture_Support", "Texture_Projection"
  s = s & ERRS("CreateProjection") & CLS32(o) & KIDS32(o)
''')
V32("proj.transformed.cube", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  Translate "cube", 5, 0, 0, siRelative, siView, siObj, siXYZ
  Rotate "cube", 0, 30, 0, siRelative, siLocal, siObj, siXYZ
  CreateProjection "cube", siTxtPlanarXY, siTxtDefaultSpherical, "Texture_Support", "Texture_Projection"
  s = s & ERRS("CreateProjection") & KIDS32(o)
''')
for ty in ["siTxtPlanarXY", "siTxtCylindrical", "siTxtUV"]:
    V32(f"tmap.{ty[5:]}.cube", f'''
  Set o = CreatePrim("Cube", "MeshSurface")
  Create2DMapWithProjection "cube", {ty}
  s = s & ERRS("Create2DMapWithProjection") & CLS32(o) & KIDS32(o) & SEL32()
''')
V32("proj.bboxcns.cube", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  CreateProjection "cube", siTxtPlanarXY, siTxtDefaultSpherical, "Texture_Support", "Texture_Projection"
  s = s & ERRS("CreateProjection") & KIDS32(o)
  Set ops = ApplyOp("BBoxCns", "Texture_Support;cube", 3, siPersistentOperation)
  s = s & ERRS("BBoxCns") & KIDS32(o)
  Scale "cube.pnt[*]", 2, 1, 1, siRelative, siLocal, siObj, siXYZ
  s = s & ERRS("scale points") & " after:" & KIDS32(o)
''')

# ---------------------------------------------------------------- Quadrangulate keeps hard edges (its setting Preserve Hard Edges, on by default)
for pres in ["True", "False"]:
    V32(f"quad.hardedge.preserve{pres}", f'''
  Set o = CreatePrim("Sphere", "MeshSurface")
  Set ops = ApplyOp("MarkHardEdgeVertex", "sphere.edge[1,84]")
  s = s & ERRS("mark") & HARD32(o)
  Set ops = ApplyTopoOp("Quadrangulate", "sphere")
  s = s & ERRS("quadrangulate")
  SetValue ops(0).FullName & ".preservehardedge", {pres}
  s = s & ERRS("set") & " result: " & GEO(o) & HARD32(o)
''')

if _STANDALONE32:
    import os
    d = os.path.dirname(os.path.abspath(__file__))
    open(os.path.join(d, 'tests32.txt'), 'w').write(''.join("'=== %s\n%s" % (n, b) for n, b in tests))
    open(os.path.join(d, 'helpers32.txt'), 'w').write(HELP)
    print(len(tests), 'tests')
