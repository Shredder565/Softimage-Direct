import sys,re
sys.path.insert(0,'/home/claude/preview-src/cmp16/cmp'); sys.path.insert(0,'/home/claude/preview-src/cmp16/tools')
import gold
from sweep import load3,split_sweep
d3=load3(); g1=gold.load()
name=sys.argv[1]; sets=sys.argv[2].split(',') if len(sys.argv)>2 else None
_,t,b,tn=name.split('.')
base=gold.parse(g1['topo.%s.%s.%s'%(t,b,tn)])
print('BASE',base['pts'],base['polys'],base['params'][:200])
lim=int(sys.argv[3]) if len(sys.argv)>3 else 30
def short(g):
    out=[]
    for i,p in enumerate(g['P'][:lim]):
        q=base['P'][i] if i<len(base['P']) else None
        mark='' if q and max(abs(p[k]-q[k]) for k in range(3))<1e-4 else ' *'
        out.append('  %d %s%s'%(i,p,mark))
    return out
if not sets:
    for l in short(base): print(l)
    print('  F',base['F'][:40])
for s,v,g in split_sweep(d3[name]):
    if sets and s not in sets: continue
    print('==',s,v,g['pts'],g['polys'])
    for l in short(g):
        if l.endswith('*') or g['pts']!=base['pts']: print(l)
    if g['F']!=base['F']: print('  F',g['F'][:60])
