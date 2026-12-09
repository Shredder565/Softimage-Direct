import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{const T=[1,11,21],Y=[0,10,4],r=x=>+x.toFixed(3);const o={};for(const e of ['constant','gradient','cycle','relcycle'])o[e]=[-4,21,26,31,41,46].map(f=>r(fcEval(T,Y,f,null,e)));o.in=[6,16].map(f=>r(fcEval(T,Y,f)));
          objs=[];setSel([]);prim('Cube','polymsh',1);setFrame(1);setKey();setFrame(11);sel.pos=[10,0,0];setKey();run('SetExtrapolation cycle');setFrame(16);o.obj=[sel.extrap,r(sel.pos[0])];run('SetInterpolation linear');o.lin=r(sel.pos[0]);return o}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
