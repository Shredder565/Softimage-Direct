# Fourth batch (HOME PC): repeat a sample of earlier tests to confirm HOME gives the same numbers as WORK, generator tests with sensible curves,
# basic constraints on parented objects, and the operator survey (minus the operator that crashed Softimage).
import re,sys
EXTRA=sys.argv[1:]
HELP=open('helpers3.txt').read()
tests=[]
def T(n,b): tests.append((n,"Function T()\n"+b.strip("\n")+"\nEnd Function\n"))
def blocks(path):
    s=open(path).read().replace('\r','')
    out=[]
    for part in s.split("'=== ")[1:]:
        nm,body=part.split('\n',1); out.append((nm,body))
    return out
old=dict(blocks('tests.txt'))
for nm in ["prim.MeshSurface.Cube","prim.MeshSurface.Sphere","prim.MeshSurface.Cone","prim.NurbsCurve.Arc","deform.Twist.Sphere","deform.Bend.Cube","deform.Randomize.Cube","topo.ExtrudeComponentAxis.Cube.poly0","topo.BevelComponent.Cube.edge0","topo.PolygonReduction.Sphere.obj","cns.Direction.compFalse","cns.Pose.compTrue","fcurve.interp3.extrap3"]:
    tests.append(("same."+nm,old[nm]))
for g,setup,cs in [
  ("Birail",'CreatePrim "Circle", "NurbsCurve" : Scale "circle", 0.25, 0.25, 0.25 : Rotate "circle", 90, 0, 0 : Translate "circle", 0, 0, -4 : CreatePrim "Arc", "NurbsCurve" : CreatePrim "Arc", "NurbsCurve" : Translate "arc1", 0, -1, 0',"circle;arc;arc1"),
  ("Birail.square",'CreatePrim "Square", "NurbsCurve" : Scale "square", 0.25, 0.25, 0.25 : CreatePrim "Arc", "NurbsCurve" : Rotate "arc", 90, 0, 0 : CreatePrim "Arc", "NurbsCurve" : Rotate "arc1", 90, 0, 0 : Translate "arc1", 2, 0, 0',"square;arc;arc1"),
  ("CrvFillet",'CreatePrim "Arc", "NurbsCurve" : CreatePrim "Arc", "NurbsCurve" : Rotate "arc1", 0, 0, 180 : Translate "arc1", 8, 0, 0',"arc;arc1"),
  ("CrvFillet.lines",'SICreateCurve "a", 1, 0 : SIAddPointOnCurveAtEnd "a", -4, 0, 0, False : SIAddPointOnCurveAtEnd "a", 0, 0, 0, False : SICreateCurve "b", 1, 0 : SIAddPointOnCurveAtEnd "b", 2, 0, 0, False : SIAddPointOnCurveAtEnd "b", 2, 4, 0, False',"a;b")]:
    gname=g.split('.')[0]
    for fam in ["MeshSurface","NurbsSurface","NurbsCurve"]:
        T(f"gen4.{g}.{fam}",f'''
  NewScene , False
  Dim ops, o, n
  On Error Resume Next
  {setup}
  n = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("{gname}", "{fam}", "{cs}")
  T = "ERRSETUP=" & Err.Description
  Err.Clear
  Set o = LASTOBJ()
  T = T & " " & GEO(o) & PARAMS(ops(0))
''')
for cns,drv in [("Position","cube"),("Orientation","cube"),("Direction","cube"),("Pose","cube"),("Scaling","cube")]:
    for who in ["obj","drv","both"]:
        for comp in ["False","True"]:
            par = ""
            if who in ("obj","both"): par += 'ParentObj "null", "sphere"\n  '
            if who in ("drv","both"): par += 'ParentObj "null1", "cube"\n  '
            T(f"cnspar.{cns}.{who}.comp{comp}",f'''
  NewScene , False
  Dim s, c
  Set s = CreatePrim("Sphere", "MeshSurface")
  Set c = CreatePrim("Cube", "MeshSurface")
  GetPrim "Null" : GetPrim "Null"
  Translate "null", 2, 1, -1 : Rotate "null", 0, 30, 15 : Scale "null", 1, 2, 0.5
  Translate "null1", -1, 3, 2 : Rotate "null1", 20, 0, -40 : Scale "null1", 2, 1, 1
  Translate "sphere", 1, 2, 3 : Rotate "sphere", 10, 20, 30
  Translate "cube", 5, 1, -2 : Rotate "cube", 0, 45, 0 : Scale "cube", 1, 2, 1
  {par}ApplyCns "{cns}", "sphere", "{drv}", {comp}
  T = POS(s) & LPOS(s)
  Translate "cube", 1, 1, 1, siRelative, siGlobal
  T = T & " moved:" & POS(s) & LPOS(s)
  Translate "null", 0, 2, 0, siRelative, siGlobal
  T = T & " parentmoved:" & POS(s) & LPOS(s)
''')
ns={'T':T,'HELP':HELP}
_tmp={'T':lambda n,b:None,'HELP':''}
exec(open('/home/claude/preview-src/golden/next_batch_ik3.py').read(),_tmp)
for _k,_v in _tmp.items():
    if _k not in ('T','HELP','__builtins__'): ns[_k]=_v
for f in ['/home/claude/preview-src/cmp25/next_tests.py']+EXTRA:
    exec(open(f).read(),ns)
    if 'NT_HELP' in ns: ns['HELP']+=ns.pop('NT_HELP')
HELP=ns['HELP']
for nm,b in blocks('/home/claude/work/a23/tests_a23.txt'): tests.append((nm,b))
_h=open('/home/claude/work/a23/helpers_a23.txt').read().replace('\r','')
_b=open('helpers.txt').read().replace('\r','')
HELP=HELP+'\n'+(_h[len(_b):] if _h.startswith(_b) else _h)
new=dict(blocks('tests3.txt'))
for nm,b in new.items():
    if nm.startswith('opall.') and nm!='opall.ApplyGenOp.CrvSnap': tests.append((nm,b))
open("tests4.txt","w",newline="\r\n").write("".join(f"'=== {n}\n{b}" for n,b in tests))
open("helpers4.txt","w",newline="\r\n").write(HELP)
import collections; print(len(tests),collections.Counter(n.split('.')[0] for n,_ in tests))
