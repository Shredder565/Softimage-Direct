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

INIT40 = r"""()=>{
const _S=window.S28;window.S28=()=>{const s=_S(),r4=x=>+(+x).toFixed(4),b=document.querySelector('#exp'),vis=q=>{const e=document.querySelector(q);return !!e&&getComputedStyle(e).display!=='none'};
 s.ex={mode:b&&b.style.display==='block'?b.dataset.mode:null,closed:[...EX40.closed].sort(),tool:EX40.tool,found:EX40.found,ren:EX40.ren,input:!!document.querySelector('#ren40'),
  rows:b?[...b.querySelectorAll('.o[data-n40]')].filter(r=>r.style.display!=='none').map(r=>r.dataset.n40):[],text:b&&b.style.display==='block'?b.textContent.slice(0,400):''};
 s.vs=VS40.on;s.wk=WK40.mode;s.eye=eye15().map(r4);s.ae={shown:AE40.shown,only:AE40.only,curves:AE40.curves().map(q=>q.o.name+'.'+q.c)};s.se=SE40.shown;
 const h=document.querySelector('#ppg h4.last40');s.last40=vis('#ppg')&&h?h.textContent:null;s.wpos=objs.map(o=>[o.name,world(o)([0,0,0]).map(r4),o.kind]);s.front=FW40.front;s.sch=SCH40.shown?SCH40.boxes.map(q=>[q.o.name,q.x,q.y]):null;s.z=['#exp','#se40'].map(q=>{const e=document.querySelector(q);return e?+(e.style.zIndex||0):0});return s};
const _R=window.R28;window.R28=()=>{VS40.stop();WK40.stop();EX40.reset();FW40.reset();_R();['#ae40','#se40'].forEach(q=>{const e=document.querySelector(q);if(e)e.style.display='none'});$('#say').textContent='ready'}}"""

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

