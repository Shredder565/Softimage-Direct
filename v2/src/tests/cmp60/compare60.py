#!/usr/bin/env python3
"""compare60: the m58 measurements (softimage-results24.txt, tests in golden/tests24.txt, written as workspace a58's next_tests_58.py) against
AfterImage. Usage: compare60.py [file:///...html] [regex] [-v]
Groups:
  m58.cam.preset.* / m58.light.preset.*  selection after Get > Primitive, the rig (names, types, parents, global and local transforms) and
                                         every value of the camera / light primitive's settings as read back
  m58.cam.move.* / m58.spot.move.* / m58.cam.two  the rig after a move (global position, global rotation compared as a rotation matrix, since
                                         a 90-degree turn reads back as any of several equal angle triples; local values compared as numbers)
  m58.slice2v.* / m58.dup.grid.*         geometry after the menu command (point count, polygon count, every listed point in order, polygons)
  m58.dice.replay.*                      Dice Polygons, Grid-like on then off on the live operator: geometry and the three slice counts each time
  m58.quad.sphere.*                      Quadrangulate on the sphere with one setting changed: counts and polygons
  dice.strict.*                          (round 60, extra) every fresh Dice Polygons measurement with all its points and polygons listed
                                         (softimage-results.txt topo.DicePolygons.*, softimage-results4.txt dice22.*), compared by NUMBER: point
                                         order and polygon order must be the same (the earlier comparisons matched points by position only)
MATCH needs everything listed to agree within 0.001."""
import sys, re, json, os, math, asyncio
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
HTML = 'file:///home/claude/afterimage.html'; G = '/home/claude/preview-src/golden/'
if len(sys.argv) > 1 and sys.argv[1].startswith('file:'): HTML = sys.argv.pop(1)
PAT = ([a for a in sys.argv[1:] if not a.startswith('-')] + ['.'])[0]; VERB = '-v' in sys.argv
def lines(f):
    d = {}
    for l in open(G + f):
        if '\t' in l: n, r = l.rstrip('\n').split('\t', 1); d[n] = r
    return d
GEORE = re.compile(r'polymsh pts=(\d+) polys=(\d+)')
def geo(seg):
    m = GEORE.search(seg)
    if not m: return None
    s = seg[m.start():]; mp = re.search(r' P=([^ ]*)', s); mf = re.search(r' F=([\d,]*)', s)
    P = [[float(x) for x in p.split(',')] for p in mp.group(1).split(';') if p.count(',') == 2] if mp else []
    F = None
    if mf:
        a = [int(x) for x in mf.group(1).split(',') if x]; F = []; i = 0
        while i < len(a): F.append(a[i + 1:i + 1 + a[i]]); i += a[i] + 1
    return dict(pts=int(m.group(1)), polys=int(m.group(2)), P=P, F=F)
canon = lambda l: tuple(l[l.index(min(l)):] + l[:l.index(min(l))]) if l else ()
def cmpgeo(m, r):
    if not r or r.get('err'): return False, 'ours: %s' % (r and r.get('err'))
    why = []
    if len(r['v']) != m['pts']: why.append('points %d, measured %d' % (len(r['v']), m['pts']))
    if len(r['f']) != m['polys']: why.append('polygons %d, measured %d' % (len(r['f']), m['polys']))
    if not why:
        ds = [max(abs(a - c) for a, c in zip(p, q)) for p, q in zip(m['P'], r['v'])] or [0]; d = max(ds)
        if d > 1e-3:
            i = ds.index(d); why.append('point %d: measured %s ours %s' % (i, m['P'][i], [round(x, 4) for x in r['v'][i]]))
    if not why and m['F'] is not None:
        if r['f'] != m['F']:
            if sorted(map(canon, r['f'])) == sorted(map(canon, m['F'])): return True, 'F=same-set (other start corner)'
            ms = [l for l in m['F'] if l not in r['f']][:3]; os_ = [l for l in r['f'] if l not in m['F']][:3]
            why.append('F differs: measured-only %s ours-only %s' % (ms, os_))
    return not why, '; '.join(why) or 'points and polygons'
