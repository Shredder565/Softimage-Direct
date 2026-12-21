# measured31.py: the k31.* measurements (golden/softimage-results8.txt; tests from cmp31/next_tests_31.py) against AfterImage.
# Run as  compare31.py --measured [regex] [-v]   (compare31 execs this file; HTML is the build it points at).
# Each case builds the test's scene in AfterImage, runs the same command the way a user does (the key-map binding, or the wizard's OK for the
# commands whose options the test passed explicitly) and reads back what the test printed: selection, camera, clusters, transforms, keys.
# Statuses:
#   MATCH     every value the test printed is the same in AfterImage (positions within 0.001, selections as the same sets; see 'order' notes);
#   PARTIAL   the parts that can be judged match, and a stated part cannot be judged from this measurement (counted apart from MATCH);
#   DIFF      a judged part differs;
#   ARTIFACT  the measurement is not evidence of the command's behaviour (the test passed the live Selection object to a command that first
#             deselects, or ran a filter-dependent command with the object filter on); AfterImage's result is shown, not judged.
import re as _re, glob as _glob, json as _json, asyncio as _aio, math as _m, sys as _sys
from playwright.async_api import async_playwright as _apw
_HTML = HTML if 'HTML' in globals() else 'file:///home/claude/afterimage.html'

def m31_measured():
    out = {}
    for f in sorted(_glob.glob('/home/claude/preview-src/golden/softimage-results*.txt')):
        for l in open(f, errors='ignore'):
            if l.startswith('k31.') and '\t' in l:
                n, r = l.rstrip('\n').split('\t', 1); out[n] = r
    dlg = {}
    for f in sorted(_glob.glob('/home/claude/preview-src/golden/dialogs*.txt')):
        for l in open(f, errors='ignore'):
            if l.startswith('k31.') and '\t' in l:
                n, r = l.rstrip('\n').split('\t', 1); dlg[n] = r
    return out, dlg

# ---------------------------------------------------------------- AfterImage side: helpers put on window once
HELP31 = r"""()=>{window.M31={
 reset(){objs=[];setSel([]);comp='object';if(typeof setComp==='function')setComp();cs.clear();if(typeof setTool==='function')setTool('select');S15.interest=[0,0,0];E31.ROLL=0;setEye15([0,2,20]);
  S15.v['Camera.camera'].fov=53.638;V.forEach(v=>{v.pan=[0,0,0];v.zoom=1;v.cu=[];v.cr=[];v.d.classList.toggle('act',v.n==='Camera')});setFrame(1);
  ['#dup31','#ppg29','#msg36'].forEach(q=>{const b=document.querySelector(q);if(b)b.style.display='none'});O31.endSes&&O31.endSes()},
 hier(){prim('Cube','polymsh',1);prim('Sphere','polymsh',1);prim('Cylinder','polymsh',1);prim('Disc','polymsh',1);prim('Cone','polymsh',1);['sphere','cylinder','disc'].forEach(n=>M31.o(n).parent='cube');changed()},
 o(n){return objs.find(x=>x.name===n)},
 key(n){const f=KM28.X['XSI|'+n];if(!f)throw new Error('no binding '+n);return f({})},
 sel(){if(comp!=='object'&&sel&&cs.size){const n=comp==='point'?ev(sel).length:comp==='edge'?edges(sel).length:sel.f.length;return{objs:[],comp:{o:sel.name,k:{point:'pnt',edge:'edge',polygon:'poly'}[comp],ids:[...cs].sort((a,b)=>a-b),n}}}
  return{objs:sels.map(o=>o.name),comp:null}},
 cam(){return{I:S15.interest.slice(),eye:eye15(),fov:+S15.v['Camera.camera'].fov}},
 xf(o){const W=world(o),G=gx20(o);return{name:o.name,parent:o.parent||'Scene_Root',kind:o.kind,gpos:W([0,0,0]),pos:o.pos.slice(),rot:o.rot.slice(),scl:o.scl.slice(),inst:o.inst||null}},
 dlg(){const b=document.querySelector('#msg36');if(!b||b.style.display==='none')return null;return{title:b.dataset.title,text:b.dataset.text,buttons:[...b.querySelectorAll('button')].map(x=>x.textContent)}},
 anim(o){if(!o.keys||!Object.keys(o.keys).length)return[];const all=['posx','posy','posz','rotx','roty','rotz','sclx','scly','sclz'];return o.kch?all.filter(c=>(o.kch[c]||[]).length):all}
}}"""

