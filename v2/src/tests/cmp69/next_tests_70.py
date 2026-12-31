# Batch 29: corrected and further Animate/Render tests, using the argument lists measured in batch 27. Uses the helpers of batch 28.
def B(n,body,setup='  Set o = CreatePrim("Cube", "MeshSurface")\n',end=''):
    T('a70.'+n,'  NewScene , False\n  Dim s, o, q, x, y, z\n  On Error Resume Next\n  s = ""\n'+setup+'  s = s & ERRS("setup")\n'+body.strip('\n')+'\n'+end+'  T = s & ERRS("end")')
HELP += r'''
Function PASS70()
  Dim p, q, m, s
  s = " pass70["
  On Error Resume Next
  s = s & "cur=" & ActiveProject.ActiveScene.ActivePass.Name & " "
  Err.Clear
  For Each p In ActiveProject.ActiveScene.Passes
    s = s & p.Name & "/" & p.Type & "("
    Err.Clear
    For Each q In p.Partitions
      s = s & q.Name & "/" & q.PartitionType & "{"
      Err.Clear
      For Each m In q.Members
        s = s & m.Name & ","
        Err.Clear
      Next
      s = s & "}"
      For Each m In q.LocalProperties
        s = s & "+" & m.Name & "/" & m.Type
        Err.Clear
      Next
    Next
    s = s & ")"
    For Each m In p.Properties
      s = s & "." & m.Name & "/" & m.Type
      Err.Clear
    Next
    s = s & ";"
  Next
  Err.Clear
  PASS70 = s & "]"
End Function
Function PSHD70(p)
  Dim x, s
  s = " pshd70["
  On Error Resume Next
  s = s & PARAMS(p) & " nested:"
  Err.Clear
  For Each x In p.NestedObjects
    s = s & x.Name & "/" & x.Type & ";"
    Err.Clear
  Next
  s = s & " fb:"
  For Each x In p.Framebuffers
    s = s & x.Name & PARAMS(x) & ";"
    Err.Clear
  Next
  Err.Clear
  PSHD70 = s & "]"
End Function
Function LPR70(o)
  Dim y, s
  s = " lpr70["
  On Error Resume Next
  For Each y In o.LocalProperties
    If y.Type <> "kine" And y.Type <> "visibility" Then s = s & y.Name & "/" & y.Type & PARAMS(y) & ";"
    Err.Clear
  Next
  LPR70 = s & "]"
End Function
Function KIDS70()
  Dim y, s
  s = " kids70["
  On Error Resume Next
  For Each y In ActiveSceneRoot.Children
    s = s & y.Name & "/" & y.Type & ","
  Next
  Err.Clear
  KIDS70 = s & "]"
End Function
'''
P='cube.kine.local.'
C='  Set o = CreatePrim("Cube", "MeshSurface")\n'
i=0
FN=['sin(30)','cos(60)','tan(45)','asin(0.5)','acos(0.5)','atan(1)','atan2(1, 1)','sinh(1)','cosh(1)','tanh(1)','rtod(1)','dtor(90)','abs(-3)','sqr(3)','sqrt(9)','exp(1)','exp(2, 3)','log(10)','log10(100)','log2(8)','ln(2)','pow(2, 0.5)','max(1, 2)','trunc(2.7)','trunc(-2.7)','ceil(2.2)','floor(2.8)','round(2.5)','frac(2.75)','mod(7, 4)','fmod(7, 4)','7 % 4','2 ^ 3','cond(1 == 1, 5, 6)','cond(1 != 1, 5, 6)','cond(1 < 2 && 2 > 3, 5, 6)','cond(1 < 2 || 2 > 3, 5, 6)','if(1 < 2, 5, 6)','rand_f(1)','rand_t(1)','rand(1)','noise(1.5)','noise1(1.5)','noise2(1.5, 0)','noise3(1.5, 0, 0)','smoothstep(0, 1, 0.3)','linear(0, 1, 0.3)','clamp(5, 0, 1)','sign(-2)','PI','-3 + 2 * 4','(1 + 2) * 3','1 / 0','Frame','this','this + 1','sphere.kine.local.posx','sphere.kine.global.posy * 2','at(sphere.kine.local.posx, 10)','at_frame(sphere.kine.local.posx, 10)','at_frame(10, sphere.kine.local.posx)','at_time(1, sphere.kine.local.posx)','ctr_dist(cone., sphere.)','ctr_dist_cam(cone., sphere.)','speed(sphere.)','deriv(sphere.kine.local.posx)','ctr_dist(cone., sphere., 10)']
for e in FN:
    i+=1
    B(f'fn.{i:02d}',f'''  SetExpr "{P}posy", "{e}"
  s = s & ERRS("SetExpr") & " fn70={e} :" & KEYP69("{P}posy") & AT69("{P}posy", Array(1, 10, 25))''',C+'''  Set q = CreatePrim("Sphere", "MeshSurface")
  Set z = CreatePrim("Cone", "MeshSurface")
  Translate z, 0, 0, 5, siAbsolute, siGlobal, siObj, siXYZ
  SaveKey "sphere.kine.local.posx", 1, 1
  SaveKey "sphere.kine.local.posx", 30, 12
  SetValue "sphere.kine.local.posy", 4
''')
B('proxy',f'''  Set q = o.AddProperty("CustomProperty", False, "MySet")
  AddProxyParam "cube.MySet", "{P}posx"
  s = s & ERRS("AddProxyParam") & PDEF69(q)
  SetValue "cube.MySet.posx", 5
  s = s & ERRS("SetValue") & POS(o)
  SetValue "{P}posx", 7
  s = s & " proxy=" & NUM16(GetValue("cube.MySet.posx"))
  AddProxyParam "cube.MySet", "{P}posy", "pre_"
  s = s & ERRS("prefix") & PDEF69(q)
  SaveKey "cube.MySet.posx", 1, 3
  s = s & ERRS("SaveKey") & KEYP69("{P}posx")''')
