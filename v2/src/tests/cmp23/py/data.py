import re
G='/home/claude/preview-src/golden/'
def lines(fn):
    d={}
    for l in open(G+fn,encoding='utf-8',errors='replace'):
        if '\t' in l:
            k,v=l.rstrip('\n').split('\t',1); d[k]=v
    return d
R1=lines('softimage-results.txt');R2=lines('softimage-results2.txt');R3=lines('softimage-results3.txt')
def geo(s):
    m=re.search(r'pts=(\d+) polys=(\d+).*?P=([^ ]*) F=([^ ]*)',s)
    P=[tuple(map(float,p.split(','))) for p in m.group(3).split(';') if p]
    a=[int(x) for x in m.group(4).split(',') if x]; F=[];i=0
    while i<len(a): n=a[i]; F.append(a[i+1:i+1+n]); i+=n+1
    return P,F
def prim(name): return geo(R1['prim.MeshSurface.'+name])
def steps(name):
    s=R3['reduce.steps.'+name]; out=[]
    for m in re.finditer(r'<<keep(\d+) ratio=([\d.]+)>>(.*?)(?=<<|$)',s):
        out.append((int(m.group(1)),float(m.group(2)),geo(m.group(3))))
    return out
def edgesN(name):
    return [tuple(map(int,e.split('-'))) for e in R2['edges.'+name].strip().strip(',').split(',')]
R4=lines('softimage-results4.txt')
def fullprim(name):
    s=R4['red23.prim.'+name].split('FULL=')[1].strip()
    P=[]
    for pt in s.split(';'):
        pt=pt.strip()
        if not pt: continue
        cs=[c for c in pt.split(',') if c]
        P.append(tuple(float(c.split('~')[0])+float(c.split('~')[1]) for c in cs))
    return P
