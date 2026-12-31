# Next Softimage tests (workspace a40): the behaviour engine40 built from the documentation where the documentation leaves a detail open.
# Style of /home/claude/probe/gen3.py: exec this file with T(name, body) and HELP in the namespace; it appends its own helpers (all named ...40; no
# existing helper name is redefined) to HELP. Helpers used from helpers5.txt: R, POS, LPOS, ERRS. Every test starts with NewScene and runs with
# On Error Resume Next. Names start with "k40.". No test opens a dialog or starts an interactive tool.
#  - k40.xfo.*: CreateTransformGroup / RemoveTransformGroup: where the null goes (bounding-box centre of the global points?), its name, its parent
#    when the objects share a parent or not, the children's global transforms before and after, and the name when "transfogroup" exists already.
#  - k40.texsup.*: ToggleVisibilityOfTextureUVDomains / UnhideTextureUVDomains / HideTextureUVDomains on the selected object: which supports change
#    (only the selection's, or every support), read back as each support's view visibility.
#  - k40.seq.*: FirstFrame / LastFrame / NextFrame / PrevFrame with Transport 1 (the "Sequence ..." keys) in a scene with no camera-sequencer shot:
#    does the current frame move like the plain keys, or stay?
#  - k40.rename.*: renaming to a name already used (what number is added) and to a name with a space or a dot.
#  - k40.mark.*: marked parameters after SetMarking / GetMarking, and the value change AddToMarking + a scripted virtual-slider-like SetValue makes
#    (a check that marking a transform group of parameters lists them as kine.local.posx/posy/posz).
if __name__ == "__main__":
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    HELP = open('/home/claude/probe/helpers5.txt').read().replace('\r', '')

HELP += r'''
Function KIDS40(o)
  Dim c, s
  s = " kids{"
  On Error Resume Next
  For Each c In o.Children
    s = s & c.Name & ";"
    Err.Clear
  Next
  KIDS40 = s & "}"
End Function
Function NAMES40()
  Dim c, s
  s = " root{"
  On Error Resume Next
  For Each c In ActiveSceneRoot.FindChildren("*")
    s = s & c.FullName & "<" & c.Parent.Name & ">;"
    Err.Clear
  Next
  NAMES40 = s & "}"
End Function
Function SUPVIS40()
  Dim c, s, v
  s = " supports{"
  On Error Resume Next
  For Each c In ActiveSceneRoot.FindChildren("*")
    If InStr(1, c.Type, "Texture", 1) > 0 Or InStr(1, c.Name, "Support", 1) > 0 Then
      v = "?" : v = CStr(GetValue(c.FullName & ".visibility.viewvis"))
      s = s & c.FullName & "<" & c.Parent.Name & ">=" & v & ";"
    End If
    Err.Clear
  Next
  SUPVIS40 = s & "}"
End Function
Function FRAME40()
  FRAME40 = " frame=" & CStr(GetValue("PlayControl.Current"))
End Function
'''
HEAD = '''
  NewScene , False
  Dim obj, obj2, obj3, grp, s, x, nm
  On Error Resume Next
  s = ""
'''
def V(name, body):
    T(name, HEAD + body.strip("\n") + '\n  T = s & ERRS("end")\n')

