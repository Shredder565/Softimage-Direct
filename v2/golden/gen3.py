# Third measurement bundle: settings sweeps, follow-up constraint and skeleton tests, transform modes, every operator preset
import re
src=open('gen.py').read()
HELP=re.search(r"HELP = r'''(.*?)'''",src,re.S).group(1).lstrip("\n")
HELP+=r'''
Function SWEEP(o, x)
  Dim p, v, nv, s, t
  s = ""
  On Error Resume Next
  For Each p In x.Parameters
    Err.Clear
    v = p.Value
    If Err.Number = 0 Then
      t = VarType(v)
      nv = Empty
      If t = 11 Then nv = Not v
      If t = 2 Or t = 3 Then nv = v + 1
      If t = 4 Or t = 5 Then
        If v = 0 Then nv = 0.5 Else nv = v * 1.5
      End If
      If Not IsEmpty(nv) Then
        p.Value = nv
        If Err.Number = 0 Then s = s & " <<" & p.ScriptName & "=" & CStr(nv) & ">> " & GEO(o)
        Err.Clear
        p.Value = v
      End If
    End If
    Err.Clear
  Next
  SWEEP = s
End Function
Function LPOS(o)
  Dim k, s, n
  Set k = o.Kinematics.Local
  s = " local@"
  For Each n In Array("posx", "posy", "posz", "rotx", "roty", "rotz", "sclx", "scly", "sclz")
    s = s & R(k.Parameters(n).Value) & ","
  Next
  LPOS = s
End Function
'''
tests=[]
def T(n,b): tests.append((n,"Function T()\n"+b.strip("\n")+"\nEnd Function\n"))
ns={'T':T,'HELP':HELP}
exec(open('/home/claude/preview-src/golden/next_batch_cns_ik.py').read(),ns)
ns['HELP']=ns['HELP']
exec(open('/home/claude/preview-src/golden/next_batch_ik3.py').read(),ns)
HELP=ns['HELP']
res=open('/home/claude/preview-src/golden/softimage-results.txt').read().split('\n')
ok=[l.split('\t')[0] for l in res if '\t' in l and not l.split('\t')[1].startswith('ERROR')]

for p in "Cone Cube Cylinder Disc Grid Icosahedron Octahedron Sphere Tetrahedron Torus Dodecahedron".split():
    T(f"primsweep.MeshSurface.{p}",f'''
  NewScene , False
  Dim o, n, s
  Set o = CreatePrim("{p}", "MeshSurface")
  s = ""
  On Error Resume Next
  For Each n In o.Primitives
    s = s & PARAMS(n) & SWEEP(o, n)
  Next
  For Each n In o.ActivePrimitive.ConstructionHistory
    s = s & PARAMS(n) & SWEEP(o, n)
  Next
  T = s
''')
for p in "Arc Circle Spiral Square".split():
    T(f"primsweep.NurbsCurve.{p}",f'''
  NewScene , False
  Dim o, n, s
  Set o = CreatePrim("{p}", "NurbsCurve")
  s = ""
  On Error Resume Next
  For Each n In o.Primitives
    s = s & PARAMS(n) & SWEEP(o, n)
  Next
  For Each n In o.ActivePrimitive.ConstructionHistory
    s = s & PARAMS(n) & SWEEP(o, n)
  Next
  T = s
''')
for d in "Bend Bulge Fold Push QStretch Randomize Relax Shear Smooth Taper Twist ShapeJitter".split():
    for base in ["Sphere","Cube"]:
        T(f"deformsweep.{d}.{base}",f'''
  NewScene , False
  Dim o, ops
  Set o = CreatePrim("{base}", "MeshSurface")
  Set ops = ApplyOp("{d}", o)
  T = SWEEP(o, ops(0))
''')
suf={"obj":"","poly0":".poly[0]","poly01":".poly[0,1]","edge0":".edge[0]","edge01":".edge[0,1]","pnt0":".pnt[0]","pnt01":".pnt[0,1]"}
for n in ok:
    m=re.match(r"topo\.(\w+)\.(Cube|Grid|Sphere)\.(\w+)$",n)
    if not m: continue
    t,base,tn=m.groups()
    if base=="Cube" and tn in ("poly01","edge01","pnt01") and t not in ("BridgePolygon","WeldPoints","WeldEdges","AddEdge","Collapse"): continue
    if base=="Sphere": continue
    T(f"toposweep.{t}.{base}.{tn}",f'''
  NewScene , False
  Dim o, ops
  Set o = CreatePrim("{base}", "MeshSurface")
  Set ops = ApplyTopoOp("{t}", "{base.lower()}{suf[tn]}")
  T = SWEEP(o, ops(0))
''')
# Polygon Reduction, one point at a time, to find the order in which edges go
for base,n,ks in [("Cube",8,range(7,3,-1)),("Octahedron",6,range(5,3,-1)),("Icosahedron",12,range(11,3,-1)),("Sphere",58,range(57,29,-1)),("Grid",81,range(80,60,-1)),("Torus",64,range(63,47,-1))]:
    body=f'''
  NewScene , False
  Dim o, ops, s, k
  Set o = CreatePrim("{base}", "MeshSurface")
  Set ops = ApplyTopoOp("PolygonReduction", "{base.lower()}")
  s = PARAMS(ops(0))
  For Each k In Array({",".join(str(k) for k in ks)})
    ops(0).Parameters("ratio").Value = 100 * (1 - (k - 0.5) / {n})
    s = s & " <<keep" & k & " ratio=" & R(ops(0).Parameters("ratio").Value) & ">> " & GEO(o)
  Next
  T = s
'''
    T(f"reduce.steps.{base}",body)
