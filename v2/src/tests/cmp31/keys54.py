# ---------------------------------------------------------------- engine54 rows of compare31: Texture Editor, Material Manager, SpreadSheet,
# Show Next / Previous OGL Projection, the explorer's Materials scope.
# Loaded by compare31.py: NEW54 adds expectations (checked on the key press itself), INIT54 extends the S28 snapshot, ex54() drives the editors
# with the mouse and keyboard and checks that their edits reach the scene (UVs, materials, parameters).
INIT54 = r"""()=>{
const _S=window.S28;window.S28=()=>{const s=_S(),r6=x=>+(+x).toFixed(6);
 s.te54={shown:TE54.shown,obj:TE54.obj?TE54.obj.name:null,proj:TE54.proj,sel:TE54.sel,uv:TE54.obj&&TE54.proj&&E54.uvs(TE54.obj,TE54.proj)?E54.uvs(TE54.obj,TE54.proj).map(q=>q.map(r6)):null};
 s.ogl54=objs.map(o=>[o.name,E54.cur(o)]);s.mm54={shown:MM54.shown,tiles:MM54.tiles,H:MM54.H,who:MM54.who};s.ss54={shown:SS54.shown,rows:SS54.rows,cols:SS54.cols,H:SS54.H};
 s.mat54=objs.map(o=>[o.name,E41.matOf(o).name]);return s};
const _R=window.R28;window.R28=()=>{TE54.reset();MM54.reset();SS54.reset();_R()}}"""

NEW54 = r'''
# ======================================================================== engine54 expectations
TP = "E32.projection(objs[0],'planarxy',0,1);"
def te(obj, proj, n):
    return lambda b, a: (a['te54']['shown'] and a['te54']['obj'] == obj and a['te54']['proj'] == proj and (a['te54']['uv'] is None if n is None else len(a['te54']['uv']) == n),
                         'texture editor shown %s, object %s, projection %s, %s UVs (want %s, %s, %s)' % (a['te54']['shown'], a['te54']['obj'], a['te54']['proj'], None if a['te54']['uv'] is None else len(a['te54']['uv']), obj, proj, n))
X('View Shortcuts', 'Texture Editor', setup=TP + "setSel([objs[0]]);changed()", check=te('cube', 'Texture_Projection', 24),
  extra=("setSel([objs[1]]);changed()", te('sphere', None, None)), note='the selected object\'s UVs; selecting and moving sample points: see EX54 section')
X('View Shortcuts', 'Material Manager', setup="E41.newMat([objs[0]],'lambert');changed()",
  check=lambda b, a: (a['mm54']['shown'] and a['mm54']['tiles'] == ['Scene_Material', 'Material'], 'shown %s, shelf %s' % (a['mm54']['shown'], a['mm54']['tiles'])),
  note='assign and rename: see EX54 section')
X('View Shortcuts', 'SpreadSheet', setup="setSel([objs[0],objs[1]]);changed()",
  check=lambda b, a: (a['ss54']['shown'] and a['ss54']['rows'] == ['cube', 'sphere'] and a['ss54']['cols'] == ['kine.local.' + c for c in ('posx', 'posy', 'posz', 'rotx', 'roty', 'rotz', 'sclx', 'scly', 'sclz')],
                      'shown %s, rows %s, columns %s' % (a['ss54']['shown'], a['ss54']['rows'], a['ss54']['cols'])),
  note='editing cells: see EX54 section')
OG = "E32.projection(objs[0],'planarxy',0,1);E32.projection(objs[0],'cylindrical',0,1);E32.projection(objs[1],'planarxy',0,1);E32.projection(objs[1],'spherical',0,1);setSel([objs[0]]);changed();"
def ogl(cube_b, cube_a, sph):
    def f(b, a):
        B, A = dict(b['ogl54']), dict(a['ogl54'])
        return (B['cube'] == cube_b and A['cube'] == cube_a and A['sphere'] == sph, 'cube %s -> %s (want %s -> %s), sphere (not selected) %s' % (B['cube'], A['cube'], cube_b, cube_a, A['sphere']))
    return f
X('XSI', 'Show Next OGL Projection', setup=OG, check=ogl('Texture_Projection', 'Texture_Projection1', 'Texture_Projection'),
  extra=(OG + "objs[0].ogl54='Texture_Projection1'", ogl('Texture_Projection1', 'Texture_Projection', 'Texture_Projection')), note='steps through the projections of each selected object (wrapping); the texture editor follows: see EX54')
X('XSI', 'Show Previous OGL Projection', setup=OG, check=ogl('Texture_Projection', 'Texture_Projection1', 'Texture_Projection'),
  extra=(OG + "setSel([objs[0],objs[1]]);objs[0].ogl54='Texture_Projection1';changed()", lambda b, a: ({k: v for k, v in a['ogl54'] if k in ('cube', 'sphere')} == {'cube': 'Texture_Projection', 'sphere': 'Texture_Projection1'}, 'both selected (cube was on Texture_Projection1, sphere on Texture_Projection): %s' % a['ogl54'][:2])))
X(SE, 'Sources/Clips - Materials', check=all_(exf('mode', 'Materials'), lambda b, a: ('DefaultLib' in a['ex']['text'] and 'Scene_Material' in a['ex']['text'] and 'Not Used' not in a['ex']['text'], a['ex']['text'][:120])),
  extra=("E41.newMat([objs[0],objs[1]],'phong');changed()", lambda b, a: (all(x in a['ex']['text'] for x in ('Scene_Material <Not Used>', 'Material ', 'Material1')), a['ex']['text'][:160])))
'''

