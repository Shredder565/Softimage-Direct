# Batch 31: behaviour of the envelope tools, guides, tags, keyable and character-key-set actions, plotting and custom parameter editing. Helpers of batch 30.
def B(n,body,setup='  Set o = CreatePrim("Cube", "MeshSurface")\n',end=''):
    T('a72.'+n,'  NewScene , False\n  Dim s, o, q, x, y, z\n  On Error Resume Next\n  s = ""\n'+setup+'  s = s & ERRS("setup")\n'+body.strip('\n')+'\n'+end+'  T = s & ERRS("end")')

N0='''  Set o = CreatePrim("Grid", "MeshSurface")
  Set x = GetPrim("Null")
  Translate x, -3, 0, 0, siAbsolute, siGlobal, siObj, siXYZ
  Set y = GetPrim("Null")
  Translate y, 3, 0, 0, siAbsolute, siGlobal, siObj, siXYZ
'''
N2=N0+'  ApplyFlexEnv "grid;null,null1", False, 2\n'
N3=N0+'''  Set z = GetPrim("Null")
  Translate z, 0, 0, 3, siAbsolute, siGlobal, siObj, siXYZ
  ApplyFlexEnv "grid;null,null1,null2", False, 2
'''
PR='grid.polymsh.cls.EnvelopWeightCls.Envelope_Weights'
E='ENV69(o)'
B('smooth.all',f'  SISmoothEnvWght "{PR}"\n  s = s & ERRS("smooth") & {E}\n  SISmoothEnvWght "{PR}"\n  s = s & ERRS("smooth2") & {E}',N2)
B('smooth.pts',f'  SISmoothEnvWght "{PR}", "grid.pnt[0,40]"\n  s = s & ERRS("smooth") & {E}',N2)
B('smooth.three',f'  SISmoothEnvWght "{PR}"\n  s = s & ERRS("smooth") & {E}\n  For Each z In o.ActivePrimitive.ConstructionHistory\n    s = s & " op:" & z.Name & "/" & z.Type\n  Next\n  Set q = o.ActivePrimitive.Geometry.Clusters(0).Properties(0)\n  For Each z In q.NestedObjects\n    s = s & " nest:" & z.Name & "/" & z.Type & PARAMS(z)\n    Err.Clear\n  Next',N3)
for md in (0,1,2):
    B(f'modify.m{md}',f'  SIModifyFlexEnvWght "{PR}", "null", "grid.pnt[0,40,80]", {md}, 30, True\n  s = s & ERRS("mod") & {E}\n  SIModifyFlexEnvWght "{PR}", "null", "grid.pnt[0,40,80]", {md}, 20, False\n  s = s & ERRS("mod2") & {E}',N3)
B('localassign.near',f'  Translate y, 3, 5, 0, siAbsolute, siGlobal, siObj, siXYZ\n  SILocalAssignFlexEnv "grid.pnt[0-40]", "null,null1", False, 2\n  s = s & ERRS("la") & {E} & PTS44(o)',N3)
B('localassign.all',f'  LocalAssignFlexEnv "grid.pnt[0-40]", "null,null2", 2\n  s = s & ERRS("la") & {E}',N3)
B('localassign.none',f'  LocalAssignFlexEnv "grid.pnt[0-40]", , 3\n  s = s & ERRS("la") & {E}',N3)
B('resetpts',f'  ResetFlexEnvPtsAssignment "grid.pnt[0-9]"\n  s = s & ERRS("reset") & {E}\n  Translate y, 3, 5, 0, siAbsolute, siGlobal, siObj, siXYZ\n  s = s & PTS44(o)',N2)
B('limit',f'  LimitEnvelopeDeformers "{PR}", , 1\n  s = s & ERRS("limit") & {E}',N3)
B('refposes','''  Translate y, 3, 5, 0, siAbsolute, siGlobal, siObj, siXYZ
  s = s & PTS44(o)
  SetEnvelopeRefPoses "grid"
  s = s & ERRS("obj") & PTS44(o)
  SetEnvelopeRefPoses "null1"
  s = s & ERRS("deformer") & PTS44(o)
  Translate y, 0, 0, 0, siAbsolute, siGlobal, siObj, siXYZ
  s = s & " moved" & PTS44(o)
  ResetActor "grid"
  s = s & POS(y)''',N2)
