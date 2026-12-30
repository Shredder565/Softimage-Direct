# Batch 28: what the Animate and Render commands do. Names "a69."; helpers end in 69.
HELP += r'''
Function KEYP69(pth)
  Dim p, fc, k, s, i
  s = " key69[" & pth & ":"
  On Error Resume Next
  Set p = Nothing
  Set p = Dictionary.GetObject(pth, False)
  s = s & "v=" & NUM16(p.Value)
  Err.Clear
  s = s & " anim=" & CStr(p.IsAnimated())
  Err.Clear
  Set fc = Nothing
  Set fc = p.Source
  If Not fc Is Nothing Then
    s = s & " src=" & TypeName(fc) & "/" & fc.Type
    Err.Clear
    If TypeName(fc) = "FCurve" Then
      s = s & " interp=" & CStr(fc.Interpolation)
      Err.Clear
      s = s & " keys="
      i = 0
      For Each k In fc.Keys
        If i < 40 Then s = s & R(k.Time) & ":" & R(k.Value) & "(" & R(k.LeftTanX) & "," & R(k.LeftTanY) & "," & R(k.RightTanX) & "," & R(k.RightTanY) & ");"
        i = i + 1
        Err.Clear
      Next
      s = s & "n=" & i
    End If
    If TypeName(fc) = "Expression" Then
      s = s & " def=" & CStr(fc.Parameters("definition").Value)
      Err.Clear
    End If
  End If
  Err.Clear
  KEYP69 = s & "]"
End Function
Function AT69(pth, frames)
  Dim f, s, p
  s = " at69[" & pth & ":"
  On Error Resume Next
  Set p = Dictionary.GetObject(pth, False)
  For Each f In frames
    SetValue "PlayControl.Current", f
    s = s & f & "=" & R(GetValue(pth, f)) & ";"
    Err.Clear
  Next
  SetValue "PlayControl.Current", 1
  Err.Clear
  AT69 = s & "]"
End Function
Function PTSAT69(o, frames, n)
  Dim f, s, a, i
  s = " ptsat69["
  On Error Resume Next
  For Each f In frames
    SetValue "PlayControl.Current", f
    a = o.ActivePrimitive.GetGeometry(f).Points.PositionArray
    s = s & f & ">"
    For i = 0 To n - 1
      s = s & R(a(0, i)) & "," & R(a(1, i)) & "," & R(a(2, i)) & ";"
    Next
    Err.Clear
  Next
  SetValue "PlayControl.Current", 1
  Err.Clear
  PTSAT69 = s & "]"
End Function
Function PROPS69(o)
  Dim p, s
  s = " props69["
  On Error Resume Next
  For Each p In o.Properties
    s = s & p.Name & "/" & p.Type & ";"
    Err.Clear
  Next
  Err.Clear
  PROPS69 = s & "]"
End Function
Function PDEF69(o)
  Dim p, s
  s = " pdef69["
  On Error Resume Next
  For Each p In o.Parameters
    s = s & p.ScriptName & "|" & p.Name & "|" & p.ValueType & "|" & NUM16(p.Value)
    Err.Clear
    s = s & "|" & NUM16(p.Min) & ".." & NUM16(p.Max) & "|" & NUM16(p.SuggestedMin) & ".." & NUM16(p.SuggestedMax) & "|cap=" & p.Capabilities & ";"
    Err.Clear
  Next
  Err.Clear
  PDEF69 = s & "]"
End Function
Function ENV69(o)
  Dim e, d, a, i, j, s
  s = " env69["
  On Error Resume Next
  For Each e In o.Envelopes
    s = s & "def:"
    For Each d In e.Deformers
      s = s & d.Name & ","
    Next
    Err.Clear
    a = e.Weights.Array
    s = s & " w:"
    For i = 0 To UBound(a, 2)
      If i < 90 Then
        For j = 0 To UBound(a, 1)
          s = s & R(a(j, i)) & ","
        Next
        s = s & ";"
      End If
    Next
    Err.Clear
  Next
  Err.Clear
  ENV69 = s & "]"
End Function
Function PASS69()
  Dim p, q, m, s
  s = " pass69[cur=" & GetValue("Passes.List.CurrentPass") & " "
  On Error Resume Next
  For Each p In ActiveProject.ActiveScene.Passes
    s = s & p.Name & "("
    For Each q In p.Partitions
      s = s & q.Name & ":" & q.Type & "{"
      For Each m In q.Members
        s = s & m.Name & ","
      Next
      s = s & "}"
      Err.Clear
      s = s & PROPS69(q)
      Err.Clear
    Next
    s = s & ")" & PROPS69(p) & ";"
    Err.Clear
  Next
  Err.Clear
  PASS69 = s & "]"
End Function
Function CLIP69(m)
  Dim s, x, y
  s = " clip69["
  On Error Resume Next
  If m.HasMixer() Then
    For Each x In m.Mixer.Tracks
      s = s & x.Name & "/" & x.Type & "{"
      For Each y In x.Clips
        s = s & y.Name & "/" & y.Type & PARAMS(y.TimeControl) & ";"
        Err.Clear
      Next
      s = s & "}"
      Err.Clear
    Next
  End If
  Err.Clear
  CLIP69 = s & "]"
End Function
Function SHP69(o)
  Dim c, p, s, a, i
  s = " shp69["
  On Error Resume Next
  For Each c In o.ActivePrimitive.Geometry.Clusters
    s = s & c.Name & "/" & c.Type & "/" & c.Elements.Count & "{"
    For Each p In c.Properties
      s = s & p.Name & "/" & p.Type & "="
      a = Empty
      a = p.Elements.Array
      If IsArray(a) Then
        For i = 0 To UBound(a, 2)
          If i < 12 Then s = s & R(a(0, i)) & "," & R(a(1, i)) & "," & R(a(2, i)) & ";"
        Next
      End If
      Err.Clear
    Next
    s = s & "}"
  Next
  Err.Clear
  SHP69 = s & "]"
End Function
'''
def B(n,body,setup='  Set o = CreatePrim("Cube", "MeshSurface")\n',end=''):
    T('a69.'+n,'  NewScene , False\n  Dim s, o, q, x, y, z\n  On Error Resume Next\n  s = ""\n'+setup+'  s = s & ERRS("setup")\n'+body.strip('\n')+'\n'+end+'  T = s & ERRS("end")')
