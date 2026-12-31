# Compares AfterImage with the Softimage measurements for the cns.*, fcurve.* and ik.* lines.
import asyncio, re, sys, json
from playwright.async_api import async_playwright
RES='/home/claude/preview-src/golden/softimage-results.txt'
URL='file:///home/claude/work/a13/afterimage.html'
CNS={"Position":"cube","Orientation":"cube","Direction":"cube","Pose":"cube","Distance":"cube","Scaling":"cube","Symmetry":"cube","Path":"arc","Curve":"arc","Surface":"grid",
     "TwoPoints":"cube,cube1","ThreePoints":"cube,cube1,cube2","NPoints":"cube,cube1,cube2","ObjectToCluster":"cube.pnt[0]","BoundingVolume":"cube","BoundingPlane":"cube","Trajectory":"arc","ParentPose":"cube"}
# the scene of gen.py; compensation is set with the CnsComp button, then the same ApplyCns line is run without its last argument
JS_CNS = """([c,drv,comp])=>{objs=[];setSel([]);
 const mk=(n,k,pos,rot,scl)=>{prim(n,k,1);const o=sel;if(pos)o.pos=pos;if(rot)o.rot=rot;if(scl)o.scl=scl;return o};
 const s=mk('Sphere','polymsh',[1,2,3],[10,20,30]);mk('Cube','polymsh',[5,1,-2],[0,45,0],[1,2,1]);mk('Cube','polymsh',[-3,4,2]);mk('Cube','polymsh',[0,-2,6]);mk('Arc','crvlist');mk('Grid','surfmsh');
 const names=objs.map(o=>o.name).join(' ');
 const b=[...document.querySelectorAll('#right button')].find(x=>x.textContent==='CnsComp');if(b.classList.contains('on')!==comp)b.click();
 run('ApplyCns "'+c+'", "sphere", "'+drv+'"');if(typeof applyAnim==='function')applyAnim();applyCns();
 if(b.classList.contains('on'))b.click();
 return {names,vals:[...s.pos,...s.rot,...s.scl],n:(s.cns||[]).length}}"""
JS_FC = """([interp,extrap,frames])=>{const T=[1,10,20,30],Y=[0,5,-2,4],kind=[0,'constant','linear',undefined][interp],ext=[0,'constant','gradient','cycle','relcycle'][extrap];return frames.map(f=>fcEval(T,Y,f,kind,ext))}"""
JS_IK = """()=>{objs=[];setSel([]);run('Create2DSkeleton 0, 0, 0, 4, 0, 0, 0, 0, 1, 4');run('AppendBone "eff", 8, 0, 0');
 const out=[];const walk=o=>{out.push([o.name,...o.pos,...o.rot,...o.scl]);objs.filter(q=>q.parent===o.name).forEach(walk)};objs.filter(o=>!o.parent).forEach(walk);return out}"""
def angdiff(a,b):
    d=(a-b)%360
    return min(d,360-d)
async def main():
    lines={}
    for l in open(RES):
        if '\t' in l:
            n,r=l.rstrip('\n').split('\t',1)
            if re.match(r'(cns|fcurve|ik)\.',n): lines[n]=r
    ok=bad=skip=0
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(400); await pg.click('#note')
        for n,r in lines.items():
            if r.startswith('ERROR'):
                print(f'{n}: SKIP (Softimage refused: {r})'); skip+=1; continue
            if n.startswith('cns.'):
                _,c,cm=n.split('.'); want=[float(x) for x in r.split('@')[1].split(' ')[0].strip(',').split(',')[:9]]
                got=await pg.evaluate(JS_CNS,[c,CNS[c],cm=='compTrue']); g=got['vals']
                d=[abs(g[i]-want[i]) if i not in (3,4,5) else angdiff(g[i],want[i]) for i in range(9)]
                if max(d)<=0.001: print(f'{n}: MATCH'); ok+=1
                else: print(f'{n}: DIFF want {want} got {[round(x,4) for x in g]}'); bad+=1
            elif n.startswith('fcurve.'):
                m=re.match(r'fcurve\.interp(\d)\.extrap(\d)',n); pairs=[x.split(':') for x in r.split()]
                fr=[float(a) for a,_ in pairs]; want=[float(v) for _,v in pairs]
                got=await pg.evaluate(JS_FC,[int(m[1]),int(m[2]),fr])
                df=[(fr[i],want[i],round(got[i],4)) for i in range(len(fr)) if abs(got[i]-want[i])>0.001]
                if not df: print(f'{n}: MATCH'); ok+=1
                else: print(f'{n}: DIFF (frame, want, got) {df}'); bad+=1
            elif n=='ik.chain2':
                want=[(x.split('@')[0],[float(v) for v in x.split('@')[1].strip(',').split(',')]) for x in r.split()]
                got=await pg.evaluate(JS_IK)
                same=len(got)==len(want) and all(g[0]==w[0] and max(abs(a-b) for a,b in zip(g[1:],w[1]))<=0.001 for g,w in zip(got,want))
                if same: print(f'{n}: MATCH'); ok+=1
                else: print(f'{n}: DIFF want {want} got {got}'); bad+=1
        print('page errors:',errs[:5]); await b.close()
    print(f'TOTAL match={ok} different={bad} skipped(ERROR lines)={skip}')
asyncio.run(main())
