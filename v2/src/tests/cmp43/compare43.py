# compare43.py: the k40.* Softimage measurements (golden/softimage-results12.txt, tests golden/tests12.txt from next_tests_40.py) against AfterImage.
# Each case builds the same scene with AfterImage's own functions (prim, parent20, xfoGroup40 / unXfoGroup40, E32.projection, texSup40, rename40)
# and prints MATCH / DIFF per measured value. Global transforms are compared on position and scaling (rotation read-back is not compared).
# k40.xfo.remove: Softimage's Rotate turned the group about its pivot, which CreateTransformGroup puts at the selection's bounding-box centre
# (1,0,1) while the null itself sits at the origin. Since engine45 AfterImage has object pivots and gives the group that pivot, so the case
# runs the same Translate (0,3,0 relative, parent) and Rotate (0,30,0 relative, parent) as the test and compares before and after
# RemoveTransformGroup (before engine45 the case set the group's transform to the measured result by hand).
# NOT BUILT: the Sequence keys (Transport 1): measured, but AfterImage has no camera sequencer to act on. NO DATA: the test failed in Softimage.
import asyncio, re, sys
from playwright.async_api import async_playwright
HTML = 'file:///home/claude/afterimage.html'
if len(sys.argv) > 1 and sys.argv[1].startswith('file:'): HTML = sys.argv.pop(1)
G = '/home/claude/preview-src/golden/softimage-results12.txt'
M = {l.split('\t', 1)[0]: l.split('\t', 1)[1].strip() for l in open(G) if l.startswith('k40.') and '\t' in l}
def num(s): return [float(x) for x in s.strip(',').split(',') if x != '']
def gpos(txt, name):   # name@px,py,pz,rx,ry,rz,sx,sy,sz,  -> (pos, scl)
    m = re.search(r'(?<![\w])' + re.escape(name) + r'@([-\d.,e]+)', txt); v = num(m.group(1)); return v[:3], v[6:9]
def lpos(txt, name):
    m = re.search(re.escape(name) + r'@[-\d.,e]+ local@([-\d.,e]+)', txt); return num(m.group(1))[:3] if m else None
near = lambda a, b, t=1e-3: a is not None and b is not None and all(abs(x - y) <= t for x, y in zip(a, b))
TWO = "objs=[];setSel([]);prim('Cube','polymsh',1);prim('Sphere','polymsh',1);const c=objs[0],s=objs[1];c.pos=[2,0,0];s.pos=[-2,1,4];s.scl=[.5,.5,.5];"
NUL = "const nl={kind:'null',name:'null',v:[],f:[],pos:[0,0,0],rot:[0,0,0],scl:[1,1,1],stack:[]};objs.push(nl);"
ST = "ST43()"
INIT = "window.ST43=()=>{const W=o=>{const g=gx20(o);return[g.pos.map(x=>+x.toFixed(4)),g.scl.map(x=>+x.toFixed(4))]};const out={};objs.forEach(o=>out[o.name]={g:W(o),l:o.pos.map(x=>+x.toFixed(4)),p:o.parent||'Scene_Root'});out.sel=sels.map(o=>o.name);return out}"
CASES = {
 'k40.xfo.two': TWO + "setSel([c,s]);xfoGroup40();" + ST,
 'k40.xfo.sharedparent': TWO + NUL + "nl.pos=[0,5,0];parent20(c,nl);parent20(s,nl);setSel([c,s]);xfoGroup40();" + ST,
 'k40.xfo.mixedparents': TWO + NUL + "parent20(s,nl);setSel([c,s]);xfoGroup40();" + ST,
 'k40.xfo.secondname': TWO + "setSel([c]);xfoGroup40();setSel([s]);xfoGroup40();" + ST,
 'k40.xfo.selected': TWO + "setSel([c,s]);xfoGroup40();" + ST,
 'k40.xfo.remove': TWO + "setSel([c,s]);xfoGroup40();const g=sel;xformObj20(g,'translate',[0,3,0],false,'Par');xformObj20(g,'rotate',[0,30,0],false,'Par');changed();const B=ST43();setSel([g]);unXfoGroup40();({before:B,after:ST43()})",
}
for nm, how in (('toggle', '-1'), ('hide', '0'), ('toggle2', '-1);texSup40(-1'), ('hide.unhide', '0);texSup40(1')):
    CASES['k40.texsup.' + nm] = "objs=[];setSel([]);prim('Cube','polymsh',1);prim('Sphere','polymsh',1);E32.projection(objs[0],'planarxy',0,1);E32.projection(objs[1],'planarxy',0,1);setSel([objs[0]]);texSup40(" + how + ");objs.filter(o=>o.support32).map(o=>[o.name,o.parent,!o.hidden])"
