import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{objs=[];setSel([]);prim('Cube','polymsh',1);sel.v=[[0,-3,0],[0,0,0],[0,1,0],[0,Math.PI,0],[0,Math.PI+2,0],[1,Math.PI,0]];sel.f=[];deform('bend','bend');const r=ev(sel).map(p=>p.map(x=>+x.toFixed(3)));return [JSON.stringify(sel.stack[0].p),r]}"""))
        await pg.evaluate("""()=>{objs=[];setSel([]);prim('Cylinder','polymsh',2);sel.scl=[.5,2.5,.5];freeze&&0;sel.v=sel.v.map(p=>[p[0]*.5,p[1]*2.5,p[2]*.5]);sel.scl=[1,1,1];dirty(sel);for(let i=0;i<3;i++)subdivide();deform('bend','bend');setSel([]);changed();dist=40;draw()}""")
        bb=await pg.evaluate("()=>{const r=V.find(v=>v.n==='Front').c.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}")
        await pg.screenshot(path='/tmp/bend.png',clip={'x':bb[0],'y':bb[1],'width':bb[2],'height':bb[3]}); print(errs[:3]); await b.close()
asyncio.run(main())
