import re
R1='/home/claude/preview-src/golden/softimage-results.txt'
R3='/home/claude/preview-src/golden/softimage-results3.txt'
def parse(r):
    d={'kind':r.split(' ')[0]}
    m=re.search(r'pts=(\d+)',r);d['pts']=int(m.group(1)) if m else None
    m=re.search(r'polys=(\d+)',r);d['polys']=int(m.group(1)) if m else None
    m=re.search(r'box=([-\d.,eE]+):([-\d.,eE]+)',r)
    d['box']=[[float(x) for x in m.group(k).split(',')] for k in (1,2)] if m else None
    m=re.search(r' P=([^ ]*)',r)
    d['P']=[[float(x) for x in p.split(',')] for p in m.group(1).split(';') if p] if m else []
    m=re.search(r' F=([\d,]*)',r);F=None
    if m:
        a=[int(x) for x in m.group(1).split(',') if x!=''];F=[];i=0
        while i<len(a):
            n=a[i];F.append(a[i+1:i+1+n]);i+=n+1
    d['F']=F
    return d
def base():
    out={}
    for l in open(R1):
        if '\t' in l:
            n,r=l.rstrip('\n').split('\t',1);out[n]=r
    return out
def sweeps(prefixes=('deformsweep.','primsweep.')):
    """yields (test, settings-group header dict, setting, value, measured-dict)"""
    for l in open(R3):
        if not l.startswith(prefixes): continue
        n,r=l.rstrip('\n').split('\t',1)
        toks=re.split(r'(\{[^}]*\}|<<[^>]*>>)',r)
        grp=None;cur=None
        for t in toks:
            t2=t.strip()
            if not t2: continue
            if t2.startswith('{'): 
                if cur is None: grp=t2
                else:
                    # trailing {Operator...} after geometry belongs to next group header
                    grp=t2
                continue
            if t2.startswith('<<'):
                s,v=t2[2:-2].split('=',1);cur=(s,v,grp);continue
            if cur: yield n,cur[2],cur[0],cur[1],t2;cur=None
