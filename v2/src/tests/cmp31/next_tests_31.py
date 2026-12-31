# Next Softimage tests for the key-map commands engine31 builds (workspace a31).
# Style of /home/claude/probe/gen3.py: exec this file with T(name, body) and HELP in the namespace; it appends its own helpers
# (all named ...31; no existing helper name is redefined) to HELP. Helpers used from helpers5.txt: R, POS, LPOS, ERRS, GEO.
# Every test starts with NewScene, runs with On Error Resume Next and records a failed step as " [step failed: ...]".
# Only scriptable commands are used: no tool (PickPosition / PickObject sessions: Duplicate Tool, Delete Objects Tool, the navigation,
# selection and tweak tools) and no command that opens a dialog (Duplicate/Instantiate Multiple wizards, Info Scene/Selection,
# InspectObj), so the batch cannot stall. Names start with "k31.".
# Run on its own (python3 next_tests_31.py) it writes tests31.txt / helpers31.txt next to itself (helpers5.txt + the helpers below).
if __name__ == "__main__":
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    HELP = open('/home/claude/probe/helpers5.txt').read().replace('\r', '')

HELP += r'''
Function SEL31()
  Dim x, s
  s = " sel["
  On Error Resume Next
  For Each x In Selection
    s = s & x.FullName & ";"
    Err.Clear
  Next
  SEL31 = s & "]"
End Function
Function SCN31()
  Dim c, s
  s = " scene["
  On Error Resume Next
  For Each c In ActiveSceneRoot.FindChildren()
    s = s & c.FullName & ":" & c.Type & "<" & c.Parent.Name & " " & POS(c) & LPOS(c) & ";"
    Err.Clear
  Next
  SCN31 = s & "]"
End Function
Function KIDS31(o)
  Dim c, s
  s = " kids(" & o.Name & ")["
  On Error Resume Next
  For Each c In o.Children
    s = s & c.Name & ";"
  Next
  KIDS31 = s & "]"
End Function
Function CAM31()
  Dim c, i, s
  s = ""
  On Error Resume Next
  Set c = Dictionary.GetObject("Camera")
  s = s & " cam:" & POS(c)
  Set i = Dictionary.GetObject("Camera_Interest")
  s = s & " interest:" & POS(i)
  s = s & " fov=" & R(GetValue("Camera.camera.fov")) & " roll=" & R(GetValue("Camera.kine.local.rotz"))
  Err.Clear
  CAM31 = s
End Function
Function FRAME31()
  FRAME31 = ""
  On Error Resume Next
  FRAME31 = " frame=" & GetValue("PlayControl.Current")
  Err.Clear
End Function
Function CLS31(o)
  Dim c, p, s, a, i
  s = " clusters["
  On Error Resume Next
  For Each c In o.ActivePrimitive.Geometry.Clusters
    s = s & c.Name & ":" & c.Type & ":"
    a = c.Elements.Array
    For i = 0 To UBound(a)
      s = s & a(i) & ","
    Next
    Err.Clear
    s = s & "{"
    For Each p In c.Properties
      s = s & p.Name & ":" & p.Type & ","
    Next
    s = s & "};"
    Err.Clear
  Next
  s = s & "] props["
  For Each p In o.Properties
    s = s & p.Name & ","
  Next
  CLS31 = s & "]"
End Function
Function ANIM31(o)
  Dim n, s, p
  s = " animated["
  On Error Resume Next
  For Each n In Array("posx", "posy", "posz", "rotx", "roty", "rotz", "sclx", "scly", "sclz")
    Set p = o.Kinematics.Local.Parameters(n)
    If p.IsAnimated(siFCurveSource) Then s = s & n & ","
    Err.Clear
  Next
  ANIM31 = s & "]"
End Function
Function PREF31(names)
  Dim n, s, v
  s = ""
  On Error Resume Next
  For Each n In names
    v = "?"
    v = GetValue("Preferences.Duplicate." & n)
    s = s & " " & n & "=" & CStr(v)
    Err.Clear
  Next
  PREF31 = s
End Function
'''
HEAD = '''
  NewScene , False
  Dim o, o2, o3, o4, o5, s, x, r
  On Error Resume Next
  s = ""
'''
def V(name, body):
    T("k31." + name, HEAD + body.strip("\n") + '\n  T = s & ERRS("end")\n')