# transform modes on a child of a turned, stretched parent
ops=[]
for mode in ["siGlobal","siLocal","siParent","siView"]:
    for delta in ["siRelative","siAbsolute"]:
        ops.append((f"Translate.{delta}.{mode}",f'Translate "sphere", 1, 2, 3, {delta}, {mode}'))
        ops.append((f"Rotate.{delta}.{mode}",f'Rotate "sphere", 10, 20, 30, {delta}, {mode}'))
        ops.append((f"Scale.{delta}.{mode}",f'Scale "sphere", 2, 1, 3, {delta}, {mode}'))
for name,cmd in ops:
    T("xform."+name,f'''
  NewScene , False
  Dim s
  Set s = CreatePrim("Sphere", "MeshSurface")
  CreatePrim "Cube", "MeshSurface"
  Translate "sphere", 4, 0, 0 : Rotate "sphere", 0, 0, 45
  Translate "cube", 1, 2, 3 : Rotate "cube", 10, 20, 30 : Scale "cube", 1, 2, 1
  ParentObj "cube", "sphere"
  T = "before:" & POS(s) & LPOS(s)
  {cmd}
  T = T & " after:" & POS(s) & LPOS(s)
  {cmd}
  T = T & " twice:" & POS(s) & LPOS(s)
''')
# component transforms
for name,cmd in [("pnt.translate",'Translate "cube.pnt[0,1]", 1, 2, 3, siRelative, siGlobal, siObj'),("poly.rotate",'Rotate "cube.poly[0]", 0, 0, 30, siRelative, siLocal, siObj'),("poly.scale",'Scale "cube.poly[0]", 0.5, 0.5, 0.5, siRelative, siLocal, siObj'),("edge.rotate",'Rotate "cube.edge[0]", 0, 45, 0, siRelative, siGlobal, siObj'),("poly.rotate.global",'Rotate "cube.poly[0]", 0, 0, 30, siRelative, siGlobal, siObj'),("poly.scale.global",'Scale "cube.poly[0]", 0.5, 1, 2, siRelative, siGlobal, siObj')]:
    T("xformcomp."+name,f'''
  NewScene , False
  Dim o
  Set o = CreatePrim("Cube", "MeshSurface")
  {cmd}
  T = GEO(o)
''')
# every operator preset in the install, tried three ways
names=[w[:-7] for w in open('/home/claude/preview-src/golden/softimage-results2.txt').read().split('presets.Operators\t')[1].split('\n')[0].split() if w.endswith('.Preset')]
for nm in names:
    T("opall.ApplyOp."+nm,f'''
  NewScene , False
  Dim o, ops, a
  Set o = CreatePrim("Sphere", "MeshSurface")
  a = GEO(o)
  Set ops = ApplyOp("{nm}", o)
  T = ops(0).Type & PARAMS(ops(0))
  If GEO(o) <> a Then T = T & " CHANGED " & GEO(o)
''')
    T("opall.ApplyTopoOp."+nm,f'''
  NewScene , False
  Dim o, ops
  Set o = CreatePrim("Sphere", "MeshSurface")
  Set ops = ApplyTopoOp("{nm}", "sphere.poly[0-3]")
  T = ops(0).Type & PARAMS(ops(0)) & " " & GEO(o)
''')
    T("opall.ApplyGenOp."+nm,f'''
  NewScene , False
  Dim ops, n
  CreatePrim "Circle", "NurbsCurve"
  CreatePrim "Arc", "NurbsCurve"
  n = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("{nm}", "MeshSurface", "circle;arc")
  T = ops(0).Type & PARAMS(ops(0))
  If ActiveSceneRoot.Children.Count > n Then T = T & " NEW " & GEO(LASTOBJ())
''')
open("tests3.txt","w",newline="\r\n").write("".join(f"'=== {n}\n{b}" for n,b in tests))
open("helpers3.txt","w",newline="\r\n").write(HELP)
run=open("run.vbs").read().replace("tests.txt","tests3.txt").replace("results.txt","results3.txt").replace("helpers.txt","helpers3.txt")
open("run3.vbs","w",newline="").write(run)
import collections
print(len(tests),collections.Counter(n.split('.')[0] for n,_ in tests))
