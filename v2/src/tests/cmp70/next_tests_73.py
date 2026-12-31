# Batch 32: follow-up of batch 31 (smoothing formula, mirroring, local reassignment, keyable actions, constraints outside a model). Helpers of batch 31.
def B(n,body,setup='  Set o = CreatePrim("Cube", "MeshSurface")\n',end=''):
    T('a73.'+n,'  NewScene , False\n  Dim s, o, q, x, y, z\n  On Error Resume Next\n  s = ""\n'+setup+'  s = s & ERRS("setup")\n'+body.strip('\n')+'\n'+end+'  T = s & ERRS("end")')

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
K='''  Set o = CreatePrim("Cube", "MeshSurface")
  SaveKey "cube.kine.local.posx", 1, 0
  SaveKey "cube.kine.local.posx", 20, 10
  SaveKey "cube.kine.local.rotz", 5, 0
  SaveKey "cube.kine.local.rotz", 15, 90
  SetExpr "cube.kine.local.posy", "Fc/10"
'''

for n,p in {'a':'0,4,10,13,20,33,44,60,72','b':'0-80','c':'0','d':'10','e':'1'}.items():
    B('smooth.'+n,f'  SISmoothEnvWght "{PR}", "grid.pnt[{p}]"\n  s = s & ERRS("smooth") & {E}',N3)
B('smooth.sphere',f'  SISmoothEnvWght "sphere.polymsh.cls.EnvelopWeightCls.Envelope_Weights", "sphere.pnt[0,1,2,3,10,15]"\n  s = s & ERRS("smooth") & {E} & PTS44(o)',N3.replace('"Grid"','"Sphere"').replace('grid;','sphere;'))
for n,c in {'local':'LocalAssignFlexEnv "grid.pnt[0-40]", "null,null1", 2','noargs':'LocalAssignFlexEnv , , 2','env':'LocalAssignFlexEnv "grid.pnt[0-40]", "grid;null,null1", 2','three':'LocalAssignFlexEnv "grid.pnt[0-40]", "null,null1,null2", 3','reset':'ResetFlexEnvPtsAssignment "grid.pnt[0-9]"'}.items():
    B('la.'+n,f'  SelectGeometryComponents "grid.pnt[0-40]"\n  {c}\n  s = s & ERRS("la") & {E}',N3)
B('la.pick',f'  SelectObj "grid.pnt[0-40]"\n  AddToSelection "null,null1"\n  LocalAssignFlexEnv\n  s = s & ERRS("la") & {E}',N3)
LR='''  Set o = CreatePrim("Grid", "MeshSurface")
  Set x = GetPrim("Null", "Larm")
  Translate x, 3, 0, 0, siAbsolute, siGlobal, siObj, siXYZ
  Set y = GetPrim("Null", "Rarm")
  Translate y, -3, 0, 0, siAbsolute, siGlobal, siObj, siXYZ
  Set z = GetPrim("Null", "spine")
  Translate z, 0, 0, 1, siAbsolute, siGlobal, siObj, siXYZ
  ApplyFlexEnv "grid;Larm,Rarm,spine", False, 2
'''
LM='''  s = s & ERRS("template") & " q=" & TypeName(q)
  s = s & " " & q.FullName & "/" & q.Type & PARAMS(q)
  s = s & ERRS("params")
  For Each y In ActiveSceneRoot.Properties
    s = s & " root:" & y.Name & "/" & y.Type
  Next
  For Each y In o.ActivePrimitive.Geometry.Clusters
    s = s & " cls:" & y.Name & "/" & y.Type & "{"
    For Each z In y.Properties
      s = s & z.Name & "/" & z.Type & ","
    Next
    s = s & "}"
  Next
'''
for n,a in {'root':'"Scene_Root", True, 0, True','grid':'"grid", True, 0, True','none':', True, 0, True','nomap':'"grid", True, 0, False','xz':'"grid", True, 1, True','xy':'"grid", True, 2, True'}.items():
    B('mir.'+n,f'''  SelectObj "grid"
  Set q = Nothing
  Set q = CreateSymmetryMappingTemplate({a})
{LM}  SIModifyFlexEnvWght "{PR}", "Larm", "grid.pnt[8,17]", 0, 25, True
  s = s & ERRS("mod") & {E}
  SymEnvWeight "{PR}", "grid.pnt[8,17]", q
  s = s & ERRS("sym") & {E}
  SymEnvWeight "{PR}", "grid.pnt[72-80]", q
  s = s & ERRS("sym2") & {E}''',LR)
for m in (7,8,9,10,12):
    for n,(sel,inp) in {'kine':('cube','cube.kine.local'),'params':('cube','cube.kine.local.posx,cube.kine.local.posy,cube.kine.local.posz'),'list':('cube','cube/kine.local.posx,kine.local.posz'),'marked':('cube','')}.items():
        B(f'ks.m{m}.{n}',f'''  SelectObj "{sel}"
  SetMarking "kine.local.pos"
  Set y = StoreAction("", "{inp}", {m}, "Act", False)
  s = s & ERRS("StoreAction") & SRCS16() & KEYP69("cube.kine.local.posx")''',K)
for op in ('Activate','Deactivate','Remove'):
    B('ec.'+op.lower(),f'''  {op}ExternalConstraints "Model"
  s = s & ERRS("{op}") & " n=" & o.Kinematics.Constraints.Count
  s = s & ERRS("count")
  s = s & " act=" & NUM16(GetValue("Model.cube.kine.poscns.active"))
  s = s & ERRS("active") & POS(o)''','''  Set o = CreatePrim("Cube", "MeshSurface")
  Set q = CreateModel("cube", "Model")
  Set x = GetPrim("Null")
  Translate x, 3, 4, 5, siAbsolute, siGlobal, siObj, siXYZ
  ApplyCns "Position", o, x
'''+('  SetValue "Model.cube.kine.poscns.active", False\n' if op=='Activate' else ''))
B('refposes.w','''  Translate y, 3, 5, 0, siAbsolute, siGlobal, siObj, siXYZ
  SetEnvelopeRefPoses "null1"
  s = s & ERRS("deformer") & %s & PTS44(o)'''%E,N2)
