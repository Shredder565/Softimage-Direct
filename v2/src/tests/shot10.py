import asyncio,collections,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1100,'height':760})
        errs=[]; pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(300); await pg.click('#note')
        for mod in ('Model','Animate','Render'):
            r=await pg.evaluate("""(mod)=>{const out=[];const find=(items,path)=>{for(const it of items){if(!it)continue;if(Array.isArray(it[1]))find(it[1],path?path+' > '+it[0]:it[0]);else out.push([path,it[0],it[1]])}};find(DATA.modules[mod],'');
              const bad=[],live=out.filter(x=>cmd(x[0],x[1]));
              live.forEach(x=>{try{objs=[];setSel([]);tmp=null;T2=null;tool='select';comp='object';closeAll();const a=document.querySelector('#ask');if(a)a.style.display='none';prim('Circle','crvlist',1);const c1=sel;prim('Arc','crvlist',1);sel.pos=[0,3,0];const c2=sel;prim('Cube','polymsh',1);const cube=sel;
                 if(/Curve|Loft|Extrusion|Revolution|Curves To Mesh|Birail/.test(x.join())){setSel([c1,c2]);comp='point';cs.add(1)}else if(/Path|Envelope/.test(x[0])){setSel([cube,c1])}else if(/Bridge/.test(x[1])){comp='polygon';cs.add(0);cs.add(1)}else if(/Slice Between/.test(x[1])){comp='point';cs.add(0);cs.add(2)}
                 else if(/Dissolve|Spin|Split Edge|Extract from Edges|Mark Hard/.test(x[1])){comp='edge';cs.add(0)}else{comp='polygon';cs.add(0)}
                 act(x[0],x[1]);const ok=document.querySelector('#ask');if(ok&&ok.style.display==='block')ok.querySelector('button').click();if(pops.length&&pops[0].firstChild)pops[0].firstChild.click();
                 if(tmp){tmp.pts.push([0,0,0],[1,0,1],[2,0,0]);endDraw()}if(T2)endT2();for(const f of[1,30,60]){frame=f;applyAnim();objs.forEach(o=>{ev(o).forEach(p=>{if(p.some(isNaN))throw new Error('NaN')});if(o.pos.some(isNaN))throw new Error('NaN pos')})}frame=1;draw()}catch(e){bad.push(x.join(' > ')+': '+e.message)}});
              const dim=out.filter(x=>!cmd(x[0],x[1]));return {leaves:out.length,live:live.length,bad,dim:dim.map(x=>x[0]+' > '+x[1]+(x[2]?'':'*'))}}""",mod)
            print(mod,r['leaves'],r['live'],r['bad'][:8]); g=collections.defaultdict(list)
            if mod!='Model' or len(sys.argv)>1:
                for d in r['dim']: a,_,b2=d.rpartition(' > '); g[a].append(b2)
                for k,v in g.items(): print('  ',k,'::',len(v),'|',', '.join(v)[:200])
        print(errs[:5]); await b.close()
asyncio.run(main())
