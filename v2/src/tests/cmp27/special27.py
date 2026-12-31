# compare27.py: non-geometry m27 cases (transforms, scene trees, selections, joints), and the tests that cannot be compared.
import re, json
CASES = []   # (test, JS body for H27.run, check(measured_line, ours) -> (ok, text))
def C(name, js, check): CASES.append((name, js, check))

# ---------------------------------------------------------------- Softimage refused the scripted command (or crashed): nothing to compare
_R = 'Softimage refused the scripted command: '
UNMEASURABLE = {
 'm27.gen.ContinuityManager': 'Softimage crashed during this test (the rerun line only lists the two grids before the command)',
 'm27.crvmod.InsertKnot': 'Softimage crashed during this test',
 'm27.crv.DrawCubicByBezierKnotPoints': _R + 'SICreateCurve with Bezier interpolation failed (Invalid procedure call)',
 'm27.crv.ExtractFromSurface': _R + 'CrvExtract on uisoline / knotcrv failed',
 'm27.crv.Merge': _R + 'ApplyGenOp CrvMerge failed (Invalid procedure call)',
 'm27.gen.Loft.Mesh': _R + 'ApplyGenOp Loft failed', 'm27.gen.Loft.Nurbs': _R + 'ApplyGenOp Loft failed',
 'm27.gen.CurveNet.Mesh': _R + 'ApplyGenOp CrvNet failed', 'm27.gen.CurveNet.Nurbs': _R + 'ApplyGenOp CrvNet failed',
 'm27.gen.Blend.Mesh': _R + 'ApplyGenOp MeshBlend failed', 'm27.gen.Blend.Nurbs': _R + 'ApplyGenOp BlendSrf failed',
 'm27.gen.SurfaceMerge': _R + 'ApplyGenOp SrfMerge failed', 'm27.gen.MeshMerge': _R + 'ApplyGenOp MeshMerge failed',
 'm27.gen.SnapBoundary': _R + 'ApplySnapFaceOp failed (the line lists the two grids unchanged)',
 'm27.comp.AttachVolumeDeform': _R + 'ApplyOp VolumeDeform failed (the sphere is listed unchanged)',
 'm27.crvmod.Inverse': _R + 'ApplyTopoOp / ApplyOp Inverse failed', 'm27.crvmod.ShiftU': _R + 'ApplyTopoOp / ApplyOp CrvShift failed',
 'm27.crvmod.Stitch': _R + 'ApplyTopoOp CrvStitch returned nothing; no geometry printed',
 'm27.crvmod.AlignBezierHandles': _R + 'the Bezier curve could not be built (SICreateCurve interpolation 2 refused); nothing printed',
 'm27.crvmod.AlignBezierHandlesBackToForward': _R + 'the Bezier curve could not be built; nothing printed',
 'm27.crvmod.AlignBezierHandlesForwardToBack': _R + 'the Bezier curve could not be built; nothing printed',
 'm27.srfmod.InsertKnotCurve': _R + 'ApplyTopoOp InsertSrfKnot returned nothing; no geometry printed',
 'm27.srfmod.RemoveKnot': _R + 'ApplyTopoOp RemoveSrfKnot returned nothing; no geometry printed',
 'm27.srfmod.ExtendToCurve': _R + 'ApplyTopoOp ExtendSrfToCrv returned nothing; no geometry printed',
 'm27.srfmod.Stitch': _R + 'ApplyTopoOp SrfStitch returned nothing; no geometry printed',
 'm27.srfmod.Snip': _R + 'ApplyTopoOp Snip returned nothing; no geometry printed',
 'm27.poly.AddPolygon': _R + 'ApplyTopoOp PolygonAdd failed',
 'm27.poly.FillHole': _R + 'ApplyTopoOp FillHole returned nothing; no geometry printed',
 'm27.poly.MeshSubdivideWithCenter.Cube.obj': _R + 'ApplyTopoOp MeshSubdivideWithCenter failed (cube unchanged)',
 'm27.poly.MeshSubdivideWithCenter.Grid.obj': _R + 'ApplyTopoOp MeshSubdivideWithCenter failed (grid unchanged)',
 'm27.poly.MeshSubdivideWithCenter.Cube.edge0': _R + 'ApplyTopoOp MeshSubdivideWithCenter failed (cube unchanged)',
 'm27.deform2.Footprints': _R + 'ApplyICEOp Footprints failed (grid unchanged)',
 'm27.prim.Object.StandIn': _R + 'GetPrim StandIn failed (the line describes the scene light)',
 'm27.prim.Object.GeometryShader': _R + 'GetPrim CustomPrimitive failed (the line describes the scene light)',
 'm27.skel.CreateChainFromCurve': _R + 'CreateChainFromCurve failed (wrong number of arguments); scene unchanged',
}
NA = {}

