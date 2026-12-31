# compare61.py [-v] [pattern]: every Boolean measurement against AfterImage: m27.*.Boolean.* (results7b), m59.* (results24) and the older
# softimage-direct si_boolean_mesh_golden.json. Per test the best level reached:
#   DIFF    point or polygon count differs
#   COUNTS  same counts, points differ
#   SET     same points (within 0.001, any order), polygons differ
#   POLYS   same polygons (each a cycle of points, direction kept, start corner and order free)
#   CORNERS POLYS and every polygon starts at the same corner
#   ORDER   same numbering: same point list and polygon list (= compare27's MATCH)
# Plus the side checks measured with m59: the second object stays visible, the Modify version keeps the first object's transform.
import asyncio, re, sys, json
from playwright.async_api import async_playwright
HTML = 'file:///home/claude/afterimage.html'
if len(sys.argv) > 1 and sys.argv[1].startswith('file:'): HTML = sys.argv.pop(1)
G = '/home/claude/preview-src/golden/'
PAT = ([a for a in sys.argv[1:] if not a.startswith('-')] + ['.'])[0]; VERB = '-v' in sys.argv
def parse(r):
    m = re.search(r' P=([^ ]*)', r)
    P = [list(map(float, x.split(','))) for x in m.group(1).strip(';').split(';') if x] if m else []
    m = re.search(r' F=([^ ]*)', r); a = [int(x) for x in m.group(1).strip(',').split(',') if x] if m else []; F = []; i = 0
    while i < len(a): F.append(a[i+1:i+1+a[i]]); i += a[i] + 1
    return P, F
canon = lambda l: tuple(l[l.index(min(l)):] + l[:l.index(min(l))]) if l else ()
# name -> (setup JS, A name, B name, mode, inplace)
CUBE2 = "P('Cube');P('Cube');tr('cube1',%s);"
C = {}
for mode in ['Union', 'Difference', 'Intersect']:
    md = mode.lower()
    C['m27.gen.Boolean.' + mode] = ("P('Cube');P('Sphere');tr('sphere',2,2,2);", 'cube', 'sphere', md, False)
    C['m27.poly.Boolean.' + mode] = ("P('Cube');P('Sphere');tr('sphere',2,2,2);", 'cube', 'sphere', md, True)
    C['old.si_boolean_mesh_golden.poly.Boolean.' + mode] = ("P('Cube');P('Sphere');tr('sphere',1.5,0,0);", 'cube', 'sphere', md, True)
    C['m59.cubes.' + mode] = (CUBE2 % '2,3,4', 'cube', 'cube1', md, True)
    C['m59.gen.cubes.' + mode] = (CUBE2 % '2,3,4', 'cube', 'cube1', md, False)
    C['m59.cubes.cop.' + mode] = (CUBE2 % '4,0,0', 'cube', 'cube1', md, True)
    C['m59.cubes.hole.' + mode] = ("P('Cube');P('Cube');sc('cube1',.25,.25,.25);tr('cube1',.5,4,.3);", 'cube', 'cube1', md, True)
    C['m59.cubesph.' + mode] = ("P('Cube');P('Sphere');tr('sphere',1.3,.7,.4);", 'cube', 'sphere', md, True)
    C['m59.gridcube.' + mode] = ("P('Grid');P('Cube');sc('cube',.5,.5,.5);tr('cube',.3,.5,.2);", 'grid', 'cube', md, True)
    C['m59.cubegrid.' + mode] = ("P('Cube');P('Grid');tr('grid',0,.5,0);", 'cube', 'grid', md, True)
    C['m59.disjoint.' + mode] = (CUBE2 % '20,0,0', 'cube', 'cube1', md, True)
    C['m59.nested.' + mode] = ("P('Cube');P('Cube');sc('cube1',.25,.25,.25);", 'cube', 'cube1', md, True)
C['m59.cubes.swap.Difference'] = (CUBE2 % '2,3,4', 'cube1', 'cube', 'difference', True)
C['m59.cubes.swap.Union'] = (CUBE2 % '2,3,4', 'cube1', 'cube', 'union', True)
C['m59.cubes.tunnel.Difference'] = ("P('Cube');P('Cube');sc('cube1',.25,1.5,.25);tr('cube1',.5,0,.3);", 'cube', 'cube1', 'difference', True)
C['m59.spheres.Union'] = ("P('Sphere');P('Sphere');tr('sphere1',3,1,.5);", 'sphere', 'sphere1', 'union', True)
C['m59.xf.Difference'] = (CUBE2 % '2,3,4' + "const q=H('cube');q.rot=[0,30,0];q.pos=[1,0,0];", 'cube', 'cube1', 'difference', True)
C['m59.gen.xf.Difference'] = (CUBE2 % '2,3,4' + "const q=H('cube');q.rot=[0,30,0];q.pos=[1,0,0];", 'cube', 'cube1', 'difference', False)
M = {}
for f in ['softimage-results7b.txt', 'softimage-results24.txt']:
    for line in open(G + f):
        n, _, r = line.partition('\t'); r = r.rstrip('\n')
        if n in C: M[n] = r
