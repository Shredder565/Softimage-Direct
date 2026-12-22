import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{const out={},r=p=>p.map(x=>+x.toFixed(3)).join(','),C=o=>o.v.length+'/'+o.f.length;const S=(n)=>{objs=[];setSel([]);prim(n,'polymsh',1);return sel};
          let o=S('Sphere');const fi=(x,y,z)=>o.v.findIndex(p=>Math.abs(p[0]-x)<.01&&Math.abs(p[1]-y)<.01&&Math.abs(p[2]-z)<.01),I=[fi(2.828,2.828,0),fi(0,4,0),fi(1.531,3.696,0)];cmd('Modify > Deform','Push')();o.stack[0].p.ampl=1;dirty(o);out.PU=I.map(i=>r(ev(o)[i])).join(' | ');
          o=S('Cube');comp='polygon';cs.clear();o.f.forEach((_,i)=>cs.add(i));cmd('Modify > Poly. Mesh','Dice Polygons')();out.DICE=C(o);
          o=S('Cube');comp='polygon';cs.clear();o.f.forEach((_,i)=>cs.add(i));cmd('Modify > Poly. Mesh','Slice Polygons')();out.SLICE=C(o);
          o=S('Sphere');comp='polygon';cs.clear();o.f.forEach((_,i)=>cs.add(i));cmd('Modify > Poly. Mesh','Symmetrize Polygons')();out.SYMP=C(o);
          o=S('Sphere');comp='object';const pr=cmd('Modify > Poly. Mesh','Polygon Reduction');if(pr){pr();out.REDUCE=C(sel)}return out}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
