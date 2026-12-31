# Sixth batch: the follow-up tests of the bevel (a22), reduction (a23) and IK (a24) agents, plus Curve Fillet with its real radius setting.
import re,collections
HELP=open('helpers5.txt').read().replace('\r','')
tests=[]
def T(n,b): tests.append((n,"Function T()\n"+b.strip("\n")+"\nEnd Function\n"))
def blocks(path):
    s=open(path).read().replace('\r','')
    return [tuple(p.split('\n',1)) for p in s.split("'=== ")[1:]]
ns={'T':T,'HELP':HELP}
for f in ['/home/claude/preview-src/golden/next_batch_ik3.py','/home/claude/preview-src/cmp24/next_tests.py','/home/claude/preview-src/cmp22/next_tests.py']:
    tmp=dict((k,v) for k,v in ns.items() if k not in ('T','HELP')); tmp.update({'T':lambda n,b:None,'HELP':''})
    exec(open(f).read(),tmp)
    for k,v in tmp.items():
        if k not in ('T','HELP','__builtins__'): ns[k]=v
for f in ['/home/claude/work/a22/next_tests5.py','/home/claude/work/a24/next_tests5.py']:
    exec(open(f).read(),ns)
    for k in [k for k in list(ns) if k.endswith('_HELP') and k not in ('IK3_HELP',)]:
        pass
HELP=ns['HELP']
for extra in ['NT_HELP','NT5_HELP']:
    if extra in ns and ns[extra] not in HELP: HELP+='\n'+ns[extra]
for nm,b in blocks('/home/claude/work/a23/tests_a23_5.txt'): tests.append((nm,b))
h23=open('/home/claude/work/a23/helpers_a23_5.txt').read().replace('\r','')
HELP+='\n'+h23
for i,(setup,cs) in enumerate([('''
  LINE3 "a", Array(-4, 0, 0), Array(0, 0, 0)
  LINE3 "b", Array(0, 0, 0), Array(0, 4, 0)
''',"a;b"),('''
  LINE3 "a", Array(-4, 0, 0), Array(0, 0, 0)
  LINE3 "b", Array(-1, -3, 0), Array(1, 3, 0)
''',"a;b"),('''
  CreatePrim "Arc", "NurbsCurve" : CreatePrim "Arc", "NurbsCurve"
  Rotate "arc1", 0, 0, 90 : Translate "arc1", 4, 0, 0
''',"arc;arc1")]):
    T(f"gen6.CrvFillet.case{i}",f'''
  NewScene , False
  Dim ops, o, r
  On Error Resume Next
  {setup}
  Set ops = ApplyGenOp("CrvFillet", "NurbsCurve", "{cs}", 3, siPersistentOperation, siKeepGenOpInputs)
  Set o = LASTOBJ()
  T = GEO(o) & PARAMS(ops(0))
  For Each r In Array(0.25, 0.5, 2, 3)
    ops(0).Parameters("rad").Value = r
    T = T & " <<rad=" & r & ">> " & GEO(o)
    Err.Clear
  Next
''')
# remove repeated helper definitions (keep the first; report if bodies differ)
parts=re.split(r'(?m)^(?=(?:Function|Sub)\s+\w+)',HELP); seen={}; out=[]
for b in parts:
    m=re.match(r'(Function|Sub)\s+(\w+)',b)
    if m:
        k=m.group(2).lower(); body=re.match(r'(?ms).*?^End (Function|Sub)\s*$',b)
        bb=body.group(0) if body else b
        if k in seen:
            if seen[k].strip()!=bb.strip(): print('DIFFERENT duplicate helper:',m.group(2))
            out.append(b[len(bb):]); continue
        seen[k]=bb
    out.append(b)
HELP=''.join(out)
names=[n for n,_ in tests]; dup=[n for n,c in collections.Counter(names).items() if c>1]
print(len(tests),collections.Counter(n.split('.')[0] for n,_ in tests),'dup names',dup[:5])
open("tests6.txt","w",newline="\r\n").write("".join(f"'=== {n}\n{b}" for n,b in tests))
open("helpers6.txt","w",newline="\r\n").write(HELP)
