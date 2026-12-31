# Next Softimage tests (workspace a45): object pivots and marking sets, where engine45 rests on the documentation alone.
# Style of /home/claude/probe/gen3.py: exec this file with T(name, body) and HELP in the namespace; it appends its own helpers (all named ...45; no
# existing helper name is redefined) to HELP. Helpers used from helpers5.txt: R, POS, LPOS, ERRS. Every test starts with NewScene and runs with
# On Error Resume Next. Names start with "k45.". No test opens a dialog or starts an interactive tool. GetMarking's array is read element by element.
#  - k45.piv.*: the pivot parameters (kine.local.pivotactive, pposx..z, protx..z, psclx..z, pivotcompactive, pcposx..z, pcrotx..z, pcsclx..z):
#    whether SetValue on pposx compensates (pcpos) when the object is already rotated; Rotate / Scale by script turning about the pivot; the
#    rolling cube of the SavePivotKey SDK example; a pivot rotation with non-uniform scaling (global matrix: is there shear?); switching
#    pivotactive off (do the local values take up the difference?); TranslatePivot (global position -> pposx/pcpos).
#  - k45.pkey.*: SavePivotKey siTrn / siRot / siScl: which parameters become animated, the f-curve interpolation (constant?), and playback
#    between two pivot keys.
#  - k45.xfo.*: CreateTransformGroup's pivot values (pposx..z, pcpos) for two objects, for an object with a far child, and for two nulls.
#  - k45.ms.*: CreateMarkingSet (property name, parameters, replacing), ActivateMarkingSet with and without a set, SetKeyUsingMarkingSet with
#    Branch True / False (which parameters of the object and its child become animated), SaveKey with no arguments after ActivateMarkingSet.
if __name__ == "__main__":
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    HELP = open('/home/claude/probe/helpers5.txt').read().replace('\r', '')

HELP += r'''
Function PIV45(o)
  Dim k, s, n, v
  Set k = o.Kinematics.Local
  s = " piv{"
  On Error Resume Next
  For Each n In Array("pivotactive", "pivotcompactive", "pposx", "pposy", "pposz", "protx", "proty", "protz", "psclx", "pscly", "psclz", "pcposx", "pcposy", "pcposz", "pcrotx", "pcroty", "pcrotz", "pcsclx", "pcscly", "pcsclz")
    v = "?" : v = k.Parameters(n).Value
    If VarType(v) = vbBoolean Then
      s = s & n & "=" & CStr(v) & ";"
    Else
      s = s & n & "=" & R(v) & ";"
    End If
    Err.Clear
  Next
  PIV45 = s & "}"
End Function
Function MAT45(o)
  Dim m, i, j, s
  On Error Resume Next
  Set m = o.Kinematics.Global.Transform.Matrix4
  s = " gmat{"
  For i = 0 To 3
    For j = 0 To 3
      s = s & R(m.Value(i, j)) & ","
    Next
    s = s & ";"
  Next
  If Err.Number <> 0 Then s = s & "[" & Err.Description & "]"
  Err.Clear
  MAT45 = s & "}"
End Function
Function ANIM45(o)
  Dim p, s
  s = " anim{"
  On Error Resume Next
  For Each p In o.Kinematics.Local.Parameters
    If p.IsAnimated() Then s = s & p.ScriptName & ";"
    Err.Clear
  Next
  ANIM45 = s & "}"
End Function
Function FCI45(o, n)
  Dim p, fc, s, i
  On Error Resume Next
  s = " fc." & n & "{"
  Set p = o.Kinematics.Local.Parameters(n)
  Set fc = p.Source
  s = s & "interp=" & CStr(fc.Interpolation) & " keys=" & CStr(fc.Keys.Count) & ":"
  For i = 0 To fc.Keys.Count - 1
    s = s & R(fc.Keys(i).Time) & "=" & R(fc.Keys(i).Value) & ";"
  Next
  If Err.Number <> 0 Then s = s & "[" & Err.Description & "]"
  Err.Clear
  FCI45 = s & "}"
End Function
Function MARK45()
  Dim a, i, s
  s = " marked{"
  On Error Resume Next
  a = GetMarking()
  If IsArray(a) Then
    For i = LBound(a) To UBound(a)
      s = s & a(i) & ";"
    Next
  Else
    s = s & "notarray:" & TypeName(a)
  End If
  If Err.Number <> 0 Then s = s & "[" & Err.Description & "]"
  Err.Clear
  MARK45 = s & "}"
End Function
Function MSET45(o)
  Dim p, q, s
  s = " props{"
  On Error Resume Next
  For Each p In o.Properties
    If InStr(1, p.Name, "Mark", 1) > 0 Then
      s = s & p.Name & "<" & p.Type & ">["
      For Each q In p.Parameters
        s = s & q.ScriptName & ";"
        Err.Clear
      Next
      s = s & "]"
    End If
    Err.Clear
  Next
  MSET45 = s & "}"
End Function
Function GO45(f)
  SetValue "PlayControl.Current", f
  GO45 = ""
End Function
'''
HEAD = '''
  NewScene , False
  Dim obj, obj2, obj3, grp, s, x
  On Error Resume Next
  s = ""
'''
def V(name, body):
    T(name, HEAD + body.strip("\n") + '\n  T = s & ERRS("end")\n')

