# Next Softimage tests (workspace a58): camera / spot rigs after their interest, root or the camera itself is moved, the preset settings of
# the new cameras and lights, Apply Slice Between Two Vertices on cases that cross the mesh, Duplicate Polygons numbering on grid polygons,
# the Dice Polygons write-back on a small polygon, and Quadrangulate's corner-angle limit on the sphere. Names start with "m58.".
# Why:
#  - rigs: AfterImage now builds Camera_Root1 / Camera1 / Camera_Interest1 and _Root / light1 / _Interest (matched, m27.prim.*) and keeps the
#    camera's -Z on its interest with Y up and no roll; that aim after a move was never measured.
#  - preset settings: only the new scene's own camera and light were read (defaults.Camera / defaults.light); Telephoto etc. never.
#  - Apply Slice Between Two Vertices: the one case (cube points 0,3, a face diagonal) left the cube unchanged; the install's script puts an
#    up-vector null 2 below the middle of the two points, so the slice plane holds both points and the object's Y axis. Which polygons it cuts
#    (all crossed ones, or only the run between the two points) is unknown.
#  - Duplicate Polygons on grid polygon 40 numbered its copies 55,45,46,54 (cube cases: increasing); more grid polygons show the rule.
#  - Dice Polygons: Grid-like writes its slice counts (9 on the 8-unit cube / grid, measured dice22.*.sweepreplay); on the grid's 1x1 polygon 0
#    the toposweep implies it does NOT leave 2 slices behind; read what it writes there.
#  - Quadrangulate on the sphere joins 7 of the 8 pole pairs (corners about 45 degrees off a right angle): 44 / 46 degree limits show whether
#    the limit decides it.
if __name__ == "__main__":
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    HELP = ''
H58 = '  NewScene , False\n  Dim o, o2, ops, x, s, c\n  On Error Resume Next\n  s = ""\n'
HELP += '''
Function RIG58(names)
  Dim nm, o, s
  s = ""
  On Error Resume Next
  For Each nm In names
    Set o = Nothing
    Set o = ActiveSceneRoot.FindChild(nm)
    If TypeName(o) = "Nothing" Then
      s = s & " " & nm & ":missing"
    Else
      s = s & " " & o.Name & ":" & o.Type & ":" & o.Parent.Name & " " & POS(o) & LPOS(o)
    End If
    Err.Clear
  Next
  RIG58 = s
End Function
Function PRIMP58(nm)
  Dim o, s
  s = ""
  On Error Resume Next
  Set o = ActiveSceneRoot.FindChild(nm)
  s = PARAMS(o.ActivePrimitive)
  Err.Clear
  PRIMP58 = s & ERRS("PRIMP58")
End Function
'''
CAMRIG = 'Array("Camera_Root1", "Camera1", "Camera_Interest1")'
SPOTRIG = 'Array("_Root", "light1", "_Interest")'
# ---------------------------------------------------------------- 1. camera rig: selection, settings, and the aim after moves
for p in ['Camera', 'Telephoto', 'Wide_Angle', 'Orthographic']:
    T('m58.cam.preset.' + p, H58 + '''
  GetPrimCamera "%s"
  s = s & ERRS("GetPrimCamera") & SELN27() & RIG58(%s) & PRIMP58("Camera1")
  T = s & ERRS("end")''' % (p, CAMRIG))
for tag, what in [('interest', 'Translate "Camera_Interest1", 5, 0, 0, siAbsolute, siGlobal, siObj, siXYZ'),
                  ('interest.up', 'Translate "Camera_Interest1", 0, 6, 0, siAbsolute, siGlobal, siObj, siXYZ'),
                  ('root', 'Translate "Camera_Root1", 3, 2, 20, siAbsolute, siGlobal, siObj, siXYZ'),
                  ('camera', 'Translate "Camera1", 4, 5, 10, siAbsolute, siGlobal, siObj, siXYZ'),
                  ('camera.above', 'Translate "Camera1", 0, 20, 0.001, siAbsolute, siGlobal, siObj, siXYZ'),
                  ('roll', 'SetValue "Camera1.kine.local.rotz", 30'),
                  ('rotate', 'SetValue "Camera1.kine.local.roty", 20'),
                  ('rootturn', 'SetValue "Camera_Root1.kine.local.roty", 90')]:
    T('m58.cam.move.' + tag, H58 + '''
  GetPrimCamera "Camera"
  %s
  s = s & ERRS("move") & RIG58(%s)
  T = s & ERRS("end")''' % (what, CAMRIG))
