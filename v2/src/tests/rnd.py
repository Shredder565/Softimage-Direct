import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{const r=msRand(1),first=[r(),r(),r()];objs=[];setSel([]);prim('Sphere','polymsh',1);const v0=sel.v.map(p=>p.slice());cmd('Modify > Deform','Randomize')();const a=ev(sel),d=a.map((p,i)=>p.map((x,k)=>x-v0[i][k]));
          const mx=k=>Math.max(...d.map(q=>Math.abs(q[k])));const again=JSON.stringify(ev(sel))===JSON.stringify(applyOp(sel.stack[0],v0,sel));return [first,JSON.stringify(sel.stack[0].p),+mx(0).toFixed(3),+mx(1).toFixed(3),mx(2),new Set(d.map(q=>q[0].toFixed(5))).size,again]}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
