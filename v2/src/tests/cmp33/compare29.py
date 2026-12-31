#!/usr/bin/env python3
"""compare29: every settings page of ppg.json (read from the install's SPDL files by spdl29.py) against the page AfterImage draws.
For each page the same object/operator is made in a Playwright page of the build, the page is opened the way a user opens it, and its rendered
structure is read back from the DOM: set sections, tabs, groups, rows and their order; each control's caption, kind (slider / number box / check box /
list / option buttons / text / profile curve / button), list entries (captions and values), slider range and the value it shows right after the
operator is applied. That is compared with ppg.json. Prints per page MATCH or the differences, then totals.
Captions that the install does not give (parameters defined in a file missing from the install) and starting values that no source gives
(default_src 'type') are not compared; they are counted under 'not sourced'.
Usage: compare29.py [regex] [-v]
       compare29.py --measured [regex] [-v]   compares the cap33.* measurements instead (cap33.py)
       compare29.py --files-only ...          expects the pages exactly as the install files give them (no cap33 overlay)"""
import sys, re, json, asyncio
from playwright.async_api import async_playwright
HTML = 'file:///home/claude/afterimage.html'
PPG = json.load(open('/home/claude/preview-src/cmp33/ppg33.json'))
# ---- round 36: what Softimage reported (cap33.* of results8, read by cap33.py's parser) takes precedence over the install files, as ppg33's own
# default_src order says (measured > preset > spdl > type). Unless --files-only is given, the expected pages are adjusted where the measurement
# settles something the files did not or got wrong:
#   * a caption the files did not give (label None / label_src) becomes Softimage's parameter Name (without the "[n]" it adds to repeated names);
#   * a slider whose range differs from Softimage's SuggestedMin/Max expects the measured range (Display: 0-10 for the files' 0-8; Near Distance 0-1000);
#   * a property set Softimage has with parameters and the page lacks is expected first (Icosahedron/Octahedron/Tetrahedron: Radius).
OVERLAY = {'captions': 0, 'ranges': 0, 'sets': 0}
def _overlay():
    import os, re as _r
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cap33.py')
    if not os.path.exists(f): f = '/home/claude/preview-src/cmp33/cap33.py'
    ns = {}; exec(open(f).read().split('FLAT = ')[0].split('def cap_name')[0].replace('import re as _re, glob as _glob, json as _json, asyncio as _aio', 'import re as _re, glob as _glob, json as _json'), ns)
    M = ns['cap_measured']()
    fin = lambda x: x not in ('', '?', 'True', 'False') and 'E+308' not in x
    for t, target in ns['CAP_PAGES'].items():
        if target is None or t not in M: continue
        for sname, ps in ns['cap_parse'](M[t]):
            key = target.get(sname) if isinstance(target, dict) else target
            if not ps or key is None or key not in PPG['pages'] or sname == 'NURBS Curve List': continue
            page = PPG['pages'][key]; S = next((x for x in page['sets'] if x['name'] == sname), None)
            if S is None:
                S = {'name': sname, 'files': [], 'params': {}, 'layout': [{'t': 'tab', 'label': sname, 'children': [{'t': 'param', 'id': p['id'].lower()} for p in ps]}]}
                for p in ps:
                    v = p['value']; dv = True if v == 'True' else False if v == 'False' else float(v)
                    S['params'][p['id'].lower()] = {'id': p['id'].lower(), 'label': _r.sub(r'\[\d+\]$', '', p['name']), 'widget': 'number', 'widget_src': 'measured value type only',
                                                    'range': None, 'uirange': None, 'default': dv, 'default_src': 'measured'}
                page['sets'].insert(0, S); OVERLAY['sets'] += 1; continue
            for p in ps:
                P = S['params'].get(p['id'].lower())
                if P is None: continue
                if P.get('label') is None or P.get('label_src'):
                    P['label'] = _r.sub(r'\[\d+\]$', '', p['name']); P.pop('label_src', None); OVERLAY['captions'] += 1
                if P.get('widget') == 'slider' and fin(p['smin']) and fin(p['smax']):
                    r = P.get('uirange') or P.get('range'); lo, hi = float(p['smin']), float(p['smax'])
                    if not r or r[0] in ('MIN', 'MAX') or r[1] in ('MIN', 'MAX') or abs(float(r[0]) - lo) > 1e-9 or abs(float(r[1]) - hi) > 1e-9:
                        P['uirange'] = [lo, hi]; OVERLAY['ranges'] += 1