# ---------------------------------------------------------------- measured side: parsers
def p_sel(r, tag='sel'):
    """last ' sel[...]' (or the one after tag) -> {'objs': [...], 'comp': {o,k,ids(set or '*'), last}}"""
    m = list(_re.finditer(r'sel\[([^\]]*(?:\[[^\]]*\][^\]]*)*)\]', r))
    return m
def sel_items(txt):
    items = [x for x in _re.findall(r'([^;\[\]]+(?:\[[^\]]*\])?);', txt)]
    objs, comp = [], None
    for it in items:
        q = _re.match(r'(\w+)\.(pnt|edge|poly)\[([^\]]*)\]$', it)
        if q:
            ids, star, last = set(), False, False
            for t in q.group(3).split(','):
                if t == '*': star = True; continue
                if t == 'LAST': last = True; continue
                a = t.split('-'); ids |= set(range(int(a[0]), int(a[-1]) + 1))
            comp = {'o': q.group(1), 'k': q.group(2), 'ids': ids, 'star': star, 'last': last}
        else: objs.append(it)
    return {'objs': objs, 'comp': comp}
def sels_in(r):
    """every sel[...] block of the line, in order, as parsed items"""
    out = []; i = 0
    while True:
        j = r.find('sel[', i)
        if j < 0: break
        k = j + 4; depth = 1
        while k < len(r) and depth:
            depth += {'[': 1, ']': -1}.get(r[k], 0); k += 1
        out.append(sel_items(r[j + 4:k - 1])); i = k
    return out
def same_sel(ms, ours, order=False):
    if ms['comp'] or (ours['comp'] and not ms['objs']):
        if not ms['comp']: return not ours['comp'] and not ours['objs'], 'measured nothing selected'
        if not ours['comp']: return False, 'ours no components (%s)' % ours['objs']
        oc = ours['comp']; n = oc['n']; want = set(range(n)) if ms['comp']['star'] else set(ms['comp']['ids']) | ({n - 1} if ms['comp']['last'] else set())
        ok = oc['o'] == ms['comp']['o'] and oc['k'] == ms['comp']['k'] and set(oc['ids']) == want
        return ok, '%s.%s%s vs measured %s' % (oc['o'], oc['k'], oc['ids'], sorted(want))
    ok = (ours['objs'] == ms['objs']) if order else (sorted(ours['objs']) == sorted(ms['objs']) and not ours['comp'])
    return ok, 'ours %s vs measured %s' % (ours['objs'] if not ours['comp'] else ours['comp'], ms['objs'])
def p_cams(r):
    out = []
    for q in _re.finditer(r'cam:Camera@([^ ]+) interest:Camera_Interest@([^ ]+) fov=([\d.]+)', r):
        a = [float(x) for x in q.group(1).split(',') if x]; b = [float(x) for x in q.group(2).split(',') if x]
        out.append({'eye': a[:3], 'I': b[:3], 'fov': float(q.group(3))})
    return out
def near(a, b, t=1e-3): return all(abs(x - y) <= t for x, y in zip(a, b))
def unit(v): L = _m.sqrt(sum(x * x for x in v)) or 1; return [x / L for x in v]
def sub(a, b): return [x - y for x, y in zip(a, b)]
def cam_full(o, m):
    ok = near(o['I'], m['I']) and near(o['eye'], m['eye']) and abs(o['fov'] - m['fov']) < 1e-3
    return ok, 'ours eye %s I %s, measured eye %s I %s' % ([round(x, 4) for x in o['eye']], [round(x, 4) for x in o['I']], m['eye'], m['I'])
def cam_dir(o, m):
    """interest and viewing direction judged; distance not (see FRAME note)"""
    ok = near(o['I'], m['I']) and near(unit(sub(o['eye'], o['I'])), unit(sub(m['eye'], m['I'])))
    do = _m.dist(o['eye'], o['I']); dm = _m.dist(m['eye'], m['I'])
    return ok, 'interest ours %s measured %s; direction %s; distance ours %.4f measured %.4f (not judged)' % (
        [round(x, 4) for x in o['I']], m['I'], 'same' if near(unit(sub(o['eye'], o['I'])), unit(sub(m['eye'], m['I']))) else 'differs', do, dm)
