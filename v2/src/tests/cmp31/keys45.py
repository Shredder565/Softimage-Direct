# ---------------------------------------------------------------- engine45 rows of compare31: pivot keys and marking sets
# Loaded by compare31.py: NEW45 adds expectations (checked on the key press itself), INIT45 extends the S28 snapshot, ex45() presses the keys in
# sequences that prove the effect (playback of pivot keys, Save Key after Activate Marking Set).
INIT45 = r"""()=>{
const _S=window.S28;window.S28=()=>{const s=_S(),c=x=>x==null?null:JSON.parse(JSON.stringify(x));s.p45=objs.map(o=>[o.name,c(o.piv45),c(o.pk45),c(o.ms45),c(o.kch),c(o.keys)]);s.mk45=c(MS45.MK);
 s.g45=objs.map(o=>[o.name,gx20(o).pos.map(x=>+x.toFixed(4))]);return s};
const _R=window.R28;window.R28=()=>{MS45.clear();_R()}}"""

NEW45 = r'''
# ======================================================================== engine45 expectations
def p45(a, n): return next((x for x in a['p45'] if x[0] == n), None)
def g45(a, n): return dict((k, v) for k, v in a['g45'])[n]
def pivkey(grp, setup_vals):
    keyed = {'pos': ('ppos', 'pcpos'), 'rot': ('prot', 'pcrot'), 'scl': ('pscl', 'pcscl')}[grp]
    def f(b, a):
        o = p45(a, 'cube'); P, K = o[1], o[2] or {}
        ok = P is not None and sorted(K) == sorted(keyed) and all(list(K[p].keys()) == ['3'] and near(K[p]['3'], P[p], 1e-9) for p in keyed) and near(g45(a, 'cube'), g45(b, 'cube'), 1e-6)
        return ok, 'keys %s at %s (want %s at 3, values = the pivot %s); cube global %s -> %s' % (sorted(K), {p: list(K[p].keys()) for p in K}, keyed, {p: P[p] for p in keyed} if P else None, g45(b, 'cube'), g45(a, 'cube'))
    return f
PV0 = "objs[0].rot=[0,0,-90];objs[0].scl=[1,1,1];setFrame(3);"
X('XSI', 'Save Pivot Key on Pos', setup=PV0 + "PV45.set(objs[0],{ppos:[4,-4,0]});PV45.set(objs[0],{ppos:[4,4,0]});changed()", check=pivkey('pos', None),
  note='keys pposx..z and pcposx..z (constant); playback: see EX45 section')
X('XSI', 'Save Pivot Key on Rot', setup=PV0 + "PV45.set(objs[0],{prot:[0,30,0]});changed()", check=pivkey('rot', None), note='keys protx..z and pcrotx..z (constant)')
X('XSI', 'Save Pivot Key on Scl', setup=PV0 + "PV45.set(objs[0],{pscl:[2,2,2]});changed()", check=pivkey('scl', None), note='keys psclx..z and pcsclx..z (constant)')
def mset(want, others=('sphere',)):
    def f(b, a):
        ok = p45(a, 'cube')[3] == want and all(p45(a, n)[3] is None for n in others)
        return ok, 'cube marking set %s (want %s), others %s' % (p45(a, 'cube')[3], want, [p45(a, n)[3] for n in others])
    return f
X('XSI', 'Create Marking Set', setup="setTool('r')", check=mset(['rotx', 'roty', 'rotz']), extra=("setTool('s')", mset(['sclx', 'scly', 'sclz'])), note='stores the marked parameters (the transform tool\'s) on the selection')
X('XSI', 'Activate Marking Set', setup="setTool('r');MS45.create();setTool('t')", check=lambda b, a: (b['mk45'] is None and a['mk45'] == ['rotx', 'roty', 'rotz'], 'marking %s -> %s' % (b['mk45'], a['mk45'])),
  extra=("setTool('t');setSel([objs[1]]);changed()", lambda b, a: (a['mk45'] == [], 'no set on sphere: marking %s (measured k45.ms.activate.none: nothing marked)' % a['mk45'])), note='Save Key then keys only those: see EX45 section')
BK = "objs[1].parent='cube';prim('Cone','polymsh',1);setSel([objs[1]]);setTool('r');MS45.create();setSel([objs[0]]);setTool('t');MS45.create();setFrame(4);objs[0].pos=[1,2,3];objs[1].rot=[0,45,0];objs[2].pos=[5,0,0];changed()"
def brkey(b, a):
    c, s, k = p45(a, 'cube'), p45(a, 'sphere'), p45(a, 'cone')
    ok = (c[4] == {'posx': [4], 'posy': [4], 'posz': [4]} and s[4] == {'rotx': [4], 'roty': [4], 'rotz': [4]} and k[5] is None
          and near(c[5]['4']['pos'], [1, 2, 3]) and near(s[5]['4']['rot'], [0, 45, 0]))
    return ok, 'cube keyed %s, sphere (child) keyed %s, cone (no set, not below) keys %s' % (c[4], s[4], k[5])
X('XSI', 'Set Branch Key Using Marking Set', setup=BK, check=brkey, extra=("setFrame(4);objs[0].pos=[1,2,3];changed()", lambda b, a: (p45(a, 'cube')[5] is None, 'no marking set: keys %s' % p45(a, 'cube')[5])),
  note='the selected object and its children, each on its own marking set')
'''

