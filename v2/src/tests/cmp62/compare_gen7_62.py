#!/usr/bin/env python3
# (and the fillet's NaN result, flagged by engine62's TOPO22.FILLET_NAN, is passed on as NaN points instead of the stand-in)
# round-62 copy of cmp22/compare_gen7.py: identical except that a measured NaN curve counts as MATCH when ours is NaN too (every point).
"""compare_gen7.py: Birail and Curve Fillet lines of softimage-results7a (gen6.Birail.*, gen6.CrvFillet.*, fil7.*), each scene rebuilt from its
VBScript setup in tests7a.txt (LINE3/LINE7, CURVE3, POLY7, CreatePrim Arc/Circle, Rotate/Scale/Translate). Settings changed after the first
result (<<k=v>>) are applied one after another, as the test did. MATCH = same counts and every point within 0.001 in the same order
(polygon lists compared for meshes; NURBS on control points; curves on control points). Usage: compare_gen7.py [regex] [-v]"""
import re,sys,asyncio
from playwright.async_api import async_playwright
R='/home/claude/preview-src/golden/softimage-results7a.txt'; TS='/home/claude/preview-src/golden/tests7a.txt'; HTML='file:///home/claude/afterimage.html'
def tests():
    B={};cur=None
    for l in open(TS):
        l=l.rstrip('\r\n')
        if l.startswith("'=== "): cur=l[5:];B[cur]=[]
        elif cur: B[cur].append(l)
    return B
def arr(s): return [float(eval(x)) for x in s.split(',')]
def setup(body):
    ops=[];names={'Arc':0,'Circle':0}
    for l in body:
        for st in re.split(r'\s:\s',l.strip()):
            m=re.match(r'(LINE3|LINE7) "(\w+)", Array\(([^)]*)\), Array\(([^)]*)\)',st)
            if m: ops.append(['curve',m.group(2),1,[arr(m.group(3)),arr(m.group(4))]]);continue
            m=re.match(r'CURVE3 "(\w+)", (.*)',st)
            if m: ops.append(['curve',m.group(1),3,[arr(x) for x in re.findall(r'Array\(([^()]*)\)',m.group(2))]]);continue
            m=re.match(r'POLY7 "(\w+)", (\d), (.*)',st)
            if m: ops.append(['curve',m.group(1),int(m.group(2)),[arr(x) for x in re.findall(r'Array\(([^()]*)\)',m.group(3))]]);continue
            m=re.match(r'CreatePrim "(Arc|Circle)", "NurbsCurve"',st)
            if m: k=m.group(1);nm=k.lower()+('' if names[k]==0 else str(names[k]));names[k]+=1;ops.append(['prim',k,nm]);continue
            m=re.match(r'(Rotate|Scale|Translate) "(\w+)", ([-\d., ]+)$',st)
            if m: ops.append([m.group(1).lower(),m.group(2),arr(m.group(3))]);continue
    return ops
JS="""(a)=>{const[ops,op,kind,inputs,steps]=a;objs=[];setSel([]);
 for(const s of ops){if(s[0]==='curve'){const cp={p:s[3],deg:s[2],closed:false},n=NC11.spans(cp),v=[];for(let i=0;i<=n*4;i++)v.push(NC11.at(cp,i/4));const o=add({kind:'crvlist',name:s[1],v,f:[v.map((_,i)=>i)],open:true});o.cp=cp;o.cpSig=sig11(o.v)}
  else if(s[0]==='prim'){prim(s[1],'crvlist',1);sel.name=s[2]}else{const o=objs.find(x=>x.name===s[1]);if(s[0]==='rotate')o.rot=o.rot.map((x,i)=>x+s[2][i]);if(s[0]==='scale')o.scl=o.scl.map((x,i)=>x*s[2][i]);if(s[0]==='translate')o.pos=o.pos.map((x,i)=>x+s[2][i])}}
 const c=inputs.split(/[;,]/).map(n=>objs.find(o=>o.name===n)),P={},out=[];
 for(const st of steps){if(st)P[st[0]]=st[1];let r=null;
  if(op==='Birail'){const o=TOPO22.birail(kind==='MeshSurface'?'polymsh':'surfmsh',c[0],c[1],c[2],P);r=o?{v:(o.kind==='polymsh'?o.v:o.cp.p).map(p=>p.slice()),f:o.kind==='polymsh'?o.f:null}:null}
  else{const p=TOPO22.fillet(c[0],c[1],P.rad==null?1:+P.rad)||(TOPO22.FILLET_NAN?[0,1,2,3].map(()=>[NaN,NaN,NaN]):TOPO22.FILLET_STANDIN);r={v:p.map(q=>q.slice()),f:null,standin:p===TOPO22.FILLET_STANDIN}}
  out.push(r)}return out}"""
