# Compares AfterImage with the Softimage measurements for the cns2.* lines (softimage-results3.txt).
# Every reported stage of a line (applied / moved / turned / scaled, frames, ...) is checked: 9 numbers each, positions and scalings within 0.001,
# angles within 0.001 degrees after wrapping to 360 (the two different-looking Euler triples of one rotation are NOT treated as equal).
import asyncio, re, sys
from playwright.async_api import async_playwright
RES='/home/claude/preview-src/golden/softimage-results3.txt'
URL='file:///home/claude/work/a18/afterimage.html'
DRV={"Position":"cube","Orientation":"cube","Direction":"cube","Pose":"cube","Distance":"cube","Scaling":"cube","Symmetry":"cube","Path":"arc","Surface":"grid",
     "TwoPoints":"cube,cube1","ThreePoints":"cube,cube1,cube2","ObjectToCluster":"cube.pnt[0]"}
SETUP = """window.movePoints18=(o,ids,dw)=>{const dl=toLocal(o,dw);ids.forEach(i=>{o.v[i]=o.v[i].map((x,k)=>x+dl[k])});if(typeof dirty==='function')dirty(o)};
window.S18=()=>{objs=[];setSel([]);frame=1;
 const mk=(n,k,pos,rot,scl)=>{prim(n,k,1);const o=sel;if(pos)o.pos=pos;if(rot)o.rot=rot;if(scl)o.scl=scl;return o};
 mk('Sphere','polymsh',[1,2,3],[10,20,30]);mk('Cube','polymsh',[5,1,-2],[0,45,0],[1,2,1]);mk('Cube','polymsh',[-3,4,2]);mk('Cube','polymsh',[0,-2,6]);mk('Arc','crvlist');mk('Grid','surfmsh');
 const b=[...document.querySelectorAll('#right button')].find(x=>x.textContent==='CnsComp');if(b&&b.classList.contains('on'))b.click();
 const g=n=>objs.find(o=>o.name===n),out={},st=l=>{applyCns();const s=g('sphere');out[l]=[...s.pos,...s.rot,...s.scl]};return{g,out,st,s:g('sphere'),c:()=>g('sphere').cns[0]}}"""
