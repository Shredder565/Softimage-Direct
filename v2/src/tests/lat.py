import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{objs=[];setSel([]);prim('Cube','polymsh',1);const o=sel,v0=ev(o).map(p=>p.slice());o.v.push([0,0,0],[0,2,0],[0,4,0]);dirty(o);cmd('Modify > Deform','by Lattice')();const L=sel,r=p=>p.map(x=>+x.toFixed(3));
          const same=ev(o).every((p,i)=>p.every((x,k)=>Math.abs(x-o.v[i][k])<1e-9));L.v=L.v.map(p=>[p[0]+3,p[1],p[2]]);dirty(L);const shift=r(ev(o)[0].map((x,k)=>x-o.v[0][k]));
          L.v=L.v.map(p=>[p[0]-3,p[1],p[2]]);const c=L.v.findIndex(p=>p.every(x=>Math.abs(x)<1e-9));L.v[c]=[0,3,0];dirty(L);const n=o.v.length;const curve=[n-3,n-2,n-1].map(i=>r(ev(o)[i]));o.stack[0].p.interp='linear';dirty(o);const lin=[n-3,n-2,n-1].map(i=>r(ev(o)[i]));return [same,shift,'curve',JSON.stringify(curve),'linear',JSON.stringify(lin)]}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
