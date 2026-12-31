# Next Softimage tests (workspace a63). Names start with "m63.", new helpers end in 63. Every point / UV is printed.
# Why:
#  - by Spine: applying it changed nothing (m27.deform2.bySpine); what a CHANGE of the spine curve does was never measured (falloff over Radius,
#    frame carried along the curve, object move vs point move).
#  - by Cage: the two m10 cases moved / scaled the cage with siLocal component references whose frame is not printed (the scaled cage came out
#    stretched along the XZ diagonal); here the cage moves are made in global space and the cage points are printed too.
#  - Wave: with Startoffset 0.3333 the envelope fits the default curve moved 1/11 frame earlier (engine63 uses (a-1)/99, a fit to that one value);
#    other start / end values decide the rule.
#  - Unique UVs (polymesh): one quad 8 x 8 -> island 0.665 at 0.0044; 2 x 1 strip -> two 0.665 x 0.3325 pieces stacked; cube -> 6 tiles of 0.2881 in
#    3 x 2. Sizes, aspect and counts below show the scale / margin / gap / layout rule; the grid's points and polygons are printed with each.
#  - by Surface: is the rest shape the surface as created or the top of its stack when applied (move a point, freeze the grid, then apply)?
#  - Chain Preferred Axis on the first bone of a 3-bone chain and after a move of the effector (does the swivel persist?).
#  - Create Chain from Curve on a 3D curve (spiral), and the points of the <curve>_crv copy with UseCns True.
#  - NURBS sample count of a UV texture map on a NURBS sphere (spans x 3 + 1 per open direction in engine63; closed U not measured).
if __name__ == "__main__":
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    HELP = ''
H63 = '  NewScene , False\n  Dim o, o2, o3, ops, op, x, s, c, rt, nl\n  On Error Resume Next\n  s = ""\n'
HELP += '''
Function UVALL63(o)
  Dim c, p, s, a, i
  s = " uvall63["
  On Error Resume Next
  For Each c In o.ActivePrimitive.Geometry.Clusters
    For Each p In c.Properties
      If LCase(p.Type) = "uvspace" Then
        a = Empty
        a = p.Elements.Array
        s = s & p.Name & "="
        If IsArray(a) Then
          For i = 0 To UBound(a, 2)
            s = s & R(a(0, i)) & "," & R(a(1, i)) & ";"
          Next
        End If
        s = s & " "
      End If
      Err.Clear
    Next
  Next
  UVALL63 = s & "]"
End Function
Function POLYS63(o)
  Dim s, p, v
  s = " polys63["
  On Error Resume Next
  For Each p In o.ActivePrimitive.Geometry.Polygons
    For Each v In p.Points
      s = s & v.Index & ","
    Next
    s = s & ";"
  Next
  Err.Clear
  POLYS63 = s & "]"
End Function
'''
# ---------------------------------------------------------------- 1. by Spine: the spine changes after the operator is applied
SPINE = '  Set o = CreatePrim("Sphere", "MeshSurface")\n  Set o2 = CreatePrim("Arc", "NurbsCurve")\n  Set ops = ApplyDeformBySpine("sphere;arc")\n  s = s & ERRS("apply")\n'
for tag, setup, move in [('objmove', '', 'Translate "arc", 1, 0, 0, siRelative, siGlobal, siObj, siXYZ'),
                         ('pntmove', '', 'Translate "arc.pnt[18]", 0, 2, 0, siRelative, siGlobal, siObj, siXYZ'),
                         ('pntmove.r4', '  SetValue ops(0).FullName & ".radius", 4\n', 'Translate "arc.pnt[18]", 0, 2, 0, siRelative, siGlobal, siObj, siXYZ'),
                         ('rotate', '', 'Rotate "arc", 0, 0, 30, siRelative, siGlobal, siObj, siXYZ')]:
    T('m63.spine.' + tag, H63 + SPINE + setup + '  ' + move + '''
  s = s & ERRS("move") & " sphere:" & GEO(o) & PAR46(o) & " arc:" & PTS51(o2)
  T = s & ERRS("end")''')
# ---------------------------------------------------------------- 2. by Cage: cage moved in global space; cage points printed
CAGE = '  Set o = CreatePrim("Sphere", "MeshSurface")\n  Set o2 = CreatePrim("Cube", "MeshSurface")\n  Scale "cube", 1.5, 1.5, 1.5, siRelative, siLocal, siObj, siXYZ\n  Set ops = ApplyDeformByCage("sphere;cube")\n  s = s & ERRS("apply")\n'
for tag, move in [('objmove', 'Translate "cube", 2, 0, 0, siRelative, siGlobal, siObj, siXYZ'),
                  ('allpnt', 'Translate "cube.pnt[*]", 2, 0, 0, siRelative, siGlobal, siObj, siXYZ'),
                  ('pnt7.x', 'Translate "cube.pnt[7]", 3, 0, 0, siRelative, siGlobal, siObj, siXYZ'),
                  ('pnt7.y', 'Translate "cube.pnt[7]", 0, 3, 0, siRelative, siGlobal, siObj, siXYZ'),
                  ('pnt0.xyz', 'Translate "cube.pnt[0]", -2, -2, -2, siRelative, siGlobal, siObj, siXYZ'),
                  ('scalex.global', 'Scale "cube.pnt[*]", 2, 1, 1, siRelative, siGlobal, siObj, siXYZ')]:
    T('m63.cage.' + tag, H63 + CAGE + '  ' + move + '''
  s = s & ERRS("move") & " sphere:" & GEO(o) & " cage:" & PTS51(o2) & PAR46(o)
  T = s & ERRS("end")''')
