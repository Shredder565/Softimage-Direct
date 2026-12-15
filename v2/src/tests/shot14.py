import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1100,'height':760})
        errs=[]; pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(400); await pg.click('#note')
        r=await pg.evaluate("""()=>{const out=[];const find=(items,path)=>{for(const it of items){if(!it)continue;if(Array.isArray(it[1]))find(it[1],path?path+' > '+it[0]:it[0]);else out.push([path,it[0],it[1]])}};find(DATA.main,'');const bad=[],live=out.filter(x=>cmd(x[0],x[1]));
          live.forEach(x=>{try{closeAll();const a=document.querySelector('#ask');if(a)a.style.display='none';if(!objs.length)prim('Cube','polymsh',1);act(x[0],x[1]);const ok=document.querySelector('#ask');if(ok&&ok.style.display==='block')ok.querySelector('button').click();if(pops.length&&pops[0].firstChild)pops[0].firstChild.click();draw()}catch(e){bad.push(x.join(' > ')+': '+e.message)}});panels(true);layout('Four Views');
          const res={main:[out.length,live.length],bad,dim:out.filter(x=>!cmd(x[0],x[1])).map(x=>x[0]+' > '+x[1]+(x[2]?'':'*')),menus:[...document.querySelectorAll('#menus .m')].map(m=>m.textContent).join(' '),mods:[...document.querySelector('#module').options].map(o=>o.textContent).join(' ')};
          // clusters, freeze M with construction modes, obj round trip, save/open
          objs=[];setSel([]);prim('Cube','polymsh',1);const c=sel;comp='polygon';cs.add(0);cs.add(1);group();res.cluster=[c.clusters.length,c.clusters[0].name,c.clusters[0].ids.length];comp='object';cs.clear();
          deform('twist','Twist');document.querySelector('#cmode').value='Animation Construction Mode';deform('bend','Bend');res.regions=c.stack.map(q=>q.region);[...document.querySelectorAll('#right button')].find(q=>q.textContent==='Freeze M').click();res.freezeM=c.stack.map(q=>q.k);
          const obj=toOBJ([c]);fromOBJ(obj,'back.obj');res.obj=[sel.v.length,sel.f.length];const sd=sceneData();objs=[];openScene(sd,'x.json');res.open=objs.length;
          act('Render > Render','Scene Options...');const a2=document.querySelector('#ask');a2.querySelectorAll('input')[0].value='640';a2.querySelector('button').click();act('Render > Render','Current Pass');res.rv=[document.querySelector('#rv canvas').width];return res}""")
        print(r); print(errs[:5]); await b.close()
asyncio.run(main())
