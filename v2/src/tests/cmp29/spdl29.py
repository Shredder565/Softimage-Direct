#!/usr/bin/env python3
# Reads Softimage SPDL files (parameter lists and Layout sections) and writes ppg.json: one entry per settings page AfterImage has
# on the Model side (deformers, polygon tools, primitives, generators, transform and visibility pages).
# Starting values: measured read-back in the Softimage result files first, then the factory preset (factory*.json), then the SPDL Value, then 0/False.
import re, os, json, glob, sys
D1 = '/mnt/user-data/uploads/Softimage 2015 SP2/Application/spdl'
D2 = '/mnt/user-data/uploads/Softimage/ADSK/SI/Application/spdl'
GOLD = '/home/claude/preview-src/golden'
OUT = '/home/claude/preview-src/cmp29/ppg.json'

def find(fn):
    for d in (D1, D2):
        for f in os.listdir(d):
            if f.lower() == fn.lower(): return os.path.join(d, f)
    return None

def clean(s):
    # strip // and /* */ comments outside strings
    out = []; i = 0; n = len(s); ins = False
    while i < n:
        c = s[i]
        if ins:
            out.append(c)
            if c == '"': ins = False
            i += 1; continue
        if c == '"': ins = True; out.append(c); i += 1; continue
        if s.startswith('//', i):
            j = s.find('\n', i); i = n if j < 0 else j; continue
        if s.startswith('/*', i):
            j = s.find('*/', i); i = n if j < 0 else j + 2; continue
        out.append(c); i += 1
    return ''.join(out)

TOK = re.compile(r'"[^"\n]*"|[{};=,]|[^\s{};=,"]+')
def toks(s): return TOK.findall(s)

def block(t, i):
    """t[i] is just past '{'. Returns (list of statements, new index). A statement is (header tokens, sub-block or None)."""
    st = []; cur = []
    while i < len(t):
        x = t[i]
        if x == '}':
            if cur: st.append((cur, None))
            return st, i + 1
        if x == '{':
            sub, i = block(t, i + 1); st.append((cur, sub)); cur = []; continue
        if x == ';':
            st.append((cur, None)); cur = []; i += 1; continue
        cur.append(x); i += 1
    if cur: st.append((cur, None))
    return st, i

def unq(x): return x[1:-1] if x.startswith('"') else x

def num(x):
    x = x.strip()
    if x.upper() in ('MIN', 'MAX'): return x.upper()
    try:
        v = float(x); return int(v) if v == int(v) and 'e' not in x.lower() and '.' not in x else v
    except: return x

def parse_param(sub):
    p = {}
    for h, b in sub:
        if not h: continue
        k = h[0]
        if k == 'Items' and b is not None:
            items = []; flat = [y for hh, _ in b for y in hh + [';']]
            j = 0
            while j < len(flat):
                if flat[j].startswith('"') and j + 2 < len(flat) and flat[j + 1] == '=':
                    items.append([unq(flat[j]), num(flat[j + 2])]); j += 3
                else: j += 1
            p['items'] = items; continue
        if '=' in h:
            q = h.index('='); val = ' '.join(h[q + 1:])
            p[k] = val
            if b is not None: p[k + '_block'] = {hh[0]: ' '.join(hh[2:]) for hh, _ in b if hh}
        elif b is not None:
            p[k + '_block'] = b
    return p

def rng(s):
    if not s: return None
    m = re.match(r'\s*(\S+)\s+to\s+(\S+)', s, re.I)
    return [num(m.group(1)), num(m.group(2))] if m else None