async def ex54(pg, errs):
    rows = []
    def rec(name, ok, msg): rows.append(('MATCH' if ok else 'DIFFERENT', name, msg))
    async def js(s): return await pg.evaluate("(s)=>{const r=(0,eval)(s);draw();return r===undefined?null:JSON.parse(JSON.stringify(r))}", s)
    async def fresh(s=''):
        await pg.evaluate("()=>{R28();document.querySelector('#ppg').style.display='none'}")
        if s: await js(s)
        await pg.mouse.move(cam[0] + 300, cam[1] + 150)
    cam = await pg.evaluate("(()=>{const r=V[1].c.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
    UV = "E54.uvs(objs[0],TE54.proj).map(q=>q.map(x=>+x.toFixed(4)))"
    async def at_uv(u, v): return await pg.evaluate("([u,v])=>{const M=TE54.map(),r=TE54.canvas.getBoundingClientRect();return [r.x+M.x(u),r.y+M.y(v)]}", [u, v])
    # ---- texture editor: click a UV point, drag it; the object's UVs change for that point's glued samples only; Ctrl+Z puts them back
    await fresh("E32.projection(objs[0],'planarxy',0,1);setSel([objs[0]]);changed()")
    await pg.keyboard.press('Alt+Digit7'); await pg.wait_for_timeout(30)
    u0 = await js(UV)
    p = await at_uv(0, 0); await pg.mouse.click(*p); await pg.wait_for_timeout(15)
    s1 = await js("[TE54.sel,TE54.sel.map(i=>E54.samples(objs[0])[i].pt)]")
    rec('Alt+7 Texture Editor: clicking the UV point (0,0) selects the samples of one point of the cube (its 3 polygon corners, glued)',
        len(s1[0]) == 3 and len(set(s1[1])) == 1 and all(u0[i][:2] == [0, 0] for i in s1[0]), 'selected samples %s of points %s' % (s1[0], s1[1]))
    q = await at_uv(.5, .5); await pg.mouse.move(*p); await pg.mouse.down(); await pg.mouse.move((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, steps=3); await pg.mouse.move(*q, steps=3); await pg.mouse.up(); await pg.wait_for_timeout(15)
    u1 = await js(UV)
    moved = [i for i in range(24) if u1[i] != u0[i]]
    rec('  dragging it to (0.5, 0.5) moves those samples\' UVs there; the other 21 samples keep theirs', sorted(moved) == sorted(s1[0]) and all(abs(u1[i][0] - .5) < .01 and abs(u1[i][1] - .5) < .01 for i in moved),
        'moved %s to %s' % (moved, [u1[i] for i in moved]))
    await pg.mouse.move(cam[0] + 300, cam[1] + 150); await pg.keyboard.press('Control+KeyZ'); await pg.wait_for_timeout(15)
    u2 = await js(UV)
    rec('  Ctrl+Z puts the UVs back', u2 == u0, 'after undo %s' % ([u2[i] for i in moved],))
    # rectangle selection over the whole square, then the U/V boxes
    a = await at_uv(-.05, 1.05); z = await at_uv(1.05, -.05)
    await pg.mouse.move(*a); await pg.mouse.down(); await pg.mouse.move(*z, steps=4); await pg.mouse.up(); await pg.wait_for_timeout(15)
    s2 = await js("TE54.sel.length")
    rec('  dragging a rectangle round the square selects all 24 samples', s2 == 24, '%s selected' % s2)
    p = await at_uv(1, 1); await pg.mouse.click(*p)
    await pg.click('#tex54 input[title^="U position"]', click_count=3); await pg.keyboard.type('0.75'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(15)
    u3 = await js(UV); sel3 = await js("TE54.sel")
    rec('  typing 0.75 in the U box moves the selected point to U 0.75 (V kept)', len(sel3) == 3 and all(u3[i][:2] == [.75, 1] for i in sel3) and sum(1 for i in range(24) if u3[i] != u0[i]) == 3,
        'selected %s now %s' % (sel3, [u3[i] for i in sel3]))
    # Ctrl+] while the editor is open: it shows the next projection's UVs
    await fresh("E32.projection(objs[0],'planarxy',0,1);E32.projection(objs[0],'cylindrical',0,1);setSel([objs[0]]);changed()")
    await pg.keyboard.press('Alt+Digit7'); await pg.wait_for_timeout(15)
    t0 = await js("[TE54.proj," + UV + "]")
    await pg.keyboard.press('Control+BracketRight'); await pg.wait_for_timeout(15)
    t1 = await js("[TE54.proj," + UV + ",E41.uvs(objs[0],'cylindrical').map(q=>q.map(x=>+x.toFixed(4)))]")
    await pg.keyboard.press('Control+BracketLeft'); await pg.wait_for_timeout(15)
    t2 = await js("TE54.proj")
    rec('Ctrl+] with the texture editor open: it now shows Texture_Projection1 (the cylindrical UVs); Ctrl+[ goes back',
        t0[0] == 'Texture_Projection' and t1[0] == 'Texture_Projection1' and t1[1] == t1[2] and t1[1] != t0[1] and t2 == 'Texture_Projection', 'projections %s -> %s -> %s' % (t0[0], t1[0], t2))
    # ---- material manager: highlight a material with a click, Assign gives it to the selected sphere; double-click renames it everywhere
    await fresh("E41.newMat([objs[0]],'lambert');setSel([objs[1]]);changed()")
    await pg.keyboard.press('Control+Digit7'); await pg.wait_for_timeout(15)
    await pg.click('#mm54 .tile54[data-m54="Material"]'); await pg.click('#mm54 button[title^="Assign"]'); await pg.wait_for_timeout(15)
    r = await js("[objs.map(o=>[o.name,E41.matInfo(o)]),MM54.who,MM54.H]")
    rec('Ctrl+7 Material Manager: clicking the Material tile then Assign gives the sphere the cube\'s material (used by 2; Who Uses? lists both)',
        r[0][1][1]['name'] == 'Material' and r[0][1][1]['usedby'] == 2 and r[0][1][1]['shader'] == 'Lambert' and r[1] == ['cube', 'sphere'], str(r))
    await pg.dblclick('#mm54 .tile54[data-m54="Material"]'); await pg.wait_for_timeout(15)
    await pg.keyboard.press('Control+KeyA'); await pg.keyboard.type('Shiny'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(15)
    r = await js("[objs.map(o=>E41.matOf(o).name),MM54.tiles]")
    await js("explorer('Materials')")
    ex = await js("document.querySelector('#exp').textContent")
    rec('  double-click, type Shiny, Enter: both objects use Shiny; the explorer\'s Materials scope shows Shiny and Scene_Material <Not Used>',
        r[0] == ['Shiny', 'Shiny'] and r[1] == ['Scene_Material', 'Shiny'] and 'Shiny' in ex and 'Scene_Material <Not Used>' in ex, '%s | %s' % (r, ex[:120]))
    await js("setSel([objs[0]]);changed()"); await pg.click('#mm54 button[title^="Highlight the materials"]'); await pg.select_option('#mm54 select', 'Unused'); await pg.wait_for_timeout(15)
    r = await js("[MM54.H,MM54.tiles]")
    rec('  Highlight (cube selected) highlights Shiny; the Unused filter shows only Scene_Material', r == [['Shiny'], ['Scene_Material']], str(r))
    await pg.select_option('#mm54 select', 'All'); await pg.click('#mm54 .tile54[data-m54="Scene_Material"]'); await pg.click('#mm54 button[title^="Assign"]'); await pg.wait_for_timeout(15)
    r = await js("objs.map(o=>[o.name,E41.matInfo(o).name,E41.matInfo(o).usedby])")
    rec('  Scene_Material assigned back to the cube: the sphere alone keeps Shiny', r == [['cube', 'Scene_Material', 1], ['sphere', 'Shiny', 1]], str(r))
    # ---- spreadsheet: click / click-again edits a cell; a highlighted column takes one value; right-click edits one cell alone
    await fresh("objs[0].pos=[1,0,0];objs[1].pos=[0,0,-2];setSel([objs[0],objs[1]]);changed()")
    await pg.keyboard.press('Alt+Digit3'); await pg.wait_for_timeout(15)
    C = lambda r, c: '#ss54 td[data-k54="%d,%d"]' % (r, c)
    await pg.click(C(0, 0)); await pg.click(C(0, 0)); await pg.keyboard.press('Control+KeyA'); await pg.keyboard.type('5'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(15)
    r = await js("objs.map(o=>o.pos.slice())")
    rec('Alt+3 SpreadSheet: click the cube\'s Local posx, click again, type 5, Enter: the cube moves to x 5 (the sphere stays)', r == [[5, 0, 0], [0, 0, -2]], str(r))
    await pg.click('#ss54 th[data-c54="1"]'); await pg.click(C(1, 1)); await pg.keyboard.press('Control+KeyA'); await pg.keyboard.type('2'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(15)
    r = await js("objs.map(o=>o.pos.slice())")
    rec('  click the Local posy heading (whole column), click a cell, type 2: both objects get y 2', r == [[5, 2, 0], [0, 2, -2]], str(r))
    await pg.click(C(0, 6)); await pg.click(C(1, 6), modifiers=['Shift']); await pg.click(C(1, 7), button='right'); await pg.keyboard.press('Control+KeyA'); await pg.keyboard.type('3'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(15)
    r = await js("objs.map(o=>o.scl.slice())")
    rec('  right-click edits one cell alone (the highlighted sclx cells are left): sphere scly 3', r == [[1, 1, 1], [1, 3, 1]], str(r))
    await js("objs[0].pos=[9,9,9];changed()")
    c0 = await js("document.querySelector('" + C(0, 0) + "').textContent")
    await pg.click('#ss54 button[title^="Read the values"]'); await pg.wait_for_timeout(15)
    c1 = await js("document.querySelector('" + C(0, 0) + "').textContent")
    rec('  the sheet does not follow the scene by itself; Update reads the values again', c0 == '5' and c1 == '9', 'before Update %s, after %s' % (c0, c1))
    await pg.click('#ss54 th[data-r54="1"]', button='right'); await pg.wait_for_timeout(15)
    r = await js("sels.map(o=>o.name)")
    rec('  right-click on the sphere\'s row heading selects the sphere', r == ['sphere'], str(r))
    # properties query: a property's settings, edited in place
    await fresh("E51.addProp(objs[0],'display');E51.addProp(objs[0],'xfsetup');setSel([objs[0]]);changed()")
    await pg.keyboard.press('Alt+Digit3'); await pg.select_option('#ss54 select', 'Object_Properties_Selected'); await pg.wait_for_timeout(15)
    info = await js("[SS54.rows,SS54.cols.indexOf('xray'),SS54.cols.indexOf('xaxis')]")
    await pg.click(C(0, info[1])); await pg.click(C(0, info[1])); await pg.keyboard.press('Control+KeyA'); await pg.keyboard.type('0'); await pg.keyboard.press('Enter')
    await pg.click(C(1, info[2])); await pg.click(C(1, info[2])); await pg.keyboard.press('Control+KeyA'); await pg.keyboard.type('False'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(15)
    r = await js("objs[0].pp51.map(p=>[p.name,p.params.xray,p.params.xaxis])")
    rec('  Properties query: rows cube.Display and cube.Transform Setup; Display xray set to 0 and Transform Setup xaxis to False in their cells',
        info[0] == ['cube.Display', 'cube.Transform Setup'] and r == [['Display', 0, None], ['Transform Setup', None, False]], '%s %s' % (info, r))
    for st, name, msg in rows: print(f'{st:9} {name} | {msg}')
    c = collections.Counter(st for st, _, _ in rows)
    print(f'EX54 totals: MATCH {c["MATCH"]}  DIFFERENT {c["DIFFERENT"]}')
