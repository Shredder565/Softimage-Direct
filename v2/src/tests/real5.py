import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{objs=[];setSel([]);prim('Spiral','crvlist',1);const a=sel,r=p=>p.map(x=>+x.toFixed(2)).join(',');const n=a.v.length;const out=[n,a.kind,r(a.v[0]),r(a.v[n-1])];
          prim('Cube','polymsh',1);const o=sel;selectKind&&0;comp='point';cs=new Set([0,1]);const before=r(o.v[0])+' '+r(o.v[1]);collapse();const w=weld(o.v,o.f);out.push(before,r(o.v[0]),o.v.length+'/'+o.f.length,w[0].length+'/'+w[1].length);return out}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
