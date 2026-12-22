import re,sys
from data import *
from sim import *
from score import same
T4=open(G+'tests4.txt',encoding='utf-8',errors='replace').read()
def script(name):
    m=re.search(r"'=== "+re.escape(name)+r"\r?\n(.*?)End Function",T4,re.S); return m.group(1) if m else ''
def meshdef(name):
    s=script(name); m=re.search(r'AddPolygonMesh\(Array\(([^)]*)\), Array\(([^)]*)\)',s)
    a=[float(x) for x in m.group(1).split(',')]; b=[int(x) for x in m.group(2).split(',')]
    P=[tuple(a[i:i+3]) for i in range(0,len(a),3)]; F=[];i=0
    while i<len(b): n=b[i]; F.append(b[i+1:i+1+n]); i+=n+1
    return P,F
def parse_tagged(s):
    out=[]
    for m in re.finditer(r'<<(\w+)>> (polymsh[^<]*?)(?= <<|$)',s): out.append((m.group(1),geo(m.group(2))))
    return out
def steps_sim(P,F,opt,ks):
    """states after the sequence, for each target keep k"""
    R=Red(P,F,opt); M=R.M; res={}
    for k in sorted(ks,reverse=True):
        while M.nv>k:
            n0=M.nv; R.run(k)
            if M.nv==n0: break
        res[k]=state(M)
    return res
def run_mesh(name,opt=None):
    P,F=meshdef(name.replace('.nosym',''))
    opt=opt or Opt()
    if name.endswith('.nosym'): opt.pairing=False
    tags=parse_tagged(R4[name]); ks=[int(t[4:]) for t,_ in tags]
    st=steps_sim(P,F,opt,ks); out=[]
    for (t,(Q,FQ)),k in zip(tags,ks): out.append((t,same(st[k],Q),len(st[k]),len(Q)))
    return out
if __name__=='__main__':
    for n in sorted(k for k in R4 if k.startswith('red23.mesh.')):
        r=run_mesh(n); print('%-32s %d/%d %s'%(n,sum(x[1] for x in r),len(r),' '.join(('+' if g else '-')+t[4:] for t,g,a,b in r)))
