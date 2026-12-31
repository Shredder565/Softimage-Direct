import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{const T=[1,11,21,31],Y=[0,10,10,4];const r=[1,3,6,9,11,14,16,18,21,26,31,40].map(f=>[f,+fcEval(T,Y,f).toFixed(3)]);
          objs=[];setSel([]);prim('Cube','polymsh',1);setFrame(1);setKey();setFrame(21);sel.pos=[10,0,0];setKey();setFrame(6);const a=sel.pos[0];setFrame(11);const m=sel.pos[0];setFrame(30);return [JSON.stringify(r),'eased quarter',+a.toFixed(3),'middle',m,'after',sel.pos[0]]}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
