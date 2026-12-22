#!/usr/bin/env python3
"""compare16: toposweep.* and reduce.steps.* (softimage-results3.txt) against AfterImage (engine16).
Each <<setting=value>> is one test: the tool's measured starting settings (from the topo.* line of softimage-results.txt) with that one setting changed.
Usage: compare16.py [regex] [-v] [--gold]
MATCH = same counts, every point within 0.001, same polygon loops; MATCH(set) = same points, polygons equal as point sets (start/direction differ)."""
import sys,re,asyncio
sys.path.insert(0,'/home/claude/preview-src/cmp16/cmp'); sys.path.insert(0,'/home/claude/preview-src/cmp16/tools')
import gold
from common import compare,edges2,JS,TG
from sweep import load3,split_sweep,start_of
from playwright.async_api import async_playwright
HTML='file:///home/claude/afterimage.html'
def pparams(s):
    m=re.search(r'\{[^:]*:(.*)\}',s or '')
    d={}
    if not m: return d
    for k,v in re.findall(r'(\w+)=(\S*)',m.group(1)):
        d[k]=conv(v)
    return d
def conv(v):
    if v in('True','False'): return v=='True'
    try: return int(v)
    except: pass
    try: return float(v)
    except: return v
async def main():
    args=[a for a in sys.argv[1:] if not a.startswith('-')]; pat=args[0] if args else '.'; verbose='-v' in sys.argv; useGold='--gold' in sys.argv
    d3=load3(); g1=gold.load(); E=edges2(); tot={}; rows=0; eff=[0,0]
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(400); await pg.click('#note')
        for n,res in d3.items():
            if not (n.startswith('toposweep.') or n.startswith('reduce.steps.')) or not re.search(pat,n): continue
            if n.startswith('toposweep.'):
                _,op,base,tg=n.split('.'); key=op+'.'+base+'.'+tg
                bl=g1.get('topo.%s.%s.%s'%(op,base,tg),'')
                P0=pparams(bl); sw=split_sweep(res)
                # the starting value of each setting is the value the sweep changed it from (it differs from the topo.* line for Polygon Reduction, whose
                # sweep started at Ratio 0, as its own printed values show)
                for s_,v_,g_ in sw:
                    x=P0.get(s_); nv=conv(v_)
                    fits=x is not None and ((isinstance(x,bool) and nv==(not x)) or (not isinstance(x,bool) and (abs(x*1.5-nv)<1e-6 or abs(x+1-nv)<1e-6 or (x==0 and nv==0.5))))
                    if not fits: P0[s_]=start_of(v_)
                cases=[(s,dict(P0,**{s:conv(v)}),g,'%s=%s'%(s,v)) for s,v,g in sw]
                bg=gold.parse(bl) if bl and not bl.startswith('ERROR') else None
            else:
                op='PolygonReduction'; base=n.split('.')[2]; tg='obj'; key='reduce.'+base
                P0=pparams(res.split('<<')[0]); cases=[]; bg=None
                for m in re.finditer(r'<<keep(\d+) ratio=([\d.]+)>> (polymsh[^<]*?)(?= <<|$)',res):
                    cases.append(('keep'+m.group(1),dict(P0,ratio=float(m.group(2)),ratio_exact=100*(1-(int(m.group(1))-0.5)/{'Cube':8,'Octahedron':6,'Icosahedron':12,'Sphere':58,'Grid':81,'Torus':64}[base])),gold.parse(m.group(3).strip()),'keep'+m.group(1)))
            if not cases: continue
            pr=gold.parse(g1['prim.MeshSurface.'+base]); tt,tids=TG[tg]
            # round 60: the sweep was measured on ONE live operator, each setting put back before the next (only that setting). Values the
            # operator writes back itself (Dice Polygons: Grid-like writes its slice counts; measured dice22.*.sweepreplay, m58.dice.replay.*)
            # therefore stay for the later steps; AfterImage's own write-back (TOPO22.diceWrite) is carried the same way.
            carried={}
            for s,params,g,label in cases:
                if carried: params=dict(params,**{k:v for k,v in carried.items() if k!=s})
                if params.get('ratio_exact') is not None: params['ratio']=params.pop('ratio_exact')
                if g is None: continue
                same=bg is not None and g['pts']==bg['pts'] and g['polys']==bg['polys'] and g['F']==bg['F'] and all(max(abs(a[k]-c[k]) for k in range(3))<1e-3 for a,c in zip(g['P'],bg['P']))
                if g['pts']==0:
                    print('EMPTY      %s <<%s>> measured an empty mesh (0 points): not reproduced, see report'%(n,label)); tot.setdefault(key,[0,0,[]]); tot[key][1]+=1; tot[key][2].append(s+'(empty)'); continue
                r=await pg.evaluate(JS,[op,base,tt,tids,params,pr['P'],pr['F'],E.get(base,[]),useGold])
                if op=='DicePolygons' and n.startswith('toposweep.'):
                    w=await pg.evaluate("()=>typeof TOPO22!=='undefined'&&TOPO22.diceWrite?Object.assign({},TOPO22.diceWrite):null")
                    if w: carried.update(w)
                if r.get('err'): st,why='DIFF',[r['err']]
                elif r['ok'] is False: st,why='DIFF',['AfterImage refuses this selection']
                else: st,why=compare(g,r)
                tot.setdefault(key,[0,0,[]]); tot[key][1]+=1; rows+=1
                if st.startswith('MATCH'): tot[key][0]+=1
                if n.startswith('toposweep.') and not same: eff[1]+=1; eff[0]+=st.startswith('MATCH')
                else: tot[key][2].append(s)
                print('%-10s %s <<%s>>%s'%(st,n,label,' (measured = starting result)' if same else ''))
                for w in why: print('           ',w[:500] if not verbose else w)
        await b.close()
    print('\n== summary ==')
    a=c=0
    for k,(m,t,bad) in tot.items(): print('%-40s %d/%d %s'%(k,m,t,' '.join(bad))); a+=m; c+=t
    print('TOTAL %d/%d'%(a,c)); print('toposweep settings whose measured result differs from the starting result: %d of %d matched'%tuple(eff)); print('page errors:',errs[:3])
asyncio.run(main())
