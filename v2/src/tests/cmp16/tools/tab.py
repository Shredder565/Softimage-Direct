import sys,re
sys.path.insert(0,'/home/claude/preview-src/cmp16/cmp'); sys.path.insert(0,'/home/claude/preview-src/cmp16/tools')
import gold
from sweep import load3
d=load3(); g1=gold.load()
for base in sys.argv[1:]:
    pr=gold.parse(g1['prim.MeshSurface.'+base]); n=pr['pts']; t0=sum(len(l)-2 for l in pr['F'])
    E0=len({tuple(sorted((l[i],l[(i+1)%len(l)]))) for l in pr['F'] for i in range(len(l))})
    print(base,'pts',n,'tris',t0,'polys',pr['polys'],'edges',E0)
    for m in re.finditer(r'<<keep(\d+) ratio=([\d.]+)>> (polymsh[^<]*?)(?= <<|$)',d['reduce.steps.'+base]):
        g=gold.parse(m.group(3).strip()); r=float(m.group(2))
        tris=sum(len(l)-2 for l in g['F']) if g['F'] and g['pts']<=100 else None
        E=len({tuple(sorted((l[i],l[(i+1)%len(l)]))) for l in g['F'] for i in range(len(l))}) if g['F'] else None
        print('  keep%-3s r=%-8s pts=%-3d polys=%-3d tris=%s edges=%s  n(1-r)=%.2f t0(1-r)=%.2f e0(1-r)=%.2f'%(m.group(1),m.group(2),g['pts'],g['polys'],tris,E,n*(1-r/100),t0*(1-r/100),E0*(1-r/100)))