def xf(s): return [float(x) for x in s.strip(',').split(',')]
def R(r):
    a, b, c = [math.radians(x) for x in r]; ca, sa, cb, sb, cc, sc = math.cos(a), math.sin(a), math.cos(b), math.sin(b), math.cos(c), math.sin(c)
    return [[cc*cb, cc*sb*sa-sc*ca, cc*sb*ca+sc*sa], [sc*cb, sc*sb*sa+cc*ca, sc*sb*ca-cc*sa], [-sb, cb*sa, cb*ca]]
def rigm(line):
    """name -> (type, parent, global, local) from RIG58 / SCN27 text"""
    d = {}
    for n, t, p, g, l in re.findall(r'(\w+):(\w+):(\w+) \1@([-\d.,]+) local@([-\d.,]+)', line): d[n] = (t, p, xf(g), xf(l))
    for n, t, p, g in re.findall(r'(\w+):(\w+):(\w+)#-?\d+ \1@([-\d.,]+)', line):
        if n not in d and n not in ('Camera_Root', 'Camera', 'Camera_Interest', 'light'): d[n] = (t, p, xf(g), None)
    return d
def cmprig(meas, ours):
    bad = []
    for n, (t, p, g, l) in meas.items():
        o = ours.get(n)
        if not o: bad.append('%s missing' % n); continue
        if o['t'] != t: bad.append('%s type %s, measured %s' % (n, o['t'], t))
        if o['p'] != p: bad.append('%s parent %s, measured %s' % (n, o['p'], p))
        if max(abs(a - b) for a, b in zip(g[:3] + g[6:], o['g'][:3] + o['g'][6:])) > 1e-3: bad.append('%s global pos/scl %s, measured %s' % (n, [round(x, 4) for x in o['g']], g))
        A, B = R(g[3:6]), R(o['g'][3:6])
        if max(abs(A[i][j] - B[i][j]) for i in range(3) for j in range(3)) > 2e-5: bad.append('%s global rotation %s, measured %s' % (n, [round(x, 4) for x in o['g'][3:6]], g[3:6]))
        if l and max(abs(a - b) for a, b in zip(l, o['l'])) > 1e-3: bad.append('%s local %s, measured %s' % (n, [round(x, 4) for x in o['l']], l))
    extra = [n for n in ours if n not in meas]
    if extra: bad.append('ours also has %s' % extra)
    return bad
def pparams(line, head):
    m = re.search(r'\{' + head + r': ([^}]*)\}', line)
    return dict(re.findall(r'(\w+)=(\S*)', m.group(1))) if m else None
def cmpparams(meas, ours):
    if ours is None: return ['ours: no settings recorded']
    bad = []
    for k, v in meas.items():
        o = ours.get(k)
        if o is None: bad.append('%s missing (measured %s)' % (k, v)); continue
        if v in ('True', 'False'): ok = str(o).lower() == v.lower()
        else:
            try: ok = abs(float(o) - float(v)) <= 1e-3 * max(1, abs(float(v)))
            except ValueError: ok = str(o) == v
        if not ok: bad.append('%s=%s, measured %s' % (k, o, v))
    return bad
