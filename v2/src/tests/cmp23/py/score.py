import sys
from data import *
from sim import *
from seq import close
def same(A,B,t=2e-3):
    if len(A)!=len(B): return False
    used=set()
    for p in A:
        j=next((j for j,q in enumerate(B) if j not in used and close(p,q,t)),None)
        if j is None: return False
        used.add(j)
    return True
def score(name,opt=None,P=None,verbose=False):
    P0,F=prim(name)
    if P is None: P=P0
    st=steps(name)
    R=Red(P,F,opt); M=R.M; states=[(M.nv,state(M))]; log=[]
    kmin=min(k for k,_,_ in st)
    while M.nv>max(kmin,4):
        n0=M.nv; R.run(M.nv-1 if True else 0,log)
        if M.nv==n0:
            # a pair could not fit; allow it
            R.run(M.nv-2,log)
            if M.nv==n0: break
        states.append((M.nv,state(M)))
    ok=0;res=[]
    for k,r,(Q,FQ) in st:
        cand=[s for n,s in states if n>=k][-1]
        good=same(cand,Q); ok+=good; res.append((k,good,len(cand),len(Q)))
        if verbose: print(name,k,'OK' if good else 'xx',len(cand),len(Q))
    return ok,len(st),res,log
if __name__=='__main__':
    for n in sys.argv[1:] or ['Cube','Octahedron','Icosahedron','Sphere','Grid','Torus']:
        ok,tot,res,log=score(n)
        print(n,ok,'/',tot,' '.join(('+' if g else '-')+str(k) for k,g,a,b in res))
