# Reads the measured default pages (golden/softimage-results2.txt) for compare15.py.
import re,os
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'golden','softimage-results2.txt')
if not os.path.exists(F): F='/home/claude/softimage-direct/v2/golden/softimage-results2.txt'
def lines():
    L={}
    for l in open(F,encoding='utf-8',errors='replace'):
        k,_,v=l.rstrip('\r\n').partition('\t')
        if (k.startswith(('defaults.','anim.')) or k=='fcurve.keys') and not v.startswith('ERROR'): L[k]=v
    return L
def val(v):
    if v in('True','False'): return v=='True'
    if re.fullmatch(r'-?\d+',v): return int(v)
    if re.fullmatch(r'-?\d*\.?\d+(e[-+]?\d+)?',v,re.I): return float(v)
    return v
def blocks(r):
    """[(text before the block, title, [(name, value)...])...], rest"""
    out=[];i=0
    for m in re.finditer(r'\{([^{}:]*):\s?([^{}]*)\}',r):
        ps=[(a.group(1),val(a.group(2).strip())) for a in re.finditer(r'(\w+)=(.*?)(?=\s+\w+=|\s*$)',m.group(2))]
        out.append((r[i:m.start()],m.group(1),ps)); i=m.end()
    return out,r[i:]