B('resetparam','''  Translate y, 3, 5, 0, siAbsolute, siGlobal, siObj, siXYZ
  Rotate y, 10, 20, 30, siAbsolute, siGlobal, siObj, siXYZ
  Scale y, 2, 2, 2, siAbsolute, siParent, siObj, siXYZ
  ResetActor "grid"
  s = s & ERRS("reset") & POS(y)''',N2)
B('lockpts',f'  LockEnvelopePointWeights "{PR}", "grid.pnt[0]", True\n  s = s & ERRS("lock")\n  SIModifyFlexEnvWght "{PR}", "null", "grid.pnt[0,1]", 0, 30, True\n  s = s & ERRS("mod") & {E}\n  SISmoothEnvWght "{PR}"\n  s = s & ERRS("smooth") & {E}\n  LockEnvelopePointWeights "{PR}", "grid.pnt[0]", False\n  SIModifyFlexEnvWght "{PR}", "null", "grid.pnt[0,1]", 0, 30, True\n  s = s & ERRS("unlocked") & {E}',N3)
B('lockdef',f'  LockEnvelopeDeformerWeights "{PR}", "null", True\n  s = s & ERRS("lock")\n  SIModifyFlexEnvWght "{PR}", "null1", "grid.pnt[0,40]", 0, 30, True\n  s = s & ERRS("mod") & {E}',N3)
L_R='''  Set o = CreatePrim("Grid", "MeshSurface")
  Set x = GetPrim("Null", "L_arm")
  Translate x, 3, 0, 0, siAbsolute, siGlobal, siObj, siXYZ
  Set y = GetPrim("Null", "R_arm")
  Translate y, -3, 0, 0, siAbsolute, siGlobal, siObj, siXYZ
  Set z = GetPrim("Null", "spine")
  Translate z, 0, 0, 1, siAbsolute, siGlobal, siObj, siXYZ
  ApplyFlexEnv "grid;L_arm,R_arm,spine", False, 2
'''
for a in (0,1,2):
    B(f'mirror.axis{a}',f'''  SelectObj "grid"
  Set q = CreateSymmetryMappingTemplate("L_arm,R_arm,spine", True, {a}, True)
  s = s & ERRS("template")
  s = s & " q=" & TypeName(q) & " " & q.Name & "/" & q.Type & PARAMS(q)
  s = s & ERRS("params")
  For Each y In o.ActivePrimitive.Geometry.Clusters
    s = s & " cls:" & y.Name & "/" & y.Type
  Next
  SIModifyFlexEnvWght "{PR}", "L_arm", "grid.pnt[8,17]", 0, 25, True
  s = s & ERRS("mod") & {E}
  SymEnvWeight "{PR}", "grid.pnt[8,17]", q, {a}
  s = s & ERRS("sym") & {E}''',L_R)
B('mirror.symmap',f'''  Set q = CreateSymmetryMap("SymmetryMap", "grid")
  s = s & ERRS("map")
  Set q = CreateSymmetryMappingTemplate("L_arm,R_arm,spine", True, 0, False)
  s = s & ERRS("template") & " q=" & TypeName(q)
  For Each x In ActiveSceneRoot.Properties
    s = s & " " & x.Name & "/" & x.Type
  Next
  For Each x In ActiveSceneRoot.Properties("MixerProp").NestedObjects
    s = s & " mix:" & x.Name & "/" & x.Type
  Next
  s = s & ERRS("list")''',L_R)
