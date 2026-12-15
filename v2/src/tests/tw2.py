import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        await pg.evaluate("()=>{objs=[];setSel([]);prim('Cube','polymsh',1);changed()}")
        bb=await pg.evaluate("()=>{const r=cam.c.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}")
        async def target(kind):
            return await pg.evaluate("""(k)=>{const v=cam,{P}=proj(v,v.c.clientWidth,v.c.clientHeight),W=world(sel),pv=ev(sel).map(p=>P(W(p)));
              if(k==='point'){const i=pickVert(v,pv[6][0],pv[6][1]);return [pv[6][0],pv[6][1],i]}
              if(k==='edge'){const e=edges(sel);for(let i=0;i<e.length;i++){const m=[(pv[e[i][0]][0]+pv[e[i][1]][0])/2,(pv[e[i][0]][1]+pv[e[i][1]][1])/2];if(pickEdge(v,m[0],m[1])===i&&pickVert(v,m[0],m[1])<0)return [m[0],m[1],i]}}
              const fi=pickFace(v,v.c.clientWidth/2,v.c.clientHeight/2);return [v.c.clientWidth/2,v.c.clientHeight/2,fi]}""",kind)
        for kind,btn in (('polygon','Polygon'),('edge','Edge'),('point','Point'),('object','Object')):
            await pg.evaluate("()=>{objs=[];setSel([]);prim('Cube','polymsh',1);setTool('select');changed()}")
            await pg.click(f"#right button:text-is('{btn}')")
            await pg.keyboard.press('m')
            st=await pg.evaluate("()=>[tool,comp,[...document.querySelectorAll('[data-grp=comp]')].filter(b=>b.classList.contains('on')).map(b=>b.textContent)]")
            x,y,i=await target(kind)
            before=await pg.evaluate("()=>JSON.stringify([sel.v,sel.pos])")
            await pg.mouse.move(bb[0]+x,bb[1]+y); await pg.mouse.down(); await pg.mouse.move(bb[0]+x+30,bb[1]+y-20,steps=4); await pg.mouse.up()
            res=await pg.evaluate("(b)=>{const [v0,p0]=JSON.parse(b);return [sel.v.filter((p,i)=>p.some((x,k)=>Math.abs(x-v0[i][k])>1e-6)).length,sel.pos.some((x,k)=>x!==p0[k]),tool,comp,document.querySelector('#status,#say')?.textContent]}",before)
            print(kind,st,'idx',i,'verts moved',res[0],'object moved',res[1],res[2],res[3])
        # switching kind while tweaking keeps the tool; via the menu too
        await pg.click("#right button:text-is('Edge')"); print(await pg.evaluate("()=>[tool,comp]"))
        await pg.evaluate("()=>{selectKind('polygon');setTool('select');cmd('Modify > Component','Tweak Component Tool')()}"); print(await pg.evaluate("()=>[tool,comp]"))
        await pg.mouse.move(bb[0]+bb[2]/2,bb[1]+bb[3]/2); await pg.wait_for_timeout(100); await pg.screenshot(path='/tmp/tw2.png',clip={'x':bb[0],'y':bb[1],'width':bb[2],'height':bb[3]})
        print(errs[:3]); await b.close()
asyncio.run(main())