if '--files-only' not in sys.argv: _overlay()
GOLD = '/home/claude/preview-src/golden/softimage-results.txt'

# ---------------------------------------------------------------- scenes that open each page
RESET = "objs=[];setSel([]);TOPO16.live=null;comp='object';cs.clear();['#topo16','#ppg29'].forEach(s=>{const b=$(s);if(b)b.style.display='none'});"
STD = set('bend bulge twist taper shear push randomize smooth relax wave fold jitter'.split())
def scene_deform(k):
    s = RESET + "prim('Sphere','polymsh',1);const o=sel;o.name='sphere';"
    if k in STD: s += "deform('%s','%s');" % (k, k)
    elif k == 'bylattice': s += "driven('bylattice','By Lattice');"
    elif k in ('bycage', 'shrink'): s += "prim('Cube','polymsh',1);const r=sel;setSel([o,r]);driven('%s','%s');" % (k, k)
    elif k == 'bycurve': s += "prim('Circle','crvlist',1);const r=sel;setSel([o,r]);driven('bycurve','By Curve');"
    elif k == 'center': s += "comp='point';cs.clear();cs.add(0);cs.add(1);driven('center','Cluster Center');comp='object';cs.clear();"
    elif k == 'bysurf': s += "prim('Cube','polymsh',1);const r=sel;setSel([o,r]);driven2('bysurf','By Surface');"
    elif k == 'qstretch': s += "driven2('qstretch','Quick Stretch');"
    s += "setSel([o]);changed();if(!o.stack.some(q=>q.k==='%s'))return 'NOOP: the operator was not applied';" % k
    return s
def targets():
    tg = {}
    for line in open(GOLD, encoding='latin-1'):
        n, _, r = line.rstrip('\n').partition('\t')
        m = re.match(r'topo\.(\w+)\.Cube\.(\w+)$', n)
        if m and not r.startswith('ERROR') and r.strip(): tg.setdefault(m.group(1), []).append(m.group(2))
    return tg
TG = targets(); ORDER = ['poly0', 'edge0', 'pnt0', 'obj', 'edge01', 'poly01', 'pnt01']
TSPEC = {'obj': '', 'poly0': '.poly[0]', 'poly01': '.poly[0,1]', 'edge0': '.edge[0]', 'edge01': '.edge[0,1]', 'pnt0': '.pnt[0]', 'pnt01': '.pnt[0,1]'}
def scene_topo(nm):
    ts = sorted(TG.get(nm, ['poly0']), key=lambda t: ORDER.index(t) if t in ORDER else 99)
    s = RESET + "prim('Cube','polymsh',1);const o=sel;o.name='cube';const snapV=o.v.map(p=>p.slice()),snapF=o.f.map(l=>l.slice());"
    s += "for(const t of %s){o.v=snapV.map(p=>p.slice());o.f=snapF.map(l=>l.slice());dirty(o);setSel([o]);run('ApplyTopoOp \"%s\", \"cube'+t+'\"');if(TOPO16.live&&TOPO16.live.name==='%s')break}" % (json.dumps([TSPEC[t] for t in ts]), nm, nm)
    s += "if(!TOPO16.live||TOPO16.live.name!=='%s')return 'NOOP: the tool did not apply';page16();" % nm
    return s
