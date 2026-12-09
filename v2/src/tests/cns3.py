import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{objs=[];setSel([]);prim('Cube','polymsh',1);const a=sel;a.pos=[6,0,0];prim('Cube','polymsh',1);const c=sel;c.pos=[0,4,2];prim('Sphere','polymsh',1);const s=sel,r=x=>x.map(q=>+q.toFixed(2));
          addCns('2 Points',a);addCns('2 Points',c);const two=r(s.pos);delete s.cns;cnsPick=null;addCns('Symmetry',a);a.rot=[10,20,30];draw();return ['two points',two,'symmetry',r(s.pos),r(s.rot)]}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
