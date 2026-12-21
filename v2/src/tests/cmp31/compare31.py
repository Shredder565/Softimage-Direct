# compare31.py [--measured [regex] [-v]]: with --measured, the k31.* Softimage measurements (measured31.py); otherwise compare28 (every default-key-map binding of the UI/Model keylists, pressed in AfterImage) extended with an expectation for
# each command engine31 builds, plus a MOUSE section that drives the navigation, selection and tweak tools with the mouse.
# It runs compare28.py's own code (read from src/cmp28/compare28.py, unchanged) with:
#   - the paths pointed at this workspace's build,
#   - S28()/R28() extended with the camera, tool and session state engine31 adds,
#   - the new expectations added to E (and the two old navigation expectations brought in line with Softimage's documented buttons:
#     S left-drag tracks (it orbited before), so its hold check now looks for tracking instead of orbit),
#   - hold-to-use checks for the new navigation tools and pick sessions.
import re, sys
SRC = open('/home/claude/preview-src/cmp28/compare28.py').read()
SRC = SRC.replace("file:///home/claude/afterimage.html", "file:///home/claude/afterimage.html")
SRC = SRC.replace("/home/claude/preview-src/cmp28/keymap.json", "/home/claude/preview-src/cmp28/keymap.json")

INIT31 = r"""()=>{
const _S=window.S28;window.S28=()=>{const s=_S(),vis=q=>{const b=document.querySelector(q);return !!b&&getComputedStyle(b).display!=='none'},r4=x=>+(+x).toFixed(4);
 s.cam={I:S15.interest.map(r4),dist:r4(dist),pitch:r4(pitch),roll:r4(E31.ROLL),fov:r4(S15.v['Camera.camera'].fov),zoom:V.map(v=>r4(v.zoom)),pan:V.map(v=>v.pan.map(r4)),cu:V.map(v=>(v.cu||[]).length),cr:V.map(v=>(v.cr||[]).length)};
 s.nav=E31.NAV;s.selt=S31.SELT;s.ses=O31.SES?O31.SES.name:null;s.tw=Object.assign({},T31.TW);s.adj=T31.ADJ;s.bias=+(+window.propBias).toFixed(4);
 s.hp=objs.map(o=>(o.hp||[]).join(','));s.dlg=vis('#dup31')?document.querySelector('#dup31').firstChild.textContent:null;
 s.p29=vis('#ppg29')?document.querySelector('#ppg29').firstChild.textContent:null;s.cl=objs.map(o=>(o.clusters||[]).length);
 s.kf=objs.map(o=>o.keys?Object.keys(o.keys).join(','):'');s.xf=objs.map(o=>[o.name,o.pos.map(r4),o.rot.map(r4),o.scl.map(r4)]);s.act=V.findIndex(v=>v.d.classList.contains('act'));return s};
const _R=window.R28;window.R28=()=>{O31.endSes();_R();S15.interest=[0,0,0];E31.ROLL=0;S15.v['Camera.camera'].fov=53.638;E31.NAV='nav';V.forEach(v=>{v.pan=[0,0,0];v.zoom=1;v.cu=[];v.cr=[]});
 S31.SELT='rect';S31.BR=20;Object.assign(T31.TW,{m:'t',slide:false,weld:false});window.propBias=.5;O31.PREF.copies=2;['#dup31','#ppg29','#msg36'].forEach(q=>{const b=document.querySelector(q);if(b)b.style.display='none'});
 window.propR=3;$('#say').textContent='ready'}}"""

