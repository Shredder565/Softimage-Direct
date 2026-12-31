import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{objs=[];setSel([]);prim('Cube','polymsh',1);const c=sel;c.v=c.v.map(p=>p.map(x=>x*1.5));dirty(c);prim('Sphere','polymsh',1);const s=sel,r=x=>+x.toFixed(3);
          s.stack=[{k:'bycage',p:{ref:c.name,rest:ev(c).map(world(c))}}];dirty(s);const v0=s.v.map(p=>p.slice());const same=Math.max(...ev(s).map((p,i)=>Math.hypot(...p.map((x,k)=>x-v0[i][k]))));
          c.v=c.v.map(p=>[p[0]+2,p[1],p[2]]);dirty(c);dirty(s);const mv=ev(s).map((p,i)=>p[0]-v0[i][0]);const moved=[r(Math.min(...mv)),r(Math.max(...mv))];
          c.v=c.v.map(p=>[-(p[2]),p[1],p[0]-2]);dirty(c);dirty(s);const e=ev(s),err=Math.max(...e.map((p,i)=>Math.hypot(p[0]+v0[i][2],p[1]-v0[i][1],p[2]-v0[i][0])));return ['untouched',r(same),'moved 2',moved,'turned 90: error',r(err)]}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