def scene_prim(nm, kind): return RESET + "prim('%s','%s',1);changed();" % (nm, kind)
GEN = {'ExtrusionAlongAxis': "prim('Circle','crvlist',1);fromCurve('polymsh',0);",
       'RevolutionAroundAxis': "prim('Arc','crvlist',1);fromCurve('polymsh',1);",
       'Extrusion': "prim('Circle','crvlist',1);const a=sel;prim('Arc','crvlist',1);const b=sel;setSel([a,b]);sweep('polymsh');",
       'Revolution': "prim('Arc','crvlist',1);const a=sel;prim('Circle','crvlist',1);const b=sel;setSel([a,b]);revolveAround('polymsh');",
       'Birail': "prim('Arc','crvlist',1);const a=sel;prim('Arc','crvlist',1);const b=sel;b.pos=[0,0,4];prim('Arc','crvlist',1);const c=sel;c.pos=[0,0,-4];setSel([a,b,c]);birail('polymsh');",
       'Loft': "prim('Circle','crvlist',1);const a=sel;prim('Circle','crvlist',1);const b=sel;b.pos=[0,4,0];setSel([a,b]);loft('polymsh');"}
def scene_gen(nm): return RESET + GEN[nm] + "const g=objs.find(q=>q.gen29&&q.gen29.type==='%s');if(!g)return 'NOOP: nothing generated';setSel([g]);changed();" % nm
def scene_obj(key): return RESET + "prim('Sphere','polymsh',1);sel.name='sphere';run('InspectObj \"sphere.%s\"');" % (key if key in ('visibility', 'kine.local', 'display') else 'kine.global')
def scene(key, pg):
    h = pg['hook']
    if 'deform' in h: return scene_deform(h['deform'])
    if 'topo' in h: return scene_topo(h['topo'])
    if 'prim' in h: return scene_prim(h['prim'], h['kind'])
    if 'gen' in h: return scene_gen(h['gen'])
    return scene_obj(key)

# ---------------------------------------------------------------- the rendered page, read back from the DOM
READ = r"""(key)=>{const root=document.querySelector('[data-page29="'+key+'"]');if(!root)return null;const extras=[];
const num=x=>x===''||x==null?null:+x;
const param=c=>{const o={t:'param',id:c.dataset.id,kind:c.dataset.kind||null,labelsrc:c.dataset.labelsrc||null};if(c.dataset.unknown29){o.unknown=1;return o}
 const l=c.querySelector(':scope>.l29');o.label=l?l.textContent:'';
 const sel=c.querySelector('select'),rad=c.querySelectorAll('input[type=radio]'),chk=c.querySelector('input[type=checkbox]'),rng=c.querySelector('input[type=range]'),nb=c.querySelector('input[type=number]'),tx=c.querySelector('input.t29'),fc=c.querySelector('[data-fcurve29]');
 if(sel){o.widget='combo';o.items=[...sel.options].map(q=>[q.textContent,+q.value]);o.value=num(sel.value)}
 else if(rad.length){o.widget='radio';o.items=[...rad].map(q=>[q.parentNode.textContent.trim(),+q.value]);const ck=[...rad].find(q=>q.checked);o.value=ck?+ck.value:null}
 else if(chk){o.widget='check';o.value=chk.checked}
 else if(rng){o.widget='slider';o.min=+rng.min;o.max=+rng.max;o.value=num(nb&&nb.value)}
 else if(nb){o.widget='number';o.value=num(nb.value)}
 else if(tx){o.widget='text';o.value=tx.value}
 else if(fc){o.widget=fc.dataset.fcurve29}
 else o.widget='none';return o};
const walk=(node,out)=>{for(const c of node.children){const cl=c.classList;
 if(cl.contains('sh29')||cl.contains('lg29'))continue;
 if(cl.contains('tabs29')){out.push({t:'tabstrip',labels:[...c.children].map(b=>b.textContent)});continue}
 if(cl.contains('tb29')&&c.dataset.tab29!=null){out.push({t:'tab',label:c.dataset.tab29,children:walk(c,[])});continue}
 if(cl.contains('own29')){c.querySelectorAll('.r29').forEach(r=>extras.push(r.dataset.id));continue}
 if(cl.contains('g29')){const tt=c.querySelector(':scope>.gt29');out.push({t:'group',label:tt?tt.textContent:'',children:walk(c,[])});continue}
 if(cl.contains('rw29')){out.push({t:'row',children:walk(c,[])});continue}
 if(cl.contains('r29')){out.push(param(c));continue}
 if(cl.contains('b29')){out.push({t:'button',label:c.textContent});continue}
 if(cl.contains('miss29')){out.push({t:'missing',file:c.dataset.missing29});continue}
 if(cl.contains('set29')){out.push({t:'set',name:c.dataset.set29,children:walk(c,[])});continue}
 if(c.children.length)walk(c,out)}return out};
return{tree:walk(root,[]),extras,nospdl:!!root.dataset.nospdl29}}"""

