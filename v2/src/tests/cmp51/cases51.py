# Case table for compare51.py: every m16 test of softimage-results16.txt (generator cmp27/next_tests_16.py, scripts golden/tests16.txt).
# Geometry cases: (test[#part], JS body for H27.run returning a geometry dict, marker, index). Other cases: (test[#part], JS, check(line, ours)).
import re, json, os
from cases41 import nums, close, chk_xf, chk_proj, OURPROJ
G16 = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'golden', 'softimage-results16.txt')
L16 = {}
for l in open(G16):
    if '\t' in l:
        n, r = l.rstrip('\r\n').split('\t', 1); L16[n] = r
GEO = []; CASES = []; NOPRE = {}; UNM = {}; NA = {}
def G(name, js, marker='', idx=0): GEO.append((name, js, marker, idx))
def C(name, js, check): CASES.append((name, js, check))
NEED = "if(typeof E51==='undefined'||!E51.%s)return {err:'no %s in AfterImage'};"
def need(f): return NEED % (f, f)
def pts(seg):
    m = re.search(r' P=([^ ]*)', seg); return [[float(x) for x in p.split(',')] for p in m.group(1).split(';') if p.count(',') == 2] if m else []
def err(r): return r is None or (isinstance(r, dict) and r.get('err'))

# ===================================================================== m16.cmd.*: command definitions (nothing executed)
# What a menu entry passes is compared where AfterImage's own entry has the same choice: the align mode of the Align Bezier entries is checked
# with the m16.bezier cases (by behaviour); the reference-model resolutions in m16.zzref. The definitions themselves have no AfterImage counterpart.
for g in ['curve', 'surface', 'poly', 'skel', 'storeaction', 'deform', 'ref', 'light', 'tex', 'prop', 'addprop']:
    NA['m16.cmd.' + g] = 'command definitions and argument defaults (UID, argument list): no AfterImage counterpart; used to read which preset / mode each menu entry passes'

# ===================================================================== m16.bezier.*: AlignBezierKnotsTangents on knot 2 (the before curve rebuilt from its printed points)
BEZK = [0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4]
for setup, modes in [('broken', range(8)), ('uneven', range(3))]:
    for mode in modes:
        n = f'm16.bezier.{setup}.mode{mode}'; P = pts(L16[n].split(' before:', 1)[1].split(' after:')[0])
        G(n, f"const o=H51.bez({json.dumps(P)},{BEZK});const pre=H41.G(o);E41.alignBezier(o,[2],{mode});const g=H41.G(o);g.pre=pre;return g", ' after:')
        NOPRE[n] = False
def chk_allknots(line, r):
    if err(r): return False, 'ours: %s' % r
    M = pts(line.split(' after:', 1)[1]); O = r['v']; bad = [i for i in range(len(M)) if i != 10 and not close(M[i], O[i])]
    d = lambda a, b: [y - x for x, y in zip(a, b)]; u = lambda v: [x / max(1e-12, sum(y * y for y in v) ** .5) for x in v]
    dm, do = u(d(M[9], M[10])), u(d(O[9], O[10]))
    if not close(dm, do): bad.append('P10 direction %s, measured %s' % ([round(x, 4) for x in do], [round(x, 4) for x in dm]))
    return not bad, ('points other than P10 and the direction of P10 from its knot (P10 itself was moved by a Translate whose result is not printed)' if not bad else 'differ at %s: measured %s ours %s' % (bad[:3], M[bad[0]] if isinstance(bad[0], int) else '', [round(x, 4) for x in O[bad[0]]] if isinstance(bad[0], int) else ''))
# input: the Bezier cubic, P2 as printed after (mode 0 does not move backward handles), P5 as in the broken tests, P10 moved down by 1 (its printed
# result depends only on its length, which is not printed: only its direction is compared)
ALLK = ("const o=H27.crv('crv',3,[[-6,0,0],[-4,3,0],[-2,0,0],[0,-3,0],[2,0,0],[4,3,0],[6,0,0]]);E41.setKnotMult(o,[1,2,3],3);const c=cpOf11(o),P=c.p.map(p=>p.slice());"
        "P[2]=[-2.1679,2.0547,0];P[5]=[-1.5667,-3.2,0];P[10]=[P[10][0],P[10][1]-1,0];E41.setCurve(o,{...c,p:P});E41.alignBezier(o,[1,2,3],0);return H41.G(o)")
C('m16.bezier.broken.allknots.mode0', ALLK, chk_allknots)

# ===================================================================== m16.crv.*: Merge / Stitch refused; Reparameterize knots
for nm in ['merge.touching', 'merge.gap', 'merge.lines']:
    UNM['m16.crv.' + nm] = 'Softimage refused every CrvMerge input form tried (whole curves, subcurves, ";" and ","); nothing created'
