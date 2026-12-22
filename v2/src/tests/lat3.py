import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{objs=[];setSel([]);prim('Sphere','polymsh',1);const o=sel;const fi=(x,y,z)=>o.v.findIndex(p=>Math.abs(p[0]-x)<.01&&Math.abs(p[1]-y)<.01&&Math.abs(p[2]-z)<.01),I=[fi(2.828,2.828,0),fi(2.828,0,2.828),fi(1.531,3.696,0),fi(-2.828,-2.828,0)];cmd('Modify > Deform','by Lattice')();const L=sel,r=p=>p.map(x=>+x.toFixed(3)),at=(x,y,z)=>L.v.findIndex(p=>Math.abs(p[0]-x)<1e-6&&Math.abs(p[1]-y)<1e-6&&Math.abs(p[2]-z)<1e-6);
          let k=at(0,0,0);L.v[k]=[0,3,0];dirty(L);dirty(o);const a=I.map(i=>r(ev(o)[i]));k=at(2,2,0);L.v[k]=[4,2,0];dirty(L);dirty(o);return [L.v.length,JSON.stringify(a),JSON.stringify(I.slice(0,3).map(i=>r(ev(o)[i]))),I]}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
