import sys,json,asyncio
from playwright.async_api import async_playwright
async def main():
    js=sys.argv[1]
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(300); await pg.click('#note')
        r=await pg.evaluate("()=>{"+js+"}")
        print(json.dumps(r) if not isinstance(r,str) else r); print(errs[:2]); await b.close()
asyncio.run(main())
