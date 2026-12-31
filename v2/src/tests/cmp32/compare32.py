#!/usr/bin/env python3
"""compare32.py: the m32.* tests of next_tests_32.py against the measurements, run in AfterImage (this workspace's build).
The m32 lines are measured in softimage-results8.txt (52 tests); a case missing from every golden/softimage-results*.txt prints UNMEASURED.
Where a test lists the same thing twice (" again:", " after:"), the LAST listing is compared: AfterImage's side reports the state at the end of the test.
MATCH rules once measured:
 - geometry (hard.*, crease.*): same point count, polygon count, every point within 0.001 in the same order (P), polygons the same lists (F);
 - clusters (wmap.*, symmap.*, vcolor.*): the same clusters (name, type pnt/sample, element count) with the same property names, in order;
 - projections (proj.*, tmap.*): the same clusters/properties and the same children (name, local position/rotation/scaling within 0.001).
Usage: compare32.py [-v] [pattern]"""
import re, sys, glob, json, asyncio
from playwright.async_api import async_playwright
HTML = 'file:///home/claude/afterimage.html'
G = '/home/claude/preview-src/golden/'

def measured():
    out = {}
    for f in sorted(glob.glob(G + 'softimage-results*.txt')):
        for l in open(f, errors='ignore'):
            if l.startswith('m32.') and '\t' in l:
                n, r = l.rstrip('\n').split('\t', 1); out[n] = r
    return out

def tests():
    T = []
    ns = {'T': lambda n, b: T.append((n, b)), 'HELP': ''}
    exec(open('/home/claude/preview-src/cmp32/next_tests_32.py').read(), ns)
    return T

def comps(s):  # "cube.edge[0,1]" -> (kind, ids)
    m = re.search(r'\.(edge|pnt)\[([^\]]*)\]', s); ids = []
    for t in m.group(2).split(','):
        a = t.split('-'); ids += list(range(int(a[0]), int(a[-1]) + 1))
    return {'edge': 'edge', 'pnt': 'point'}[m.group(1)], ids

PRIM = {'cube': 'Cube', 'cylinder': 'Cylinder', 'grid': 'Grid', 'circle': 'Circle'}
def js_for(name, body):
    """the same scene in AfterImage, as one JS expression returning {geo|cls|kids}"""
    n = name[4:]
    head = "objs=[];setSel([]);"
    if n.startswith('quad.'):
        pres = 'true' if n.endswith('True') else 'false'
        return head + "prim('Sphere','polymsh',1);const o=sel;E32.mark(o,'edge',[1,84],1);setSel([o]);topo12('Quadrangulate',{preservehardedge:%s});return {geo:{v:o.v,f:o.f},hard:o.hard32||null}" % pres
    if n.startswith('hard.') or n.startswith('crease.'):
        prim = 'Grid' if '.grid.' in n else 'Cube'
        c, ids = comps(re.search(r'ApplyOp\("\w+", "([^"]+)"\)', body).group(1))
        if n.startswith('hard.'):
            mark = f"E32.mark(o,'{c}',{ids},1);"
        else:
            val = float(re.search(r'CREASESET32\(ops\(0\), ([\d.]+)\)', body).group(1))
            mark = f"E32.crease(o,'{c}',{ids},{val});"
        if n.endswith('meshsubdivide'):
            run = "setSel([o]);act('Create > Poly. Mesh','Subdivision');const r=sel;"
        else:
            lvl = 2 if 'localsubdiv2' in n else 1
            run = f"setSel([o]);comp='polygon';cs.clear();o.f.forEach((_,i)=>cs.add(i));topo12('MeshLocalSubdivision',{{subdivisionlevel:{lvl}}});const r=o;"
        return head + f"prim('{prim}','polymsh',1);const o=sel;{mark}{run}return {{geo:{{v:r.v,f:r.f}},hard:r.hard32||null,crease:r.crease32||null}}"
    prim = re.search(r'CreatePrim\("(\w+)"', body).group(1)
    kind = 'crvlist' if prim == 'Circle' else 'polymsh'
    lines = [head + f"prim('{prim}','{kind}',1);const o=sel;"]
    if 'Translate "cylinder.pnt[*]", 1, 2, 3' in body: lines.append("o.v=o.v.map(p=>[p[0]+1,p[1]+2,p[2]+3]);dirty(o);")
    if 'Translate "cube", 5, 0, 0' in body: lines.append("o.pos=[5,0,0];o.rot=[0,30,0];")
    for m in re.finditer(r'^\s*(?:Set x = )?(\w+)[ (](.*)$', body, re.M):
        cmd, args = m.group(1), m.group(2)
        if cmd in ('CreateWeightMap', 'CreateSymmetryMap', 'CreateVertexColorSupport', 'CreateProjection', 'Create2DMapWithProjection'):
            lines.append("run(%s);" % json.dumps(cmd + ' ' + args.rstrip(')')))
        if cmd == 'Set' and 'BBoxCns' in args: lines.append("setSel([o]);E32.bboxCns([o]);")
        if cmd == 'Scale' and 'cube.pnt[*]' in args: lines.append("o.v=o.v.map(p=>[p[0]*2,p[1],p[2]]);dirty(o);changed();")
    lines.append("return {cls:(o.clusters||[]).map(c=>[c.name,c.comp==='point'?'pnt':c.comp==='polygon'?'poly':c.comp,c.ids.length,c.props||[]]),"
                 "kids:objs.filter(k=>k.parent===o.name).map(k=>[k.name,k.pos,k.rot,k.scl])}")
    return ''.join(lines)

