import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{objs=[];setSel([]);prim('Sphere','polymsh',1);const o=sel,v0=o.v.map(p=>p.slice()),r=x=>+x.toFixed(4);cmd('Modify > Deform','Randomize')();const d=ev(o).map((p,i)=>p.map((x,k)=>x-v0[i][k]));
          const exp0=[(41/32767-.5)*1,(18467/32767-.5)*.5,0];o.stack[0].p.seed=1;dirty(o);const e1=ev(o)[0].map((x,k)=>r(x-v0[0][k]));
          o.stack=[{k:'jitter',p:{amplx:.1,amply:.1,amplz:.1,seed:17,cumulative:false}}];dirty(o);setFrame(1);const j1=ev(o)[0].map((x,k)=>r(x-v0[0][k]));setFrame(2);dirty(o);const j2=ev(o)[0].map((x,k)=>r(x-v0[0][k]));const mx=Math.max(...ev(o).flatMap((p,i)=>p.map((x,k)=>Math.abs(x-v0[i][k]))));
          return ['randomize max',r(Math.max(...d.map(q=>Math.abs(q[0])))),'seed 1 first point',e1,'expected',exp0.map(r),'jitter f1',j1,'f2',j2,'max',r(mx)]}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
