# Compares AfterImage's new-scene state with the Softimage measurements (defaults.*, anim.*, fcurve.keys lines of softimage-results2.txt).
# Every setting of every measured page is read back through run('GetValue "<path>"') and printed as MATCH or with the difference.
# Each setting also reports its kind: used (AfterImage acts on it), derived (worked out by rule from other settings), stored (recorded only).
import asyncio,re,sys,json
import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from parse15 import lines,blocks
from playwright.async_api import async_playwright
URL='file:///home/claude/afterimage.html'
VERBOSE='-q' not in sys.argv
PAGES={ # measured line -> accessor prefix
 'defaults.Passes.Default_Pass':'Passes.Default_Pass','defaults.Passes.Default_Pass.Main':'Passes.Default_Pass.Main','defaults.Passes.mentalray':'Passes.mentalray',
 'defaults.Passes.HardwareRenderer':'Passes.HardwareRenderer','defaults.PlayControl':'PlayControl','anim.playcontrol':'PlayControl','defaults.Camera':'Camera','defaults.Camera.camera':'Camera.camera',
 'defaults.light':'light','defaults.light.light':'light.light','defaults.Views.ViewA':'Views.ViewA','defaults.Scene_Root':'Scene_Root','defaults.preferences.scripting':'preferences.scripting',
 'defaults.preferences.General':'preferences.General','defaults.preferences.units':'preferences.units','defaults.Sources.Materials.DefaultLib.Scene_Material':'Sources.Materials.DefaultLib.Scene_Material'}
def same(want,got):
    if got is None: return False
    if isinstance(want,bool) or isinstance(got,bool): return want is got
    if isinstance(want,(int,float)) and isinstance(got,(int,float)): return abs(want-got)<=0.00006   # the measurements are rounded to 4 decimals
    return str(want)==str(got)