def js_for(n):
    m=re.match(r'cns2\.(\w+)\.comp(True|False)\.drivermoved$',n)
    if m:
        c,comp=m.groups()
        return f"""()=>{{const E=S18();run('ApplyCns "{c}", "sphere", "{DRV[c]}", {comp}');E.st('applied');const cb=E.g('cube');
          cb.pos=[2,3,1];E.st('moved');cb.rot=[20,-30,70];E.st('turned');cb.scl=[2,1,3];E.st('scaled');E.out.cube=[...cb.pos,...cb.rot,...cb.scl];return E.out}}"""
    m=re.match(r'cns2\.Direction\.startrot(\d)$',n)
    if m:
        rot=["0,0,0","10,20,30","170,10,170","0,0,90"][int(m[1])]
        return f"""()=>{{const E=S18();E.s.rot=near13([{rot}],E.s.rot);run('ApplyCns "Direction", "sphere", "cube", False');E.st('applied');const cb=E.g('cube');
          cb.pos=[-4,6,1];E.st('moved1');cb.pos=[1,2,9];E.st('moved2');cb.pos=[5,1,-2];E.st('back');return E.out}}"""
    m=re.match(r'cns2\.Pose\.scl(\d)$',n)
    if m:
        sr,ss,cr,csc=[("10,20,30","1,1,1","0,45,0","3,2,0.5"),("0,0,0","1,2,3","0,0,0","1,1,1"),("0,0,0","1,2,3","0,0,0","2,4,0.5"),("0,0,90","1,2,3","0,0,0","1,1,1"),("10,20,30","1,2,3","40,50,60","3,2,0.5")][int(m[1])]
        return f"""()=>{{const E=S18();E.s.rot=[{sr}];E.s.scl=[{ss}];const cb=E.g('cube');cb.rot=[{cr}];cb.scl=[{csc}];run('ApplyCns "Pose", "sphere", "cube", True');E.st('');return E.out}}"""
    m=re.match(r'cns2\.TwoPoints\.case(\d)$',n)
    if m:
        a,b,c,d,p=[("0,0,0","1,1,1","0,0,0","1,1,1",50),("0,0,0","1,2,1","0,0,0","1,1,1",50),("30,0,0","1,2,1","0,0,0","1,1,1",50),("0,0,60","3,1,1","0,0,0","1,1,1",50),
                   ("0,0,0","1,1,1","0,0,0","1,2,1",50),("0,45,0","1,2,1","0,0,0","1,1,1",25),("0,45,0","1,2,1","0,0,0","1,1,1",100)][int(m[1])]
        return f"""()=>{{const E=S18();const c0=E.g('cube'),c1=E.g('cube1');c0.rot=[{a}];c0.scl=[{b}];c1.rot=[{c}];c1.scl=[{d}];run('ApplyCns "TwoPoints", "sphere", "cube,cube1", False');E.c().perc={p};E.st('');return E.out}}"""
    m=re.match(r'cns2\.TwoPoints\.euler(\d)$',n)
    if m:
        rot=["0,0,0","170,10,170","-170,-20,140","0,100,0"][int(m[1])]
        # Softimage's Rotate with absolute values stores the rotation read back from the matrix (the 'before' stage shows which triple)
        return f"""()=>{{const E=S18();E.s.rot=near13([{rot}],E.s.rot);E.st('before');run('ApplyCns "TwoPoints", "sphere", "cube,cube1", False');E.st('after');return E.out}}"""
    m=re.match(r'cns2\.Trajectory\.frame(-?[\d.]+)$',n)
    if m:
        return f"""()=>{{const E=S18();run('ApplyCns "Trajectory", "sphere", "arc", False');frame={m[1]};E.st('');return E.out}}"""
    if n=='cns2.Trajectory.start5':
        return """()=>{const E=S18();run('ApplyCns "Trajectory", "sphere", "arc", False');E.c().startframe=5;for(const k of[1,5,6,10,25]){frame=k;E.st(String(k))}return E.out}"""
    if n=='cns2.Trajectory.circle':
        return """()=>{const E=S18();prim('Circle','crvlist',1);run('ApplyCns "Trajectory", "sphere", "circle", False');for(const k of[0,1,2,7,8,9,20]){frame=k;E.st(String(k))}return E.out}"""
    m=re.match(r'cns2\.Surface\.u([\d.]+)\.v([\d.]+)$',n)
    if m:
        return f"""()=>{{const E=S18();const gr=E.g('grid');gr.pos=[0,1,0];gr.rot=[30,0,0];run('ApplyCns "Surface", "sphere", "grid", False');E.c().posu={m[1]};E.c().posv={m[2]};E.st('');return E.out}}"""
    if n=='cns2.Surface.tangent':
        return """()=>{const E=S18();run('ApplyCns "Surface", "sphere", "grid", False');E.c().tangent=true;E.st('tangent');E.c().pointalongpathnrm=true;E.st('normal');return E.out}"""
    if n=='cns2.ObjectToCluster.pnt015':
        return """()=>{const E=S18();run('ApplyCns "ObjectToCluster", "sphere", "cube.pnt[0,1,5]", False');E.st('applied');run('ApplyOp "Twist", "cube"');E.st('twisted');
          const cb=E.g('cube');if(typeof movePoints18==='function')movePoints18(cb,[0],[0,-3,0]);E.st('pointmoved');return E.out}"""
    m=re.match(r'cns2\.BoundingPlane\.case(\d)$',n)
    if m:
        sr,cr=[("0,0,0","0,45,0"),("10,20,30","0,45,0"),("45,0,0","0,0,0"),("10,20,30","0,0,30")][int(m[1])]
        return f"""()=>{{const E=S18();E.s.rot=[{sr}];E.g('cube').rot=[{cr}];run('ApplyCns "BoundingPlane", "sphere", "cube", False');E.st('');return E.out}}"""
    if n=='cns2.ParentPose.what':
        return """()=>{const E=S18();run('ApplyCns "ParentPose", "sphere", "cube", False');E.out.count=[(E.s.cns||[]).length];E.g('cube').pos=[2,3,1];E.st('aftermove');return E.out}"""
    return None
def parse(r):
    st={}
    for lab,v in re.findall(r'(?:(\S+):)?(?:sphere|cube)@([-\d.,]+)',r):
        st[lab]=[float(x) for x in v.strip(',').split(',')[:9]]
    return st
def angdiff(a,b):
    d=(a-b)%360; return min(d,360-d)
async def main():
    lines=[l.rstrip('\n').split('\t',1) for l in open(RES) if l.startswith('cns2.')]
    only=sys.argv[1] if len(sys.argv)>1 else ''
    ok=bad=0; stages_ok=stages=0
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(400); await pg.click('#note'); await pg.evaluate(SETUP)
        for n,r in lines:
            if only and only not in n: continue
            js=js_for(n); want=parse(r)
            if n=='cns2.ParentPose.what': want={'aftermove':want['aftermove'],'count':[1]}
            try: got=await pg.evaluate(js)
            except Exception as e: print(f'{n}: ERROR {e}'); bad+=1; continue
            diffs=[]
            for lab,w in want.items():
                g=got.get(lab)
                stages+=1
                if g is None: diffs.append(f'{lab}: missing'); continue
                d=[angdiff(g[i],w[i]) if (i in (3,4,5) and len(w)==9) else abs(g[i]-w[i]) for i in range(len(w))]
                if max(d)<=0.001: stages_ok+=1
                else: diffs.append(f'{lab or "result"}: want {w} got {[round(x,4) for x in g]}')
            if not diffs: print(f'{n}: MATCH ({len(want)} stage(s))'); ok+=1
            else: print(f'{n}: DIFF '+' | '.join(diffs)); bad+=1
        print('page errors:',errs[:5]); await b.close()
    print(f'TOTAL lines match={ok} different={bad}; stages match={stages_ok}/{stages}')
asyncio.run(main())
