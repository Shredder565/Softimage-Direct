import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1100,'height':760})
        errs=[]; pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        r=await pg.evaluate("""()=>{const out={},M='Modify > Surf. Mesh',CS='Create > Surf. Mesh';const fresh=()=>{objs=[];setSel([])};fresh();act('Get > Primitive > Surface','Cylinder');const c=sel;out.cyl=[c.grid.cv,c.grid.cu,c.f.length];
          act(M,'Open/Close');out.open=[c.grid.wu,c.f.length];act(M,'Swap UV');out.swap=[c.grid.cv,c.grid.cu];act(M,'Swap UV');act(M,'Insert Knot Curve');out.ins=c.grid.cv;act(M,'Remove Knot');out.rem=c.grid.cv;act(M,'Snip');out.snip=sels.map(o=>o.name+':'+o.grid.cv);
          fresh();act('Get > Primitive > Surface','Grid');const g=sel;act('Get > Primitive > Curve','Circle');sel.scl=[.5,.5,.5];setSel([g,sel]);act(M,'Trim by Projection');out.trim=[g.f.length,g.trim.length];act(M,'Delete Trim');out.untrim=g.f.length;
          fresh();act('Get > Primitive > Surface','Grid');const a=sel;act('Get > Primitive > Surface','Grid');const b2=sel;b2.pos=[0,3,12];setSel([a,b2]);act(CS,'Blend');out.blend=[sel.name,sel.grid.cv,sel.v.some(p=>p.some(isNaN))];
          fresh();const L=(pts)=>mkCurve('crvlist',pts,true);const c0=L([[0,0,0],[2,1,0],[4,0,0]]),c1=L([[4,0,0],[4,1,2],[4,0,4]]),c2=L([[0,0,4],[2,1,4],[4,0,4]]),c3=L([[0,0,0],[0,1,2],[0,0,4]]);setSel([c0,c1,c2,c3]);act(CS,'Four-Sided');out.coons=[sel.grid.cv,sel.v[0].map(Math.round),sel.v[80].map(Math.round),Math.round(sel.v[40][1]*100)/100];
          fresh();prim('Cube','polymsh',1);const k=sel;prim('Sphere','polymsh',1);sel.pos=[4,0,0];setSel([k,sel]);act('Create > Curve','Intersect Surfaces');out.inter=[sel.name,sel.f.length];
          fresh();const p0=L([[2,0,0],[3,2,0],[2,4,0]]),ax=L([[0,0,0],[0,5,0]]);setSel([p0,ax]);act(CS,'Revolution Around Curve');out.rev=[sel.grid.cv,sel.grid.cu,Math.round(Math.hypot(sel.v[5][0],sel.v[5][2])*100)/100];draw();return out}""")
        print(r); print(errs[:5]); await b.close()
asyncio.run(main())
