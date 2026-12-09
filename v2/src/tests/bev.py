import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{objs=[];setSel([]);prim('Cube','polymsh',1);const o=sel,top=o.f.findIndex(l=>l.every(i=>o.v[i][1]>0));comp='polygon';cs.clear();cs.add(top);cmd('Modify > Poly. Mesh','Bevel Components')();
          const ys=[...new Set(o.v.map(p=>+p[1].toFixed(3)))].sort((a,b)=>a-b),t=o.f[top].map(i=>o.v[i].map(x=>+x.toFixed(2)));return ['points',o.v.length,'polys',o.f.length,'heights',ys,'top',JSON.stringify(t)]}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