for rel in ('False','True'):
    for pc in (0.1,0.5,1):
        k=f'"{P}posx,{P}posy,{P}rotz", {pc}, {rel}'
        B(f'rand.{rel}.{pc}'.lower(),f'''  SetValue "{P}posx", 10
  SetValue "{P}posy", 10
  RandomizeParameters {k}, 0
  s = s & ERRS("rand") & POS(o)
  SetValue "{P}posx", 10
  SetValue "{P}posy", 10
  SetValue "{P}rotz", 0
  RandomizeParameters {k}, 0
  s = s & " again" & POS(o)
  RandomizeParameters {k}, 7
  s = s & " seed7" & POS(o)''')
B('custom.set1','''  Set q = o.AddProperty("CustomProperty", False, "MySet")
  SIAddCustomParameter "cube.MySet", "b", siInt4, 3, 0, 10
  SetValue "cube.MySet.b", 10
  s = s & ERRS("ten") & " b=" & NUM16(GetValue("cube.MySet.b"))
  SetValue "cube.MySet.b", 11
  s = s & ERRS("eleven") & " b=" & NUM16(GetValue("cube.MySet.b"))
  SIAddCustomParameter "cube.MySet", "e", siDouble, 5, -100, 100, , 5, 0, 10
  s = s & ERRS("e") & PDEF69(q)''')
ARC=C+'  Set q = CreatePrim("Arc", "NurbsCurve")\n'
FR='Array(1, 10, 25, 50, 75, 90, 100)'
GP=' & '.join(f'AT69("cube.kine.global.{c}", {FR})' for c in ('posx','posy','rotz'))
PC='KEYP69("cube.kine.pathcns.perc")'
for n,a in {'plain':'1, 100','linear':'1, 100, 2, True','tangent':'1, 100, 2, False, True','five':'1, 100, 5'}.items():
    B('path.'+n,f'  ApplyPath "cube", "arc", {a}\n  s = s & ERRS("ApplyPath") & {PC} & {GP}',ARC)
B('path.retime',f'''  ApplyPath "cube", "arc", 1, 100
  PathRetime "cube", 1, 100, 1, 50
  s = s & ERRS("PathRetime") & {PC}
  PathRetime "cube", 1, 50, 20, 40
  s = s & ERRS("PathRetime2") & {PC}''',ARC)