T('m58.cam.two', H58 + '''
  GetPrimCamera "Camera"
  GetPrimCamera "Camera"
  s = s & ERRS("GetPrimCamera") & SCN27() & SELN27()
  T = s & ERRS("end")''')
# ---------------------------------------------------------------- 2. lights: settings per preset, spot aim after moves
for p in ['Spot', 'Light_Box', 'Infinite', 'Point', 'Neon', 'Flat']:
    T('m58.light.preset.' + p, H58 + '''
  GetPrimLight "%s"
  s = s & ERRS("GetPrimLight") & SELN27() & SCN27() & PRIMP58("light1")
  T = s & ERRS("end")''' % p)
for tag, what in [('interest', 'Translate "_Interest", 0, 0, 5, siAbsolute, siGlobal, siObj, siXYZ'),
                  ('light', 'Translate "light1", -3, 4, 2, siAbsolute, siGlobal, siObj, siXYZ'),
                  ('root', 'Translate "_Root", 6, 3, 3, siAbsolute, siGlobal, siObj, siXYZ')]:
    T('m58.spot.move.' + tag, H58 + '''
  GetPrimLight "Spot"
  %s
  s = s & ERRS("move") & RIG58(%s)
  T = s & ERRS("end")''' % (what, SPOTRIG))
# ---------------------------------------------------------------- 3. Apply Slice Between Two Vertices on cases that cross the mesh
for base, pts, tag in [('Cube', '0,7', 'cube.p07'), ('Cube', '0,5', 'cube.p05'), ('Cube', '2,5', 'cube.p25'), ('Grid', '0,80', 'grid.p0_80'),
                       ('Grid', '4,76', 'grid.p4_76'), ('Grid', '9,17', 'grid.p9_17'), ('Sphere', '20,40', 'sphere.p20_40')]:
    T('m58.slice2v.' + tag, H58 + '''
  Set o = CreatePrim("%s", "MeshSurface")
  ApplySliceBetweenTwoVertices "%s.pnt[%s]"
  s = s & ERRS("ApplySliceBetweenTwoVertices") & " " & GEO(o) & HIST27(o) & SCN27()
  T = s & ERRS("end")''' % (base, base.lower(), pts))
# ---------------------------------------------------------------- 4. Duplicate Polygons numbering on the grid (border, corner, inner, two)
for idx, tag in [('0', 'p0'), ('7', 'p7'), ('27', 'p27'), ('63', 'p63'), ('41', 'p41'), ('40,41', 'p40_41'), ('27,35', 'p27_35')]:
    T('m58.dup.grid.' + tag, H58 + '''
  Set o = CreatePrim("Grid", "MeshSurface")
  DuplicateMeshComponent "grid.poly[%s]"
  s = s & ERRS("DuplicateMeshComponent") & " " & GEO(o)
  T = s & ERRS("end")''' % idx)
# ---------------------------------------------------------------- 5. Dice Polygons: what Grid-like writes back on small polygons
for tgt, tag in [('grid.poly[0]', 'gridpoly0'), ('grid.poly[0,1]', 'gridpoly01'), ('grid.poly[0,1,8,9]', 'gridpoly0189')]:
    T('m58.dice.replay.' + tag, H58 + '''
  Set o = CreatePrim("Grid", "MeshSurface")
  Set ops = ApplyTopoOp("DicePolygons", "%s")
  Set x = ops(0)
  s = PARAMS(x)
  x.Parameters("gridlike").Value = True
  s = s & " <<gridlike=True>> " & GEO(o) & PARAMS(x)
  x.Parameters("gridlike").Value = False
  s = s & " <<back gridlike=False>> " & GEO(o) & PARAMS(x)
  T = s & ERRS("end")''' % tgt)
# ---------------------------------------------------------------- 6. Quadrangulate on the sphere: the corner-angle limit near 45 degrees
for dev in ['44', '44.9', '45.1', '46', '60']:
    T('m58.quad.sphere.dev' + dev.replace('.', '_'), H58 + '''
  Set o = CreatePrim("Sphere", "MeshSurface")
  Set ops = ApplyTopoOp("Quadrangulate", "sphere")
  SetValue ops(0).FullName & ".maxcornerrightangledeviation", %s
  s = s & ERRS("Quadrangulate") & " " & GEO(o)
  T = s & ERRS("end")''' % dev)
T('m58.quad.sphere.nocorner', H58 + '''
  Set o = CreatePrim("Sphere", "MeshSurface")
  Set ops = ApplyTopoOp("Quadrangulate", "sphere")
  SetValue ops(0).FullName & ".testcornerangle", False
  s = s & ERRS("Quadrangulate") & " " & GEO(o)
  T = s & ERRS("end")''')