def parse_file(fn, seen=None):
    """Returns dict: sets (list of {name, params(ordered list)}), defaults overrides, layout (raw statements) or None."""
    path = find(fn)
    if not path: return None
    seen = seen or set()
    if path in seen: return {'sets': [], 'defaults': {}, 'layout': None, 'files': []}
    seen.add(path)
    s = open(path, encoding='latin-1').read().replace('\r', '')
    s = clean(s)
    # inline "x.spdl" inside a layout: a layout fragment from another file
    s = re.sub(r'\binline\s+("[^"]+")', r'__inline \1;', s)
    # Logic blocks hold VBScript: drop them
    m = re.search(r'\n\s*Logic\s*\{', s)
    while m:
        i = m.end(); d = 1
        while i < len(s) and d:
            d += {'{': 1, '}': -1}.get(s[i], 0); i += 1
        s = s[:m.start()] + '\n' + s[i:]
        m = re.search(r'\n\s*Logic\s*\{', s)
    inc = re.findall(r'^\s*include\s+"([^"]+)"', s, re.M)
    res = {'sets': [], 'defaults': {}, 'layout': None, 'layouts': {}, 'files': [os.path.basename(path)]}
    for f in inc:
        if f.lower() == 'operatorclassification.spdl': continue
        r = parse_file(f, seen)
        if r is None: res.setdefault('missing_includes', []).append(f)
        if r:
            res.setdefault('missing_includes', []).extend(r.get('missing_includes', []))
            res['sets'] += r['sets']; res['defaults'].update(r['defaults']); res['files'] += r['files']
            if r['layout'] and not res['layout']: res['inherited_layout'] = r['layout']
    t = toks(s); top, _ = block(t + ['}'], 0)
    for h, b in top:
        if b is None: continue
        for kw in ('PropertySet', 'Defaults', 'Layout'):
            if kw in h: h = h[h.index(kw):]; break
        if h and h[0] == 'PropertySet':
            name = unq(h[1]) if len(h) > 1 else ''; params = []
            for hh, bb in b:
                if hh and hh[0] == 'Parameter' and bb is not None:
                    p = parse_param(bb); p['id'] = unq(hh[1]); params.append(p)
            res['sets'].append({'name': name, 'params': params, 'file': os.path.basename(path)})
        elif h and h[0] == 'Defaults':
            for hh, bb in b:
                if hh and bb is not None: res['defaults'][hh[0].lower()] = parse_param(bb)
        elif h and h[0] == 'Layout':
            nm = unq(h[1]) if len(h) > 1 else 'Default'
            res['layouts'][nm] = b
            if nm.lower() == 'default' or res['layout'] is None: res['layout'] = b
    return res

def fragment(fn):
    """layout fragment file used by inline: its text is a list of layout statements"""
    path = find(fn)
    if not path: return None
    s = clean(open(path, encoding='latin-1').read().replace('\r', ''))
    t = toks(s); st, _ = block(t + ['}'], 0); return st

def widget(p):
    ty = p.get('Type', '').strip(); ui = unq(p.get('UIType', '').strip()).lower()
    if ty in ('VT_EMPTY',): return None
    if p.get('items') and ui in ('', 'combo'): return 'combo'
    if ui == 'radio': return 'radio'
    if ui == 'combo': return 'combo'
    if ty == 'VT_BOOL' or ty == '8195' and False: return 'check'
    if ui == 'check': return 'check'
    if ty == 'VT_BSTR': return 'text'
    if ui in ('static',): return 'static'
    if ui == 'nocontrol': return None
    if ty in ('VT_UNKNOWN', 'VT_BLOB'): return 'fcurve' if 'fcurve' in json.dumps(p).lower() or 'profile' in p['id'].lower() else 'custom'
    if ui in ('number', 'dscontrol'): return 'number'
    if ty in ('VT_R8', 'VT_R4', 'VT_I4', 'VT_UI4', 'VT_I2', 'VT_UI2', 'VT_UI1'):
        # a slider needs a span: a finite UI range, else a finite hard range; without one the control is a number box
        for r in (rng(p.get('UIRange')), rng(p.get('Range'))):
            if r and not any(str(x).upper() in ('MIN', 'MAX') for x in r): return 'slider'
        return 'number'
    return 'custom'

def typedef(p):
    ty = p.get('Type', '').strip()
    if ty == 'VT_BOOL': return False
    if ty == 'VT_BSTR': return ''
    if ty in ('VT_UNKNOWN', 'VT_BLOB', 'VT_EMPTY'): return None
    return 0

