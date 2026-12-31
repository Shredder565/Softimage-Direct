import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{objs=[];setSel([]);prim('Cube','polymsh',1);const c=sel;prim('Sphere','polymsh',1);const s=sel;s.v=s.v.map(p=>p.map(x=>x*3));dirty(s);const r=x=>+x.toFixed(3),out={};
          for(const m of [0,1,5,4]){s.stack=[{k:'shrink',p:{ref:c.name,ampl:1,proj:m}}];dirty(s);const e=ev(s),d=e.map(p=>Math.max(...p.map(Math.abs)));out[m]=[r(Math.min(...d)),r(Math.max(...d))]}
          s.stack=[{k:'shrink',p:{ref:c.name,ampl:.5,proj:0}}];dirty(s);const e=ev(s);out.half=r(Math.hypot(...e[0])/Math.hypot(...s.v[0]));out.cube=Math.max(...c.v.map(p=>Math.abs(p[0])));return out}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