P='cube.kine.local.'
# ---- expressions
for n,e in {'fc':'Fc/10','t':'T','sin':'sin(Fc*10)','cond':'cond(Fc>50, 1, 2)','ref':'cube.kine.local.posx * 2 + 1','min':'min(Fc, 20)','at':'at(cube.kine.local.posx, Fc-5)','dist':'ctr_dist(cube., sphere.)','noise':'noise(Fc)','pow':'pow(2, 3)','mod':'mod(Fc, 7)','deg':'atan2(1, 1)'}.items():
    B('expr.'+n,f'''  Set q = CreatePrim("Sphere", "MeshSurface")
  Translate q, 3, 4, 0, siRelative, siView, siObj, siXYZ
  SaveKey "{P}posx", 1, 0
  SaveKey "{P}posx", 50, 10
  SetExpr "{P}posy", "{e}"
  s = s & ERRS("SetExpr") & KEYP69("{P}posy") & AT69("{P}posy", Array(1, 5, 10, 30, 51, 100))''')
B('expr.remove',f'''  SetExpr "{P}posy", "Fc/10"
  SetValue "PlayControl.Current", 40
  RemoveAnimation "{P}posy"
  s = s & ERRS("RemoveAnimation") & KEYP69("{P}posy")''')
# ---- animation basics
B('key.default',f'''  SaveKey "{P}posx", 1, 0
  SaveKey "{P}posx", 20, 10
  SaveKey "{P}posx", 40, -5
  s = s & KEYP69("{P}posx") & AT69("{P}posx", Array(1, 5, 10, 15, 20, 25, 30, 35, 40, 60))''')
B('key.removeone',f'''  SaveKey "{P}posx", 1, 0
  SaveKey "{P}posx", 20, 10
  SaveKey "{P}posx", 40, -5
  RemoveKey "{P}posx", 20
  s = s & ERRS("RemoveKey") & KEYP69("{P}posx")''')
B('anim.removeall',f'''  SaveKey "{P}posx,{P}posy,{P}posz", 1
  SaveKey "{P}posx,{P}posy,{P}posz", 20
  RemoveAllAnimation "cube"
  s = s & ERRS("RemoveAllAnimation") & ANIM45(o)''')
B('anim.copypaste',f'''  SaveKey "{P}posx", 1, 0
  SaveKey "{P}posx", 20, 10
  CopyAnimation "{P}posx"
  s = s & ERRS("CopyAnimation")
  PasteAnimation "{P}posy", 1
  s = s & ERRS("PasteAnimation") & KEYP69("{P}posy")''')
