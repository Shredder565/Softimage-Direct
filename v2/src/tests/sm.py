import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{objs=[];setSel([]);prim('Cube','polymsh',1);const live=!!cmd('Modify > Deform','Smooth');cmd('Modify > Deform','Smooth')();const o=sel,r=x=>+x.toFixed(3),c=()=>r(Math.hypot(...ev(o)[0]));const a=[JSON.stringify(o.stack[0].p),c()];o.stack[0].p.strength=2;dirty(o);a.push(c());o.stack[0].p.strength=1;o.stack[0].p.extrapolation=1;dirty(o);a.push(c());o.stack[0].p.strength=0;dirty(o);a.push(c());return [live].concat(a)}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