def pval(p):
    v = p.get('Value')
    if v is None: return typedef(p)
    v = v.strip()
    if p.get('Type', '').strip() == 'VT_BOOL': return v.lower() in ('true', '1', '-1')
    if v.startswith('"'): return unq(v)
    n = num(v); return n if isinstance(n, (int, float)) else v

# ---------------------------------------------------------------- measured read-back of the settings right after applying (result files)
MEAS = {}
def measured():
    for f in sorted(glob.glob(GOLD + '/softimage-results*.txt')):
        for line in open(f, encoding='latin-1'):
            if '\t' not in line: continue
            name, res = line.rstrip('\n').split('\t', 1)
            if res.startswith('ERROR'): continue
            for m in re.finditer(r'\{([^:{}]*):([^{}]*)\}', res):
                title = m.group(1).strip(); body = m.group(2)
                kv = re.findall(r'(\w+)=(\S*)', body)
                if not kv: continue
                MEAS.setdefault(name, []).append((title, dict(kv)))
measured()
def mconv(v):
    if v in ('True', 'False'): return v == 'True'
    try:
        x = float(v); return int(x) if x == int(x) else x
    except: return v

def meas_for(prefixes, title=None):
    for pre in prefixes:
        for k, lst in MEAS.items():
            if k == pre or k.startswith(pre + '\t'):
                for t, kv in lst:
                    if title is None or t == title: return {a.lower(): mconv(b) for a, b in kv.items()}, k
    return None, None

FAC = {}
for fn in ('factory.json', 'factory-prim.json'):
    FAC[fn] = json.load(open('/home/claude/preview-src/' + fn))

# ---------------------------------------------------------------- one page
def build_set(r, setname=None, overrides=None, factory=None, meas=None, title=None):
    """r: parse_file result. Returns {name, file(s), params:{id:{...}}, layout:[nodes]}"""
    allp = {}; order = []; setlabel = None
    for S in r['sets']:
        for p in S['params']:
            pid = p['id']; low = pid.lower()
            if low not in allp: order.append(low)
            q = allp.get(low, {}); q.update(p); allp[low] = q
            if p.get('Type', '').strip() == 'VT_EMPTY' and S is r['sets'][-1] and setlabel is None:
                setlabel = unq(p.get('Name', '').strip())
    for low, d in r['defaults'].items():
        if low in allp:
            for k, v in d.items():
                if k != 'id': allp[low][k] = v
    params = {}
    for low in order:
        p = allp[low]; caps = p.get('Caps', '')
        w = widget(p)
        e = {'id': p['id'], 'label': unq(p.get('Name', p['id']).strip()), 'type': p.get('Type', '').strip(), 'widget': w,
             'range': rng(p.get('Range')), 'uirange': rng(p.get('UIRange')), 'spdl_default': pval(p)}
        if p.get('items'): e['items'] = p['items']
        if 'UnInspectable' in caps or 'uninspectable' in caps.lower(): e['hidden'] = True
        e['default'] = e['spdl_default']; e['default_src'] = 'spdl' if 'Value' in p else 'type'
        if factory and low in factory and factory[low] is not None:
            e['default'] = factory[low]; e['default_src'] = 'factory preset'
        if meas and low in meas:
            v = meas[low]
            if e['widget'] in ('fcurve', 'custom'): pass
            else: e['default'] = v; e['default_src'] = 'measured'
        if e['widget'] == 'check' and isinstance(e['default'], (int, float)) and not isinstance(e['default'], bool): e['default'] = bool(e['default'])
        params[low] = e
    if overrides:
        for k, v in overrides.items(): params.setdefault(k, {}).update(v)
    lay = r['layout'] if r['layout'] is not None else r.get('inherited_layout')
    if lay is not None and meas:
        # parameters the layout names but whose definition sits in an include file that is not in the install folders (C3DSpatialDeform.spdl):
        # their script name and starting value are measured; their caption, range and control are not sourced
        for pid in re.findall(r"\('([^']+)'", repr([x for x in flat(lay)])):
            low = pid.lower()
            if low not in params and low in meas:
                v = meas[low]
                params[low] = {'id': pid, 'label': None, 'label_src': ('not sourced (defined in ' + ', '.join(r['missing_includes']) + ', not in the install)') if r.get('missing_includes') else 'not sourced (the layout names it, but the file does not define it)',
                               'type': 'VT_BOOL' if isinstance(v, bool) else 'VT_R8', 'widget': 'check' if isinstance(v, bool) else 'number', 'range': None, 'uirange': None,
                               'default': v, 'default_src': 'measured', 'widget_src': 'not sourced (check box for a True/False value, else a number box: the range is not known)'}
    tree = layout(lay, params) if lay is not None else auto(params, setlabel or (r['sets'][-1]['name'] if r['sets'] else ''))
    return {'name': title or setlabel or (r['sets'][-1]['name'] if r['sets'] else ''), 'propertyset': r['sets'][-1]['name'] if r['sets'] else '',
            'files': r['files'], 'params': params, 'layout': tree, 'auto_layout': lay is None}