NEW40 = r'''
# ======================================================================== engine40 expectations
H40 = "prim('Cone','polymsh',1);prim('Cylinder','polymsh',1);prim('Disc','polymsh',1);objs[1].parent='cube';objs[3].parent='cube';objs[4].parent='cube';"   # cube[sphere,cylinder,disc], cone
H40B = "prim('Cone','polymsh',1);prim('Cylinder','polymsh',1);prim('Disc','polymsh',1);objs[1].parent='cube';objs[3].parent='sphere';objs[4].parent='cube';"  # cube[sphere[cylinder],disc], cone
def selS(n): return "setSel([objs.find(o=>o.name==='%s')]);changed()" % n
def sset(*names): return lambda b, a: (sorted(a['sels']) == sorted(names), 'sels %s (want %s)' % (a['sels'], sorted(names)))
def exf(k, v): return lambda b, a: (a['ex'][k] == v, 'explorer %s=%r (want %r)' % (k, a['ex'][k], v))
SE = 'Scene Explorer'
X(SE, 'Up Arrow', setup=H40 + selS('cylinder'), check=S('sphere'), extra=(H40 + selS('cone'), S('disc')))
X(SE, 'Down Arrow', setup=H40 + selS('cylinder'), check=S('disc'), extra=(H40 + selS('disc'), S('cone')))
X(SE, 'SHIFT Up Arrow', setup=H40 + selS('cylinder'), check=sset('sphere', 'cylinder'))
X(SE, 'SHIFT Down Arrow', setup=H40 + selS('cylinder'), check=sset('cylinder', 'disc'))
X(SE, 'Left Arrow', setup=H40 + selS('cube'), check=all_(exf('closed', ['cube']), exf('rows', ['cube', 'cone']), S('cube')), extra=(H40 + selS('disc'), all_(S('cube'), exf('closed', []))))
X(SE, 'Right Arrow', setup=H40 + "EX40.closed.add('cube');" + selS('cube'), check=all_(exf('closed', []), S('cube')), extra=(H40 + selS('cube'), S('sphere')))
X(SE, 'Page Down', setup=H40 + selS('cube'), check=S('cone'), note='the five rows fit in one page')
X(SE, 'Page Up', setup=H40 + selS('cone'), check=S('cube'))
X(SE, 'SHIFT Page Down', setup=H40 + selS('cube'), check=sset('cube', 'sphere', 'cylinder', 'disc', 'cone'))
X(SE, 'SHIFT Page Up', setup=H40 + selS('cone'), check=sset('cube', 'sphere', 'cylinder', 'disc', 'cone'))
X(SE, 'Expand One Level Below Selected Node(s)', setup=H40B + "EX40.closed.add('cube');EX40.closed.add('sphere');" + selS('cube'), check=all_(exf('closed', ['sphere']), exf('rows', ['cube', 'sphere', 'disc', 'cone'])))
X(SE, 'Expand All Branches Below Selected Node(s)', setup=H40B + "EX40.closed.add('cube');EX40.closed.add('sphere');" + selS('cube'), check=all_(exf('closed', []), exf('rows', ['cube', 'sphere', 'cylinder', 'disc', 'cone'])))
X(SE, 'Collapse One Level Below Selected Node(s)', setup=H40B + selS('cube'), check=all_(exf('closed', ['cube']), exf('rows', ['cube', 'cone'])))
X(SE, 'Collapse All Branches Below Selected Node(s)', setup=H40B + selS('cube'), check=all_(exf('closed', ['cube', 'sphere']), exf('rows', ['cube', 'cone'])))
X(SE, 'Find Next Selected Node', setup=H40B + "EX40.closed.add('cube');EX40.closed.add('sphere');" + selS('cylinder'), check=all_(exf('found', 'cylinder'), lambda b, a: ('cylinder' in a['ex']['rows'] and 'cylinder' not in b['ex']['rows'], 'rows %s -> %s' % (b['ex']['rows'], a['ex']['rows']))))
X(SE, 'Rename', setup=H40 + selS('sphere'), check=all_(exf('ren', 'sphere'), exf('input', True)), note='typing a name and Enter: see EX40 section')
X(SE, 'Selection Tool', setup="EX40.setTool('reorder')", check=all_(lambda b, a: (b['ex']['tool'] == 'reorder', 'was ' + b['ex']['tool']), exf('tool', 'select')))
X(SE, 'Reorder Tool', check=exf('tool', 'reorder'), note='dragging a node: see EX40 section')
X(SE, 'Escape', setup="EX40.setTool('reorder')", check=exf('tool', 'select'), extra=(selS('sphere') + ";EX40.rename()", all_(lambda b, a: (b['ex']['ren'] == 'sphere', 'renaming %s' % b['ex']['ren']), exf('ren', None), lambda b, a: (obj(a, 'sphere') is not None, 'sphere kept its name'))))
X(SE, 'Layer', check=all_(exf('mode', 'Layers'), lambda b, a: ('Layer_Default' in a['ex']['text'] and a['ex']['rows'] == ['cube', 'sphere'], a['ex']['text'][:80])))
X(SE, 'Current Layer', check=all_(exf('mode', 'Current Layer'), lambda b, a: (a['ex']['text'].lstrip().startswith('Explorer: Current LayerLayer_Default') or 'Layer_Default' in a['ex']['text'], a['ex']['text'][:80])))
X(SE, 'Passes', setup="SC.passes.push({name:'Pass2',type:'depth',parts:[]})", check=all_(exf('mode', 'Passes'), lambda b, a: ('Default_Pass' in a['ex']['text'] and 'Pass2' in a['ex']['text'], a['ex']['text'][:120])))
X(SE, 'Current Pass', setup="SC.passes.push({name:'Pass2',type:'depth',parts:[]})", check=all_(exf('mode', 'Current Pass'), lambda b, a: ('Default_Pass' in a['ex']['text'] and 'Pass2' not in a['ex']['text'], a['ex']['text'][:120])))
X(SE, 'Sources/Clips', setup="SC.actions.push({name:'Action7',kind:'template',items:[]})", check=all_(exf('mode', 'Sources/Clips'), lambda b, a: ('Action7' in a['ex']['text'], a['ex']['text'][:120])))
X(SE, 'Virtual Slider Tool', check=eq('vs', True))
# ---- virtual slider
X('XSI', 'Virtual Slider Tool', check=eq('vs', True), note='middle-drag: see EX40 section')
for n, d in (('Increase the value of the parameters by one', 1), ('Decrease the value of the parameters by one', -1), ('Increase the value of the parameters by 0.1', .1),
             ('Decrease the value of the parameters by 0.1', -.1), ('Increase the value of the parameters by ten', 10), ('Decrease the value of the parameters by ten', -10)):
    X('Virtual Slider Interactive Tool', n, setup="objs[0].pos=[1,2,3];changed()", check=(lambda d: lambda b, a: (near(a['xf'][0][1], [1 + d, 2 + d, 3 + d], 1e-6) and a['xf'][0][2] == [0, 0, 0], 'cube pos %s (marked: pos, Translate tool)' % (a['xf'][0][1],)))(d),
      extra=("setTool('r');VS40.start();objs[0].rot=[10,0,0];changed()", (lambda d: lambda b, a: (near(a['xf'][0][2], [10 + d, d, d], 1e-6) and a['xf'][0][1] == [0, 0, 0], 'rotate tool: cube rot %s' % (a['xf'][0][2],)))(d)))
# ---- Walk / Drive: the key is pressed while the left button is held in the Camera view (the tool needs it)
def camd(b, a):
    import math
    return [a['cam']['I'][k] - b['cam']['I'][k] for k in range(3)], [a['eye'][k] - b['eye'][k] for k in range(3)]
def walk(dirn):
    import math
    def f(b, a):
        dI, dE = camd(b, a); y = b['yaw']; fw = (-math.sin(y), 0, -math.cos(y)); rt = (math.cos(y), 0, -math.sin(y))
        same = all(abs(dI[k] - dE[k]) < 1e-4 for k in range(3)) and a['yaw'] == b['yaw'] and a['cam']['pitch'] == b['cam']['pitch']
        f_ = sum(dI[k] * fw[k] for k in range(3)); r_ = sum(dI[k] * rt[k] for k in range(3)); u_ = dI[1]
        want = {'f': f_ > 1e-3 and abs(r_) < 1e-4 and abs(u_) < 1e-6, 'b': f_ < -1e-3 and abs(r_) < 1e-4 and abs(u_) < 1e-6, 'r': r_ > 1e-3 and abs(f_) < 1e-4, 'l': r_ < -1e-3 and abs(f_) < 1e-4,
                'u': u_ > 1e-3 and abs(f_) < 1e-4 and abs(r_) < 1e-4, 'd': u_ < -1e-3 and abs(f_) < 1e-4 and abs(r_) < 1e-4}[dirn]
        return same and want, 'moved forward %.4f right %.4f up %.4f (eye and interest together: %s)' % (f_, r_, u_, same)
    return f
for n, d in (('Move forward', 'f'), ('Move backwards', 'b'), ('Move left', 'l'), ('Move right', 'r'), ('Move up', 'u'), ('Move down', 'd')):
    X('Walk Tool', n, check=walk(d))
for n, d in (('Move up', 'u'), ('Move down', 'd')):
    X('Drive Tool', n, check=walk(d))
def look(kind):
    import math
    def f(b, a):
        dE = [a['eye'][k] - b['eye'][k] for k in range(3)]
        def vd(s):
            return [s['cam']['I'][k] - s['eye'][k] for k in range(3)]
        v0, v1 = vd(b), vd(a); n0 = math.sqrt(sum(x * x for x in v0)); n1 = math.sqrt(sum(x * x for x in v1)); v0 = [x / n0 for x in v0]; v1 = [x / n1 for x in v1]
        y = b['yaw']; rt = (math.cos(y), 0, -math.sin(y)); side = sum(v1[k] * rt[k] for k in range(3))
        still = all(abs(x) < 1e-3 for x in dE)
        ok = {'up': v1[1] > v0[1] + 1e-4, 'down': v1[1] < v0[1] - 1e-4, 'left': side < -1e-4, 'right': side > 1e-4}[kind]
        return still and ok, 'eye moved %s, line of sight y %.4f -> %.4f, sideways %.4f' % ([round(x, 4) for x in dE], v0[1], v1[1], side)
    return f
for n, d in (('Look up', 'up'), ('Look down', 'down'), ('Move/Look left', 'left'), ('Move/Look right', 'right')):
    X('Drive Tool', n, check=look(d))
# ---- views
AK = "setFrame(10);setKey(1);setFrame(60);objs[0].pos=[3,0,0];setKey(1);setFrame(30)"
X('View Shortcuts', 'Animation Editor', setup=AK, check=lambda b, a: (a['ae']['shown'] and a['ae']['only'] is None and a['ae']['curves'] == ['cube.posx'], str(a['ae'])))
X('View Shortcuts', 'Script Editor', check=eq('se', True), note='running a line: see EX40 section')

X('View Shortcuts', 'Schematic', setup=H40 + "setSel([objs[0]]);changed()", check=lambda b, a: (a['sch'] is not None and sorted(n for n, x, y in a['sch']) == sorted(o[0] for o in a['objs'])
   and all(y > dict((n, yy) for n, xx, yy in a['sch'])['cube'] for n, x, y in a['sch'] if n in ('sphere', 'cylinder', 'disc')), 'nodes %s' % a['sch']), note='children drawn under their parent; clicking a node: see EX40 section')
X('XSI', 'Open Animation Editor on Kinematics', setup=AK, check=lambda b, a: (a['ae']['shown'] and a['ae']['curves'] == ['cube.' + c for c in ('posx', 'posy', 'posz', 'rotx', 'roty', 'rotz', 'sclx', 'scly', 'sclz')], str(a['ae'])))
for c in ('PosX', 'PosY', 'PosZ', 'RotX', 'RotY', 'RotZ', 'SclX', 'SclY', 'SclZ'):
    X('XSI', 'Open Animation Editor on ' + c, setup=AK, check=(lambda c: lambda b, a: (a['ae']['shown'] and a['ae']['only'] == [c.lower()] and a['ae']['curves'] == ['cube.' + c.lower()], str(a['ae'])))(c))
# ---- XSI commands
X('XSI', 'New Scene', menu=('File', 'New Scene'))
X('XSI', 'Last Operator in Stack', setup="deform('twist','Twist');deform('bend','Bend');$('#ppg').style.display='none'", check=lambda b, a: (a['ppg'] and a['last40'] is not None and 'Bend' in a['last40'], 'ppg %s, last %r' % (a['ppg'], a['last40'])))
TG = "objs[0].pos=[2,0,0];objs[1].pos=[-2,1,4];objs[1].scl=[.5,.5,.5];setSel(objs.slice());changed()"
def tgroup(b, a):
    g = [o for o in a['objs'] if o[0] == 'transfogroup']
    w0 = {n: p for n, p, k in b['wpos']}; w1 = {n: p for n, p, k in a['wpos']}
    keep = all(near(w0[n], w1[n], 1e-4) for n in ('cube', 'sphere'))
    return (len(g) == 1 and obj(a, 'cube')[6] == 'transfogroup' and obj(a, 'sphere')[6] == 'transfogroup' and a['sels'] == ['transfogroup'] and keep and near(w1['transfogroup'], [0.0, 0.0, 0.0], 1e-4),
            'group %s at %s, parents %s %s, global kept %s' % (g[:1], w1.get('transfogroup'), obj(a, 'cube')[6], obj(a, 'sphere')[6], keep))
X('XSI', 'Create Transform Group', setup=TG, check=tgroup, note='measured k40.xfo.two: the null at the scene origin (no common parent), children keep their transforms')
X('XSI', 'Remove Transform Group', setup=TG + ";xfoGroup40();objs[0].parent&&0", check=lambda b, a: (obj(a, 'transfogroup') is None and obj(a, 'cube')[6] is None and obj(a, 'sphere')[6] is None and all(near(dict((n, p) for n, p, k in b['wpos'])[n], dict((n, p) for n, p, k in a['wpos'])[n], 1e-4) for n in ('cube', 'sphere')), str(a['wpos'])))

# ---- texture supports, last tool
TS = "E32.projection(objs[0],'planarxy',0,1)"
def sup_hidden(want):
    return lambda b, a: (any(o[0].startswith('Texture_Support') for o in a['objs']) and all(o[5] == want for o in a['objs'] if o[0].startswith('Texture_Support')) and obj(a, 'cube')[5] is False,
                         'supports hidden %s' % [o[5] for o in a['objs'] if o[0].startswith('Texture_Support')])
X('XSI', 'Hide/Unhide Texture Supports', setup=TS, check=sup_hidden(True), extra=(TS + ";objs.filter(o=>o.support32).forEach(o=>o.hidden=true);changed()", sup_hidden(False)))
X('XSI', 'Show Texture Supports', setup=TS + ";objs.filter(o=>o.support32).forEach(o=>o.hidden=true);changed()", check=sup_hidden(False))
X('XSI', 'Last Auxiliary Tool', setup="act('Model > Modify > Poly. Mesh','Add Edge Tool');endT2();setTool('t')", check=all_(eq('T2', 'addedge'), eq('tool', 'tool2')),
  extra=("setTool('tweak');setTool('select');setTool('r')", eq('tool', 'tweak')), note='the transform tools pressed in between do not count')

FWS = "$('#ppg').style.display='none';explorer('Scene');SE40.open()"
X('Global', 'Next Floating Window', setup=FWS, check=lambda b, a: (a['front'] == '#exp' and a['z'][0] > a['z'][1], 'front %s z %s' % (a['front'], a['z'])), extra=(FWS + ";FW40.cycle(1)", eq('front', '#se40')), note='with no floating window open the key passes on (Window Switching)')
X('', 'Window Switching', setup=FWS, check=lambda b, a: (a['front'] == '#exp' and a['z'][0] > a['z'][1], 'front %s z %s' % (a['front'], a['z'])), note="same key as Global's Next Floating Window, which answers first; both switch to the next window")
X('Global', 'Previous Floating Window', setup=FWS, check=lambda b, a: (a['front'] == '#se40' and a['z'][1] > a['z'][0], 'front %s z %s' % (a['front'], a['z'])))
'''
i = SRC.index("CTX = {")
import os as _os45
_k45 = _os45.path.join(_os45.path.dirname(_os45.path.abspath(__file__)), 'keys45.py'); _K45 = {}; exec(open(_k45).read(), _K45)   # engine45: pivot keys, marking sets
_k54 = _os45.path.join(_os45.path.dirname(_os45.path.abspath(__file__)), 'keys54.py'); _K54 = {}; exec(open(_k54).read(), _K54)   # engine54: texture editor, material manager, spreadsheet, OGL projection
_k66 = _os45.path.join(_os45.path.dirname(_os45.path.abspath(__file__)), 'keys66.py'); _K66 = {}; exec(open(_k66).read(), _K66)   # engine66: the editors and commands of the last missing keys
SRC = SRC[:i] + NEW + NEW40 + _K45["NEW45"] + _K54["NEW54"] + _K66["NEW66"] + "\n" + SRC[i:]

