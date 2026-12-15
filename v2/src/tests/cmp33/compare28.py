# compare28.py: press every Softimage default-key-map binding of the UI/Model keylists in AfterImage and check the effect.
# MATCH     the key does what the command does (checked on tool / filter / selection / scene / view state)
# MISSING   the command is not in AfterImage (the key is taken, says so, and changes nothing)
# DIFFERENT the key did something else (details printed)
import asyncio, json, sys, collections
from playwright.async_api import async_playwright
HTML = 'file:///home/claude/afterimage.html'
KM = json.load(open('/home/claude/preview-src/cmp28/keymap.json'))
UNREACHABLE = {'Walk Tool': 'no Walk tool in AfterImage', 'Drive Tool': 'no Drive tool in AfterImage',
               'Virtual Slider Interactive Tool': 'no virtual slider in AfterImage', 'Curve Direct Manip Tool': 'no curve direct-manipulation tool in AfterImage',
               'Object View': 'no Object View in AfterImage', 'Scene Search': 'AfterImage\'s Scene Search is a plain text field with no result list'}
CODE = {'VK_SPACE': 'Space', 'VK_ESCAPE': 'Escape', 'VK_DELETE': 'Delete', 'VK_BACK': 'Backspace', 'VK_RETURN': 'Enter', 'VK_TAB': 'Tab', 'VK_UP': 'ArrowUp', 'VK_DOWN': 'ArrowDown',
        'VK_LEFT': 'ArrowLeft', 'VK_RIGHT': 'ArrowRight', 'VK_HOME': 'Home', 'VK_END': 'End', 'VK_PRIOR': 'PageUp', 'VK_NEXT': 'PageDown', 'VK_INSERT': 'Insert',
        'VK_ADD': 'NumpadAdd', 'VK_SUBTRACT': 'NumpadSubtract', 'VK_MULTIPLY': 'NumpadMultiply', 'VK_DIVIDE': 'NumpadDivide', 'VK_OEM_MINUS': 'Minus', 'VK_OEM_PLUS': 'Equal',
        'VK_OEM_1': 'Semicolon', 'VK_OEM_2': 'Slash', 'VK_OEM_3': 'Backquote', 'VK_OEM_4': 'BracketLeft', 'VK_OEM_5': 'Backslash', 'VK_OEM_6': 'BracketRight', 'VK_OEM_7': 'Quote',
        'VK_OEM_COMMA': 'Comma', 'VK_OEM_PERIOD': 'Period', 'VK_APPS': 'ContextMenu'}
def pw_key(k):
    if k in CODE: return CODE[k]
    if k.startswith('VK_NUMPAD'): return 'Numpad' + k[9:]
    if k.startswith('VK_F'): return k[3:]
    if k.isdigit(): return 'Digit' + k
    return 'Key' + k
def mods(m):
    m = m or ''; out = []
    if 'DSCMD_CTRL' in m: out.append('Control')
    if 'DSCMD_ALT' in m: out.append('Alt')
    if 'DSCMD_SHIFT' in m: out.append('Shift')
    return out
def label(b): return b['shortcut']

