import re
G='/home/claude/preview-src/golden/softimage-results.txt'
def parse(res):
    if res.startswith('ERROR') or not res.startswith('polymsh'): return None
    m=re.match(r'polymsh pts=(\d+) polys=(\d+) box=(\S+) P=(\S*)(?: F=(\S*))?(?: (\{.*\}))?',res)
    P=[tuple(float(x) for x in p.split(',')) for p in m.group(4).split(';') if p]
    F=None
    if m.group(5):
        a=[int(x) for x in m.group(5).split(',') if x!='']; F=[];i=0
        while i<len(a): n=a[i]; F.append(a[i+1:i+1+n]); i+=n+1
    return dict(pts=int(m.group(1)),polys=int(m.group(2)),box=m.group(3),P=P,F=F,params=m.group(6) or '')
def load():
    d={}
    for line in open(G):
        line=line.rstrip('\n')
        if '\t' not in line: continue
        n,r=line.split('\t',1); d[n]=r
    return d
if __name__=='__main__':
    import sys
    d=load()
    for n,r in d.items():
        if any(re.search(a,n) for a in sys.argv[1:]):
            g=parse(r)
            if not g: print(n,r[:80]); continue
            print(n,'pts',g['pts'],'polys',g['polys'],g['params'][:300])
            if g['pts']<=30:
                for i,p in enumerate(g['P']): print('   ',i,p)
                print('   F',g['F'])