# ---------------------------------------------------------------- helpers
def nums(s): return [float(x) for x in s.strip(',').split(',') if x != '']
def close(a, b, tol=1e-3): return len(a) == len(b) and all(abs(x - y) <= tol for x, y in zip(a, b))
def xfs(text):
    """name@g... local@l... pairs (KIDS27 / SCN27 / POS) -> {name: global 9 values}"""
    return {m.group(1): nums(m.group(2)) for m in re.finditer(r'(\w+)@([-\d.,E+]+)', text) if m.group(1) != 'local'}
DEFAULT = {'Camera_Root', 'Camera', 'Camera_Interest', 'light'}   # the new scene's own camera rig and light: not objects in AfterImage
def cmpxf(meas, ours, names=None):
    bad = []
    for n in (names or [k for k in meas if k not in DEFAULT]):
        if n not in ours: bad.append('%s missing' % n); continue
        if not close(meas[n], ours[n]): bad.append('%s measured %s ours %s' % (n, meas[n], [round(x, 4) for x in ours[n]]))
    return bad
OURXF = "const XF=()=>{const r={};objs.forEach(o=>{r[o.name]=xf20(o).g.map(x=>+x.toFixed(5))});return r};"
TREE = "const TREE=()=>{const r={};objs.forEach(o=>{r[o.name]=o.parent||'Scene_Root'});return r};"

# ---------------------------------------------------------------- Get > Primitive > Implicit: type, name, transform, and the size the settings give
IMPL = {'Arc': lambda p, b: ('radius', max(b[3], b[4]), p['radius']), 'Circle': lambda p, b: ('radius', b[3], p['radius']),
        'Spiral': lambda p, b: ('startradius', max(abs(b[0]), b[3]), p['startradius']), 'Square': lambda p, b: ('length', b[3] - b[0], p['length']),
        'Bone': lambda p, b: ('length', b[3] - b[0], p['length']), 'Cone': lambda p, b: ('height', b[4] - b[1], p['height']),
        'Cube': lambda p, b: ('length', b[3] - b[0], p['length']), 'Cylinder': lambda p, b: ('height', b[4] - b[1], p['height']),
        'Disc': lambda p, b: ('outerradius', b[3], p['outerradius']), 'Grid': lambda p, b: ('ulength', b[3] - b[0], p['ulength']),
        'Sphere': lambda p, b: ('radius', b[3], p['radius']), 'Torus': lambda p, b: ('radius+sectionradius', b[3], p['radius'] + p['sectionradius'])}
def chk_impl(t):
    def f(line, r):
        m = re.search(r'type=(\w+) (\w+)@([-\d.,]+) \{\w+: ([^}]*)\}', line); typ, name, xf = m.group(1), m.group(2), nums(m.group(3))
        p = {k: float(v) for k, v in re.findall(r'(\w+)=(-?[\d.]+)(?= )', m.group(4) + ' ')}
        bad = []
        if r['name'] != name: bad.append('name %s, measured %s' % (r['name'], name))
        if not close(xf, r['xf']): bad.append('transform %s, measured %s' % (r['xf'], xf))
        what, ours, want = IMPL[t](p, r['box'])
        if abs(ours - want) > 1e-3: bad.append('%s %.4g (from the drawn shape), measured setting %.4g' % (what, ours, want))
        return not bad, ('; '.join(bad) or 'name %s, transform, %s %.4g' % (name, what, want)) + ' (settings not kept as settings in AfterImage; size checked on the drawn shape)'
    return f
for t in IMPL:
    C('m27.prim.Implicit.' + t, OURXF + "act('Get > Primitive > Implicit','%s');const o=sel,v=o.v,b=[0,1,2].map(k=>Math.min(...v.map(p=>p[k]))).concat([0,1,2].map(k=>Math.max(...v.map(p=>p[k]))));return {name:o.name,xf:XF()[o.name],box:b}" % t, chk_impl(t))