CUBE = '''
  Set obj = CreatePrim("Cube", "MeshSurface")
  s = s & ERRS("setup")
'''
# ---------------------------------------------------------------- pivot parameters and how they act
V("k45.piv.setpos", CUBE + '''
  SetValue "cube.kine.local.pposx", 4
  SetValue "cube.kine.local.pposy", -4
  s = s & ERRS("SetValue") & " " & POS(obj) & LPOS(obj) & PIV45(obj)
''')
V("k45.piv.setpos.rotated", CUBE + '''
  Rotate obj, 0, 0, -90, siRelative, siLocal, siObj, siXYZ
  s = s & " before " & POS(obj)
  SetValue "cube.kine.local.pposx", 4
  SetValue "cube.kine.local.pposy", -4
  s = s & ERRS("SetValue") & " after " & POS(obj) & LPOS(obj) & PIV45(obj)
''')
V("k45.piv.rotate", CUBE + '''
  SetValue "cube.kine.local.pposx", 4
  SetValue "cube.kine.local.pposy", -4
  Rotate obj, 0, 0, -90, siRelative, siLocal, siObj, siXYZ
  s = s & ERRS("Rotate") & " local " & POS(obj) & LPOS(obj) & PIV45(obj)
  Rotate obj, 0, 0, -90, siRelative, siGlobal, siObj, siXYZ
  s = s & ERRS("Rotate2") & " global " & POS(obj) & LPOS(obj)
''')
V("k45.piv.roll", CUBE + '''
  SetValue "cube.kine.local.pposx", 4
  SetValue "cube.kine.local.pposy", -4
  Rotate obj, 0, 0, -90, siRelative, siLocal, siObj, siXYZ
  s = s & " roll1 " & POS(obj) & PIV45(obj)
  SetValue "cube.kine.local.pposy", 4
  s = s & ERRS("SetValue") & " moved " & POS(obj) & LPOS(obj) & PIV45(obj)
  Rotate obj, 0, 0, -90, siRelative, siLocal, siObj, siXYZ
  s = s & ERRS("Rotate") & " roll2 " & POS(obj) & LPOS(obj)
''')
V("k45.piv.scale", CUBE + '''
  SetValue "cube.kine.local.pposx", 4
  Scale obj, 2, 2, 2, siRelative, siLocal, siObj, siXYZ
  s = s & ERRS("Scale") & " " & POS(obj) & LPOS(obj) & PIV45(obj)
''')
V("k45.piv.nocomp", CUBE + '''
  SetValue "cube.kine.local.pivotcompactive", False
  Rotate obj, 0, 0, -90, siRelative, siLocal, siObj, siXYZ
  SetValue "cube.kine.local.pposx", 4
  SetValue "cube.kine.local.pposy", -4
  s = s & ERRS("SetValue") & " " & POS(obj) & LPOS(obj) & PIV45(obj)
''')
V("k45.piv.prot.nonuniform", CUBE + '''
  Scale obj, 2, 1, 1, siAbsolute, siLocal, siObj, siXYZ
  SetValue "cube.kine.local.proty", 45
  s = s & ERRS("SetValue") & " " & POS(obj) & LPOS(obj) & PIV45(obj) & MAT45(obj)
''')
V("k45.piv.prot.rotate", CUBE + '''
  SetValue "cube.kine.local.protz", 45
  SetValue "cube.kine.local.pposx", 4
  Rotate obj, 0, 30, 0, siRelative, siLocal, siObj, siXYZ
  s = s & ERRS("Rotate") & " " & POS(obj) & LPOS(obj) & PIV45(obj) & MAT45(obj)
''')
V("k45.piv.pscl", CUBE + '''
  SetValue "cube.kine.local.psclx", 2
  SetValue "cube.kine.local.pposx", 4
  Rotate obj, 0, 0, 30, siRelative, siLocal, siObj, siXYZ
  s = s & ERRS("Rotate") & " " & POS(obj) & LPOS(obj) & PIV45(obj) & MAT45(obj)
''')
V("k45.piv.active.off", CUBE + '''
  SetValue "cube.kine.local.pposx", 4
  SetValue "cube.kine.local.pposy", -4
  Rotate obj, 0, 0, -90, siRelative, siLocal, siObj, siXYZ
  s = s & " on " & POS(obj) & LPOS(obj)
  SetValue "cube.kine.local.pivotactive", False
  s = s & ERRS("SetValue") & " off " & POS(obj) & LPOS(obj) & PIV45(obj)
''')
V("k45.piv.translatepivot", CUBE + '''
  Translate obj, 1, 0, 0, siAbsolute, siParent, siObj, siXYZ
  Rotate obj, 0, 0, 90, siAbsolute, siParent, siObj, siXYZ
  TranslatePivot "cube", 3, 2, 1
  s = s & ERRS("TranslatePivot") & " " & POS(obj) & LPOS(obj) & PIV45(obj)
''')
V("k45.piv.child", CUBE + '''
  Set obj2 = CreatePrim("Sphere", "MeshSurface")
  ParentObj obj, obj2
  Translate obj2, 6, 0, 0, siAbsolute, siParent, siObj, siXYZ
  SetValue "cube.kine.local.pposx", 4
  Rotate obj, 0, 90, 0, siRelative, siLocal, siObj, siXYZ
  s = s & ERRS("Rotate") & " " & POS(obj) & " " & POS(obj2) & LPOS(obj2)
''')
# ---------------------------------------------------------------- pivot keys
for nm, ty, prm in (("pos", "siTrn", "pposx"), ("rot", "siRot", "protx"), ("scl", "siScl", "psclx"), ("srt", "siSRT", "pposx")):
    V(f"k45.pkey.{nm}", CUBE + f'''
  SetValue "cube.kine.local.pposx", 1
  SetValue "cube.kine.local.protx", 10
  SetValue "cube.kine.local.psclx", 2
  SavePivotKey "cube", {ty}, 3
  s = s & ERRS("SavePivotKey") & ANIM45(obj) & FCI45(obj, "{prm}") & FCI45(obj, "pc{prm[1:]}")
''')
V("k45.pkey.noargs", CUBE + '''
  SelectObj obj
  SetValue "cube.kine.local.pposx", 1
  SavePivotKey
  s = s & ERRS("SavePivotKey") & ANIM45(obj) & FCI45(obj, "pposx")
''')
V("k45.pkey.play", CUBE + '''
  SetValue "cube.kine.local.pposx", 4
  SetValue "cube.kine.local.pposy", -4
  x = GO45(1)
  SavePivotKey "cube", siTrn, 1
  SaveKey "cube.kine.local.rotz", 1
  x = GO45(10)
  Rotate obj, 0, 0, -90, siRelative, siLocal, siObj, siXYZ
  SaveKey "cube.kine.local.rotz", 10
  SetValue "cube.kine.local.pposy", 4
  SavePivotKey "cube", siTrn, 10
  s = s & ERRS("keys") & " f10 " & POS(obj) & PIV45(obj)
  x = GO45(5)
  s = s & " f5 " & POS(obj) & LPOS(obj) & PIV45(obj)
  x = GO45(1)
  s = s & " f1 " & POS(obj) & PIV45(obj) & FCI45(obj, "pposy") & FCI45(obj, "pcposx")
''')
# ---------------------------------------------------------------- transform group pivot
TWO = '''
  Set obj = CreatePrim("Cube", "MeshSurface")
  Set obj2 = CreatePrim("Sphere", "MeshSurface")
  Translate obj, 2, 0, 0, siAbsolute, siParent, siObj, siXYZ
  Translate obj2, -2, 1, 4, siAbsolute, siParent, siObj, siXYZ
  Scale obj2, 0.5, 0.5, 0.5, siAbsolute, siParent, siObj, siXYZ
  s = s & ERRS("setup")
'''
V("k45.xfo.pivot", TWO + '''
  Set grp = CreateTransformGroup(, "cube,sphere")
  s = s & ERRS("CreateTransformGroup") & " " & POS(grp) & PIV45(grp)
''')
V("k45.xfo.pivot.child", '''
  Set obj = CreatePrim("Cube", "MeshSurface")
  Set obj2 = CreatePrim("Sphere", "MeshSurface")
  ParentObj obj, obj2
  Translate obj2, 20, 0, 0, siAbsolute, siParent, siObj, siXYZ
  Set grp = CreateTransformGroup(, "cube")
  s = s & ERRS("CreateTransformGroup") & " " & POS(grp) & PIV45(grp)
''')
V("k45.xfo.pivot.nulls", '''
  Set obj = GetPrim("Null")
  Set obj2 = GetPrim("Null")
  Translate obj, 2, 0, 0, siAbsolute, siParent, siObj, siXYZ
  Translate obj2, -4, 6, 2, siAbsolute, siParent, siObj, siXYZ
  Set grp = CreateTransformGroup(, obj.Name & "," & obj2.Name)
  s = s & ERRS("CreateTransformGroup") & " " & POS(grp) & PIV45(grp)
''')
V("k45.xfo.pivot.rotatedparent", '''
  Set obj3 = GetPrim("Null")
  Rotate obj3, 0, 90, 0, siAbsolute, siParent, siObj, siXYZ
  Translate obj3, 0, 0, 5, siAbsolute, siParent, siObj, siXYZ
  Set obj = CreatePrim("Cube", "MeshSurface")
  ParentObj obj3, obj
  Translate obj, 3, 0, 0, siAbsolute, siParent, siObj, siXYZ
  Set grp = CreateTransformGroup(, "cube")
  s = s & ERRS("CreateTransformGroup") & " " & POS(grp) & LPOS(grp) & PIV45(grp)
''')
# ---------------------------------------------------------------- marking sets
MS = '''
  Set obj = CreatePrim("Cube", "MeshSurface")
  Set obj2 = CreatePrim("Sphere", "MeshSurface")
  Set obj3 = CreatePrim("Cone", "MeshSurface")
  ParentObj obj, obj2
  s = s & ERRS("setup")
'''
V("k45.ms.create", MS + '''
  SelectObj obj
  SetMarking "kine.local.rotx,kine.local.roty,kine.local.rotz"
  CreateMarkingSet "cube"
  s = s & ERRS("CreateMarkingSet") & MARK45() & MSET45(obj) & MSET45(obj2)
''')
V("k45.ms.replace", MS + '''
  SelectObj obj
  SetMarking "kine.local.rotx,kine.local.roty,kine.local.rotz"
  CreateMarkingSet "cube"
  SetMarking "kine.local.posx"
  CreateMarkingSet "cube"
  s = s & ERRS("CreateMarkingSet") & " reset " & MSET45(obj)
  SetMarking "kine.local.sclx"
  CreateMarkingSet "cube", False
  s = s & ERRS("CreateMarkingSet2") & " append " & MSET45(obj)
''')
V("k45.ms.activate", MS + '''
  SelectObj obj
  SetMarking "kine.local.rotx,kine.local.roty,kine.local.rotz"
  CreateMarkingSet "cube"
  SetMarking "kine.local.posx,kine.local.posy"
  s = s & " before" & MARK45()
  ActivateMarkingSet "cube"
  s = s & ERRS("ActivateMarkingSet") & " after" & MARK45() & " sel=" & Selection.GetAsText()
''')
V("k45.ms.activate.none", MS + '''
  SelectObj obj2
  SetMarking "kine.local.posx,kine.local.posy"
  ActivateMarkingSet "sphere"
  s = s & ERRS("ActivateMarkingSet") & " after" & MARK45()
''')
for nm, br in (("branch", "True"), ("nobranch", "False")):
    V(f"k45.ms.key.{nm}", MS + f'''
  SelectObj obj
  SetMarking "kine.local.posx,kine.local.posy,kine.local.posz"
  CreateMarkingSet "cube"
  SelectObj obj2
  SetMarking "kine.local.rotx,kine.local.roty,kine.local.rotz"
  CreateMarkingSet "sphere"
  SelectObj obj3
  SetMarking "kine.local.sclx"
  CreateMarkingSet "cone"
  x = GO45(4)
  SetKeyUsingMarkingSet "cube", {br}
  s = s & ERRS("SetKeyUsingMarkingSet") & " cube" & ANIM45(obj) & " sphere" & ANIM45(obj2) & " cone" & ANIM45(obj3) & MARK45()
''')
V("k45.ms.savekey", MS + '''
  SelectObj obj
  SetMarking "kine.local.rotx,kine.local.roty,kine.local.rotz"
  CreateMarkingSet "cube"
  SetMarking "kine.local.posx"
  ActivateMarkingSet "cube"
  SaveKey
  s = s & ERRS("SaveKey") & ANIM45(obj)
''')

if __name__ == "__main__":
    import os
    here = os.path.dirname(os.path.abspath(__file__))
    open(os.path.join(here, 'tests45.txt'), 'w').write('\n'.join(n + '\n' + b for n, b in tests))
    open(os.path.join(here, 'helpers45.txt'), 'w').write(HELP)
    print(len(tests), 'tests')