# ---------------------------------------------------------------- comparison
def close(a, b):
    if isinstance(b, bool) or isinstance(a, bool): return bool(a) == bool(b) if isinstance(a, bool) and isinstance(b, bool) else (a == b)
    if isinstance(a, (int, float)) and isinstance(b, (int, float)): return abs(a - b) <= 1e-3 * max(1, abs(b))
    return a == b
def lim(x): return None if x in ('MIN', 'MAX', None) else float(x)
class Cmp:
    def __init__(s): s.d = []; s.n = {'params': 0, 'used': 0, 'stored': 0, 'nolabelsrc': 0, 'nodefsrc': 0, 'nowidgetsrc': 0, 'default_diff': 0}
    def tree(s, exp, got, P, path):
        # expected: layout nodes; tabs become a strip plus one body each, as drawn
        E = []; i = 0
        while i < len(exp):
            if exp[i]['t'] == 'tab':
                tabs = []
                while i < len(exp) and exp[i]['t'] == 'tab': tabs.append(exp[i]); i += 1
                E.append({'t': 'tabstrip', 'labels': [t['label'] for t in tabs]}); E += tabs
            else: E.append(exp[i]); i += 1
        sig = lambda n: n['t'] + ':' + (n.get('label') if n['t'] in ('tab', 'group', 'button') else n.get('id', '') if n['t'] == 'param' else '|'.join(n.get('labels', [])) if n['t'] == 'tabstrip' else n.get('file', '') if n['t'] == 'missing' else '')
        es = [sig(n) for n in E]; gs = [sig(n) for n in got]
        if es != gs:
            s.d.append('%s: order/structure differs\n      file : %s\n      ours : %s' % (path or '/', es, gs)); return
        for e, g in zip(E, got):
            if e['t'] in ('tab', 'group', 'row'): s.tree(e['children'], g['children'], P, path + '/' + (e.get('label') or e['t']))
            elif e['t'] == 'param': s.param(e, g, P, path)
    def param(s, n, g, P, path):
        p = P.get(n['id'].lower()); where = path + '/' + n['id']
        if not p or not p.get('widget'):
            if not g.get('unknown'): s.d.append(where + ': not defined in the file, but drawn')
            return
        s.n['params'] += 1; s.n['used' if g.get('kind') == 'used' else 'stored'] += 1
        lab = '' if n.get('nolabel') else p['label']
        if p['label'] is None or p.get('label_src'): s.n['nolabelsrc'] += 1
        elif g.get('label') != lab: s.d.append('%s: caption "%s", file "%s"' % (where, g.get('label'), lab))
        w = p['widget']
        if p.get('widget_src'): s.n['nowidgetsrc'] += 1
        elif g.get('widget') != w: s.d.append('%s: control %s, file %s' % (where, g.get('widget'), w)); return
        if w in ('combo', 'radio'):
            ei = [[t, v] for t, v in p.get('items', [])]; gi = g.get('items')
            if [[t, float(v)] for t, v in ei] != [[t, float(v)] for t, v in gi]: s.d.append('%s: entries %s, file %s' % (where, gi, ei))
        if w == 'slider' and g.get('widget') == 'slider':
            r = p.get('uirange') or p.get('range')
            if r and lim(r[0]) is not None and lim(r[1]) is not None:
                if not (close(g.get('min'), lim(r[0])) and close(g.get('max'), lim(r[1]))): s.d.append('%s: slider %s to %s, file %s to %s' % (where, g.get('min'), g.get('max'), r[0], r[1]))
            elif 'min' in g and p['label'] is not None: s.d.append('%s: slider %s to %s drawn, file gives no range' % (where, g.get('min'), g.get('max')))
        if w in ('fcurve', 'custom', 'static'): return
        dv = p.get('default'); src = p.get('default_src')
        if src == 'type': s.n['nodefsrc'] += 1; return
        gv = g.get('value')
        if w == 'check': ok = isinstance(dv, bool) and gv == dv
        elif isinstance(dv, (int, float)) and not isinstance(dv, bool): ok = isinstance(gv, (int, float)) and close(gv, dv)
        elif isinstance(dv, bool): ok = gv == int(dv)
        else: ok = str(gv) == str(dv)
        if not ok: s.d.append('%s: starts at %s, Softimage %s (%s)' % (where, gv, dv, src)); s.n['default_diff'] += 1

