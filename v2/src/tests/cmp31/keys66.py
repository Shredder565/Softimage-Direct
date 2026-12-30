# ---------------------------------------------------------------- engine66 rows of compare31: the editors and commands behind the last missing keys
# (Render Tree, Animation Mixer, Expression Editor, Texture Layer Editor, Image Clip Viewer, Browser, Netview, SDK Explorer, Fx Tree / Viewer,
# Weight Editor, Object View, Scene Search, explorer Application / Refresh All / Update / Reset Layout, the curve knot keys, display subdivision,
# reference planes, inspected nodes, Manipulate tool, attachments, Paint Texture Tool, 3D context menu, PropVolume, weight paint panel, Sequence keys).
# NEW66 adds expectations (checked on the key press itself), INIT66 extends the S28 snapshot, ex66() drives the editors with the mouse and keyboard and
# checks that their edits reach the scene. These are checks of AfterImage's behaviour against the public documentation or a stated best guess
# (UNV66 in engine66.js), NOT against measurements of Softimage.
INIT66 = r"""()=>{
const _S=window.S28;window.S28=()=>{const s=_S();s.e66=E66.state();s.e66.expLeft=$('#exp').style.left;s.ink=V.map(v=>v.c.width&&v.c.height?v.c.getContext('2d').getImageData(0,0,v.c.width,v.c.height).data.reduce((a,x,i)=>(a*31+x)%1000003,7):0);
 s.e66.arc=(()=>{const o=objs.find(o=>o.kind==='crvlist');if(!o)return null;const c=cpOf11(o);return [0,1.3,2.9,3,3.2,9.7,16].map(t=>NC11.at(c,t).map(x=>+x.toFixed(6)+0))})();return s};
const _R=window.R28;window.R28=()=>{E66.reset();SC.actions=[];_R()}}"""

