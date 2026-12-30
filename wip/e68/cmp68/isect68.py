#!/usr/bin/env python3
"""isect68.py [-v]: every measured Intersect Surfaces case, ours vs Softimage: control-point count, max control-point difference in order (when the
counts agree) and the largest distance between the two CURVES (both evaluated from control points + knots, both ways). MATCH = control points within 0.001.
Surfaces with other span counts (AfterImage's NURBS primitives have no span setting) are built here with S11 / G11 from the same formulas."""
import asyncio, json, os, sys
import numpy as np
from scipy.interpolate import BSpline
from scipy.spatial import cKDTree
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.dirname(HERE); HTML='file://'+os.environ.get('AI_OUT','/home/claude/afterimage.html')
L={}
for f in ['softimage-results10.txt','softimage-results25.txt','softimage-results7b.txt']:
    for l in open(ROOT+'/golden/'+f):
        if '\t' in l: n,r=l.rstrip('\n').split('\t',1); L.setdefault(n,r)
SP="H27.P('Sphere','surfmsh');"; GR="H27.P('Grid','surfmsh');"; CY="H27.P('Cylinder','surfmsh');"
rev=lambda n,N: "{const o=H27.by('%s'),s=S11.%s();G11.surf(o,s.V.p.map(q=>S11.ringY(q[0],q[1],%d)),s.U,s.V)};"%(n,n.capitalize(),N)
P2=lambda a,b: "H27.pick('%s','%s');"%(a,b); T=lambda y:"H27.tr('grid',0,%g,0);"%y
C={'m27.crv.IntersectSurfaces':GR+GR+"H27.ro('grid1',90,0,0);"+P2('grid','grid1'),
 'm10.intersect.sphere.gridy1':SP+GR+T(1)+P2('sphere','grid'),'m10.intersect.sphere.gridvertical':SP+GR+"H27.ro('grid',90,0,0);"+P2('sphere','grid'),
 'm10.intersect.sphere.grid45':SP+GR+"H27.ro('grid',45,0,0);"+T(1)+P2('sphere','grid'),'m10.intersect.cylinder.grid':CY+GR+T(.5)+P2('cylinder','grid'),
 'm10.intersect.sphere.sphere':SP+SP+"H27.tr('sphere1',3,0,0);"+P2('sphere','sphere1'),'m10.intersect.torus.grid':"H27.P('Torus','surfmsh');"+GR+T(.5)+P2('torus','grid'),
 'm10.intersect.grid.sphere.order':SP+GR+T(1)+P2('grid','sphere'),
 'm62.intersect.sphere4.grid':SP+rev('sphere',4)+GR+T(1)+P2('sphere','grid'),'m62.intersect.sphere12.grid':SP+rev('sphere',12)+GR+T(1)+P2('sphere','grid'),
 'm62.intersect.sphere.gridy0':SP+GR+P2('sphere','grid'),
 'm62.intersect.grid2.sphere':SP+GR+"{const s=S11.Grid(8,8,2,2);G11.surf(H27.by('grid'),s.rows,s.U,s.V)};"+T(1)+P2('grid','sphere'),
 'm62.intersect.cylinder4.grid':CY+rev('cylinder',4)+GR+T(.5)+P2('cylinder','grid'),
 'm62.intersect.sphere.rot.grid':SP+"H27.ro('sphere',0,30,0);"+GR+T(1)+P2('sphere','grid')}
def meas(line):
    x=line.split(' P=',1)[1].split(' vknots=')[0].split(' {')[0].split(';'); pts=[[float(a) for a in q.split(',')] for q in x if q.count(',')==2 and not q.startswith('0,0,0,')]
    K=[[float(a) for a in q.split(',') if a.strip()] for q in x[len(pts)].split(')') if q.strip()]; out=[]; i=0
    for k in K: n=len(k)-2; out.append((pts[i:i+n],k)); i+=n
    assert i==len(pts),(i,len(pts)); return out
def samp(subs):
    r=[]
    for p,k in subs: K=[k[0]]+list(k)+[k[-1]]; r.append(BSpline(K,np.array(p,float),3)(np.linspace(k[0],k[-1],3000)))
    return np.vstack(r)
async def main():
    res={}
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(400); await pg.click('#note')
        for h in ['cmp27/h27.js','cmp41/h41.js']: await pg.evaluate(open(ROOT+'/'+h).read())
        for n,s in C.items():
            r=await pg.evaluate("()=>H27.run(()=>{objs=[];"+s+"const n0=objs.length;H27.menu('Create > Curve','Intersect Surfaces');const o=objs[n0];if(!o)return null;const c=cpOf11(o);return c.loose&&!o.subs68?{loose:o.v,f:o.f}:{subs:(o.subs68||[c]).map(q=>[q.p,q.knots||NC11.knotsOpen(q.p.length,q.deg)])}})")
            m=meas(L[n]); M=samp(m); mp=[q for a in m for q in a[0]]
            if not r or r.get('err'): res[n]=['DIFF',len(mp),0,None,None]; print('DIFF ',n,r); continue
            if 'loose' in r: op=r['loose']; V=np.array(op); O=np.vstack([V[a]+(V[b]-V[a])*np.linspace(0,1,8)[:,None] for l in r['f'] for a,b in zip(l,l[1:])])
            else: op=[q for a in r['subs'] for q in a[0]]; O=samp(r['subs'])
            h=max(cKDTree(M).query(O)[0].max(),cKDTree(O).query(M)[0].max()); mx=float(np.abs(np.array(op)-np.array(mp)).max()) if len(op)==len(mp) else None
            st='MATCH' if mx is not None and mx<=1e-3 else 'DIFF'; res[n]=[st,len(mp),len(op),mx,float(h)]
            print('%-5s %-34s control points measured %3d ours %3d  max cp diff %-7s curve distance %.4f  pieces %s / %s'%(st,n,len(mp),len(op),'%.4f'%mx if mx is not None else '-',h,[len(a[0]) for a in m],[len(a[0]) for a in r['subs']] if 'subs' in r else 'segments'))
        await b.close()
    print('TOTAL %d/%d errors %s'%(sum(v[0]=='MATCH' for v in res.values()),len(res),errs[:3])); json.dump(res,open(HERE+'/isect68_last.json','w'),indent=0)
asyncio.run(main())