def parse_geo(r):
    m = re.search(r'(polymsh|crvlist|surfmsh) pts=(\d+)(?: polys=(\d+))?', r)
    if not m: return None
    P = [[float(x) for x in p.split(',')] for p in re.search(r' P=([^ ]*)', r).group(1).split(';') if p]
    F = None; mf = re.search(r' F=([\d,]*)', r)
    if mf:
        a = [int(x) for x in mf.group(1).split(',') if x]; F = []; i = 0
        while i < len(a): F.append(a[i + 1:i + 1 + a[i]]); i += a[i] + 1
    return dict(pts=int(m.group(2)), polys=int(m.group(3)) if m.group(3) else None, P=P, F=F)

def parse_cls(r):
    ms = list(re.finditer(r' cls\[(.*?)\] props\[', r))  # the last listing: the state at the end of the test (ours is the end state)
    if not ms: return None
    m = ms[-1]
    out = []
    for c in re.finditer(r'([^:;{}\[\]]+):(\w+):(\d+)\{([^}]*)\};', m.group(1)):
        out.append([c.group(1), c.group(2), int(c.group(3)), [p.split('/')[0] for p in c.group(4).split(';') if p]])
    return out

def parse_kids(r):
    m = re.findall(r' kids\[(.*?)\]', r)
    if not m: return None
    out = []
    for k in m[-1].split(';'):
        q = re.match(r'([^:]+):[^@]*@[^ ]* local@([^ ;]*)', k.strip())  # the type may hold a space ("Texture Support")
        if q:
            v = [float(x) for x in q.group(2).split(',') if x]
            out.append([q.group(1), v[0:3], v[3:6], v[6:9]])
    return out

def judge(name, res, ours):
    why = []
    if 'geo' in ours:
        part = res.split(' result: ', 1)[1] if ' result: ' in res else res.split(' NEW ', 1)[-1]
        g = parse_geo(part)
        if not g: return ['no geometry in the measurement']
        v, f = ours['geo']['v'], ours['geo']['f']
        if len(v) != g['pts']: why.append('points %d, measured %d' % (len(v), g['pts']))
        if g['polys'] is not None and len(f) != g['polys']: why.append('polygons %d, measured %d' % (len(f), g['polys']))
        bad = [i for i, p in enumerate(g['P']) if i < len(v) and max(abs(a - b) for a, b in zip(p, v[i])) > 1e-3]
        if bad: why.append('%d point(s) differ, first %d: ours %s measured %s' % (len(bad), bad[0], [round(x, 4) for x in v[bad[0]]], g['P'][bad[0]]))
        if g['F'] is not None and not why and g['F'] != f: why.append('polygon lists differ')
        return why
    mc = parse_cls(res)
    if mc is not None and mc != ours['cls']: why.append('clusters %s, measured %s' % (ours['cls'], mc))
    mk = parse_kids(res)
    if mk is not None:
        ok = len(mk) == len(ours['kids']) and all(a[0] == b[0] and all(abs(x - y) <= 1e-3 for x, y in zip(sum(a[1:], []), sum(b[1:], []))) for a, b in zip(mk, ours['kids']))
        if not ok: why.append('children %s, measured %s' % (ours['kids'], mk))
    return why

