import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{const out={};for(const [n,k] of [['Cube','polymsh'],['Sphere','polymsh'],['Grid','polymsh'],['Cylinder','polymsh'],['Cone','polymsh'],['Torus','polymsh'],['Disc','polymsh'],['Tetrahedron','polymsh'],['Octahedron','polymsh'],['Icosahedron','polymsh'],['Dodecahedron','polymsh'],['Circle','crvlist'],['Square','crvlist'],['Arc','crvlist'],['Spiral','crvlist']]){objs=[];setSel([]);try{prim(n,k,1)}catch(e){out[n]='ERR';continue}if(!sel){out[n]='none';continue}const e=ev(sel).map(world(sel)),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];e.forEach(p=>p.forEach((x,i)=>{lo[i]=Math.min(lo[i],x);hi[i]=Math.max(hi[i],x)}));out[n]=hi.map((x,i)=>+(x-lo[i]).toFixed(2)).join('x')+' pts'+e.length+' r'+(+Math.max(...e.map(p=>Math.hypot(...p))).toFixed(2))}return out}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