# ---------------------------------------------------------------- Get > Primitive > Control Object: name, transform; the settings are not held by AfterImage
def chk_ctl(line, r):
    m = re.search(r'type=(\w+) (\w+)@([-\d.,]+) \{([^:]*): ([^}]*)\}', line); name, xf = m.group(2), nums(m.group(3))
    bad = []
    if r['name'] != name: bad.append('name %s, measured %s' % (r['name'], name))
    if not close(xf, r['xf']): bad.append('transform %s, measured %s' % (r['xf'], xf))
    held = r.get('params')
    if not held: bad.append('its settings (%s) are not kept by AfterImage' % m.group(5).strip()[:80])
    else:   # round 39: every measured setting must be held with the measured value (and no extra ones)
        meas = dict(re.findall(r'(\w+)=(.*?)(?= \w+=| ?$)', m.group(5).strip()))
        hp = {k: ('True' if v is True else 'False' if v is False else str(v)) for k, v in held['p'].items()}
        def same(a, b):
            try: return abs(float(a) - float(b)) <= 1e-6
            except ValueError: return a.strip() == b.strip()
        for k, v in meas.items():
            if k not in hp: bad.append('setting %s not held' % k)
            elif not same(v, hp[k]): bad.append('%s=%s, measured %s' % (k, hp[k], v))
        bad += ['extra setting %s' % k for k in hp if k not in meas]
        if held.get('title') != m.group(4).strip(): bad.append('title %s, measured %s' % (held.get('title'), m.group(4).strip()))
    return not bad, '; '.join(bad) or 'name, transform and every setting value (%d)' % len(r['params']['p'])
for t, lab in [('Wave', 'Wave'), ('Attractor', 'Attractor'), ('Drag', 'Drag'), ('Eddy', 'Eddy'), ('Fan', 'Fan'), ('Gravity', 'Gravity'), ('Toric', 'Toric'),
               ('Turbulence', 'Turbulence'), ('Vortex', 'Vortex'), ('Wind', 'Wind'), ('VolumeDeform', 'Volume Deform')]:
    C('m27.prim.Object.' + t, OURXF + "act('Get > Primitive > Control Object','%s');const o=sel;return {name:o.name,xf:XF()[o.name],params:o.ctl34||null}" % lab, chk_ctl)
C('m27.prim.Object.Annotation', OURXF + "act('Get > Primitive','Annotation');const o=sel;return {name:o.name,xf:XF()[o.name],params:o.ctl34||null}", chk_ctl)

# ---------------------------------------------------------------- Get > Primitive > Model: how many objects the model brings
def chk_model(line, r):
    m = re.search(r'count[= ](\d+)(?:->(\d+))?', line); n = int(m.group(2) or m.group(1)) - 4
    mm = re.search(r'model=(\w+):#model', line)
    ok = r['n'] == n and r.get('model') == mm.group(1)
    return ok, 'objects made %d, measured %d (model %s, ours %s)' % (r['n'], n, mm.group(1), r.get('model'))
for t, lab in [('SkeletonManBasic', 'Skeleton - Man - Basic'), ('SkeletonManComplete', 'Skeleton - Man - Complete'), ('SkeletonWomanBasic', 'Skeleton - Woman - Basic'),
               ('SkeletonWomanComplete', 'Skeleton - Woman - Complete'), ('BipedBox', 'Biped - Box'), ('BipedSI3DSkeleton', 'Biped - SI|3D Skeleton'),
               ('BipedSkeleton', 'Biped - Skeleton'), ('BipedRig', 'Biped - Rig'), ('QuadrupedRig', 'Quadruped - Rig'), ('FaceMan', 'Face - Man'), ('FaceWoman', 'Face - Woman')]:
    C('m27.prim.Model.' + t, "const n0=objs.length;act('Get > Primitive > Model','%s');const m=objs.slice(n0).find(o=>o.kind==='model'||o.model);return {n:objs.length-n0,model:m?m.name:null}" % lab, chk_model)

