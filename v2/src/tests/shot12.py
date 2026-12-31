import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1100,'height':760})
        errs=[]; pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        r=await pg.evaluate("""()=>{const out={};objs=[];setSel([]);const P='Get > Primitive > Polygon Mesh';act(P,'Soccer Ball');out.soccer=[sel.v.length,sel.f.length,sel.f.filter(l=>l.length===5).length,Math.round(svol(sel.v,sel.f))];act(P,'Rhombicosidodecahedron');out.rhombi=[sel.v.length,sel.f.length,[3,4,5].map(k=>sel.f.filter(l=>l.length===k).length),Math.round(svol(sel.v,sel.f))];
          act('Get > Primitive > Model','Mesh - Fish');out.fish=[sel.name,sel.v.length,sel.f.length,$('#say').textContent.slice(0,70)];act('Get > Primitive > Model','Body - Man');out.man=[sel.kind,sel.v.length];
          objs=[];setSel([]);mkCurve('chain',[[0,0,0],[0,2,0],[0,4,0],[0,6,0]],true).kind='chain';const c=sel;spread(c,new Set([3]),p=>[3,3,0]);const L=[0,1,2].map(i=>Math.round(Math.hypot(...sub(c.v[i+1],c.v[i]))*100)/100);out.ik=[L,c.v[3].map(x=>Math.round(x*100)/100)];
          act('Create > Skeleton','Chain Preferred Axis');out.pref=c.v[1].map(x=>Math.round(x*100)/100);
          mkCurve('crvlist',[[0,0,0],[2,0,2],[4,0,0],[6,0,2]],true);act('Modify > Curve','Make Knots Bezier');out.bez=[sel.v.length,sel.knots.length];act('Modify > Curve','Make Knots Non-Bezier');out.lin=sel.v.length;
          act('Create > Text','Solid Mesh');document.querySelector('#ask button').click();out.text=[sel.name,sel.v.length,sel.f.length];
          prim('Cube','polymsh',1);const cu=sel;act('Modify > Component > Set User Normals','Average');out.un=cu.un.length;draw();return out}""")
        print(r); await pg.evaluate("()=>{objs=[];setSel([]);act('Get > Primitive > Model','Mesh - Horse');V.forEach(v=>setMode(v,'Shaded'));dist=60;draw()}"); await pg.wait_for_timeout(300)
        await pg.screenshot(path='/tmp/pv12.png'); print(errs[:5]); await b.close()
asyncio.run(main())