for nm in ['stitch.touching', 'stitch.gap']:
    UNM['m16.crv.' + nm] = 'Softimage refused every CrvStitch input form tried (curves, knots, subcurves); both arcs printed unchanged'
def chk_reparam(line, r):
    if err(r): return False, 'ours: %s' % r
    meas = {int(a): nums(b.rstrip(')')) for a, b in re.findall(r'<<reparam=(\d)>>([-\d.,E]+\))', line)}
    bad = ['reparam=%d measured %s ours %s' % (k, v, [round(x, 4) for x in r[str(k)]]) for k, v in meas.items() if not close(v, r[str(k)])]
    return not bad, '; '.join(bad) or 'knots for reparam 0..3 (control points kept)'
REP = ("const out={};for(const m of [0,1,2,3]){H27.reset();const o=%s;" + need('reparamCrv') + "E51.reparamCrv(o,m);const g=H41.G(o);out[m]=g.k;out['p'+m]=g.v}return out")
C('m16.crv.reparam.knots', REP % "H27.crv('crv',3,[[0,0,0],[0.2,1,0],[0.5,1.5,0],[4,2,0],[9,0,0],[9.5,-1,0]])", chk_reparam)
# the arc's moved control points were printed by the follow-up test m51.crv.reparam.arc.points (softimage-results21): rebuilt from them
_l21 = [l for l in open(os.path.join(os.path.dirname(G16), 'softimage-results21.txt')) if l.startswith('m51.crv.reparam.arc.points\t')][0]
ARCP = [nums(p) for p in re.search(r' P=([^ ]*)', _l21).group(1).split(';') if p.count(',') == 2]
C('m16.crv.reparam.arc', REP % ("(()=>{const a=H27.P('Arc','crvlist'),c=cpOf11(a);E41.setCurve(a,{...c,p:%s});return a})()" % json.dumps(ARCP)), chk_reparam)

# ===================================================================== m16.srf.*: Open/Close, Reparameterize, Insert Knot Curve, Snip, Delete Trim
def knots_after(seg):
    m = re.search(r'[;)]([-\d.E,]+?),? vknots=([-\d.E,]+?),?\)', seg)
    return (nums(m.group(1)), nums(m.group(2))) if m else (None, None)
def chk_srf(markers, ptsn=True):
    def f(line, r):
        if err(r): return False, 'ours: %s' % r
        bad = []; good = 0
        for mk, key in markers:
            seg = ';' + re.split(r' <<', line.split(mk, 1)[1])[0]
            ku, kv = knots_after(seg); o = r.get(key)
            if o is None: bad.append('%s: ours none' % mk); continue
            if ku is not None and not close(ku, o['ku'] or []): bad.append('%s u knots measured %s ours %s' % (mk.strip(), ku, o['ku']))
            if kv is not None and not close(kv, o['kv'] or []): bad.append('%s v knots measured %s ours %s' % (mk.strip(), kv, o['kv']))
            mp = re.search(r'surfmsh pts=(\d+)', seg)
            if mp and int(mp.group(1)) != len(o['v']): bad.append('%s points %d, measured %s' % (mk.strip(), len(o['v']), mp.group(1)))
            P = pts(seg) if ptsn else []
            if P and not all(close(a, b) for a, b in zip(P, o['v'])): bad.append('%s first points differ' % mk.strip())
            good += 1
        return not bad, '; '.join(bad) or '%d states: control point count, first printed points, u and v knots' % good
    return f
OC = "const out={};for(const [cu,cv] of %s){H27.reset();H27.P('%s','surfmsh');const o=sel;out.before=H51.S(o);" + need('srfOpenClose') + "E51.srfOpenClose(o,cu,cv);out[cu+''+cv]=H51.S(o)}return out"
C('m16.srf.openclose.grid', OC % ('[[1,0],[0,1],[1,1]]', 'Grid'), chk_srf([(' before:', 'before'), ('<<closeu=True closev=False>>', '10'), ('<<closeu=False closev=True>>', '01'), ('<<closeu=True closev=True>>', '11')]))
C('m16.srf.openclose.cylinder', OC % ('[[1,0],[0,1]]', 'Cylinder'), chk_srf([(' before:', 'before'), ('<<closeu=True>>', '10'), ('<<closev=True>>', '01')]))
NA['m16.srf.reparam.knots'] = 'reparamu / reparamv 0..3 on the grid: every knot vector unchanged (evenly spaced grid); AfterImage has no surface Reparameterize setting to sweep (its menu entry keeps the knots, as the default reparamu=reparamv=1 does here)'
INS = ("const out={};for(const m of [1,2]){H27.reset();H27.P('Grid','surfmsh');const o=sel;" + need('insertSrfKnot') + "E51.insertSrfKnot(o,'%s',3,m);out[m]=H51.S(o)}return out")
for d in 'uv':
    C(f'm16.srf.insertknot.knotcrv{d}3', INS % d, chk_srf([(' applied ', '1'), ('<<knotval=0.5>>', '1'), ('<<insdomain=1>>', '1'), ('<<multiplicity=2>>', '2'), ('<<SubSurfaceIndex=1>>', '1')]))
    C(f'm16.srf.snip.knotcrv{d}3', "H27.P('Grid','surfmsh');const o=sel;" + need('snipSrf') + f"E51.snipSrf(o,'{d}',3);return {{s:H51.S(o),n:objs.length}}",
      (lambda f: lambda line, r: (lambda ok, t: (ok and not err(r) and r['n'] == 1, t + ('' if err(r) or r['n'] == 1 else '; ours made %d objects, measured: one, in place' % r['n'])))(*f(line, r if err(r) else {'s': r['s']})))(chk_srf([(' grid:', 's')])))