# ---- custom parameters
B('custom.set','''  Set q = SIAddProp("Custom_Parameter_List", "cube", siDefaultPropagation, "MySet")
  s = s & ERRS("SIAddProp") & PROPS69(o)
  Set q = o.AddProperty("CustomProperty", False, "Second")
  s = s & ERRS("AddProperty") & PROPS69(o)
  Set q = o.AddProperty("CustomProperty", False, "Second")
  s = s & PROPS69(o)''')
B('custom.param','''  Set q = o.AddProperty("CustomProperty", False, "MySet")
  SIAddCustomParameter "cube.MySet", "a", siDouble, 0.5, 0, 1
  s = s & ERRS("a")
  SIAddCustomParameter "cube.MySet", "b", siInt4, 3, 0, 10
  s = s & ERRS("b")
  SIAddCustomParameter "cube.MySet", "c", siBool, True
  s = s & ERRS("c")
  SIAddCustomParameter "cube.MySet", "d", siString, "hi"
  s = s & ERRS("d")
  s = s & PDEF69(q)
  SaveKey "cube.MySet.a", 1, 0
  SaveKey "cube.MySet.a", 10, 1
  s = s & ERRS("SaveKey") & KEYP69("cube.MySet.a")
  SetValue "cube.MySet.b", 50
  s = s & ERRS("over max") & " b=" & NUM16(GetValue("cube.MySet.b"))''')
B('custom.proxy',f'''  Set q = o.AddProperty("CustomProperty", False, "MySet")
  SIAddProxyParameter "cube.MySet", "{P}posx"
  s = s & ERRS("SIAddProxyParameter") & PDEF69(q)
  SetValue "cube.MySet.posx", 5
  s = s & ERRS("SetValue") & POS(o)
  SetValue "{P}posx", 7
  s = s & " proxy=" & NUM16(GetValue("cube.MySet.posx"))''')
B('randomize',f'''  Set q = CreatePrim("Sphere", "MeshSurface")
  SelectObj "cube"
  Translate , 10, 10, 10, siAbsolute, siParent, siObj, siXYZ
  SetMarking "kine.local.pos"
  x = CMDS16(Array("RandomizeMarkedParameters", "RandomizeParameters", "Randomize"))
  s = s & x & POS(o)''')
# ---- paths
ARC='  Set o = CreatePrim("Cube", "MeshSurface")\n  Set q = CreatePrim("Arc", "NurbsCurve")\n'
B('path.cns','''  Set x = ApplyCns("Path", "cube", "arc")
  s = s & ERRS("ApplyCns") & CONST10(Array("cube"))
  For Each y In o.Kinematics.Constraints
    s = s & " cns69{" & y.Name & "/" & y.Type & PARAMS(y) & "}" & KEYP69(y.FullName & ".perc")
  Next
  s = s & AT69("cube.kine.global.posx", Array(1, 25, 50, 75, 100)) & AT69("cube.kine.global.posy", Array(1, 25, 50, 75, 100))''',ARC)
B('path.applypath','''  ApplyPath "cube", "arc"
  s = s & ERRS("ApplyPath")
  For Each y In o.Kinematics.Constraints
    s = s & " cns69{" & y.Name & "/" & y.Type & PARAMS(y) & "}" & KEYP69(y.FullName & ".perc")
  Next
  s = s & AT69("cube.kine.global.posx", Array(1, 25, 50, 75, 100)) & AT69("cube.kine.global.posy", Array(1, 25, 50, 75, 100))''',ARC)
B('path.convert',f'''  SaveKey "{P}posx,{P}posy,{P}posz", 1
  Translate o, 10, 0, 0, siAbsolute, siParent, siObj, siXYZ
  SaveKey "{P}posx,{P}posy,{P}posz", 50
  Translate o, 10, 5, 0, siAbsolute, siParent, siObj, siXYZ
  SaveKey "{P}posx,{P}posy,{P}posz", 100
  s = s & KEYP69("{P}posx")
  ConvertPosAnimToPath "cube"
  s = s & ERRS("ConvertPosAnimToPath")
  For Each y In ActiveSceneRoot.Children
    s = s & " " & y.Name & ":" & y.Type
  Next
  For Each y In o.Kinematics.Constraints
    s = s & " cns69{{" & y.Name & "/" & y.Type & "}}" & KEYP69(y.FullName & ".perc")
  Next
  s = s & CRV27(LASTOBJ()) & AT69("cube.kine.global.posx", Array(1, 25, 50, 75, 100)) & AT69("cube.kine.global.posy", Array(1, 25, 50, 75, 100))''')
