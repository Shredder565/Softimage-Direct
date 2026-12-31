import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{objs=[];setSel([]);const mk=p=>{prim('Cube','polymsh',1);sel.pos=p;return sel},A=mk([6,0,0]),B=mk([0,6,0]),C=mk([0,0,6]),T=mk([3,4,-5]);prim('Sphere','polymsh',1);const s=sel,r=x=>x.map(q=>+q.toFixed(3));
          addCns('3 Points',A);addCns('3 Points',B);addCns('3 Points',C);const three=r(s.pos);delete s.cns;cnsPick=null;s.pos=[0,0,0];addCns('Direction',T);const noUp=[r(rotM(s)([1,0,0])),r(rotM(s)([0,1,0]))];run('SetUpVector on');const X=rotM(s)([1,0,0]),Y=rotM(s)([0,1,0]),d=[3,4,-5].map(x=>x/Math.hypot(3,4,5));
          const k=d[1],Ye=[-k*d[0],1-k*d[1],-k*d[2]],L=Math.hypot(...Ye);delete s.cns;addCns('2 Points',A);addCns('2 Points',B);return ['three',three,'no up Y',noUp[1],'with up: X err',r(X.map((x,i)=>x-d[i])),'Y err',r(Y.map((x,i)=>x-Ye[i]/L)),'two',r(s.pos),r(rotM(s)([1,0,0])),r(rotM(s)([0,1,0]))]}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
