import asyncio,sys,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1280,'height':860})
        await pg.goto('file://'+sys.argv[1]); await pg.wait_for_timeout(400); await pg.click('#note')
        r=await pg.evaluate("""()=>{const f=q=>[...document.querySelectorAll(q)].map(e=>e.tagName+'|'+(e.className||'')+'|'+(e.textContent||e.value||e.placeholder||'').trim().slice(0,30)+'|'+(e.title||''));
          return {right:f('#right > *'),rightBtns:f('#right button, #right input'),left:f('#left > *, #tools > *'),bot:f('#bot > *'),status:f('#status > *'),range:f('#range > *'),bar0:f('.vp .bar')[0],bar:f('.vp:first-child .bar > *'),menus:f('#menus > *'),top:f('#top > *')}}""")
        print(json.dumps(r,indent=0)); await b.close()
asyncio.run(main())