INIT = r"""()=>{
{const _ck=HTMLInputElement.prototype.click;HTMLInputElement.prototype.click=function(){if(this.type==='file')window.fileClicks=(window.fileClicks||0)+1;return _ck.apply(this,arguments)}}
window.S28=()=>{const vis=q=>{const b=document.querySelector(q);return !!b&&getComputedStyle(b).display!=='none'};
 return {tool,comp,cs:[...cs].sort((a,b)=>a-b),sels:sels.map(o=>o.name),objs:objs.map(o=>[o.name,o.kind,o.v.length,o.f.length,o.pos.map(x=>+x.toFixed(4)),!!o.hidden,o.parent||null,o.keys?Object.keys(o.keys).join(','):'',(o.clusters||[]).length,(o.stack||[]).length,o.un?1:0,o.cp?Object.keys(o.cp).length:0,(o.members||[]).join(',')]),
  frame,playing:!!playing,navKey,picking,module:$('#module').value,grid:V.map(v=>v.show.Grid),max:$('#views').classList.contains('max'),big:V.findIndex(v=>v.d.classList.contains('big')),
  exp:vis('#exp')?$('#exp').dataset.mode:null,help:vis('#help')?$('#help').textContent.slice(0,40):null,ppg:vis('#ppg'),opt:vis('#opt15')||vis('#topo16'),alt:vis('#alt')?$('#alt').dataset.t:null,
  ref:refNow(),cog:on('COG'),prop:on('Prop'),sym:on('Sym'),axm:axm.slice(),undo:undoS.length,redo:redoS.length,propR:+(window.propR||3).toFixed(4),say:$('#say').textContent,
  T2:T2?T2.mode:null,tmp:!!tmp,pops:pops.length,popText:pops[0]?pops[0].textContent.slice(0,60):'',active:(document.activeElement||{}).id||'',yaw:+yaw.toFixed(4),
  unclip:SC.unClip?1:0,files:window.fileClicks||0,last:lastCmd?lastCmd.join(' > '):null,rv:vis('#rv')}};
window.R28=()=>{window.fileClicks=0;if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();play(false);closeAll();if(T2)endT2();if(tmp)endDraw();[...FLOATS,'#opt15','#topo16'].forEach(q=>{const b=document.querySelector(q);if(b)b.style.display='none'});
 objs=[];setSel([]);prim('Cube','polymsh',1);prim('Sphere','polymsh',1);setSel([objs[0]]);setTool('select');comp='object';cs.clear();setComp();picking=null;navKey=false;cnsPick=null;lastCmd=null;clip=null;SC.unClip=null;
 const r=document.querySelectorAll('#range input');r[0].value=1;r[1].value=100;setFrame(1);V.forEach(v=>{v.show.Grid=true;v.regionImg=null});setMax(-1);
 $('#module').value='Model';tools();tab('MCP');document.querySelectorAll('[data-grp=tab]').forEach(b=>b.classList.toggle('on',b.textContent==='MCP'));
 ['COG','Prop','Sym'].forEach(t=>{const b=[...document.querySelectorAll('#right button')].find(x=>x.textContent===t);if(b&&b.classList.contains('on'))b.classList.remove('on')});
 document.querySelectorAll('[data-grp=ref]').forEach(b=>b.classList.toggle('on',b.textContent==='View'));axm=[1,1,1];document.querySelectorAll('.xyz i').forEach(j=>j.classList.remove('off'));
 window.propR=3;yaw=.62;pitch=.42;dist=30;V.forEach(q=>q.d.classList.remove('act'));V[1].d.classList.add('act');undoS=[];redoS=[];$('#say').textContent='ready';changed();$('#say').textContent='ready'}}"""

# ---- expectations. setup: JS run after R28. check(before, after) -> (ok, detail). menu: (path, label) -> key must equal that menu entry.
def eq(field, val): return lambda b, a: (a[field] == val, f'{field}={a[field]!r} (want {val!r})')
def all_(*cs):
    def f(b, a):
        for c in cs:
            ok, m = c(b, a)
            if not ok: return ok, m
        return True, 'ok'
    return f