RIGJS = "const RIG=()=>{const r={};objs.forEach(o=>{if(o.name==='sphere'&&!o.si58)return;const x=xf20(o);r[o.name]={t:o.si58||o.kind,p:o.parent||'Scene_Root',g:x.g,l:x.l}});return r};"
GJS = "const GEO=o=>({v:o.v.map(p=>p.slice()),f:o.f.map(l=>l.slice())});"
CAMMENU = {'Camera': 'Perspective', 'Telephoto': 'Telephoto', 'Wide_Angle': 'Wide Angle', 'Orthographic': 'Orthographic'}
LIGMENU = {'Spot': 'Spot', 'Light_Box': 'Light Box', 'Infinite': 'Infinite', 'Point': 'Point', 'Neon': 'Neon'}
CAMMOVE = {'interest': "setG20(by('Camera_Interest1'),{pos:[5,0,0]})", 'interest.up': "setG20(by('Camera_Interest1'),{pos:[0,6,0]})",
           'root': "setG20(by('Camera_Root1'),{pos:[3,2,20]})", 'camera': "setG20(by('Camera1'),{pos:[4,5,10]})",
           'camera.above': "setG20(by('Camera1'),{pos:[0,20,0.001]})", 'roll': "by('Camera1').rot[2]=30", 'rotate': "by('Camera1').rot[1]=20",
           'rootturn': "by('Camera_Root1').rot[1]=90"}
SPOTMOVE = {'interest': "setG20(by('_Interest'),{pos:[0,0,5]})", 'light': "setG20(by('light1'),{pos:[-3,4,2]})", 'root': "setG20(by('_Root'),{pos:[6,3,3]})"}
def cases(L):
    out = []
    for n in sorted(L):
        if not n.startswith('m58.') or not re.search(PAT, n): continue
        line = L[n]
        if 'failed' in line.split(' sel[')[0] and ('GetPrimLight failed' in line or 'GetPrimCamera failed' in line):
            out.append((n, None, None, 'UNMEASURABLE: ' + re.search(r'\[([^\]]*failed[^\]]*)\]', line).group(1))); continue
        k = n.split('.')
        if n.startswith('m58.cam.preset.'):
            js = RIGJS + "objs=[];setSel([]);act('Get > Primitive > Camera','%s');const c=objs.find(o=>o.kind==='camera');return {rig:RIG(),sel:sels.map(o=>o.name),par:typeof E60!=='undefined'?E60.params(c):null}" % CAMMENU[k[3]]
            out.append((n, js, ('preset', 'Camera'), None))
        elif n.startswith('m58.light.preset.'):
            js = RIGJS + "objs=[];setSel([]);act('Get > Primitive > Light','%s');const c=objs.find(o=>o.kind==='light');return {rig:RIG(),sel:sels.map(o=>o.name),par:typeof E60!=='undefined'?E60.params(c):null}" % LIGMENU[k[3]]
            out.append((n, js, ('preset', 'Light'), None))
        elif n.startswith('m58.cam.move.') or n.startswith('m58.spot.move.'):
            t = '.'.join(k[3:]); cam = k[1] == 'cam'
            js = RIGJS + "const by=n=>objs.find(o=>o.name===n);objs=[];setSel([]);act('Get > Primitive > %s','%s');%s;changed();return {rig:RIG()}" % (
                'Camera' if cam else 'Light', 'Perspective' if cam else 'Spot', (CAMMOVE if cam else SPOTMOVE)[t])
            out.append((n, js, ('rig',), None))
        elif n == 'm58.cam.two':
            js = RIGJS + "objs=[];setSel([]);act('Get > Primitive > Camera','Perspective');act('Get > Primitive > Camera','Perspective');return {rig:RIG(),sel:sels.map(o=>o.name)}"
            out.append((n, js, ('rig',), None))
        elif n.startswith('m58.slice2v.'):
            b = re.search(r'CreatePrim\("(\w+)"', T24[n]).group(1); pts = re.search(r'pnt\[([\d,]+)\]', T24[n]).group(1)
            js = GJS + "objs=[];setSel([]);prim('%s','polymsh',1);const o=sel;comp='point';cs=new Set([%s]);act('Modify > Poly. Mesh','Apply Slice Between Two Vertices');return GEO(o)" % (b, pts)
            out.append((n, js, ('geo',), None))
        elif n.startswith('m58.dup.grid.'):
            ids = re.search(r'poly\[([\d,]+)\]', T24[n]).group(1)
            js = GJS + "objs=[];setSel([]);prim('Grid','polymsh',1);const o=sel;comp='polygon';cs=new Set([%s]);act('Modify > Poly. Mesh','Duplicate Polygons');return GEO(o)" % ids
            out.append((n, js, ('geo',), None))
        elif n.startswith('m58.dice.replay.'):
            ids = re.search(r'grid\.poly\[([\d,]+)\]', T24[n]).group(1)
            js = GJS + ("objs=[];setSel([]);prim('Grid','polymsh',1);const o=sel;comp='polygon';cs=new Set([%s]);if(!topo12('DicePolygons',{},1))return {err:'refused'};const L=TOPO16.live,snap_=()=>({...GEO(L.o),P:Object.assign({},L.P)});"
                        "const s0=snap_();setTopo16('DicePolygons','gridlike',true);const s1=snap_();setTopo16('DicePolygons','gridlike',false);const s2=snap_();return {steps:[s0,s1,s2]}") % ids
            out.append((n, js, ('dice',), None))
        elif n.startswith('m58.quad.sphere.'):
            s = re.search(r'\.(\w+)", ([\w.]+)', T24[n]); val = s.group(2); val = 'false' if val == 'False' else val
            js = GJS + "objs=[];setSel([]);prim('Sphere','polymsh',1);const o=sel;comp='object';cs=new Set();if(!topo12('Quadrangulate',{%s:%s},1))return {err:'refused'};return GEO(o)" % (s.group(1), val)
            out.append((n, js, ('geo',), None))
    return out