# ---------------------------------------------------------------- measured cases of commands built in engine32
L3 = "const L3=(n,a,b)=>add({kind:'crvlist',name:n,v:[a,b],f:[[0,1]],open:true});"
BLEND = [  # (label, results file, test name, JS building the inputs, the ApplyGenOp text)
    ('Blend opall circle;arc', 'softimage-results4.txt', 'opall.ApplyGenOp.CrvBlend', "prim('Circle','crvlist',1);prim('Arc','crvlist',1);", 'ApplyGenOp "CrvBlend", "MeshSurface", "circle;arc"'),
    ('Blend case0 lines', 'softimage-results7b.txt', 'm27.crv.Blend.case0', L3 + "L3('a',[-4,0,0],[0,0,0]);L3('b',[4,2,0],[8,2,0]);", 'ApplyGenOp "CrvBlend", "NurbsCurve", "a;b"'),
    ('Blend case1 lines', 'softimage-results7b.txt', 'm27.crv.Blend.case1', L3 + "L3('a',[0,0,0],[4,0,0]);L3('b',[8,0,0],[8,4,0]);", 'ApplyGenOp "CrvBlend", "NurbsCurve", "a;b"'),
    ('Blend case2 arc;circle', 'softimage-results7b.txt', 'm27.crv.Blend.case2', "prim('Circle','crvlist',1);prim('Arc','crvlist',1);", 'ApplyGenOp "CrvBlend", "NurbsCurve", "arc;circle"'),
    ('Blend case3 arc;arc1', 'softimage-results7b.txt', 'm27.crv.Blend.case3', "prim('Arc','crvlist',1);prim('Arc','crvlist',1);sel.pos=[6,0,0];", 'ApplyGenOp "CrvBlend", "NurbsCurve", "arc;arc1"')]
def meas_line(file, name):
    for l in open(G + file, errors='ignore'):
        if l.startswith(name + '\t'): return l.rstrip('\n').split('\t', 1)[1]
def cvs(txt):
    m = re.search(r'crvlist pts=(\d+) box=\S+ P=([^ ]*)', txt)
    return [[float(x) for x in q.split(',')] for q in m.group(2).split(';') if q.count(',') == 2][:int(m.group(1))]