def obj(a, name): return next((o for o in a['objs'] if o[0] == name), None)
def changed(field): return lambda b, a: (a[field] != b[field], f'{field} {b[field]!r} -> {a[field]!r}')
PM = 'Model > Modify > Poly. Mesh'
TOOLKEY = "setTool('t')"
E = {}
def X(kl, name, **k): E[(kl, name)] = k
# application / Global
X('', 'Close Inspector', setup="deform('twist','Twist')", check=all_(lambda b, a: (b['ppg'], 'ppg was open'), eq('ppg', False)))
X('', 'Help', menu=('Help', 'Softimage Help'))
X('Global', 'Users Guide', menu=('Help', 'Softimage Help'))
X('Global', 'Close Floating Window', setup="explorer('Scene')", check=all_(lambda b, a: (b['exp'] == 'Scene', 'explorer open'), eq('exp', None)))
X('Global', 'Copy', menu=('Edit', 'Copy'))
X('Global', 'Cut', menu=('Edit', 'Cut'))
X('Global', 'Paste', setup="clip=JSON.stringify(sels)", menu=('Edit', 'Paste'))
X('Global', 'Delete', check=lambda b, a: (obj(a, 'cube') is None and len(a['objs']) == 1, str([o[0] for o in a['objs']])))
X('Global', 'Quit', menu=('File', 'Exit'))
X('Global', 'Repeat', setup="act('Model > Modify > Deform','Twist')", menu=('Edit', 'Repeat'))
X('Global', 'Select All', check=eq('sels', ['cube', 'sphere']), note="XSI 'Select All Using Filter' shares Ctrl+A and runs in the views; with the object filter both select every object")
# XSI
X('XSI', 'Activate Current Select Tool using Filter', setup="setTool('t');comp='point';setComp()", check=all_(eq('tool', 'select'), eq('comp', 'point')))
X('XSI', 'Activate Group/Cluster Select Tool using Filter', setup="setSel(objs.slice());group();setSel([objs[0]]);changed()", check=eq('sels', ['cube', 'sphere']), note="AfterImage's Group select button acts at once on the selection rather than as a pick tool")
X('XSI', 'Add Edge Tool', menu=(PM, 'Add Edge Tool'), hold=True)
X('XSI', 'Add Polygon Tool', menu=(PM, 'Add/Edit Polygon Tool'), hold=True)
X('XSI', 'Add Vertex Tool', setup="comp='edge';cs.add(0)", menu=(PM, 'Add Vertex Tool'), hold=True)
X('XSI', 'Camera Visibility Options', check=lambda b, a: (a['pops'] > 0 and 'Grid' in a['popText'], a['popText']))
X('XSI', 'Visibility Options (All Cameras)', menu=('Display', 'Display Insertion Point'))
X('XSI', 'Collapse', setup="comp='point';cs.add(0);cs.add(1)", menu=(PM, 'Collapse Components'))
X('XSI', 'Create Cluster', setup="comp='point';setComp();cs.add(0);cs.add(1)", check=lambda b, a: (obj(a, 'cube')[8] == 1, 'clusters on cube: %d' % obj(a, 'cube')[8]))
X('XSI', 'Create Group from Objects', setup="setSel(objs.slice());comp='point';cs.clear();cs.add(0);setComp()", check=lambda b, a: (any(o[1] == 'group' and o[12] == 'cube,sphere' for o in a['objs']), str(a['objs'][-1][:2])))
X('XSI', 'Cut Hierarchical Link', setup="objs[1].parent='cube';setSel([objs[1]]);changed()", check=lambda b, a: (obj(a, 'sphere')[6] is None, 'parent ' + str(obj(a, 'sphere')[6])))
X('XSI', 'Delete Component', setup="comp='polygon';setComp();cs.add(0)", menu=(PM, 'Delete Components'))
X('XSI', 'Delete Selected Permanently', check=lambda b, a: (obj(a, 'cube') is None, str([o[0] for o in a['objs']])))
X('XSI', 'Deselect All', check=eq('sels', []))
X('XSI', 'Deselect All Using Filter', setup="comp='point';setComp();cs.add(0);cs.add(3)", check=all_(eq('cs', []), eq('sels', ['cube'])))
X('XSI', 'Dissolve & Clean Adjacent Vertices', setup="comp='edge';setComp();cs.add(0)", menu=(PM, 'Dissolve and Clean Adjacent Vertices'))
X('XSI', 'Dissolve Component', setup="comp='edge';setComp();cs.add(0)", menu=(PM, 'Dissolve Components'))
X('XSI', 'Duplicate Single w/o Options', check=lambda b, a: (len(a['objs']) == 3 and a['sels'] == ['cube1'], str(a['sels'])))
X('XSI', 'Duplicate/Extrude Single', setup="comp='polygon';setComp();cs.add(0)", menu=(PM, 'Extrude Along Axis'), extra=('', lambda b, a: (len(a['objs']) == 3, 'objects %d' % len(a['objs']))))
for c, n in (('edge', 'Edge'), ('point', 'Point'), ('polygon', 'Polygon'), ('object', 'Object')):
    for ext in ('', ' (Extended Selection)'):
        X('XSI', f'{n} Select Tool{ext}', setup=TOOLKEY + (";comp='edge';setComp()" if c == 'object' else ''), check=all_(eq('tool', 'select'), eq('comp', c)), hold=('t', c))
