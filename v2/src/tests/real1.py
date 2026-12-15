import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{const r=p=>p.map(x=>+x.toFixed(3)),out={};const mk=()=>{objs=[];setSel([]);prim('Cube','polymsh',1);sel.v=[[4,4,4],[-4,4,-4],[4,-4,-4],[-4,-4,4],[4,4,-4],[-4,4,4]];sel.f=[];dirty(sel);return sel};
          for(const d of [20,-20]){let o=mk();o.stack=[{k:'bend',p:{axis:1,angle:90,radius:2,dir:d,bottom:false}}];dirty(o);out['bend'+d]=ev(o).slice(0,2).map(r);
           o=mk();o.stack=[{k:'fold',p:{normal:1,dir:d,angle:180,distortion:0,type:1}}];dirty(o);out['fold'+d]=ev(o).slice(0,3).map(r)}return out}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