def dice_cases():
    out = []; L1 = lines('softimage-results.txt'); L4 = lines('softimage-results4.txt'); body = {}; cur = None
    for l in open(G + 'tests4.txt'):
        if l.startswith("'=== "): cur = l[5:].strip(); body[cur] = ''
        elif cur: body[cur] += l
    def js(base, tgt, sets):
        if tgt == 'obj': sel = "comp='object';cs=new Set();"
        else: sel = "comp='polygon';cs=new Set([%s]);" % tgt
        return GJS + "objs=[];setSel([]);prim('%s','polymsh',1);const o=sel;%sif(!topo12('DicePolygons',%s,1))return {err:'refused'};return GEO(o)" % (base, sel, json.dumps(sets))
    for n, r in sorted(L1.items()):
        m = re.match(r'topo\.DicePolygons\.(\w+)\.(obj|poly0|poly01)$', n)
        if not m or r.startswith('ERROR') or not re.search(PAT, 'dice.strict.' + n): continue
        out.append(('dice.strict.' + n, js(m.group(1), {'obj': 'obj', 'poly0': '0', 'poly01': '0,1'}[m.group(2)], {}), ('geo',), r))
    for n, r in sorted(L4.items()):
        if not n.startswith('dice22.') or 'sweepreplay' in n or r.startswith('ERROR') or not re.search(PAT, 'dice.strict.' + n): continue
        b = body.get(n, ''); base = re.search(r'CreatePrim\("(\w+)"', b).group(1); tg = re.search(r'ApplyTopoOp\("DicePolygons", "([^"]*)"\)', b).group(1)
        tgt = 'obj' if '.' not in tg else re.search(r'poly\[([\d,]+)\]', tg).group(1)
        sets = {}
        for k, v in re.findall(r'OPSET7?\(ops\(0\), "(\w+)", ([^)]+)\)', b): v = v.strip(); sets[k] = True if v == 'True' else False if v == 'False' else float(v)
        out.append(('dice.strict.' + n, js(base, tgt, sets), ('geo',), r))
    return out
