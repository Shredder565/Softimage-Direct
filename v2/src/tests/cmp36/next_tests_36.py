# Next Softimage tests (workspace a3133, round 36): corrected or follow-up tests for what batch 8 (results8) left unsettled in the k31 / cap33 groups.
# Style of /home/claude/probe/gen3.py: exec this file with T(name, body) and HELP in the namespace; it appends its own helpers (all named ...36; no
# existing helper name is redefined) to HELP. Helpers used from helpers5.txt: R, POS, ERRS. Every test starts with NewScene and runs with
# On Error Resume Next. Names start with "k36." / "cap36.". No test opens a dialog or starts a tool session.
#  - cap36.footprints: cap33.footprints failed with the VBScript error "Name redefined": it declared "Dim o, t, n, s" inside Function T, and VBScript
#    names are case-insensitive, so "t" redefined the function's own name. Same test with other variable names; it also lists the ICE nodes' input
#    ports (a compound's exposed values are ports, not Parameters).
#  - k36.nbr.*: SelectNeighborObj was given the live Selection object, which the command empties first (DeselectAll) when not additive, so every
#    non-additive k31.nbr case printed sel[]. These pass a fixed copy of the selection (an XSI collection filled before the call).
#  - k36.shrink.*: ShrinkSelection works "using the current selection filter" (InvertSelection / GrowSelection / InvertSelection); the batch had the
#    object filter on, so every k31.shrink case printed sel[]. These set the filter to the component type first (SetSelFilter).
#  - k36.nudge.*: ViewNudge* left Camera / Camera_Interest unchanged; these print the camera's projection-plane (2D pan/zoom) values too.
#  - k36.frame.*: FrameSelection distances (k31: 21.3136 for the cube, 2.434 for one point): the same at other sizes, to work out the rule.
if __name__ == "__main__":
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    HELP = open('/home/claude/probe/helpers5.txt').read().replace('\r', '')

HELP += r'''
Function SEL36()
  Dim x, s
  s = " sel["
  On Error Resume Next
  For Each x In Selection
    s = s & x.FullName & ";"
    Err.Clear
  Next
  SEL36 = s & "]"
End Function
Function PARAMS36(x)
  Dim p, s, v
  s = " [[" & x.Name & "#"
  On Error Resume Next
  For Each p In x.Parameters
    s = s & " " & p.ScriptName & "|" & p.Name & "|" & p.ValueType & "|"
    v = "?" : v = p.Min : s = s & CStr(v) & "|"
    v = "?" : v = p.Max : s = s & CStr(v) & "|"
    v = "?" : v = p.SuggestedMin : s = s & CStr(v) & "|"
    v = "?" : v = p.SuggestedMax : s = s & CStr(v) & "|"
    v = "?" : v = p.Default : s = s & CStr(v) & "|"
    v = "?" : v = p.Value : s = s & CStr(v) & "|"
    v = "?" : v = p.Capabilities : s = s & CStr(v) & " ;;"
    Err.Clear
  Next
  PARAMS36 = s & " ]]"
End Function
Function PORTS36(nd)
  Dim pt, s, v
  s = " ports{"
  On Error Resume Next
  For Each pt In nd.InputPorts
    v = "?" : v = CStr(pt.Value)
    s = s & pt.Name & "=" & v & ";"
    Err.Clear
  Next
  PORTS36 = s & "}"
End Function
Function CAM36()
  Dim c, i, s, n
  s = ""
  On Error Resume Next
  Set c = Dictionary.GetObject("Camera")
  s = s & " cam:" & POS(c)
  Set i = Dictionary.GetObject("Camera_Interest")
  s = s & " interest:" & POS(i)
  For Each n In Array("fov", "fovtype", "aspect", "projplane", "projplanewidth", "projplaneheight", "projplaneoffx", "projplaneoffy", "orthoheight")
    s = s & " " & n & "=" & CStr(GetValue("Camera.camera." & n))
    Err.Clear
  Next
  CAM36 = s
End Function
'''
HEAD = '''
  NewScene , False
  Dim obj, obj2, obj3, obj4, obj5, s, col, x
  On Error Resume Next
  s = ""
'''
def V(name, body):
    T(name, HEAD + body.strip("\n") + '\n  T = s & ERRS("end")\n')

# ---------------------------------------------------------------- Footprints (corrected cap33.footprints)
V("cap36.footprints", '''
  Dim icet, icen
  Set obj = CreatePrim("Grid", "MeshSurface")
  ApplyICEOp "Footprints", obj
  s = s & ERRS("ApplyICEOp")
  For Each icet In obj.ActivePrimitive.ICETrees
    s = s & " TREE " & icet.Name & PARAMS36(icet)
    For Each icen In icet.Nodes
      s = s & " NODE " & icen.Name & PARAMS36(icen) & PORTS36(icen)
      Err.Clear
    Next
  Next
''')