UNM['m16.srf.deletetrim'] = 'Softimage refused DeleteTrim on the whole object, trimcrv[0] and trimcrv[*]: the trim operator stayed'

# ===================================================================== m16.poly.*
UNM['m16.poly.blend.edges'] = 'Softimage refused MeshBlend on the border edges of two mesh grids (";" and "," forms); nothing created'
UNM['m16.poly.blend.nurbsbndry'] = 'BlendSrf with a mesh output on two NURBS boundaries made an EMPTY polygon mesh (0 points): no result to compare'
UNM['m16.poly.extract.params'] = 'ExtractPolygonsOp has no settings to toggle (its parameter list printed empty); the new object was named Polygon_INTERNAL'
UNM['m16.zpoly.extract.deletecmd'] = 'not run in Softimage (no input argument found in the command definition)'

# ===================================================================== m16.skel.*
SK4 = ['bone', 'bone1', 'bone2', 'eff']
def chk_break(line, r):
    if err(r): return False, 'ours: %s' % r
    bad = []
    aft = line.split(' after:', 1)[1].split(' bone:bone', 1)[0]
    for nm, a, b, c_, d in re.findall(r'jnt16\[(\w+) joint.pseudoroot_active=(\w+) joint.chntype=(\d+) kine.local.cnspos=(\w+) joint.resplane=(\d+)\]', aft):
        if nm == 'eff': continue
        o = r['jnt'][nm]; m = {'pseudoroot_active': a == 'True', 'chntype': int(b), 'cnspos': c_ == 'True', 'resplane': int(d)}   # the effector carries no joint settings in AfterImage (printed False / 0 / True / 0)
        for k, v in m.items():
            if o.get(k) != v: bad.append('%s %s=%s, measured %s' % (nm, k, o.get(k), v))
    ok2, t2 = chk_xf(SK4, ' dragged:')(line, {'xf': r['xf']})
    if not ok2: bad.append('after the drag: ' + t2)
    return not bad, '; '.join(bad) or 'joint settings after the break (pseudoroot_active, chntype, cnspos, resplane) and every bone / effector after the effector was dragged to 6,1,0'
BRK = ("H51.CHAIN3();" + need('breakChain') + "%s const jnt={};['bone','bone1','bone2'].forEach(n=>jnt[n]=E51.jnt(n));H51.drag('eff',[6,1,0]);return {jnt,xf:H51.XF()}")
C('m16.skel.break.bone1', BRK % "H27.pick('bone1');act('Create > Skeleton','Break Chain at Bone');", chk_break)
C('m16.skel.break.bone2', BRK % "H27.pick('bone2');act('Create > Skeleton','Break Chain at Bone');", chk_break)
C('m16.skel.break.twice', BRK % "H27.pick('bone1');act('Create > Skeleton','Break Chain at Bone');act('Create > Skeleton','Break Chain at Bone');", chk_break)
for nm in ['name', 'list', 'selected.noarg']:
    UNM['m16.skel.resetbone.' + nm] = 'Softimage refused ResetBoneToPreferredRotation ("Type mismatch") in this argument form too; the chain printed unchanged'
for nm in ['one', 'two', 'sel']:
    UNM['m16.skel.neutral.' + nm] = 'Softimage refused RemoveNeutralPose ("Type mismatch"); SetNeutralPose before it also left the neutral-pose values at 0 (nposx..=0)'
NA['m16.skel.spine.six.slanted'] = "AfterImage's Create Spine entry has no scripted form taking the hip / chest objects and the vertebra count (CreateSpine \"hip\", \"chest\", 6); not compared"
for nm in ['rootparent', 'names', 'five']:
    UNM['m16.zskel.tail.' + nm] = 'Softimage refused MakeTail in this argument form (failed, returned Empty; no object made)'
