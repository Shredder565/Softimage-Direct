import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{const out={};const grid=()=>{objs=[];setSel([]);prim('Grid','polymsh',1);const o=sel;o.v=[];o.f=[];for(let z=0;z<4;z++)for(let x=0;x<4;x++)o.v.push([x,0,z]);for(let z=0;z<3;z++)for(let x=0;x<3;x++)o.f.push([z*4+x,(z+1)*4+x,(z+1)*4+x+1,z*4+x+1]);dirty(o);comp='polygon';cs.clear();return o};
          const r=p=>p.map(x=>+x.toFixed(3));
          let o=grid();cs.add(0);cs.add(1);cmd('Modify > Poly. Mesh','Extrude Along Axis')();out.axis=['points',o.v.length,'polys',o.f.length,'top',r(o.v[o.f[0][0]]),'selected',[...cs]];
          o=grid();cs.add(0);cs.add(1);cs.add(8);cmd('Modify > Poly. Mesh','Extrude Along Normal')();out.two=['points',o.v.length,'polys',o.f.length];
          o=grid();cs.add(4);cmd('Modify > Poly. Mesh','Inset Polygons')();out.inset=['points',o.v.length,'polys',o.f.length,o.f[4].map(i=>r(o.v[i]))];
          o=grid();cs.add(0);cs.add(1);cmd('Modify > Poly. Mesh','Duplicate Polygons')();out.dup=['points',o.v.length,'polys',o.f.length];
          objs=[];setSel([]);prim('Cube','polymsh',1);comp='polygon';cs.clear();cs.add(0);const n0=sel.v.length;cmd('Modify > Poly. Mesh','Extrude Along Normal')();out.cube=[n0,sel.v.length,sel.f.length];return out}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