B('path.convert',f'''  SaveKey "{P}posx,{P}posy,{P}posz", 1
  Translate o, 10, 0, 0, siAbsolute, siParent, siObj, siXYZ
  SaveKey "{P}posx,{P}posy,{P}posz", 50
  Translate o, 10, 5, 0, siAbsolute, siParent, siObj, siXYZ
  SaveKey "{P}posx,{P}posy,{P}posz", 100
  ConvertPosAnimToPath "cube", "Path", 1, 100, 10
  s = s & ERRS("Convert") & {PC} & KEYP69("{P}posx")
  s = s & CRV27(ActiveSceneRoot.FindChild("Path"))
  s = s & {GP}''')
B('path.savekey',f'''  SaveKeyOnPath "cube", 1, 0, 0, 0
  s = s & ERRS("k1")
  SaveKeyOnPath "cube", 50, 5, 5, 0
  s = s & ERRS("k2")
  SaveKeyOnPath "cube", 100, 10, 0, 0
  s = s & ERRS("k3") & KIDS70() & {PC} & {GP}''')
B('path.plot',f'''  SaveKey "{P}posx", 1, 0
  SaveKey "{P}posx", 20, 10
  PlotCurve "cube", "Plot", 1, 20, 5
  s = s & ERRS("PlotCurve") & KIDS70()
  s = s & CRV27(ActiveSceneRoot.FindChild("Plot"))''')
B('path.trajectory',f'''  Set z = CreatePrim("Sphere", "MeshSurface")
  SaveKey "{P}posx", 1, 0
  SaveKey "{P}posx", 20, 10
  Set x = ApplyCns("Trajectory", "sphere", "arc")
  s = s & ERRS("ApplyCns")
  For Each y In z.Kinematics.Constraints
    s = s & " cns:" & y.Name & "/" & y.Type & PARAMS(y)
  Next
  s = s & AT69("sphere.kine.global.posx", {FR}) & AT69("sphere.kine.global.posy", {FR})''',ARC)
SM='  SetValue "Context.constructionmode", siConstructionModePrimaryShape\n'
MM='  SetValue "Context.constructionmode", siConstructionModeModeling\n'
MV='  Translate "cube.pnt[7]", 0, 3, 0, siRelative, siGlobal, siObj, siXYZ\n'
ST='siShapeObjectReferenceMode, , , , siShapeContentPrimaryShape)\n'
for m in ('Object','Local','Absolute'):
    B('shape.key.'+m.lower(),f'''  SaveShapeKey "cube", , , 1, , , , , siShape{m}ReferenceMode
  s = s & ERRS("key1")
{SM}{MV}  s = s & ERRS("move")
  SaveShapeKey "cube", , , 21, , , , , siShape{m}ReferenceMode
  s = s & ERRS("key2") & SHP69(o) & CLIP69(ActiveSceneRoot) & PTSAT69(o, Array(1, 6, 11, 16, 21, 30), 8)
{MM}''')
B('shape.store',SM+MV+'  Set x = StoreShapeKey("cube", "Bump", '+ST+'  s = s & ERRS("StoreShapeKey") & SHP69(o) & PTSAT69(o, Array(1), 8)\n'+MM+'  s = s & SRCS16()')
B('shape.apply',SM+MV+'  Set x = StoreShapeKey("cube", "Bump", '+ST+MM+'''  ApplyShapeKey x, , , 10, 20
  s = s & ERRS("ApplyShapeKey") & CLIP69(ActiveSceneRoot) & PTSAT69(o, Array(1, 9, 10, 15, 25, 30, 40), 8)''')
B('shape.two',SM+MV+'  Set x = StoreShapeKey("cube", "A", '+ST+'''  s = s & ERRS("A")
  Translate "cube.pnt[0]", 0, -2, 0, siRelative, siGlobal, siObj, siXYZ
  Set y = StoreShapeKey("cube", "B", '''+ST+'  s = s & ERRS("B") & SHP69(o) & PTSAT69(o, Array(1), 8)\n'+MM)