def fmt(v): return ('True' if v else 'False') if isinstance(v,bool) else (repr(round(v,4)) if isinstance(v,float) else str(v))
async def main():
    L=lines(); tot={}; kinds={}; allok=True
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':900}); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(400); await pg.click('#note')
        # the one input taken from the measured machine: where its project folder is. The seven resolved file names must then follow by rule.
        proj=dict(blocks(L['defaults.Passes.RenderOptions'])[0][0][2])['ResolvedOutputDir'].rsplit('\\',1)[0]
        own=await pg.evaluate("()=>run('GetValue \"Passes.RenderOptions.ResolvedOutputDir\"')")
        await pg.evaluate("p=>run('SetValue \"Project.Path\", \"'+p+'\"')",proj)
        print(f'Project folder set to the measured machine\'s: {proj}  (AfterImage\'s own start value gives "{own}")\n')
        async def read(paths): return await pg.evaluate("ps=>ps.map(p=>{const r=resolve15(p);return r?[run('GetValue \"'+p+'\"'),r.kind]:[null,null]})",paths)
        async def check(test,items):
            nonlocal allok
            got=await read([q for q,_ in items]); ok=0; k={'used':0,'derived':0,'stored':0}
            for (path,want),(g,kind) in zip(items,got):
                if same(want,g):
                    ok+=1; k[kind]+=1; kinds[path]=kind
                    if VERBOSE: print(f'  {path}: MATCH ({fmt(want)}) [{kind}]')
                else: print(f'  {path}: DIFF measured {fmt(want)} ours {"no such setting" if g is None else fmt(g)}')
            tot[test]=(ok,len(items),k); allok&=ok==len(items)
            print(f'{test}: {ok} of {len(items)} settings MATCH  (used {k["used"]}, derived {k["derived"]}, stored-only {k["stored"]})\n')
        for test,r in L.items():
            if test=='fcurve.keys':
                got=await pg.evaluate("""()=>{objs=[];setSel([]);nullIcon();const n=sel.name;[[1,0],[10,5],[20,-2],[30,4]].forEach(([f,v])=>run('SaveKey "'+n+'.kine.local.posx", '+f+', '+v));const s=fcurveKeys15(sel,'pos',0);objs=[];setSel([]);return s}""")
                ok=got.strip()==r.strip(); tot[test]=(int(ok),1,{}); allok&=ok
                print(f'{test}: '+('MATCH' if ok else f'DIFF\n  measured {r}\n  ours     {got}')+'\n'); continue
            bl,_=blocks(r)
            if test=='defaults.Passes.RenderOptions':
                items=[];n=0;seen=False
                for name,v in bl[0][2]:
                    if name=='Renderer': seen=True
                    if not seen: items.append((f'Passes.RenderOptions.Channels.{n//2}.{name}',v)); n+=1
                    else: items.append((f'Passes.RenderOptions.{name}',v))
                await check(test,items)
            elif test=='defaults.camera.prim':
                items=[]
                for pre,title,ps in bl:
                    for m in re.finditer(r'([A-Za-z_]\w*)@([-\d.,e]+?),(?=[A-Za-z]|$)',pre):
                        nums=[float(x) for x in m.group(2).split(',')]
                        items+=[(f'{m.group(1)}.kine.global.{a}{c}',nums[i*3+j]) for i,a in enumerate(('pos','rot','scl')) for j,c in enumerate('xyz')]
                    items+=[(('Camera.camera.' if title=='Camera' else 'light.light.')+n,v) for n,v in ps]
                await check(test,items)
            else:
                await check(test,[(PAGES[test]+'.'+n,v) for n,v in bl[0][2]])
        # ---- behaviour checks: the 'used' settings must really change what AfterImage does
        print('Behaviour checks (settings counted as used):')
        beh=await pg.evaluate("""()=>{const out=[],ok=(n,c,d)=>out.push([n,!!c,d]),v=V.find(q=>q.n==='Camera'),near=(a,b,e)=>Math.abs(a-b)<=(e||1e-6);
          run('SetValue "Project.Path", ""');reset15();objs=[];setSel([]);
          const e=eye15();ok('camera view looks from 0,2,20',near(e[0],0)&&near(e[1],2)&&near(e[2],20),e.map(x=>+x.toFixed(4)).join(','));
          let p=proj(v,1600,900);const c=p.P([0,0,0]);ok('interest 0,0,0 is drawn at the centre of the view',near(c[0],800)&&near(c[1],450),c.join(','));
          // a point at the edge of the 53.638 degree horizontal field, at the interest's depth, must land on the frame edge (frame = 1600 wide in a 1600 x 900 pane)
          const t=Math.tan(53.638/2*Math.PI/180),fr=camFrame15(),q=[0,1,2].map(k=>fr.right[k]*dist*t),pe=p.P(q);ok('field of view 53.638 spans the frame width',near(pe[0],1600,1e-3),pe[0].toFixed(3));
          const pw=proj(v,2000,900).P(q);ok('frame of aspect 1.7778 is fitted inside a wider pane',near(pw[0],1000+900*1.7778/2,1e-3),pw[0].toFixed(3));
          ok('+X is to the right, +Y up',p.P([1,0,0])[0]>800&&p.P([0,1,0])[1]<450,'');
          const ax=d=>fr.e.map(x=>x*(dist-d));ok('near 0.1 and far 32768 clip along the view axis',p.P(ax(0.05))===null&&p.P(ax(0.2))!==null&&p.P(ax(33000))===null&&p.P(ax(32000))!==null,'');
          const r0=ray(v,v.c.clientWidth/2,v.c.clientHeight/2);ok('pick ray through the view centre starts at the camera and passes the interest',near(Math.hypot(...[0,1,2].map(k=>r0.o[k]+r0.d[k]*dist)),0,1e-6),'');
          run('SetValue "Camera.camera.focal", 50');const f2=run('GetValue "Camera.camera.fov"');ok('focal 50 gives fov 2 atan(35.3887/100)',near(f2,2*Math.atan(35.3887/100)*180/Math.PI,1e-6),f2.toFixed(4));
          const pe2=proj(v,1600,900).P(q);ok('a longer lens magnifies the view',pe2[0]>1600,pe2[0].toFixed(1));reset15();
          run('SetValue "Camera.kine.global.posx", 20');run('SetValue "Camera.kine.global.posz", 0');const rr=camRot15();ok('camera moved to 20,2,0 turns to face the interest (rotation Y 90)',near(rr[1],90,1e-6)&&near(rr[0],-5.7106,1e-4),rr.map(x=>+x.toFixed(4)).join(','));reset15();
          // light: a face whose normal points at the light is fully lit; one square-on to it gets only the ambient level
          const L=lightAt15([0,0,0]);ok('default infinite light shines from the 1,1,1 direction',near(L.d[0],0.57735,1e-4)&&near(L.d[1],0.57735,1e-4)&&near(L.d[2],0.57735,1e-4),L.d.map(x=>+x.toFixed(4)).join(','));
          prim('Cube','polymsh',1);const px=(W,H,o)=>{const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');renderTo(g,W,H,pass(),o);return[...g.getImageData(W/2|0,H/2|0,1,1).data]};
          const a0=px(320,180,{pr:1});run('SetValue "light.light.DiffuseContribution", False');const a1=px(320,180,{pr:1});ok('turning the light\\'s diffuse off darkens the render to the ambient level',a1[0]<a0[0]&&near(a1[0],Math.round(154*SC.amb),1.01),a0[0]+' -> '+a1[0]);reset15();
          run('SetValue "light.kine.local.roty", 215.2644');const a2=px(320,180,{pr:1});run('SetValue "light.kine.local.roty", 125.2644');const a3=px(320,180,{pr:1});ok('turning the light changes the shading',a3[0]!==a2[0]||a3[0]!==a0[0],a0[0]+' / '+a2[0]+' / '+a3[0]);reset15();
          // render size, pass override, file name
          renderView('one');let cv=document.querySelector('#rv canvas');ok('render picture is 1920 x 1080',cv.width===1920&&cv.height===1080,cv.width+'x'+cv.height);
          run('SetValue "Passes.RenderOptions.ImageWidth", 960');cv=(renderView('one'),document.querySelector('#rv canvas'));ok('ImageWidth 960 with the aspect locked gives 960 x 540',cv.width===960&&cv.height===540,cv.width+'x'+cv.height);
          run('SetValue "Passes.Default_Pass.ImageFormatOverride", True');run('SetValue "Passes.Default_Pass.ImageLockAspectRatio", False');run('SetValue "Passes.Default_Pass.ImageWidth", 400');run('SetValue "Passes.Default_Pass.ImageHeight", 300');cv=(renderView('one'),document.querySelector('#rv canvas'));ok('pass override renders 400 x 300',cv.width===400&&cv.height===300,cv.width+'x'+cv.height);
          document.querySelector('#rv').style.display='none';reset15();
          run('SetValue "Passes.RenderOptions.FramePadding", 4');setFrame(7);ok('saved picture name follows Filename, FramePadding and Format',picName15(pass())==='Default_Pass_Main.0007.pic',picName15(pass()));setFrame(1);reset15();
          const img={width:2,height:1,data:[10,20,30,40,50,60,70,80]},pb=picBytes15(img,1,true);ok('.pic bytes: magic, PICT, size, two channel packets, pixels',pb[0]===0x53&&pb[1]===0x80&&pb[2]===0xF6&&pb[3]===0x34&&String.fromCharCode(...pb.slice(88,92))==='PICT'&&pb[93]===2&&pb[95]===1&&pb.length===112+8&&[...pb.slice(112)].join()==='10,20,30,50,60,70,40,80',[...pb.slice(104)].join(' '));
          // playback
          play(true);const t30=S15.tick;play(false);run('SetValue "PlayControl.Rate", 24');play(true);const t24=S15.tick;play(false);ok('playback tick follows Rate (30 then 24 frames a second)',near(t30,1000/30)&&near(t24,1000/24),t30.toFixed(2)+' ms, '+t24.toFixed(2)+' ms');
          run('SetValue "PlayControl.In", 10');run('SetValue "PlayControl.Out", 20');ok('In and Out drive the playback range',range().join()==='10,20',range().join());run('SetValue "PlayControl.Loop", True');ok('Loop drives the loop switch',loop===true,'');
          run('SetValue "PlayControl.Current", 15');ok('Current moves the time',frame===15,String(frame));reset15();setFrame(1);ok('new scene: loop off, range 1 to 100',loop===false&&range().join()==='1,100','');
          run('SetValue "preferences.General.undo", 3');undoS=[];for(let i=0;i<9;i++)snap();ok('undo levels follow the preference',undoS.length===3,String(undoS.length));reset15();undoS=[];
          const sv=run('SetValue "Passes.mentalray.FGRays", 300');ok('a stored-only setting is kept and read back',run('GetValue "Passes.mentalray.FGRays"')===300&&kind15('Passes.mentalray.FGRays')==='stored','');
          ok('a derived setting refuses to be set',run('SetValue "Passes.RenderOptions.ResolvedOutputDir", "x"')===false,'');reset15();objs=[];setSel([]);
          return out}""")
        bad=[x for x in beh if not x[1]]
        for n,o,d in beh: print(f'  {"OK  " if o else "FAIL"} {n}'+(f'  [{d}]' if d else ''))
        # ---- pages: every row must carry its kind, and the stored-only ones must be marked
        pg_chk=await pg.evaluate("""()=>{const out=[];for(const[nm,fn]of[['Scene Options',sceneOptions15],['Pass Options',passOptions15],['Renderer Options',rendererOptions15]]){fn();const b=document.querySelector('#opt15'),rows=[...b.querySelectorAll('.r15')],st=rows.filter(r=>r.dataset.kind==='stored');
          out.push([nm,rows.length,rows.filter(r=>r.dataset.kind==='used').length,rows.filter(r=>r.dataset.kind==='derived').length,st.length,st.every(r=>/recorded only/.test(r.textContent)&&getComputedStyle(r.querySelector('label')).fontStyle==='italic')])}document.querySelector('#opt15').style.display='none';return out}""")
        print('\nSettings pages (rows shown: works / computed / recorded only; every recorded-only row in italics and labelled):')
        for nm,n,u,d,s,m in pg_chk: print(f'  {nm}: {n} rows = {u} work + {d} computed + {s} recorded only; marking {"OK" if m else "MISSING"}')
        await b.close()
    print('\nTotals per measured line:')
    for t,(ok,n,k) in tot.items(): print(f'  {t}: {ok}/{n}'+(f'  used {k["used"]}, derived {k["derived"]}, stored-only {k["stored"]}' if k else ''))
    S=sum(v[0] for v in tot.values()); N=sum(v[1] for v in tot.values())
    c={x:sum(1 for v in kinds.values() if v==x) for x in('used','derived','stored')}
    print(f'\nALL: {S} of {N} measured values MATCH across {len(tot)} lines.')
    print(f'Distinct settings matched (a page measured twice counted once): {len(kinds)} = {c["used"]} used + {c["derived"]} derived by rule + {c["stored"]} stored-only (recorded, nothing in AfterImage acts on them).')
    print(f'Behaviour checks: {len(beh)-len(bad)} of {len(beh)} OK. Page errors: {errs[:3]}')
asyncio.run(main())