async def measured_cases(pg, verbose):
    ok = tot = 0; SYM = 'topo.SymmetrizePolygon.Sphere.obj'
    for label, f, name, setup, cmdtxt in BLEND:
        r = meas_line(f, name); parts = [(None, None, r.split(' <<')[0])] + [(m.group(1), m.group(2), m.group(3)) for m in re.finditer(r'<<(\w+)=([^>]*)>> (crvlist pts=\S+ box=\S+ P=[^ ]*)', r)]
        for key, val, txt in parts:
            want = cvs(txt)
            js = "()=>{objs=[];setSel([]);" + setup + "run(%s);const o=objs[objs.length-1];" % json.dumps(cmdtxt) + \
                 ("run('SetValue \"'+o.name+'.crvblend.%s\", %s');" % (key, val) if key else '') + "return o.cp?o.cp.p:null}"
            got = await pg.evaluate(js); tot += 1
            bad = got is None or len(got) != len(want) or any(abs(a - b) > 1e-3 for p, q in zip(got, want) for a, b in zip(p, q))
            ok += not bad
            print('%-10s %s %s' % ('DIFF' if bad else 'MATCH', label, '' if not key else '<<%s=%s>>' % (key, val)))
            if bad or verbose: print('             ours', [[round(x, 4) for x in p] for p in (got or [])], 'measured', want)
    # Symmetrize Polygons, whole sphere: compared by point index and polygon list (cmp12 maps points by position, which is ambiguous here:
    # the measurement has coincident points, e.g. 2 and 88)
    l = meas_line('softimage-results.txt', SYM); g = parse_geo(l)
    r = await pg.evaluate("()=>{objs=[];setSel([]);prim('Sphere','polymsh',1);const o=sel;topo12('SymmetrizePolygon');return {v:o.v,f:o.f}}")
    bad = len(r['v']) != g['pts'] or len(r['f']) != g['polys'] or any(max(abs(a - b) for a, b in zip(p, r['v'][i])) > 1e-3 for i, p in enumerate(g['P'])) or r['f'] != g['F']
    tot += 1; ok += not bad
    print('%-10s %s (by index: %d points, %d polygons, the first %d points and every polygon list)' % ('DIFF' if bad else 'MATCH', SYM, g['pts'], g['polys'], len(g['P'])))
    # Local Subdivision Refinement numbering (engine37): the earlier measurements, now compared by point index and polygon list
    # (cmp12 / cmp16 compare them by position, which does not see the numbering)
    for f, name, prim, ids, lvl in [('softimage-results.txt', 'topo.MeshLocalSubdivision.Cube.poly0', 'Cube', [0], 1),
                                    ('softimage-results.txt', 'topo.MeshLocalSubdivision.Cube.poly01', 'Cube', [0, 1], 1),
                                    ('softimage-results.txt', 'topo.MeshLocalSubdivision.Grid.poly0', 'Grid', [0], 1),
                                    ('softimage-results.txt', 'topo.MeshLocalSubdivision.Sphere.poly0', 'Sphere', [0], 1),
                                    ('softimage-results3.txt', 'toposweep.MeshLocalSubdivision.Cube.poly0', 'Cube', [0], 2),
                                    ('softimage-results3.txt', 'toposweep.MeshLocalSubdivision.Grid.poly0', 'Grid', [0], 2)]:
        l = meas_line(f, name); g = parse_geo(l[l.index('polymsh'):])
        r = await pg.evaluate("()=>{objs=[];setSel([]);prim('%s','polymsh',1);const o=sel;setSel([o]);comp='polygon';cs.clear();%s.forEach(i=>cs.add(i));topo12('MeshLocalSubdivision',{subdivisionlevel:%d});return {v:o.v,f:o.f}}" % (prim, json.dumps(ids), lvl))
        bad = len(r['v']) != g['pts'] or len(r['f']) != g['polys'] or any(max(abs(a - b) for a, b in zip(p, r['v'][i])) > 1e-3 for i, p in enumerate(g['P'])) or (g['F'] is not None and r['f'] != g['F'])
        tot += 1; ok += not bad
        print('%-10s %s (by index: %d points, %d polygons%s)' % ('DIFF' if bad else 'MATCH', name, g['pts'], g['polys'], '' if g['F'] is not None else '; polygon list not in the measurement'))
    print('MEASURED-CASES %d/%d' % (ok, tot))

async def main():
    verbose = '-v' in sys.argv; pat = [a for a in sys.argv[1:] if not a.startswith('-')]
    M = measured(); cnt = {'MATCH': 0, 'DIFF': 0, 'UNMEASURED': 0, 'REFUSED': 0}
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(300); await pg.click('#note')
        await measured_cases(pg, verbose)
        if '--measured' in sys.argv: await b.close(); return
        for name, body in tests():
            if pat and not re.search(pat[0], name): continue
            js = js_for(name, body)
            try: ours = await pg.evaluate('()=>{' + js + '}')
            except Exception as ex: ours = {'err': str(ex)[:200]}
            show = json.dumps({k: (({'pts': len(v['v']), 'polys': len(v['f'])} if not verbose else v) if k == 'geo' else v) for k, v in ours.items()})
            if name not in M:
                cnt['UNMEASURED'] += 1; print('UNMEASURED %-42s ours: %s' % (name, show[:600 if not verbose else 100000])); continue
            res = M[name]
            if res.startswith('ERROR') or 'failed' in res.split(' result: ')[0] and 'geo' in ours and ' result: ' not in res:
                cnt['REFUSED'] += 1; print('REFUSED    %-42s %s' % (name, res[:200])); continue
            why = judge(name, res, ours) if 'err' not in ours else ['AfterImage error ' + ours['err']]
            st = 'MATCH' if not why else 'DIFF'; cnt[st] += 1
            print('%-10s %s' % (st, name)); [print('            ', w[:400]) for w in why]
        await b.close()
    print('TOTAL', ' '.join('%s=%d' % kv for kv in cnt.items()), '| page errors:', errs[:3])
asyncio.run(main())