SIG = "const sig=o=>{dirty(o);return JSON.stringify([ev(o).map(p=>p.map(x=>+x.toFixed(5))),o.f])};"
PUT = "const put=(root,id,v)=>{const r=root.querySelector('.r29[data-id=\"'+id+'\"]');const s=r.querySelector('select'),c=r.querySelector('input[type=checkbox]'),n=r.querySelector('input[type=number]');" \
      "if(s){s.value=String(v);s.dispatchEvent(new Event('change'))}else if(c){c.checked=v;c.dispatchEvent(new Event('change'))}else{n.value=String(v);n.dispatchEvent(new Event('change'))}};"
RB = "const rb=(base,spec,name)=>{objs=[];TOPO16.live=null;prim(base,'polymsh',1);const o=sel;o.name='x';run('ApplyTopoOp \\\"'+name+'\\\", \\\"x'+spec+'\\\"');return TOPO16.live&&TOPO16.live.name===name?TOPO16.live.P:{}};"
def rbcheck(base, spec, name, want):
    return RESET + RB + "const P=rb('%s','%s','%s'),w=%s;const bad=Object.keys(w).filter(k=>P[k]!==w[k]);const g=run('GetValue \\\"%s.'+Object.keys(w)[0]+'\\\"');return (!bad.length&&g===w[Object.keys(w)[0]])||JSON.stringify(bad.map(k=>k+'='+P[k]))" % (base, spec, name, json.dumps(want), name)
