import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{const out=[],r=p=>p.map(x=>+x.toFixed(3)).join(',');const T=(P,pos)=>{objs=[];setSel([]);prim(P,'polymsh',1);const g=sel;prim('Sphere','polymsh',1);const s=sel;s.pos=pos.slice();s.cns=[{t:'Bounding Plane',refs:[g.name]}];applyCns();return P+' '+r(pos)+' -> '+r(s.pos)};
          out.push(T('Grid',[1,-3,2]),T('Grid',[1,3,2]),T('Grid',[1,6,2]),T('Grid',[9,-3,2]),T('Cube',[1,-3,2]));return out}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