def flat(st):
    for h, b in st:
        if b is not None: yield from flat(b)
        elif h and h[0].lower() not in ('button', '__inline'): yield (h[0],)

def auto(params, label):
    # no Layout section: the page lists every inspectable parameter in the order of the file, in one tab named after the property
    kids = [{'t': 'param', 'id': p['id']} for p in params.values() if p['widget'] and not p.get('hidden')]
    return [{'t': 'tab', 'label': label, 'children': kids}]

def layout(st, params):
    out = []
    for h, b in st:
        if not h: continue
        k = h[0]
        if k.lower() in ('tab', 'group') and b is not None:
            lab = unq(h[1]) if len(h) > 1 and h[1].startswith('"') else ''
            opts = [x for x in h[1:] if x not in (',',) and not x.startswith('"')]
            n = {'t': k.lower(), 'label': lab, 'children': layout(b, params)}
            if opts: n['opts'] = opts
            out.append(n); continue
        if k.lower() == 'row' and b is not None:
            out.append({'t': 'row', 'children': layout(b, params)}); continue
        if k == '__inline':
            fr = fragment(unq(h[1]))
            if fr is None: out.append({'t': 'missing', 'file': unq(h[1])})
            else: out += layout(fr, params)
            continue
        if k.lower() == 'button':
            # Button id[, opts] = "Caption"[, width]
            bid = h[1] if len(h) > 1 else ''
            cap = next((unq(x) for x in h if x.startswith('"')), bid)
            out.append({'t': 'button', 'id': bid, 'label': cap}); continue
        if b is None:
            pid = k; opts = [x for x in h[1:] if x != ',']
            low = pid.lower()
            n = {'t': 'param', 'id': pid}
            if any(o.lower() == 'nolabel' for o in opts): n['nolabel'] = True
            if any(o.lower() == 'valueonly' for o in opts): n['nolabel'] = True
            if low not in params: n['unknown'] = True
            out.append(n)
    return out

