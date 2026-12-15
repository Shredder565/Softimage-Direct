import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{const out=[],r=p=>p.map(x=>+x.toFixed(3)).join(',');objs=[];setSel([]);prim('Arc','crvlist',1);const a=sel;prim('Cube','polymsh',1);const o=sel;addCns('Curve (Path)',a);out.push(r(o.pos));
          for(const v of [25,50,100]){run('SetPathPercentage '+v);out.push(r(o.pos))}run('SetPathTangent on');for(const v of [0,50,100]){run('SetPathPercentage '+v);out.push(r(o.pos)+'/'+r(o.rot))}
          delete o.cns;addCns('Curve (Param)',a);run('SetCurveU 0.25');out.push(r(o.pos));return out}"""))
        await pg.click("#right .h b:text-is('Constrain')"); await pg.wait_for_timeout(200); await pg.screenshot(path='/tmp/cmenu.png')
        print(errs[:3]); await b.close()
asyncio.run(main())