TWO = '''
  Set obj = CreatePrim("Cube", "MeshSurface")
  Set obj2 = CreatePrim("Sphere", "MeshSurface")
  Translate obj, 2, 0, 0, siAbsolute, siParent, siObj, siXYZ
  Translate obj2, -2, 1, 4, siAbsolute, siParent, siObj, siXYZ
  Scale obj2, 0.5, 0.5, 0.5, siAbsolute, siParent, siObj, siXYZ
  s = s & ERRS("setup")
'''
# ---------------------------------------------------------------- transform groups
V("k40.xfo.two", TWO + '''
  Set grp = CreateTransformGroup(, "cube,sphere")
  s = s & ERRS("CreateTransformGroup") & " grp=" & grp.Name & " parent=" & grp.Parent.Name & " " & POS(grp) & KIDS40(grp)
  s = s & " " & POS(obj) & LPOS(obj) & " " & POS(obj2) & LPOS(obj2)
''')
V("k40.xfo.sharedparent", TWO + '''
  Set obj3 = GetPrim("Null")
  Translate obj3, 0, 5, 0, siAbsolute, siParent, siObj, siXYZ
  ParentObj obj3, "cube,sphere"
  Set grp = CreateTransformGroup(, "cube,sphere")
  s = s & ERRS("CreateTransformGroup") & " grp=" & grp.Name & " parent=" & grp.Parent.Name & " " & POS(grp) & LPOS(grp) & KIDS40(grp)
''')
V("k40.xfo.mixedparents", TWO + '''
  Set obj3 = GetPrim("Null")
  ParentObj obj3, "sphere"
  Set grp = CreateTransformGroup(, "cube,sphere")
  s = s & ERRS("CreateTransformGroup") & " grp=" & grp.Name & " parent=" & grp.Parent.Name & " " & POS(grp) & KIDS40(grp) & NAMES40()
''')
V("k40.xfo.secondname", TWO + '''
  Set grp = CreateTransformGroup(, "cube")
  Set obj3 = CreateTransformGroup(, "sphere")
  s = s & ERRS("CreateTransformGroup") & " first=" & grp.Name & " second=" & obj3.Name & " " & POS(obj3)
''')
V("k40.xfo.selected", TWO + '''
  SelectObj "cube,sphere"
  Set grp = CreateTransformGroup()
  s = s & ERRS("CreateTransformGroup") & " grp=" & grp.Name & " sel=" & Selection.GetAsText()
''')
V("k40.xfo.remove", TWO + '''
  Set grp = CreateTransformGroup(, "cube,sphere")
  Translate grp, 0, 3, 0, siRelative, siParent, siObj, siXYZ
  Rotate grp, 0, 30, 0, siRelative, siParent, siObj, siXYZ
  s = s & " before " & POS(obj) & " " & POS(obj2)
  RemoveTransformGroup grp
  s = s & ERRS("RemoveTransformGroup") & " after " & POS(obj) & LPOS(obj) & " " & POS(obj2) & LPOS(obj2) & NAMES40()
''')
# ---------------------------------------------------------------- texture supports
for nm, cmd in (("toggle", "ToggleVisibilityOfTextureUVDomains"), ("hide", "HideTextureUVDomains"), ("toggle2", "ToggleVisibilityOfTextureUVDomains\n  ToggleVisibilityOfTextureUVDomains"),
                ("hide.unhide", "HideTextureUVDomains\n  UnhideTextureUVDomains")):
    V(f"k40.texsup.{nm}", '''
  Set obj = CreatePrim("Cube", "MeshSurface")
  Set obj2 = CreatePrim("Sphere", "MeshSurface")
  CreateProjection obj, siTxtPlanarXY, siTxtDefaultPlanarXY, "Texture_Support", "Texture_Projection"
  CreateProjection obj2, siTxtPlanarXY, siTxtDefaultPlanarXY, "Texture_Support", "Texture_Projection"
  s = s & ERRS("CreateProjection") & " before" & SUPVIS40()
  SelectObj obj
  ''' + cmd + '''
  s = s & ERRS("''' + cmd.split()[0] + '''") & " after" & SUPVIS40()
''')
# ---------------------------------------------------------------- the "Sequence ..." transport keys (Transport 1) with no camera sequencer
for nm, cmd in (("first", "FirstFrame 1"), ("last", "LastFrame 1"), ("next", "NextFrame 1"), ("prev", "PrevFrame 1"), ("first0", "FirstFrame 0")):
    V(f"k40.seq.{nm}", f'''
  SetValue "PlayControl.Current", 50
  s = s & " before" & FRAME40()
  {cmd}
  s = s & ERRS("{cmd}") & " after" & FRAME40()
''')
# ---------------------------------------------------------------- renaming
for nm, new in (("used", "cone"), ("used2", "cone1"), ("space", "my box"), ("dot", "a.b"), ("digits", "cone7")):
    V(f"k40.rename.{nm}", f'''
  Set obj = CreatePrim("Cone", "MeshSurface")
  Set obj2 = CreatePrim("Sphere", "MeshSurface")
  Set obj3 = CreatePrim("Cylinder", "MeshSurface")
  ParentObj obj2, obj3
  SetValue "sphere.Name", "{new}"
  s = s & ERRS("SetValue Name") & " name=" & obj2.Name & " child parent=" & obj3.Parent.Name & NAMES40()
''')
# ---------------------------------------------------------------- marking
V("k40.mark.pos", '''
  Set obj = CreatePrim("Cube", "MeshSurface")
  SelectObj obj
  SetMarking "kine.local.posx,kine.local.posy,kine.local.posz"
  s = s & ERRS("SetMarking") & " marked=" & CStr(GetMarking())
  AddToMarking "kine.local.rotx"
  s = s & ERRS("AddToMarking") & " marked2=" & CStr(GetMarking())
''')

if __name__ == "__main__":
    import os
    here = os.path.dirname(os.path.abspath(__file__))
    open(os.path.join(here, 'tests40.txt'), 'w').write('\n'.join(n + '\n' + b for n, b in tests))
    open(os.path.join(here, 'helpers40.txt'), 'w').write(HELP)
    print(len(tests), 'tests')