UNM['m16.zzskel.controlsplines'] = 'MakeControlSplines returned without creating anything (count 5->5)'
C('m16.skel.storepose.modes#apply', "H51.CHAIN3();H27.pick('bone');act('Create > Skeleton','Store Skeleton Pose');const b=H27.by('bone');b.rot[2]+=40;dirty(b);changed();H27.pick('bone');act('Create > Skeleton','Apply Skeleton Pose');return {xf:H51.XF()}",
  lambda line, r: (lambda ok, t: (ok, ('bones and effector back after the stored pose was applied (measured with a static-value source: the Skeleton Pose mode 4 scripted on the bones returned no source); ' if ok else '') + t))(*chk_xf(SK4, ' applied(')(line, r)))

# ===================================================================== m16.vol.*: volume deform
VSET = "H27.P('Sphere','polymsh');H27.menu('Get > Primitive > Control Object','Volume Deform');const V=sel;V.pos[0]+=3;dirty(V);H27.pick('sphere',V.name);H27.menu('Modify > Deform','by Volume');const o=H27.by('sphere'),pre=H41.G(o);"
G('m16.vol.sigetprim', "H27.P('Sphere','polymsh');const o=sel,pre=H41.G(o);H27.pick('sphere');H27.menu('Modify > Component','Attach/Detach Volume Deform');const g=H41.G(o);g.pre=pre;return g", ' applied:')
G('m16.vol.sigetprim#moved', "H27.P('Sphere','polymsh');const o=sel;H27.pick('sphere');H27.menu('Modify > Component','Attach/Detach Volume Deform');const V=objs.find(q=>q.name.startsWith('volume'));V.pos[0]+=3;dirty(V);changed();return H41.G(o)", ' moved:')
G('m16.vol.init', VSET + "const g=H41.G(o);g.pre=pre;return g", ' init:')
G('m16.vol.init#moved', VSET + "V.pos[0]+=1;dirty(V);changed();const g=H41.G(o);g.pre=pre;return g", ' moved:')
G('m16.vol.profile.ramp', VSET + "o.stack.find(s=>s.k==='byvol').p.profile51=[[0,0],[100,1]];dirty(o);changed();return H41.G(o)", ' ramp:')
G('m16.vol.profile.ramp#moved', VSET + "o.stack.find(s=>s.k==='byvol').p.profile51=[[0,0],[100,1]];V.pos[0]+=1;dirty(V);changed();return H41.G(o)", ' moved:')

# ===================================================================== m16.zzref.*: referenced models (AfterImage: New Model on the cube, Convert To Reference)
REF = "H27.P('Cube','polymsh');H27.pick('cube');act('Create > Model','New Model');const g=objs.find(o=>o.kind==='group');H27.pick(g.name);act('Modify > Model','Convert To Reference');"
ST = "const st=()=>({ref:!!g.refd,res:g.refd?g.refd.res:null,cube:!H27.by('cube').hidden&&(g.members||[]).includes('cube')});"
RESMENU = {0: 'OffLoaded', 1: 'First Resolution', 2: 'Second Resolution', 3: 'Third Resolution'}
def meas_state(seg):
    m = re.search(r'referenced_model=(\w+)', seg); a = re.search(r'active_resolution=(\d+)', seg)
    return {'ref': m.group(1) == 'True' if m else None, 'res': int(a.group(1)) if a else None, 'cube': 'cube:polymsh' in seg.split(' <<')[0]}
def chk_ref(markers):
    def f(line, r):
        if err(r): return False, 'ours: %s' % r
        bad = []
        for mk, key in markers:
            seg = line.split(mk, 1)[1]; m = meas_state(seg); o = r[key]
            for k in ('ref', 'res', 'cube'):
                if m[k] is None and k == 'res' and not m['ref']: continue
                if m[k] is not None and o[k] != m[k]: bad.append('%s %s: ours %s, measured %s' % (mk.strip(), k, o[k], m[k]))
        return not bad, '; '.join(bad) or 'referenced / active resolution / cube loaded, %d state(s)' % len(markers)
    return f
C('m16.zzref.import', REF + ST + "return {a:st()}", chk_ref([(' ref: ', 'a')]))
for nm, v in [('OffLoaded', 0), ('Low', 1), ('Medium', 2), ('High', 3)]:
    C(f'm16.zzref.resolution.{nm}', REF + ST + f"act('Modify > Model > Set Resolution','{RESMENU[v]}');return {{a:st()}}", chk_ref([(' after:', 'a')]))
C('m16.zzref.resolution.numbers', REF + ST + "const out={};[0,1,2,3].forEach((v,i)=>{act('Modify > Model > Set Resolution',%s[v]);out['s'+i]=st()});act('Modify > Model > Set Resolution','First Resolution');out.s4=st();return out" % json.dumps(RESMENU),
  chk_ref([('<<res=0>>', 's0'), ('<<res=1>>', 's1'), ('<<res=2>>', 's2'), ('<<res=3>>', 's3'), ('<<res=3>>', 's3')]))