# guides, rigs, tags
KT='''  Set z = ActiveSceneRoot.FindChildren("*")
  s = s & " n=" & z.Count & " "
  For Each y In z
    s = s & y.Name & "/" & y.Type & "@" & R(y.Kinematics.Global.PosX.Value) & "," & R(y.Kinematics.Global.PosY.Value) & "," & R(y.Kinematics.Global.PosZ.Value) & "<" & y.Parent.Name & ";"
    Err.Clear
  Next
'''
for n,c in {'biped':'GetProportionalGuide "BipedPropGuide", 0, 0','dogleg':'GetProportionalGuide "Biped_DogLeg_Guide", 0, 0','quad':'GetPresetModel "Quadruped_Guide", "Quadruped_Guide"'}.items():
    B('guide.'+n,f'  {c}\n  s = s & ERRS("guide")\n'+KT,'')
B('tag','''  TagObject "cube", "CenterOfGravity"
  s = s & ERRS("cog") & PROPS69(o)
  TagObject "cube", "LeftFoot"
  s = s & ERRS("left") & PROPS69(o)
  For Each y In o.LocalProperties
    If y.Type <> "kine" And y.Type <> "visibility" Then s = s & " p:" & y.Name & "/" & y.Type & PARAMS(y)
    Err.Clear
  Next''')
for op in ('Select','Activate','Deactivate','Remove'):
    B('extcns.'+op.lower(),f'''  {op}ExternalConstraints "Model"
  s = s & ERRS("{op}") & " sel=" & Selection.GetAsText()
  For Each y In o.Kinematics.Constraints
    s = s & " cns:" & y.Name & " active=" & NUM16(y.Parameters("active").Value)
  Next
  s = s & POS(o)''','''  Set o = CreatePrim("Cube", "MeshSurface")
  Set q = CreateModel("cube", "Model")
  Set x = GetPrim("Null")
  Translate x, 3, 4, 5, siAbsolute, siGlobal, siObj, siXYZ
  ApplyCns "Position", o, x
''')
# keyable parameters and character key sets
K='''  Set o = CreatePrim("Cube", "MeshSurface")
  SaveKey "cube.kine.local.posx", 1, 0
  SaveKey "cube.kine.local.posx", 20, 10
  SaveKey "cube.kine.local.rotz", 5, 0
  SaveKey "cube.kine.local.rotz", 15, 90
  SetExpr "cube.kine.local.posy", "Fc/10"
'''
B('keyable.default','''  For Each y In Array("posx", "posy", "posz", "rotx", "roty", "rotz", "sclx", "scly", "sclz")
    s = s & " " & y & "=" & o.Kinematics.Local.Parameters(y).Capabilities & "/" & o.Kinematics.Local.Parameters(y).Keyable
    Err.Clear
  Next''',K)
for m in (1,2,4,5,6,7,8,9,10,11,12):
    B(f'keyable.store{m}',f'''  SelectObj "cube"
  SetKeyableAttributes "cube", "kine.local.posx,kine.local.posy,kine.local.posz,kine.local.rotz", siKeyableAttributeKeyable
  s = s & ERRS("keyable")
  Set y = StoreAction(, , {m}, "Act", False)
  s = s & ERRS("StoreAction") & SRCS16()''',K)
B('cks.current','''  Set x = CreateCharacterKeySet("cube.kine.local.posx,cube.kine.local.rotz,cube.kine.local.posz", "CKS")
  s = s & ERRS("create") & " cur=" & GetCurrentCharacterKeySet()
  s = s & ERRS("current")
  Set q = ActiveSceneRoot.Properties("CKS")
  s = s & PDEF69(q)
  SetValue "PlayControl.Current", 30
  SaveKeyOnCharacterKeySet
  s = s & ERRS("SaveKeyOnCKS") & KEYP69("cube.kine.local.posx") & KEYP69("cube.kine.local.posz")
  RemoveKeyOnCharacterKeySet
  s = s & ERRS("RemoveKeyOnCKS") & KEYP69("cube.kine.local.posx")''',K)
for m in (9,10,11,12,13,14):
    B(f'cks.store{m}',f'''  Set x = CreateCharacterKeySet("cube.kine.local.posx,cube.kine.local.rotz,cube.kine.local.posz", "CKS")
  Set y = StoreAction(, , {m}, "Act", False)
  s = s & ERRS("StoreAction") & SRCS16()''',K)