assert "VOLATILE = {'yaw'}" in SRC; SRC = SRC.replace("VOLATILE = {'yaw'}", "VOLATILE = {'yaw', 'ink'}")
# engine66: the pointer goes over the Object View / Scene Search results for their keylists, as over the explorer for its own
for _a, _b in (("            if kl == 'Scene Explorer':", "            if kl in ('Scene Explorer', 'Object View', 'Scene Search'):"),
               ("(()=>{const r=$('#exp').getBoundingClientRect()", "(()=>{const r=$(\" + {'Scene Explorer': \"'#exp'\", 'Object View': \"'#ov66'\", 'Scene Search': \"'#ssr66'\"}[kl] + \").getBoundingClientRect()")):
    assert SRC.count(_a) == 1, _a
    SRC = SRC.replace(_a, _b)
# engine40: the Walk / Drive / Virtual Slider keylists are reachable now (their tool is started by the context below)
for _k in ("'Walk Tool': 'no Walk tool in AfterImage', ", "'Drive Tool': 'no Drive tool in AfterImage',", "\n               'Virtual Slider Interactive Tool': 'no virtual slider in AfterImage', "):
    assert _k in SRC, _k
    SRC = SRC.replace(_k, "\n               " if _k.startswith("\n") else "")
SRC = SRC.replace("'Scene Explorer': \"explorer('Scene')\"}", "'Scene Explorer': \"explorer('Scene')\", 'Walk Tool': \"WK40.start('walk')\", 'Drive Tool': \"WK40.start('drive')\", 'Virtual Slider Interactive Tool': \"setTool('t');VS40.start()\", 'Object View': \"OV66.open()\", 'Scene Search': \"SS66.query('e')\", 'Curve Direct Manip Tool': \"prim('Arc','crvlist',1);setTool('tweak')\"}")
assert "'Walk Tool': \"WK40.start('walk')\"" in SRC
SRC = SRC.replace("""        async def press(b):
            await pg.keyboard.press('+'.join(mods(b['modifier']) + [pw_key(b['key'])])); await pg.wait_for_timeout(15)""",
"""        async def press(b):
            hm = b['keylist'] in ('Walk Tool', 'Drive Tool')   # these tools act only while a mouse button is held in the view
            if hm: await pg.mouse.move(cam[0], cam[1]); await pg.mouse.down()
            await pg.keyboard.press('+'.join(mods(b['modifier']) + [pw_key(b['key'])])); await pg.wait_for_timeout(15)
            if hm: await pg.mouse.up()""")