X('XSI', 'Escape Pick Session', setup="picking='parent'", check=eq('picking', None))
X('XSI', 'First Frame', setup="setFrame(50)", check=eq('frame', 1))
X('XSI', 'Last Frame', setup="setFrame(50)", check=eq('frame', 100))
X('XSI', 'Next Frame', setup="setFrame(50)", check=eq('frame', 51))
X('XSI', 'Previous Frame', setup="setFrame(50)", check=eq('frame', 49))
X('XSI', 'Next Key', setup="setFrame(10);setKey(1);setFrame(60);setKey(1);setFrame(30)", check=eq('frame', 60))
X('XSI', 'Previous Key', setup="setFrame(10);setKey(1);setFrame(60);setKey(1);setFrame(30)", check=eq('frame', 10))
X('XSI', 'Play Forwards', check=eq('playing', True))
X('XSI', 'Play in Real Time', check=eq('playing', True), note='AfterImage plays at about 30 frames a second in both cases')
X('XSI', 'Stop', setup="play(true)", check=eq('playing', False))
X('XSI', 'Rectangle Select Tool', setup=TOOLKEY, check=eq('tool', 'select'), hold=('t', None))
X('XSI', 'Grid (All Cameras)', check=eq('grid', [False] * 4))
X('XSI', 'Show/Hide Grid', check=eq('grid', [True, False, True, True]))
X('XSI', 'Hide/Unhide Selection', check=lambda b, a: (obj(a, 'cube')[5] and not obj(a, 'sphere')[5], 'hidden ' + str([o[5] for o in a['objs']])))
X('XSI', 'Hide Unselected Objects/Polygons', check=lambda b, a: (not obj(a, 'cube')[5] and obj(a, 'sphere')[5], 'hidden ' + str([o[5] for o in a['objs']])), note='objects only: AfterImage cannot hide polygons')
X('XSI', 'Unhide All Objects', setup="objs.forEach(o=>o.hidden=true)", check=lambda b, a: (not any(o[5] for o in a['objs']), 'hidden ' + str([o[5] for o in a['objs']])))
X('XSI', 'Inspect Chain Properties', setup="act('Model > Create > Skeleton','2D Chain')", menu=('Model > Create > Skeleton', 'Inspect Chain Properties...'))
X('XSI', 'Inspect Object', check=eq('alt', 'PPG'))
for r, t in (('Global', 'Global'), ('Local', 'Local'), ('Parent', 'Par'), ('Plane', 'Plane'), ('Reference', 'Ref'), ('View', 'View')):
    X('XSI', f'MCP Setting: Set Transform Ref {r}', setup="document.querySelectorAll('[data-grp=ref]').forEach(b=>b.classList.toggle('on',b.textContent==='" + ('Global' if t == 'View' else 'View') + "'))", check=eq('ref', t))
