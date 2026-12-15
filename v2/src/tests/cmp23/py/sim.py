# Polygon Reduction simulator (my own re-implementation of the behaviour found in topologyop.dll; see notes in engine23.js)
import math
from data import *

def sub(a,b): return (a[0]-b[0],a[1]-b[1],a[2]-b[2])
def cross(a,b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def dot(a,b): return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]

class Opt:
    merge='keep_low'      # which index survives when two edges merge
    pairing=True
    linkcheck=True
    normcheck=True
    def __init__(s,**k): s.__dict__.update(k)

class Mesh:
    def __init__(s,P,F,opt):
        s.o=opt
        s.v=[tuple(p) for p in P]; s.alive=[True]*len(P)
        s.f=[list(p) for p in F]
        s.e=[]; s.ek={}
        for p in F:
            for i in range(len(p)):
                a,b=p[i],p[(i+1)%len(p)]; k=(min(a,b),max(a,b))
                if k not in s.ek: s.ek[k]=len(s.e); s.e.append([a,b])
        s.nv=sum(s.alive)
        s.plist=[[fi for fi,p in enumerate(s.f) if v in p] for v in range(len(s.v))]
    def vf(s,v):
        L=getattr(s,'plist',None)
        if L is None or getattr(s.o,'plmode',None) is None: return [fi for fi,p in enumerate(s.f) if p is not None and v in p]
        r=[fi for fi in L[v] if s.f[fi] is not None and v in s.f[fi]]
        rest=[fi for fi,p in enumerate(s.f) if p is not None and v in p and fi not in r]
        return r+rest if getattr(s.o,'restlast',True) else rest+r
    def ring(s,v):
        """ring of v: neighbours in rotational order, each followed by the other corners of the polygon after it (edge id -1)."""
        fs=s.vf(v); D=getattr(s.o,'dir',1); SR=getattr(s.o,'start','minpoly')
        info={}
        for fi in fs:
            p=s.f[fi]; i=p.index(v); n=len(p)
            if D==1: info[fi]=(p[(i+1)%n],p[(i-1)%n],[p[(i+k)%n] for k in range(2,n-1)])
            else: info[fi]=(p[(i-1)%n],p[(i+1)%n],[p[(i-k)%n] for k in range(2,n-1)])
        prevs={info[fi][1] for fi in fs}
        start=None
        for fi in fs:
            if info[fi][0] not in prevs: start=fi;break
        if start is None:
            if isinstance(SR,tuple):
                f0=(min(fs) if SR[0]=='min' else max(fs)) if getattr(s.o,'plmode',None) is None else (fs[0] if SR[0]=='min' else fs[-1])
                start=f0
                for _ in range(abs(SR[1])):
                    if SR[1]>0: start=next((g for g in fs if info[g][0]==info[start][1]),start)
                    else: start=next((g for g in fs if info[g][1]==info[start][0]),start)
            elif SR=='minpoly': start=min(fs)
            elif SR=='minpoly_prev':
                f0=min(fs); start=next((g for g in fs if info[g][1]==info[f0][0]),f0)
            elif SR=='minpoly_last':
                f0=min(fs); start=next((g for g in fs if info[g][0]==info[f0][1]),f0)
            elif SR=='maxpoly': start=max(fs)
            elif SR=='minnb': start=min(fs,key=lambda f:info[f][0])
            elif SR=='mineid': start=min(fs,key=lambda f:s.eid(v,info[f][0]))
        out=[];eids=[];used=set();fi=start
        while fi is not None and fi not in used:
            used.add(fi); nx,pv,mid=info[fi]
            out.append(nx); eids.append(s.eid(v,nx))
            for m in mid: out.append(m); eids.append(-1)
            nf=None
            for g in fs:
                if g not in used and info[g][0]==pv: nf=g;break
            if nf is None:
                if pv!=out[0]: out.append(pv); eids.append(s.eid(v,pv))
            fi=nf
        k=getattr(s.o,'rot',0)
        if k and not any(e==-1 for e in eids[:0]) and len(out)>0 and start==min(fs) and not (len(out)<len(set(out))):
            k%=len(out); out=out[k:]+out[:k]; eids=eids[k:]+eids[:k]
        return out,eids
    def eid(s,a,b): return s.ek.get((min(a,b),max(a,b)),-1)
    def boundary_edge(s,a,b):
        c=0
        for p in s.f:
            if p is None: continue
            n=len(p)
            for i in range(n):
                x,y=p[i],p[(i+1)%n]
                if (x==a and y==b) or (x==b and y==a): c+=1
        return c==1

BW=16.0  # boundary plane weight: boundariesweight 1 -> x0.5 -> (1/(1-0.5))^4

