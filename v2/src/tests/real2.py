import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{const out={},r=p=>p.map(x=>+x.toFixed(3)).join(',');for(const n of ['Twist','Taper','Bulge','Shear']){objs=[];setSel([]);prim('Sphere','polymsh',1);const o=sel,fi=(x,y,z)=>o.v.findIndex(p=>Math.abs(p[0]-x)<.01&&Math.abs(p[1]-y)<.01&&Math.abs(p[2]-z)<.01),I=[fi(2.828,2.828,0),fi(1.531,3.696,0),fi(-2.828,0,2.828),fi(-1.531,-3.696,0)];cmd('Modify > Deform',n)();out[n]=I.map(i=>r(ev(o)[i])).join(' | ')}return out}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