X('XSI', 'MCP Setting: Set Transform Modifier COG', check=eq('cog', True))
X('XSI', 'MCP Setting: Set Transform Modifier Sym', check=eq('sym', True))
X('XSI', 'MCP Setting: Toggle Prop Modeling', check=eq('prop', True))
X('XSI', 'MCP Setting: Set Transform Tool Axis X', check=eq('axm', [0, 1, 1]))
X('XSI', 'MCP Setting: Set Transform Tool Axis Y', check=eq('axm', [1, 0, 1]))
X('XSI', 'MCP Setting: Set Transform Tool Axis Z', check=eq('axm', [1, 1, 0]))
X('XSI', 'Maximize/Restore Current Viewport', check=all_(eq('max', True), eq('big', 1)))
X('XSI', 'Modify Projection', menu=('Render > Modify > Projection', 'Edit Projection Tool'))
X('XSI', 'Move Component Tool', setup=TOOLKEY, check=eq('tool', 'tweak'), hold=('t', None))
X('XSI', 'Move Joint Tool', menu=('Model > Create > Skeleton', 'Move Joint/Branch'))
X('XSI', 'Navigation Tool', setup=TOOLKEY, check=all_(eq('navKey', True), eq('tool', 't')), hold='nav')
X('XSI', 'Orbit Tool', setup=TOOLKEY, check=all_(eq('navKey', True), eq('tool', 't')), hold='nav', note="AfterImage's navigation drag only orbits, so S and O give the same orbit")
X('XSI', 'New Custom Parameter', menu=('Animate > Create > Parameter', 'New Custom Parameter'))
X('XSI', 'Open Transient Explorer', check=eq('exp', 'Scene'))
X('XSI', 'Open Scene', menu=('File', 'Open...'))
X('XSI', 'Save Scene', menu=('File', 'Save'))
X('XSI', 'Paint Properties', menu=('Model > Get > Property > Map Paint Tools', 'Brush Properties...'))
X('XSI', 'Paint Tool', menu=('Model > Get > Property > Map Paint Tools', 'Paint Tool'), hold=True)
X('XSI', 'Paint Vertex Color Tool', menu=('Model > Get > Property > Map Paint Tools', 'Paint Vertex Color Tool'), hold=True)
X('XSI', 'Parent Tool', check=eq('picking', 'parent'))
X('XSI', 'Undo', setup="snap();objs[0].pos=[5,0,0];changed()", check=lambda b, a: (obj(a, 'cube')[4] == [0, 0, 0], str(obj(a, 'cube')[4])))
X('XSI', 'Redo', setup="snap();objs[0].pos=[5,0,0];changed();undo()", check=lambda b, a: (obj(a, 'cube')[4] == [5, 0, 0], str(obj(a, 'cube')[4])))
X('XSI', 'Refresh Render Region', menu=('Render > Render > Regions', 'Refresh'))
X('XSI', 'Refresh All Render Regions', menu=('Render > Render > Regions', 'Refresh'))
X('XSI', 'Show/Hide Render Region', menu=('Render > Render > Regions', 'Hide/Unhide'))
X('XSI', 'Render Region Tool', menu=('Render > Render > Regions', 'Region Tool'), hold=True)
X('XSI', 'Remove Animation', setup="setFrame(10);setKey(1);setFrame(20);setKey(1)", check=lambda b, a: (obj(a, 'cube')[7] == '', 'keys ' + obj(a, 'cube')[7]))
X('XSI', 'Remove Key Hot Key', setup="setFrame(10);setKey(1);setFrame(20);setKey(1)", check=lambda b, a: (obj(a, 'cube')[7] == '10', 'keys ' + obj(a, 'cube')[7]))
X('XSI', 'Save Key Hot Key', setup="setFrame(7)", check=lambda b, a: (obj(a, 'cube')[7] == '7', 'keys ' + obj(a, 'cube')[7]))
X('XSI', 'Rotation Tool', check=eq('tool', 'r'), hold=('select', None))
X('XSI', 'Scaling Tool', check=eq('tool', 's'), hold=('select', None))
X('XSI', 'Translate Tool', check=eq('tool', 't'), hold=('select', None))
X('XSI', 'Select All Objects', setup="comp='point';setComp()", check=eq('sels', ['cube', 'sphere']))
X('XSI', 'Select All Using Filter', setup="comp='point';setComp()", check=all_(eq('sels', ['cube']), lambda b, a: (len(a['cs']) == obj(a, 'cube')[2], '%d points' % len(a['cs']))), extra=('', eq('sels', ['cube', 'sphere'])))
for c in ('Object', 'Point', 'Edge', 'Polygon'):
    X('XSI', f'Set Filter to {c}', setup=TOOLKEY + (";comp='edge';setComp()" if c == 'Object' else ''), check=all_(eq('tool', 't'), eq('comp', c.lower())))
X('XSI', 'Slice Polygons Tool', menu=(PM, 'Slice Polygons'), hold=True)
X('XSI', 'Split Edge Tool', setup="comp='edge';setComp();cs.add(0)", menu=(PM, 'Split Edge Tool'), hold=True)
X('XSI', 'StartChannelCapture', menu=('Animate > Tools > Devices', 'Start Capture'))
X('XSI', 'StopChannelCapture', menu=('Animate > Tools > Devices', 'Stop Capture'))
X('XSI', 'Subdivide', setup="comp='polygon';setComp();cs.add(0)", menu=(PM, 'Subdivide Polygons/Edges'))
X('XSI', 'Switch to Model Toolbar', setup="$('#module').value='Render';tools()", check=eq('module', 'Model'))
X('XSI', 'Switch to Animate Toolbar', check=eq('module', 'Animate'))
X('XSI', 'Switch to Render Toolbar', check=eq('module', 'Render'))
# Tweak tool / proportional / tweak normals
for kl in ('Tweak Tool', 'Tweak Tool Proportional'):
    X(kl, 'Translate Manipulator', check=eq('tool', 'tweak'), hold=('tweak-only', None))
for kl, t in (('Tweak Tool Proportional', 'tweak'), ('Transform Tool Proportional', 't')):
    X(kl, 'Increase proportional distance', check=eq('propR', 3.3))
    X(kl, 'Decrease proportional distance', check=eq('propR', round(3 / 1.1, 4)))