C('m16.zzref.makelocal', REF + ST + "act('Modify > Model','Make Referenced Model Local');return {a:st()}", chk_ref([(' local: ', 'a')]))
for nm, menu, mk in [('update', 'Update Referenced Model', ' updated: '), ('commit', 'Advanced > Commit To Reference', ' committed: '), ('adddelta', 'Add Empty Delta', ' after: ')]:
    P, Lb = ('Modify > Model > Advanced', 'Commit To Reference') if '>' in menu else ('Modify > Model', menu)
    C(f'm16.zzref.{nm}', REF + ST + f"const a=st();act('{P}','{Lb}');const b=st();return {{a:b,same:JSON.stringify(a)===JSON.stringify(b)}}",
      (lambda f: lambda line, r: (lambda ok, t: ('same' if ok and r.get('same') else ok, t + (' (measured: unchanged; ours too)' if ok and r.get('same') else '')))(*f(line, r)))(chk_ref([(mk, 'a')])))
UNM['m16.zzref.emptyref'] = 'Softimage refused CreateEmptyRefModel with a file that does not exist (nothing made)'

# ===================================================================== m16.prop.*: properties
def kv(s):
    return {k: v for k, v in re.findall(r'(\w+)=(.*?)(?= \w+=|\s*$)', s.strip())}
def norm(v):
    if isinstance(v, bool): return 'True' if v else 'False'
    if isinstance(v, (int, float)): return ('%.4f' % v).rstrip('0').rstrip('.')
    s = str(v)
    try: return ('%.4f' % float(s)).rstrip('0').rstrip('.') if s not in ('', 'True', 'False') else s
    except ValueError: return s
SKIPK = re.compile(r'path$|^imagefile$|^Name$|labelnote')   # install paths (machine-specific) and the name (compared with the list)
def prop16(line, name):
    m = re.search(r'prop16\[' + re.escape(name) + r'/[^ ]+ \{[^:]*: (.*?)\}\]', line)
    return kv(m.group(1)) if m else None
def chk_props(newname=None):
    def f(line, r):
        if err(r): return False, 'ours: %s' % r
        bad = []; M = re.search(r'props10\[([^\]]*)\]', line).group(1).rstrip(';').split(';')
        if M != r['list']: bad.append('properties %s, measured %s' % (r['list'][6:] if len(r['list']) > 6 else r['list'], M[5:]))
        n = 0
        if newname:
            mp = prop16(line, newname); ours = next((q for q in r['pp'] if q['name'] == newname), None)
            if mp is None: bad.append('no measured settings for %s' % newname)
            elif ours is None: bad.append('ours has no %s' % newname)
            else:
                for k, v in mp.items():
                    if SKIPK.search(k): continue
                    if k not in ours['params']: bad.append('%s missing' % k)
                    elif norm(ours['params'][k]) != norm(v): bad.append('%s=%s, measured %s' % (k, ours['params'][k], v))
                    else: n += 1
        return not bad, '; '.join(bad[:6]) or 'property list (name/type, order)' + (' and %d settings of %s' % (n, newname) if newname else '')
    return f
PR = "H27.P('Cube','polymsh');const o=sel;%sreturn {list:(typeof E51!=='undefined'&&E51.propList)?E51.propList(o):['(no property list in AfterImage)'],pp:o.pp51||[]}"
for nm, label, pname in [('rendermap', 'Render Map', 'RenderMap'), ('annotation.addprop', 'Annotation', 'Annotation'), ('attrdisplay', 'Attribute Display', 'AttributeDisplay'),
                         ('display', 'Display', 'Display'), ('geomapprox', 'Geometry Approximation', 'Geometry Approximation'), ('synoptic', 'Synoptic', 'Synoptic_Property'),
                         ('xfsetup', 'Transform Setup', 'Transform Setup'), ('override', 'Override', 'Override')]:
    C('m16.prop.' + nm, PR % f"H27.pick('cube');act('Get > Property','{label}');", chk_props(pname))
C('m16.prop.statickine', PR % "o.pos=[1,2,3];o.rot=[0,30,0];dirty(o);H27.pick('cube');act('Get > Property','Static KineState');", chk_props('Static_KineState'))
UNM['m16.prop.annotation.getprim'] = 'Softimage refused GetPrim "Annotation" with the cube selected (Invalid procedure call); nothing made'
C('m16.prop.udtemplate', PR % "H27.pick('cube');act('Get > Property > User Data Map','New Template');", chk_props('MappingTemplate'))
UNM['m16.prop.udtparam'] = 'AddParameter3 on the template failed (Object doesn\'t support this property); only the template was made (compared in m16.prop.udtemplate)'
UNM['m16.prop.udmap.templated'] = 'the template link could not be set (AddParameter3 failed, Set udm.Template: Type mismatch)'
UNM['m16.prop.udmap.cmd'] = 'Softimage refused CreateUserDataMap(, "cube.pnt[*]", "UDM16") (Invalid procedure call); nothing made'
for nm, menu in [('visibility', 'Visibility'), ('material', 'Materials'), ('geomapprox', 'Geometry Approximation')]:
    C('m16.prop.store.' + nm, PR % f"H27.pick('cube');act('Get > Property > Store in Override','{menu}');", chk_props('Override'))
