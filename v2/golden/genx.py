# Usage: python3 genx.py <next_tests file> <batch number>
# Builds testsN.txt / helpersN.txt on top of EVERY helper defined so far (helpers5..helpers(N-1)), deduplicated.
import re,sys,collections,glob
src,N=sys.argv[1],int(sys.argv[2])
def parts(h):
    out=collections.OrderedDict()
    for b in re.split(r'(?m)^(?=(?:Function|Sub)\s+\w+)',h.replace('\r','')):
        m=re.match(r'(Function|Sub)\s+(\w+)',b)
        if m: out.setdefault(m.group(2).lower(),re.match(r'(?ms).*?^End (Function|Sub)\s*$',b).group(0))
    return out
base=collections.OrderedDict()
for f in sorted(glob.glob('helpers*.txt'),key=lambda x:(len(x),x)):
    m=re.match(r'helpers(\d+)',f)
    if not m or int(m.group(1))>=N: continue
    for k,v in parts(open(f).read()).items():
        if k in base and base[k].strip()!=v.strip(): pass  # keep the first definition
        base.setdefault(k,v)
HELP='\n'.join(base.values())+'\n'
tests=[]
def T(n,b): tests.append((n,"Function T()\n"+b.strip("\n")+"\nEnd Function\n"))
ns={'T':T,'HELP':HELP,'__name__':'genx'}
exec(open(src).read(),ns)
HELP=ns['HELP']; final=collections.OrderedDict()
for k,v in parts(HELP).items(): final.setdefault(k,v)
names=[n for n,_ in tests]
print(len(tests),collections.Counter(n.split('.')[0] for n in names),'dups',[n for n,c in collections.Counter(names).items() if c>1][:3],'helpers',len(final))
open(f"tests{N}.txt","w",newline="\r\n").write("".join(f"'=== {n}\n{b}" for n,b in tests))
open(f"helpers{N}.txt","w",newline="\r\n").write('\n'.join(final.values())+'\n')
