import asyncio,sys,json
from playwright.async_api import async_playwright
P=json.load(open('/home/claude/preview-src/cmp30/panels.json'))['panels']
jobs=[]
def leaves(items,path):
    for it in items:
        if it==0: continue
        if isinstance(it,list): leaves(it[1],path+' > '+it[0])
        else: jobs.append([path,it])
for pn,p in P.items():
    if pn=='Toolbar.Model': continue
    for c in p['controls']:
        if 'menu' in c: leaves(c['menu'],pn+'/'+c['name'])
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch(); pg=await b.new_page()
        await pg.goto('file:///home/claude/afterimage.html'); await pg.wait_for_timeout(300); await pg.click('#note')
        r=await pg.evaluate("""(jobs)=>{const paths=[];const walk=(items,p)=>{(items||[]).forEach(it=>{if(it&&Array.isArray(it[1])){paths.push(p+' > '+it[0]);walk(it[1],p+' > '+it[0])}})};
          for(const [m,items] of Object.entries(DATA.modules)){items.forEach(s=>{if(s&&Array.isArray(s[1])){paths.push(s[0]);walk(s[1],s[0])}})}
          DATA.main.forEach(([k,items])=>{paths.push(k);walk(items,k)});
          const extra=['Select','Transform','Edit','Snap','Constrain','Animation','Playback','View','Display','File','Window','Help'];
          const bad=new Set([...extra,...paths].filter(p=>{try{return !!cmd(p,'Zzqx Nonsense')}catch(e){return false}}));const out=[];for(const [path,label] of jobs){const hits=[];for(const p of [...extra,...paths].filter(p=>!bad.has(p))){try{if(cmd(p,label))hits.push(p)}catch(e){}}out.push([path,label,hits.slice(0,4)])}return out}""",jobs)
        for x in r: print(x[0],'|',x[1],'|',x[2])
        await b.close()
asyncio.run(main())