def p_scene(r):
    out = {}
    m = _re.search(r' scene\[(.*)\]', r)
    if not m: return out
    for it in m.group(1).split(';'):
        q = _re.match(r'([^:]+):(\S+)<(\S+) \S+@([^ ]+) local@([^ ]+)', it.strip())
        if q:
            g = [float(x) for x in q.group(4).split(',') if x]; l = [float(x) for x in q.group(5).split(',') if x]
            out[q.group(1).split('.')[-1]] = {'type': q.group(2), 'parent': q.group(3), 'g': g, 'l': l}
    return out
def p_cls(r):
    out = []
    for blk in _re.findall(r'clusters\[([^\]]*)\]', r):
        cl = []
        for c in _re.finditer(r'([^:;{}]+):(\w+):([\d,]*)\{', blk):
            cl.append((c.group(1), c.group(2), [int(x) for x in c.group(3).split(',') if x]))
        out.append(cl)
    return out

FRAME = ('the framing distance: Softimage framed both the 8-unit cube and the 14x8x8 box of the frame.All scene at 21.3136, and a single point at 2.434; '
         'that depends on the batch view\'s size, which the measurement does not give, so only the interest and the viewing direction are judged')
NOTES = {
    'nudge': 'Softimage did not move the scene camera (Camera / Camera_Interest unchanged); AfterImage tracks the camera 5% of the view. Not settled: '
             'ViewNudge may move the view\'s 2D pan (projection-plane offset), which this test did not print, or need a focused view (none in a batch)',
    'nbr.set': 'ARTIFACT: SelectNeighborObj starts with DeselectAll when not additive, and the test passed the live Selection object, so the list it walked was empty',
    'nbr.addlive': 'the test passed the live Selection: Softimage walked the objects as they were added (each added sibling is navigated from again). '
                   'Judged as a set against AfterImage applied the same way (the neighbour of every object in the growing list, added if new)',
    'shrink': 'ARTIFACT: ShrinkSelectionProc is InvertSelection / GrowSelection / InvertSelection "using the current selection filter"; the batch had the object '
              'filter on, so the invert worked on objects (every result is empty, even Grid.pnt[*])',
    'tree': 'Softimage branch-selects the root (Selection lists only "cube"); AfterImage has no branch-selected state and selects the root and its descendants',
}

