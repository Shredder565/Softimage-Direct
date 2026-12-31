# Batch 8: key-command tests (a31 k31), Model entries (a32 m32), settings-page captions (a33 cap33)
import re,collections
HELP=open('helpers7b.txt').read().replace('\r','')
tests=[]
def T(n,b): tests.append((n,"Function T()\n"+b.strip("\n")+"\nEnd Function\n"))
ns={'T':T,'HELP':HELP}
for f in ['/home/claude/preview-src/cmp31/next_tests_31.py','/home/claude/preview-src/cmp32/next_tests_32.py','/home/claude/preview-src/cmp33/next_tests_33.py']:
    before=len(tests); ns['__name__']='gen8'
    exec(open(f).read(),ns)
    for k in [k for k in ns if k.endswith('_HELP') and k not in ('IK3_HELP',)]:
        if isinstance(ns[k],str) and ns[k] not in ns['HELP']: ns['HELP']+='\n'+ns[k]
    print(f.split('/')[-1],len(tests)-before)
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
open("tests8.txt","w",newline="\r\n").write("".join(f"'=== {n}\n{b}" for n,b in tests))
open("helpers8.txt","w",newline="\r\n").write(HELP)
