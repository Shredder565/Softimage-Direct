import sys,re
sys.path.insert(0,'/home/claude/preview-src/cmp16/cmp'); sys.path.insert(0,'/home/claude/preview-src/cmp16/tools')
import gold
from sweep import load3
d=load3(); g1=gold.load()
base=sys.argv[1]
pr=gold.parse(g1['prim.MeshSurface.'+base])
# clusters: list of (set of original ids, position)
cl=[({i},p) for i,p in enumerate(pr['P'])]
E0=[]
seen=set()
for l in pr['F']:
    for i in range(len(l)):
        a,b=l[i],l[(i+1)%len(l)]; k=(min(a,b),max(a,b))
        if k not in seen: seen.add(k); E0.append(k)
eidx={k:i for i,k in enumerate(E0)}
near=lambda p,q: max(abs(p[k]-q[k]) for k in range(3))<2e-3
step=0
for m in re.finditer(r'<<keep(\d+) ratio=([\d.]+)>> (polymsh[^<]*?)(?= <<|$)',d['reduce.steps.'+base]):
    g=gold.parse(m.group(3).strip()); P=g['P']
    # clusters that vanished
    gone=[c for c in cl if not any(near(c[1],q) for q in P)]
    new=[q for q in P if not any(near(c[1],q) for c in cl)]
    out=[]
    for q in new:
        # find pair of gone clusters whose midpoint is q
        best=None
        for i in range(len(gone)):
            for j in range(i+1,len(gone)):
                mid=tuple((gone[i][1][k]+gone[j][1][k])/2 for k in range(3))
                if near(mid,q): best=(i,j)
        if best is None: out.append('?%s'%(q,)); continue
        A,B=gone[best[0]],gone[best[1]]
        e=[eidx.get((min(a,b),max(a,b))) for a in A[0] for b in B[0] if (min(a,b),max(a,b)) in eidx]
        out.append('%s+%s edge%s'%(sorted(A[0]),sorted(B[0]),e))
        cl=[c for c in cl if c is not A and c is not B]; cl.append((A[0]|B[0],q))
    print('keep%s pts=%d: %s'%(m.group(1),g['pts'],'; '.join(out)))