def cases():
    C = []  # (name, js returning a dict, judge(r, ours) -> (status, msg))
    R = "M31.reset();"
    def cam1(r, o):
        m = p_cams(r); ok, s = cam_full(o['c'][0], m[0]); return ('MATCH' if ok else 'DIFF', s)
    C.append(('cam.start', R + "return{c:[M31.cam()]}", cam1))
    def frame_judge(r, o):
        m = p_cams(r); res = []; st = 'PARTIAL'
        for i, (oc, mc) in enumerate(zip(o['c'], m)):
            if i == 1:   # after CameraUndo: back to the start, fully judged
                ok, s = cam_full(oc, mc)
            else: ok, s = cam_dir(oc, mc)
            res.append(s)
            if not ok: st = 'DIFF'
        return st, ' | '.join(res) + ' -- ' + FRAME
    C.append(('cam.frameSelection', R + "prim('Cube','polymsh',1);sel.pos=[5,0,0];setSel([sel]);changed();const a=[];M31.key('Frame Selection');a.push(M31.cam());M31.key('Undo Camera');a.push(M31.cam());M31.key('Redo Camera');a.push(M31.cam());return{c:a}", frame_judge))
    C.append(('cam.frameSelection.point', R + "prim('Cube','polymsh',1);setSel([sel]);comp='point';setComp();cs.clear();cs.add(2);M31.key('Frame Selection');return{c:[M31.cam()]}", frame_judge))
    C.append(('cam.frameAll', R + "prim('Cube','polymsh',1);sel.pos=[6,0,0];prim('Sphere','polymsh',1);setSel([]);changed();M31.key('Frame All');return{c:[M31.cam()]}", frame_judge))
    C.append(('cam.centerSelection', R + "prim('Cube','polymsh',1);sel.pos=[5,0,0];setSel([sel]);changed();M31.key('Center Selection');return{c:[M31.cam()]}", cam1))
    def reset_judge(r, o):
        m = p_cams(r); ok0, s0 = cam_full(o['c'][0], m[0]); ok1, s1 = cam_full(o['c'][1], m[1])
        return ('MATCH' if ok0 and ok1 else 'DIFF', 'moved: %s | after Reset Camera: %s (ResetAllViews: not run in AfterImage, it has no such command)' % (s0, s1))
    C.append(('cam.reset', R + "S15.interest=[0,3,0];setEye15([7,2,20]);const a=[M31.cam()];M31.key('Reset Camera');a.push(M31.cam());return{c:a}", reset_judge))
    for d in ('Left', 'Right', 'Up', 'Down'):
        C.append(('cam.nudge' + d, R + "M31.key('View Nudge %s');return{c:[M31.cam()]}" % d, (lambda r, o: (lambda ok, s: ('MATCH' if ok else 'DIFF', s + ('' if ok else ' -- ' + NOTES['nudge'])))(*cam_full(o['c'][0], p_cams(r)[0])))))
    # ---- SelectNeighborObj
    NAV = {'Up': 'up', 'Down': 'down', 'Left': 'left', 'Right': 'right', 'First': 'first', 'Last': 'last'}
    for nm in ('sphere.Up.NODE.set', 'sphere.Up.BRANCH.set', 'sphere.Up.NODE.add', 'cube.Up.NODE.set', 'cube.Down.NODE.set', 'cube.Down.BRANCH.set', 'cube.Down.NODE.add',
               'sphere.Down.NODE.set', 'sphere.Right.NODE.set', 'sphere.Left.NODE.set', 'disc.Right.NODE.set', 'sphere.Right.BRANCH.add', 'sphere.Left.NODE.add',
               'cube.Right.NODE.set', 'cube.Left.NODE.set', 'cone.Right.NODE.set', 'sphere.First.NODE.set', 'sphere.First.BRANCH.set', 'cube.Last.NODE.set',
               'cube.Last.BRANCH.set', 'sphere+cylinder.Up.NODE.set', 'sphere+cone.Right.NODE.set'):
        start, nav, lev, mode = nm.split('.'); names = start.split('+'); br = 1 if lev == 'BRANCH' else 0
        # AfterImage's own command (static list) for the record, and the live-list application for the additive cases
        js = R + "M31.hier();setSel(%s.map(M31.o));changed();S31.selectNeighbor('%s',%d,%d)();const own=M31.sel();" % (_json.dumps(names), NAV[nav], br, 1 if mode == 'add' else 0)
        js += ("setSel(%s.map(M31.o));const L=sels.slice();for(let i=0;i<L.length&&i<50;i++){setSel([L[i]]);S31.selectNeighbor('%s',%d,0)();sels.forEach(o=>{if(!L.includes(o))L.push(o)})}setSel(L);"
               "return{own,live:M31.sel()}" % (_json.dumps(names), NAV[nav], br)) if mode == 'add' else "return{own}"
        def jn(r, o, mode=mode):
            ms = sels_in(r)[-1]
            if mode == 'set': return 'ARTIFACT', 'measured %s; AfterImage selects %s -- %s' % (ms['objs'], o['own']['objs'], NOTES['nbr.set'])
            ok, s = same_sel(ms, o['live'])
            return ('MATCH' if ok else 'DIFF'), s + ' (order: measured %s, ours %s); AfterImage\'s own Add command gives %s -- %s' % (ms['objs'], o['live']['objs'], o['own']['objs'], NOTES['nbr.addlive'])
        C.append(('nbr.' + nm, js, jn))
    for c_, start in (('pnt', '3'), ('pnt', '7'), ('pnt', '0'), ('pnt', '1+4'), ('edge', '5'), ('poly', '2'), ('poly', '5')):
        for nav in ('Up', 'Down', 'Left', 'Right', 'First', 'Last'):
            ids = [int(x) for x in start.split('+')]; k = {'pnt': 'point', 'edge': 'edge', 'poly': 'polygon'}[c_]
            js = R + "prim('Cube','polymsh',1);setSel([sel]);comp='%s';setComp();cs.clear();%s.forEach(i=>cs.add(i));S31.selectNeighbor('%s',0,0)();return{own:M31.sel()}" % (k, _json.dumps(ids), NAV[nav])
            C.append(('nbr.cube.%s%s.%s' % (c_, start, nav), js, lambda r, o: ('ARTIFACT', 'measured %s; AfterImage selects %s -- %s' % (sels_in(r)[-1], o['own']['comp'] and o['own']['comp']['ids'], NOTES['nbr.set']))))
    C.append(('nbr.cube.pnt3.Right.add', R + "prim('Cube','polymsh',1);setSel([sel]);comp='point';setComp();cs.clear();cs.add(3);M31.key('Add Next Sibling to Selection');return{own:M31.sel()}",
              lambda r, o: (lambda ok, s: ('MATCH' if ok else 'DIFF', s))(*same_sel(sels_in(r)[-1], o['own']))))
    C.append(('selectTree', R + "M31.hier();setSel([M31.o('cylinder')]);changed();M31.key('Select Tree');return{own:M31.sel()}",
              lambda r, o: ('PARTIAL' if sorted(o['own']['objs']) == ['cube', 'cylinder', 'disc', 'sphere'] and sels_in(r)[-1]['objs'] == ['cube'] else 'DIFF',
                            'measured %s; ours %s -- %s' % (sels_in(r)[-1]['objs'], o['own']['objs'], NOTES['tree']))))
    C.append(('selectModel', R + "M31.hier();setSel([M31.o('cube')]);act('Create > Model','New Model');const a=[];setSel([M31.o('sphere')]);changed();M31.key('Select Model');a.push(M31.sel());setSel([M31.o('cone')]);changed();M31.key('Select Model');a.push(M31.sel());return{a,names:objs.map(o=>o.name)}",
              lambda r, o: (lambda s: ('MATCH' if o['a'][0]['objs'] == s[0]['objs'] and o['a'][1]['objs'] == s[1]['objs'] else 'DIFF',
                                       'ours %s / %s, measured %s / %s (Softimage also raised "Invalid procedure call" on the first SelectModel, yet selected Model)' % (o['a'][0]['objs'], o['a'][1]['objs'], s[0]['objs'], s[1]['objs'])))(sels_in(r))))
    # ---- grow / shrink
    for prim, cc in (('Grid', ('pnt40', 'pnt0', 'edge60', 'poly27', 'poly0', 'poly27+28')), ('Cube', ('pnt0', 'edge0', 'poly0'))):
        for c in cc:
            k = _re.match(r'[a-z]+', c).group(0); ids = [int(x) for x in c[len(k):].split('+')]; kk = {'pnt': 'point', 'edge': 'edge', 'poly': 'polygon'}[k]
            js = R + "prim('%s','polymsh',1);setSel([sel]);comp='%s';setComp();cs.clear();%s.forEach(i=>cs.add(i));const a=[];M31.key('Grow Selection');a.push(M31.sel());M31.key('Grow Selection');a.push(M31.sel());return{a}" % (prim, kk, _json.dumps(ids))
            def jg(r, o):
                s = sels_in(r); oks = [same_sel(s[i], o['a'][i]) for i in range(2)]
                return ('MATCH' if all(x[0] for x in oks) else 'DIFF', 'once: %s | twice: %s' % (oks[0][1], oks[1][1]))
            C.append(('grow.%s.%s' % (prim, c), js, jg))
    for nm, prim, kk, ids in (('Grid.poly.32', 'Grid', 'polygon', [18, 19, 20, 26, 27, 28, 34, 35, 36]), ('Grid.poly.13', 'Grid', 'polygon', [0, 1, 8, 9]), ('Grid.pnt.6', 'Grid', 'point', '*'),
                              ('Grid.edge.7', 'Grid', 'edge', '*'), ('Grid.poly.7', 'Grid', 'polygon', '*'), ('Cube.pnt.18', 'Cube', 'point', [1, 2, 3, 4, 5, 6, 7]), ('Cube.poly.15', 'Cube', 'polygon', [0, 1, 2, 3, 4]), ('Cube.pnt.6', 'Cube', 'point', '*')):
        fill = "M31.all()" if ids == '*' else _json.dumps(ids)
        js = R + "prim('%s','polymsh',1);setSel([sel]);comp='%s';setComp();cs.clear();const n=comp==='point'?sel.v.length:comp==='edge'?edges(sel).length:sel.f.length;(%s).forEach(i=>cs.add(i));M31.key('Shrink Selection');return{own:M31.sel()}" % (
            prim, kk, "[...Array(n).keys()]" if ids == '*' else _json.dumps(ids))
        C.append(('shrink.' + nm, js, lambda r, o: ('ARTIFACT', 'measured %s; AfterImage %s -- %s' % (sels_in(r)[-1], o['own']['comp'] and o['own']['comp']['ids'], NOTES['shrink']))))
    # ---- hidden polygons
    def jh(r, o):
        cl = p_cls(r); s = sels_in(r); bad = []
        want = [next((c[2] for c in cl[i] if c[0] == 'InvisiblePolygons'), []) for i in range(3)]
        for i, lab in enumerate(('after Hide/Unhide', 'after Hide Unselected', 'after Unhide All')):
            if sorted(o['hp'][i]) != want[i]: bad.append('%s: hidden %s, measured cluster InvisiblePolygons %s' % (lab, o['hp'][i], want[i]))
        for i, lab in enumerate(('after Hide/Unhide', 'after Hide Unselected')):
            ok, t = same_sel(s[i], o['s'][i])
            if not ok: bad.append('%s selection: %s' % (lab, t))
        return ('MATCH' if not bad else 'DIFF', '; '.join(bad) or 'hidden %s / %s / %s, selection kept (AfterImage keeps hidden polygons as a list, Softimage as the InvisiblePolygons cluster)' % tuple(o['hp']))
    C.append(('hide.polys', R + "prim('Cube','polymsh',1);const c=sel;setSel([c]);comp='polygon';setComp();cs.clear();cs.add(0);cs.add(2);const hp=[],s=[];M31.key('Hide/Unhide Selection');hp.push((c.hp||[]).slice());s.push(M31.sel());"
              "cs.clear();cs.add(1);M31.key('Hide Unselected Objects/Polygons');hp.push((c.hp||[]).slice());s.push(M31.sel());M31.key('Unhide All Polygons');hp.push((c.hp||[]).slice());return{hp,s}", jh))
    # ---- duplicate / instantiate
    def jprefs(r, o):
        v = dict(_re.findall(r'(\S+)=(\S+)', r)); want = [float(v['Transform.S' + a]) for a in 'xyz'] + [float(v['Transform.R' + a]) for a in 'xyz'] + [float(v['Transform.T' + a]) for a in 'xyz']
        got = o['S'] + o['R'] + o['T']; ok = near(got, want)
        return ('MATCH' if ok else 'DIFF', 'Duplicate transform preferences S/R/T ours %s, measured %s (the other preferences have no AfterImage counterpart)' % (got, want))
    C.append(('dup.prefs', R + "return{S:O31.PREF.S.slice(),R:O31.PREF.R.slice(),T:O31.PREF.T.slice()}", jprefs))
    def jscene(names, selw=True):
        def f(r, o):
            sc = p_scene(r); bad = []; ms = sels_in(r)[-1]
            if selw:
                ok, t = same_sel(ms, o['s'], order=True)
                if not ok: bad.append('selection ' + t)
            for n in names:
                m = sc.get(n); x = next((q for q in o['x'] if q['name'] == n), None)
                if m is None: bad.append('%s not in the measured scene' % n); continue
                if x is None: bad.append('%s: AfterImage has no such object (objects %s)' % (n, [q['name'] for q in o['x']])); continue
                if x['parent'] != m['parent']: bad.append('%s parent %s, measured %s' % (n, x['parent'], m['parent']))
                if not near(x['pos'] + x['rot'] + x['scl'], m['l']): bad.append('%s local %s, measured %s' % (n, [round(q, 4) for q in x['pos'] + x['rot'] + x['scl']], m['l']))
                if not near(x['gpos'], m['g'][:3]): bad.append('%s global position %s, measured %s' % (n, x['gpos'], m['g'][:3]))
            extra = [q['name'] for q in o['x'] if q['name'] not in sc and q['kind'] != 'light']   # (cube under Model: AfterImage's model is a group, not a parent; see report)
            if extra: bad.append('AfterImage objects not in the measured scene: %s' % extra)
            return ('MATCH' if not bad else 'DIFF', '; '.join(bad) or 'selection %s; %s as measured' % (o['s']['objs'], ', '.join(names)))
        return f
    X = "return{s:M31.sel(),x:objs.map(M31.xf),dlg:M31.dlg()}"
    C.append(('dup.single', R + "M31.hier();setSel([M31.o('sphere')]);changed();M31.key('Duplicate/Extrude Single');" + X, jscene(['sphere', 'sphere1', 'cube', 'cone'])))
    C.append(('dup.multiple.T', R + "prim('Cube','polymsh',1);setSel([sel]);O31.duplicateN(3,{S:[1,1,1],R:[0,10,0],T:[2,0,0]});" + X, jscene(['cube', 'cube1', 'cube2', 'cube3'])))
    C.append(('dup.multiple.SRT.rotated', R + "prim('Cube','polymsh',1);sel.rot=[30,0,0];sel.pos=[0,1,0];setSel([sel]);changed();O31.duplicateN(2,{S:[1.5,1,1],R:[0,0,20],T:[0,3,0]});" + X, jscene(['cube', 'cube1', 'cube2'])))
    C.append(('dup.multiple.child', R + "M31.hier();setSel([M31.o('sphere')]);changed();O31.duplicateN(2,{S:[1,1,1],R:[0,0,0],T:[1,0,0]});" + X, jscene(['sphere', 'sphere1', 'sphere2'])))
    MODEL = "prim('Cube','polymsh',1);setSel([sel]);act('Create > Model','New Model');"
    C.append(('inst.model', R + MODEL + "setSel([M31.o('Model')]);changed();M31.key('Instantiate Single');" + X, jscene(['Model', 'Model_Instance'])))
    C.append(('inst.model.multiple', R + MODEL + "setSel([M31.o('Model')]);changed();O31.instantiate(2,{S:[1,1,1],R:[0,0,0],T:[0,0,4]});" + X, jscene(['Model', 'Model_Instance', 'Model_Instance1'])))
    def jnm(r, o, dlg=None):
        st, s = jscene(['cube'])(r, o)
        want = DLG.get('k31.inst.notModel')
        q = _re.match(r"DIALOG '([^']*)': (.*) \[(.*)\]$", want or '')
        d = o['dlg']
        if not q: return 'DIFF', 'no dialog measurement'
        okd = d and d['title'] == q.group(1) and d['text'] == q.group(2) and d['buttons'] == q.group(3).split('|')
        if not okd: st = 'DIFF'
        return st, s + '; dialog ours %s, measured %r "%s" [%s]' % (d, q.group(1), q.group(2), q.group(3))
    C.append(('inst.notModel', R + "prim('Cube','polymsh',1);setSel([sel]);changed();M31.key('Instantiate Single');" + X, jnm))
    C.append(('removeGroup', R + "prim('Cube','polymsh',1);prim('Sphere','polymsh',1);setSel([M31.o('cube'),M31.o('sphere')]);group('Group');setSel([M31.o('Group')]);changed();M31.key('Remove Group');" + X, jscene(['cube', 'sphere'])))
    def jrc(r, o):
        cl = p_cls(r); bad = []
        for i, lab in enumerate(('before', 'after')):
            w = [(c[0], c[1], c[2]) for c in cl[i]]; g = [(c[0], c[1], c[2]) for c in o['cl'][i]]
            if w != g: bad.append('%s: clusters %s, measured %s' % (lab, g, w))
        ok, t = same_sel(sels_in(r)[-1], o['s'])
        if not ok: bad.append('selection after: ' + t)
        return ('MATCH' if not bad else 'DIFF', '; '.join(bad) or 'clusters %s -> %s, nothing selected' % (o['cl'][0], o['cl'][1]))
    C.append(('removeCluster', R + "prim('Cube','polymsh',1);const c=sel;setSel([c]);comp='point';setComp();cs.clear();cs.add(0);cs.add(1);group();comp='polygon';setComp();cs.clear();cs.add(3);group();"
              "const k=()=>(c.clusters||[]).map(q=>[q.name,{point:'pnt',edge:'edge',polygon:'poly'}[q.comp],q.ids.slice().sort((a,b)=>a-b)]);const cl=[k()];comp='point';setComp();cs.clear();cs.add(0);cs.add(1);M31.key('Remove Cluster');cl.push(k());return{cl,s:M31.sel()}", jrc))
    # ---- transforms and keys
    def jreset(r, o):
        a = [[float(x) for x in g.split(',') if x] for g in _re.findall(r'local@([^ ]+)', r)]
        bad = []
        for i, lab in enumerate(('Reset Active Transform (Rotate tool)', 'Reset All Transforms')):
            got = o['l'][i]
            if not near(got, a[i]): bad.append('%s: local %s, measured %s' % (lab, [round(q, 4) for q in got], a[i]))
        return ('MATCH' if not bad else 'DIFF', '; '.join(bad) or 'local %s then %s' % (o['l'][0], o['l'][1]))
    C.append(('reset.active.rot', R + "prim('Cube','polymsh',1);const c=sel;c.pos=[1,2,3];c.rot=[10,20,30];c.scl=[2,1,1];setSel([c]);changed();setTool('r');const l=[];M31.key('Reset Active Transform');l.push([...c.pos,...c.rot,...c.scl]);M31.key('Reset All Transforms');l.push([...c.pos,...c.rot,...c.scl]);setTool('select');return{l}", jreset))
    def jrc2(r, o):
        g = [float(x) for x in _re.search(r'sphere@([^ ]+)', r).group(1).split(',') if x]; l = [float(x) for x in _re.search(r'local@([^ ]+)', r).group(1).split(',') if x]
        ok = near(o['g'], g[:3]) and near(o['l'], l)
        return ('MATCH' if ok else 'DIFF', 'sphere global position %s (measured %s), local %s (measured %s)' % ([round(q, 4) for q in o['g']], g[:3], [round(q, 4) for q in o['l']], l))
    C.append(('reset.child', R + "M31.hier();const c=M31.o('cube'),s=M31.o('sphere');c.rot=[0,45,0];c.pos=[2,0,0];changed();run('Translate \"sphere\", 5, 1, 0, siAbsolute');setSel([s]);changed();M31.key('Reset All Transforms');return{g:world(s)([0,0,0]),l:[...s.pos,...s.rot,...s.scl]}", jrc2))
    C.append(('keys.firstLast', R + "prim('Cube','polymsh',1);run('SaveKey \"cube.kine.local.posx\", 10, 0');run('SaveKey \"cube.kine.local.posx\", 60, 5');setSel([M31.o('cube')]);setFrame(30);const f=[];M31.key('First Key');f.push(frame);M31.key('Last Key');f.push(frame);return{f}",
              lambda r, o: (lambda w: ('MATCH' if o['f'] == w else 'DIFF', 'first/last ours %s, measured %s' % (o['f'], w)))([int(x) for x in _re.findall(r'frame=(\d+)', r)])))
    for g, kn in (('pos', 'Pos'), ('rot', 'Rot'), ('scl', 'Scl')):
        C.append(('saveKey.' + g, R + "prim('Cube','polymsh',1);setSel([sel]);setFrame(7);M31.key('Save Key on %s (X,Y,Z)');return{a:M31.anim(sel),k:Object.keys(sel.keys||{})}" % kn,
                  lambda r, o: (lambda w: ('MATCH' if o['a'] == w else 'DIFF', 'animated ours %s (keys at %s), measured %s' % (o['a'], o['k'], w)))(_re.search(r'animated\[([^\]]*)\]', r).group(1).strip(',').split(','))))
    return C