# ---- shape keys
MOVE='  Translate "cube.pnt[7]", 0, 3, 0, siRelative, siGlobal, siObj, siXYZ\n'
B('shape.store',MOVE+'''  Set x = StoreShapeKey("cube", "", siShapeObjectReferenceMode, , , , , siShapeContentPrimaryShape)
  s = s & ERRS("StoreShapeKey") & SHP69(o) & PTSAT69(o, Array(1), 8) & CLIP69(ActiveSceneRoot)''')
for m in ('siShapeObjectReferenceMode','siShapeLocalReferenceMode','siShapeAbsoluteReferenceMode'):
    B('shape.save.'+m[7:-13].lower(),f'''  SaveShapeKey "cube", , {m}, 1
  s = s & ERRS("key1")
'''+MOVE+f'''  SaveShapeKey "cube", , {m}, 21
  s = s & ERRS("key2") & SHP69(o) & CLIP69(ActiveSceneRoot) & PTSAT69(o, Array(1, 6, 11, 16, 21, 30), 8)''')
B('shape.storeapply',MOVE+'''  Set x = StoreShapeKey("cube")
  s = s & ERRS("StoreShapeKey")
  FreezeObj "cube"
  s = s & ERRS("Freeze") & PTSAT69(o, Array(1), 8) & SHP69(o)''')
# ---- envelopes
CH='''  Set o = CreatePrim("Cylinder", "MeshSurface")
  Set x = Nothing
  Set y = Nothing
  Create2DSkeleton 0, -2, 0, 0, 0, 0, 0, 0, 0, 4, x, y
  AppendBone y, 0, 2, 0
'''
B('env.chain','''  ApplyFlexEnv "cylinder;root,bone,bone1,eff", False, 2
  s = s & ERRS("ApplyFlexEnv") & BONES(ActiveSceneRoot.FindChild("root")) & ENV69(o) & PTS44(o)
  Rotate "bone1", 0, 0, 45, siRelative, siLocal, siObj, siXYZ
  s = s & ERRS("Rotate") & BONES(ActiveSceneRoot.FindChild("root")) & " bent:" & PTS44(o)''',CH)
for n in (1,2,3,4):
    B(f'env.nulls.d{n}',f'''  ApplyFlexEnv "grid;null,null1,null2", False, {n}
  s = s & ERRS("ApplyFlexEnv") & ENV69(o)
  Translate "null1", 0, 5, 0, siRelative, siGlobal, siObj, siXYZ
  s = s & " moved:" & PTS44(o)''','''  Set o = CreatePrim("Grid", "MeshSurface")
  Set x = GetPrim("Null")
  Translate x, -3, 0, 0, siAbsolute, siGlobal, siObj, siXYZ
  Set y = GetPrim("Null")
  Translate y, 0, 0, 1, siAbsolute, siGlobal, siObj, siXYZ
  Set z = GetPrim("Null")
  Translate z, 3, 0, 0, siAbsolute, siGlobal, siObj, siXYZ
''')
N2='''  Set o = CreatePrim("Grid", "MeshSurface")
  Set x = GetPrim("Null")
  Translate x, -3, 0, 0, siAbsolute, siGlobal, siObj, siXYZ
  Set y = GetPrim("Null")
  Translate y, 3, 0, 0, siAbsolute, siGlobal, siObj, siXYZ
  ApplyFlexEnv "grid;null,null1", False, 2
'''
B('env.remove','''  Translate "null1", 0, 5, 0, siRelative, siGlobal, siObj, siXYZ
  RemoveFlexEnv "grid"
  s = s & ERRS("RemoveFlexEnv") & ENV69(o) & PTS44(o)''',N2)
B('env.setref','''  Translate "null1", 0, 5, 0, siRelative, siGlobal, siObj, siXYZ
  SetReferencePoses "null1"
  s = s & ERRS("SetReferencePoses") & PTS44(o)
  ResetActor "grid"
  s = s & ERRS("ResetActor") & POS(y) & PTS44(o)''',N2)
B('env.smooth','''  s = s & ENV69(o)
  Set z = ApplyOp("SmoothEnvelopeWeights", "grid")
  s = s & ERRS("smooth") & " after" & ENV69(o)''',N2)
B('env.rotate','''  Rotate "null1", 0, 0, 60, siRelative, siLocal, siObj, siXYZ
  s = s & PTS44(o)
  Scale "null1", 2, 1, 1, siRelative, siLocal, siObj, siXYZ
  s = s & " scaled" & PTS44(o)''',N2)
