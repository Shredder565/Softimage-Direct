import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        print(await pg.evaluate("""()=>{objs=[];setSel([]);const r=p=>p.map(x=>+x.toFixed(3));add({kind:'crvlist',name:'line',v:[[0,0,0],[10,0,0]],f:[[0,1]],open:true});const ln=sel;
          const pts=[];for(let i=0;i<=64;i++){const a=i/64*Math.PI/2;pts.push([10*Math.sin(a),0,10-10*Math.cos(a)])}add({kind:'crvlist',name:'arc',v:pts,f:[pts.map((_,i)=>i)],open:true});const arc=sel;
          prim('Cube','polymsh',1);const o=sel;o.v=[[0,0,0],[5,1,0],[5,0,2],[12,0,0],[-3,0,0],[5*Math.PI,0,0],[5*Math.PI+4,1,0]];o.f=[];dirty(o);
          o.stack=[{k:'bycurve',p:{ref:ln.name,axis:0}}];dirty(o);const straight=ev(o).map(r);o.stack=[{k:'bycurve',p:{ref:arc.name,axis:0}}];dirty(o);const bent=ev(o).map(r);return ['straight',JSON.stringify(straight),'arc',JSON.stringify(bent)]}"""))
        print(errs[:3]); await b.close()
asyncio.run(main())
