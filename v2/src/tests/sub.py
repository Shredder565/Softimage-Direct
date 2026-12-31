import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{const out={};objs=[];setSel([]);prim('Cube','polymsh',1);const c0=Math.max(...sel.v.map(p=>Math.hypot(...p)));cmd('Modify > Poly. Mesh','Local Subdivision Refinement')();
          out.cc=[sel.v.length,sel.f.length,sel.f.every(l=>l.length===4),+c0.toFixed(3),+Math.max(...sel.v.map(p=>Math.hypot(...p))).toFixed(3),+Math.hypot(...sel.v[0]).toFixed(3)];
          objs=[];setSel([]);prim('Grid','polymsh',1);const n0=sel.v.length,f0=sel.f.length;comp='polygon';cs.clear();cs.add(0);cmd('Modify > Poly. Mesh','Local Subdivision Refinement')();out.part=[n0,f0,sel.v.length,sel.f.length];
          objs=[];setSel([]);prim('Grid','polymsh',1);sel.v=[[.05,0,0],[2,0,0],[2,0,2],[.05,0,2]];sel.f=[[0,3,2,1]];dirty(sel);comp='object';cmd('Modify > Poly. Mesh','Symmetrize Polygons')();out.sym=[sel.v.length,sel.f.length,sel.v.map(p=>p[0])];
          objs=[];setSel([]);prim('Grid','polymsh',1);const a=sel;a.v=[[0,0,0],[2,0,0],[2,0,2],[0,0,2]];a.f=[[0,3,2,1]];dirty(a);prim('Grid','polymsh',1);const b=sel;b.v=[[2.3,0,0],[4,0,0],[4,0,2],[2.3,0,2]];b.f=[[0,3,2,1]];dirty(b);setSel([a,b]);cmd('Create > Poly. Mesh','Merge')();out.merge=[sel.name,sel.v.length,sel.f.length];return out}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