assert "hm = b['keylist']" in SRC
# hold-to-use: the new kinds
SRC = SRC.replace("start = {'nav': 't'}.get(h, h[0] if isinstance(h, tuple) else 't')", "start = {'nav': 't'}.get(h, h[0] if isinstance(h, tuple) else 't')")
SRC = SRC.replace("                    if h == 'nav':\n                        await pg.mouse.move", "                    if str(h).startswith('nav'):\n                        await pg.mouse.move")
SRC = SRC.replace("                    if h == 'nav':\n                        hok = ", "                    if str(h).startswith(('nav', 'ses')) and h != 'nav':\n                        hok, hm = hold31(h, before_h, during, end, start)\n                    elif h == 'nav':\n                        hok = ")
assert "hold31(h, before_h" in SRC and "str(h).startswith('nav')" in SRC
SRC = SRC.replace("await pg.evaluate(INIT)", "await pg.evaluate(INIT); await pg.evaluate(INIT31); await pg.evaluate(INIT40); await pg.evaluate(INIT45); await pg.evaluate(INIT54); await pg.evaluate(INIT66)")
# the expectation of an 'extra' case may be None (handled above); the MOUSE section runs after the key rows
SRC = SRC.replace("        print('page errors:', errs[:5]); await br.close()", "        await mouse31(pg, errs)\n        await ex40(pg, errs)\n        await ex45(pg, errs)\n        await ex54(pg, errs)\n        await ex66(pg, errs)\n        print('page errors:', errs[:5]); await br.close()")
import os as _os
_ex40 = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), 'ex40.py')
SRC = SRC.replace("asyncio.run(main())", open('/home/claude/preview-src/cmp31/mouse31.py').read() + "\n" + open(_ex40).read() + "\n" + open(_k45).read() + "\n" + open(_k54).read() + "\n" + open(_k66).read() + "\nasyncio.run(main())")
if '--measured' in sys.argv:   # the k31.* Softimage measurements instead of the key-map rows: see measured31.py
    import os
    _f = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'measured31.py')
    if not os.path.exists(_f): _f = '/home/claude/preview-src/cmp31/measured31.py'
    HTML = re.search(r"HTML = '([^']*)'", SRC).group(1)
    exec(compile(open(_f).read(), 'measured31', 'exec'))
else:
    exec(compile(SRC, 'compare31', 'exec'))
