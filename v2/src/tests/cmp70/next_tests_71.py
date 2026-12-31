# Batch 30: omitted Translate/Rotate/Scale values, custom parameters, envelope tools, shapes, character key sets, trajectory; command names still unknown. Uses the helpers of batch 29.
def B(n,body,setup='  Set o = CreatePrim("Cube", "MeshSurface")\n',end=''):
    T('a71.'+n,'  NewScene , False\n  Dim s, o, q, x, y, z\n  On Error Resume Next\n  s = ""\n'+setup+'  s = s & ERRS("setup")\n'+body.strip('\n')+'\n'+end+'  T = s & ERRS("end")')
HELP += r'''
Function CFIND71(keys)
  Dim c, a, s, sn, cn, k, hit, n
  s = ""
  n = 0
  On Error Resume Next
  For Each c In Application.Commands
    sn = ""
    sn = c.ScriptingName
    cn = ""
    cn = c.Name
    Err.Clear
    hit = False
    For Each k In keys
      If InStr(1, LCase(sn & " " & cn), LCase(k)) > 0 Then hit = True
    Next
    If hit Then
      n = n + 1
      s = s & " cf71[" & cn & "|" & sn & "|"
      For Each a In c.Arguments
        s = s & a.Name
        Err.Clear
        s = s & "=" & NUM16(a.Value)
        Err.Clear
        s = s & ";"
      Next
      Err.Clear
      s = s & "]"
    End If
  Next
  Err.Clear
  CFIND71 = s & " n=" & n
End Function
Function SRT71(o)
  Dim c, s
  s = " srt71["
  On Error Resume Next
  For Each c In Array("posx", "posy", "posz", "rotx", "roty", "rotz", "sclx", "scly", "sclz")
    s = s & R(o.Kinematics.Local.Parameters(c).Value) & ","
    Err.Clear
  Next
  SRT71 = s & "]"
End Function
'''
for k,v in {'env':['envelope','weight','refer','reassign','actor','deformer'],'sym':['mirror','symmetr','bounding','volume'],'char':['guide','biped','quadruped','rig','tag','character','keyable','key set'],'cust':['custom','proxy','displayinfo','display info','bracket','sample','param'],'act':['template','action','plot','mixer','clip'],'shape':['shape','deform key','deformkey'],'traj':['trajector','path','neutral','pose']}.items():
    B('find.'+k,'  s = s & CFIND71(Array('+','.join('"%s"'%x for x in v)+'))')
S0='''  Set o = CreatePrim("Cube", "MeshSurface")
  Translate o, 1, 2, 3, siAbsolute, siParent, siObj, siXYZ
  Rotate o, 10, 20, 30, siAbsolute, siParent, siObj, siXYZ
  Scale o, 2, 3, 4, siAbsolute, siParent, siObj, siXYZ
'''
for w,vals in {'Translate':('5','6','7'),'Rotate':('40','50','60'),'Scale':('1.5','2.5','0.5')}.items():
    for mode in ('siAbsolute','siRelative'):
        for i in range(4):
            a=[vals[j] if j==i else '' for j in range(3)] if i<3 else [vals[0],vals[1],'']
            for ref in (('siParent',) if w!='Translate' else ('siParent','siGlobal')):
                B(f'omit.{w}.{mode[2:]}.{ref[2:]}.{i}'.lower(),f'  {w} o, {a[0]}, {a[1]}, {a[2]}, {mode}, {ref}, siObj, siXYZ\n  s = s & ERRS("do") & SRT71(o)',S0)
