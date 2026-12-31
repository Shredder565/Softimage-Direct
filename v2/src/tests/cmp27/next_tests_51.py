# Next Softimage tests (workspace a51), batch for round 51: the questions left open by the m16 measurements (golden/softimage-results16.txt).
# Exec'd with T(name, body) and HELP in the namespace (cd /home/claude/probe && python3 genx.py /home/claude/work/a51/next_tests_51.py 19).
# Rules kept: every test starts with NewScene , False and On Error Resume Next and ends with ERRS("end"); each printed piece is its own
# statement; no variable named t; no modal dialogs, pick sessions or tools; no isoline / isopnt component names; no ContinuityManager,
# InsertNurbsCrvKnot, Instantiate or marking sets. Helpers used (all from earlier batches): R GEO PARAMS ERRS LASTOBJ KIDS27 CRV27 SRF46 OP46
# PAR46 FCK16 CLS10 UV10 POS. One new helper: PTS51 (every point of an object's geometry, no polygon list).
if __name__ == "__main__":
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    HELP = ''

HELP += r'''
Function PTS51(o)
  Dim s, p, i, pp
  s = " pts51["
  On Error Resume Next
  pp = o.ActivePrimitive.Geometry.Points.PositionArray
  For i = 0 To UBound(pp, 2)
    s = s & R(pp(0, i)) & "," & R(pp(1, i)) & "," & R(pp(2, i)) & ";"
  Next
  Err.Clear
  PTS51 = s & "]"
End Function
'''

H = '''  NewScene , False
  Dim o, o2, o3, ops, op, s, x, v, f, src, k, rt
  On Error Resume Next
  s = ""
'''
END = '\n  T = s & ERRS("end")'
def V(name, body): T("m51." + name, H + body.strip("\n") + END)

# 1. Wave: the operator's own ampl setting (m16.wave.grid.opampl1 printed a full wave at frame 1 only), the envelope (rise over 10 frames or over
#    10% of the span: End changed to 1.6667 s), the planar band width (wave object scaled 2 in Z), and frames past the span.
WAVE = '''
  Set o = CreatePrim("Grid", "MeshSurface")
  Set o2 = GetPrim("Wave")
  Set ops = ApplyOp("Wave", "grid;" & o2.Name, 3, siPersistentOperation)
  Set op = OP46(o)
'''
for nm, setup, frames in [("opampl.half", '  SetValue op.FullName & ".ampl", 0.5\n', (1, 3, 6, 11)),
                          ("opampl.one.frames", '  SetValue op.FullName & ".ampl", 1\n', (1, 2, 4, 6)),
                          ("end.half", '  SetValue op.FullName & ".End", 1.6667\n', (3, 6, 11, 21, 51, 60)),
                          ("start.10", '  SetValue op.FullName & ".Startoffset", 0.3333\n', (6, 11, 16, 21, 31)),
                          ("type1.scaledz", '  o2.ActivePrimitive.Parameters("type").Value = 1\n  Scale o2.Name, 1, 1, 2, siAbsolute, siLocal, siObj, siXYZ\n', (11,)),
                          ("late", '', (95, 100, 101, 110))]:
    V("wave." + nm, WAVE + setup + '''  s = s & ERRS("setup") & PAR46(o)
''' + ''.join(f'''  SetValue "PlayControl.Current", {fr}
  s = s & " frame{fr}:" & PTS51(o)
''' for fr in frames))

# 2. Volume deform: the plain SphereVolume's reach (points of a grid at distances 0..4 from the volume; volume moved by 1 after ApplyOp), and a
#    scaled volume primitive (Scale 3 before ApplyOp).
for nm, setup in [("reach", ""), ("reach.scaled3", '  Scale o2.Name, 3, 3, 3, siAbsolute, siLocal, siObj, siXYZ\n')]:
    V("vol." + nm, '''
  Set o = CreatePrim("Grid", "MeshSurface")
  Set o2 = GetPrim("SphereVolume")
''' + setup + '''  Set ops = ApplyOp("PropVolume", "grid;" & o2.Name, 3, siPersistentOperation)
  s = s & ERRS("apply") & PAR46(o) & " " & POS(o2)
  Translate o2.Name, 0, 1, 0, siRelative, siView, siObj, siXYZ
  s = s & ERRS("move") & " moved:" & PTS51(o)
''')

# 3. Curve Reparameterize on the moved arc: print the control points after the move (m16.crv.reparam.arc printed knots only)
V("crv.reparam.arc.points", '''
  Set o = CreatePrim("Arc", "NurbsCurve")
  Translate "arc.pnt[3,4,5]", 0, 2, 0, siRelative, siLocal, siObj, siXYZ
  s = s & " before:" & GEO(o) & CRV27(o)
  ApplyTopoOp "CrvReparam", "arc"
  Set op = OP46(o)
  op.Parameters("reparam").Value = 2
  s = s & " <<reparam=2>>" & CRV27(o)
''')

# 4. Surface Open/Close with the operator's own defaults (closeu=False closev=False), as the menu applies it
for nm, prim in [("grid", "Grid"), ("cylinder", "Cylinder")]:
    V(f"srf.openclose.default.{nm}", f'''
  Set o = CreatePrim("{prim}", "NurbsSurface")
  s = s & " before:" & SRF46(o)
  ApplyTopoOp "SrfOpenClose", "{prim.lower()}"
  s = s & ERRS("apply") & PAR46(o) & " after:" & SRF46(o)
''')

# 5. Store Skeleton Pose (mode 4) on the chain root and on the effector, as the menu entry would pass a selected chain element
CHAIN = '''
  Set rt = Create2DSkeleton(0, 0, 0, 3, 4, 0, 0, 0, 1, 0)
  AppendBone rt.Effector, 6, 4, 0
'''
for nm, inp in [("root", "root"), ("eff", "eff"), ("bones", "bone,bone1")]:
    V(f"skel.storepose4.{nm}", CHAIN + f'''
  Set src = Nothing
  Set src = StoreAction(ActiveSceneRoot, "{inp}", 4, "pose51", False)
  s = s & ERRS("store") & " src=" & TypeName(src)
  For Each x In ActiveSceneRoot.Sources
    s = s & " " & x.Name & ":" & x.Type & " items=" & x.SourceItems.Count
    For Each k In x.SourceItems
      s = s & " " & k.Target
    Next
  Next
''')

# 6. Unique UVs on a single quad (a grid with one polygon) and on a 2 x 1 strip: the island size and gap rule
for nm, su, sv in [("quad", 1, 1), ("strip2", 2, 1)]:
    V(f"prop.uniqueuv.{nm}", f'''
  Set o = CreatePrim("Grid", "MeshSurface")
  SetValue "grid.polymsh.geom.subdivu", {su}
  SetValue "grid.polymsh.geom.subdivv", {sv}
  CreateProjection "grid", siTxtUniqueUV, siTxtDefaultSpherical, "Texture_Support", "Texture_Projection"
  s = s & ERRS("projection") & CLS10(o) & UV10(o)
''')