B('plot.keyable','''  SelectObj "cube"
  PlotKeyableToActions "cube", "plot", 1, 10, 3, 20, 3, False
  s = s & ERRS("plot") & SRCS16()
  For Each y In Array("posx", "posy", "posz", "rotz", "sclx")
    s = s & KEYP69("cube.kine.local." & y)
  Next''',K)
B('plot.cns','''  Set x = GetPrim("Null")
  SaveKey "null.kine.local.posx", 1, 0
  SaveKey "null.kine.local.posx", 10, 9
  Set o = CreatePrim("Cube", "MeshSurface")
  ApplyCns "Position", o, x
  PlotConstrainedTransformsToActions "cube", "plot", 1, 10, 3, 20, 3, False
  s = s & ERRS("plot") & SRCS16()
  For Each y In Array("posx", "posy", "rotz", "sclx")
    s = s & KEYP69("cube.kine.local." & y)
  Next
  s = s & " cns=" & o.Kinematics.Constraints.Count''','')
B('plot.shape','''  Set o = CreatePrim("Grid", "MeshSurface")
  Set x = ApplyOp("Twist", "grid")
  SaveKey "grid.polymsh.twistop.angle", 1, 0
  SaveKey "grid.polymsh.twistop.angle", 9, 90
  PlotShape "grid", "PS", 1, 9, 4, False
  s = s & ERRS("PlotShape") & CLIP69(ActiveSceneRoot)
  For Each y In o.ActivePrimitive.Geometry.Clusters
    s = s & " " & y.Name & "/" & y.Elements.Count & ":"
    For Each z In y.Properties
      s = s & z.Name & "/" & z.Type & ","
    Next
  Next''','')
# custom parameter editing
Q='  Set o = CreatePrim("Cube", "MeshSurface")\n  Set q = o.AddProperty("CustomProperty", False, "MySet")\n  SIAddCustomParameter "cube.MySet", "a", siDouble, 0.5, 0, 1\n  SIAddCustomParameter "cube.MySet", "b", siDouble, 0.5, 0, 1\n'
B('cust.remove','  RemoveCustomParam "cube.MySet.a"\n  s = s & ERRS("remove") & PDEF69(q)',Q)
B('cust.edit','''  EditParameterDefinition "cube.MySet.a", "aa", siDouble, -5, 5, -2, 2, "Fancy A", "desc", siAnimatable
  s = s & ERRS("edit") & PDEF69(q)
  EditParameterDefinition "cube.MySet.b", "b", siInt4, 0, 1, 0, 1, "", "", siAnimatable
  s = s & ERRS("type") & PDEF69(q)''',Q)
B('cust.proxyremove','  AddProxyParam "cube.MySet", "cube.kine.local.posx"\n  RemoveCustomParam "cube.MySet.cube_posx"\n  s = s & ERRS("remove") & PDEF69(q)',Q)
B('displayinfo','''  SelectObj "cube"
  SetMarking "kine.local.pos"
  CreateDisplayInfo "cube", "DisplayInfoMarkedParams", False
  s = s & ERRS("displayinfo")
  For Each y In o.LocalProperties
    s = s & " " & y.Name & "/" & y.Type
  Next
  For Each y In ActiveSceneRoot.Properties
    s = s & " root:" & y.Name & "/" & y.Type
  Next''')
B('neutral','''  Translate o, 1, 2, 3, siAbsolute, siParent, siObj, siXYZ
  Rotate o, 10, 20, 30, siAbsolute, siParent, siObj, siXYZ
  SetNeutralPose "cube", siSRT, False
  s = s & ERRS("set") & SRT71(o) & POS(o)
  Translate o, 1, 0, 0, siAbsolute, siParent, siObj, siXYZ
  s = s & " moved" & SRT71(o) & POS(o)
  SetNeutralPose "cube", siSRT, True
  s = s & ERRS("reset") & SRT71(o) & POS(o)''')
B('deformkey','''  SaveDeformKey "cube"
  s = s & ERRS("save") & PROPS69(o)
  ApplyDeformKey "cube"
  s = s & ERRS("apply")''')