def plane_add(Q,w,p,n):
    L=math.sqrt(n[0]*n[0]+n[1]*n[1]+n[2]*n[2])
    if L<=1e-99: a,b,c=n
    else:
        u=1.0/L; a,b,c=u*n[0],u*n[1],u*n[2]
    if w!=1.0: a,b,c=a*w,b*w,c*w
    d=(a*p[0]+b*p[1]+c*p[2])*-1.0
    h=(a,b,c,d)
    for i in range(4):
        for j in range(4): Q[i*4+j]+=h[i]*h[j]
    return (a,b,c) if L>1e-99 else (0.0,0.0,0.0)

def vquad(M,v):
    Q=[0.0]*16; p=M.v[v]; r,eids=M.ring(v)
    rel=[sub(M.v[x],p) for x in r]; n=len(r); S=[0.0,0.0,0.0]; anyb=False
    for i in range(n):
        pr=rel[i-1]; cu=rel[i]
        nn=cross(pr,cu)
        L=math.sqrt(dot(nn,nn))
        un=plane_add(Q,1.0,p,nn)
        if L>1e-99: u=1.0/L; S[0]+=u*nn[0];S[1]+=u*nn[1];S[2]+=u*nn[2]
        if eids[i]!=-1 and M.boundary_edge(v,r[i]): anyb=True
    if anyb:
        for i in range(n):
            if eids[i]==-1 or not M.boundary_edge(v,r[i]): continue
            e=rel[i]; c=cross(S,e); l=math.sqrt(c[1]*c[1]+c[0]*c[0]+c[2]*c[2])
            if l>1e-12: u=1.0/l; c=(c[0]*u,c[1]*u,c[2]*u)
            le=math.sqrt(dot(e,e)); c=(c[0]*le,c[1]*le,c[2]*le)
            plane_add(Q,BW,p,c)
    return Q

def qeval(Q,x):
    X,Y,Z=x
    A=Q[4]*Y+Q[0]*X+Q[8]*Z+Q[12]; B=Q[1]*X+Q[5]*Y+Q[9]*Z+Q[13]; C=Q[2]*X+Q[6]*Y+Q[10]*Z+Q[14]; D=Q[3]*X+Q[7]*Y+Q[11]*Z+Q[15]
    return A*X+B*Y+C*Z+D

def area(M,v):
    p=M.v[v]; r,_=M.ring(v); rel=[sub(M.v[x],p) for x in r]; s=0.0
    for i in range(len(r)):
        c=cross(rel[i-1],rel[i]); s+=math.sqrt(dot(c,c))
    return s

def posf(o,pa,pb,t):
    md=getattr(o,'pos','lerp')
    if md=='lerp': return ((pb[0]-pa[0])*t+pa[0],(pb[1]-pa[1])*t+pa[1],(pb[2]-pa[2])*t+pa[2])
    if md=='mid' and t==0.5: return ((pa[0]+pb[0])*0.5,(pa[1]+pb[1])*0.5,(pa[2]+pb[2])*0.5)
    if md=='mid2' and t==0.5: return (pa[0]*0.5+pb[0]*0.5,pa[1]*0.5+pb[1]*0.5,pa[2]*0.5+pb[2]*0.5)
    if md=='w': return (pa[0]*(1-t)+pb[0]*t,pa[1]*(1-t)+pb[1]*t,pa[2]*(1-t)+pb[2]*t)
    if md=='lerpb': u=1-t; return ((pa[0]-pb[0])*u+pb[0],(pa[1]-pb[1])*u+pb[1],(pa[2]-pb[2])*u+pb[2])
    return ((pb[0]-pa[0])*t+pa[0],(pb[1]-pa[1])*t+pa[1],(pb[2]-pa[2])*t+pa[2])
