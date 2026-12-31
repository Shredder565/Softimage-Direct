# Batch 33: does the smoothing radius follow the object size; mirroring of deformers that are not placed symmetrically; skeleton pose action. Helpers of batch 32.
def B(n,body,setup='  Set o = CreatePrim("Cube", "MeshSurface")\n',end=''):
    T('a74.'+n,'  NewScene , False\n  Dim s, o, q, x, y, z\n  On Error Resume Next\n  s = ""\n'+setup+'  s = s & ERRS("setup")\n'+body.strip('\n')+'\n'+end+'  T = s & ERRS("end")')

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


def G(setv): return N3.replace('  Set x = GetPrim("Null")',setv+'  Set x = GetPrim("Null")',1)
for n,sv in {'len16':'  SetValue "grid.grid.ulength", 16\n  SetValue "grid.grid.vlength", 16\n','len4':'  SetValue "grid.grid.ulength", 4\n  SetValue "grid.grid.vlength", 4\n','u16':'  SetValue "grid.grid.ulength", 16\n','scl2':'  Scale o, 2, 2, 2, siAbsolute, siParent, siObj, siXYZ\n','div4':'  SetValue "grid.polymsh.geom.subdivu", 4\n  SetValue "grid.polymsh.geom.subdivv", 4\n'}.items():
    B('smooth.'+n,f'''  s = s & {E}
  SISmoothEnvWght "{PR}", "grid.pnt[0,1,6,10,12,20]"
  s = s & ERRS("smooth") & {E} & PTS44(o)''',G(sv))
MR='''  Set o = CreatePrim("Grid", "MeshSurface")
  Set x = GetPrim("Null", "%s")
  Translate x, 3, 0, 1, siAbsolute, siGlobal, siObj, siXYZ
  Set y = GetPrim("Null", "%s")
  Translate y, -3, 0, %s, siAbsolute, siGlobal, siObj, siXYZ
  Set z = GetPrim("Null", "spine")
  Translate z, 0, 0, 1, siAbsolute, siGlobal, siObj, siXYZ
  ApplyFlexEnv "grid;%s,%s,spine", False, 2
  FreezeObj "grid"
  SelectObj "grid"
'''
for n,(a,b,z) in {'names_off':('Larm','Rarm','-2'),'nonames_sym':('foo','bar','1'),'nonames_off':('foo','bar','-2'),'under':('L_arm','R_arm','-2'),'suffix':('arm_L','arm_R','-2'),'left':('LeftArm','RightArm','-2')}.items():
    B('mir.'+n,f'''  Set q = CreateSymmetryMappingTemplate("grid", True, 0, True)
  s = s & ERRS("template") & {E}
  SymEnvWeight "{PR}", "grid.pnt[8,17,26]", q
  s = s & ERRS("sym") & {E}''',MR%(a,b,z,a,b))
SK='''  Set x = Nothing
  Set y = Nothing
  Create2DSkeleton -4, 0, 0, 0, 0, 0, 0, 0, 0, 4, x, y
  AppendBone "eff", 3, 2, 0
'''
for m in (3,4):
    B(f'skel.m{m}',f'''  SelectObj "root", "BRANCH"
  Set y = StoreAction("", "", {m}, "Pose", False)
  s = s & ERRS("StoreAction") & SRCS16()
  SelectObj "bone"
  Set y = StoreAction("", "", {m}, "Pose2", False)
  s = s & ERRS("bone") & SRCS16()''',SK)
B('tagstep','''  TagObject "cube", "LeftFoot"
  SelectObj "cube"
  TagStepMarks "cube"
  s = s & ERRS("step") & PROPS69(o)
  For Each y In o.LocalProperties
    If y.Type <> "kine" And y.Type <> "visibility" Then s = s & " p:" & y.Name & "/" & y.Type & PDEF69(y)
    Err.Clear
  Next''')
