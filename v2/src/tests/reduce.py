import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{const out=[];for(const P of ['Sphere','Cube','Torus','Grid']){objs=[];setSel([]);prim(P,'polymsh',1);const o=sel,b=o.v.length+'/'+o.f.length;POLY['polygon reduction']();const R=Math.max(...sel.v.map(p=>Math.hypot(...p))),r=Math.min(...sel.v.map(p=>Math.hypot(...p)));out.push(P+' '+b+' -> '+sel.v.length+'/'+sel.f.length+' r '+r.toFixed(2)+'..'+R.toFixed(2))}return out}"""))
        print(errs[:3]); await pg.evaluate("()=>{objs=[];setSel([]);prim('Sphere','polymsh',1);POLY['polygon reduction']();draw()}"); await pg.screenshot(path='/tmp/red.png'); await b.close()
asyncio.run(main())
