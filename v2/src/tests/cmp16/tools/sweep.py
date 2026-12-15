import re,sys
sys.path.insert(0,'/home/claude/preview-src/cmp16/cmp')
import gold
R3='/home/claude/preview-src/golden/softimage-results3.txt'
def load3():
    d={}
    for line in open(R3):
        line=line.rstrip('\n')
        if '\t' in line:
            n,r=line.split('\t',1); d[n]=r
    return d
def split_sweep(r):
    out=[]
    for m in re.finditer(r'<<(\w+)=([^>]*)>> (polymsh[^<]*?)(?= <<|$)',r):
        out.append((m.group(1),m.group(2),gold.parse(m.group(3).strip())))
    return out
def start_of(val):
    if val in('True','False'): return val=='False'
    if re.fullmatch(r'-?\d+',val): return int(val)-1
    x=float(val); return 0.0 if abs(x-0.5)<1e-12 else x/1.5
def same(a,b):
    if a['pts']!=b['pts'] or a['polys']!=b['polys']: return False
    return all(max(abs(p[k]-q[k]) for k in range(3))<1e-3 for p,q in zip(a['P'],b['P'])) and a['F']==b['F']
if __name__=='__main__':
    d=load3(); g1=gold.load()
    for n,r in d.items():
        if not n.startswith('toposweep.') or not re.search(sys.argv[1] if len(sys.argv)>1 else '.',n): continue
        sw=split_sweep(r)
        if not sw: continue
        _,t,b,tn=n.split('.')
        base=gold.parse(g1.get('topo.%s.%s.%s'%(t,b,tn),'ERROR'))
        print(n,'base:',(base['pts'],base['polys']) if base else None)
        for s,v,g in sw:
            print('   %-28s %-8s start=%-8s %s'%(s,v,start_of(v),'same' if base and same(g,base) else 'CHANGED %d/%d'%(g['pts'],g['polys'])))
