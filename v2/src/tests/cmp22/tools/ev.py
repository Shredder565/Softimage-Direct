# usage: ev.py file.js  -> evaluates the JS function body (an arrow fn string) in the a22 build, prints JSON result
import asyncio,sys,json
from playwright.async_api import async_playwright
async def main():
    js=open(sys.argv[1]).read()
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        r=await pg.evaluate(js); print(json.dumps(r) if not isinstance(r,str) else r)
        if errs: print('ERRS',errs[:3])
        await b.close()
asyncio.run(main())