NEW = r'''
# ======================================================================== engine31 expectations
CAMSET = "objs[0].pos=[5,0,0];changed()"
def near(a, b, t=1e-3): return all(abs(x - y) <= t for x, y in zip(a, b))
def camI(want): return lambda b, a: (near(a['cam']['I'], want), 'interest %s (want %s)' % (a['cam']['I'], want))
def chg(path):
    def f(b, a):
        x, y = b, a
        for k in path: x, y = x[k], y[k]
        return (x != y, '%s %r -> %r' % ('.'.join(map(str, path)), x, y))
    return f
def same(path):
    def f(b, a):
        x, y = b, a
        for k in path: x, y = x[k], y[k]
        return (x == y, '%s %r -> %r' % ('.'.join(map(str, path)), x, y))
    return f
# ---- viewport navigation
X('XSI', 'Navigation Tool', setup=TOOLKEY, check=all_(eq('navKey', True), eq('nav', 'nav'), eq('tool', 't')), hold='navtrack:I', note='left drag tracks; middle dolly, right orbit: see MOUSE')
X('XSI', 'Orbit Tool', setup=TOOLKEY, check=all_(eq('navKey', True), eq('nav', 'orbit'), eq('tool', 't')), hold='nav')
X('XSI', 'Dolly Tool', setup=TOOLKEY, check=all_(eq('navKey', True), eq('nav', 'dolly'), eq('tool', 't')), hold='navdolly:dist')
X('XSI', 'Roll Tool', setup=TOOLKEY, check=all_(eq('navKey', True), eq('nav', 'roll'), eq('tool', 't')), hold='navroll:roll')
X('XSI', 'Pan and Zoom Tool', setup=TOOLKEY, check=all_(eq('navKey', True), eq('nav', 'panzoom'), eq('tool', 't')), hold='navpan:I')
X('XSI', 'Frame Selection', setup=CAMSET, check=all_(camI([5, 0, 0]), chg(['cam', 'dist']), lambda b, a: (a['cam']['cu'][1] == 1, 'camera undo steps %s' % a['cam']['cu'])))
X('XSI', 'Frame Selection (All 3D Views)', setup=CAMSET, check=all_(camI([5, 0, 0]), lambda b, a: (all(near(p, [5, 0, 0]) for i, p in enumerate(a['cam']['pan']) if i != 1), 'pans %s' % a['cam']['pan'])))
X('XSI', 'Frame All', setup="objs[0].pos=[6,0,0];changed()", check=all_(camI([3, 0, 0]), chg(['cam', 'dist'])))
X('XSI', 'Frame All (All 3D Views)', setup="objs[0].pos=[6,0,0];changed()", check=all_(camI([3, 0, 0]), lambda b, a: (near(a['cam']['pan'][0], [3, 0, 0]) and a['cam']['zoom'][0] != 1, 'top pan %s zoom %s' % (a['cam']['pan'][0], a['cam']['zoom'][0]))))
X('XSI', 'Center Selection', setup=CAMSET, check=all_(camI([5, 0, 0]), same(['cam', 'dist'])))
X('XSI', 'Center Selection (All 3D Views)', setup=CAMSET, check=all_(camI([5, 0, 0]), lambda b, a: (near(a['cam']['pan'][2], [5, 0, 0]), 'front pan %s' % a['cam']['pan'][2])))
X('XSI', 'Reset Camera', setup="S15.interest=[3,1,0];yaw=1;pitch=.3;dist=7;E31.ROLL=20", check=all_(camI([0, 0, 0]), eq('yaw', 0), lambda b, a: (abs(a['cam']['dist'] - 20.0998) < 1e-3 and a['cam']['roll'] == 0, 'dist %s roll %s' % (a['cam']['dist'], a['cam']['roll']))))
X('XSI', 'Undo Camera', setup=CAMSET + ";E31.frameSel(0)()", check=all_(camI([0, 0, 0]), lambda b, a: (a['cam']['cr'][1] == 1, 'redo steps %s' % a['cam']['cr'])))
X('XSI', 'Redo Camera', setup=CAMSET + ";E31.frameSel(0)();E31.camUndo(V[1],0)", check=camI([5, 0, 0]))
for n, sx, sy in (('Left', -1, 0), ('Right', 1, 0), ('Up', 0, 1), ('Down', 0, -1)):
    # yaw .62 in R28: the view's right vector is (cos yaw, 0, -sin yaw); up is (-sin yaw sin pitch, cos pitch, -cos yaw sin pitch)
    def nud(sx=sx, sy=sy):
        import math
        def f(b, a):
            I = a['cam']['I']; y, p = a['yaw'], a['cam']['pitch']; r = (math.cos(y), 0, -math.sin(y)); u = (-math.sin(y) * math.sin(p), math.cos(p), -math.cos(y) * math.sin(p))
            dr = sum(I[k] * r[k] for k in range(3)); du = sum(I[k] * u[k] for k in range(3))
            ok = (dr * sx > 0 if sx else abs(dr) < 1e-3) and (du * sy > 0 if sy else abs(du) < 1e-3)
            return ok, 'moved %.3f right, %.3f up' % (dr, du)
        return f
    X('XSI', 'View Nudge ' + n, check=nud())
# ---- selection tools
for name, t, c in (('Lasso Select Tool', 'lasso', None), ('Freeform Select Tool', 'freeform', None), ('Raycast Select Tool', 'raycast', None), ('Rectangle Raycast Select Tool', 'rectray', None),
                   ('Paint Select Tool', 'paint', None), ('Raycast Edge Select Tool', 'raycast', 'edge'), ('Raycast Edge Select Tool (Extended Selection)', 'raycast', 'edge'),
                   ('Raycast Polygon Select Tool', 'raycast', 'polygon'), ('Raycast Polygon Select Tool (Extended Selection)', 'raycast', 'polygon')):
    X('XSI', name, setup=TOOLKEY, check=all_(eq('tool', 'select'), eq('selt', t), *( [eq('comp', c)] if c else [])), hold=('t', c))
X('XSI', 'Rectangle Select Tool', setup=TOOLKEY + ";S31.SELT='lasso'", check=all_(eq('tool', 'select'), eq('selt', 'rect')), hold=('t', None))
X('XSI', 'Grow Selection', setup="comp='polygon';setComp();cs.add(0)", menu=('MCP Select', 'Grow Selection'))
X('XSI', 'Shrink Selection', setup="comp='point';setComp();[1,2,3,4,5,6,7].forEach(i=>cs.add(i))", menu=('MCP Select', 'Shrink Selection'), extra=("comp='point';setComp();[1,2,3,4,5,6,7].forEach(i=>cs.add(i))", lambda b, a: (a['cs'] == [7], 'cs %s' % a['cs'])))   # measured k36.shrink.Cube.pnt.18 (results9): cube points 1-7 shrink to 7 (was a guess: 4 points)
HIER = "prim('Cone','polymsh',1);prim('Cylinder','polymsh',1);prim('Disc','polymsh',1);objs[1].parent='cube';objs[3].parent='cube';objs[4].parent='cube';"
def S(*names): return eq('sels', list(names))
for name, pick, want in (('Select Parent', 1, ['cube']), ('Select Parent in Branch', 1, ['cube', 'sphere', 'cylinder', 'disc']), ('Add Parent to Selection', 1, ['sphere', 'cube']),
                         ('Select First Child', 0, ['sphere']), ('Select First Child in Branch', 0, ['sphere']), ('Add First Child to Selection', 0, ['cube', 'sphere']),
                         ('Select Next Sibling', 1, ['cylinder']), ('Select Next Sibling in Branch', 1, ['cylinder']), ('Add Next Sibling to Selection', 1, ['sphere', 'cylinder']),
                         ('Add Next Sibling Branch to Selection', 1, ['sphere', 'cylinder']), ('Select Previous Sibling', 1, ['disc']), ('Select Previous Sibling in Branch', 1, ['disc']),
                         ('Add Previous Sibling to Selection', 1, ['sphere', 'disc']), ('Add Previous Sibling Branch to Selection', 1, ['sphere', 'disc']),
                         ('Select First', 1, ['cube']), ('Select First in Branch', 1, ['cube', 'sphere', 'cylinder', 'disc']), ('Select Last', 0, ['sphere']), ('Select Last in Branch', 0, ['sphere'])):
    X('XSI', name, setup=HIER + "setSel([objs[%d]]);changed()" % pick, check=S(*want), extra=(HIER + "setSel([objs[0]]);comp='point';setComp();cs.add(3)", None) if name in ('Select Parent', 'Select First', 'Select Last', 'Select Previous Sibling') else None)
for name, want in (('Select Parent', [4]), ('Select First', [0]), ('Select Last', [7]), ('Select Previous Sibling', [2])):
    E[('XSI', name)]['extra'] = (HIER + "setSel([objs[0]]);comp='point';setComp();cs.add(3)", (lambda w: lambda b, a: (a['cs'] == w and a['sels'] == ['cube'], 'cs %s sels %s' % (a['cs'], a['sels'])))(want))
for k in list(E):
    if E[k].get('extra', 1) is None: del E[k]['extra']
X('XSI', 'Select Next Sibling', setup=HIER + "setSel([objs[0]]);changed()", check=S('cone'), note='root level: cube -> cone; under cube: sphere -> cylinder (other case)', extra=(HIER + "setSel([objs[1]]);changed()", S('cylinder')))
X('XSI', 'Select Tree', setup=HIER + "setSel([objs[3]]);changed()", menu=('MCP Select', 'Select Tree'))
X('XSI', 'Select Model', setup="group('Model');setSel([objs[0]]);changed()", check=S('Model'))
E[('XSI', 'Hide/Unhide Selection')]['extra'] = ("comp='polygon';setComp();cs.add(0);cs.add(2)", lambda b, a: (a['hp'][0] == '0,2', 'hidden polygons %s' % a['hp']))
E[('XSI', 'Hide Unselected Objects/Polygons')]['extra'] = ("comp='polygon';setComp();cs.add(0)", lambda b, a: (a['hp'][0] == '1,2,3,4,5', 'hidden polygons %s' % a['hp']))
E[('XSI', 'Hide Unselected Objects/Polygons')].pop('note', None)
X('XSI', 'Unhide All Polygons', setup="objs[0].hp=[0,1];objs[1].hp=[3]", check=lambda b, a: (a['hp'][:2] == ['', ''], 'hidden polygons %s' % a['hp']))
# ---- objects and transforms
X('XSI', 'Duplicate Tool', setup=TOOLKEY, check=all_(eq('ses', 'Duplicate Tool'), eq('tool', 't')), note='not hold-to-use: the key map gives it no 0x200 flag')
X('XSI', 'Duplicate/Extrude Multiple', check=eq('dlg', 'Duplicate Multiple'), extra=("comp='polygon';setComp();cs.add(0)", lambda b, a: (obj(a, 'cube')[3] > 6, 'cube polygons %d' % obj(a, 'cube')[3])))
MODEL = "group('Model');"
X('XSI', 'Instantiate Single', setup=MODEL, check=lambda b, a: (a['sels'] == ['Model_Instance'], 'sels %s' % a['sels']))
X('XSI', 'Instantiate Single w/o Options', setup=MODEL, check=lambda b, a: (a['sels'] == ['Model_Instance'], 'sels %s' % a['sels']), extra=('', lambda b, a: (len(a['objs']) == 2, 'not a model: %d objects' % len(a['objs']))))
X('XSI', 'Instantiate Multiple', setup=MODEL, check=eq('dlg', 'Instantiate Multiple'))
X('XSI', 'Remove Group', setup="setSel(objs.slice());group();", menu=('MCP Edit', 'Remove Group'))
X('XSI', 'Remove Cluster', setup="comp='point';setComp();cs.add(0);cs.add(1);group();", check=lambda b, a: (b['cl'][0] == 1 and a['cl'][0] == 0, 'clusters %s -> %s' % (b['cl'], a['cl'])))
X('XSI', 'Reset Active Transform', setup="setTool('r');objs[0].rot=[10,20,30];objs[0].pos=[1,2,3];changed()", check=lambda b, a: (a['xf'][0][2] == [0, 0, 0] and a['xf'][0][1] == [1, 2, 3], str(a['xf'][0])),
  extra=("setTool('s');setTool('select');objs[0].scl=[2,2,2];objs[0].pos=[1,2,3];changed()", lambda b, a: (a['xf'][0][3] == [1, 1, 1] and a['xf'][0][1] == [1, 2, 3], str(a['xf'][0]))))
X('XSI', 'Reset All Transforms', setup="objs[0].rot=[10,20,30];objs[0].pos=[1,2,3];objs[0].scl=[2,1,1];changed()", menu=('MCP Transform', 'Reset All Transforms'))
X('XSI', 'First Key', setup="setFrame(10);setKey(1);setFrame(60);setKey(1);setFrame(30)", check=eq('frame', 10))
X('XSI', 'Last Key', setup="setFrame(10);setKey(1);setFrame(60);setKey(1);setFrame(30)", check=eq('frame', 60))
for n, g in (('Pos', 'pos'), ('Rot', 'rot'), ('Scl', 'scl')):
    X('XSI', 'Save Key on %s (X,Y,Z)' % n, setup="setFrame(7);objs[0].%s=[2,3,4];changed()" % g, check=lambda b, a: (a['kf'][0] == '7', 'keys ' + a['kf'][0]))
X('XSI', 'Delete Objects Tool', setup=TOOLKEY, check=all_(eq('ses', 'Delete Objects Tool'), eq('tool', 't')), hold='ses:Delete Objects Tool')
X('XSI', 'Info Scene', menu=('MCP Edit', 'Info Scene...'))
X('XSI', 'Info Selection', menu=('MCP Edit', 'Info Selection...'))
X('XSI', 'Inspect Local Transform', setup="objs[0].pos=[1,2,3];changed()", check=lambda b, a: (bool(a['p29']) and 'Local Transform' in a['p29'], str(a['p29'])))
X('XSI', 'Escape Pick Session', setup="picking='parent'", check=eq('picking', None), extra=("O31.dupTool()", eq('ses', None)))
# ---- tweak
for kl in ('Tweak Tool', 'Tweak Tool Proportional'):
    X(kl, 'Rotate Manipulator', check=all_(eq('tool', 'tweak'), lambda b, a: (a['tw']['m'] == 'r', str(a['tw']))))
    X(kl, 'Scale Manipulator', check=all_(eq('tool', 'tweak'), lambda b, a: (a['tw']['m'] == 's', str(a['tw']))))
    X(kl, 'Show Next Manipulator', check=lambda b, a: (a['tw']['m'] == 'r' and a['tool'] == 'tweak', str(a['tw'])))
    X(kl, 'Show Prev Manipulator', check=lambda b, a: (a['tw']['m'] == 's' and a['tool'] == 'tweak', str(a['tw'])))
    X(kl, 'Slide Components', check=lambda b, a: (a['tw']['slide'] is True, str(a['tw'])))
    X(kl, 'Weld Components', check=lambda b, a: (a['tw']['weld'] is True, str(a['tw'])))
    E[(kl, 'Translate Manipulator')]['setup'] = "T31.TW.m='r'"
    E[(kl, 'Translate Manipulator')]['check'] = all_(eq('tool', 'tweak'), lambda b, a: (a['tw']['m'] == 't', str(a['tw'])))
for kl in ('Tweak Tool Proportional', 'Transform Tool Proportional'):
    X(kl, 'Adjust proportional distance', check=eq('adj', 'dist'))
    X(kl, 'Adjust proportional falloff bias', check=eq('adj', 'bias'))
    X(kl, 'Increase proportional falloff (bias)', check=eq('bias', 0.55))
    X(kl, 'Decrease proportional falloff (bias)', check=eq('bias', 0.45))

def hold31(h, b, d, e, start):
    kind, field = h.split(':', 1)
    if kind == 'ses':
        ok = e['ses'] is None and e['tool'] == start
        return ok, 'hold: session %s -> %s, tool %s' % (field, e['ses'], e['tool'])
    moved = d['cam'][field] != b['cam'][field]
    ok = moved and obj(d, 'cube')[4] == obj(b, 'cube')[4] and e['navKey'] is False and e['tool'] == start and (d['yaw'] == b['yaw'])
    return ok, 'hold: %s %s -> %s, yaw %s -> %s, navKey after %s, tool %s' % (field, b['cam'][field], d['cam'][field], b['yaw'], d['yaw'], e['navKey'], e['tool'])
'''
i = SRC.index("CTX = {")
SRC = SRC[:i] + NEW + "\n" + SRC[i:]
# hold-to-use: the new kinds
SRC = SRC.replace("start = {'nav': 't'}.get(h, h[0] if isinstance(h, tuple) else 't')", "start = {'nav': 't'}.get(h, h[0] if isinstance(h, tuple) else 't')")
SRC = SRC.replace("                    if h == 'nav':\n                        await pg.mouse.move", "                    if str(h).startswith('nav'):\n                        await pg.mouse.move")
SRC = SRC.replace("                    if h == 'nav':\n                        hok = ", "                    if str(h).startswith(('nav', 'ses')) and h != 'nav':\n                        hok, hm = hold31(h, before_h, during, end, start)\n                    elif h == 'nav':\n                        hok = ")
assert "hold31(h, before_h" in SRC and "str(h).startswith('nav')" in SRC
SRC = SRC.replace("await pg.evaluate(INIT)", "await pg.evaluate(INIT); await pg.evaluate(INIT31)")
# the expectation of an 'extra' case may be None (handled above); the MOUSE section runs after the key rows
SRC = SRC.replace("        print('page errors:', errs[:5]); await br.close()", "        await mouse31(pg, errs)\n        print('page errors:', errs[:5]); await br.close()")
SRC = SRC.replace("asyncio.run(main())", open('/home/claude/preview-src/cmp31/mouse31.py').read() + "\nasyncio.run(main())")
if '--measured' in sys.argv:   # the k31.* Softimage measurements instead of the key-map rows: see measured31.py
    import os
    _f = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'measured31.py')
    if not os.path.exists(_f): _f = '/home/claude/preview-src/cmp31/measured31.py'
    HTML = re.search(r"HTML = '([^']*)'", SRC).group(1)
    exec(compile(open(_f).read(), 'measured31', 'exec'))
else:
    exec(compile(SRC, 'compare31', 'exec'))
