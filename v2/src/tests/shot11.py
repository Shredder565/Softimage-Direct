import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1100,'height':760})
        errs=[]; pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(300); await pg.click('#note')
        r=await pg.evaluate("""()=>{const out={};const rd=a=>a.map(x=>Math.round(x*100)/100);objs=[];setSel([]);prim('Circle','crvlist',1);const c=sel;prim('Cube','polymsh',1);const k=sel;k.scl=[.2,.2,.2];setSel([k,c]);act('Create > Path','Set Path');
          setFrame(1);out.p1=rd(k.pos);setFrame(50);out.p50=rd(k.pos);setFrame(100);out.p100=rd(k.pos);
          setSel([k]);act('Tools > Plot','Positions');out.plot=[Object.keys(k.keys).length,!!k.path];
          prim('Sphere','polymsh',1);const s=sel;s.expr={posy:'sin( Fc * 9 ) * 2'};setFrame(10);out.expr=rd(s.pos);
          prim('Grid','polymsh',1);const g=sel;g.v[40]=[g.v[40][0],3,g.v[40][2]];dirty(g);act('Deform > Shape','Store Shape Key');out.shape0=Math.max(...ev(g).map(p=>p[1]));g.shapes[0].w=.5;out.shapeHalf=Math.max(...ev(g).map(p=>p[1]));
          prim('Cylinder','polymsh',1);const cy=sel;act('Create > Skeleton','Create Spine');const sp=sel;sp.pos=[0,-7,0];setSel([cy,sp]);act('Deform > Envelope','Set Envelope');const y0=Math.max(...ev(cy).map(p=>p[1]));sp.v[4]=[2,sp.v[4][1],0];dirty(sp);out.env=[rd([y0]),rd([Math.max(...ev(cy).map(p=>p[0]))]),tool];
          setSel([cy]);act('Actions > Store','Transformations - Current Values');out.actions=SC.actions.length;
          act('Pass > Edit > New Pass','Depth');out.pass=[SC.passes.length,pass().type,document.querySelector('#top select:nth-of-type(2)').options.length];
          V[1].region=[150,60,380,260];act('Render > Render','Current Pass');out.say=$('#say').textContent;draw();return out}""")
        print(r); await pg.wait_for_timeout(200); await pg.screenshot(path='/tmp/pv11.png'); print(errs[:5]); await b.close()
asyncio.run(main())
