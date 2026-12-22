import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{objs=[];setSel([]);prim('Arc','crvlist',1);const a=sel,r=p=>p.map(x=>+x.toFixed(3)).join(',');const ends=[r(a.v[0]),r(a.v[a.v.length-1])];prim('Cube','polymsh',1);const o=sel,fi=(x,y,z)=>o.v.findIndex(p=>p[0]===x&&p[1]===y&&p[2]===z),I=[fi(4,4,4),fi(4,-4,4),fi(-4,4,-4),fi(-4,-4,-4)];
          o.stack=[{k:'bycurve',p:{ref:a.name,axis:1}}];dirty(o);return [ends,I.map(i=>r(ev(o)[i])).join(' | ')]}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
