# Consistency check for constraints on parented objects (NOT a Softimage match: there is no measurement of this case).
# Every cns.* test of compare13 and every cns2.* test of compare18 is run four times:
#   base  - the scene as measured (nothing parented)
#   obj   - the sphere (constrained object) is a child of a null turned 25,-40,60 and scaled 1.5,0.7,2
#   drv   - every driver (cube, cube1, cube2, arc, grid) is a child of that null
#   both  - the sphere under that null, the drivers under a second null (turned -70,15,110, scaled 0.6,1.8,1.2)
# Parenting keeps every object where it is; all later settings in the tests are made as GLOBAL values (as the Softimage scripts do with
# siAbsolute, siGlobal). The sphere's GLOBAL transform at every stage must equal the base run: position and scaling within 0.001, rotation within
# 0.01 degrees (compared as rotation matrices, so equal rotations written as different angle triples count as equal).
import asyncio, re, sys, math
from playwright.async_api import async_playwright
src18=open('/home/claude/preview-src/cmp25/compare18.py').read(); exec(src18[:src18.index('def parse')])
src13=open('/home/claude/preview-src/cmp25/compare13.py').read(); exec(src13[src13.index('CNS='):src13.index('# the scene of gen.py')])
URL=sys.argv[2] if len(sys.argv)>2 else 'file:///home/claude/afterimage.html'
SETUP25 = """window.SETG=(o,k,v)=>{if(k==='pos')setG20(o,{pos:v});else if(k==='rot')setG20(o,{M:R20(v)});else setG20(o,{scl:v})};
window.movePoints18=(o,ids,dw)=>{const UW=unworld20(o),a=UW([0,0,0]),b=UW(dw),dl=b.map((x,k)=>x-a[k]);ids.forEach(i=>{o.v[i]=o.v[i].map((x,k)=>x+dl[k])});if(typeof dirty==='function')dirty(o)};
window.S25=(variant)=>{objs=[];setSel([]);frame=1;
 const mk=(n,k,pos,rot,scl)=>{prim(n,k,1);const o=sel;if(pos)o.pos=pos;if(rot)o.rot=rot;if(scl)o.scl=scl;return o};
 mk('Sphere','polymsh',[1,2,3],[10,20,30]);mk('Cube','polymsh',[5,1,-2],[0,45,0],[1,2,1]);mk('Cube','polymsh',[-3,4,2]);mk('Cube','polymsh',[0,-2,6]);mk('Arc','crvlist');mk('Grid','surfmsh');
 const g=n=>objs.find(o=>o.name===n);
 if(variant!=='base'){const P1=mkNode13('par','null',[1,-2,0.5],[25,-40,60],null,cross13(.5));P1.scl=[1.5,0.7,2];const P2=mkNode13('par','null',[-2,1,3],[-70,15,110],null,cross13(.5));P2.scl=[0.6,1.8,1.2];
  if(variant==='obj'||variant==='both')parent20(g('sphere'),P1);
  if(variant==='drv'||variant==='both')['cube','cube1','cube2','arc','grid'].forEach(n=>parent20(g(n),variant==='both'?P2:P1))}
 const b=[...document.querySelectorAll('#right button')].find(x=>x.textContent==='CnsComp');if(b&&b.classList.contains('on'))b.click();
 const out={},s=g('sphere'),st=l=>{applyCns();const G=gx20(s);out[l]=[...G.pos,...G.M[0],...G.M[1],...G.M[2],...G.scl,s.parent?1:0]};return{g,out,st,s,c:()=>g('sphere').cns[0]}}"""
def js13(c,comp,V):
    return f"""()=>{{const E=S25('{V}');const b=[...document.querySelectorAll('#right button')].find(x=>x.textContent==='CnsComp');if(b.classList.contains('on')!=={str(comp).lower()})b.click();
      run('ApplyCns "{c}", "sphere", "{CNS[c]}"');if(typeof applyAnim==='function')applyAnim();E.st('r');if(b.classList.contains('on'))b.click();E.out.n=[(E.s.cns||[]).length];return E.out}}"""
def js18(n,V):
    j=js_for(n)
    if j is None: return None
    j=j.replace('S18()',f"S25('{V}')").replace('E.out.cube=[...cb.pos,...cb.rot,...cb.scl];','')
    j=re.sub(r"((?:E\.g\('\w+'\)|E\.s|cb|c0|c1|gr))\.(pos|rot|scl)=(near13\(\[[^\]]*\],E\.s\.rot\)|\[[^\]]*\])",lambda m:f"SETG({m[1]},'{m[2]}',{m[3]})",j)
    return j
def close(a,b):
    if len(a)!=len(b): return False, 'length'
    if len(a)<16: return max(abs(x-y) for x,y in zip(a,b))<=1e-3, ''
    dp=max(abs(a[i]-b[i]) for i in (0,1,2)); ds=max(abs(a[i]-b[i]) for i in (12,13,14))
    A=[a[3:6],a[6:9],a[9:12]]; B=[b[3:6],b[6:9],b[9:12]]
    tr=sum(A[i][k]*B[i][k] for i in range(3) for k in range(3)); ang=math.degrees(math.acos(max(-1,min(1,(tr-1)/2))))
    return dp<=1e-3 and ds<=1e-3 and ang<=0.01, f'dpos={dp:.2g} dscl={ds:.2g} dang={ang:.2g}deg'
async def main():
    names=[]
    for l in open('/home/claude/preview-src/golden/softimage-results.txt'):
        n,r=(l.rstrip('\n').split('\t',1)+[''])[:2]
        if n.startswith('cns.') and not r.startswith('ERROR'): names.append(n)
    for l in open('/home/claude/preview-src/golden/softimage-results3.txt'):
        n=l.split('\t',1)[0]
        if n.startswith('cns2.'): names.append(n)
    only=sys.argv[1] if len(sys.argv)>1 else ''
    tot={'obj':[0,0],'drv':[0,0],'both':[0,0]}
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(400); await pg.click('#note'); await pg.evaluate(SETUP); await pg.evaluate(SETUP25)
        for n in names:
            if only and only not in n: continue
            def mk(V):
                if n.startswith('cns.'):
                    _,c,cm=n.split('.'); return js13(c,cm=='compTrue',V)
                return js18(n,V)
            if mk('base') is None: print(n,'no script'); continue
            try: base=await pg.evaluate(mk('base'))
            except Exception as e: print(n,'ERROR',e); continue
            line=[]
            for V in ('obj','drv','both'):
                got=await pg.evaluate(mk(V)); bad=[]
                for lab,w in base.items():
                    g=got.get(lab)
                    if g is None: bad.append(f'{lab}: missing'); continue
                    if lab not in ('n','count') and len(w)>15: w=w[:15]; par=g[15]; g=g[:15]
                    ok,info=close(w,g)
                    if not ok: bad.append(f'{lab}: {info} base={[round(x,4) for x in w]} got={[round(x,4) for x in g]}')
                tot[V][1]+=1
                if not bad: tot[V][0]+=1; line.append(f'{V}:same')
                else: line.append(f'{V}:DIFF['+' | '.join(bad)+']')
            print(n,' '.join(line))
        print('page errors:',errs[:5]); await b.close()
    print('TOTAL consistent: '+', '.join(f'{k} {v[0]}/{v[1]}' for k,v in tot.items()))
asyncio.run(main())
