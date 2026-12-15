import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900})
        errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note'); await pg.mouse.click(700,300); await pg.keyboard.press('Control+a'); await pg.keyboard.press('Delete')
        async def cube(): 
            await pg.click('#tools button >> text=Primitive'); await pg.wait_for_timeout(120); await pg.hover('.pop >> nth=0 >> text=Polygon Mesh'); await pg.wait_for_timeout(250); await pg.click('.pop >> nth=1 >> text="Cube"')
        f=pg.locator('#right .xyz input')
        async def setf(vals):
            for i,v in vals.items(): await f.nth(i).fill(str(v)); await f.nth(i).press('Enter')
        await cube(); await setf({0:1.5,1:0.08,2:1,7:4.3})
        await cube(); await setf({0:0.1,2:0.1,6:5,8:3})
        for x,z in ((-5,3),(-5,-3),(5,-3)):
            await pg.keyboard.press('Control+d'); await setf({6:x,8:z})
        await pg.keyboard.press('Space'); bb=await pg.locator('.vp >> nth=1').bounding_box()
        await pg.mouse.move(bb['x']+40,bb['y']+60); await pg.mouse.down(); await pg.mouse.move(bb['x']+bb['width']-40,bb['y']+bb['height']-30,steps=5); await pg.mouse.up()
        print(await pg.evaluate("[sels.length,objs.map(o=>o.name+':'+o.pos.map(x=>+x.toFixed(1))+'/'+o.scl.map(x=>+x.toFixed(2))).join(' ; '),$('#say').textContent]"))
        await pg.keyboard.press('v'); await pg.evaluate("()=>{setMode(V[1],'Shaded');draw()}"); await pg.wait_for_timeout(100)
        await pg.screenshot(path='/home/claude/table-in-afterimage.png'); print(errs[:3]); await b.close()
asyncio.run(main())
