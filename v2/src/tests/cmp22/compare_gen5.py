#!/usr/bin/env python3
"""compare_gen5.py: Birail (and Curve Fillet, not built) against softimage-results5 gen5.* lines.
Scene as /home/claude/probe/gen5.py: rail1 (-2,0,-4)->(-2,0,4), rail2 (2,0,-4)->(2,0,4) (degree 1), Arc rotated 90 about Z, scaled 0.5, at z=-4.
MATCH = same point count, polygon count, every point within 0.001 IN THE SAME ORDER, same polygon index lists. NURBS surfaces are compared on control points."""
import re,sys,asyncio
from playwright.async_api import async_playwright
R5='/home/claude/preview-src/golden/softimage-results5.txt'; R6='/home/claude/preview-src/golden/softimage-results6.txt'; HTML='file:///home/claude/afterimage.html'
ORD=["arc;rail1;rail2","rail1;rail2;arc","rail1;arc;rail2","arc,rail1,rail2","rail1,rail2,arc"]
JS="""(a)=>{const[order,kind]=a;objs=[];setSel([]);const L=(n,p,q)=>add({kind:'crvlist',name:n,v:[p,q],f:[[0,1]],open:true});const r1=L('rail1',[-2,0,-4],[-2,0,4]),r2=L('rail2',[2,0,-4],[2,0,4]);
 prim('Arc','crvlist',1);const arc=sel;arc.name='arc';arc.rot=[0,0,90];arc.scl=[.5,.5,.5];arc.pos=[0,0,-4];const by=n=>objs.find(o=>o.name===n);
 const c=order.split(/[;,]/).map(by);const o=TOPO22.birail(kind==='MeshSurface'?'polymsh':'surfmsh',c[0],c[1],c[2]);
 return{v:(o.kind==='polymsh'?o.v:o.cp.p).map(p=>p.slice()),f:o.kind==='polymsh'?o.f:null}}"""
def parse(s):
    m=re.search(r'new=1 \w+ (\w+) pts=(\d+)(?: polys=(\d+))?',s); P=[[float(x) for x in p.split(',')] for p in re.search(r'apply:.*? P=([^ ]*)',s).group(1).split(';') if p]
    mf=re.search(r'apply:.*? F=([\d,]*)',s);F=None
    if mf:
        a=[int(x) for x in mf.group(1).split(',') if x];F=[];i=0
        while i<len(a): n=a[i];F.append(a[i+1:i+1+n]);i+=n+1
    return dict(kind=m.group(1),pts=int(m.group(2)),polys=int(m.group(3)) if m.group(3) else None,P=P,F=F)

SETUPS={'gen5.CrvFillet.case0':'corner','gen5.CrvFillet.case1':'corner','gen5.CrvFillet.case2':'cross','gen5.CrvFillet.case3':'arcs',
        'gen6.CrvFillet.case0':'corner','gen6.CrvFillet.case1':'cross','gen6.CrvFillet.case2':'arcs'}
JSF="""(a)=>{const[setup,rads]=a;objs=[];setSel([]);const L=(n,p,q)=>add({kind:'crvlist',name:n,v:[p,q],f:[[0,1]],open:true});let A,B;
 if(setup==='corner'){A=L('a',[-4,0,0],[0,0,0]);B=L('b',[0,0,0],[0,4,0])}else if(setup==='cross'){A=L('a',[-4,0,0],[0,0,0]);B=L('b',[-1,-3,0],[1,3,0])}
 else{prim('Arc','crvlist',1);A=sel;prim('Arc','crvlist',1);B=sel;B.rot=[0,0,90];B.pos=[4,0,0]}
 return rads.map(r=>{const p=TOPO22.fillet(A,B,r);return p?p.map(q=>q.slice()):null})}"""
def fillet_lines():
    out=[]
    for fn in (R5,R6):
        for l in open(fn):
            n=l.split('\t')[0]
            if n.startswith('gen5.CrvFillet'): n0=n.rsplit('.',1)[0]
            else: n0=n
            if n0 not in SETUPS or ('.NurbsCurve' not in l.split('\t')[0] and n.startswith('gen5') and False): continue
            r=l.rstrip('\n').split('\t',1)[1]
            parts=[('1',r.split(' <<')[0])]+[(m.group(1),m.group(2)) for m in re.finditer(r'<<rad=([\d.]+)>> (crvlist[^<]*)',r)]
            for rad,txt in parts:
                P=[] if 'nan' in txt.lower() else [[float(x) for x in p.split(',')] for p in re.search(r'P=([^ ]*)',txt).group(1).split(';') if p]
                out.append((n,float(rad),P,txt))
    return out
async def main():
    L={l.split('\t')[0]:l.rstrip('\n').split('\t',1)[1] for l in open(R5) if l.startswith('gen5.')}; tot=[0,0]
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(300); await pg.click('#note')
        for n,res in L.items():
            if not n.startswith('gen5.Birail.order'): continue
            _,_,o,fam=n.split('.'); g=parse(res); r=await pg.evaluate(JS,[ORD[int(o[5:])],fam]); tot[1]+=1; why=[]
            if len(r['v'])!=g['pts']: why.append('points %d, measured %d'%(len(r['v']),g['pts']))
            else:
                d=max(max(abs(a-c) for a,c in zip(p,q)) for p,q in zip(g['P'],r['v']))
                if d>1e-3: why.append('max point difference %.4f'%d)
            if g['F'] is not None and r['f'] is not None and [list(x) for x in r['f']]!=g['F']: why.append('polygons differ (%d vs %d)'%(len(r['f']),len(g['F'])))
            st='MATCH' if not why else 'DIFF'; tot[0]+=not why; print('%-10s %s %s'%(st,n,'; '.join(why)))
        # Curve Fillet (gen5 lines: Rad 1 only, the <<radius>> parts changed a wrong name and are skipped; gen6 lines: Rad 1, 0.25, 0.5, 2, 3)
        for n,rad,P,txt in fillet_lines():
            if n.startswith('gen5') and '<<' in txt and False: pass
            r=await pg.evaluate(JSF,[SETUPS[n if n in SETUPS else n.rsplit('.',1)[0]],[rad]]); q=r[0]; tot[1]+=1
            if 'nan' in txt.lower(): ok=q is None; why='measured a failed curve (NaN)' 
            elif q is None: ok=False; why='ours: no fillet'
            else:
                d=max(max(abs(a-c) for a,c in zip(p,qq)) for p,qq in zip(P,q)); ok=d<=1e-3; why='max point difference %.4f'%d
            tot[0]+=ok; print('%-10s %s rad=%s %s'%('MATCH' if ok else 'DIFF',n,rad,'' if ok else why))
        await b.close()
    print('TOTAL %d/%d   page errors: %s'%(tot[0],tot[1],errs[:3]))
asyncio.run(main())