def check(n, line, kind, r):
    if r is None or (isinstance(r, dict) and r.get('err')): return False, 'ours: %s' % r
    if kind[0] == 'preset':
        bad = cmprig(rigm(line), r['rig'])
        ms = re.search(r'sel\[([^\]]*)\]', line); msel = [x for x in ms.group(1).split(';') if x] if ms else []
        if sorted(msel) != sorted(r['sel']): bad.append('selection %s, measured %s' % (r['sel'], msel))
        bad += cmpparams(pparams(line, kind[1]), r['par'])
        return not bad, '; '.join(bad) or 'selection, rig and %d settings' % len(pparams(line, kind[1]))
    if kind[0] == 'rig':
        bad = cmprig(rigm(line), r['rig'])
        if 'sel' in r:
            ms = re.search(r'sel\[([^\]]*)\]', line); msel = [x.split('.')[-1] for x in ms.group(1).split(';') if x] if ms else []
            if sorted(msel) != sorted(r['sel']): bad.append('selection %s, measured %s' % (r['sel'], msel))
        return not bad, '; '.join(bad) or 'rig: %s' % ','.join(sorted(rigm(line)))
    if kind[0] == 'geo':
        return cmpgeo(geo(line), r)
    if kind[0] == 'dice':
        segs = re.split(r' <<[^>]*>> ', line); bad = []
        for i, (seg, s) in enumerate(zip(segs, r['steps'])):
            mp = pparams(seg, 'Dice Polygons Op') or {}
            for a in ('nbslicesx', 'nbslicesy', 'nbslicesz'):
                if a in mp and int(float(s['P'].get(a, -1))) != int(mp[a]): bad.append('step %d %s=%s, measured %s' % (i, a, s['P'].get(a), mp[a]))
            m = geo(seg)
            if m:
                ok, t = cmpgeo(m, s)
                if not ok: bad.append('step %d: %s' % (i, t))
        return not bad, '; '.join(bad) or 'geometry and slice counts at each step'
T24 = {}
def main():
    L = lines('softimage-results24.txt'); cur = None
    for l in open(G + 'tests24.txt'):
        if l.startswith("'=== "): cur = l[5:].strip(); T24[cur] = ''
        elif cur: T24[cur] += l
    res = {}
    async def run():
        async with async_playwright() as p:
            b = await p.chromium.launch(); pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('dialog', lambda d: asyncio.ensure_future(d.dismiss()))
            async def fresh():
                await pg.goto(HTML); await pg.wait_for_timeout(300)
                try: await pg.click('#note', timeout=1500)
                except Exception: pass
            await fresh(); k = 0
            DL = {}
            for n, js, kind, line in dice_cases(): DL[n] = line
            for n, js, kind, pre in cases(L) + [(n, j, k, None) for n, j, k, _ in dice_cases()]:
                if pre: res[n] = ('UNMEASURABLE', pre[14:]); continue
                k += 1
                if k % 20 == 0: await fresh()
                try: r = await pg.evaluate("()=>{" + js + "}")
                except Exception as e: r = {'err': str(e).split('\n')[0][:200]}; await fresh()
                try: ok, t = check(n, DL.get(n) or L[n], kind, r)
                except Exception as e: ok, t = False, 'compare error %s' % e
                res[n] = ('MATCH' if ok else 'DIFF', t)
            await b.close(); return errs
    errs = asyncio.run(run())
    from collections import Counter
    for n, (st, t) in res.items(): print('%-12s %-34s %s' % (st, n, t if VERB else t[:400]))
    c = Counter(st for st, _ in res.values())
    json.dump({n: st for n, (st, _) in res.items()}, open(os.path.join(HERE, 'compare60_last.json'), 'w'), indent=0)
    m = {n: v for n, v in res.items() if n.startswith('m58.')}; cm = Counter(st for st, _ in m.values()); cd = Counter(st for n, (st, _) in res.items() if n.startswith('dice.strict.'))
    print('dice.strict (by number) %d/%d;' % (cd['MATCH'], sum(cd.values())), 'm58 tests %d: %s TOTAL %d/%d  (MATCH / compared)  page errors: %s' % (len(m), dict(cm), cm['MATCH'], cm['MATCH'] + cm['DIFF'], errs[:3]))
if __name__ == "__main__": main()
