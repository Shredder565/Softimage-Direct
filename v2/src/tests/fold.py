import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{objs=[];setSel([]);prim('Grid','polymsh',1);sel.v=[[-Math.PI,0,-1],[0,0,0],[Math.PI/2,0,0],[Math.PI,0,1]];sel.f=[];const live=!!cmd('Modify > Deform','Fold');cmd('Modify > Deform','Fold')();const r=ev(sel).map(p=>p.map(x=>+x.toFixed(3)));
          const o=sel;o.stack[0].p.type=0;o.stack[0].p.angle=180;dirty(o);const r0=ev(o).map(p=>p.map(x=>+x.toFixed(3)));
          objs=[];setSel([]);prim('Cube','polymsh',1);cmd('Modify > Deform','Push')();const pu=JSON.stringify(sel.stack[0].p);cmd('Modify > Deform','Randomize')();return [live,JSON.stringify(o.stack[0].p),r,r0,pu,JSON.stringify(sel.stack[1]&&sel.stack[1].p)]}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