for nm, new in (('used', 'cone'), ('used2', 'cone1'), ('space', 'my box'), ('dot', 'a.b'), ('digits', 'cone7')):
    CASES['k40.rename.' + nm] = "objs=[];setSel([]);prim('Cone','polymsh',1);prim('Sphere','polymsh',1);prim('Cylinder','polymsh',1);objs[2].parent='sphere';rename40(objs[1],%r);[objs[1].name,objs[2].parent]" % new

def judge(n, m, r):
    if n.startswith('k40.xfo.') and n != 'k40.xfo.remove':
        out = []
        if n == 'k40.xfo.secondname':
            f, s2 = re.search(r'first=(\w+) second=(\w+)', m).groups(); ok = f in r and s2 in r and r[s2]['g'][0] == gpos(m, s2)[0]
            return ok, 'measured %s, %s at %s; ours %s' % (f, s2, gpos(m, s2)[0], [k for k in r if k.startswith('transfo')])
        if n == 'k40.xfo.selected':
            ok = r['sel'] == ['transfogroup'] and 'B:transfogroup' in m; return ok, 'measured %s, ours selection %s' % (m.strip(), r['sel'])
        name, par = re.search(r'grp=(\w+) parent=(\w+)', m).groups(); kids = re.search(r'kids\{([^}]*)\}', m).group(1).strip(';').split(';')
        g = r.get(name); ok = g is not None and g['p'] == par and near(g['g'][0], gpos(m, name)[0]) and all(r[k]['p'] == name for k in kids)
        out.append('group %s parent %s global %s (measured %s parent %s global %s)' % (name, g and g['p'], g and g['g'][0], name, par, gpos(m, name)[0]))
        lg = lpos(m, name)
        if lg is not None: ok = ok and near(g['l'], lg); out.append('local %s (measured %s)' % (g['l'], lg))
        for k in ('cube', 'sphere'):
            if (k + '@') in m:
                mg, ms = gpos(m, k); ok = ok and near(r[k]['g'][0], mg) and near(r[k]['g'][1], ms); out.append('%s global %s (measured %s)' % (k, r[k]['g'][0], mg))
                if lpos(m, k) is not None: ok = ok and near(r[k]['l'], lpos(m, k)); out.append('%s local %s (measured %s)' % (k, r[k]['l'], lpos(m, k)))
        return ok, '; '.join(out)
    if n == 'k40.xfo.remove':
        a = r['after']; bef = m.split(' after ')[0]; aft = m.split(' after ')[1]; out = []; ok = 'transfogroup' not in a
        for k in ('cube', 'sphere'):
            mb = gpos(bef, k); ma = gpos(aft, k); ok = ok and near(r['before'][k]['g'][0], mb[0]) and near(a[k]['g'][0], ma[0]) and near(a[k]['l'], lpos(aft, k)) and a[k]['p'] == 'Scene_Root'
            out.append('%s before %s after %s local %s (measured %s / %s / %s)' % (k, r['before'][k]['g'][0], a[k]['g'][0], a[k]['l'], mb[0], ma[0], lpos(aft, k)))
        return ok, '; '.join(out)
    if n.startswith('k40.texsup.'):
        aft = dict(re.findall(r'(Texture_Support\d*)<(\w+)>=(\w+)', m.split(' after ')[1])[i][1:] for i in range(2))
        ours = {p: v for _, p, v in r}; ok = all(ours[p] == (aft[p] == 'True') for p in aft)
        return ok, 'visible by owner: ours %s, measured %s' % (ours, aft)
    if n.startswith('k40.rename.'):
        nm, cp = re.search(r'name=(\w+) child parent=(\w+)', m).groups(); return r == [nm, cp], 'ours %s, measured name %s child parent %s' % (r, nm, cp)

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(); pg = await br.new_page(viewport={'width': 1400, 'height': 900}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(400); await pg.click('#note'); await pg.evaluate(INIT)
        tot = {}
        for n in sorted(M):
            m = M[n]
            if m.startswith('ERROR') or 'failed:' in m: st, msg = 'NO DATA', m[:100]
            elif n.startswith('k40.seq.'):
                st, msg = 'NOT BUILT', 'measured %s; the Sequence keys act on camera-sequencer time, which AfterImage does not have (key left unbound)' % m.strip()
            elif n in CASES:
                r = await pg.evaluate("(s)=>JSON.parse(JSON.stringify((0,eval)('{'+s+'}')))", CASES[n]); ok, msg = judge(n, m, r); st = 'MATCH' if ok else 'DIFF'
            else: st, msg = 'NO CASE', m[:100]
            tot[st] = tot.get(st, 0) + 1; print('%-9s %-24s %s' % (st, n, msg))
        print('\nK40 TOTAL %d measured lines: %s | page errors: %s' % (len(M), ', '.join('%s %d' % kv for kv in sorted(tot.items())), errs[:3]))
        await br.close()
asyncio.run(main())
