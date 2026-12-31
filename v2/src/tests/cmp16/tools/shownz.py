import sys
sys.path.insert(0,'/home/claude/preview-src/cmp16/cmp'); sys.path.insert(0,'/home/claude/preview-src/cmp16/tools')
import gold
from sweep import load3,split_sweep
d3=load3(); g1=gold.load()
name=sys.argv[1]; sets=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else None
_,t,b,tn=name.split('.')
base=gold.parse(g1['topo.%s.%s.%s'%(t,b,tn)])
def nz(g):
    return ['%d(%s)'%(i,','.join('%g'%x for x in p)) for i,p in enumerate(g['P']) if any(abs(x-round(x))>1e-4 for x in p) or i>=81]
print('BASE',base['pts'],base['polys'],' '.join(nz(base)))
for s,v,g in split_sweep(d3[name]):
    if sets and s not in sets: continue
    print('==',s,v,g['pts'],g['polys'],' '.join(nz(g)))
    if len(sys.argv)>3: print('   F',[l for l in g['F'] if any(i>=81 for i in l)])
