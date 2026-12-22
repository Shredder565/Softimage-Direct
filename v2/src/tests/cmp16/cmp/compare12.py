#!/usr/bin/env python3
"""Compare AfterImage's polygon tools with the Softimage measurements (topo.* lines).
Usage: compare.py [regex] [--gold] [-v]
 default : AfterImage's own primitive; Softimage's target points/edges/polygons are found on it by position.
 --gold  : the mesh is given Softimage's own point and polygon numbering (separates tool rules from primitive ordering).
MATCH       = same counts, every point within 0.001, every polygon the same loop of points in the same direction.
MATCH(set)  = same counts and points, polygons equal as sets of points (direction or start differs)."""
import sys,re,json,asyncio
sys.path.insert(0,'/home/claude/preview-src/cmp16/cmp')
import gold
from playwright.async_api import async_playwright
R2='/home/claude/preview-src/golden/softimage-results2.txt'
def edges2():
    d={}
    for line in open(R2):
        if line.startswith('edges.'):
            n,r=line.rstrip('\n').split('\t',1); d[n.split('.')[1]]=[tuple(int(x) for x in p.split('-')) for p in r.split(',') if p]
    return d
SPECIAL={'topo.extrude.len2':('ExtrudeComponentAxis','Cube','poly0',{'length':2}),'topo.extrude.subdiv3':('ExtrudeComponentAxis','Cube','poly0',{'length':2,'subdivs':3}),
 'topo.extrude.inset':('ExtrudeComponentAxis','Cube','poly0',{'inset':0.5}),'topo.reduce.ratio25':('PolygonReduction','Sphere','obj',{'ratio':25}),
 'topo.reduce.ratio75':('PolygonReduction','Sphere','obj',{'ratio':75}),'topo.reduce.ratio90':('PolygonReduction','Sphere','obj',{'ratio':90})}
TG={'obj':('obj',[]),'poly0':('poly',[0]),'poly01':('poly',[0,1]),'edge0':('edge',[0]),'edge01':('edge',[0,1]),'pnt0':('pnt',[0]),'pnt01':('pnt',[0,1])}
JS="""(a)=>{const [op,base,ttype,tids,params,gP,gF,gE,useGold]=a;objs=[];setSel([]);prim(base,'polymsh',1);const o=sel;
 const near=(p,q)=>Math.abs(p[0]-q[0])<2e-3&&Math.abs(p[1]-q[1])<2e-3&&Math.abs(p[2]-q[2])<2e-3;
 if(useGold){o.v=gP.map(p=>p.slice());o.f=gF.map(l=>l.slice());dirty(o)}
 const pm=gP.map(p=>o.v.findIndex(q=>near(p,q)));if(pm.some(i=>i<0)||o.v.length!==gP.length||o.f.length!==gF.length)return{err:'primitive differs from the measured one: '+o.v.length+' points, '+o.f.length+' polygons'};
 let ids=[];if(ttype==='pnt')ids=tids.map(i=>pm[i]);else if(ttype==='poly')ids=tids.map(i=>{const s=gF[i].map(j=>pm[j]).sort().join();return o.f.findIndex(l=>l.slice().sort().join()===s)});
 else if(ttype==='edge'){const E=edges(o);ids=tids.map(i=>{const a=pm[gE[i][0]],b=pm[gE[i][1]];return E.findIndex(e=>(e[0]===a&&e[1]===b)||(e[0]===b&&e[1]===a))})}
 if(ids.some(i=>i<0))return{err:'target not found'};
 comp={obj:'object',pnt:'point',edge:'edge',poly:'polygon'}[ttype];cs.clear();ids.forEach(i=>cs.add(i));
 let ok;try{ok=topo12(op,params,1)}catch(e){return{err:'exception '+e.message+' '+(e.stack||'').split('\\n').slice(1,3).join(' | ')}}
 return{ok,v:sel.v,f:sel.f}}"""