B('omit.xonly','  Translate o, 5, , , siAbsolute, siParent, siObj, siX\n  s = s & ERRS("do") & SRT71(o)\n  Translate o, , 9, , siAbsolute, siParent, siObj, siY\n  s = s & ERRS("y") & SRT71(o)\n  Rotate o, , , 9, siAbsolute, siParent, siObj, siZ\n  s = s & ERRS("z") & SRT71(o)\n  Scale o, , 9, , siAbsolute, siParent, siObj, siY\n  s = s & ERRS("s") & SRT71(o)',S0)
Q='  Set o = CreatePrim("Cube", "MeshSurface")\n  Set q = o.AddProperty("CustomProperty", False, "MySet")\n'
B('cust.dup','''  SIAddCustomParameter "cube.MySet", "a", siDouble, 0.5, 0, 1
  SIAddCustomParameter "cube.MySet", "a", siDouble, 0.25, 0, 1
  s = s & ERRS("dup") & PDEF69(q)
  SIAddCustomParameter "cube.MySet", "a b", siDouble, 0.5, 0, 1
  s = s & ERRS("space") & PDEF69(q)
  SIAddCustomParameter "cube.MySet", "1x", siDouble, 0.5, 0, 1
  s = s & ERRS("digit") & PDEF69(q)''',Q)
B('cust.types','''  SIAddCustomParameter "cube.MySet", "i", siInt4, 3.7, 0, 10
  SIAddCustomParameter "cube.MySet", "out", siDouble, 50, 0, 10
  SIAddCustomParameter "cube.MySet", "swap", siDouble, 5, 10, 0
  SIAddCustomParameter "cube.MySet", "f", siFloat, 0.1, 0, 1
  SIAddCustomParameter "cube.MySet", "u", siUByte, 7
  s = s & ERRS("add") & PDEF69(q)
  SetValue "cube.MySet.i", 4.6
  s = s & " i=" & NUM16(GetValue("cube.MySet.i"))
  SetValue "cube.MySet.i", -1
  s = s & ERRS("neg") & " i=" & NUM16(GetValue("cube.MySet.i"))''',Q)
B('cust.delete','''  SIAddCustomParameter "cube.MySet", "a", siDouble, 0.5, 0, 1
  SIAddCustomParameter "cube.MySet", "b", siDouble, 0.5, 0, 1
  SIAddCustomParameter "cube.MySet", "c", siDouble, 0.5, 0, 1
  DeleteObj "cube.MySet.b"
  s = s & ERRS("DeleteObj") & PDEF69(q)
  DeleteObj "cube.MySet"
  s = s & ERRS("DeleteSet") & PROPS69(o)''',Q)
B('cust.setname','''  AddProp "Custom_parameter_list", "cube"
  s = s & ERRS("1") & PROPS69(o)
  AddProp "Custom_parameter_list", "cube"
  s = s & ERRS("2") & PROPS69(o)
  AddProp "Custom_parameter_list", "cube", , "My Set"
  s = s & ERRS("3") & PROPS69(o)''',"  Set o = CreatePrim(\"Cube\", \"MeshSurface\")\n")
B('cust.proxynames','''  AddProxyParam "cube.MySet", "cube.kine.local.posx"
  AddProxyParam "cube.MySet", "cube.kine.local.posx"
  AddProxyParam "cube.MySet", "sphere.kine.local.posx"
  AddProxyParam "cube.MySet", "cube.kine.local.pos"
  s = s & ERRS("add") & PDEF69(q)
  SetValue "cube.MySet.cube_posx", 5
  s = s & ERRS("set") & POS(o)
  DeleteObj "cube.MySet.cube_posx"
  s = s & ERRS("delete") & PDEF69(q) & POS(o)''',Q+'  Set z = CreatePrim("Sphere", "MeshSurface")\n')
B('cust.expr','''  SIAddCustomParameter "cube.MySet", "a", siDouble, 0.5, 0, 1
  SetExpr "cube.kine.local.posy", "cube.MySet.a * 10"
  s = s & ERRS("SetExpr") & KEYP69("cube.kine.local.posy")
  SetValue "cube.MySet.a", 0.8
  s = s & " y=" & NUM16(GetValue("cube.kine.local.posy"))''',Q)
