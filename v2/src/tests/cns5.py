import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{objs=[];setSel([]);prim('Cube','polymsh',1);const box=sel;prim('Sphere','polymsh',1);const ball=sel;ball.pos=[20,0,0];prim('Cube','polymsh',1);const s=sel;s.scl=[.2,.2,.2];const r=x=>x.map(q=>+q.toFixed(3)),out={};
          s.pos=[9,1,0];addCns('Bounding Volume',box);out.inBox=r(s.pos);s.pos=[1,1,0];draw();out.stay=r(s.pos);run('SetBoundingType outside');s.pos=[3,1,0];draw();out.outBox=r(s.pos);
          delete s.cns;s.pos=[20,9,0];addCns('Bounding Volume',ball);out.inBall=r(s.pos);delete s.cns;s.pos=[2,-3,1];addCns('Bounding Plane',box);out.plane=r(s.pos);box.rot=[0,0,90];s.pos=[5,0,0];draw();out.plane2=r(s.pos);return out}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