# ---------------------------------------------------------------- the pages
PAGES = {}
NOSRC = {}
def page(key, kind, title, specs, hook):
    sets = []; missing = []
    for spec in specs:
        if spec.get('measured_only'):
            m = spec['measured_only']; params = {}
            for k, v in m['values'].items():
                params[k] = {'id': k, 'label': k, 'type': 'VT_BOOL' if isinstance(v, bool) else 'VT_I4', 'widget': 'check' if isinstance(v, bool) else 'number',
                             'range': None, 'uirange': None, 'default': v, 'default_src': 'measured', 'label_src': 'not sourced (script name shown)', 'widget_src': 'not sourced (check box for a True/False value, else a number box)'}
            sets.append({'name': m['name'], 'files': [], 'source': 'measured only (no SPDL: compiled into the program)', 'params': params,
                         'layout': [{'t': 'tab', 'label': m['name'], 'children': [{'t': 'param', 'id': k} for k in params]}], 'auto_layout': True})
            continue
        r = parse_file(spec['file'])
        if r is None: missing.append(spec['file']); continue
        if r.get('missing_includes'): pass
        meas = spec.get('meas'); fac = spec.get('factory')
        S = build_set(r, factory=fac, meas=meas, title=spec.get('title'))
        S['source'] = 'spdl'
        if r.get('missing_includes'): S['missing_includes'] = sorted(set(r['missing_includes']))
        if spec.get('meas_src'):
            for p in S['params'].values():
                if p.get('default_src') == 'measured': p['default_src'] = spec['meas_src']
        sets.append(S)
    if not any(S['source'] == 'spdl' for S in sets):
        NOSRC[key] = {'kind': kind, 'title': title, 'looked_for': missing or [s.get('file') for s in specs]}; return
    PAGES[key] = {'kind': kind, 'title': title, 'hook': hook, 'sets': sets}
    if missing: PAGES[key]['missing'] = missing

def M(pre, title=None):
    v, k = meas_for([pre], title); return v

def F(name):
    d = FAC['factory.json'].get(name)
    return {k.lower(): v for k, v in d.items()} if d else None

# deformers: AfterImage DEFS key -> SPDL file, measured read-back line, factory preset
DEF = [('bend', 'bendop.spdl', 'Bend'), ('bulge', 'C3DBulgeOp.spdl', 'Bulge'), ('twist', 'twistop.spdl', 'Twist'), ('taper', 'taperop.spdl', 'Taper'),
       ('shear', 'C3DShearOp.spdl', 'Shear'), ('push', 'pushop.spdl', 'Push'), ('randomize', 'C3DRandomizeOp.spdl', 'Randomize'),
       ('smooth', 'C3DSmoothOp.spdl', 'Smooth'), ('relax', 'C3DSmoothOp.spdl', 'Relax'), ('wave', 'waveop.spdl', 'Wave'), ('fold', 'foldop.spdl', 'Fold'),
       ('bylattice', 'latticeop.spdl', 'Lattice'), ('bycage', 'C3DCageDeformOp.spdl', 'CageDeform'), ('bycurve', 'C3DCrvDeformOp.spdl', 'CrvDeform'),
       ('shrink', 'C3DShrinkWrapOp.spdl', 'ShrinkWrap'), ('center', 'c3dclustercenterop.spdl', 'ClusterCenter'), ('jitter', 'C3DShapeJitterOp.spdl', 'ShapeJitter'),
       ('bysurf', 'C3DSrfDeformOp.spdl', 'SrfDeform'), ('qstretch', 'qstretchop.spdl', 'QStretch')]
for k, fn, nm in DEF:
    meas = M('deform.' + nm + '.Sphere') or M('opall.ApplyOp.' + nm) or M('opall.ApplyGenOp.' + nm)
    page('deform.' + k, 'deformer', nm, [{'file': fn, 'meas': meas, 'factory': F(nm)}], {'deform': k})
for k, nm in (('byvol', 'Volume Deform'), ('foot', 'Footprints')):
    NOSRC['deform.' + k] = {'kind': 'deformer', 'title': nm, 'looked_for': ['no SPDL of this operator in either spdl folder (compiled into the program or a plug-in)']}

