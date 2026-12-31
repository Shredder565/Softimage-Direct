# Fifth batch (HOME PC): Birail and Curve Fillet with their inputs checked, plus the constraints agent's queued tests.
HELP=open('helpers4.txt').read().replace('\r','')
HELP+=r'''
Function PORTS(op)
  Dim p, s
  s = " ports["
  On Error Resume Next
  For Each p In op.InputPorts
    s = s & p.Name & "=" & p.Target2.FullName & ";"
    Err.Clear
  Next
  PORTS = s & "]"
End Function
Function LINE3(nm, a, b)
  SICreateCurve nm, 1, 0
  SIAddPointOnCurveAtEnd nm, a(0), a(1), a(2), False
  SIAddPointOnCurveAtEnd nm, b(0), b(1), b(2), False
  Set LINE3 = Dictionary.GetObject(nm)
End Function
'''
tests=[]
def T(n,b): tests.append((n,"Function T()\n"+b.strip("\n")+"\nEnd Function\n"))
for nm,b in [(l.split('\n',1)) for l in open('tests4.txt').read().replace('\r','').split("'=== ")[1:]]:
    if nm in ("same.prim.MeshSurface.Cube","same.topo.BevelComponent.Cube.edge0","same.cns.Pose.compTrue"): tests.append(("same5."+nm[5:],b))
SETUP_BIRAIL='''
  LINE3 "rail1", Array(-2, 0, -4), Array(-2, 0, 4)
  LINE3 "rail2", Array(2, 0, -4), Array(2, 0, 4)
  CreatePrim "Arc", "NurbsCurve"
  Rotate "arc", 0, 0, 90 : Scale "arc", 0.5, 0.5, 0.5 : Translate "arc", 0, 0, -4
'''
orders=["arc;rail1;rail2","rail1;rail2;arc","rail1;arc;rail2","arc,rail1,rail2","rail1,rail2,arc"]
for i,o in enumerate(orders):
    for fam in ["MeshSurface","NurbsSurface"]:
        T(f"gen5.Birail.order{i}.{fam}",f'''
  NewScene , False
  Dim ops, o, n
  On Error Resume Next
  {SETUP_BIRAIL}
  T = "setup:" & Err.Description & " geo-arc:" & GEO(Dictionary.GetObject("arc")) & " geo-rail1:" & GEO(Dictionary.GetObject("rail1"))
  Err.Clear
  n = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("Birail", "{fam}", "{o}", 3, siPersistentOperation, siKeepGenOpInputs)
  T = T & " apply:" & Err.Description & " new=" & (ActiveSceneRoot.Children.Count - n)
  Err.Clear
  Set o = LASTOBJ()
  T = T & " " & o.Name & " " & GEO(o) & PORTS(ops(0)) & PARAMS(ops(0))
''')
T("gen5.Birail.siApplyOp",f'''
  NewScene , False
  Dim ops, o
  On Error Resume Next
  {SETUP_BIRAIL}
  Set ops = SIApplyOp("Birail", "arc;rail1;rail2", 3, siPersistentOperation, , siKeepGenOpInputs)
  T = "apply:" & Err.Description
  Err.Clear
  Set o = LASTOBJ()
  T = T & " " & o.Name & " " & GEO(o) & PORTS(ops(0)) & PARAMS(ops(0))
''')
SETUP_FIL='''
  LINE3 "a", Array(-4, 0, 0), Array(0, 0, 0)
  LINE3 "b", Array(0, 0, 0), Array(0, 4, 0)
'''
for i,(setup,cs) in enumerate([(SETUP_FIL,"a;b"),(SETUP_FIL,"a,b"),('''
  LINE3 "a", Array(-4, 0, 0), Array(0, 0, 0)
  LINE3 "b", Array(-1, -3, 0), Array(1, 3, 0)
''',"a;b"),('''
  CreatePrim "Arc", "NurbsCurve" : CreatePrim "Arc", "NurbsCurve"
  Rotate "arc1", 0, 0, 90 : Translate "arc1", 4, 0, 0
''',"arc;arc1")]):
    for fam in ["NurbsCurve","MeshSurface"]:
        T(f"gen5.CrvFillet.case{i}.{fam}",f'''
  NewScene , False
  Dim ops, o, n, r
  On Error Resume Next
  {setup}
  n = ActiveSceneRoot.Children.Count
  Set ops = ApplyGenOp("CrvFillet", "{fam}", "{cs}", 3, siPersistentOperation, siKeepGenOpInputs)
  T = "apply:" & Err.Description & " new=" & (ActiveSceneRoot.Children.Count - n)
  Err.Clear
  Set o = LASTOBJ()
  T = T & " " & o.Name & " " & GEO(o) & PORTS(ops(0)) & PARAMS(ops(0))
  For Each r In Array(0.5, 2)
    ops(0).Parameters("radius").Value = r
    T = T & " <<radius=" & r & ">> " & GEO(o)
    Err.Clear
  Next
''')
ns={'T':T,'HELP':HELP}
exec(open('/home/claude/preview-src/cmp25/next_tests.py').read(),ns)
HELP=ns['HELP']
open("tests5.txt","w",newline="\r\n").write("".join(f"'=== {n}\n{b}" for n,b in tests))
open("helpers5.txt","w",newline="\r\n").write(HELP)
import collections,re
print(len(tests),collections.Counter(n.split('.')[0] for n,_ in tests))
names=re.findall(r'^(?:Function|Sub)\s+(\w+)',HELP,re.M); print(len(names),[n for n,c in collections.Counter(x.lower() for x in names).items() if c>1])
