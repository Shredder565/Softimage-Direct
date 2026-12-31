import sys,re
sys.path.insert(0,'/home/claude/preview-src/cmp16/cmp'); sys.path.insert(0,'/home/claude/preview-src/cmp16/tools')
import gold
from sweep import load3
d=load3(); g1=gold.load()
base=sys.argv[1]; lim=int(sys.argv[2]) if len(sys.argv)>2 else 0
pr=gold.parse(g1['prim.MeshSurface.'+base])
print('PRIM',pr['pts'],pr['polys'])
prev=pr
for m in re.finditer(r'<<keep(\d+) ratio=([\d.]+)>> (polymsh[^<]*?)(?= <<|$)',d['reduce.steps.'+base]):
    g=gold.parse(m.group(3).strip())
    if int(m.group(1))<lim: break
    P=[tuple(round(x,4) for x in p) for p in g['P']]; Q=[tuple(round(x,4) for x in p) for p in prev['P']]
    gone=[i for i,p in enumerate(Q) if not any(max(abs(p[k]-q[k]) for k in range(3))<2e-3 for q in P)]
    new=[p for p in P if not any(max(abs(p[k]-q[k]) for k in range(3))<2e-3 for q in Q)]
    print('keep%s pts=%d polys=%d  gone(prev idx)=%s %s  new=%s'%(m.group(1),g['pts'],g['polys'],gone,[Q[i] for i in gone],new))
    prev=g