# ---------------------------------------------------------------- SelectNeighborObj with a fixed copy of the selection
HIER = '''
  Set obj = CreatePrim("Cube", "MeshSurface")
  Set obj2 = CreatePrim("Sphere", "MeshSurface")
  Set obj3 = CreatePrim("Cylinder", "MeshSurface")
  Set obj4 = CreatePrim("Disc", "MeshSurface")
  Set obj5 = CreatePrim("Cone", "MeshSurface")
  ParentObj "cube", "sphere,cylinder,disc"
  s = s & ERRS("hierarchy")
'''
for start, nav, lev, add in (("sphere", "siNavigUp", "NODE", "False"), ("sphere", "siNavigUp", "BRANCH", "False"), ("cube", "siNavigDown", "NODE", "False"),
                             ("cube", "siNavigDown", "BRANCH", "False"), ("sphere", "siNavigDown", "NODE", "False"), ("sphere", "siNavigRight", "NODE", "False"),
                             ("sphere", "siNavigLeft", "NODE", "False"), ("disc", "siNavigRight", "NODE", "False"), ("cube", "siNavigRight", "NODE", "False"),
                             ("cone", "siNavigRight", "NODE", "False"), ("sphere", "siNavigFirst", "NODE", "False"), ("sphere", "siNavigFirst", "BRANCH", "False"),
                             ("cube", "siNavigLast", "NODE", "False"), ("sphere", "siNavigRight", "BRANCH", "True"), ("sphere", "siNavigLeft", "NODE", "True"),
                             ("sphere,cylinder", "siNavigUp", "NODE", "False"), ("sphere,cone", "siNavigRight", "NODE", "False")):
    V(f"k36.nbr.{start.replace(',', '+')}.{nav[7:]}.{lev}.{'add' if add == 'True' else 'set'}", HIER + f'''
  SelectObj "{start}"
  Set col = CreateObject("XSI.Collection")
  For Each x In Selection
    col.Add x
  Next
  SelectNeighborObj col, {nav}, "{lev}", {add}
  s = s & ERRS("SelectNeighborObj") & SEL36()
''')
for comp_, start in (("pnt", "3"), ("pnt", "7"), ("pnt", "0"), ("edge", "11"), ("poly", "5")):
    for nav in ("siNavigUp", "siNavigDown", "siNavigFirst", "siNavigLast"):
        V(f"k36.nbr.cube.{comp_}{start}.{nav[7:]}", f'''
  Set obj = CreatePrim("Cube", "MeshSurface")
  SelectObj "cube.{comp_}[{start}]"
  Set col = CreateObject("XSI.Collection")
  For Each x In Selection
    col.Add x
  Next
  SelectNeighborObj col, {nav}, "NODE", False
  s = s & ERRS("SelectNeighborObj") & SEL36()
''')

# ---------------------------------------------------------------- ShrinkSelection with the selection filter on the component type
for prim, filt, c in (("Grid", "Polygon", "poly[18,19,20,26,27,28,34,35,36]"), ("Grid", "Polygon", "poly[0,1,8,9]"), ("Grid", "Point", "pnt[*]"),
                      ("Grid", "Edge", "edge[*]"), ("Grid", "Polygon", "poly[*]"), ("Cube", "Point", "pnt[1,2,3,4,5,6,7]"), ("Cube", "Polygon", "poly[0,1,2,3,4]"), ("Cube", "Point", "pnt[*]")):
    V(f"k36.shrink.{prim}.{c.split('[')[0]}.{len(c)}", f'''
  Set obj = CreatePrim("{prim}", "MeshSurface")
  SetSelFilter "{filt}"
  s = s & ERRS("SetSelFilter")
  SelectObj "{prim.lower()}.{c}"
  ShrinkSelection
  s = s & ERRS("ShrinkSelection") & SEL36()
''')

# ---------------------------------------------------------------- view nudge: the camera's projection plane as well
for d in ("Left", "Right", "Up", "Down"):
    V(f"k36.nudge.{d}", f'''
  s = s & " before:" & CAM36()
  ViewNudge{d}
  s = s & ERRS("ViewNudge{d}") & " after:" & CAM36()
''')

# ---------------------------------------------------------------- framing distance at other sizes
for nm, setup, what in (("cube.len4", 'SetValue "cube.cube.length", 4', "cube"), ("cube.len16", 'SetValue "cube.cube.length", 16', "cube"),
                        ("sphere.r4", "", "sphere"), ("grid", "", "grid"), ("pnt2", "", "cube.pnt[2]"), ("pnt0+6", "", "cube.pnt[0,6]")):
    prim = {"cube": "Cube", "sphere": "Sphere", "grid": "Grid"}[what.split('.')[0]]
    V(f"k36.frame.{nm}", f'''
  Set obj = CreatePrim("{prim}", "MeshSurface")
  {setup}
  SelectObj "{what}"
  FrameSelection
  s = s & ERRS("FrameSelection") & CAM36()
''')

if __name__ == "__main__":
    import os
    here = os.path.dirname(os.path.abspath(__file__))
    open(os.path.join(here, 'tests36.txt'), 'w').write('\n'.join(n + '\n' + b for n, b in tests))
    open(os.path.join(here, 'helpers36.txt'), 'w').write(HELP)
    print(len(tests), 'tests')