# ---------------------------------------------------------------- Create > Curve > Draw ...: the tool fed the test's five points (as clicks at those places)
DRAWPTS = "[[-4,0,0],[-2,3,0],[0,0,0],[2,-3,0],[4,0,0]]"
def chk_crv(line, r):
    m = re.search(r'crvlist pts=(\d+) box=\S+ P=([^ ]*)', line); P = [nums(p) for p in m.group(2).split(';') if p.count(',') == 2][:int(m.group(1))]
    if r is None or r.get('err'): return False, 'ours: %s' % r
    v = r['v']
    if len(v) != len(P): return False, 'points %d, measured %d' % (len(v), len(P))
    d = max(max(abs(a - b) for a, b in zip(p, q)) for p, q in zip(P, v))
    return d <= 1e-3, ('max point difference %.4f' % d) if d > 1e-3 else 'control points'
for t, lab in [('DrawCubicByCVs', 'Draw Cubic by CVs'), ('DrawCubicByKnotPoints', 'Draw Cubic by Knot Points'), ('DrawLinear', 'Draw Linear')]:
    C('m27.crv.' + t, "act('Create > Curve','%s');tmp.pts=%s.map(p=>p.slice());const n0=objs.length;endDraw();return H27.G(objs[n0])" % (lab, DRAWPTS), chk_crv)
C('m27.crvmod.DeletePoint', "H27.P('Arc','crvlist');H27.pick('arc');act('Modify > Curve','Delete Point Tool');if(typeof delCurvePoint34==='function')delCurvePoint34(H27.by('arc'),3);else return {err:'the tool deletes drawn points picked in a view (no control-point form)'};endDraw();return H27.G(H27.by('arc'))", chk_crv)
for t, lab in [('AddPointByCVs', 'Add-Point Tool by CVs'), ('AddPointByKnotPoints', 'Add-Point Tool by Knot Points')]:
    C('m27.crvmod.' + t, "H27.P('Arc','crvlist');H27.pick('arc');act('Modify > Curve','%s');tmp.pts=[[6,2,0]];endDraw();return H27.G(H27.by('arc'))" % lab, chk_crv)

# ---------------------------------------------------------------- Create > Skeleton: the test's chain (Create2DSkeleton 0,0,0 -> 4,0,0, normal 0,0,1; AppendBone 6,3,0)
CHAIN = "run('Create2DSkeleton 0,0,0,4,0,0,0,0,1,0');run('AppendBone \"eff\",6,3,0');"
def chk_kids(names, tree=False):
    def f(line, r):
        meas = xfs(line.split('before:')[-1]); bad = cmpxf(meas, r['xf'], names)
        if tree:
            mt = {a: b for a, b in re.findall(r';?(\w+):\w+:(\w+)#', line)}
            for n in names:
                if mt.get(n) and r['tree'].get(n) != mt[n]: bad.append('%s parent %s, measured %s' % (n, r['tree'].get(n), mt[n]))
        if not bad and r.get('pre') and not cmpxf(meas, r['pre'], names): return 'same', 'global transforms%s of %s (measured: unchanged by the command; ours the same)' % (' and parents' if tree else '', ','.join(names))
        return not bad, '; '.join(bad) or 'global transforms%s of %s' % (' and parents' if tree else '', ','.join(names))
    return f
SK = ['root', 'bone', 'bone1', 'eff']
C('m27.skel.BreakChainAtBone', OURXF + TREE + CHAIN + "H27.pick('bone1');const pre=XF();act('%s','Break Chain at Bone');return {xf:XF(),tree:TREE(),pre}" % 'Create > Skeleton', chk_kids(SK, True))
C('m27.skel.AlignRootToFirstBone', OURXF + CHAIN + "H27.pick('root');const pre=XF();act('Create > Skeleton','Align Root to First Bone');return {xf:XF(),pre}", chk_kids(SK))
C('m27.skel.KeyAllBoneRotations', OURXF + CHAIN + "H27.pick('bone','bone1');const pre=XF();act('Create > Skeleton','Key All Bone Rotations');return {xf:XF(),pre}", chk_kids(['bone', 'bone1', 'eff']))
C('m27.skel.ChainUpVector', OURXF + CHAIN + "act('Get > Primitive','Null');const nl=sel;nl.pos=[0,0,5];H27.pick('bone',nl.name);const pre=XF();act('Create > Skeleton','Chain Up-Vector');return {xf:XF(),pre}", chk_kids(['bone', 'bone1', 'eff']))
C('m27.skel.ChainPreferredAxis', OURXF + CHAIN + "act('Get > Primitive','Null');const nl=sel;nl.pos=[0,0,5];H27.pick('bone',nl.name);const pre=XF();act('Create > Skeleton','Chain Preferred Axis');return {xf:XF(),pre}", chk_kids(['bone', 'bone1', 'eff']))
def chk_lim(kind):
    def f(line, r):
        m = dict(re.findall(r'(rot(?:min|max)[xyz]|rotlim_active)=(\S+)', line)); bad = []
        j = r.get('joint') or {}
        for k, v in m.items():
            o = j.get(k)
            if o is None: bad.append('%s not kept' % k); continue
            if k == 'rotlim_active': ok = str(o).lower() == v.lower()
            else: ok = abs(float(o) - float(v)) <= 1e-3
            if not ok: bad.append('%s=%s, measured %s' % (k, o, v))
        return not bad, '; '.join(bad) or 'rotation limits ' + ' '.join('%s=%s' % kv for kv in sorted(m.items()))
    return f