def compare(g,r):
    P=g['P'];V=r['v'];F=r['f'];out=[]
    if g['pts']!=len(V) or g['polys']!=len(F): out.append('counts: measured %d points %d polygons, ours %d / %d'%(g['pts'],g['polys'],len(V),len(F)))
    used=set();pm=[];miss=[]
    for i,p in enumerate(P):
        best=None;bd=1e-3+1e-9
        for j,q in enumerate(V):
            if j in used: continue
            d=max(abs(p[k]-q[k]) for k in range(3))
            if d<=bd: bd=d;best=j
        if best is None: miss.append((i,p)); pm.append(None)
        else: used.add(best); pm.append(best)
    if miss: out.append('%d measured point(s) not found, e.g. %s'%(len(miss),miss[:4]))
    if len(P)==g['pts']:
        extra=[(j,[round(x,4) for x in V[j]]) for j in range(len(V)) if j not in used]
        if extra and not (g['pts']!=len(V) and not miss and False): out.append('%d of our point(s) not in the measurement, e.g. %s'%(len(extra),extra[:4]))
    strict=True
    if g['F'] and not miss:
        import collections
        inv={j:i for i,j in enumerate(pm)}
        key=lambda p:tuple(round(x+0.0,3)+0.0 for x in p)
        def canon(l):
            best=min(range(len(l)),key=lambda i:tuple(l[i:]+l[:i])); return tuple(l[best:]+l[:best])
        gf=[[key(P[i]) for i in l] for l in g['F'] if max(l)<len(P)]
        ofs=[[key(P[inv[j]]) if j in inv else None for j in l] for l in F]
        full=len(gf)==len(g['F']) and len(P)==g['pts']
        if not full: ofs=[l for l in ofs if None not in l]
        c1=collections.Counter(canon(l) for l in ofs); c2=collections.Counter(canon(l) for l in gf)
        s1=collections.Counter(tuple(sorted(l)) for l in ofs); s2=collections.Counter(tuple(sorted(l)) for l in gf)
        if full:
            if c1!=c2:
                strict=False
                if s1!=s2: out.append('polygons differ: measured-only %s ours-only %s'%(list((s2-s1).elements())[:2],list((s1-s2).elements())[:2]))
        else:
            if c2-c1:
                strict=False
                if s2-s1: out.append('%d measured polygon(s) not found (only the first 100 points are in the measurement)'%sum((s2-s1).values()))
    if out: return 'DIFF',out
    return ('MATCH' if strict else 'MATCH(set)'),[]
def P_(V,i): return tuple(round(x,3) for x in V[i])
async def main():
    args=[a for a in sys.argv[1:] if not a.startswith('-')]; pat=args[0] if args else '.'; useGold='--gold' in sys.argv; verbose='-v' in sys.argv
    d=gold.load(); E=edges2(); tot={}; rows=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        for n,res in d.items():
            if not n.startswith('topo.') or not re.search(pat,n): continue
            g=gold.parse(res)
            if not g: continue
            if n in SPECIAL: op,base,tg,params=SPECIAL[n]
            else: _,op,base,tg=n.split('.'); params={}
            if 'TOPO' and op not in OPSET: continue
            pr=gold.parse(d['prim.MeshSurface.'+base]); tt,tids=TG[tg]
            r=await pg.evaluate(JS,[op,base,tt,tids,params,pr['P'],pr['F'],E[base],useGold])
            if r.get('err'): st,why='DIFF',[r['err']]
            elif r['ok'] is False: st,why='DIFF',['AfterImage refuses this selection, Softimage does not']
            else: st,why=compare(g,r)
            tot.setdefault(op,[0,0,[]]); tot[op][1]+=1
            if st.startswith('MATCH'): tot[op][0]+=1
            else: tot[op][2].append(n)
            print('%-10s %s'%(st,n)); 
            for w in why: print('           ',w[:600] if not verbose else w)
        await b.close()
    print('\n== summary (%s) =='%('Softimage numbering' if useGold else 'AfterImage primitive, mapped by position'))
    a=b2=0
    for op,(m,t,bad) in tot.items(): print('%-24s %d/%d %s'%(op,m,t,' '.join(x.split('.',2)[2] for x in bad))); a+=m; b2+=t
    print('TOTAL %d/%d'%(a,b2)); print('page errors:',errs[:3])
OPSET="BevelComponent BridgePolygon Collapse DicePolygons DissolveComponent ExtrudeComponentAxis ExtrudeComponentNormal FilterEdge FilterPoints FilterPolygon InsetPolygons MeshLocalSubdivision OffsetPolygons PolygonReduction Quadrangulate SlicePolygons SpinEdge SplitEdge SplitPolygon SubdivideEdge SubdividePolygon SymmetrizePolygon WeldEdges WeldPoints DeleteComponent InvertPolygon AddEdge".split()
asyncio.run(main())
