import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900})
        errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note'); await pg.keyboard.press('Control+a'); await pg.keyboard.press('Delete')
        await pg.evaluate("()=>{prim('Cube','polymsh',1);prim('Cube','polymsh',1);sel.pos=[12,0,0];changed()}")
        bb=await pg.locator('.vp >> nth=1').bounding_box()
        async def pt(name,p):
            q=await pg.evaluate(f"(()=>{{const v=V[1],pr=proj(v,v.c.clientWidth,v.c.clientHeight);return pr.P(world(byName('{name}'))({p}))}})()"); return bb['x']+q[0],bb['y']+q[1]
        st=lambda: pg.evaluate("[tool,comp,sel&&sel.name,[...cs],$('#say').textContent.slice(0,50)]")
        await pg.keyboard.press('v'); await pg.click('#right button >> text=Polygon'); await pg.wait_for_timeout(30); print('after Polygon button (was in translate):',await st())
        x,y=await pt('cube1',[0,4,0]); await pg.mouse.click(x,y); print('click top of cube1:',await st())
        x,y=await pt('cube',[0,4,0]); await pg.mouse.click(x,y); print('click top of the other cube:',await st())
        await pg.keyboard.press('v'); await pg.click('#right button >> text=Edge'); await pg.wait_for_timeout(30); x,y=await pt('cube',[4,4,0]); await pg.mouse.click(x,y); print('Edge button then click an edge:',await st())
        await pg.keyboard.press('x'); await pg.click('#right button >> text=Point'); await pg.wait_for_timeout(30); x,y=await pt('cube',[4,4,4]); await pg.mouse.click(x,y); print('Point button then click a corner:',await st())
        await pg.click('#right button >> text=Object'); await pg.wait_for_timeout(30); x,y=await pt('cube1',[4,4,0]); await pg.mouse.click(x,y); print('Object button then click cube1:',await st())
        print(errs[:3]); await b.close()
asyncio.run(main())