for t, lab in [('SetMinRotLimit', 'Set Minimum Rotation Limit'), ('SetMaxRotLimit', 'Set Maximum Rotation Limit')]:
    C('m27.skel.' + t, CHAIN + "const b=H27.by('bone');b.rot[2]+=20;dirty(b);changed();H27.pick('bone');act('Create > Skeleton','%s');const s=(typeof joint34==='function')?joint34(b):((b.chain&&b.chain.joint)||null);return {joint:s}" % lab, chk_lim(t))
def chk_symm(line, r):
    meas = xfs(line.split('scene[', 1)[1].split(']')[0]); mt = {a: b for a, b in re.findall(r';?(\w+):\w+:(\w+)#', line)}
    bad = cmpxf(meas, r['xf'])
    for n in meas:
        if n in DEFAULT: continue
        if n in r['tree'] and mt.get(n) and r['tree'][n] != mt[n]: bad.append('%s parent %s, measured %s' % (n, r['tree'][n], mt[n]))
    extra = [n for n in r['xf'] if n not in meas]
    if extra: bad.append('ours also has %s' % extra)
    sm = re.search(r'sel\[([^\]]*)\]', line); ms = [x for x in sm.group(1).split(';') if x] if sm else []
    if sm and sorted(ms) != sorted(r['sel']): bad.append('selection %s, measured %s' % (r['sel'], ms))
    return not bad, '; '.join(bad) or 'scene (names, parents, global transforms) and selection'
C('m27.skel.DuplicateSymmetry.chain', OURXF + TREE + CHAIN + "H27.tr('root',2,1,0);H27.pick('root');const pre=XF();act('Create > Skeleton','Duplicate Symmetry');return {xf:XF(),tree:TREE(),sel:sels.map(o=>o.name)}", chk_symm)
C('m27.skel.DuplicateSymmetry.cube', OURXF + TREE + "H27.P('Cube','polymsh');H27.tr('cube',3,1,2);H27.ro('cube',10,20,30);H27.pick('cube');act('Create > Skeleton','Duplicate Symmetry');return {xf:XF(),tree:TREE(),sel:sels.map(o=>o.name)}", chk_symm)
def chk_neutral(line, r):
    m = re.search(r'set:cube@([-\d.,]+) local@([-\d.,]+)', line); g, l = nums(m.group(1)), nums(m.group(2))
    bad = []
    if not close(g, r['g']): bad.append('global %s, measured %s' % (r['g'], g))
    if not close(l, r['l']): bad.append('local %s, measured %s' % (r['l'], l))
    return not bad, ('; '.join(bad) or 'after Set Neutral Pose: global and local values') + ' (Remove Neutral Pose: Softimage refused the scripted call)'
C('m27.skel.SetRemoveNeutralPose', "H27.P('Cube','polymsh');H27.tr('cube',1,2,3);H27.ro('cube',10,20,30);H27.pick('cube');act('Create > Skeleton','Set Neutral Pose');const x=xf20(H27.by('cube'));return {g:x.g.map(v=>+v.toFixed(5)),l:x.l.map(v=>+v.toFixed(5))}", chk_neutral)
UNMEASURABLE['m27.skel.ResetBoneToPreferredRotation'] = _R + 'ResetBoneToPreferredRotation failed (Type mismatch); the bone is listed unchanged'

