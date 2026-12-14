import asyncio,re,json,sys
from playwright.async_api import async_playwright
RES='/home/claude/preview-src/golden/softimage-results3.txt'
TESTS='/home/claude/probe/tests3.txt'
HTML='file:///home/claude/work/a20/afterimage.html'
lines=[l.rstrip('\n') for l in open(RES) if l.startswith(('xform.','xformcomp.'))]
blocks={b.split('\n',1)[0].strip():b for b in open(TESTS,newline='').read().replace('\r','').split("'=== ")[1:]}
def script(name):
    """turn the VBScript test body into a list of steps for the page"""
    steps=[]
    for ln in blocks[name].split('\n')[1:]:
        ln=ln.strip()
        if not ln or ln.startswith(('Function','End Function','Dim')):continue
        for part in [p.strip() for p in re.split(r'\s:\s',ln)]:
            if part.startswith('NewScene'):steps.append(['new'])
            elif part.startswith('Set '):
                m=re.match(r'Set (\w+) = (\w+)\((.*)\)$',part);steps.append(['setvar',m.group(1),m.group(2)+' '+m.group(3)])
            elif part.startswith('T ='):steps.append(['out',part])
            else:steps.append(['run',part])
    return steps
JS=r"""(steps)=>{const vars={},out=[];const r4=x=>{const v=Math.round(x*1e4)/1e4;return Object.is(v,-0)?0:v};
 for(const s of steps){if(s[0]==='new'){objs=[];setSel([]);continue}
  if(s[0]==='setvar'){const n=objs.length;run(s[2]);vars[s[1]]=objs[n];continue}
  if(s[0]==='run'){run(s[1]);continue}
  const t=s[1];const re=/"([^"]*)"|(POS|LPOS|GEO)\((\w+)\)/g;let m;while((m=re.exec(t))){if(m[1]!=null){out.push(['lbl',m[1]]);continue}const o=vars[m[3]];
   if(m[2]==='GEO')out.push(['geo',ev(o).map(p=>p.map(r4)),o.f]);else{const x=xf20(o);out.push([m[2],(m[2]==='POS'?x.g:x.l).map(r4)])}}}
 return out}"""
def parse_meas(res):
    if res.startswith('polymsh'):
        P=[[float(x) for x in q.split(',')] for q in re.search(r'P=(\S*)',res).group(1).split(';') if q]
        return ('geo',P)
    st={}
    for lab,body in re.findall(r'(\w+):(\S+@[^ ]*, local@[^ ]*,)',res):
        g=[float(x) for x in body.split(' local@')[0].split('@')[1].strip(',').split(',')]
        l=[float(x) for x in body.split(' local@')[1].strip(',').split(',')]
        st[lab]=(g,l)
    return ('xf',st)
def angd(a,b):
    d=(a-b)%360;return min(d,360-d)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':1400,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(HTML);await pg.wait_for_timeout(400);await pg.click('#note')
        ok=0;tot=0
        for l in lines:
            name,res=l.split('\t',1);tot+=1
            if res.startswith('ERROR'):print('SKIP',name);continue
            out=await pg.evaluate(JS,script(name))
            kind,meas=parse_meas(res);diffs=[]
            if kind=='geo':
                g=[o for o in out if o[0]=='geo'][0];P=g[1]
                if len(P)!=len(meas):diffs.append(f'pts {len(P)} vs {len(meas)}')
                for i,(a,c) in enumerate(zip(P,meas)):
                    if max(abs(x-y) for x,y in zip(a,c))>1e-3:diffs.append(f'p{i} ours {a} meas {c}')
            else:
                lab=None;ours={}
                for o in out:
                    if o[0]=='lbl':lab=o[1].strip().strip(':').strip()
                    elif o[0]=='POS':ours.setdefault(lab,{})['g']=o[1]
                    elif o[0]=='LPOS':ours.setdefault(lab,{})['l']=o[1]
                for st,(g,lo) in meas.items():
                    for key,mv in (('g',g),('l',lo)):
                        ov=ours.get(st,{}).get(key)
                        if ov is None:diffs.append(f'{st} {key} missing');continue
                        bad=[k for k in range(9) if (angd(ov[k],mv[k]) if 3<=k<6 else abs(ov[k]-mv[k]))>1e-3]
                        if bad:diffs.append(f'{st} {"global" if key=="g" else "local"} ours {ov} meas {mv}')
            if diffs:print('DIFF',name,*diffs[:4],sep='\n   ')
            else:print('MATCH',name);ok+=1
        print(f'TOTAL {ok}/{tot} match');print('page errors',errs[:3]);await b.close()
asyncio.run(main())