NEW66 = r'''
# ======================================================================== engine66 expectations
# 'ink' (a number made from each view's pixels) is for the rows that ask for it, not for key = menu comparisons
for _k in ('Curve Direct Manip Tool', 'Object View', 'Scene Search'): UNREACHABLE.pop(_k, None)
def T6(fn, *keys):   # fn(before66, after66, before, after); keys: what to print of the engine66 state after
    return lambda b, a: (bool(fn(b['e66'], a['e66'], b, a)), '; '.join('%s %s -> %s' % (k, b['e66'][k], a['e66'][k]) for k in keys)[:420])
VS = 'View Shortcuts'
X(VS, 'Render Tree', setup="E41.newMat([objs[0]],'lambert');setSel([objs[0]]);changed()", check=T6(lambda b, a, *_: not b['rt']['shown'] and a['rt'] == {'shown': True, 'mat': 'Material', 'nodes': ['Material', 'Lambert'], 'links': ['Lambert>Material.' + p for p in ('surface', 'shadow', 'photon')]}, 'rt'),
  extra=('', T6(lambda b, a, *_: a['rt']['mat'] == 'Scene_Material' and a['rt']['nodes'] == ['Scene_Material', 'Phong'], 'rt')), note='editing: see EX66')
ACT = "SC.actions.push({name:'Action1',kind:'t',items:[{n:'cube',vals:{pos:[0,0,0],rot:[0,0,0],scl:[1,1,1]},keys:{1:{pos:[0,0,0],rot:[0,0,0],scl:[1,1,1]},20:{pos:[5,0,0],rot:[0,0,0],scl:[1,1,1]}}}]})"
X(VS, 'Animation Mixer', setup=ACT, check=T6(lambda b, a, *_: not b['mx']['shown'] and a['mx'] == {'shown': True, 'tracks': 1, 'clips': []}, 'mx'), note='clips: see EX66')
X(VS, 'Expression Editor', check=T6(lambda b, a, *_: a['xe'] == {'shown': True, 'target': 'cube.kine.local.posx'}, 'xe'), extra=("setSel([objs[1]]);changed()", T6(lambda b, a, *_: a['xe']['target'] == 'sphere.kine.local.posx', 'xe')), note='expressions: see EX66')
X(VS, 'Texture Layer Editor', check=T6(lambda b, a, *_: a['tl'] == {'shown': True, 'shader': 'Phong', 'layers': 0}, 'tl'), note='layers: see EX66')
X(VS, 'Image Clip Viewer', setup="E66.clipFromRender()", check=T6(lambda b, a, *_: a['ic'] == {'shown': True, 'clip': 'Render_Clip', 'paint': False}, 'ic'), note='clip settings: see EX66')
X(VS, 'Browser', check=T6(lambda b, a, *_: a['br']['shown'] and a['br']['folder'] == 'Materials' and {'Phong', 'Lambert', 'Cook-Torrance'} <= set(a['br']['items']), 'br'), note='using an item: see EX66')
X(VS, 'Netview', check=T6(lambda b, a, *_: a['nv'] == {'shown': True, 'page': 'home'}, 'nv'), note='links: see EX66')
X(VS, 'SDK Explorer', setup="objs[0].pos=[1.5,0,0];changed()", check=T6(lambda b, a, *_: a['sdk']['shown'] and a['sdk']['target'] == 'cube' and ['kine.local.posx', '1.5'] in a['sdk']['rows'] and ['Geometry.Points.Count', '8'] in a['sdk']['rows'], 'sdk'))
X(VS, 'Fx Tree', setup="E66.fxNode('Invert')", check=T6(lambda b, a, *_: a['fx'] == {'shown': True, 'nodes': ['Invert']}, 'fx'), note='effects: see EX66')
X(VS, 'Fx Viewer', setup="{const c=E66.clipFromRender(),n=E66.fxNode('File Input');n.p.clip=c.name;E66.fx().view=n.id}", check=T6(lambda b, a, *_: not b['fxv']['shown'] and a['fxv'] == {'shown': True, 'size': [160, 120]}, 'fxv'), note='shows the viewed operator\'s image')
ENV = "act('Get > Primitive','Null');act('Get > Primitive','Null');objs[2].pos=[-3,0,0];objs[3].pos=[3,0,0];changed();setSel([objs[0],objs[2],objs[3]]);act('Deform > Envelope','Set Envelope');setSel([objs[0]]);changed()"
X(VS, 'Weight Editor', setup=ENV, check=T6(lambda b, a, *_: a['we'] == {'shown': True, 'obj': 'cube', 'cols': ['null', 'null1'], 'rows': 8}, 'we'), extra=(ENV + ";comp='point';setComp();cs.add(2);cs.add(5)", T6(lambda b, a, *_: a['we']['rows'] == 2, 'we')), note='rows: all points, or the selected ones; setting weights: see EX66')
# ---- Object View (pointer over it), Scene Search (pointer over its results), Scene Explorer (pointer over the explorer)
X('Object View', 'Help', menu=('Help', 'Softimage Help'))
X('Object View', 'Update', setup="OV66.lock(true);setSel([objs[1]]);changed()", check=T6(lambda b, a, *_: b['ov']['list'] == ['cube'] and a['ov']['list'] == ['sphere'] == a['ov']['locked'], 'ov'))
X('Scene Search', 'Help', menu=('Help', 'Softimage Help'))
X('Scene Search', 'Rename', check=T6(lambda b, a, *_: b['ss']['ren'] is None and a['ss']['ren'] == 'cube', 'ss'), note='typing the name: see EX66')
X('Scene Search', 'Select All', setup="setSel([]);prim('Cone','polymsh',1);SS66.query('*e');objs.push({...objs[2],name:'disc'});changed()", check=T6(lambda b, a, B, A: a['ss']['results'] == ['cube', 'sphere', 'cone'] == A['sels'], 'ss'), note='the results only: disc is not among them')
X('Scene Search', 'Update', setup="prim('Sphere','polymsh',1)", check=T6(lambda b, a, *_: b['ss']['results'] == ['cube', 'sphere'] and a['ss']['results'] == ['cube', 'sphere', 'sphere1'], 'ss'))
X(SE, 'Application', check=lambda b, a: (b['exp'] == 'Scene' and a['exp'] == 'Application' and 'Preferences' in a['ex']['text'] and 'Key Map' in a['ex']['text'], a['ex']['text'][:90]))
X(SE, 'Refresh All', setup="objs[1].name='ball'", check=lambda b, a: ('sphere' in b['ex']['text'] and 'ball' in a['ex']['text'] and 'sphere' not in a['ex']['text'], '%r -> %r' % (b['ex']['text'][:70], a['ex']['text'][:70])))
X(SE, 'Update', setup="explorer('Selection');EXL66.setLock(true);setSel([objs[1]]);changed()", check=T6(lambda b, a, B, A: B['ex']['rows'] == ['cube'] and A['ex']['rows'] == ['sphere'] == a['exl'], 'exl'))
X(SE, 'Reset Layout', setup=H40 + "EX40.closed.add('cube');$('#exp').style.left='520px';explorer('Scene')", check=T6(lambda b, a, B, A: B['ex']['closed'] == ['cube'] and A['ex']['closed'] == [] and b['expLeft'] == '520px' and a['expLeft'] == '' and 'cylinder' in A['ex']['rows'], 'expLeft'))
# ---- Curve Direct Manip Tool (context: an arc selected, the Tweak tool)
CD = 'Curve Direct Manip Tool'
X(CD, 'Goto Next Knot', check=T6(lambda b, a, *_: b['knot']['i'] == 0 and a['knot']['i'] == 1, 'knot'))
X(CD, 'Goto Previous Knot', setup="KN66.set(sel,3)", check=T6(lambda b, a, *_: b['knot']['i'] == 3 and a['knot']['i'] == 2, 'knot'))
X(CD, 'Toggle Knot Bezier', setup="KN66.set(sel,3)", check=T6(lambda b, a, *_: b['knot'] == {'i': 3, 'mult': 1, 'ncp': 19} and a['knot'] == {'i': 3, 'mult': 3, 'ncp': 21} and b['arc'] == a['arc'], 'knot'),
  extra=("KN66.set(sel,3);KN66.toggle()", T6(lambda b, a, *_: b['knot']['mult'] == 3 and a['knot'] == {'i': 3, 'mult': 1, 'ncp': 19} and b['arc'] == a['arc'], 'knot')), note='the curve keeps its shape both ways (7 points compared)')
# ---- XSI
X('XSI', 'Switch to Panel Weight', setup=ENV, check=T6(lambda b, a, *_: b['tools'] and a['panel'] == 'weight' and a['wcur'] == 'null' and not a['tools'], 'panel', 'tools', 'wcur'), note='setting weights in it: see EX66')
X('XSI', 'Switch to Panel Toolbar', setup="WP66.show('weight')", check=T6(lambda b, a, *_: not b['tools'] and a['panel'] == 'toolbar' and a['tools'], 'panel', 'tools'))
X('XSI', 'Change Subdivision Up', check=T6(lambda b, a, B, A: a['subd'] == {'cube': 1, 'sphere': 0} and B['ink'] != A['ink'], 'subd'), extra=("setSel(objs.slice());changed()", T6(lambda b, a, B, A: a['subd'] == {'cube': 1, 'sphere': 1}, 'subd')), note='the views change; the geometry does not: see EX66')
X('XSI', 'Change Subdivision Down', setup="E51.addProp(objs[0],'geomapprox').params.gapproxmosl=2;changed()", check=T6(lambda b, a, B, A: a['subd']['cube'] == 1 and B['ink'] != A['ink'], 'subd'), extra=('', T6(lambda b, a, B, A: a['subd']['cube'] == 0, 'subd')))
SUB1 = "E51.addProp(objs[0],'geomapprox').params.gapproxmosl=1;changed()"
X('XSI', 'PolyMesh Hulls', setup=SUB1, check=T6(lambda b, a, B, A: a['hulls'] == [True, False, True, True] and [x != y for x, y in zip(B['ink'], A['ink'])] == [False, True, False, False], 'hulls'), note='only the active view\'s picture changes')
X('XSI', 'Simplified Wireframe Display', setup=SUB1, check=T6(lambda b, a, B, A: a['simp'] is True and B['ink'] != A['ink'], 'simp'))
X('XSI', 'Set Transient Reference Plane', setup="objs[0].rot=[30,0,0];changed()", check=T6(lambda b, a, *_: a['rp'] == {'planes': [], 'active': 'Transient'}, 'rp'), note='moving in it: see EX66')
X('XSI', 'Create Reference Plane', check=T6(lambda b, a, *_: a['rp'] == {'planes': ['ReferencePlane'], 'active': 'ReferencePlane'}, 'rp'), extra=("RP66.make(1)", T6(lambda b, a, *_: a['rp'] == {'planes': ['ReferencePlane', 'ReferencePlane1'], 'active': 'ReferencePlane1'}, 'rp')), note='moving in it: see EX66')
X('XSI', 'Inspect All Node Properties', check=T6(lambda b, a, *_: a['ia'] == {'shown': True, 'obj': 'cube', 'only': None}, 'ia'), note='editing: see EX66')
INS = "open29('kine.global',objs[0]);IA66.open(objs[1])"
X('XSI', 'Previous Inspected Node', setup=INS, check=T6(lambda b, a, B, A: b['hist']['i'] == 1 and a['hist']['i'] == 0 and (A['p29'] or '').startswith('cube') and not a['ia']['shown'], 'hist'))
X('XSI', 'Next Inspected Node', setup=INS + ";H66.step(-1)", check=T6(lambda b, a, B, A: b['hist']['i'] == 0 and a['hist']['i'] == 1 and a['ia'] == {'shown': True, 'obj': 'sphere', 'only': None}, 'hist', 'ia'),
  extra=("open29('kine.global',objs[0]);$('#ppg29').style.display='none'", T6(lambda b, a, B, A: B['p29'] is None and (A['p29'] or '').startswith('cube'), 'hist')), note='with none open: the latest one')
X('XSI', 'Manipulate Tool', check=T6(lambda b, a, B, A: a['mp'] == {'on': True, 'mode': 't'} and B['ink'] != A['ink'], 'mp'), note='dragging, hold-to-use: see EX66')
X('XSI', 'Show Next Manipulator', setup=TOOLKEY, check=eq('tool', 'r'), extra=("MP66.start()", T6(lambda b, a, *_: a['mp'] == {'on': True, 'mode': 's'}, 'mp')))
X('XSI', 'Show Previous Manipulator', setup=TOOLKEY, check=eq('tool', 's'), extra=("setTool('s')", eq('tool', 'r')))
X('XSI', 'Open Attachments', check=eq('exp', 'Selection'), extra=("E51.addProp(objs[0],'annotation')", T6(lambda b, a, *_: a['ia'] == {'shown': True, 'obj': 'cube', 'only': 'Annotation'}, 'ia')), note='no attachment: explorer of the selection; else the Annotation')
X('XSI', 'Paint Texture Tool', setup="E41.newMat([objs[0]],'phong');changed()", check=T6(lambda b, a, *_: a['ic'] == {'shown': True, 'clip': 'Texture_Paint', 'paint': True}, 'ic'), note='painting: see EX66')
X('XSI', 'Show 3D Context Menu', check=lambda b, a: (a['pops'] == 1 and a['popText'].startswith('cube'), a['popText']), extra=("setSel([]);changed()", lambda b, a: (a['popText'].startswith('Select All'), a['popText'])), note='choosing an entry: see EX66')
PV = "objs[0].stack.push({k:'byvol',p:{ref:'sphere'}});changed()"
# Toggle PropVolume (Shift+V) works in the operator stack but is NOT counted: the volume operator itself moves no points here, so nothing visible changes.
# X('XSI', 'Toggle PropVolume', setup=PV, check=T6(lambda b, a, *_: b['pv'] == [False] and a['pv'] == [True], 'pv'), extra=(PV + ";togglePropVolume66()", T6(lambda b, a, *_: b['pv'] == [True] and a['pv'] == [False], 'pv')), note='the operator\'s state; it moves no points (engine46)')
SEQ = "SQ66.addShot(1,10);SQ66.addShot(50,60);SQ66.setT(%d)"
def seq(t0, f0, t, f): return T6(lambda b, a, B, A: (b['seq']['t'], B['frame'], a['seq']['t'], A['frame']) == (t0, f0, t, f), 'seq')
X('XSI', 'Sequence First Frame', setup=SEQ % 15, check=seq(15, 54, 1, 1))
X('XSI', 'Sequence Last Frame', setup=SEQ % 15, check=seq(15, 54, 21, 60))
X('XSI', 'Sequence Next Frame', setup=SEQ % 10, check=seq(10, 10, 11, 50), note='from the end of shot 1 to the start of shot 2')
X('XSI', 'Sequence Previous Frame', setup=SEQ % 11, check=seq(11, 50, 10, 10))
X('XSI', 'Sequence Play Forwards', setup=SEQ % 1, check=T6(lambda b, a, *_: a['seq']['playing'], 'seq'), note='frames shown: see EX66')
X('XSI', 'Sequence Play in Real Time', setup=SEQ % 1, check=T6(lambda b, a, *_: a['seq']['playing'], 'seq'), note='frames shown: see EX66')
X('XSI', 'Sequence Stop', setup=SEQ % 1 + ";SQ66.play(0)", check=T6(lambda b, a, *_: b['seq']['playing'] and not a['seq']['playing'], 'seq'))
'''

