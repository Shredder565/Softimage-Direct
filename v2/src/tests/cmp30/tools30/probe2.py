import asyncio,sys,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(); pg=await b.new_page()
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(300); await pg.click('#note')
        r=await pg.evaluate(sys.argv[1])
        print(json.dumps(r,indent=0)[:6000]); await b.close()
asyncio.run(main())