N2='''  Set o = CreatePrim("Grid", "MeshSurface")
  Set x = GetPrim("Null")
  Translate x, -3, 0, 0, siAbsolute, siGlobal, siObj, siXYZ
  Set y = GetPrim("Null")
  Translate y, 3, 0, 0, siAbsolute, siGlobal, siObj, siXYZ
  ApplyFlexEnv "grid;null,null1", False, 2
'''
N3='''  Set z = GetPrim("Null")
  Translate z, 0, 0, 3, siAbsolute, siGlobal, siObj, siXYZ
'''
B('env.cmds','  s = s & CMDS16(Array("Reference Pose", "ReferencePose", "Envelope", "Weight"))')
B('env.params','''  For Each z In o.ActivePrimitive.ConstructionHistory
    s = s & " op:" & z.Name & "/" & z.Type & PARAMS(z)
    Err.Clear
  Next
  For Each z In o.ActivePrimitive.Geometry.Clusters
    s = s & " cls:" & z.FullName & "/" & z.Type
    For Each q In z.Properties
      s = s & " prop:" & q.FullName & "/" & q.Type & PARAMS(q)
      Err.Clear
      For Each x In q.NestedObjects
        s = s & " nest:" & x.Name & "/" & x.Type & PARAMS(x)
        Err.Clear
      Next
    Next
  Next''',N2)
B('env.removedef','  RemoveFlexEnvDeformer "grid;null1", False\n  s = s & ERRS("RemoveFlexEnvDeformer") & ENV69(o)',N2)
B('env.add.true',N3+'  ApplyFlexEnv "grid;null2", True, 2\n  s = s & ERRS("add") & ENV69(o)',N2)
B('env.add.false',N3+'  ApplyFlexEnv "grid;null2", False, 2\n  s = s & ERRS("add") & ENV69(o)',N2)
B('env.bent','''  ApplyFlexEnv "cylinder;root,bone,bone1,eff", False, 2
  s = s & ERRS("ApplyFlexEnv") & BONES(ActiveSceneRoot.FindChild("root")) & ENV69(o) & PTS44(o)
  Rotate "bone1", 0, 0, 45, siRelative, siLocal, siObj, siXYZ
  s = s & ERRS("Rotate") & " bent:" & PTS44(o)''','''  Set o = CreatePrim("Cylinder", "MeshSurface")
  Create2DSkeleton -4, -2, 0, 0, 0, 0, 0, 0, 0, 4, x, y
  AppendBone "eff", 3, 2, 0
''')
KEYS=C+f'  SaveKey "{P}posx", 1, 0\n  SaveKey "{P}posx", 20, 10\n  SaveKey "{P}rotz", 5, 0\n  SaveKey "{P}rotz", 15, 90\n'
KK=f'KEYP69("{P}posx") & KEYP69("{P}rotz")'
for n,a in {'plain':'','time':', , True','time11':', , True, 11','range':', , True, 11, 30','ripple':', , True, 11, 30, True','norange':', , False, 11, 30'}.items():
    B('action.apply.'+n,f'''  Set x = StoreAction(, "{P}posx,{P}rotz", 2, "Act", False, 1, 20)
  SaveKey "{P}posx", 40, 3
  ApplyAction x{a}
  s = s & ERRS("ApplyAction") & {KK}''',KEYS)
for m in (1,2,7,8,9,10):
    B(f'action.marked.m{m}',f'''  SelectObj "cube"
  SetMarking "kine.local.pos"
  Set x = StoreAction(, , {m}, "Act", False)
  s = s & ERRS("StoreAction") & SRCS16()''',KEYS)
for k in (1,2,3,4):
    B(f'plot.seg{k}',f'''  SetExpr "{P}posy", "sin(Fc*10)"
  Set x = PlotToAction("Scene_Root", "{P}posy", "plot", 1, 10, 1, 20, {k}, False)
  s = s & ERRS("PlotToAction") & SRCS16() & KEYP69("{P}posy")
  PlotAndApplyActions "{P}posy", "plot", 1, 10, 3, 20, {k}, False
  s = s & ERRS("PlotAndApplyActions") & KEYP69("{P}posy")''')