# the m10 cases again, now printing the cage points (their siLocal component frames were not printed)
for tag, move in [('m10moved', 'Translate "cube.pnt[7]", 3, 3, 3, siRelative, siLocal, siObj, siXYZ'),
                  ('m10scaled', 'Scale "cube.pnt[*]", 2, 1, 1, siRelative, siLocal, siObj, siXYZ')]:
    T('m63.cage.' + tag, H63 + CAGE + '  ' + move + '''
  s = s & ERRS("move") & " cage:" & PTS51(o2) & " sphere:" & PTS51(o)
  T = s & ERRS("end")''')
# a cage around a small grid: how far each point follows one moved cage corner (falloff / strength)
for tag, par in [('falloff.default', ''), ('strength2', '  SetValue OP46(o).FullName & ".strength", 2\n'), ('falloff3', '  SetValue OP46(o).FullName & ".falloff", 3\n')]:
    T('m63.cage.grid.' + tag, H63 + '''  Set o = CreatePrim("Grid", "MeshSurface")
  SetValue "grid.polymsh.geom.subdivu", 4
  SetValue "grid.polymsh.geom.subdivv", 4
  Set o2 = CreatePrim("Cube", "MeshSurface")
  Scale "cube", 1.25, 1.25, 1.25, siRelative, siLocal, siObj, siXYZ
  Set ops = ApplyDeformByCage("grid;cube")
  s = s & ERRS("apply")
''' + par + '''  Translate "cube.pnt[7]", 0, 2, 0, siRelative, siGlobal, siObj, siXYZ
  s = s & ERRS("move") & PAR46(o) & " cage:" & PTS51(o2) & " grid:" & PTS51(o)
  T = s & ERRS("end")''')
# ---------------------------------------------------------------- 3. Wave envelope: other start / end values
for tag, st, en, frames in [('st5', 0.1667, None, [5, 6, 7, 9, 12, 15, 20, 40, 80, 100, 101]),
                            ('st20', 0.6667, None, [20, 21, 23, 26, 30, 35, 50, 80, 100, 101]),
                            ('st10.end50', 0.3333, 1.6667, [10, 11, 13, 15, 20, 30, 45, 50, 51]),
                            ('st10.end5', 0.3333, 5, [10, 11, 15, 20, 30, 60, 100, 140, 151])]:
    T('m63.wave.' + tag, H63 + '''  Set o = CreatePrim("Grid", "MeshSurface")
  Set o2 = GetPrim("Wave")
  Set ops = ApplyOp("Wave", "grid;" & o2.Name, 3, siPersistentOperation)
  Set op = OP46(o)
  SetValue op.FullName & ".Startoffset", %s
''' % st + ('  SetValue op.FullName & ".End", %s\n' % en if en else '') + '  s = s & ERRS("setup") & PAR46(o)\n' +
      ''.join('  SetValue "PlayControl.Current", %d\n  s = s & " frame%d:" & PTS51(o)\n' % (f, f) for f in frames) + '  T = s & ERRS("end")')
# ---------------------------------------------------------------- 4. Unique UVs (polymesh): sizes, aspect, counts
for tag, ul, vl, su, sv in [('q4', 4, 4, 1, 1), ('q16', 16, 16, 1, 1), ('r8x4', 8, 4, 1, 1), ('r4x8', 4, 8, 1, 1), ('s3x1', 8, 8, 3, 1),
                            ('s1x2', 8, 8, 1, 2), ('g2x2', 8, 8, 2, 2), ('g3x3', 8, 8, 3, 3), ('g4x1', 8, 2, 4, 1)]:
    T('m63.uuv.grid.' + tag, H63 + '''  Set o = CreatePrim("Grid", "MeshSurface")
  SetValue "grid.polymsh.geom.ulength", %s
  SetValue "grid.polymsh.geom.vlength", %s
  SetValue "grid.polymsh.geom.subdivu", %s
  SetValue "grid.polymsh.geom.subdivv", %s
  CreateProjection "grid", siTxtUniqueUV, siTxtDefaultSpherical, "Texture_Support", "Texture_Projection"
  s = s & ERRS("projection") & " " & GEO(o) & POLYS63(o) & CLS10(o) & UVALL63(o)
  T = s & ERRS("end")''' % (ul, vl, su, sv))