async def m31_main():
    args = [a for a in _sys.argv[1:] if not a.startswith('-')]; pat = args[0] if args else '.'; verbose = '-v' in _sys.argv
    global DLG
    M, DLG = m31_measured(); tot = {}
    async with _apw() as pw:
        b = await pw.chromium.launch(); pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(_HTML); await pg.wait_for_timeout(400); await pg.click('#note')
        await pg.evaluate(HELP31)
        seen = set()
        for name, js, judge in cases():
            full = 'k31.' + name; seen.add(full)
            if not _re.search(pat, full): continue
            r = M.get(full)
            if r is None: st, msg = 'NOT MEASURED', ''
            else:
                try:
                    o = await pg.evaluate('()=>{' + js + '}'); st, msg = judge(r, o)
                except Exception as ex: st, msg = 'DIFF', 'AfterImage error: ' + str(ex)[:300]
            tot[st] = tot.get(st, 0) + 1
            print('%-9s %-34s %s' % (st, full, msg if (verbose or st != 'MATCH') else msg[:160]))
        missing = sorted(set(M) - seen)
        await b.close()
    print('\nK31 TOTAL %d measured lines: %s | page errors: %s' % (len(M), ', '.join('%s %d' % kv for kv in sorted(tot.items())), errs[:3]))
    if missing: print('measured lines without a case:', missing)

_aio.run(m31_main())