FC='Array(1, 5, 10, 11, 15, 20, 25, 30, 40)'
B('clip.two',f'''  Set x = StoreAction(, "{P}posx,{P}rotz", 2, "Act", True, 1, 20)
  Set y = AddClip("Scene_Root", x, , , 1, "C1")
  s = s & ERRS("C1")
  Set z = AddClip("Scene_Root", x, , , 11, "C2")
  s = s & ERRS("C2") & CLIP69(ActiveSceneRoot) & AT69("{P}posx", {FC}) & AT69("{P}rotz", {FC})''',KEYS)
CP='ActiveProject.ActiveScene.ActivePass'
B('pass.default',f'  s = s & PASS70() & PSHD70({CP})')
for n in ['Pass','RGBA_Matte_Pass','White_Matte_Pass','Isolate_Matte_Pass','Selective_Shadow_Pass','Ambient_Diffuse_Pass','Ambient_Pass','Diffuse_Pass','Lens_Flare_Pass','Volumic_Pass','Toon','Caustic_Pass','Depth_Pass','Global_Illumination_Pass','Glow_Pass','Shadow_Pass','Reflection_Pass','Refraction_Pass','Highlight_Pass','Irradiance_Pass']:
    B('pass.new.'+n.lower(),f'  Set x = CreatePass("{n}", "{n.replace("_Pass","")}")\n  s = s & ERRS("CreatePass") & PASS70() & PSHD70({CP})')
B('pass.partition','''  Set x = CreatePass("Pass", "P2")
  s = s & ERRS("CreatePass")
  Set y = CreatePartition("Passes.P2", "Part1", "cube")
  s = s & ERRS("CreatePartition") & PASS70()
  Set z = CreatePrim("Sphere", "MeshSurface")
  s = s & " newobj" & PASS70()
  AddToPartition "Passes.P2.Part1", "sphere"
  s = s & ERRS("AddToPartition") & PASS70()
  RemoveFromPartition "Passes.P2.Part1", "cube"
  s = s & ERRS("RemoveFromPartition") & PASS70()
  DeleteObj "Passes.P2.Part1"
  s = s & ERRS("Delete") & PASS70()''')
B('pass.partname','''  CreatePartition "Passes.Default_Pass", , "cube"
  CreatePartition "Passes.Default_Pass", , "light"
  s = s & ERRS("CreatePartition") & PASS70()
  CreateEmptyPartition "Passes.Default_Pass", "Empty1"
  s = s & ERRS("CreateEmptyPartition") & PASS70()''')
B('pass.current','''  Set x = CreatePass("Pass", "P2")
  SetCurrentPass "Passes.Default_Pass"
  s = s & ERRS("SetCurrentPass") & PASS70()
  Set x = CreatePass("Pass", "")
  s = s & ERRS("noname") & PASS70()
  Set x = CreatePass("Pass", "P2")
  s = s & ERRS("same name") & PASS70()
  DeleteObj "Passes.P2"
  s = s & ERRS("Delete") & PASS70()''')
B('pass.withpartition','  CreatePassWithPartition "Pass", "WP", , "cube"\n  s = s & ERRS("CreatePassWithPartition") & PASS70()')
B('pass.fromlayers','  CreatePassFromLayers "FL"\n  s = s & ERRS("CreatePassFromLayers") & PASS70()')
B('pass.framebuffer',f'''  For Each q In Array("Diffuse", "Depth", "Normal", "Motion", "Ambient", "Main")
    CreateFramebuffer "Passes.Default_Pass", q
    s = s & ERRS("CreateFramebuffer " & q)
  Next
  s = s & PSHD70({CP})''')
for n in ['Ambient Lighting Property','Glow Property','Glow','LensFlare','Lens_Flare','Motion Blur Property','MotionBlur','User Motion Property','UserMotion','UserMotionVector','Volumic Property','Volumic','RenderMap','Transform Setup','TimeControl','Static Kinematic State Property','AttributeDisplay','Annotation','Override','GeomApprox','Display Property']:
    for w in (('cube','light') if n[:4] in('Glow','Lens','Volu') else ('cube',)):
        B('rprop.'+n.lower().replace(' ','')+'.'+w,f'  Set x = AddProp("{n}", "{w}")\n  s = s & ERRS("AddProp") & LPR70(ActiveSceneRoot.FindChild("{w}"))')