N2='''  Set o = CreatePrim("Grid", "MeshSurface")
  Set x = GetPrim("Null")
  Translate x, -3, 0, 0, siAbsolute, siGlobal, siObj, siXYZ
  Set y = GetPrim("Null")
  Translate y, 3, 0, 0, siAbsolute, siGlobal, siObj, siXYZ
  ApplyFlexEnv "grid;null,null1", False, 2
'''
PR='grid.polymsh.cls.EnvelopWeightCls.Envelope_Weights'
for i,t in enumerate((PR,'grid.polymsh.cls.EnvelopWeightCls','grid.pnt[0-20]')):
    B(f'env.smooth{i}',f'''  Set z = Nothing
  Set z = ApplyOp("SmoothEnvelopeWeights", "{t}")
  s = s & ERRS("ApplyOp") & " z=" & TypeName(z)
  s = s & PARAMS(z(0))
  s = s & ERRS("params") & ENV69(o)''',N2)
for lim in (1,2,3):
    B(f'env.limit{lim}',f'''  Set z = GetPrim("Null")
  Translate z, 0, 0, 3, siAbsolute, siGlobal, siObj, siXYZ
  SetValue "{PR}.deflimit", {lim}
  s = s & ERRS("limit") & ENV69(o)''',N2)
B('env.nbdef','''  SetValue "%s.autoenvassign.defnbskelobj", 1
  s = s & ERRS("one") & ENV69(o)
  SetValue "%s.autoenvassign.defnbskelobj", 3
  s = s & ERRS("three") & ENV69(o)'''%(PR,PR),N2+'  Set z = GetPrim("Null")\n  Translate z, 0, 0, 3, siAbsolute, siGlobal, siObj, siXYZ\n  ApplyFlexEnv "grid;null2", True, 2\n')
B('env.method','''  SetValue "%s.autoenvassign.autoassignmeth", 1
  s = s & ERRS("m1") & ENV69(o)
  SetValue "%s.autoenvassign.autoassignmeth", 2
  s = s & ERRS("m2") & ENV69(o)'''%(PR,PR),N2)
B('env.lock',f'''  LockEnvelopeWeights "{PR}", Array(0, 1), "null", True
  s = s & ERRS("lock")
  LockEnvelopeWeights "{PR}", "", "", True
  s = s & ERRS("lock all")
  ClearEnvelopeWeightLocks "{PR}"
  s = s & ERRS("clear")''',N2)
B('env.select','''  SelectObj "grid"
  SelectDeformersFromEnvelope "grid"
  s = s & ERRS("select") & " sel=" & Selection.GetAsText()''',N2)
B('env.symtemplate','''  Set z = CreateSymmetryMappingTemplate("", True, 0, True)
  s = s & ERRS("template") & " " & z.Name & "/" & z.Type & PARAMS(z)''',N2.replace('  ApplyFlexEnv "grid;null,null1", False, 2\n','')+'  SelectObj "grid"\n')
B('env.bvol','''  Set z = CreatePrim("Sphere", "MeshSurface")
  AssociateEnvelopeBoundingVolume "grid,null,sphere", "Inclusive"
  s = s & ERRS("assoc")
  For Each q In y.Properties
    s = s & " " & q.Name & "/" & q.Type
  Next
  For Each q In x.Properties
    s = s & " x:" & q.Name & "/" & q.Type & PARAMS(q)
  Next
  s = s & ENV69(o)''',N2)
SM='  Set o = CreatePrim("Cube", "MeshSurface")\n  SetValue "Context.constructionmode", siConstructionModePrimaryShape\n'
MV='  Translate "cube.pnt[7]", 0, 3, 0, siRelative, siGlobal, siObj, siXYZ\n'
ST=', siShapeObjectReferenceMode, , , , siShapeContentPrimaryShape)\n'
E0='  SetValue "Context.constructionmode", siConstructionModeModeling\n'
for m in ('siShapeObjectReferenceMode','siShapeLocalReferenceMode'):
    B('shape.select.'+m[7:-13].lower(),f'''  SelectShapeKey "cube", "sphere", {m}, True, False
  s = s & ERRS("SelectShapeKey") & SHP69(o) & PTSAT69(o, Array(1), 8)''','  Set o = CreatePrim("Cube", "MeshSurface")\n  Set q = CreatePrim("Cube", "MeshSurface", "sphere")\n  Translate "sphere.pnt[7]", 0, 3, 0, siRelative, siGlobal, siObj, siXYZ\n')