# ---------------------------------------------------------------- Create > Model > New Model
C('m27.model.NewModel', OURXF + TREE + "H27.P('Cube','polymsh');H27.P('Sphere','polymsh');H27.tr('sphere',5,0,0);H27.pick('cube','sphere');act('Create > Model','New Model');return {xf:XF(),tree:TREE(),sel:sels.map(o=>o.name)}", chk_symm)

# ---------------------------------------------------------------- Create > Text > Curves (the text dialog answered with its default)
C('m27.text.Curves', "const _ask=ask;ask=(t,f,cb)=>cb(f.map(x=>x[1]));try{const n0=objs.length;act('Create > Text','Curves');return H27.G(objs[n0])}finally{ask=_ask}", chk_crv)

# ---------------------------------------------------------------- Modify > Component > Set User Normals (cube, CreateUserNormals, then the command on points 0 and 1)
def chk_unrm(line, r):
    m = re.search(r'after: ?unrm\[sample/User_Normal_Property=([^\]]*)\]', line) or re.search(r'unrm\[sample/User_Normal_Property=([^\]]*)\]', line)
    meas = [nums(x) for x in m.group(1).split(';') if x]
    if r is None or r.get('err'): return False, 'ours: %s' % r
    ours = r['s']
    if ours is None: return len(meas) == 0, 'ours: no user normals; measured %d samples' % len(meas)
    if len(ours) < len(meas): return False, 'ours %d samples, measured %d' % (len(ours), len(meas))
    bad = [i for i, (a, b) in enumerate(zip(meas, ours)) if not close(a, b)]
    return not bad, ('%d of %d samples differ (first: sample %d measured %s ours %s)' % (len(bad), len(meas), bad[0], meas[bad[0]], [round(x, 4) for x in ours[bad[0]]])) if bad else 'all %d samples' % len(meas)
# ours per sample: polygon by polygon, corner by corner: the user normal of that corner's point (AfterImage keeps one normal per point)
SAMPLES = "const SMP=o=>o.uns34?o.uns34.map(n=>n.slice()):(o.un?o.f.flatMap(l=>l.map(i=>o.un[i].slice())):null);"
for t, lab in [('Average', 'Average'), ('Vertex', 'Vertex'), ('Polygon', 'Polygon'), ('Invert', 'Invert'), ('Normalize', 'Normalize'), ('Reset', 'Reset'), ('User', 'User'), ('Auto', 'Auto')]:
    C('m27.unrm.' + t, SAMPLES + "H27.P('Cube','polymsh');H27.pick('cube');act('Modify > Component > Set User Normals','User');H27.comps('cube','point',[0,1]);act('Modify > Component > Set User Normals','%s');return {s:SMP(H27.by('cube'))}" % lab, chk_unrm)
C('m27.unrm.CopyPaste', SAMPLES + "H27.P('Cube','polymsh');H27.pick('cube');act('Modify > Component > Set User Normals','User');H27.comps('cube','point',[0]);act('Modify > Component > Set User Normals','Polygon');act('Modify > Component > Set User Normals','Copy');H27.comps('cube','point',[1,2]);act('Modify > Component > Set User Normals','Paste');return {s:SMP(H27.by('cube'))}", chk_unrm)

# ---------------------------------------------------------------- Modify > Component > Mark Hard Edge/Vertex, Set Edge/Vertex Crease Value (cube)
def chk_hard(line, r):
    m = re.search(r'hard\[([^\]]*)\] crease\[([^\]]*)\]', line)
    mh = sorted(int(x) for x in m.group(1).split(',') if x); mc = {int(a): float(b) for a, b in re.findall(r'(\d+)=([-\d.]+)', m.group(2))}
    oh = sorted(r['hard']); oc = {int(k): v for k, v in r['crease'].items()}
    bad = []
    if mh != oh: bad.append('hard edges %s, measured %s' % (oh, mh))
    if set(mc) != set(oc) or any(abs(mc[k] - oc[k]) > 1e-3 for k in mc): bad.append('crease %s, measured %s' % (oc, mc))
    if not bad and not mh and not mc: return 'same', 'no hard edge, no crease (measured: nothing reported after the command; ours the same)'
    return not bad, '; '.join(bad) or 'hard edges %s crease %s' % (mh, mc)