OLD = json.load(open('/home/claude/softimage-direct/data/dump/si_boolean_mesh_golden.json'))
for k, c in OLD['cases'].items():
    M['old.si_boolean_mesh_golden.poly.Boolean.' + k] = 'OLD'
    OLDPF = None
PRE = ("H=(n)=>objs.find(o=>o.name===n);const P=k=>prim(k,'polymsh',1),tr=(n,x,y,z)=>{const o=H(n);o.pos=[o.pos[0]+x,o.pos[1]+y,o.pos[2]+z]},"
       "sc=(n,x,y,z)=>{H(n).scl=[x,y,z]};objs=[];setSel([]);")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(400); await pg.click('#note')
        tot = {}; side = []
        for n in sorted(C):
            if n not in M or not re.search(PAT, n): continue
            r = M[n]
            if r.startswith('ERROR'):
                print('%-8s %-50s %s' % ('UNMEAS', n, r[:60])); tot['UNMEASURABLE'] = tot.get('UNMEASURABLE', 0) + 1; continue
            if r == 'OLD':
                c = OLD['cases'][n.split('.')[-1]]['cube']; P, F = c['pts'], c['polys']
            else:
                P, F = parse(r[r.index(' NEW '):] if ' NEW ' in r else r)
            setup, an, bn, md, inp = C[n]
            out = await pg.evaluate("()=>{" + PRE + setup + "changed();setSel([H('%s'),H('%s')]);const n0=objs.length;boolean('%s',%s);const o=%s;"
                                    "const B=H('%s');return {g:o?{v:ev(o),f:o.f,pos:o.pos,rot:o.rot,name:o.name}:null,bvis:!B.hidden,n:objs.length-n0}}" % (
                                        an, bn, md, 'true' if inp else 'false', "H('%s')" % an if inp else 'objs[n0]||null', bn))
            g = out['g']; v, f = (g['v'], g['f']) if g else ([], [])
            if not inp and out['n'] == 0: v, f = [], []
            c = len(v) == len(P) and len(f) == len(F)
            mp = {}
            if c:
                used = set()
                for i, a in enumerate(v):
                    js = [j for j, q in enumerate(P) if j not in used and max(abs(x - y) for x, y in zip(a, q)) <= 1e-3]
                    if js: mp[i] = js[0]; used.add(js[0])
            st = c and len(mp) == len(v)
            fm = [[mp[i] for i in l] for l in f] if st else []
            pl = st and sorted(canon(l) for l in fm) == sorted(canon(l) for l in F)
            co = pl and sorted(map(tuple, fm)) == sorted(map(tuple, F))
            od = co and all(mp[i] == i for i in mp) and f == F
            res = 'ORDER' if od else 'CORNERS' if co else 'POLYS' if pl else 'SET' if st else 'COUNTS' if c else 'DIFF'
            tot[res] = tot.get(res, 0) + 1
            sc = ''
            if pl:
                mc = {canon(l): l[0] for l in F}; sc = ' start corners %d/%d' % (sum(mc.get(canon(l)) == l[0] for l in fm), len(F))
            print('%-8s %-50s ours %d/%d measured %d/%d%s' % (res, n, len(v), len(f), len(P), len(F), sc))
            if r != 'OLD' and 'VIS59' not in r:
                pass
            m = re.search(r' (cube1|sphere|cube):viewvis=(\w+)', r)
            if m and m.group(1) == bn: side.append((n, 'second object visible', m.group(2) == 'True', out['bvis']))
            m = re.search(r' cube@([-\d.,]+),', r)
            if m and inp: vals = [float(x) for x in m.group(1).split(',')[:6]]; side.append((n, 'first object transform', vals, [round(x, 4) for x in g['pos'] + g['rot']]))
            if VERB and not pl and st:
                ours = set(canon(l) for l in fm); meas = set(canon(l) for l in F)
                print('   polys only ours:', [[ [round(x, 3) for x in v[i]] for i in l] for l in f if canon([mp[i] for i in l]) not in meas][:3])
                print('   polys only measured:', [[P[i] for i in l] for l in F if canon(l) not in ours][:3])
            if VERB and not st:
                print('   ours', [[round(x, 3) for x in q] for q in v][:12]); print('   meas', P[:12])
        for s in side: print('SIDE %-5s %-40s %s: measured %s ours %s' % ('MATCH' if s[2] == s[3] else 'DIFF', s[0], s[1], s[2], s[3]))
        print('TOTAL', tot, 'side checks %d/%d' % (sum(s[2] == s[3] for s in side), len(side)), 'page errors:', errs[:3])
        await b.close()
asyncio.run(main())