B('shape.replace','  Set x = StoreShapeKey("cube", "A"'+ST+'''  s = s & ERRS("A") & SHP69(o)
  Translate "cube.pnt[0]", 0, -2, 0, siRelative, siGlobal, siObj, siXYZ
  ReplaceShapeKey x
  s = s & ERRS("ReplaceShapeKey") & SHP69(o) & PTSAT69(o, Array(1), 8)\n'''+E0,SM+MV)
B('shape.apply2','  Set x = StoreShapeKey("cube", "A"'+ST+E0+'''  FreezeObj "cube"
  s = s & ERRS("Freeze") & SHP69(o)
  For Each z In o.ActivePrimitive.ConstructionHistory
    s = s & " op:" & z.Name & "/" & z.Type
  Next
  s = s & PTSAT69(o, Array(1), 8)''',SM+MV)
B('shape.key3','''  SaveShapeKey "cube", , , 1, , , , , siShapeObjectReferenceMode
'''+MV+'''  SaveShapeKey "cube", , , 11, , , , , siShapeObjectReferenceMode
  Translate "cube.pnt[7]", 0, -1, 2, siRelative, siGlobal, siObj, siXYZ
  SaveShapeKey "cube", , , 31, , , , , siShapeObjectReferenceMode
  s = s & ERRS("keys") & SHP69(o) & PTSAT69(o, Array(1, 4, 8, 11, 16, 21, 26, 31, 40), 8)\n'''+E0,SM)
KEYS='  Set o = CreatePrim("Cube", "MeshSurface")\n  SaveKey "cube.kine.local.posx", 1, 0\n  SaveKey "cube.kine.local.posx", 20, 10\n  SaveKey "cube.kine.local.rotz", 5, 0\n  SaveKey "cube.kine.local.rotz", 15, 90\n'
B('cks.make','''  Set x = CreateCharacterKeySet("cube.kine.local.posx,cube.kine.local.rotz", "CKS")
  s = s & ERRS("create")
  For Each y In ActiveSceneRoot.Properties
    s = s & " " & y.Name & "/" & y.Type
  Next
  s = s & " x=" & TypeName(x) & PDEF69(x)
  s = s & ERRS("list")''',KEYS)
for m in range(1,14):
    B(f'cks.store{m}',f'''  Set x = CreateCharacterKeySet("cube.kine.local.posx,cube.kine.local.rotz", "CKS")
  s = s & ERRS("create")
  Set y = StoreAction("Scene_Root", "Scene_Root.CKS", {m}, "Act", False)
  s = s & ERRS("StoreAction") & SRCS16()''',KEYS)
for m in range(1,14):
    B(f'store.obj{m}',f'''  SelectObj "cube"
  Set y = StoreAction("Scene_Root", "cube", {m}, "Act", False)
  s = s & ERRS("StoreAction") & SRCS16()''',KEYS+'  SetExpr "cube.kine.local.posy", "Fc/10"\n')
for n in ('MakeBipedGuide','MakeQuadrupedGuide'): B('char.'+n.lower(),f'  {n}\n  s = s & ERRS("{n}") & KIDS70()','')
ARC='  Set o = CreatePrim("Sphere", "MeshSurface")\n  Set q = CreatePrim("Arc", "NurbsCurve")\n'
FR='Array(1, 2, 5, 8, 15, 30, 60, 100)'
for i,p in enumerate(('','  SetValue "sphere.kine.trajcns.startframe", 10\n','  Scale q, 2, 1, 1, siAbsolute, siParent, siObj, siXYZ\n')):
    B(f'traj{i}',f'''  ApplyCns "Trajectory", "sphere", "arc"
  s = s & ERRS("ApplyCns")
{p}  s = s & ERRS("set")
  For Each y In o.Kinematics.Constraints
    s = s & " cns:" & y.Name & "/" & y.Type & PARAMS(y)
  Next
  s = s & AT69("sphere.kine.global.posx", {FR}) & AT69("sphere.kine.global.posy", {FR})''',ARC)
