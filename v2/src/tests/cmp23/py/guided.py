import sys
from score import *
from seq import extract, close
def guided(name,P=None,verbose=True):
    P0,F=prim(name); P=P or P0
    R=Red(P,F); M=R.M
    _,_,out=extract(name)
    good=0;total=0
    for k,nq,gone,new,Q,FQ in out:
        if not gone: continue
        # map gone positions to my vertices
        gv=[next(i for i in range(len(M.v)) if M.alive[i] and close(M.v[i],g,3e-3)) for g in gone]
        # find edges whose both endpoints in gv and midpoint in new
        es=[]
        for e,ed in enumerate(M.e):
            if ed and ed[0] in gv and ed[1] in gv:
                pa,pb=M.v[ed[0]],M.v[ed[1]]; m=tuple((x+y)/2 for x,y in zip(pa,pb))
                if any(close(m,q,3e-3) for q in new): es.append(e)
        while True:
            od=R.order(); ch=False
            for x in od[:3]:
                st=R.check(x[2])
                if R.key[x[2]][0]<st: R.key[x[2]]=(st,x[1],x[2]); ch=True
            if not ch: break
        od=R.order(); mn=od[0]
        for e in es:
            kk=R.key[e]; rank=[x[2] for x in od].index(e)
            rel=(kk[1]-mn[1])/max(abs(mn[1]),1e-300)
            total+=1; ok=(kk[0]==mn[0] and rel<1e-9); good+=ok
            if verbose: print(name,k,'edge',e,M.e[e],'key',kk[0],'%.12g'%kk[1],'rank',rank,'min',mn[0],'%.12g'%mn[1],'rel %.2e'%rel,'OK' if ok else 'NO')
        for e in es:
            if M.e[e] is not None: R.collapse(e)
    return good,total
if __name__=='__main__':
    for n in sys.argv[1:]: print(n,guided(n))
