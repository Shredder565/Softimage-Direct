# Batch 7b: Model coverage (a27, 225), Polygon Reduction follow-ups (a23, 29), bevel distance on uneven meshes (coordinator).
import re,collections
def blocks(path):
    s=open(path).read().replace('\r','')
    return [tuple(p.split('\n',1)) for p in s.split("'=== ")[1:]]
HELP=open('helpers7a.txt').read().replace('\r','')
tests=[]
def T(n,b): tests.append((n,"Function T()\n"+b.strip("\n")+"\nEnd Function\n"))
for path,hp in [('/home/claude/work/a27/tests27.txt','/home/claude/work/a27/helpers27.txt'),('/home/claude/work/a23/tests_a23_7.txt','/home/claude/work/a23/helpers_a23_7.txt')]:
    tests+=blocks(path); HELP+='\n'+open(hp).read().replace('\r','')
for base,setup in [("grid.uneven",'Set o = CreatePrim("Grid", "MeshSurface")\n  Translate "grid.pnt[10]", 0.6, 0, 0.3, siRelative, siLocal, siObj\n  Translate "grid.pnt[20]", -0.4, 0, 0.5, siRelative, siLocal, siObj\n  Translate "grid.pnt[30]", 0.2, 0.7, -0.2, siRelative, siLocal, siObj'),
                   ("cyl3",'Set o = CreatePrim("Cylinder", "MeshSurface")\n  SetValue "cylinder.polymsh.geom.subdivu", 3'),
                   ("cyl8",'Set o = CreatePrim("Cylinder", "MeshSurface")'),
                   ("cone",'Set o = CreatePrim("Cone", "MeshSurface")')]:
    for e in range(0,14):
        T(f"bev7b.{base}.edge{e}",f'''
  NewScene , False
  Dim o, ops
  On Error Resume Next
  {setup}
  T = "base:" & GEO(o)
  Set ops = ApplyTopoOp("BevelComponent", o.FullName & ".edge[{e}]")
  T = T & " result:" & GEO(o) & PARAMS(ops(0)) & ERRS("bevel")
''')
parts=re.split(r'(?m)^(?=(?:Function|Sub)\s+\w+)',HELP); seen={}; out=[]
for b in parts:
    m=re.match(r'(Function|Sub)\s+(\w+)',b)
    if m:
        k=m.group(2).lower(); body=re.match(r'(?ms).*?^End (Function|Sub)\s*$',b); bb=body.group(0) if body else b
        if k in seen:
            if seen[k].strip()!=bb.strip(): print('DIFFERENT duplicate helper:',m.group(2))
            out.append(b[len(bb):]); continue
        seen[k]=bb
    out.append(b)
HELP=''.join(out)
names=[n for n,_ in tests]; print(len(tests),collections.Counter(n.split('.')[0] for n in names),'dups',[n for n,c in collections.Counter(names).items() if c>1][:3])
print('ERRS defined:', 'errs' in seen)
open("tests7b.txt","w",newline="\r\n").write("".join(f"'=== {n}\n{b if b.endswith(chr(10)) else b+chr(10)}" for n,b in tests))
open("helpers7b.txt","w",newline="\r\n").write(HELP)