DRIVE = [
 ('Read-back: Polygon Reduction Cube obj nbpts 4 nbtris 4', rbcheck('Cube', '', 'PolygonReduction', {'nbpts': 4, 'nbtris': 4})),
 ('Read-back: Polygon Reduction Cube poly0 nbpts 4 nbtris 2', rbcheck('Cube', '.poly[0]', 'PolygonReduction', {'nbpts': 4, 'nbtris': 2})),
 ('Read-back: Polygon Reduction Cube poly[0,1] nbpts 6 nbtris 4', rbcheck('Cube', '.poly[0,1]', 'PolygonReduction', {'nbpts': 6, 'nbtris': 4})),
 ('Read-back: Polygon Reduction Grid obj nbpts 41 nbtris 67', rbcheck('Grid', '', 'PolygonReduction', {'nbpts': 41, 'nbtris': 67})),
 ('Read-back: Polygon Reduction Sphere obj nbpts 29 nbtris 54', rbcheck('Sphere', '', 'PolygonReduction', {'nbpts': 29, 'nbtris': 54})),
 ('Read-back: Polygon Reduction Sphere poly0 nbpts 3 nbtris 1', rbcheck('Sphere', '.poly[0]', 'PolygonReduction', {'nbpts': 3, 'nbtris': 1})),
 ('Read-back: Extrude Along Axis Grid border edge0 skirtingratio 0', rbcheck('Grid', '.edge[0]', 'ExtrudeComponentAxis', {'skirtingratio': 0})),
 ('Read-back: Extrude Along Normal Grid border edge0 skirtingratio 0', rbcheck('Grid', '.edge[0]', 'ExtrudeComponentNormal', {'skirtingratio': 0})),
 ('Read-back: Inset Grid border edge0 skirtingratio 0', rbcheck('Grid', '.edge[0]', 'InsetPolygons', {'skirtingratio': 0})),
 ('Read-back: Extrude Along Axis Sphere edge0 skirtingratio 0.25', rbcheck('Sphere', '.edge[0]', 'ExtrudeComponentAxis', {'skirtingratio': 0.25})),
 ('Read-back: Extrude Along Axis Cube poly0 skirtingratio 0.25', rbcheck('Cube', '.poly[0]', 'ExtrudeComponentAxis', {'skirtingratio': 0.25})),
 ('Local Transform Position Y 2 moves the object', RESET + "prim('Sphere','polymsh',1);const o=sel;o.name='sphere';run('InspectObj \"sphere.kine.local\"');const r=document.querySelector('#ppg29 .r29[data-id=posy] input[type=number]');r.value='2';r.dispatchEvent(new Event('change'));return (o.pos[1]===2)||JSON.stringify(o.pos)"),

 ('Bend Angle 45 (slider box)', RESET + SIG + PUT + "prim('Sphere','polymsh',1);const o=sel;deform('bend','b');put(document.querySelector('[data-page29=\"deform.bend\"]'),'angle',45);const a=sig(o);"
   "objs=[];prim('Sphere','polymsh',1);const q=sel;deform('bend','b');q.stack[0].p.angle=45;return a===sig(q)||'differs'"),
 ('Bend Axis X (list)', RESET + SIG + PUT + "prim('Sphere','polymsh',1);const o=sel;deform('bend','b');put(document.querySelector('[data-page29=\"deform.bend\"]'),'axis',0);const a=sig(o);"
   "objs=[];prim('Sphere','polymsh',1);const q=sel;deform('bend','b');q.stack[0].p.axis=0;return a===sig(q)||'differs'"),
 ('Twist Use Bounding Box Centre + offset (mapped names)', RESET + SIG + PUT + "prim('Sphere','polymsh',1);const o=sel;o.pos=[1,0,0];deform('twist','t');let R=document.querySelector('[data-page29=\"deform.twist\"]');put(R,'centreoffsetx',2);R=document.querySelector('[data-page29=\"deform.twist\"]');put(R,'usebboxcentre',true);const a=sig(o);"
   "objs=[];prim('Sphere','polymsh',1);const q=sel;q.pos=[1,0,0];deform('twist','t');q.stack[0].p.offx=2;q.stack[0].p.usebbox=true;return a===sig(q)||'differs'"),
 ('Extrude Along Axis Length 2 (re-runs the tool)', RESET + SIG + PUT + "prim('Cube','polymsh',1);const o=sel;o.name='cube';run('ApplyTopoOp \"ExtrudeComponentAxis\", \"cube.poly[0]\"');put(document.querySelector('#topo16 [data-page29]'),'length',2);const a=sig(o);"
   "objs=[];TOPO16.live=null;prim('Cube','polymsh',1);const q=sel;q.name='cube';run('ApplyTopoOp \"ExtrudeComponentAxis\", \"cube.poly[0]\"');setTopo16('ExtrudeComponentAxis','length',2);return a===sig(q)||'differs'"),
 ('Slice Polygons Slice Plane (list)', RESET + SIG + PUT + "prim('Cube','polymsh',1);const o=sel;o.name='cube';run('ApplyTopoOp \"SlicePolygons\", \"cube\"');put(document.querySelector('#topo16 [data-page29]'),'sliceplane',1);const a=sig(o);"
   "objs=[];TOPO16.live=null;prim('Cube','polymsh',1);const q=sel;q.name='cube';run('ApplyTopoOp \"SlicePolygons\", \"cube\"');setTopo16('SlicePolygons','sliceplane',1);return a===sig(q)||'differs'"),
 ('Sphere Radius 6 and U 12 (rebuilds)', RESET + SIG + PUT + "prim('Sphere','polymsh',1);const o=sel;changed();put(document.querySelector('[data-page29=\"prim.Sphere\"]'),'radius',6);put(document.querySelector('[data-page29=\"prim.Sphere\"]'),'subdivu',12);const a=sig(o);"
   "objs=[];prim('Sphere','polymsh',1);const q=sel;primSet17(q,'radius',6);primSet17(q,'subdivu',12);return a===sig(q)||'differs'"),
 ('Cylinder Close V Min off (check box)', RESET + SIG + PUT + "prim('Cylinder','polymsh',1);const o=sel;changed();put(document.querySelector('[data-page29=\"prim.Cylinder\"]'),'closevmin',false);const a=sig(o);"
   "objs=[];prim('Cylinder','polymsh',1);const q=sel;primSet17(q,'closevmin',false);return a===sig(q)||'differs'"),
 ('Global Transform Position X 3, Rotation Y 30', RESET + PUT + "prim('Sphere','polymsh',1);const o=sel;o.name='sphere';run('InspectObj \"sphere.kine.global\"');put(document.querySelector('#ppg29 [data-page29]'),'posx',3);put(document.querySelector('#ppg29 [data-page29]'),'roty',30);"
   "return (Math.abs(o.pos[0]-3)<1e-9&&Math.abs(o.rot[1]-30)<1e-6&&o.rot[0]===0&&o.rot[2]===0)||JSON.stringify([o.pos,o.rot])"),
 ('Visibility View Visibility off', RESET + PUT + "prim('Sphere','polymsh',1);const o=sel;o.name='sphere';run('InspectObj \"sphere.visibility\"');put(document.querySelector('#ppg29 [data-page29]'),'viewvis',false);return o.hidden===true||'not hidden'"),
 ('Recorded-only setting changes nothing (Extrude Frame)', RESET + SIG + "prim('Cube','polymsh',1);const o=sel;o.name='cube';run('ApplyTopoOp \"ExtrudeComponentAxis\", \"cube.poly[0]\"');const a=sig(o);const r=[...document.querySelectorAll('#topo16 .r29[data-id=frame] input[type=radio]')].find(x=>x.value==='0');r.checked=true;r.dispatchEvent(new Event('change'));return a===sig(o)||'changed'"),
]

