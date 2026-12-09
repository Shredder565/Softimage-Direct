import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{objs=[];setSel([]);const mk=p=>{prim('Cube','polymsh',1);sel.pos=p;return sel},A=mk([6,0,0]),B=mk([0,6,0]),C=mk([3,4,-5]);const r=x=>x.map(q=>+q.toFixed(2)),ax=o=>[[1,0,0],[0,1,0],[0,0,1]].map(v=>rotM(o)(v).map(q=>+q.toFixed(3)).join(',')).join(' | '),out={};
          const N=()=>{prim('Sphere','polymsh',1);cnsPick=null;return sel};let n=N();addCns('Direction',C);out.DIR=[r(n.pos),ax(n)];n=N();addCns('2 Points',A);addCns('2 Points',B);out.P2=[r(n.pos),ax(n)];n=N();addCns('3 Points',A);addCns('3 Points',B);addCns('3 Points',C);out.P3=[r(n.pos),ax(n)];
          n=N();n.pos=[1,2,3];addCns('Distance',A);out.DIST=r(n.pos);C.rot=[10,20,30];n=N();addCns('Symmetry',C);out.SYM=[r(n.pos),ax(n)];return out}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
