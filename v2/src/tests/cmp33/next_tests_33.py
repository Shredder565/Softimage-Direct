# Next Softimage tests (workspace a33): the captions, ranges and starting values that the install files do not give (round 29/33 settings pages).
# Style of /home/claude/probe/gen3.py: exec this file with T(name, body) and HELP in the namespace; it appends its own helper PCAP33 to HELP
# (no existing helper name is redefined). Each test is a fresh scene, runs with On Error Resume Next, and records failed steps as " [x failed: ...]".
# PCAP33(x) lists every parameter of x as  scriptname|Name (the caption)|ValueType|Min|Max|SuggestedMin|SuggestedMax|Default|Value|Capabilities
# inside " [[<x.Name># ... ;; ... ]]" (double brackets, so the existing {Name: k=v} readers ignore it). Names start with "cap33.".
# What each test settles (see the round 33 report): C3DSpatialDeform.spdl / C3DDeform.spdl captions (mute, usebboxcentre, centreoffsetx/y/z),
# Polygon Mesh subdrule / subdloop, the curve primitives' own settings, the solids' radius, Local Transform, Display, Volume Deform, Footprints, DeleteComponent.
if __name__ == "__main__":
    tests = []
    def T(n, b): tests.append((n, "Function T()\n" + b.strip("\n") + "\nEnd Function\n"))
    HELP = open('/home/claude/probe/helpers5.txt').read().replace('\r', '')

HELP += r'''
Function PCAP33(x)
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
  PCAP33 = s & " ]]"
End Function
'''

# deformers whose captions come from C3DSpatialDeform.spdl / C3DDeform.spdl (not in the install)
for d in "Bend Bulge Twist Taper Shear Fold Randomize Smooth Relax QStretch ShapeJitter Push Wave".split():
    T(f"cap33.deform.{d}", f'''
  NewScene , False
  Dim o, ops, s
  Set o = CreatePrim("Sphere", "MeshSurface")
  s = ""
  On Error Resume Next
  Set ops = ApplyOp("{d}", o)
  If Err.Number <> 0 Then s = s & " [ApplyOp failed: " & Err.Description & "]" : Err.Clear
  s = s & PCAP33(ops(0))
  T = s
''')
T("cap33.deform.ClusterCenter", '''
  NewScene , False
  Dim o, ops, s
  Set o = CreatePrim("Sphere", "MeshSurface")
  s = ""
  On Error Resume Next
  Set ops = ApplyOp("ClusterCenter", o & ".pnt[0,1]")
  If Err.Number <> 0 Then s = s & " [ApplyOp failed: " & Err.Description & "]" : Err.Clear
  s = s & PCAP33(ops(0))
  T = s
''')
T("cap33.deform.CrvDeform", '''
  NewScene , False
  Dim o, c, ops, s
  Set o = CreatePrim("Sphere", "MeshSurface")
  Set c = CreatePrim("Circle", "NurbsCurve")
  s = ""
  On Error Resume Next
  Set ops = ApplyOp("CrvDeform", o & ";" & c)
  If Err.Number <> 0 Then s = s & " [ApplyOp failed: " & Err.Description & "]" : Err.Clear
  s = s & PCAP33(ops(0))
  T = s
''')
# primitives: the object's own property (radius, angles...) and the geometry (Polygon Mesh: subdrule, subdloop)
for p in "Cone Cube Cylinder Disc Grid Sphere Torus Icosahedron Octahedron Tetrahedron Dodecahedron".split():
    T(f"cap33.prim.{p}", f'''
  NewScene , False
  Dim o, n, s
  Set o = CreatePrim("{p}", "MeshSurface")
  s = ""
  On Error Resume Next
  For Each n In o.Primitives
    s = s & PCAP33(n)
  Next
  For Each n In o.ActivePrimitive.ConstructionHistory
    s = s & PCAP33(n)
  Next
  T = s
''')
for p in "Arc Circle Spiral Square".split():
    T(f"cap33.crv.{p}", f'''
  NewScene , False
  Dim o, n, s
  Set o = CreatePrim("{p}", "NurbsCurve")
  s = ""
  On Error Resume Next
  For Each n In o.Primitives
    s = s & PCAP33(n)
  Next
  For Each n In o.ActivePrimitive.ConstructionHistory
    s = s & PCAP33(n)
  Next
  T = s
''')
# object pages
T("cap33.kine", '''
  NewScene , False
  Dim o, s
  Set o = CreatePrim("Sphere", "MeshSurface")
  On Error Resume Next
  s = PCAP33(o.Kinematics.Local) & PCAP33(o.Kinematics.Global)
  T = s
''')
T("cap33.display", '''
  NewScene , False
  Dim o, s, n
  Set o = CreatePrim("Sphere", "MeshSurface")
  s = ""
  On Error Resume Next
  s = s & PCAP33(o.Properties("Display"))
  If Err.Number <> 0 Then s = s & " [Display failed: " & Err.Description & "]" : Err.Clear
  s = s & PCAP33(o.Properties("Visibility"))
  s = s & " props:"
  For Each n In o.Properties
    s = s & " " & n.Name & ":" & n.Type
  Next
  T = s
''')
T("cap33.topo.DeleteComponent", '''
  NewScene , False
  Dim o, ops, s
  Set o = CreatePrim("Cube", "MeshSurface")
  s = ""
  On Error Resume Next
  Set ops = ApplyTopoOp("DeleteComponent", o & ".poly[0]")
  If Err.Number <> 0 Then s = s & " [ApplyTopoOp failed: " & Err.Description & "]" : Err.Clear
  s = s & PCAP33(ops(0))
  T = s
''')
# Volume Deform: a primitive object plus an operator (commands GetPrimVolumeDeform / SIGetPrimVolumeDeform); list what the command made
T("cap33.volumedeform", '''
  NewScene , False
  Dim o, r, c, n, s
  Set o = CreatePrim("Sphere", "MeshSurface")
  s = ""
  On Error Resume Next
  Set r = SIGetPrimVolumeDeform("VolumeDeform", "Volume_Deform", o)
  If Err.Number <> 0 Then s = s & " [SIGetPrimVolumeDeform failed: " & Err.Description & "]" : Err.Clear
  For Each c In ActiveSceneRoot.Children
    s = s & " NEW " & c.Name & ":" & c.Type
    For Each n In c.Properties
      If n.Type <> "visibility" And n.Type <> "display" And n.Type <> "geomapprox" Then s = s & PCAP33(n)
    Next
    s = s & PCAP33(c.ActivePrimitive)
    For Each n In c.ActivePrimitive.ConstructionHistory
      s = s & PCAP33(n)
    Next
  Next
  T = s
''')
# Footprints is an ICE compound (ApplyICEOp "Footprints"): list the tree's nodes and their exposed values
T("cap33.footprints", '''
  NewScene , False
  Dim o, t, n, s
  Set o = CreatePrim("Grid", "MeshSurface")
  s = ""
  On Error Resume Next
  ApplyICEOp "Footprints", o
  If Err.Number <> 0 Then s = s & " [ApplyICEOp failed: " & Err.Description & "]" : Err.Clear
  For Each t In o.ActivePrimitive.ICETrees
    s = s & " TREE " & t.Name
    For Each n In t.Nodes
      s = s & " NODE " & n.Name & PCAP33(n)
    Next
  Next
  T = s
''')

if __name__ == "__main__":
    print(len(tests), 'tests')
    for n, _ in tests: print(' ', n)
