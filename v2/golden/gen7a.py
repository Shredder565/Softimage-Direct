# Batch 7a: bevel/fillet follow-ups (a22 next_tests_gen6 + next_tests7)
import re,collections
HELP=open('helpers6.txt').read().replace('\r','')
tests=[]
def T(n,b): tests.append((n,"Function T()\n"+b.strip("\n")+"\nEnd Function\n"))
ns={'T':T,'HELP':HELP}
for f in ['/home/claude/work/a22/next_tests_gen6.py','/home/claude/work/a22/next_tests7.py']:
    exec(open(f).read(),ns)
    for k in ('GEN6_HELP','NT7_HELP'):
        if k in ns and ns[k] not in ns['HELP']: ns['HELP']+='\n'+ns[k]
HELP=ns['HELP']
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
open("tests7a.txt","w",newline="\r\n").write("".join(f"'=== {n}\n{b}" for n,b in tests))
open("helpers7a.txt","w",newline="\r\n").write(HELP)