C('m16.prop.store.visibility.cmd', PR % "H27.pick('cube');act('Get > Property > Store in Override','Visibility');", chk_props('Override'))
C('m16.prop.store.param', PR % "H27.pick('cube');act('Get > Property > Store in Override','Selected Properties');", chk_props())
def chk_delov(line, r):
    if err(r): return False, 'ours: %s' % r
    ms = re.findall(r'props10\[([^\]]*)\]', line)
    a, b = [x.rstrip(';').split(';') for x in ms[:2]]
    bad = [] if (a == r['before'] and b == r['after']) else ['before %s after %s, measured %s / %s' % (r['before'][6:], r['after'][6:], a[6:], b[6:])]
    return not bad, '; '.join(bad) or 'Override listed before, gone after'
C('m16.prop.deleteoverride', "H27.P('Cube','polymsh');const o=sel;H27.pick('cube');act('Get > Property','Override');const before=E51.propList(o);act('Get > Property','Delete Override');return {before,after:E51.propList(o)}", chk_delov)
# clusters with per-element values
def clsv(line):
    m = re.search(r'clsv16\[(\w+)/(\w+)/(\d+)\{(\w+)/(\w+)=(.*?) \{[^:]*: (.*?) \} \};\]', line)
    return m.groups() if m else None
def chk_wsym(line, r):
    if err(r): return False, 'ours: %s' % r
    g = clsv(line); name, comp, n, pname, ptype, vals, params = g; bad = []
    vals = [nums(x) for x in vals.split(';') if x.strip(',')]
    if r['cls'] != name: bad.append('cluster %s, measured %s' % (r['cls'], name))
    if r['n'] != int(n): bad.append('%d elements, measured %s' % (r['n'], n))
    if r['prop'] != pname: bad.append('property %s, measured %s' % (r['prop'], pname))
    ov = r['vals']
    if len(ov) != len(vals) or any(not close(a, b) for a, b in zip(vals, ov)):
        i = next((i for i, (a, b) in enumerate(zip(vals, ov)) if not close(a, b)), min(len(vals), len(ov)))
        bad.append('values differ at %d: measured %s ours %s' % (i, vals[i] if i < len(vals) else None, ov[i] if i < len(ov) else None))
    for k, v in kv(params).items():
        if k == 'Name': continue
        if k in r.get('params', {}) and norm(r['params'][k]) != norm(v): bad.append('%s=%s, measured %s' % (k, r['params'][k], v))
        if k not in r.get('params', {}): bad.append('setting %s not kept' % k)
    return not bad, '; '.join(bad) or '%s %s %s: %d values%s' % (name, pname, comp, len(vals), ' and settings' if params else '')
SYM = ("H27.P('%s','polymsh');const o=sel;H27.pick('%s');act('Get > Property','Symmetry Map');const c=(o.clusters||[]).find(q=>q.name==='SymmetryMapCls');"
       "if(!c)return {err:'no symmetry map'};return {cls:c.name,n:c.ids.length,prop:c.props[0],vals:Object.values(c.sym32||{}).pop().map.map(x=>[x]),params:c.par51||{}}")
C('m16.prop.symmap.cube', SYM % ('Cube', 'cube'), chk_wsym)
C('m16.prop.symmap.sphere', SYM % ('Sphere', 'sphere'), chk_wsym)
C('m16.prop.weightmap', "H27.P('Cube','polymsh');const o=sel;H27.pick('cube');act('Get > Property','Weight Map');const c=(o.clusters||[]).find(q=>q.name==='WeightMapCls');if(!c)return {err:'no weight map'};"
  "return {cls:c.name,n:c.ids.length,prop:c.props[0],vals:Object.values(c.wmap32||{}).pop().map(x=>[x]),params:c.par51||{}}", chk_wsym)
C('m16.prop.cav', "H27.P('Cube','polymsh');const o=sel;H27.pick('cube');act('Get > Property','Color At Vertices Map');const c=(o.clusters||[]).find(q=>q.name==='UV_Cluster_AUTO');if(!c)return {err:'no vertex colour cluster'};"
  "const p=c.props[c.props.length-1];return {cls:c.name,n:c.ids.length,prop:p,vals:((c.cav51||{})[p]||[]).slice(0,9),params:{datatype:0}}",
  lambda line, r: chk_wsym(line.replace('0.7529,1,;', '0.7529,1,;', 1), r) if err(r) else (lambda ok, t: (ok, t))(*chk_wsym(re.sub(r'(clsv16\[UV_Cluster_AUTO/sample/24\{Vertex_Color/vertexcolor=)((?:[^;]*;){8})', r'\1\2', line), r)))
