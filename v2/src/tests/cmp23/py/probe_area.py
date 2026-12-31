from score import *
import sim
def area_nb(M,v):  # real neighbours only
    p=M.v[v]; r,e=M.ring(v); r=[x for x,ei in zip(r,e) if ei!=-1]
    rel=[sub(M.v[x],p) for x in r]; s=0.0
    for i in range(len(r)):
        c=cross(rel[i-1],rel[i]); s+=math.sqrt(dot(c,c))
    return s
def area_nowrap(M,v):
    p=M.v[v]; r,e=M.ring(v); rel=[sub(M.v[x],p) for x in r]; s=0.0
    for i in range(1,len(r)):
        c=cross(rel[i-1],rel[i]); s+=math.sqrt(dot(c,c))
    return s
def run(name,af):
    st=steps(name); P,F=prim(name); prev=(P,F); res=[]
    from seq import close
    for k,r,(Q,FQ) in st:
        sim.area=af
        R=Red(*prev); M=R.M
        # what was collapsed: points gone
        gone=[i for i,p in enumerate(M.v) if not any(close(p,q) for q in Q)]
        od=R.order()
        es=[x for x in od if set(M.e[x[2]])<=set(gone) and len(gone)>=2]
        best=od[0]
        res.append((k,gone, [(x[0],x[1]) for x in es], (best[0],best[1])))
        prev=(Q,FQ)
    return res
import sys
for af in [sim.area, area_nb, area_nowrap]:
    print(af.__name__)
    for k,g,es,b in run(sys.argv[1],af): print('  ',k,g,es,'min',b)