# polygon tools: TOPO16 name -> SPDL
TOPO = [('AddEdge', 'C3DAddEdgeOp.spdl'), ('BevelComponent', 'C3DBevelComponentOp.spdl'), ('BridgePolygon', 'C3DBridgePolygonOp.spdl'),
        ('Collapse', 'C3DCollapseComponentOp.spdl'), ('DicePolygons', 'C3DDicePolygonsOp.spdl'), ('DissolveComponent', 'C3DDissolveComponentOp.spdl'),
        ('ExtrudeComponentAxis', 'C3DExtrudeComponentAxisOp.spdl'), ('ExtrudeComponentNormal', 'C3DExtrudeComponentNormalOp.spdl'),
        ('InsetPolygons', 'C3DExtrudeComponentAxisOp.spdl'), ('FilterEdge', 'C3DFilterEdgeOp.spdl'), ('FilterPoints', 'C3DFilterPointsByDistanceOp.spdl'),
        ('FilterPolygon', 'C3DFilterPolygonOp.spdl'), ('MeshLocalSubdivision', 'C3DMeshLocalSubdivisionOp.spdl'), ('OffsetPolygons', 'C3DOffsetPolygonsOp.spdl'),
        ('PolygonReduction', 'C3DPolygonReductionOp.spdl'), ('Quadrangulate', 'C3DQuadrangulateOp.spdl'), ('SlicePolygons', 'C3DSlicePolygonsOp.spdl'),
        ('SpinEdge', 'C3DSpinEdgeOp.spdl'), ('SplitEdge', 'C3DSplitEdgeOp.spdl'), ('SplitPolygon', 'C3DSplitPolygonOp.spdl'), ('SubdivideEdge', 'C3DSubdivideEdgeOp.spdl'),
        ('SubdividePolygon', 'C3DSubdividePolygonOp.spdl'), ('SymmetrizePolygon', 'C3DSymmetrizePolygonOp.spdl'), ('WeldEdges', 'C3DWeldEdgesOp.spdl'),
        ('WeldPoints', 'C3DWeldPointsOp.spdl'), ('InvertPolygon', 'C3DInversePolygonOp.spdl'), ('DeleteComponent', None)]
for nm, fn in TOPO:
    meas = None
    for pre in ('opall.ApplyTopoOp.' + nm, 'topo.' + nm):
        meas = M(pre)
        if meas: break
    if not meas:
        for k2, lst in MEAS.items():
            if k2.startswith('topo.') and ('.' + nm + '.') in (k2 + '.'):
                meas = {a.lower(): mconv(b) for a, b in lst[-1][1].items()}; break
    if fn is None:
        NOSRC['topo.' + nm] = {'kind': 'polygon tool', 'title': nm, 'looked_for': ['C3DDeleteComponentOp.spdl (not in either spdl folder: compiled into the program)']}; continue
    page('topo.' + nm, 'polygon tool', nm, [{'file': fn, 'meas': meas, 'factory': F(nm)}], {'topo': nm})

# primitives: object property (C3D<Name>.spdl) + generator (prim<name>op.spdl)
PRIMS = [('Cone', 'polymsh', ['C3DCone.spdl', 'primconeop.spdl']), ('Cube', 'polymsh', ['C3DCube.spdl', 'primcubeop.spdl']),
         ('Cylinder', 'polymsh', ['C3DCylinder.spdl', 'primcylinderop.spdl']), ('Disc', 'polymsh', ['C3DDisc.spdl', 'primdiscop.spdl']),
         ('Grid', 'polymsh', ['C3DGrid.spdl', 'primgridop.spdl']), ('Sphere', 'polymsh', ['C3DSphere.spdl', 'primsphereop.spdl']),
         ('Torus', 'polymsh', ['C3DTorus.spdl', 'primtorusop.spdl']), ('Icosahedron', 'polymsh', ['primicosahedronop.spdl']),
         ('Octahedron', 'polymsh', ['primoctahedronop.spdl']), ('Tetrahedron', 'polymsh', ['primtetrahedronop.spdl']), ('Dodecahedron', 'polymsh', ['primdodecahedronop.spdl']),
         ('Arc', 'crvlist', ['primarcop.spdl']), ('Circle', 'crvlist', ['primcircleop.spdl']), ('Spiral', 'crvlist', ['primspiralop.spdl']), ('Square', 'crvlist', ['primsquareop.spdl'])]