def geo(txt):
    if 'nan' in txt.lower(): return 'NAN'
    m=re.search(r'(polymsh|surfmsh|crvlist) pts=(\d+)(?: polys=(\d+))?',txt); P=[[float(x) for x in p.split(',')] for p in re.search(r' P=([^ ]*)',txt).group(1).split(';') if p]
    mf=re.search(r' F=([\d,]*)',txt);F=None
    if mf:
        a=[int(x) for x in mf.group(1).split(',') if x];F=[];i=0
        while i<len(a): n=a[i];F.append(a[i+1:i+1+n]);i+=n+1
    return dict(kind=m.group(1),pts=int(m.group(2)),P=P,F=F)
async def main():
    pat=[a for a in sys.argv[1:] if not a.startswith('-')]; pat=pat[0] if pat else '.'
    B=tests(); L={l.split('\t')[0]:l.rstrip('\n').split('\t',1)[1] for l in open(R) if re.match(r'(gen6|fil7)\.',l)}; tot={}
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(300); await pg.click('#note')
        for n,res in L.items():
            if not re.search(pat,n): continue
            body=B[n]; op='Birail' if 'Birail' in n else 'CrvFillet'; m=re.search(r'ApplyGenOp\("(\w+)", "(\w+)", "([^"]+)"',''.join(body)); kind,inputs=m.group(2),m.group(3)
            sets=[]
            for l in body:
                mm=re.match(r'\s*(?:ops\(0\)|x)\.Parameters\("(\w+)"\)\.Value = (\S+)',l)
                if mm: sets.append([mm.group(1),float(mm.group(2))])
            steps=[None]+sets
            if '<<' not in res and sets: steps=[None]; pre=sets
            else: pre=[]
            parts=[res]+re.findall(r'<<[^>]*>> ((?:crvlist|polymsh|surfmsh)[^<]*)',res)
            first=re.search(r'(?:new=1 )?\w+ ((?:crvlist|polymsh|surfmsh) pts.*?)(?= <<|$)',res.split('apply:',1)[1]).group(1)
            parts=[first]+parts[1:]
            r=await pg.evaluate(JS,[setup(body),op,kind,inputs,[pre[0]] if pre else steps]); grp='.'.join(n.split('.')[:2])
            for i,(txt,got) in enumerate(zip(parts,r)):
                g=geo(txt); label=n+('' if i==0 else ' <<%s=%g>>'%tuple(steps[i])); tot.setdefault(grp,[0,0]); tot[grp][1]+=1
                if g=='NAN': st,why=('MATCH','') if got and all(any(x!=x or x is None for x in q) for q in got['v']) else ('DIFF','measured NaN, ours %s'%(got['v'] if got else None))
                elif got is None: st,why='DIFF','ours: none'
                elif len(got['v'])!=g['pts']: st,why='DIFF','points %d, measured %d'%(len(got['v']),g['pts'])
                else:
                    ds=[max(abs(x-y) for x,y in zip(p_,q)) for p_,q in zip(g['P'],got['v'])];d=max(ds);wi=ds.index(d); fb=g['F'] is not None and got['f'] is not None and [list(x) for x in got['f']]!=g['F']
                    st,why=('MATCH','') if d<=1e-3 and not fb else ('DIFF','max point difference %.4f at %d: measured %s ours %s%s'%(d,wi,g['P'][wi],[round(x,4) for x in got['v'][wi]],' polygons differ' if fb else ''))
                tot[grp][0]+=st=='MATCH'; print('%-6s %s %s'%(st,label,why))
        await b.close()
    a=c=0
    for k,(m,t) in sorted(tot.items()): print('%-24s %d/%d'%(k,m,t)); a+=m; c+=t
    print('TOTAL %d/%d  page errors: %s'%(a,c,errs[:3]))
asyncio.run(main())
