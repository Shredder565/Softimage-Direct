# compare56.py: the k54.* measurements (golden/softimage-results22.txt) replayed in AfterImage. Default build: $AI_OUT or /home/claude/afterimage.html
import asyncio, os, re, sys
from playwright.async_api import async_playwright
HTML = 'file://' + os.environ.get('AI_OUT', '/home/claude/afterimage.html')
M = dict(l.rstrip('\n').split('\t', 1) for l in open('/home/claude/preview-src/golden/softimage-results22.txt') if l.startswith('k54.'))
LIB = "(()=>' lib=DefaultLib['+E54.lib().map(m=>m.name+':'+E54.users(m).length+',').join('')+']')()"
MAT = "(o=>' mat='+o.name+':'+E41.matInfo(o).name+' usedby='+E41.matInfo(o).usedby+' shader='+E41.matInfo(o).shader)"
CASES = {
 'k54.mat.lib.unassign': ("objs=[];setSel([]);prim('Cube','polymsh',1);let s=' start:'+%s;setSel([objs[0]]);E41.newMat([objs[0]],'phong');s+=' applied:'+%s;E41.unassignMat([objs[0]]);s+=' unassigned:'+%s;"
                          "E41.newMat([objs[0]],'lambert');s+=' again:'+%s+%s(objs[0]);s" % (LIB, LIB, LIB, LIB, MAT)),
 'k54.mat.rename': ("objs=[];setSel([]);prim('Cube','polymsh',1);prim('Sphere','polymsh',1);E41.newMat([objs[0]],'phong');E41.assignMat(objs[0],[objs[1]]);let s=' before:'+%s;"
                    "E54.renameMat('Material','Shiny');s+=' after:'+%s+%s(objs[0])+%s(objs[1]);s" % (LIB, LIB, MAT, MAT)),
}
def norm_measured(txt):
    out = re.sub(r'\{[^}]*\}\]', ']', txt)
    out = re.sub(r'mat10\[(\w+):\w+\.(\w+) usedby=(\d+) localprops=\d+ shader:(\w+)/\S+\s*\]', r'mat=\1:\2 usedby=\3 shader=\4', out)
    return ' '.join(out.split())
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(); pg = await br.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(400); await pg.click('#note')
        n = {'MATCH': 0, 'DIFF': 0, 'N.A.': 0}
        for name in sorted(M):
            if name not in CASES:
                print(f"N.A.      {name:24} measured {M[name].strip()[:90]} (Material.CurrentUV was none throughout: no texture on the material, so it does not say which projection is current)"); n['N.A.'] += 1; continue
            ours = ' '.join((await pg.evaluate("(s)=>(0,eval)(s)", CASES[name])).split()); want = norm_measured(M[name])
            st = 'MATCH' if ours == want else 'DIFF'; n[st] += 1
            print(f"{st:9} {name:24} ours {ours}" + ('' if st == 'MATCH' else f"\n          measured {want}"))
        print(f"K54 TOTAL {n['MATCH']}/{n['MATCH'] + n['DIFF']} (MATCH / compared), N.A. {n['N.A.']}  page errors: {errs[:3]}"); await br.close()
asyncio.run(main())