class Red:
    def __init__(s,P,F,opt=None):
        s.o=opt or Opt(); s.M=Mesh(P,F,s.o); M=s.M
        s.Q=[vquad(M,v) for v in range(len(M.v))]
        s.key={}   # edge -> (status,cost,edge)
        s.t={}
        s.mirror={}; s.typ={}
        for e in range(len(M.e)): s.insert(e)
    def evalcost(s,e):
        M=s.M; a,b=M.e[e]; Q=[x+y for x,y in zip(s.Q[a],s.Q[b])]
        pa,pb=M.v[a],M.v[b]; m=((pb[0]+pa[0])*0.5,(pb[1]+pa[1])*0.5,(pb[2]+pa[2])*0.5)
        c=[qeval(Q,pa),qeval(Q,pb),qeval(Q,m)]
        if c[1]<c[0] and c[1]<c[2]: k=1
        elif c[2]<c[0] and c[2]<c[1]: k=2
        else: k=0
        if c[0]+c[1]+c[2]<1e-30:
            return 0,area(M,a)+area(M,b),0.5
        return 1,c[k],[0.0,1.0,0.5][k]
    def insert(s,e,status=None,typ=2):
        if typ==2: st,c,t=s.evalcost(e)
        else:
            M=s.M; a,b=M.e[e]; Q=[x+y for x,y in zip(s.Q[a],s.Q[b])]
            p=M.v[a] if typ==0 else M.v[b]; st,c,t=1,qeval(Q,p),float(typ)
        if status is not None: st=max(st,status)
        s.key[e]=(st,c,e); s.t[e]=t; s.typ[e]=typ
    def order(s): return sorted(s.key.values())
    def check(s,e):
        """status raise at pop time: normal change (2), flip (4), link condition (5)"""
        M=s.M; a,b=M.e[e]; t=s.t[e]; pa,pb=M.v[a],M.v[b]
        m=((pb[0]-pa[0])*t+pa[0],(pb[1]-pa[1])*t+pa[1],(pb[2]-pa[2])*t+pa[2])
        st=0; rings={}
        for v,o in ((a,b),(b,a)):
            r,eids=M.ring(v); n=len(r); k=r.index(o); start=(k+1)%n
            rr=[r[(start+i)%n] for i in range(n)]; ee=[eids[(start+i)%n] for i in range(n)]
            rings[v]=(rr,ee)
            if s.o.normcheck:
                p=M.v[v]; rel=[sub(M.v[x],p) for x in rr]
                old=[cross(rel[i-1],rel[i]) for i in range(n)]
                d=sub(p,m); nrel=[(x[0]+d[0],x[1]+d[1],x[2]+d[2]) for x in rel[:n-1]]
                new=[cross(nrel[i],nrel[i+1]) for i in range(n-2)]
                for i in range(n-2):
                    o1=old[i+1]; n1=new[i]; dd=dot(n1,o1); l=math.sqrt(dot(o1,o1))*math.sqrt(dot(n1,n1))
                    if l>1e-99: dd=dd/l
                    if dd>=0:
                        if dd<0.5 and st<2: st=2
                    elif st<4: st=4
        if s.o.linkcheck:
            ra,ea=rings[a]; rb,eb=rings[b]
            A={ra[i] for i in range(1,len(ra)) if ea[i]!=-1}
            B={rb[j] for j in range(1,len(rb)-1) if eb[j]!=-1}
            if A&B and st<5: st=5
        return st
    def collapse(s,e):
        M=s.M; a,b=M.e[e]; t=s.t[e]; pa,pb=M.v[a],M.v[b]
        m=posf(s.o,pa,pb,t)
        Qs=[x+y for x,y in zip(s.Q[a],s.Q[b])]; s.Q[a]=Qs; s.Q[b]=list(Qs)
        pm=getattr(s.o,'plmode',None)
        if pm=='a_then_b': M.plist[a]=M.plist[a]+[f for f in M.plist[b] if f not in M.plist[a]]
        elif pm=='b_then_a': M.plist[a]=M.plist[b]+[f for f in M.plist[a] if f not in M.plist[b]]
        elif pm=='sorted': M.plist[a]=sorted(set(M.plist[a])|set(M.plist[b]))
        elif pm=='a_sorted_then_b': M.plist[a]=sorted(M.plist[a])+sorted(f for f in M.plist[b] if f not in M.plist[a])
        elif pm=='b_sorted_then_a': M.plist[a]=sorted(M.plist[b])+sorted(f for f in M.plist[a] if f not in M.plist[b])
        elif pm=='only_a': pass
        elif pm=='only_b': M.plist[a]=list(M.plist[b])
        # polygons
        prn=getattr(s.o,'prenum',None)
        if prn:
            touched=[fi for fi,p in enumerate(M.f) if p is not None and (b in p or (prn=='ab' and a in p))]
            for fi in touched:
                M.f.append(M.f[fi]); M.f[fi]=None
        for fi,p in enumerate(M.f):
            if p is None: continue
            if b in p:
                if a in p: p.remove(b)
                else: p[p.index(b)]=a
                if len(p)<3: M.f[fi]=None
        # edges
        mm=s.mirror.pop(e,None)
        if mm is not None: s.mirror.pop(mm,None)
        del s.key[e]; M.e[e]=None; del M.ek[(min(a,b),max(a,b))]
        retarg=[]; merged=[]
        for ei,ed in enumerate(M.e):
            if ed is None or b not in ed: continue
            retarg.append(ei)
            x=ed[0] if ed[1]==b else ed[1]
            k2=(min(a,x),max(a,x)); del M.ek[(min(b,x),max(b,x))]
            if k2 in M.ek:
                other=M.ek[k2]
                if s.o.merge=='keep_low': keep,drop=min(other,ei),max(other,ei)
                elif s.o.merge=='keep_a': keep,drop=other,ei
                else: keep,drop=ei,other
                M.e[drop]=None; s.key.pop(drop,None)
                mm=s.mirror.pop(drop,None)
                if mm is not None: s.mirror.pop(mm,None)
                merged.append(keep)
                if keep==ei: ed[ed.index(b)]=a; M.ek[k2]=ei
            else:
                ed[ed.index(b)]=a; M.ek[k2]=ei
        M.v[a]=m; M.alive[b]=False; M.nv-=1
        rn=getattr(s.o,'renum',None)
        if rn:
            inc=[ei for ei,ed in enumerate(M.e) if ed is not None and a in ed]
            if rn=='retarg': inc=[x for x in retarg if M.e[x] is not None]
            elif rn=='merged': inc=sorted(set(x for x in merged if M.e[x] is not None))
            elif rn=='retarg+merged': inc=sorted(set(x for x in retarg+merged if M.e[x] is not None))
            elif rn=='a_own': inc=[x for x in inc if x not in retarg]
            if rn=='ring':
                r0,ids0=M.ring(a); inc=[x for x in ids0 if x!=-1]+[x for x in inc if x not in ids0]
            elif rn=='desc': inc=inc[::-1]
            for ei in inc:
                ne=len(M.e); M.e.append(M.e[ei]); M.e[ei]=None; ed=M.e[ne]; M.ek[(min(ed),max(ed))]=ne
                if ei in s.key: k=s.key.pop(ei); s.key[ne]=(k[0],k[1],ne); s.t[ne]=s.t.pop(ei,0.5)
                mm=s.mirror.pop(ei,None)
                if mm is not None: s.mirror.pop(mm,None)
        # re-evaluate edges around the ring of a
        r,_=M.ring(a); vs=set(r)|{a}; U=set()
        for ei,ed in enumerate(M.e):
            if ed is not None and (ed[0] in vs or ed[1] in vs): U.add(ei)
        for ei in list(U):
            mm=s.mirror.pop(ei,None)
            if mm is not None:
                s.mirror.pop(mm,None)
                if M.e[mm] is not None: U.add(mm)
        for ei in U: s.insert(ei)
        return a
    def run(s,target_keep,log=None):
        M=s.M
        while M.nv>target_keep:
            od=s.order()
            if not od: break
            e0=od[0][2]; group=[e0]; viamap=False
            if s.o.pairing:
                m=s.mirror.get(e0)
                if m is not None and m in s.key and M.e[m] is not None:
                    group=[e0,m]; viamap=True
                else:
                    if m is not None: s.mirror.pop(e0,None); s.mirror.pop(m,None)
                    group=[x[2] for x in od[:3]]
            # pop-time checks
            worse=False
            for e in group:
                if viamap:
                    sh=set(M.e[e])&set(M.e[group[1] if e==group[0] else group[0]])
                    typ=0 if M.e[e][0] in sh else 1
                    s.t[e]=float(typ)
                st=s.check(e)
                if s.key[e][0]<st: s.key[e]=(st,s.key[e][1],e); worse=True
            if worse: continue
            if len(group)>1 and not viamap:
                ks=[s.key[e] for e in group]; sims=[1.0,1.0]
                for i in (1,2):
                    if i>=len(ks): break
                    if ks[i][0]==ks[i-1][0]:
                        den=abs(ks[i][1]+ks[i-1][1])
                        if den>1e-99:
                            r=abs(ks[i][1]-ks[i-1][1])/den
                            t0,t1=s.t[group[i-1]],s.t[group[i]]
                            d=min(abs(t0-t1),abs(1-t0-t1))
                            sims[i-1]=max(r,d)
                    if len(ks)==2: break
                if sims[1]<=sims[0] or 1e-5<=sims[0]: group=group[:1]
                else: group=group[:2]
            if len(group)==2 and not viamap:
                a0,b0=M.e[group[0]]; a1,b1=M.e[group[1]]
                sh={a0,b0}&{a1,b1}
                if sh:
                    v=sh.pop(); t0=0.0 if a0==v else 1.0; t1=0.0 if a1==v else 1.0
                    if t0!=s.t[group[0]] or t1!=s.t[group[1]]:
                        s.mirror[group[0]]=group[1]; s.mirror[group[1]]=group[0]
                        s.insert(group[0],typ=int(t0)); s.insert(group[1],typ=int(t1))
                        continue
            if M.nv-len(group)<target_keep: break
            if len(group)==2:
                a0,b0=M.e[group[0]]; a1,b1=M.e[group[1]]
                if {a0,b0}&{a1,b1}: group=group[:1]   # TODO adjacent pairs
            for e in group:
                if M.e[e] is None: continue
                ed=list(M.e[e])
                if log is not None: log.append((e,ed,s.key[e]))
                s.collapse(e)
        return M
def state(M):
    return [M.v[i] for i in range(len(M.v)) if M.alive[i]]