for tag, prim, extra in [('cube4', 'Cube', '  SetValue "cube.polymsh.geom.length", 4\n'), ('cube.scaled', 'Cube', '  Scale "cube", 2, 1, 1, siRelative, siLocal, siObj, siXYZ\n'),
                         ('cylinder', 'Cylinder', ''), ('sphere', 'Sphere', '')]:
    T('m63.uuv.' + tag, H63 + '  Set o = CreatePrim("%s", "MeshSurface")\n' % prim + extra + '''  CreateProjection o.Name, siTxtUniqueUV, siTxtDefaultSpherical, "Texture_Support", "Texture_Projection"
  s = s & ERRS("projection") & " " & GEO(o) & POLYS63(o) & CLS10(o) & UVALL63(o)
  T = s & ERRS("end")''')
# ---------------------------------------------------------------- 5. by Surface: rest shape after a freeze
for tag, frz in [('moved.frozen', '  FreezeObj "grid"\n'), ('moved.after', '')]:
    T('m63.srfdef.' + tag, H63 + '''  Set o = CreatePrim("Sphere", "MeshSurface")
  Set o2 = CreatePrim("Grid", "NurbsSurface")
''' + ('  Translate "grid.pnt[40]", 0, 3, 0, siRelative, siGlobal, siObj, siXYZ\n' + frz if tag == 'moved.frozen' else '') + '''  Set ops = ApplyOp("SrfDeform", "sphere;grid", 3, siPersistentOperation)
''' + ('  Translate "grid.pnt[40]", 0, 3, 0, siRelative, siGlobal, siObj, siXYZ\n' if tag == 'moved.after' else '') + '''  s = s & ERRS("apply") & " sphere:" & GEO(o) & " grid:" & PTS51(o2)
  T = s & ERRS("end")''')
# ---------------------------------------------------------------- 6. Chain Preferred Axis: first bone; then a move of the effector
CH = '''  Set rt = Create2DSkeleton(0, 0, 0, 3, 4, 0, 0, 0, 1, 0)
  AppendBone rt.Effector, 6, 4, 0
  AppendBone rt.Effector, 8, 6, 0
  GetPrim "Null"
  Translate "null", 2, 3, 4, siAbsolute, siView, siObj, siXYZ
'''
T('m63.prefaxis.first', H63 + CH + '''  Set ops = ApplyOp("SkeletonPrefAxis", "bone;null", 3, siPersistentOperation)
  s = s & ERRS("SkeletonPrefAxis") & KIDS27(rt) & JOINT("bone") & JOINT("bone1") & JOINT("bone2")
  T = s & ERRS("end")''')
T('m63.prefaxis.bone1.moveeff', H63 + CH + '''  Set ops = ApplyOp("SkeletonPrefAxis", "bone1;null", 3, siPersistentOperation)
  s = s & ERRS("SkeletonPrefAxis") & " before:" & KIDS27(rt)
  Translate "eff", 7, 4, 1, siAbsolute, siGlobal, siObj, siXYZ
  s = s & ERRS("move") & " after:" & KIDS27(rt)
  T = s & ERRS("end")''')
T('m63.prefaxis.bone1.movenull', H63 + CH + '''  Set ops = ApplyOp("SkeletonPrefAxis", "bone1;null", 3, siPersistentOperation)
  Translate "null", 2, -3, 4, siAbsolute, siGlobal, siObj, siXYZ
  s = s & ERRS("move") & KIDS27(rt)
  T = s & ERRS("end")''')
# ---------------------------------------------------------------- 7. Create Chain from Curve: a 3D curve, the _crv copy
T('m63.chaincrv.spiral4', H63 + '''  Set o = CreatePrim("Spiral", "NurbsCurve")
  CreateChainfromCurve o.Name, 4, False
  s = s & ERRS("CreateChainfromCurve") & SCN27()
  T = s & ERRS("end")''')
T('m63.chaincrv.arc3cns.crv', H63 + '''  Set o = CreatePrim("Arc", "NurbsCurve")
  CreateChainfromCurve "arc", 3, True
  s = s & ERRS("CreateChainfromCurve")
  Set o2 = Dictionary.GetObject("arc_crv")
  s = s & " arc_crv:" & PTS51(o2) & " hist:" & HIST27(o2)
  Translate "arc.pnt[18]", 0, 2, 0, siRelative, siGlobal, siObj, siXYZ
  s = s & ERRS("move") & " moved:" & SCN27()
  T = s & ERRS("end")''')
T('m63.chaincrv.arc1', H63 + '''  Set o = CreatePrim("Arc", "NurbsCurve")
  CreateChainfromCurve "arc", 1, False
  s = s & ERRS("CreateChainfromCurve") & SCN27()
  T = s & ERRS("end")''')
# ---------------------------------------------------------------- 8. NURBS samples of a UV texture map on other surfaces
for tag, prim in [('sphere', 'Sphere'), ('cylinder', 'Cylinder')]:
    T('m63.tmapuv.nurbs.' + tag, H63 + '''  Set o = CreatePrim("%s", "NurbsSurface")
  Create2DMapWithProjection o.Name, siTxtUV
  s = s & ERRS("projection") & CLS10(o) & UVALL63(o)
  T = s & ERRS("end")''' % prim)
if __name__ == "__main__":
    print(len(tests), 'tests')
