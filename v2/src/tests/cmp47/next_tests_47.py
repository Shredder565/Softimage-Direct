# Next Softimage tests (workspace a47): the pivot assumptions engine47 recorded in UNV45 / left open.
# Style of /home/claude/probe/gen3.py: exec this file with T(name, body) and HELP in the namespace (genx.py batch 17); it appends its own helpers
# (named ...47; no existing helper name is redefined) to HELP. Helpers used from earlier batches: R, POS, LPOS, ERRS (helpers5), PIV45, MAT45
# (helpers14). Every test starts with NewScene and runs with On Error Resume Next. Names start with "k47.". No test opens a dialog or starts an
# interactive tool.
#  - k47.rotscl.*: pivot rotation AND pivot scaling together (protz/proty 45 with psclx 2): the order of Rp and Sp in where the centre goes
#    (engine47 assumes ppos - Rp Sp R S Sp^-1 Rp^-1 ppos), and whether the pair ever shears or scales the object (gmat).
#  - k47.comp.*: the compensation Softimage stores when psclx or protz is set on an object that is already turned (pcpos / pcrot / pcscl).
#  - k47.tp.*: TranslatePivot on a scaled object (own non-uniform / uniform scaling, scaled parent): is the point's offset divided by the scaling?
#  - k47.rot.*: script Rotate with a pivot rotation in siParent (what the interactive Par mode does), under a turned parent, siGlobal, and
#    siAbsolute siLocal (are absolute local values raw or effective?).
#  - k47.np.*: SetNeutralPose on an object with a pivot (does the object move? what goes into nposx.. and what stays in pcpos?), rotating after it,
#    and setting a pivot after a neutral pose.
#  - k47.cns.*: Position / Orientation / Pose constraints on an object with a pivot: does the centre or the pivot go to the target, and does the
#    orientation turn about the pivot?
#  - k47.ik.*: a pivot on a chain bone / on the chain root, then the effector moved: the bones' global poses.
if __name__ == "__main__":
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    HELP = open('/home/claude/probe/helpers5.txt').read().replace('\r', '')

HELP += r'''
Function NEUT47(o)
  Dim k, s, n
  Set k = o.Kinematics.Local
  s = " neut{"
  On Error Resume Next
  For Each n In Array("nposx", "nposy", "nposz", "nrotx", "nroty", "nrotz", "nsclx", "nscly", "nsclz")
    s = s & n & "=" & R(k.Parameters(n).Value) & ";"
    Err.Clear
  Next
  NEUT47 = s & "}"
End Function
Function GPT47(o, x, y, z)
  Dim m, v
  On Error Resume Next
  Set m = o.Kinematics.Global.Transform
  Set v = XSIMath.CreateVector3(x, y, z)
  v.MulByTransformationInPlace m
  GPT47 = " pt(" & x & "," & y & "," & z & ")=" & R(v.X) & "," & R(v.Y) & "," & R(v.Z)
  If Err.Number <> 0 Then GPT47 = " pt[" & Err.Description & "]"
  Err.Clear
End Function
'''
HEAD = '''
  NewScene , False
  Dim obj, obj2, obj3, rt, s, x
  On Error Resume Next
  s = ""
'''
def V(name, body):
    T(name, HEAD + body.strip("\n") + '\n  T = s & ERRS("end")\n')