for nm, kind, files in PRIMS:
    gm = M('genop.' + nm)
    specs = []
    om = None
    for k2, lst in MEAS.items():
        if k2.startswith('primsweep.') and k2.endswith('.' + nm):
            for t, kv in lst:
                if t == nm: om = {a.lower(): mconv(b) for a, b in kv.items()}
    for fn in files:
        specs.append({'file': fn, 'meas': gm if fn.lower().startswith('prim') else om})
    if kind == 'crvlist' and om:
        # the curve's own settings (radius, angles...): no SPDL of the curve primitive object; names and starting values measured
        specs.insert(0, {'measured_only': {'name': nm, 'values': om}})
    if kind == 'polymsh':
        pm = None
        for k2, lst in MEAS.items():
            if k2.startswith('prim.MeshSurface.' + nm):
                for t, kv in lst:
                    if t == 'Polygon Mesh': pm = {a: mconv(b) for a, b in kv.items()}
        if pm: specs.append({'measured_only': {'name': 'Polygon Mesh', 'values': pm}})
    page('prim.' + nm, 'primitive', nm, specs, {'prim': nm, 'kind': kind})

# generators (Create > Poly. Mesh / Surf. Mesh): AfterImage builds them without settings, so every setting is recorded only
GENS = [('ExtrusionAlongAxis', 'extrusionAxisOp.spdl', 'ExtrusionAlongAxis'), ('RevolutionAroundAxis', 'revolutionAxisOp.spdl', 'RevolutionAroundAxis'),
        ('Extrusion', 'extrusionop.spdl', 'Extrusion'), ('Revolution', 'revolutionop.spdl', 'Revolution'), ('Birail', 'birailop.spdl', 'Birail'), ('Loft', 'LoftOp.spdl', 'Loft')]
for nm, fn, fac in GENS:
    meas = M('opall.ApplyGenOp.' + nm)
    page('gen.' + nm, 'generator', nm, [{'file': fn, 'meas': meas, 'factory': F(fac)}], {'gen': nm})

# object pages
page('kine.global', 'transform', 'Global Transform', [{'file': 'C3DKineState.spdl', 'meas': {'posx': 0, 'posy': 0, 'posz': 0, 'rotx': 0, 'roty': 0, 'rotz': 0, 'sclx': 1, 'scly': 1, 'sclz': 1}, 'title': 'Global Transform',
    'meas_src': 'measured: a new primitive sits at the origin, unturned, at scale 1 (prim.* point lists)'}], {'object': 'kine.global'})
NOSRC['kine.local'] = {'kind': 'transform', 'title': 'Local Transform', 'looked_for': ['no SPDL with the local transform page (pivot, neutral pose, limits): compiled into the program']}
# starting values: the Visibility property read back on a new object (softimage-results2 ik.params, a new skeleton's elements)
page('visibility', 'display', 'Visibility', [{'file': 'C3DVisibilityAndDisplay.spdl', 'meas': M('ik.params', 'Visibility')}], {'object': 'visibility'})
NOSRC['display'] = {'kind': 'display', 'title': 'Display (object display property)', 'looked_for': ['no C3DDisplay*.spdl in either folder (C3DPrefsDisplay.spdl is the preferences page, not the object property)']}
NOSRC['selection filters'] = {'kind': 'selection', 'title': 'Selection filters', 'looked_for': ['no SPDL for selection filters (they are commands, not property pages)']}

# transform values: the kine page reports the measured values for a fresh object (origin, no turn, scale 1); this is the starting state of every primitive in prim.*

json.dump({'note': 'Built by spdl29.py from the install SPDL files. default_src tells where each starting value comes from (measured > factory preset > spdl > type).',
           'pages': PAGES, 'unsourced': NOSRC}, open(OUT, 'w'), indent=1)
print(len(PAGES), 'pages,', len(NOSRC), 'not sourced')
for k, v in PAGES.items():
    n = sum(len([p for p in s['params'].values() if p.get('widget') and not p.get('hidden')]) for s in v['sets'])
    print(' ', k, '|', ' + '.join(','.join(s['files']) for s in v['sets']), '|', n, 'params', '| missing' + str(v.get('missing')) if v.get('missing') else '')
for k, v in NOSRC.items(): print(' NOT SOURCED', k, v['looked_for'])