X('Tweak Normals Tool', 'Copy Normal', menu=('Model > Modify > Component > Set User Normals', 'Copy'))
X('Tweak Normals Tool', 'Paste Normal', setup="SC.unClip=[0,1,0]", menu=('Model > Modify > Component > Set User Normals', 'Paste'))
# View shortcuts
X('View Shortcuts', 'Explorer', check=eq('exp', 'Scene'))
X('View Shortcuts', 'XSI Explorer', check=eq('exp', 'Scene'), note='AfterImage has one explorer')
X('View Shortcuts', 'Scene Layer Manager', check=eq('alt', 'KP/L'))
X('View Shortcuts', 'Scene Search', check=eq('active', 'search'))
# Scene Explorer (pointer over the explorer)
X('Scene Explorer', 'Scene', setup="explorer('Selection')", check=eq('exp', 'Scene'))
X('Scene Explorer', 'Selection', check=eq('exp', 'Selection'))
X('Scene Explorer', 'Delete Selection', check=lambda b, a: (obj(a, 'cube') is None, str([o[0] for o in a['objs']])))
X('Scene Explorer', 'Delete Selection Permanently', check=lambda b, a: (obj(a, 'cube') is None, str([o[0] for o in a['objs']])))
X('Scene Explorer', 'Help', menu=('Help', 'Softimage Help'))

CTX = {'Tweak Tool': "setTool('tweak')", 'Tweak Tool Proportional': "setTool('tweak');document.querySelectorAll('#right button').forEach(b=>{if(b.textContent==='Prop')b.classList.add('on')})",
       'Transform Tool Proportional': "setTool('t');document.querySelectorAll('#right button').forEach(b=>{if(b.textContent==='Prop')b.classList.add('on')})",
       'Tweak Normals Tool': "comp='point';cs.add(0);startT2('tnorm','Tweak User Normals Tool','click')", 'Scene Explorer': "explorer('Scene')"}