def chk_pcvis(line, r):
    if err(r): return False, 'ours: %s' % r
    m = re.search(r'cls10\[(\w+):(\w+):(\d+)\{([^}]*)\}', line); bad = []
    nm, cp, n, props = m.groups(); props = [x.split('/')[0] for x in props.split(';') if x]
    if r['cls'] != nm or r['comp'] != {'poly': 'polygon'}[cp] or r['n'] != int(n): bad.append('cluster %s %s %d, measured %s %s %s' % (r['cls'], r['comp'], r['n'], nm, cp, n))
    if r['props'] != props: bad.append('cluster properties %s, measured %s' % (r['props'], props))
    mv = re.search(r'Visibility: (viewvis=\w+ rendvis=\w+ selectability=\w+)', line); vv = kv(mv.group(1))
    if any(norm(r['vis'].get(k)) != v for k, v in vv.items()): bad.append('visibility %s, measured %s' % (r['vis'], vv))
    return not bad, '; '.join(bad) or 'polygon cluster, its properties and visibility settings'
C('m16.prop.pcvis', "H27.P('Cube','polymsh');const o=sel;H27.comps('cube','polygon',[0,1]);act('Get > Property','Polygon Cluster Visibility');const c=(o.clusters||[]).find(q=>q.vis51);if(!c)return {err:'no polygon cluster'};return {cls:c.name,comp:c.comp,n:c.ids.length,props:c.props,vis:c.vis51}", chk_pcvis)
def chk_udm(line, r):
    if err(r): return False, 'ours: %s' % r
    bad = []
    for k, v in [('cls', 'udmcls'), ('prop', 'UDM'), ('n', 8), ('item0', 'hello16'), ('size0', 14), ('empty1', True)]:
        if r[k] != v: bad.append('%s %s, measured %s' % (k, r[k], v))
    return not bad, '; '.join(bad) or 'user data map on an 8-point cluster: item 0 set to hello16 (size 14), item 1 empty'
C('m16.prop.udmap.om', "H27.P('Cube','polymsh');const o=sel;" + need('userDataMap') + "const c=E51.userDataMap(o,null,'UDM');E51.udmSet(c,0,'hello16');const a=E51.udmItem(c,0),b=E51.udmItem(c,1);return {cls:c.name,prop:c.props[0],n:c.ids.length,item0:a.value,size0:a.size,empty1:b.empty}", chk_udm)
C('m16.zprop.gator', "H27.P('Cube','polymsh');H27.P('Sphere','polymsh');H27.tr('sphere',.5,0,0);E32.projection(H27.by('sphere'),'planarxy',0,1);H27.pick('cube','sphere');act('Get > Property','GATOR');const o=H27.by('cube');return {g:(o.gator51||[])[0]||null,cls:(o.clusters||[]).length}",
  lambda line, r: (lambda bad: (not bad, '; '.join(bad) or 'TransferAttributes (Gator) operator settings on the target, no cluster made on it'))(
      ['ours: %s' % r] if err(r) or not r.get('g') else [('%s=%s, measured %s' % (k, r['g'].get(k), v)) for k, v in kv(re.search(r'\{Gator: (.*?) \}', line).group(1)).items() if norm(r['g'].get(k)) != norm(v)] + (['ours made %d cluster(s) on the target' % r['cls']] if r['cls'] else [])))
for nm in ['connectproj', 'connectproj.si']:
    UNM['m16.zprop.' + nm] = 'Softimage refused ConnectToProjection / SIConnectToProjection (Unknown runtime error); cube1 got nothing'
UNM['m16.zprop.connectsupport'] = 'Softimage refused ConnectToSupport (Unknown runtime error); cube1 kept its own support'
UNM['m16.zprop.cameratextureproj'] = 'Softimage refused CameraTextureProj (Unknown runtime error); nothing made'
UNM['m16.prop.proj.Camera'] = 'Softimage refused CreateProjection with siTxtCamera (Unknown runtime error); nothing made'
UNM['m16.zprop.supportbbox'] = 'BBoxCns on the support left its transform as it was (0,0,0, scale 1) after the points were scaled in their own (unprinted) frames; the scaled points are not printed, so the UVs cannot be rebuilt'
NA['m16.zzprop.contourstretch'] = 'AfterImage builds no contour-stretch UV generator (entry stays recorded only); the measured UVs (256 samples, 1/8 steps where printed) are noted'
NA['m16.prop.udmap.cmd'] = None; del NA['m16.prop.udmap.cmd']
# texture projections and maps (chk_proj from cases41: support transform, cluster properties, object texture properties, UVs)
for nm, menu in [('proj.PlanarYZ', ('Texture Projection', 'Planar YZ')), ('proj.PlanarXZ', ('Texture Projection', 'Planar XZ')), ('proj.UniqueUV', ('Texture Projection', 'Unique UVs (polymesh)')),
                 ('tmap.UV', ('Texture Map', 'UV')), ('tmap.Camera', ('Texture Map', 'Camera'))]:
    C('m16.prop.' + nm, "H27.P('Cube','polymsh');const o=sel;H27.pick('cube');act('Get > Property > %s','%s');" % menu + OURPROJ, chk_proj)