# a hierarchy: cube { sphere, cylinder, disc }, cone at the root; cube is made first (after Camera_Root and light)
HIER = '''
  Set o = CreatePrim("Cube", "MeshSurface")
  Set o2 = CreatePrim("Sphere", "MeshSurface")
  Set o3 = CreatePrim("Cylinder", "MeshSurface")
  Set o4 = CreatePrim("Disc", "MeshSurface")
  Set o5 = CreatePrim("Cone", "MeshSurface")
  ParentObj "cube", "sphere,cylinder,disc"
  s = s & ERRS("hierarchy") & KIDS31(o) & KIDS31(ActiveSceneRoot)
'''

# ---------------------------------------------------------------- viewport commands (they act on the views; the Camera view moves the scene camera)
V("cam.start", 's = s & CAM31()')
V("cam.frameSelection", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  o.Kinematics.Local.Parameters("posx").Value = 5
  SelectObj "cube"
  FrameSelection
  s = s & ERRS("FrameSelection") & CAM31()
  CameraUndo
  s = s & ERRS("CameraUndo") & " after CameraUndo:" & CAM31()
  CameraRedo
  s = s & ERRS("CameraRedo") & " after CameraRedo:" & CAM31()
''')
V("cam.frameSelection.point", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  SelectObj "cube.pnt[2]"
  FrameSelection
  s = s & ERRS("FrameSelection") & CAM31()
''')
V("cam.frameAll", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  o.Kinematics.Local.Parameters("posx").Value = 6
  Set o2 = CreatePrim("Sphere", "MeshSurface")
  DeselectAll
  FrameAll
  s = s & ERRS("FrameAll") & CAM31()
''')
V("cam.centerSelection", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  o.Kinematics.Local.Parameters("posx").Value = 5
  SelectObj "cube"
  CenterSelection
  s = s & ERRS("CenterSelection") & CAM31()
''')
V("cam.reset", '''
  SetValue "Camera.kine.global.posx", 7
  SetValue "Camera_Interest.kine.global.posy", 3
  s = s & " moved:" & CAM31()
  CameraReset
  s = s & ERRS("CameraReset") & " after CameraReset:" & CAM31()
  ResetAllViews
  s = s & ERRS("ResetAllViews") & " after ResetAllViews:" & CAM31()
''')
for d in ("Left", "Right", "Up", "Down"):
    V("cam.nudge" + d, f'''
  ViewNudge{d}
  s = s & ERRS("ViewNudge{d}") & CAM31()
''')