VOLATILE = {'yaw'}

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(); pg = await br.new_page(viewport={'width': 1400, 'height': 900}, accept_downloads=True)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('filechooser', lambda fc: None)
        await pg.goto(HTML); await pg.wait_for_timeout(400); await pg.click('#note'); await pg.evaluate(INIT)
        cam = await pg.evaluate("(()=>{const r=V[1].c.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
        async def reset(kl, setup):
            await pg.evaluate("()=>R28()")
            js = CTX.get(kl, '') + ';' + (setup or '')
            if js.strip(';'): await pg.evaluate("(s)=>{(0,eval)(s);draw()}", js)
            if kl == 'Scene Explorer':
                bb = await pg.evaluate("(()=>{const r=$('#exp').getBoundingClientRect();return [r.x,r.y,r.width,r.height]})()"); await pg.mouse.move(bb[0] + bb[2] / 2, bb[1] + bb[3] - 6)
            else: await pg.mouse.move(cam[0] + 300, cam[1] + 150)
            return await pg.evaluate("S28()")
        async def press(b):
            await pg.keyboard.press('+'.join(mods(b['modifier']) + [pw_key(b['key'])])); await pg.wait_for_timeout(15)
            return await pg.evaluate("S28()")
        async def menu_after(kl, setup, P, lab):
            await reset(kl, setup); await pg.evaluate("([P,l])=>{act(P,l)}", [P, lab]); await pg.wait_for_timeout(15)
            return await pg.evaluate("S28()")
        res = collections.OrderedDict(); rows = []
        for b in KM['bindings']:
            if not (b['relevant'] and b['key']): continue
            kl, name = b['keylist'], b['name']; key = label(b); k = (kl, name)
            if kl in UNREACHABLE:
                rows.append((kl, name, key, 'MISSING', UNREACHABLE[kl])); continue
            exp = E.get(k)
            ourrun = await pg.evaluate("([kl,n])=>{const b=KM28.B.find(x=>x.kl===kl&&x.name===n);return b?!!b.run:null}", [kl, name])
            if exp is None:
                before = await reset(kl, '')
                after = await press(b)
                same = {f: (before[f], after[f]) for f in before if f not in VOLATILE | {'say', 'last'} and before[f] != after[f]}
                if ourrun: rows.append((kl, name, key, 'DIFFERENT', 'bound in AfterImage but compare28 has no expectation'))
                elif same: rows.append((kl, name, key, 'DIFFERENT', 'command not in AfterImage, yet the key changed ' + str(same)[:160]))
                elif 'is not in AfterImage' not in after['say']: rows.append((kl, name, key, 'DIFFERENT', 'key not taken: ' + after['say'][:80]))
                else: rows.append((kl, name, key, 'MISSING', 'command not in AfterImage; key taken, no change'))
                continue
            before = await reset(kl, exp.get('setup'))
            after = await press(b)
            if 'menu' in exp:
                P, lab = exp['menu']; m = await menu_after(kl, exp.get('setup'), P, lab)
                diff = {f: (after[f], m[f]) for f in after if f not in VOLATILE | {'last'} and after[f] != m[f]}
                moved = any(after[f] != before[f] for f in after if f not in VOLATILE | {'last'})
                ok, msg = (not diff and moved), ('same as ' + P + ' > ' + lab if not diff else 'differs from the menu entry: ' + str(diff)[:200])
                if not moved: msg = 'nothing happened'
            else:
                ok, msg = exp['check'](before, after)
            if ok and 'extra' in exp:   # second case of the same key
                s2, chk = exp['extra']; bx = await reset(kl, s2); ax = await press(b); ok2, m2 = chk(bx, ax)
                ok = ok and ok2; msg += ('; other case ok' if ok2 else '; other case: ' + m2)
            if ok and exp.get('hold'):  # supra: hold the key, click in a view, let go -> the previous tool comes back; tap -> stays
                h = exp['hold']; start = {'nav': 't'}.get(h, h[0] if isinstance(h, tuple) else 't')
                if start == 'tweak-only': start = None
                if start is not None:
                    await reset(kl, exp.get('setup')); await pg.evaluate("(t)=>{if(tool!==t)setTool(t)}", start)
                    before_h = await pg.evaluate("S28()")
                    ks = mods(b['modifier']) + [pw_key(b['key'])]
                    for x in ks: await pg.keyboard.down(x)
                    mid = await pg.evaluate("S28()")
                    if h == 'nav':
                        await pg.mouse.move(cam[0], cam[1]); await pg.mouse.down(); await pg.mouse.move(cam[0] + 60, cam[1] + 10, steps=4); await pg.mouse.up()
                    else:
                        await pg.mouse.move(cam[0] + 300, cam[1] + 150); await pg.mouse.down(); await pg.mouse.up()
                    during = await pg.evaluate("S28()")
                    for x in reversed(ks): await pg.keyboard.up(x)
                    await pg.wait_for_timeout(15); end = await pg.evaluate("S28()")
                    if h == 'nav':
                        hok = during['yaw'] != before_h['yaw'] and obj(during, 'cube')[4] == obj(before_h, 'cube')[4] and end['navKey'] is False and end['tool'] == start
                        hm = 'hold: orbit %s->%s, cube %s, navKey after %s, tool %s' % (before_h['yaw'], during['yaw'], obj(during, 'cube')[4], end['navKey'], end['tool'])
                    else:
                        want_c = h[1] if isinstance(h, tuple) else None
                        hok = mid['tool'] != start and end['tool'] == start and (want_c is None or end['comp'] == want_c)
                        if not isinstance(h, tuple):  # tools that run a menu entry: the tool went back
                            hok = end['tool'] == start and not end['T2'] and not end['tmp']
                        hm = 'hold: %s -> %s -> %s (comp %s)' % (start, mid['tool'], end['tool'], end['comp'])
                    ok = ok and hok; msg += '; ' + ('hold-to-use ok' if hok else hm)
                else:
                    # in the tweak tool V keeps the tweak: holding it changes nothing
                    msg += '; hold-to-use: the tool does not change'
            if ok and exp.get('note'): msg += ' [' + exp['note'] + ']'
            rows.append((kl, name, key, 'MATCH' if ok else 'DIFFERENT', msg))
        tot = collections.OrderedDict()
        for kl, name, key, st, msg in rows:
            print(f'{st:9} {kl or "(application)"} | {name} | {key} | {msg}')
            tot.setdefault(kl or '(application)', collections.Counter())[st] += 1
        print('\nTotals by keylist (bindings with a key):')
        allc = collections.Counter()
        for kl, c in tot.items():
            allc.update(c); print(f'  {kl:32} MATCH {c["MATCH"]:3}  MISSING {c["MISSING"]:3}  DIFFERENT {c["DIFFERENT"]:3}')
        print(f'  {"ALL":32} MATCH {allc["MATCH"]:3}  MISSING {allc["MISSING"]:3}  DIFFERENT {allc["DIFFERENT"]:3}')
        print('page errors:', errs[:5]); await br.close()
asyncio.run(main())
