import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900})
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400)
        print(await pg.evaluate("()=>[[3,6,16,26].map(f=>+fcEval([1,11,21,31],[0,10,10,4],f).toFixed(4)),[6,11,30].map(f=>+fcEval([1,21],[0,10],f).toFixed(4))]"))
        await b.close()
asyncio.run(main())