# ---------------------------------------------------------------- SelectNeighborObj (selection.vbs): objects
for start, nav, lev, add in (("sphere", "siNavigUp", "NODE", "False"), ("sphere", "siNavigUp", "BRANCH", "False"), ("sphere", "siNavigUp", "NODE", "True"),
                             ("cube", "siNavigUp", "NODE", "False"), ("cube", "siNavigDown", "NODE", "False"), ("cube", "siNavigDown", "BRANCH", "False"),
                             ("cube", "siNavigDown", "NODE", "True"), ("sphere", "siNavigDown", "NODE", "False"),
                             ("sphere", "siNavigRight", "NODE", "False"), ("sphere", "siNavigLeft", "NODE", "False"), ("disc", "siNavigRight", "NODE", "False"),
                             ("sphere", "siNavigRight", "BRANCH", "True"), ("sphere", "siNavigLeft", "NODE", "True"),
                             ("cube", "siNavigRight", "NODE", "False"), ("cube", "siNavigLeft", "NODE", "False"), ("cone", "siNavigRight", "NODE", "False"),
                             ("sphere", "siNavigFirst", "NODE", "False"), ("sphere", "siNavigFirst", "BRANCH", "False"), ("cube", "siNavigLast", "NODE", "False"),
                             ("cube", "siNavigLast", "BRANCH", "False"), ("sphere,cylinder", "siNavigUp", "NODE", "False"), ("sphere,cone", "siNavigRight", "NODE", "False")):
    V(f"nbr.{start.replace(',', '+')}.{nav[7:]}.{lev}.{'add' if add == 'True' else 'set'}", HIER + f'''
  SelectObj "{start}"
  SelectNeighborObj Selection, {nav}, "{lev}", {add}
  s = s & ERRS("SelectNeighborObj") & SEL31()
''')
# components: next / previous / first / last, and what happens at the ends
for comp_, start in (("pnt", "3"), ("pnt", "7"), ("pnt", "0"), ("pnt", "1,4"), ("edge", "5"), ("poly", "2"), ("poly", "5")):
    for nav in ("siNavigUp", "siNavigDown", "siNavigLeft", "siNavigRight", "siNavigFirst", "siNavigLast"):
        V(f"nbr.cube.{comp_}{start.replace(',', '+')}.{nav[7:]}", f'''
  Set o = CreatePrim("Cube", "MeshSurface")
  SelectObj "cube.{comp_}[{start}]"
  SelectNeighborObj Selection, {nav}, "NODE", False
  s = s & ERRS("SelectNeighborObj") & SEL31()
''')
V("nbr.cube.pnt3.Right.add", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  SelectObj "cube.pnt[3]"
  SelectNeighborObj Selection, siNavigRight, "NODE", True
  s = s & ERRS("SelectNeighborObj") & SEL31()
''')
V("selectTree", HIER + '''
  SelectObj "cylinder"
  SelectTree
  s = s & ERRS("SelectTree") & SEL31()
''')
V("selectModel", HIER + '''
  CreateModel "cube"
  SelectObj "sphere"
  SelectModel
  s = s & ERRS("SelectModel") & SEL31()
  SelectObj "cone"
  SelectModel
  s = s & ERRS("SelectModel root") & " cone:" & SEL31()
''')

# ---------------------------------------------------------------- Grow / Shrink (grid 8x8 polygons, 9x9 points; cube)
for prim, comps in (("Grid", ("pnt[40]", "pnt[0]", "edge[60]", "poly[27]", "poly[0]", "poly[27,28]")), ("Cube", ("pnt[0]", "edge[0]", "poly[0]"))):
    for c in comps:
        V(f"grow.{prim}.{c.replace('[', '').replace(']', '').replace(',', '+')}", f'''
  Set o = CreatePrim("{prim}", "MeshSurface")
  SelectObj "{prim.lower()}.{c}"
  GrowSelection
  s = s & ERRS("GrowSelection") & SEL31()
  GrowSelection
  s = s & ERRS("GrowSelection 2") & " again:" & SEL31()
''')
for prim, c in (("Grid", "poly[18,19,20,26,27,28,34,35,36]"), ("Grid", "poly[0,1,8,9]"), ("Grid", "pnt[*]"), ("Grid", "edge[*]"), ("Grid", "poly[*]"),
                ("Cube", "pnt[1,2,3,4,5,6,7]"), ("Cube", "poly[0,1,2,3,4]"), ("Cube", "pnt[*]")):
    V(f"shrink.{prim}.{c.split('[')[0]}.{len(c)}", f'''
  Set o = CreatePrim("{prim}", "MeshSurface")
  SelectObj "{prim.lower()}.{c}"
  ShrinkSelection
  s = s & ERRS("ShrinkSelection") & SEL31()
''')

# ---------------------------------------------------------------- hiding polygons (what Softimage keeps: cluster / property)
V("hide.polys", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  SelectObj "cube.poly[0,2]"
  ToggleVisibility
  s = s & ERRS("ToggleVisibility") & CLS31(o) & SEL31()
  SelectObj "cube.poly[1]"
  HideUnselected
  s = s & ERRS("HideUnselected") & " after HideUnselected:" & CLS31(o) & SEL31()
  UnhideAllPolygons
  s = s & ERRS("UnhideAllPolygons") & " after UnhideAllPolygons:" & CLS31(o)
''')