async def ex66(pg, errs):
    rows = []
    def rec(name, ok, msg): rows.append(('MATCH' if ok else 'DIFFERENT', name, str(msg)[:420]))
    async def js(s): return await pg.evaluate("(s)=>{const r=(0,eval)(s);draw();return r===undefined?null:JSON.parse(JSON.stringify(r))}", s)
    async def fresh(s=''):
        await pg.evaluate("()=>{R28();document.querySelector('#ppg').style.display='none'}")
        if s: await js(s)
        await pg.mouse.move(cam[0] + 300, cam[1] + 150)
    async def key(k): await pg.keyboard.press(k); await pg.wait_for_timeout(20)
    async def click(q, **k): await pg.click(q, timeout=5000, **k); await pg.wait_for_timeout(15)
    async def ctr(q): return await pg.evaluate("(q)=>{const r=document.querySelector(q).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}", q)
    async def drag(a, z):
        await pg.mouse.move(*a); await pg.mouse.down(); await pg.mouse.move((a[0] + z[0]) / 2, (a[1] + z[1]) / 2, steps=3); await pg.mouse.move(*z, steps=3); await pg.mouse.up(); await pg.wait_for_timeout(15)
    async def setval(q, v):   # a field the browser fills through a picker: the value chosen, then its change event
        await pg.evaluate("([q,v])=>{const e=document.querySelector(q);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))}", [q, v])
    cam = await pg.evaluate("(()=>{const r=V[1].c.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
    BT = lambda w, t: '#%s button:text-is("%s")' % (w, t)

    async def render_tree():
        await fresh("E41.newMat([objs[0]],'phong');changed()"); await key('Digit7')
        await setval('#rt66 [data-v66="n2:diffuse"]', '#ff8000')
        r = await js("[objs[0].color,objs[1].color||null,E41.matInfo(objs[0]).shader]")
        rec('7 Render Tree: the Phong node\'s diffuse set to orange draws the cube orange (the sphere, on Scene_Material, keeps its colour)', r == [[255, 128, 0], None, 'Phong'], r)
        await pg.select_option('#rt66 .bar54 select', 'Lambert'); await click(BT('rt66', 'Add'))
        await drag(await ctr('#rt66 [data-p66="n3:out:out"]'), await ctr('#rt66 [data-p66="n1:surface:in"]'))
        r = await js("[E41.matInfo(objs[0]).shader,E41.matInfo(objs[0]).progid,objs[0].color,E66.state().rt.links]")
        rec('  a Lambert node added and its output dragged onto Surface: the material\'s shader is Lambert, drawn with its diffuse 0.7', r[:3] == ['Lambert', 'Softimage.material-lambert.1.0', [179, 179, 179]] and set(r[3]) == {'Lambert>Material.surface', 'Phong>Material.shadow', 'Phong>Material.photon'}, r)
        await drag(await ctr('#rt66 [data-p66="n3:out:out"]'), await ctr('#rt66 [data-p66="n2:shiny:in"]'))
        r = await js("[E66.state().rt.links.length,document.querySelector('#rt66 .msg66').textContent]")
        rec('  a colour output dropped on the scalar Shiny port is refused', r[0] == 3 and 'differ' in r[1], r)
        await pg.mouse.move(cam[0] + 300, cam[1] + 150); await key('Control+KeyZ')
        r = await js("[E41.matInfo(objs[0]).shader,objs[0].color]")
        rec('  Ctrl+Z: Phong and orange again', r == ['Phong', [255, 128, 0]], r)
        await click('#rt66 [data-p66="n1:shadow:in"]', button='right')
        r = await js("E66.state().rt.links")
        rec('  right-click on the Shadow port disconnects it', set(r) == {'Phong>Material.photon', 'Phong>Material.surface'}, r)
    async def layers():
        await fresh("E41.newMat([objs[0]],'phong');changed()"); await key('Shift+Digit7'); await click(BT('tl66', 'Add Blank Layer'))
        await setval('#tl66 [data-tl66="0:color"]', '#ff0000'); await setval('#tl66 [data-tl66="0:weight"]', '0.5')
        r = await js("objs[0].color"); rec('Shift+7 Texture Layer Editor: a red layer at weight 0.5 (Mix) on diffuse 0.7: the cube is drawn 0.85, 0.35, 0.35', r == [217, 89, 89], r)
        await pg.select_option('#tl66 [data-tl66="0:mode"]', 'Bounded Plus')
        r = await js("objs[0].color"); rec('  mode Bounded Plus: min(1, 0.7 + 0.5), 0.7, 0.7', r == [255, 179, 179], r)
        await click('#tl66 [data-tl66="0:diffuse"]')
        r = await js("objs[0].color"); rec('  unticking the layer\'s Diffuse cell: the shader\'s own diffuse', r == [179, 179, 179], r)
    async def expressions():
        await fresh("objs[1].pos=[3,0,0];changed()"); await key('Control+Digit9'); await click('#xe66 textarea'); await pg.keyboard.type('foo+1'); await click(BT('xe66', 'Validate'))
        m = await js("[XE66.msg,objs[0].expr||null]")
        await click('#xe66 textarea'); await key('Control+KeyA'); await pg.keyboard.type('Fc/10'); await click(BT('xe66', 'Apply'))
        r = await js("[20,35].map(f=>{setFrame(f);return objs[0].pos[0]})")
        rec('Ctrl+9 Expression Editor: Validate refuses "foo+1" and applies nothing; "Fc/10" applied to posx gives 2 at frame 20, 3.5 at 35', 'foo' in m[0] and m[1] is None and r == [2, 3.5], [m, r])
        await pg.select_option('#xe66 select', 'cube.kine.local.posy'); await click('#xe66 textarea'); await pg.keyboard.type('sphere.kine.local.posx*2+1'); await click('#xe66 h4 button')
        r = await js("(()=>{setFrame(21);const a=objs[0].pos[1];objs[1].pos[0]=4;setFrame(22);return [a,objs[0].pos[1],XE66.shown]})()")
        rec('  posy = sphere.kine.local.posx*2+1, applied by closing the editor: 7 with the sphere at x 3, then 9 with it at 4', r == [7, 9, False], r)
    async def mixer():
        await fresh(ACT66 + ";setFrame(30);changed()"); await key('Alt+Digit0'); await click(BT('mx66', 'Insert Source'))
        X30 = "(L=>L.map(f=>{setFrame(f);return +objs[0].pos[0].toFixed(4)}))"
        r = await js("[E66.state().mx.clips," + X30 + "([30,49,39,55,25])]")
        rec('Alt+0 Animation Mixer: Insert Source at frame 30 (keys 1 to 20 of the source): x 0 at 30, 5 at 49, between at 39; outside the clip the cube is where it was', r[0] == [[0, 'Action1_Clip', 'Action1', 30]] and r[1][0] == 0 and r[1][1] == 5 and 0 < r[1][2] < 5 and r[1][3:] == [0, 0], r)
        await setval('#mx66 [data-mx66="0:weight"]', '0.5')
        r = await js(X30 + "([49,48,49])"); rec('  track weight 0.5: 2.5 at frame 49 (and again after leaving it)', r[0] == 2.5 == r[2], r)
        await click('#mx66 [data-mx66="0:mute"]'); r = await js(X30 + "([49])"); await click('#mx66 [data-mx66="0:mute"]'); rec('  Mute: back at rest', r == [0], r)
        a = await ctr('#mx66 [data-clip66="Action1_Clip"]'); await drag(a, [a[0] + 42, a[1]])
        r = await js("[SC.mixer66.tracks[0].clips[0].start," + X30 + "([39,59])]"); rec('  the clip dragged 42 pixels (10 frames) right starts at 40', r == [40, [0, 2.5]], r)
    async def clips():
        await fresh(); await key('Alt+Digit6'); await click(BT('icv66', 'From Render')); await click('#icv66 label:has-text("Flip X") input')
        r = await js("(()=>{const c=E66.clip(IC66.cur),p=E66.pix(c),w=c.w;let bad=0,asym=0;for(let y=0;y<c.h;y++)for(let x=0;x<w;x++)for(let k=0;k<4;k++){const a=c.px[(y*w+x)*4+k],b=c.px[(y*w+w-1-x)*4+k];if(p[(y*w+x)*4+k]!==b)bad++;if(a!==b)asym++}return [c.name,c.w,c.h,bad,asym]})()")
        q = await ctr('#icv66 canvas'); await pg.mouse.move(q[0] + 3, q[1] + 2); t = await js("document.querySelector('#icv66 .msg66:last-child').textContent")
        rec('Alt+6 Image Clip Viewer: From Render makes Render_Clip 160x120; Flip X mirrors every row; the pixel under the pointer is read out', r[:4] == ['Render_Clip', 160, 120, 0] and r[4] > 1000 and t.startswith('x 8') and ' R ' in t, [r, t])
        await fresh("E41.newMat([objs[0]],'phong');changed()"); await key('Alt+Shift+KeyW'); c0 = await js("objs[0].color")
        q = await ctr('#icv66 canvas'); await drag([q[0] - 50, q[1]], [q[0] + 50, q[1]])
        r = await js("(()=>{const c=E66.clip('Texture_Paint');let n=0;for(let i=0;i<c.px.length;i+=4)if(c.px[i]===255&&!c.px[i+1])n++;return [n,objs[0].color,objs[1].color||null]})()")
        rec('Alt+Shift+W Paint Texture Tool: a drag paints a red stroke into the texture; the cube\'s colour (the texture\'s mean) turns redder, the sphere\'s stays', c0 == [179, 179, 179] and r[0] > 1000 and r[1][0] > 179 > r[1][1] and r[2] is None, [c0, r])
    async def fx():
        await fresh("E66.clipFromRender()"); await key('Alt+Digit1')
        for t in ('File Input', 'Invert', 'File Output'): await pg.select_option('#fx66 .bar54 select', t); await click(BT('fx66', 'Add'))
        await pg.select_option('#fx66 [data-v66="n1:clip"]', 'Render_Clip')
        await drag(await ctr('#fx66 [data-p66="n1:out:out"]'), await ctr('#fx66 [data-p66="n2:in:in"]')); await drag(await ctr('#fx66 [data-p66="n2:out:out"]'), await ctr('#fx66 [data-p66="n3:in:in"]'))
        await click('#fx66 [data-fxb66="n2"]')
        r = await js("(()=>{const c=FXV66.canvas(),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,p=E66.pix(E66.clip('Render_Clip'));let bad=0;for(let i=0;i<p.length;i++)if(i%4<3&&d[i]!==255-p[i])bad++;return [FXV66.shown,c.width,c.height,bad]})()")
        rec('Alt+1 Fx Tree: File Input dragged into Invert, View: the Fx Viewer shows every pixel inverted', r == [True, 160, 120, 0], r)
        await click('#fx66 [data-fxb66="n3"]')
        r = await js("(()=>{const c=E66.clip('Fx_Output'),p=E66.pix(E66.clip('Render_Clip'));return c&&[c.w,c.h,c.px.every((x,i)=>i%4===3||x===255-p[i])]})()"); rec('  File Output > Render writes it as the image clip Fx_Output', r == [160, 120, True], r)
    async def browser():
        await fresh(); await key('Digit5'); await pg.dblclick('#br66 [data-bi66="Lambert"]'); await click('#br66 [data-bf66="Primitives"]'); await pg.dblclick('#br66 [data-bi66="Torus"]')
        r = await js("[E41.matInfo(objs[0]).shader,objs.map(o=>o.name)]"); rec('5 Browser: double-clicking Lambert gives the selected cube a Lambert material; Primitives > Torus gets a torus', r == ['Lambert', ['cube', 'sphere', 'torus']], r)
        await js("BR66.saveHere('T66');objs=[];setSel([]);changed()"); await pg.dblclick('#br66 [data-bi66="T66"]')
        r = await js("(()=>{localStorage.removeItem('afterimage.browser66');return objs.map(o=>o.name)})()"); rec('  a scene saved in the browser opens again from Scenes', r == ['cube', 'sphere', 'torus'], r)
        await fresh(); await key('Alt+Digit5'); await click('#nv66 [data-nv66="Cube"]'); await click('#nv66 [data-nv66="Views"]'); await click('#nv66 [data-nv66="Render Tree"]')
        r = await js("[objs.map(o=>o.name),NV66.page,RT66.shown]"); rec('Alt+5 Netview: the Cube link gets a cube; Views > Render Tree opens it', r == [['cube', 'sphere', 'cube1'], 'views', True], r)
        await fresh(); await key('Control+Shift+Digit4'); a = await js("(()=>{setSel([objs[1]]);changed();return SDK66.target})()"); await click('#sdk66 label:has-text("Lock") input'); z = await js("(()=>{setSel([objs[0]]);changed();return SDK66.target})()")
        rec('Ctrl+Shift+4 SDK Explorer: follows the selection to the sphere; Lock keeps it there', [a, z] == ['sphere', 'sphere'], [a, z])
    async def weights():
        await fresh(ENV66); await key('Control+KeyE'); await click('#we66 [data-we66="0,0"]'); await pg.fill('#we66 .bar54 input[type=number]', '100'); await click(BT('we66', 'Set'))
        P0 = "ev(objs[0])[0].map(x=>+x.toFixed(4))"
        r = await js("(()=>{const t=c=>document.querySelector('#we66 [data-we66=\"0,'+c+'\"]').textContent,a=" + P0 + ";objs[3].pos=[3,5,0];changed();const b=" + P0 + ";objs[3].pos=[3,0,0];objs[2].pos=[-3,5,0];changed();return [t(0),t(1),a,b," + P0 + "]})()")
        rec('Ctrl+E Weight Editor: point 0 set to 100 on null (null1 gets 0): moving null1 leaves it, moving null 5 up carries it 5', r[:2] == ['100', '0'] and r[2] == r[3] and [round(x - y, 4) for x, y in zip(r[4], r[2])] == [0, 5, 0], r)
        await fresh("E32.weightMap(objs[0],'object',[])"); await key('Control+KeyE'); await click('#we66 [data-wc66="0"]'); await pg.fill('#we66 .bar54 input[type=number]', '0.25'); await key('Enter')
        r = await js("Object.values(objs[0].clusters.find(c=>c.wmap32).wmap32)[0]"); rec('  on a weight map: the column heading takes all 8 points, 0.25 and Enter sets them', r == [.25] * 8, r)
        await fresh(ENV66 + ";comp='point';setComp();cs.add(0);cs.add(1)"); await key('Control+Digit3'); await click('#wpp66 [data-wp66="null1"]'); await pg.fill('#wpp66 input[type=number]', '100'); await click(BT('wpp66', 'Set'))
        r = await js("[0,1,2].map(i=>E66.joints(objs[0]).map(q=>Math.round(E66.envW(objs[0],i,q))))"); rec('Ctrl+3 weight paint panel: null1 at 100 on the two selected points only', r[:2] == [[0, 100], [0, 100]] and 0 < r[2][0] < 100, r)
    async def views():
        await fresh("OV66.open()"); a = await js("OV66.list"); b = await js("(()=>{setSel([objs[1]]);changed();return OV66.list})()"); await click('#ov66 label:has-text("Lock") input'); c = await js("(()=>{setSel([objs[0]]);changed();return OV66.list})()")
        q = await ctr('#ov66 canvas'); await pg.mouse.move(*q); await key('F6'); d = await js("OV66.list"); ink = await js("[...cvo(0)].filter((x,i)=>i%4===3&&x).length".replace('cvo(0)', "(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data)(document.querySelector('#ov66 canvas'))"))
        rec('Object View: draws the selection only (cube, then sphere), Lock keeps the sphere, F6 over it takes the cube', [a, b, c, d] == [['cube'], ['sphere'], ['sphere'], ['cube']] and ink > 100, [a, b, c, d, ink])
        await fresh("objs[1].parent='cube';prim('Cone','polymsh',1);objs[2].parent='sphere';changed()"); await click('#search'); await pg.keyboard.type('sph'); a = await js("SS66.results"); await pg.hover('#ssr66 [data-ss66="sphere"]'); await key('F2'); await key('Control+KeyA'); await pg.keyboard.type('ball'); await key('Enter')
        r = await js("[objs.map(o=>o.name),SS66.results,objs[2].parent]"); rec('Scene Search: typing "sph" lists the sphere; F2 over the list, ball, Enter renames it (its child still belongs to it)', a == ['sphere'] and r == [['cube', 'ball', 'cone'], ['ball'], 'ball'], [a, r]); await pg.fill('#search', '')
        await fresh("prim('Cone','polymsh',1);objs[1].parent='cube';explorer('Scene');changed()"); await click('#exp .lk66'); r = await js("EXL66.lock"); rec('Explorer: its Lock button locks it on the selection', r == ['cone'], r)
    async def commands():
        await fresh("objs[0].rot=[30,0,0];changed()"); await key('Minus'); await pg.evaluate("()=>[...document.querySelectorAll('[data-grp=ref]')].find(b=>b.textContent==='Plane').click()"); await js("setSel([objs[1]]);setTool('t');changed()")
        c = await js("(()=>{const v=V[1],r=v.c.getBoundingClientRect(),q=proj(v,v.c.clientWidth,v.c.clientHeight).P(world(objs[1])([0,0,0]));return [r.x+q[0],r.y+q[1]]})()")
        await drag(c, [c[0] + 20, c[1] - 80]); r = await js("objs[1].pos.map(x=>+x.toFixed(4))")
        import math
        rec('- (Set Transient Reference Plane) on a cube turned 30 about X, then the sphere dragged in Plane mode: it moves in that plane (normal 0, cos 30, sin 30: y = -z tan 30), not in the ground plane', abs(r[1]) > .1 and abs(r[1] + r[2] * math.tan(math.radians(30))) < 2e-3, r)
        await fresh("objs[0].rot=[0,0,90];changed()"); await key('Control+Minus'); r = await js("(()=>{document.querySelectorAll('[data-grp=ref]').forEach(b=>b.classList.toggle('on',b.textContent==='Plane'));return frameDelta(objs[1],[1,2,3]).map(x=>+x.toFixed(4)+0)})()")
        rec('Ctrl+- (Create Reference Plane) on a cube turned 90 about Z: Plane mode keeps global y and z and stops x, the plane\'s normal', r == [0, 2, 3], r)
        await fresh(); await key('NumpadAdd'); r = await js("(()=>{const S=E66.subMesh(objs[0]);return [S.v.length,S.f.length,S.iso.size,objs[0].v.length,objs[0].f.length,ev(objs[0]).length,S.v[0].map(x=>+(x/objs[0].v[0][0]).toFixed(4))]})()")
        rec('Num+ on the cube: drawn with 26 points and 24 polygons (corner at 5/9, the Catmull-Clark corner of a cube), 24 of its edges from the hull; the geometry still 8 points, 6 polygons', r == [26, 24, 24, 8, 6, 8, [.5556] * 3], r)
        await fresh(); await key('KeyB'); await drag([cam[0] + 40, cam[1] + 40], [cam[0] + 100, cam[1] + 40]); p = await js("[objs[0].pos,MP66.on]"); await key('Tab'); await drag([cam[0] + 40, cam[1] + 40], [cam[0] + 90, cam[1] + 40]); s = await js("objs[0].scl.map(x=>+x.toFixed(4))"); await key('Escape'); e = await js("MP66.on")
        rec('B Manipulate Tool: a level drag moves the cube sideways in the view; Tab, then a 50-pixel drag scales it 1.5; Esc ends it', p[1] and abs(p[0][0]) > .5 and abs(p[0][1]) < 1e-6 and s == [1.5] * 3 and e is False, [p, s, e])
        await fresh("setTool('t')"); await pg.keyboard.down('KeyB'); await pg.wait_for_timeout(20); await drag([cam[0] + 40, cam[1] + 40], [cam[0] + 60, cam[1] + 40]); await pg.keyboard.up('KeyB'); await pg.wait_for_timeout(40); r = await js("[tool,MP66.on,objs[0].pos[0]!==0]"); rec('  held, used and let go: the Translate tool is back', r == ['t', False, True], r)
        await fresh(); await pg.mouse.move(cam[0] + 30, cam[1] + 30); await key('ContextMenu'); await click('.pop div:text-is("Delete")'); r = await js("objs.map(o=>o.name)"); rec('Menu key: the 3D context menu\'s Delete deletes the cube', r == ['sphere'], r)
        await fresh(); await key('Alt+Enter'); await pg.fill('#ia66 [data-ia66="kine.local.posx"]', '4'); await key('Enter'); r = await js("objs[0].pos"); rec('Alt+Enter Inspect All Node Properties: 4 typed in posx moves the cube', r == [4, 0, 0], r)
        for k, n in (('Alt+Period', 'Alt+. Sequence Play Forwards'), ('Alt+Shift+Period', 'Alt+Shift+. in Real Time')):
            await fresh("SQ66.addShot(1,3);SQ66.addShot(50,52);window.F66=[];{const f=setFrame;window.f66=f;setFrame=function(x){F66.push(x);return f(x)}};0"); await key(k); await pg.wait_for_timeout(700); await key('Alt+Comma'); r = await js("(()=>{setFrame=f66;return F66})()")
            rec(n + ': only the shots\' frames 1-3 and 50-52 are shown, in both shots, until Alt+,', set(r) <= {1, 2, 3, 50, 51, 52} and {1, 2, 3} & set(r) and {50, 51, 52} & set(r) and len(r) > 6 and not await js("SQ66.playing"), r)
    ACT66 = "SC.actions.push({name:'Action1',kind:'t',items:[{n:'cube',vals:{pos:[0,0,0],rot:[0,0,0],scl:[1,1,1]},keys:{1:{pos:[0,0,0],rot:[0,0,0],scl:[1,1,1]},20:{pos:[5,0,0],rot:[0,0,0],scl:[1,1,1]}}}]})"
    ENV66 = "act('Get > Primitive','Null');act('Get > Primitive','Null');objs[2].pos=[-3,0,0];objs[3].pos=[3,0,0];changed();setSel([objs[0],objs[2],objs[3]]);act('Deform > Envelope','Set Envelope');setSel([objs[0]]);changed()"
    for part in (render_tree, layers, expressions, mixer, clips, fx, browser, weights, views, commands):
        try: await part()
        except Exception as x: rec(part.__name__ + ' (stopped)', False, repr(x)[:380])
    for st, name, msg in rows: print(f'{st:9} {name} | {msg}')
    c = collections.Counter(st for st, _, _ in rows)
    print(f'EX66 totals: MATCH {c["MATCH"]}  DIFFERENT {c["DIFFERENT"]}')