# ---- actions and plotting
KEYS=f'  Set o = CreatePrim("Cube", "MeshSurface")\n  SaveKey "{P}posx", 1, 0\n  SaveKey "{P}posx", 20, 10\n  SaveKey "{P}rotz", 5, 0\n  SaveKey "{P}rotz", 15, 90\n'
for mode in range(1,9):
    B(f'action.store.m{mode}',f'''  Set x = StoreAction(, "{P}posx,{P}posy,{P}rotz", {mode}, "Act", False, 1, 20)
  s = s & ERRS("StoreAction") & SRCS16() & ANIM45(o)''',KEYS)
B('action.apply',f'''  Set x = StoreAction(, "{P}posx,{P}rotz", 2, "Act", True, 1, 20)
  s = s & ERRS("StoreAction") & ANIM45(o)
  ApplyAction x, , True, 11
  s = s & ERRS("ApplyAction") & KEYP69("{P}posx") & KEYP69("{P}rotz")''',KEYS)
B('action.clip',f'''  Set x = StoreAction(, "{P}posx,{P}rotz", 2, "Act", True, 1, 20)
  Set y = AddClip("Scene_Root", x, , , 31)
  s = s & ERRS("AddClip") & CLIP69(ActiveSceneRoot) & AT69("{P}posx", Array(1, 31, 40, 50, 60))''',KEYS)
B('plot.expr',f'''  SetExpr "{P}posy", "sin(Fc*10)"
  Set x = PlotToAction("{P}posy", "plot", 1, 10, 1, 20, 3, False)
  s = s & ERRS("PlotToAction") & SRCS16() & KEYP69("{P}posy")
  PlotAndApplyActions "{P}posy", "plot", 1, 10, 1, 20, 3, False
  s = s & ERRS("PlotAndApplyActions") & KEYP69("{P}posy")''')
# ---- render: passes, partitions, properties
B('pass.default','  s = s & PASS69()')
for n in ('Pass','RGBA_Matte_Pass','White_Matte_Pass','Isolate_Matte_Pass','Depth_Pass','Shadow_Pass','Reflection_Pass','Refraction_Pass','Ambient_Pass','Diffuse_Pass','Highlight_Pass','Toon_Pass'):
    B('pass.new.'+n.lower(),f'''  Set x = CreatePass("{n}", "{n}")
  s = s & ERRS("CreatePass") & PASS69()''')
B('pass.partition','''  Set x = CreatePass("Pass", "P2")
  s = s & ERRS("CreatePass")
  Set y = CreatePartition("Passes.P2", "Part1", "cube")
  s = s & ERRS("CreatePartition") & PASS69()
  Set z = CreatePrim("Sphere", "MeshSurface")
  s = s & " newobj" & PASS69()
  AddToPartition "Passes.P2.Part1", "sphere"
  s = s & ERRS("AddToPartition") & PASS69()
  RemoveFromPartition "Passes.P2.Part1", "cube"
  s = s & ERRS("RemoveFromPartition") & PASS69()
  DeleteObj "Passes.P2.Part1"
  s = s & ERRS("Delete") & PASS69()''')
B('pass.duplicate','''  SetCurrentPass "Passes.Default_Pass"
  Set x = Duplicate("Passes.Default_Pass")
  s = s & ERRS("Duplicate") & PASS69()
  DeleteObj "Passes.Default_Pass"
  s = s & ERRS("Delete") & PASS69()''')
B('rprop.all','''  For Each q In Array("Ambient Lighting", "Glow", "Motion Blur", "User Motion", "Lens Flare", "Volumic")
    AddProp q, "cube"
    s = s & ERRS("AddProp " & q) & PROPS69(o)
  Next''')
B('rprop.camera','''  For Each q In Array("Lens Flare", "Glow", "Volumic")
    AddProp q, "light"
    s = s & ERRS("AddProp " & q)
  Next
  For Each y In ActiveSceneRoot.FindChild("light").Properties
    s = s & " p69{" & y.Name & "/" & y.Type & PARAMS(y) & "}"
  Next''')
for n in ('Glow','Motion Blur','User Motion','Ambient Lighting'):
    B('rprop.params.'+n.lower().replace(' ',''),f'''  AddProp "{n}", "cube"
  s = s & ERRS("AddProp")
  For Each y In o.LocalProperties
    s = s & " p69{{" & y.Name & "/" & y.Type & PARAMS(y) & "}}"
  Next''')
