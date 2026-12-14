# parse ik2/ik3 measurement lines into stages
import re
G='/home/claude/preview-src/golden/softimage-results3.txt'
def load():
    out={}
    for l in open(G):
        if '\t' in l:
            n,r=l.rstrip('\n').split('\t',1)
            if n.startswith(('ik2.','ik3.')): out[n]=r
    return out
def stages(r):
    r=re.sub(r'\{[^{}]*\}','',r)  # drop PARAMS blocks
    toks=r.split()
    st=[];cur=None
    for t in toks:
        m=re.match(r'^([^@]*?):(\w+@.*)$',t)
        if m and '@' in t and not t.startswith('['):
            cur={'label':m[1],'objs':[],'extra':[]};st.append(cur);t=m[2]
        elif '@' in t and cur is None:
            cur={'label':'','objs':[],'extra':[]};st.append(cur)
        if '@' in t and re.match(r'^\w+@',t):
            n,v=t.split('@');cur['objs'].append((n,[float(x) for x in v.strip(',').split(',')]))
        elif cur is not None: cur['extra'].append(t)
    return st
def params(r): return re.findall(r'\{([^{}]*)\}',r)