CUBE = '''
  Set obj = CreatePrim("Cube", "MeshSurface")
  s = s & ERRS("setup")
'''
FULL = ' & POS(obj) & LPOS(obj) & PIV45(obj) & MAT45(obj) & GPT47(obj, 4, 4, 4)'
# ---------------------------------------------------------------- pivot rotation and scaling together
V("k47.rotscl.z", CUBE + '''
  SetValue "cube.kine.local.protz", 45
  SetValue "cube.kine.local.psclx", 2
  SetValue "cube.kine.local.pposx", 4
  s = s & ERRS("SetValue") & " set" & POS(obj)
  Rotate obj, 0, 0, 30, siRelative, siLocal, siObj, siXYZ
  s = s & ERRS("Rotate") & " turned"''' + FULL + '''
''')
V("k47.rotscl.z.pos", CUBE + '''
  SetValue "cube.kine.local.protz", 45
  SetValue "cube.kine.local.psclx", 2
  SetValue "cube.kine.local.pposx", 4
  SetValue "cube.kine.local.pposy", 2
  Rotate obj, 0, 0, 30, siRelative, siLocal, siObj, siXYZ
  s = s & ERRS("Rotate")''' + FULL + '''
''')
V("k47.rotscl.y", CUBE + '''
  SetValue "cube.kine.local.proty", 45
  SetValue "cube.kine.local.psclx", 2
  SetValue "cube.kine.local.pposx", 4
  SetValue "cube.kine.local.pposz", 1
  Rotate obj, 0, 30, 0, siRelative, siLocal, siObj, siXYZ
  s = s & ERRS("Rotate")''' + FULL + '''
''')
V("k47.rotscl.scaled", CUBE + '''
  Scale obj, 2, 1, 1, siAbsolute, siLocal, siObj, siXYZ
  SetValue "cube.kine.local.protz", 45
  SetValue "cube.kine.local.pscly", 3
  SetValue "cube.kine.local.pposx", 4
  Rotate obj, 0, 0, 30, siRelative, siLocal, siObj, siXYZ
  s = s & ERRS("Rotate")''' + FULL + '''
''')
# ---------------------------------------------------------------- compensation for pivot rotation / scaling on a turned object
V("k47.comp.pscl", CUBE + '''
  Rotate obj, 0, 0, -90, siRelative, siLocal, siObj, siXYZ
  SetValue "cube.kine.local.pposx", 4
  SetValue "cube.kine.local.psclx", 2
  s = s & ERRS("SetValue")''' + FULL + '''
''')
V("k47.comp.prot", CUBE + '''
  Rotate obj, 0, 0, -90, siRelative, siLocal, siObj, siXYZ
  SetValue "cube.kine.local.pposx", 4
  SetValue "cube.kine.local.protz", 45
  s = s & ERRS("SetValue")''' + FULL + '''
''')
V("k47.comp.prot.scaled", CUBE + '''
  Scale obj, 2, 1, 1, siAbsolute, siLocal, siObj, siXYZ
  Rotate obj, 0, 0, -90, siRelative, siLocal, siObj, siXYZ
  SetValue "cube.kine.local.protz", 45
  s = s & ERRS("SetValue")''' + FULL + '''
''')
# ---------------------------------------------------------------- TranslatePivot on scaled objects
V("k47.tp.scaled", CUBE + '''
  Translate obj, 1, 0, 0, siAbsolute, siParent, siObj, siXYZ
  Scale obj, 2, 1, 1, siAbsolute, siParent, siObj, siXYZ
  Rotate obj, 0, 0, 90, siAbsolute, siParent, siObj, siXYZ
  TranslatePivot "cube", 3, 2, 1
  s = s & ERRS("TranslatePivot") & POS(obj) & LPOS(obj) & PIV45(obj)
''')
V("k47.tp.uniform", CUBE + '''
  Translate obj, 1, 0, 0, siAbsolute, siParent, siObj, siXYZ
  Scale obj, 2, 2, 2, siAbsolute, siParent, siObj, siXYZ
  TranslatePivot "cube", 3, 2, 1
  s = s & ERRS("TranslatePivot") & POS(obj) & LPOS(obj) & PIV45(obj)
''')
V("k47.tp.parentscaled", CUBE + '''
  Set obj2 = GetPrim("Null")
  Scale obj2, 2, 3, 1, siAbsolute, siParent, siObj, siXYZ
  ParentObj obj2, obj
  Translate obj, 1, 0, 0, siAbsolute, siGlobal, siObj, siXYZ
  TranslatePivot "cube", 3, 2, 1
  s = s & ERRS("TranslatePivot") & POS(obj) & LPOS(obj) & PIV45(obj)
''')
# ---------------------------------------------------------------- Rotate with a pivot rotation in other reference modes
V("k47.rot.par", CUBE + '''
  SetValue "cube.kine.local.protz", 45
  SetValue "cube.kine.local.pposx", 4
  Rotate obj, 0, 30, 0, siRelative, siParent, siObj, siXYZ
  s = s & ERRS("Rotate")''' + FULL + '''
''')
V("k47.rot.par.turnedparent", CUBE + '''
  Set obj2 = GetPrim("Null")
  Rotate obj2, 0, 0, 90, siAbsolute, siParent, siObj, siXYZ
  ParentObj obj2, obj
  SetValue "cube.kine.local.protz", 45
  SetValue "cube.kine.local.pposx", 4
  Rotate obj, 0, 30, 0, siRelative, siParent, siObj, siXYZ
  s = s & ERRS("Rotate")''' + FULL + '''
''')
V("k47.rot.global", CUBE + '''
  SetValue "cube.kine.local.protz", 45
  SetValue "cube.kine.local.pposx", 4
  Rotate obj, 0, 30, 0, siRelative, siGlobal, siObj, siXYZ
  s = s & ERRS("Rotate")''' + FULL + '''
''')
V("k47.rot.abslocal", CUBE + '''
  SetValue "cube.kine.local.protz", 45
  SetValue "cube.kine.local.pposx", 4
  Rotate obj, 0, 30, 0, siAbsolute, siLocal, siObj, siXYZ
  s = s & ERRS("Rotate")''' + FULL + '''
''')
# ---------------------------------------------------------------- neutral pose with a pivot
P44 = '''
  SetValue "cube.kine.local.pposx", 4
  SetValue "cube.kine.local.pposy", -4
  Rotate obj, 0, 0, -90, siRelative, siLocal, siObj, siXYZ
  s = s & ERRS("setpivot") & " before" & POS(obj)
'''
V("k47.np.set", CUBE + P44 + '''
  SetNeutralPose "cube"
  s = s & ERRS("SetNeutralPose") & " after" & POS(obj) & LPOS(obj) & PIV45(obj) & NEUT47(obj)
''')
V("k47.np.set.rotate", CUBE + P44 + '''
  SetNeutralPose "cube"
  Rotate obj, 0, 0, -90, siRelative, siLocal, siObj, siXYZ
  s = s & ERRS("Rotate") & " turned" & POS(obj) & LPOS(obj) & PIV45(obj) & NEUT47(obj)
''')
V("k47.np.pivotafter", CUBE + '''
  Translate obj, 3, 0, 0, siAbsolute, siParent, siObj, siXYZ
  Rotate obj, 0, 0, 30, siAbsolute, siParent, siObj, siXYZ
  SetNeutralPose "cube"
  SetValue "cube.kine.local.pposx", 4
  s = s & ERRS("SetValue") & " pivot" & POS(obj) & PIV45(obj)
  Rotate obj, 0, 0, 30, siRelative, siLocal, siObj, siXYZ
  s = s & ERRS("Rotate") & " turned" & POS(obj) & LPOS(obj) & PIV45(obj) & NEUT47(obj)
''')
# ---------------------------------------------------------------- constraints on an object with a pivot
NUL = '''
  Set obj2 = GetPrim("Null")
  Translate obj2, 5, 1, 0, siAbsolute, siParent, siObj, siXYZ
'''
V("k47.cns.pos", CUBE + P44 + NUL + '''
  ApplyCns "Position", "cube", obj2.Name, False
  s = s & ERRS("ApplyCns") & " cns" & POS(obj) & LPOS(obj) & PIV45(obj)
''')
V("k47.cns.pos.unturned", CUBE + '''
  SetValue "cube.kine.local.pposx", 4
''' + NUL + '''
  ApplyCns "Position", "cube", obj2.Name, False
  s = s & ERRS("ApplyCns") & " cns" & POS(obj) & LPOS(obj) & PIV45(obj)
''')
V("k47.cns.ori", CUBE + '''
  SetValue "cube.kine.local.pposx", 4
''' + NUL + '''
  Rotate obj2, 0, 0, 90, siAbsolute, siParent, siObj, siXYZ
  ApplyCns "Orientation", "cube", obj2.Name, False
  s = s & ERRS("ApplyCns") & " cns" & POS(obj) & LPOS(obj) & PIV45(obj)
''')
V("k47.cns.pose", CUBE + '''
  SetValue "cube.kine.local.pposx", 4
''' + NUL + '''
  Rotate obj2, 0, 0, 90, siAbsolute, siParent, siObj, siXYZ
  ApplyCns "Pose", "cube", obj2.Name, False
  s = s & ERRS("ApplyCns") & " cns" & POS(obj) & LPOS(obj) & PIV45(obj)
''')
# ---------------------------------------------------------------- IK chains with a pivot
CHAIN = '''
  Set rt = Create2DSkeleton(0, 0, 0, 4, 0, 0, 0, 0, 1, 0)
  AppendBone rt.Effector, 8, 0, 0
  s = s & ERRS("chain")
'''
OUT = ' & POS(rt) & " " & POS(rt.Bones(0)) & LPOS(rt.Bones(0)) & " " & POS(rt.Bones(1)) & " " & POS(rt.Effector)'
V("k47.ik.bonepivot", CHAIN + '''
  SetValue rt.Bones(0).FullName & ".kine.local.pposx", 2
  s = s & ERRS("SetValue") & " set" & PIV45(rt.Bones(0))
  Translate rt.Effector, 4, 4, 0, siAbsolute, siGlobal, siObj, siXYZ
  s = s & ERRS("Translate") & " moved"''' + OUT + '''
''')
V("k47.ik.rootpivot", CHAIN + '''
  SetValue rt.FullName & ".kine.local.pposx", 2
  Rotate rt, 0, 0, 90, siRelative, siLocal, siObj, siXYZ
  s = s & ERRS("Rotate") & " turned"''' + OUT + '''
''')
V("k47.ik.effpivot", CHAIN + '''
  SetValue rt.Effector.FullName & ".kine.local.pposx", 1
  Translate rt.Effector, 4, 4, 0, siAbsolute, siGlobal, siObj, siXYZ
  s = s & ERRS("Translate") & " moved"''' + OUT + ' & PIV45(rt.Effector)'  + '''
''')

if __name__ == "__main__":
    import os
    here = os.path.dirname(os.path.abspath(__file__))
    open(os.path.join(here, 'tests47.txt'), 'w').write('\n'.join(n + '\n' + b for n, b in tests))
    open(os.path.join(here, 'helpers47.txt'), 'w').write(HELP)
    print(len(tests), 'tests')