async def main():
    args = [a for a in sys.argv[1:] if not a.startswith('-')]; pat = args[0] if args else '.'; verbose = '-v' in sys.argv
    tot = {'MATCH': 0, 'DIFF': 0, 'NOPAGE': 0}; sums = {}; diffkinds = {}
    async with async_playwright() as pw:
        b = await pw.chromium.launch(); pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(400); await pg.click('#note')
        for key, page in PPG['pages'].items():
            if not re.search(pat, key): continue
            e0 = len(errs)
            r = await pg.evaluate('()=>{' + scene(key, page) + 'return "ok"}')
            got = await pg.evaluate(READ, key) if r == 'ok' else None
            if got is None:
                print('NOPAGE  %-34s %s %s' % (key, r if r != 'ok' else 'page not drawn', errs[e0:e0 + 2])); tot['NOPAGE'] += 1; continue
            C = Cmp(); sets = page['sets']; gs = [n for n in got['tree'] if n['t'] == 'set']
            if [s_['name'] for s_ in sets] != [g['name'] for g in gs]:
                C.d.append('property sets %s, file %s' % ([g['name'] for g in gs], [s_['name'] for s_ in sets]))
            else:
                for s_, g in zip(sets, gs): C.tree(s_['layout'], g['children'], s_['params'], s_['name'])
            if errs[e0:]: C.d.append('script errors: %s' % errs[e0:e0 + 3])
            for k_, v_ in C.n.items(): sums[k_] = sums.get(k_, 0) + v_
            for x in C.d:
                m = re.search(r': (order|caption|control|entries|slider|starts|not defined|property|script)', x); kk = m.group(1) if m else 'other'; diffkinds[kk] = diffkinds.get(kk, 0) + 1
            extra = (' +%d AfterImage-only setting(s): %s' % (len(got['extras']), ','.join(got['extras']))) if got['extras'] else ''
            info = '%d settings (%d work, %d recorded only)%s%s' % (C.n['params'], C.n['used'], C.n['stored'], ', %d captions not sourced' % C.n['nolabelsrc'] if C.n['nolabelsrc'] else '', ', %d starting values not sourced' % C.n['nodefsrc'] if C.n['nodefsrc'] else '') + (', %d controls not sourced' % C.n['nowidgetsrc'] if C.n['nowidgetsrc'] else '')
            if not C.d:
                tot['MATCH'] += 1; print('MATCH   %-34s %s%s' % (key, info, extra))
            else:
                tot['DIFF'] += 1; print('DIFF    %-34s %s%s' % (key, info, extra))
                for x in C.d[:40 if verbose else 12]: print('    - ' + x)
                if len(C.d) > (40 if verbose else 12): print('    ... %d more' % (len(C.d) - (40 if verbose else 12)))
        # values set through the page reach the operator exactly as the calls the old pages made
        print('\nDriving the operators through the drawn pages (page control vs the direct call the old page made):')
        for name, js in DRIVE:
            r = await pg.evaluate('()=>{try{' + js + '}catch(e){return String(e)}}')
            print('  %-6s %s' % ('OK' if r is True else 'FAIL', name if r is True else name + ': ' + str(r)))
            tot['drive_ok' if r is True else 'drive_fail'] = tot.get('drive_ok' if r is True else 'drive_fail', 0) + 1
        await b.close()
    print('drive checks: %d OK, %d FAIL' % (tot.pop('drive_ok', 0), tot.pop('drive_fail', 0)))
    print('\nTOTAL pages %d: MATCH %d, DIFF %d, could not open %d' % (sum(tot.values()), tot['MATCH'], tot['DIFF'], tot['NOPAGE']))
    print('settings compared %d (%d work, %d recorded only); captions not sourced %d; controls not sourced %d; starting values not sourced %d; starting values differing %d' % (
        sums.get('params', 0), sums.get('used', 0), sums.get('stored', 0), sums.get('nolabelsrc', 0), sums.get('nowidgetsrc', 0), sums.get('nodefsrc', 0), sums.get('default_diff', 0)))
    if diffkinds: print('differences by kind:', diffkinds)
    print('expected pages adjusted by the cap33 measurements (--files-only turns this off): %s' % OVERLAY)
    print('not a property page:', ', '.join(PPG.get('not_a_page', {})))
    print('pages not sourced (no SPDL in the install):', ', '.join('%s (%s)' % (k, v['title']) for k, v in PPG['unsourced'].items()))
if '--measured' in sys.argv:   # the cap33.* measurements (captions, ranges and starting values Softimage reports): see cap33.py
    import os as _os
    _f = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), 'cap33.py')
    if not _os.path.exists(_f): _f = '/home/claude/preview-src/cmp33/cap33.py'
    exec(open(_f).read())
else:
    asyncio.run(main())
