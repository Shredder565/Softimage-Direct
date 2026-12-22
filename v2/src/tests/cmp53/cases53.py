# Case table for compare53.py: every m51 test of softimage-results21.txt (generator next_tests_51.py, scripts golden/tests21.txt).
import re, json, os
from cases41 import nums, close
G21 = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'golden', 'softimage-results21.txt')
L21 = {}
for l in open(G21):
    if '\t' in l:
        n, r = l.rstrip('\r\n').split('\t', 1); L21[n] = r
GEO = []; CASES = []; NOPRE = {}; UNM = {}; NA = {}
def C(name, js, check): CASES.append((name, js, check))
def err(r): return r is None or (isinstance(r, dict) and r.get('err'))
def pts51(seg): return [nums(p) for p in seg.split('pts51[', 1)[1].split(']')[0].split(';') if p.count(',') == 2]
def chk_frames(line, r):
    if err(r): return False, 'ours: %s' % r
    bad = []; n = 0
    for m in re.finditer(r' frame(\d+): pts51\[', line):
        fr = m.group(1); M = pts51(line[m.start():]); O = r.get(fr)
        if O is None or len(O) != len(M): bad.append('frame %s: ours %s points' % (fr, None if O is None else len(O))); continue
        d = [max(abs(a - b) for a, b in zip(p, q)) for p, q in zip(M, O)]; i = d.index(max(d))
        if d[i] > 1e-3: bad.append('frame %s: max %.4f at %d (measured %s ours %s)' % (fr, d[i], i, M[i], [round(x, 4) for x in O[i]]))
        else: n += 1
    return not bad, '; '.join(bad) or '%d frames, every point' % n
# ---- wave: grid + Wave control object, op settings as in the test
WSET = {'opampl.half': "op.p.ampl=0.5;", 'opampl.one.frames': "op.p.ampl=1;", 'end.half': "op.p.End51=1.6667;", 'start.10': "op.p.Startoffset51=0.3333;",
        'type1.scaledz': "W.ctl34.p.type=1;W.scl=[1,1,2];dirty(W);", 'late': ""}
for nm, st in WSET.items():
    frs = [int(x) for x in re.findall(r' frame(\d+):', L21['m51.wave.' + nm])]
    C('m51.wave.' + nm, "H27.P('Grid','polymsh');H27.menu('Get > Primitive > Control Object','Wave');const W=sel;H27.pick('grid',W.name);H27.menu('Modify > Deform','Wave');"
      "const o=H27.by('grid'),op=o.stack.find(q=>q.k==='wave');" + st + "const out={};for(const f of %s){setFrame(f);changed();out[f]=H41.G(o).v}setFrame(1);return out" % json.dumps(frs), chk_frames)
# ---- volume reach
def chk_vol(line, r):
    if err(r): return False, 'ours: %s' % r
    return chk_frames(line.replace(' moved: pts51[', ' frame1: pts51['), {'1': r['v']})
for nm, st in [('reach', ''), ('reach.scaled3', 'V.scl=[3,3,3];dirty(V);')]:
    C('m51.vol.' + nm, "H27.P('Grid','polymsh');H27.menu('Get > Primitive > Control Object','Volume Deform');const V=sel;" + st + "H27.pick('grid',V.name);H27.menu('Modify > Deform','by Volume');V.pos[1]+=1;dirty(V);changed();return {v:H41.G(H27.by('grid')).v}", chk_vol)
# ---- arc reparam with the printed (moved) control points
P = [nums(p) for p in re.search(r' P=([^ ]*)', L21['m51.crv.reparam.arc.points']).group(1).split(';') if p.count(',') == 2]
def chk_arc(line, r):
    if err(r): return False, 'ours: %s' % r
    k = nums(re.search(r'<<reparam=2>>([-\d.,E]+)\)', line).group(1))
    return (close(k, r['k']), 'chord-length knots (reparam 2) on the printed arc' if close(k, r['k']) else 'measured %s ours %s' % (k, [round(x, 4) for x in r['k']]))
C('m51.crv.reparam.arc.points', "const o=H27.P('Arc','crvlist'),c=cpOf11(o);E41.setCurve(o,{...c,p:%s});E51.reparamCrv(o,2);return {k:H41.G(o).k}" % json.dumps(P), chk_arc)
# ---- surface Open/Close with the operator's defaults (the menu)
def kn(seg):
    m = re.search(r'([-\d.E,]+?),? vknots=([-\d.E,]+?),?\)', seg); return nums(m.group(1)), nums(m.group(2))
def chk_oc(line, r):
    if err(r): return False, 'ours: %s' % r
    a = kn(line.split(' after:', 1)[1]); b = kn(line.split(' before:', 1)[1])
    ok = close(a[0], r['ku']) and close(a[1], r['kv'])
    return ('same' if ok and a == b and r['same'] else ok), ('u / v knots after the default Open/Close' + (' (measured: unchanged; ours too)' if ok and a == b else '') if ok else 'measured %s ours %s' % (a, (r['ku'], r['kv'])))
for nm, prim in [('grid', 'Grid'), ('cylinder', 'Cylinder')]:
    C('m51.srf.openclose.default.' + nm, f"H27.P('{prim}','surfmsh');const o=sel,b=H51.S(o);H27.pick(o.name);H27.menu('Modify > Surf. Mesh','Open/Close');const a=H51.S(o);return {{ku:a.ku,kv:a.kv,same:JSON.stringify(a)===JSON.stringify(b)}}", chk_oc)
for nm in ['root', 'eff', 'bones']:
    UNM['m51.skel.storepose4.' + nm] = 'StoreAction mode 4 (Store Skeleton Pose) on "%s" returned Nothing: no source made' % nm
# ---- unique UVs on one quad / a 2 x 1 strip
from cases41 import chk_proj, OURPROJ
for nm, su, sv in [('quad', 1, 1), ('strip2', 2, 1)]:
    C('m51.prop.uniqueuv.' + nm, f"H27.P('Grid','polymsh');const g0=sel;objs=[];const o=add({{kind:'polymsh',name:'grid',v:[],f:[]}});" + 
      ("o.v=[[-4,0,-4],[4,0,-4],[-4,0,4],[4,0,4]];o.f=[[0,2,3,1]];" if su == 1 else "o.v=[[-4,0,-4],[4,0,-4],[-4,0,0],[4,0,0],[-4,0,4],[4,0,4]];o.f=[[0,2,3,1],[2,4,5,3]];") +
      "dirty(o);H27.pick('grid');act('Get > Property > Texture Projection','Unique UVs (polymesh)');" + OURPROJ, chk_proj)
