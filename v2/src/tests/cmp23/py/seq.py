from data import *
def key(p): return tuple(round(x,3) for x in p)
def close(a,b,t=2e-3): return all(abs(x-y)<=t for x,y in zip(a,b))
def extract(name):
    P,F=prim(name); st=steps(name)
    cur=[tuple(p) for p in P]; out=[]
    for k,r,(Q,FQ) in st:
        gone=[p for p in cur if not any(close(p,q) for q in Q)]
        new=[q for q in Q if not any(close(p,q) for p in cur)]
        out.append((k,len(Q),gone,new,Q,FQ)); cur=[tuple(q) for q in Q]
    return P,F,out
if __name__=='__main__':
    import sys
    for n in sys.argv[1:]:
        P,F,out=extract(n)
        idx=lambda p:[i for i,q in enumerate(P) if close(p,q)]
        for k,nq,g,nw,Q,FQ in out:
            print(n,k,nq,'gone',[(idx(p) or p) for p in g],'new',nw)
