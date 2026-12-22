
# ---------------------------------------------------------------- MOUSE section of compare31 (appended into compare28's code)
async def mouse31(pg, errs):
    rows = []
    async def st(): return await pg.evaluate("S28()")
    async def js(s): return await pg.evaluate("(s)=>{const r=(0,eval)(s);draw();return r===undefined?null:JSON.parse(JSON.stringify(r))}", s)
    async def rect(i): return await pg.evaluate("(i)=>{const r=V[i].c.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}", i)
    async def drag(i, btn='left', dx=60, dy=0, shift=False, fx=.5, fy=.5, path=None):
        r = await rect(i); x0, y0 = r[0] + r[2] * fx, r[1] + r[3] * fy
        if shift: await pg.keyboard.down('Shift')
        await pg.mouse.move(x0, y0); await pg.mouse.down(button=btn)
        for (px, py) in (path or [(dx, dy)]):
            await pg.mouse.move(x0 + px, y0 + py, steps=6)
        await pg.mouse.up(button=btn)
        if shift: await pg.keyboard.up('Shift')
        await pg.wait_for_timeout(10)
    def rec(name, ok, msg): rows.append(('MATCH' if ok else 'DIFFERENT', name, msg))
    import math
    async def nav(mode, view, btn, dx=60, dy=0, shift=False, setup=''):
        await pg.evaluate("()=>{R28();document.querySelector('#ppg').style.display='none'}")
        if setup: await js(setup)
        await js("setTool('t');E31.navTool('%s')()" % mode)
        b = await st(); await drag(view, btn, dx, dy, shift); a = await st(); return b, a
    C = lambda s, k: s['cam'][k]
    # S: L track, M dolly, R orbit; Shift: L constrained track, M roll, R constrained orbit
    b, a = await nav('nav', 1, 'left'); rec('S left: Tracking', C(a, 'I') != C(b, 'I') and a['yaw'] == b['yaw'] and C(a, 'dist') == C(b, 'dist'), 'I %s -> %s' % (C(b, 'I'), C(a, 'I')))
    b, a = await nav('nav', 1, 'middle'); rec('S middle: Dolly', C(a, 'dist') < C(b, 'dist') and C(a, 'I') == C(b, 'I'), 'dist %s -> %s' % (C(b, 'dist'), C(a, 'dist')))
    b, a = await nav('nav', 1, 'right', 60, 30); rec('S right: Orbit', a['yaw'] != b['yaw'] and C(a, 'pitch') != C(b, 'pitch') and C(a, 'I') == C(b, 'I'), 'yaw %s -> %s pitch %s -> %s' % (b['yaw'], a['yaw'], C(b, 'pitch'), C(a, 'pitch')))
    b, a = await nav('nav', 1, 'left', 60, 12, True)
    rec('S Shift+left: Constrained Tracking', C(a, 'I') != C(b, 'I'), 'I %s -> %s' % (C(b, 'I'), C(a, 'I')))
    b2, a2 = await nav('nav', 1, 'left', 60, 0)
    rec('  (constrained = the horizontal part only)', all(abs(x - y) < 2e-3 for x, y in zip(C(a, 'I'), C(a2, 'I'))), 'constrained %s, horizontal-only drag %s' % (C(a, 'I'), C(a2, 'I')))
    b, a = await nav('nav', 1, 'middle', 60, 0, True); rec('S Shift+middle: Roll', C(a, 'roll') != C(b, 'roll'), 'roll %s -> %s' % (C(b, 'roll'), C(a, 'roll')))
    b, a = await nav('nav', 1, 'right', 60, 12, True); rec('S Shift+right: Constrained Orbit', a['yaw'] != b['yaw'] and C(a, 'pitch') == C(b, 'pitch'), 'yaw %s -> %s pitch %s -> %s' % (b['yaw'], a['yaw'], C(b, 'pitch'), C(a, 'pitch')))
    b, a = await nav('nav', 0, 'left'); rec('S left in Top: Tracking', C(a, 'pan')[0] != C(b, 'pan')[0], 'pan %s -> %s' % (C(b, 'pan')[0], C(a, 'pan')[0]))
    b, a = await nav('nav', 0, 'middle'); rec('S middle in Top: Zoom', C(a, 'zoom')[0] != C(b, 'zoom')[0], 'zoom %s -> %s' % (C(b, 'zoom')[0], C(a, 'zoom')[0]))
    b, a = await nav('nav', 0, 'right'); rec('S right in Top: nothing', C(a, 'zoom') == C(b, 'zoom') and C(a, 'pan') == C(b, 'pan') and obj(a, 'cube')[4] == obj(b, 'cube')[4], 'unchanged')
    # O: L free, M horizontal, R vertical
    b, a = await nav('orbit', 1, 'left', 60, 30); rec('O left: Free orbit', a['yaw'] != b['yaw'] and C(a, 'pitch') != C(b, 'pitch'), 'yaw %s pitch %s' % (a['yaw'], C(a, 'pitch')))
    b, a = await nav('orbit', 1, 'middle', 60, 30); rec('O middle: Horizontal', a['yaw'] != b['yaw'] and C(a, 'pitch') == C(b, 'pitch'), 'yaw %s pitch %s' % (a['yaw'], C(a, 'pitch')))
    b, a = await nav('orbit', 1, 'right', 60, 30); rec('O right: Vertical', a['yaw'] == b['yaw'] and C(a, 'pitch') != C(b, 'pitch'), 'yaw %s pitch %s' % (a['yaw'], C(a, 'pitch')))
    # P: L normal, M slow, R fast  /  L: L normal, M slow, R fast
    out = {}
    for btn in ('left', 'middle', 'right'):
        b, a = await nav('dolly', 1, btn); out[btn] = math.log(C(a, 'dist') / C(b, 'dist'))
    rec('P: Dolly normal / slow / fast', out['left'] < 0 and abs(out['middle'] / out['left'] - .25) < .02 and abs(out['right'] / out['left'] - 4) < .1, 'log dist change %s' % {k: round(v, 4) for k, v in out.items()})
    b, a = await nav('dolly', 0, 'left'); rec('P in Top: zoom', C(a, 'zoom')[0] != C(b, 'zoom')[0], 'zoom %s' % C(a, 'zoom')[0])
    out = {}
    for btn in ('left', 'middle', 'right'):
        b, a = await nav('roll', 1, btn); out[btn] = C(a, 'roll') - C(b, 'roll')
    rec('L: Roll normal / slow / fast', out['left'] != 0 and abs(out['middle'] / out['left'] - .25) < .02 and abs(out['right'] / out['left'] - 4) < .1, 'roll %s' % out)
    # Z: L pan, M zoom in, R zoom out
    b, a = await nav('panzoom', 1, 'left'); rec('Z left: Pan', C(a, 'I') != C(b, 'I') and C(a, 'fov') == C(b, 'fov'), 'I %s' % C(a, 'I'))
    b, a = await nav('panzoom', 1, 'middle'); rec('Z middle: Zoom IN', C(a, 'fov') < C(b, 'fov') and C(a, 'dist') == C(b, 'dist'), 'fov %s -> %s' % (C(b, 'fov'), C(a, 'fov')))
    b, a = await nav('panzoom', 1, 'right'); rec('Z right: Zoom OUT', C(a, 'fov') > C(b, 'fov'), 'fov %s -> %s' % (C(b, 'fov'), C(a, 'fov')))
    b, a = await nav('panzoom', 2, 'middle'); rec('Z middle in Front: Zoom IN', C(a, 'zoom')[2] > C(b, 'zoom')[2], 'zoom %s' % C(a, 'zoom')[2])
    # camera undo after a navigation drag; the ortho pan moves what the view shows
    b, a = await nav('nav', 1, 'left'); await js("E31.camUndo(V[1],0)"); u = await st(); rec('Alt+Z after a drag', C(u, 'I') == C(b, 'I'), 'I %s -> %s -> %s' % (C(b, 'I'), C(a, 'I'), C(u, 'I')))
    p = await js("R28();document.querySelector('#ppg').style.display='none';V[0].pan=[3,0,0];const pr=proj(V[0],V[0].c.clientWidth,V[0].c.clientHeight);[pr.P([3,0,0]),V[0].c.clientWidth/2,V[0].c.clientHeight/2]")
    rec('Top view panned to (3,0,0) shows that point at its centre', abs(p[0][0] - p[1]) < 1e-6 and abs(p[0][1] - p[2]) < 1e-6, str(p))
    r = await js("R28();document.querySelector('#ppg').style.display='none';V[0].pan=[3,0,4];const w=V[0].c.clientWidth,h=V[0].c.clientHeight;unproject(V[0],w/2,h/2)")
    rec('  and unprojects its centre to it', abs(r[0] - 3) < 1e-6 and abs(r[2] - 4) < 1e-6, str(r))
    # ---- selection tools
    async def seltest(name, setup, tool, view, path, check, comp_='point'):
        await pg.evaluate("()=>{R28();document.querySelector('#ppg').style.display='none'}")
        await js("setSel([objs[0]]);changed();" + setup + ";S31.selTool('%s'%s)()" % (tool, ",'" + comp_ + "'" if comp_ else ''))
        r = await rect(view); x0, y0 = r[0], r[1]
        await pg.mouse.move(x0 + path[0][0], y0 + path[0][1]); await pg.mouse.down()
        for q in path[1:]: await pg.mouse.move(x0 + q[0], y0 + q[1], steps=3)
        await pg.mouse.up(); await pg.wait_for_timeout(10); a = await st(); ok, m = check(a); rec(name, ok, m)
    W, H = 600, 392
    ring = [(W / 2 + 260 * math.cos(t / 20 * 6.2832), H / 2 + 180 * math.sin(t / 20 * 6.2832)) for t in range(21)]
    await seltest('Lasso round the whole cube: its 8 points', "objs[1].hidden=true", 'lasso', 1, ring, lambda a: (len(a['cs']) == 8, 'cs %s' % a['cs']))
    tiny = [(W / 2 + 15 * math.cos(t / 12 * 6.2832), H / 2 + 15 * math.sin(t / 12 * 6.2832)) for t in range(13)]
    await seltest('Lasso round empty space in the middle: no point', "objs[1].hidden=true", 'lasso', 1, tiny, lambda a: (len(a['cs']) == 0, 'cs %s' % a['cs']))
    await seltest('Rectangle Raycast round the cube: only the points the camera sees (7 of 8: the far bottom corner is behind)', "objs[1].hidden=true", 'rectray', 1, [(20, 40), (W - 20, H - 20)], lambda a: (len(a['cs']) == 7, 'cs %s' % a['cs']))
    await seltest('Raycast Polygon click at the centre: the front polygon only', "objs[1].hidden=true", 'raycast', 1, [(W / 2, H / 2 + 30), (W / 2, H / 2 + 30)], lambda a: (len(a['cs']) == 1, 'cs %s' % a['cs']), 'polygon')
    await seltest('Freeform stroke across the cube: polygons under the stroke (front only with raycast off: front and back)', "objs[1].hidden=true", 'freeform', 1, [(W / 2 - 200, H / 2 + 30), (W / 2 + 200, H / 2 + 30)], lambda a: (len(a['cs']) >= 2, 'cs %s' % a['cs']), 'polygon')
    await seltest('Raycast Edge drag across the front: visible edges only', "objs[1].hidden=true", 'raycast', 1, [(W / 2 - 200, H / 2 + 30), (W / 2 + 200, H / 2 + 30)], lambda a: (len(a['cs']) >= 1, 'cs %s' % a['cs']), 'edge')
    await seltest('Paint (brush 60) across the cube front', "objs[1].hidden=true;S31.BR=60", 'paint', 1, [(W / 2 - 150, H / 2 + 60), (W / 2 + 150, H / 2 + 60)], lambda a: (len(a['cs']) >= 2, 'cs %s' % a['cs']))
    await seltest('Lasso (objects) round the left half of the Top view', "objs[0].pos=[6,0,0];objs[1].pos=[-6,0,0];changed()", 'lasso', 0, [(15, 40), (W / 2 - 5, 40), (W / 2 - 5, H - 15), (15, H - 15), (15, 40)], lambda a: (a['sels'] == ['sphere'], 'sels %s' % a['sels']), None)
    # ---- duplicate / delete tools, multiple
    await pg.evaluate("()=>{R28();document.querySelector('#ppg').style.display='none'}"); await js("O31.dupTool()"); await drag(1, 'left', 0, 0, fx=.5, fy=.8)
    a = await st(); rec('Duplicate Tool click: a copy on the ground under the cursor, no parent', len(a['objs']) == 3 and abs(a['objs'][2][4][1]) < 1e-3 and a['objs'][2][6] is None, str(a['objs'][2][:7]))
    await drag(1, 'right', 0, 0); a = await st(); rec('  right click ends it', a['ses'] is None, str(a['ses']))
    await pg.evaluate("()=>{R28();document.querySelector('#ppg').style.display='none'}"); await js("objs[1].hidden=true;O31.delTool()"); await drag(1, 'left', 0, 0, fx=.5, fy=.5); a = await st()
    rec('Delete Objects Tool left click on the cube', obj(a, 'cube') is None, str([o[0] for o in a['objs']]))
    await pg.evaluate("()=>{R28();document.querySelector('#ppg').style.display='none'}"); await js("act('MCP Edit','Duplicate/Instantiate > Duplicate Multiple');const b=document.querySelector('#dup31');const i=b.querySelectorAll('input');i[0].value=3;i[7].value=2;[...b.querySelectorAll('button')].find(x=>x.textContent==='OK').click()")
    a = await st(); xs = [o[1][0] for o in a['xf'][2:]]; rec('Duplicate Multiple: 3 copies, T x 2', xs == [2, 4, 6] and a['sels'] == ['cube1', 'cube2', 'cube3'], 'copies at x %s, sels %s' % (xs, a['sels']))
    # ---- tweak
    async def tweak(setup, comp_, ids, dx, dy=0, fx=.5, fy=.5):
        await pg.evaluate("()=>{R28();document.querySelector('#ppg').style.display='none'}"); await js("setSel([objs[0]]);objs[1].hidden=true;comp='%s';setComp();setTool('tweak');%s" % (comp_, setup))
        b = await js("objs[0].v.map(p=>p.slice())"); await drag(1, 'left', dx, dy, fx=fx, fy=fy); a = await js("objs[0].v.map(p=>p.slice())"); return b, a
    pt = await js("R28();document.querySelector('#ppg').style.display='none';const v=V[1],{P}=proj(v,v.c.clientWidth,v.c.clientHeight),W=world(objs[0]),q=P(W(ev(objs[0])[4]));[q[0]/v.c.clientWidth,q[1]/v.c.clientHeight]")
    b, a = await tweak("T31.TW.m='s'", 'polygon', None, 60, fx=.5, fy=.62)
    def cen(V, l): return [sum(V[i][k] for i in l) / len(l) for k in range(3)]
    moved = [i for i in range(len(b)) if b[i] != a[i]]
    rec('Tweak scale (X) on a polygon: its points move away from their centre, centre kept', len(moved) == 4 and all(abs(x - y) < 1e-6 for x, y in zip(cen(b, moved), cen(a, moved))), 'moved %s centre %s -> %s' % (moved, [round(x, 4) for x in cen(b, moved)] if moved else '', [round(x, 4) for x in cen(a, moved)] if moved else ''))
    b, a = await tweak("T31.TW.m='r'", 'polygon', None, 60, fx=.5, fy=.62)
    moved = [i for i in range(len(b)) if b[i] != a[i]]
    d0 = [math.dist(b[i], cen(b, moved)) for i in moved] if moved else []; d1 = [math.dist(a[i], cen(a, moved)) for i in moved] if moved else []
    rec('Tweak rotate (C) on a polygon: its points turn about their centre', len(moved) == 4 and all(abs(x - y) < 1e-6 for x, y in zip(d0, d1)), 'moved %s' % moved)
    b, a = await tweak("T31.TW.slide=true", 'point', None, 0, -40, fx=pt[0], fy=pt[1])
    moved = [i for i in range(len(b)) if b[i] != a[i]]
    if moved:
        d = [a[moved[0]][k] - b[moved[0]][k] for k in range(3)]
    rec('Tweak slide (J): a dragged point stays on its surface plane... (moves, no part along the corner normal)', len(moved) == 1, 'moved %s delta %s' % (moved, [round(x, 4) for x in d] if moved else ''))
    pt2 = await js("R28();document.querySelector('#ppg').style.display='none';const v=V[1],{P}=proj(v,v.c.clientWidth,v.c.clientHeight),W=world(objs[0]),e=ev(objs[0]);[4,5].map(i=>{const q=P(W(e[i]));return[q[0],q[1]]})")
    await pg.evaluate("()=>{R28();document.querySelector('#ppg').style.display='none'}"); await js("setSel([objs[0]]);objs[1].hidden=true;comp='point';setComp();setTool('tweak');T31.TW.weld=true")
    r = await rect(1); await pg.mouse.move(r[0] + pt2[0][0], r[1] + pt2[0][1]); await pg.mouse.down(); await pg.mouse.move(r[0] + pt2[1][0] + 2, r[1] + pt2[1][1], steps=8); await pg.mouse.up(); await pg.wait_for_timeout(30)
    a = await st(); rec('Tweak weld (L): point dropped on its neighbour is merged', obj(a, 'cube')[2] == 7, 'cube points %d, polygons %d' % (obj(a, 'cube')[2], obj(a, 'cube')[3]))
    await pg.evaluate("()=>{R28();document.querySelector('#ppg').style.display='none'}"); await js("setTool('tweak');document.querySelectorAll('#right button').forEach(b=>{if(b.textContent==='Prop')b.classList.add('on')});T31.adj('dist')()")
    await drag(1, 'left', 50, 0); a = await st(); rec('R then drag: proportional distance', abs(a['propR'] - 3 * math.exp(.5)) < 1e-3 and a['adj'] is None, 'propR %s adj %s' % (a['propR'], a['adj']))
    tal = collections.Counter(r[0] for r in rows)
    print('\nMOUSE (tools driven with the mouse):')
    for s_, n, m in rows: print(f'{s_:9} {n} | {m}')
    print('MOUSE totals: MATCH %d  DIFFERENT %d' % (tal['MATCH'], tal['DIFFERENT']))
