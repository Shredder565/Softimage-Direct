import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        await pg.evaluate("()=>{objs=[];setSel([]);prim('Cube','polymsh',1);sel.pos=[6,0,0];prim('Sphere','polymsh',1);sel.scl=[.3,.3,.3];sel.pos=[-6,0,0];changed()}")
        ok=await pg.locator("#right button:text-is('Constrain ▾')").count(); await pg.click("#right button:text-is('Constrain ▾')"); await pg.locator(".pop >> text=Direction").first.click()
        pos=await pg.evaluate("()=>{const v=cam,{P}=proj(v,v.c.clientWidth,v.c.clientHeight),q=P(objs[0].pos),r=v.c.getBoundingClientRect();return [r.x+q[0],r.y+q[1]]}")
        await pg.mouse.click(pos[0],pos[1])
        print(ok, await pg.evaluate("""()=>{const s=objs[1],c=objs[0],r=a=>a.map(x=>+x.toFixed(2)),out={dir:[JSON.stringify(s.cns),r(s.rot)]};c.pos=[-6,0,-5];draw();out.dir2=r(s.rot);const X=rotM(s)([1,0,0]);out.xaxis=r(X);
          delete s.cns;setSel([s]);addCns('Position',c);out.pos=r(s.pos);c.pos=[1,2,3];draw();out.pos2=r(s.pos);delete s.cns;s.pos=[0,0,0];addCns('Distance',c);c.pos=[10,0,0];draw();out.dist=r(s.pos);
          delete s.cns;addCns('Pose',c);c.rot=[10,20,30];c.scl=[2,2,2];draw();out.pose=[r(s.pos),r(s.rot),r(s.scl)];return out}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