async def ex45(pg, errs):
    rows = []
    def rec(name, ok, msg): rows.append(('MATCH' if ok else 'DIFFERENT', name, msg))
    async def js(s): return await pg.evaluate("(s)=>{const r=(0,eval)(s);draw();return r===undefined?null:JSON.parse(JSON.stringify(r))}", s)
    async def fresh(s=''):
        await pg.evaluate("()=>{R28();document.querySelector('#ppg').style.display='none'}")
        if s: await js(s)
        await pg.mouse.move(cam[0] + 300, cam[1] + 150)
    cam = await pg.evaluate("(()=>{const r=V[1].c.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
    W = "gx20(objs[0]).pos.map(x=>+x.toFixed(4))"
    # rolling cube (the SavePivotKey SDK example's idea): pivot on the bottom +X edge, key, turn -90 Z about it, move the pivot to the next edge, key
    await fresh("setSel([objs[0]]);changed();PV45.set(objs[0],{ppos:[4,-4,0]});setFrame(1);setKey(1)")
    await pg.keyboard.press('Numpad2')
    await js("setFrame(10);xformObj20(objs[0],'rotate',[0,0,-90],false,'Par');setKey(1);PV45.set(objs[0],{ppos:[4,4,0]});changed()")
    w10 = await js(W)
    await pg.keyboard.press('Numpad2')
    await js("setFrame(20);xformObj20(objs[0],'rotate',[0,0,-90],false,'Par');setKey(1);changed()")
    w20 = await js(W)
    r = await js("setFrame(10);const a=[" + W + ",objs[0].piv45.ppos.slice()];setFrame(9);const b=[" + W + ",objs[0].piv45.ppos.slice(),objs[0].rot.slice()];setFrame(1);[a,b," + W + ",objs[0].piv45.ppos.slice()]")
    rec('Num2 Save Pivot Key on Pos: rotating about the bottom edge rolls the cube 8 units per quarter turn', w10 == [8, 0, 0] and w20 == [16, 0, 0], 'frame 10 %s, frame 20 %s' % (w10, w20))
    rec('  playback holds each pivot key (constant): frame 9 still on the frame-1 pivot, frame 10 the new one, frame 1 back home',
        r[0][1] == [4, 4, 0] and r[1][1] == [4, -4, 0] and r[0][0] == [8, 0, 0] and r[2] == [0, 0, 0] and r[3] == [4, -4, 0], str(r))
    # without the pivot keys the frame-10 pivot change leaks back into frame 1
    await fresh("setSel([objs[0]]);changed();PV45.set(objs[0],{ppos:[4,-4,0]});setFrame(1);setKey(1);setFrame(10);xformObj20(objs[0],'rotate',[0,0,-90],false,'Par');setKey(1);PV45.set(objs[0],{ppos:[4,4,0]});changed()")
    r2 = await js("setFrame(1);" + W)
    rec('  (control: with no pivot keys, frame 1 is no longer at the origin)', r2 != [0, 0, 0], str(r2))
    # Ctrl+M then K keys only the marked (marking-set) parameters
    await fresh("setSel([objs[0]]);setTool('r');changed()")
    await pg.keyboard.press('Control+Shift+M'); await js("setTool('t')")
    await pg.keyboard.press('Control+M')
    await js("setFrame(6);objs[0].rot=[0,30,0];objs[0].pos=[2,0,0];changed()")
    await pg.keyboard.press('KeyK'); await pg.wait_for_timeout(15)
    r = await js("[objs[0].kch||null,objs[0].keys?Object.keys(objs[0].keys):null,objs[0].keys&&objs[0].keys[6]&&objs[0].keys[6].rot]")
    rec('Ctrl+Shift+M (Rotate tool), Ctrl+M, then K keys only rotx/y/z', r[0] == {'rotx': [6], 'roty': [6], 'rotz': [6]} and r[2] == [0, 30, 0], str(r))
    await pg.keyboard.press('KeyV'); await pg.wait_for_timeout(15)
    await js("setFrame(8);objs[0].pos=[3,0,0];changed()"); await pg.keyboard.press('KeyK'); await pg.wait_for_timeout(15)
    r = await js("objs[0].kch&&objs[0].kch.posx?Object.keys(objs[0].kch):Object.keys(objs[0].kch||{})")
    rec('  choosing a transform tool (V) gives the tool\'s marking back: K then keys all nine again', r == [], str(r))
    # Alt+K after a frame change: the branch is keyed, and playback follows each object's own channels
    await fresh("objs[1].parent='cube';setSel([objs[1]]);setTool('r');changed()")
    await pg.keyboard.press('Control+Shift+M')
    await js("setSel([objs[0]]);setTool('t');changed()"); await pg.keyboard.press('Control+Shift+M')
    await js("setFrame(1);changed()"); await pg.keyboard.press('Alt+KeyK')
    await js("setFrame(11);objs[0].pos=[4,0,0];objs[1].rot=[0,90,0];objs[1].pos=[7,7,7];changed()"); await pg.keyboard.press('Alt+KeyK')
    r = await js("setFrame(6);[objs[0].pos.map(x=>+x.toFixed(3)),objs[1].rot.map(x=>+x.toFixed(3)),objs[1].pos.slice()]")
    rec('Alt+K at frames 1 and 11: frame 6 interpolates the cube\'s position and the child\'s rotation; the child\'s position (not in its set) is left alone',
        0 < r[0][0] < 4 and 0 < r[1][1] < 90 and r[2] == [7, 7, 7], str(r))
    # engine47: Ctrl+Shift+M on an object that has a marking set asks first (dialogs14); No keeps the old set, Yes replaces it
    await fresh("setSel([objs[0]]);setTool('r');MS45.create();setTool('s');changed()")
    await pg.keyboard.press('Control+Shift+M'); await pg.wait_for_timeout(15)
    d = await js("(()=>{const b=document.querySelector('#msg36');return b&&b.style.display!=='none'?[b.dataset.title,b.dataset.text,[...b.querySelectorAll('button')].map(x=>x.textContent),objs[0].ms45]:null})()")
    no = await pg.evaluate("()=>{const b=[...document.querySelectorAll('#msg36 button')].find(x=>x.textContent==='No');const r=b?b.getBoundingClientRect():null;return r?[r.x+r.width/2,r.y+r.height/2]:null}")
    if no: await pg.mouse.click(*no); await pg.wait_for_timeout(15)
    r1 = await js("objs[0].ms45")
    await pg.keyboard.press('Control+Shift+M'); await pg.wait_for_timeout(15)
    yes = await pg.evaluate("()=>{const b=[...document.querySelectorAll('#msg36 button')].find(x=>x.textContent==='Yes');const r=b?b.getBoundingClientRect():null;return r?[r.x+r.width/2,r.y+r.height/2]:null}")
    if yes: await pg.mouse.click(*yes); await pg.wait_for_timeout(15)
    r2 = await js("objs[0].ms45")
    rec('Ctrl+Shift+M over an existing marking set asks "There are already marking sets on the selection. This will reset them. Continue?"; No keeps it, Yes replaces it',
        d is not None and d[0] == 'Create Marking Set' and d[1] == 'There are already marking sets on the selection. This will reset them. Continue?' and d[2] == ['Yes', 'No']
        and d[3] == ['rotx', 'roty', 'rotz'] and r1 == ['rotx', 'roty', 'rotz'] and r2 == ['sclx', 'scly', 'sclz'], 'dialog %s, after No %s, after Yes %s' % (d, r1, r2))
    # engine47: Ctrl+M on an object with no marking set leaves nothing marked (k45.ms.activate.none); K then keys nothing
    await fresh("setSel([objs[1]]);setTool('r');changed()")
    await pg.keyboard.press('Control+M'); await js("setFrame(5);objs[1].rot=[0,20,0];changed()"); await pg.keyboard.press('KeyK'); await pg.wait_for_timeout(15)
    r = await js("[MS45.MK,objs[1].keys||null]")
    rec('Ctrl+M with no marking set: nothing marked, K keys nothing', r[0] == [] and r[1] is None, str(r))
    for st, name, msg in rows: print(f'{st:9} {name} | {msg}')
    c = collections.Counter(st for st, _, _ in rows)
    print(f'EX45 totals: MATCH {c["MATCH"]}  DIFFERENT {c["DIFFERENT"]}')