# ---------------------------------------------------------------- duplicate / instantiate (no wizard: every option given)
V("dup.prefs", '''
  s = s & PREF31(Array("History", "Hierarchy", "Grouping", "Properties", "Animation", "Constraints", "Selection", "Xform", "Transform.Sx", "Transform.Sy", "Transform.Sz", "Transform.Rx", "Transform.Ry", "Transform.Rz", "Transform.Tx", "Transform.Ty", "Transform.Tz", "trackxform", "texturesupports"))
''')
V("dup.single", HIER + '''
  SelectObj "sphere"
  Duplicate "sphere"
  s = s & ERRS("Duplicate") & SEL31() & SCN31()
''')
V("dup.multiple.T", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  Duplicate "cube", 3, siDuplicateHistory, siSharedParent, siShareGrouping, siDuplicateProperties, siDuplicateAnimation, siDuplicateConstraints, siSetSelection, siApplyRepeatXForm, 1, 1, 1, 0, 10, 0, 2, 0, 0
  s = s & ERRS("Duplicate") & SEL31() & SCN31()
''')
V("dup.multiple.SRT.rotated", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  o.Kinematics.Local.Parameters("rotx").Value = 30
  o.Kinematics.Local.Parameters("posy").Value = 1
  Duplicate "cube", 2, siDuplicateHistory, siSharedParent, siShareGrouping, siDuplicateProperties, siDuplicateAnimation, siDuplicateConstraints, siSetSelection, siApplyRepeatXForm, 1.5, 1, 1, 0, 0, 20, 0, 3, 0
  s = s & ERRS("Duplicate") & SEL31() & SCN31()
''')
V("dup.multiple.child", HIER + '''
  Duplicate "sphere", 2, siDuplicateHistory, siSharedParent, siShareGrouping, siDuplicateProperties, siDuplicateAnimation, siDuplicateConstraints, siSetSelection, siApplyRepeatXForm, 1, 1, 1, 0, 0, 0, 1, 0, 0
  s = s & ERRS("Duplicate") & SEL31() & SCN31()
''')
V("inst.model", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  CreateModel "cube"
  Instantiate "Model", 1
  s = s & ERRS("Instantiate") & SEL31() & SCN31()
''')
V("inst.model.multiple", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  CreateModel "cube"
  Instantiate "Model", 2, siSharedParent, siShareGrouping, siSetSelection, siApplyRepeatXForm, 1, 1, 1, 0, 0, 0, 0, 0, 4
  s = s & ERRS("Instantiate") & SEL31() & SCN31()
''')
V("inst.notModel", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  Instantiate "cube", 1
  s = s & ERRS("Instantiate") & SEL31() & SCN31()
''')
V("removeGroup", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  Set o2 = CreatePrim("Sphere", "MeshSurface")
  CreateGroup "Group", "cube,sphere"
  SelectObj "Group"
  RemoveGroup
  s = s & ERRS("RemoveGroup") & SEL31() & SCN31()
''')
V("removeCluster", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  CreateCluster "cube.pnt[0,1]"
  CreateCluster "cube.poly[3]"
  s = s & ERRS("CreateCluster") & CLS31(o)
  SelectObj "cube.polymsh.cls.Point"
  RemoveCluster
  s = s & ERRS("RemoveCluster") & " after:" & CLS31(o) & SEL31()
''')

# ---------------------------------------------------------------- transforms and keys
V("reset.active.rot", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  Translate "cube", 1, 2, 3, siAbsolute
  Rotate "cube", 10, 20, 30, siAbsolute
  Scale "cube", 2, 1, 1, siAbsolute
  ResetTransform "cube", siObj, siRot, siXYZ
  s = s & ERRS("ResetTransform rot") & POS(o) & LPOS(o)
  ResetTransform "cube", siObj, siSRT, siXYZ
  s = s & ERRS("ResetTransform SRT") & " SRT:" & POS(o) & LPOS(o)
''')
V("reset.child", HIER + '''
  Rotate "cube", 0, 45, 0, siAbsolute
  Translate "cube", 2, 0, 0, siAbsolute
  Translate "sphere", 5, 1, 0, siAbsolute
  ResetTransform "sphere", siObj, siSRT, siXYZ
  s = s & ERRS("ResetTransform") & POS(o2) & LPOS(o2)
''')
V("keys.firstLast", '''
  Set o = CreatePrim("Cube", "MeshSurface")
  SaveKey "cube.kine.local.posx", 10, 0
  SaveKey "cube.kine.local.posx", 60, 5
  SelectObj "cube"
  SetValue "PlayControl.Current", 30
  FirstKey
  s = s & ERRS("FirstKey") & " first:" & FRAME31()
  LastKey
  s = s & ERRS("LastKey") & " last:" & FRAME31()
''')
for g in ("pos", "rot", "scl"):
    V(f"saveKey.{g}", f'''
  Set o = CreatePrim("Cube", "MeshSurface")
  SelectObj "cube"
  SetValue "PlayControl.Current", 7
  SaveKey "cube.kine.local.{g}x,cube.kine.local.{g}y,cube.kine.local.{g}z", 7
  s = s & ERRS("SaveKey") & ANIM31(o)
''')

if __name__ == "__main__":
    import os
    here = os.path.dirname(os.path.abspath(__file__))
    open(os.path.join(here, 'tests31.txt'), 'w').write('\n'.join(n + '\n' + b for n, b in tests))
    open(os.path.join(here, 'helpers31.txt'), 'w').write(HELP)
    print(len(tests), 'tests')