C('m16.prop.proj.UniqueUV.sphere', "H27.P('Sphere','polymsh');const o=sel;H27.pick('sphere');act('Get > Property > Texture Projection','Unique UVs (polymesh)');" + OURPROJ, chk_proj)
C('m16.prop.tmap.UV.nurbsgrid', "H27.P('Grid','surfmsh');const o=sel;H27.pick('grid');act('Get > Property > Texture Map','UV');" + OURPROJ, chk_proj)
for ty in ['PlanarYZ', 'PlanarXZ']:
    n = f'm16.prop.proj.{ty}.p123'; P = pts(L16[n].split(' moved:', 1)[1])
    C(n, f"H27.P('Cube','polymsh');const o=sel;o.v={json.dumps(P)};dirty(o);changed();H27.pick('cube');act('Get > Property > Texture Projection','{ty[:6]} {ty[6:]}');" + OURPROJ, chk_proj)
C('m16.zprop.createprojection.default', "H27.P('Cube','polymsh');const o=sel;H27.pick('cube');act('Get > Property > Texture Projection','Create New Projection...');" + OURPROJ, chk_proj)
def chk_tmap(line, r):
    if err(r): return False, 'ours: %s' % r
    bad = []
    mc = re.search(r'cls10\[([^\]]*)\]', line).group(1)
    names = [x.split('/')[0] for x in re.findall(r'\{([^}]*)\}', mc)[0].split(';') if x] if mc else []
    if names != (r['cls'] or []): bad.append('cluster properties %s, measured %s' % (r['cls'], names))
    mp = prop16(line, 'Texture_Map'); o = r['map']
    if not o: bad.append('ours: no Texture_Map')
    else:
        for k, v in mp.items():
            if k == 'Name': continue
            if norm(o.get(k)) != norm(v): bad.append('%s=%s, measured %s' % (k, o.get(k), v))
    return not bad, '; '.join(bad) or 'Texture_Map on the object%s and its %d settings' % (' and the projection cluster' if names else '', len(mp))
TM = "H27.P('Cube','polymsh');const o=sel;%sH27.pick('cube');act('Get > Property > Texture Map','Texture Map');const c=(o.clusters||[]).find(q=>q.name==='Texture_Coordinates_AUTO');return {cls:c?c.props.slice():[],map:(o.tmap51||{}).Texture_Map||null}"
C('m16.prop.tmap.TextureMap.withproj', TM % "E32.projection(o,'planarxy',0,1);", chk_tmap)
C('m16.prop.tmap.TextureMap.bare', TM % "", chk_tmap)

# ===================================================================== m16.wave.* / m16.foot.*
# Wave: grid + Wave control object, ApplyOp Wave (menu with both selected), compared at each printed frame (setFrame); vel / type / dir set on the
# control object's settings, the op amplitude on the operator, the moved wave object by its position.
WV = {'default': '', 'vel5': 'W.ctl34.p.vel=5;', 'type1': 'W.ctl34.p.type=1;', 'dir1': 'W.ctl34.p.dir=1;', 'opampl1': "H27.by('grid').stack.find(q=>q.k==='wave').p.ampl=1;", 'moved': 'W.pos=[2,0,1];dirty(W);'}
for nm in ['default', 'vel5', 'type1', 'dir1', 'opampl1', 'moved']:
    for fr in (1, 6, 11, 21):
        G(f'm16.wave.grid.{nm}' + ('' if fr == 1 else f'#frame{fr}'), "H27.P('Grid','polymsh');H27.menu('Get > Primitive > Control Object','Wave');const W=sel;H27.pick('grid',W.name);H27.menu('Modify > Deform','Wave');" + WV[nm] + f"setFrame({fr});changed();const g=H41.G(H27.by('grid'));setFrame(1);return g", f' frame{fr}:')
G('m16.foot.onegrid', "H27.P('Grid','polymsh');H27.P('Sphere','polymsh');H27.tr('sphere',0,3,0);const o=H27.by('grid'),pre=H41.G(o);H27.pick('grid');act('Modify > Deform','Footprints  (ice)');const g=H41.G(o);g.pre=pre;return g", ' f8:')
UNM['m16.foot.gridsphere'] = 'Softimage refused ApplyICEOp "Footprints" on "grid;sphere" (Invalid procedure call); nothing applied'
