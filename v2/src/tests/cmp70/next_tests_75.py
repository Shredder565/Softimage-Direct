# Batch 34: mirroring again without the freeze that removed the envelope. Helpers of batch 33.
def B(n,body,setup='  Set o = CreatePrim("Cube", "MeshSurface")\n',end=''):
    T('a75.'+n,'  NewScene , False\n  Dim s, o, q, x, y, z\n  On Error Resume Next\n  s = ""\n'+setup+'  s = s & ERRS("setup")\n'+body.strip('\n')+'\n'+end+'  T = s & ERRS("end")')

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


MR='''  Set o = CreatePrim("Grid", "MeshSurface")
  Set x = GetPrim("Null", "%s")
  Translate x, 3, 0, 1, siAbsolute, siGlobal, siObj, siXYZ
  Set y = GetPrim("Null", "%s")
  Translate y, -3, 0, %s, siAbsolute, siGlobal, siObj, siXYZ
  Set z = GetPrim("Null", "spine")
  Translate z, 0, 0, 1, siAbsolute, siGlobal, siObj, siXYZ
  ApplyFlexEnv "grid;%s,%s,spine", False, 2
  SelectObj "grid"
'''
for n,(a,b,z) in {'names_off':('Larm','Rarm','-2'),'nonames_sym':('foo','bar','1'),'nonames_off':('foo','bar','-2'),'under':('L_arm','R_arm','-2'),'suffix':('arm_L','arm_R','-2'),'left':('LeftArm','RightArm','-2')}.items():
    B('mir.'+n,f'''  Set q = CreateSymmetryMappingTemplate("grid", True, 0, True)
  s = s & ERRS("template") & {E}
  SymEnvWeight "{PR}", "grid.pnt[8,17,26]", q
  s = s & ERRS("sym") & {E}''',MR%(a,b,z,a,b))