# ours: an edge's crease as the original reports it: 10 for a hard edge, else its crease value
HARDJS = "const o=H27.by('cube'),E=edges(o),H=(o.hard32||{e:{}}).e,Cr=(o.crease32||{e:{}}).e,hard=[],crease={};E.forEach((e,i)=>{const k=E32.key(e[0],e[1]);if(H[k]){hard.push(i);crease[i]=10}else if(Cr[k]>0)crease[i]=Cr[k]});return {hard,crease}"
for c, comps in [('edge', "'edge',[0,1]"), ('pnt', "'point',[0]")]:
    C('m27.comp.MarkHardEdgeVertex.' + c, "H27.P('Cube','polymsh');H27.comps('cube',%s);act('Modify > Component','Mark Hard Edge/Vertex');" % comps + HARDJS, chk_hard)
    C('m27.comp.SetEdgeCreaseValue.' + c, "H27.P('Cube','polymsh');H27.comps('cube',%s);act('Modify > Component','Set Edge/Vertex Crease Value');" % comps + HARDJS, chk_hard)

# ---------------------------------------------------------------- Edit menu
def chk_selall(line, r):
    ms = [x for x in re.search(r'sel\[([^\]]*)\]', line).group(1).split(';') if x and x not in DEFAULT]
    return sorted(ms) == sorted(r['sel']), 'selection %s, measured %s (the scene camera rig and light are not objects in AfterImage)' % (r['sel'], ms)
C('m27.edit.SelectAll', "H27.P('Cube','polymsh');H27.P('Sphere','polymsh');H27.pick('cube');act('Edit','Select All');return {sel:sels.map(o=>o.name)}", chk_selall)
C('m27.edit.DeleteSelected', OURXF + TREE + "H27.P('Cube','polymsh');H27.P('Sphere','polymsh');H27.pick('cube');act('Edit','Delete Selected');return {xf:XF(),tree:TREE(),sel:sels.map(o=>o.name)}", chk_symm)
def chk_undo(line, r):
    u = xfs(line.split('undo:', 1)[1].split('redo:')[0]); d = xfs(line.split('redo:', 1)[1])
    bad = ['undo: ' + b for b in cmpxf(u, r['undo'])] + ['redo: ' + b for b in cmpxf(d, r['redo'])]
    return not bad, '; '.join(bad) or 'scene after Undo and after Redo'
C('m27.edit.UndoRedo', OURXF + "H27.P('Cube','polymsh');run('Translate \"cube\", 1, 2, 3');act('Edit','Undo');const u=XF();act('Edit','Redo');return {undo:u,redo:XF()}", chk_undo)
UNMEASURABLE['m27.poly.TurnPolygonInternalEdges'] = _R + 'TurnEdgeOp returned no operator; the line ends before the result (only the triangulated grid before it is printed)'
UNMEASURABLE['m27.poly.BridgeBoundaryEdges'] = _R + 'BridgeEdges returned no operator; the line ends before the result (only the holed cylinder before it is printed)'
NA['m27.poly.WeldTwoEdges'] = 'ApplyTopoOp WeldTwoEdges left the grid unchanged; AfterImage has no Weld Two Edges entry in the Model panel to compare'

# ---------------------------------------------------------------- Modify > Deform > Cluster Center (CreateClusterCenterWithNull): the centre null
def chk_ccnull(line, r):
    m = re.search(r';(\w+):null:(\w+)#-?\d+ \1@([-\d.,]+)', line); name, par, g = m.group(1), m.group(2), nums(m.group(3))
    bad = []
    if r.get('name') != name: bad.append('name %s, measured %s' % (r.get('name'), name))
    if r.get('parent') != par: bad.append('parent %s, measured %s' % (r.get('parent'), par))
    if not close(g[:3], r['g'][:3]): bad.append('position %s, measured %s' % (r['g'][:3], g[:3]))
    return not bad, '; '.join(bad) or 'centre null: name, parent, position'
C('m27.deform2.ClusterCenterWithNull', "H27.P('Sphere','polymsh');H27.comps('sphere','point',[1,10,11,12]);act('Modify > Deform','Cluster Center');const c=sel;return {name:c.name,parent:c.parent||'Scene_Root',g:xf20(c).g.map(x=>+x.toFixed(5))}", chk_ccnull)
NA['m27.gen.ExtractPolygons.delete'] = ('the test could not choose the delete form (ExtractPolygonsOp has no delete/keep setting; the line equals .keep, the source '
                                        'cube unchanged); AfterImage\'s "Extract Polygons (delete)" entry removes the polygons from the source, which this test did not measure')
