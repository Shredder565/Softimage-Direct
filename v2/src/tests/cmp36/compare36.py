#!/usr/bin/env python3
"""compare36.py: the k36.* / cap36.* measurements (golden/softimage-results9.txt; tests cmp36/next_tests_36.py) against AfterImage.
They redo what batch 8 left unsettled (k31): SelectNeighborObj with a fixed copy of the selection, ShrinkSelection with the component filter on,
ViewNudge with the camera's projection-plane values, FrameSelection at other sizes, and the Footprints ICE compound (cap36.footprints).
Statuses as in cmp31/measured31.py: MATCH, PARTIAL (judged parts match; a stated part cannot be judged), DIFF, NOPAGE (AfterImage draws no page).
Usage: compare36.py [regex] [-v]"""
import re, sys, os, glob, json, asyncio, math
from playwright.async_api import async_playwright
HTML = 'file:///home/claude/afterimage.html'
_here = os.path.dirname(os.path.abspath(__file__))
_m31 = os.path.join(_here, '..', 'cmp31', 'measured31.py')
if not os.path.exists(_m31): _m31 = '/home/claude/preview-src/cmp31/measured31.py'
exec(open(_m31).read().split('async def m31_main')[0])     # parsers and the M31 page helpers (HELP31, sels_in, same_sel, p_cams, cam_full, near)

def measured():
    out = {}
    for f in sorted(glob.glob('/home/claude/preview-src/golden/softimage-results*.txt')):
        for l in open(f, errors='ignore'):
            if (l.startswith('k36.') or l.startswith('cap36.')) and '\t' in l:
                n, r = l.rstrip('\n').split('\t', 1); out[n] = r
    return out

NOTE_ROOT = ('Softimage wraps from the last root-level object to Camera_Root (the scene root\'s children are Camera_Root, light, cube, cone); '
             'AfterImage\'s scene camera and default light are not objects in its scene list, so it wraps to the first root-level object it has')
NOTE_BR = 'Softimage branch-selects the node (Selection lists it alone); AfterImage has no branch-selected state and selects the node and everything under it'
NOTE_NUDGE = ('Softimage changed nothing the test printed (camera, interest, fov, projection plane on/off, width/height, offsets x/y): in a batch ViewNudge '
              'did nothing visible; whether it pans an interactive view is still not measured. AfterImage tracks the view 5%')

def cases():
    C = []; R = "M31.reset();"
    NAV = {'Up': 'up', 'Down': 'down', 'Left': 'left', 'Right': 'right', 'First': 'first', 'Last': 'last'}
    for nm in ('sphere.Up.NODE.set', 'sphere.Up.BRANCH.set', 'cube.Down.NODE.set', 'cube.Down.BRANCH.set', 'sphere.Down.NODE.set', 'sphere.Right.NODE.set',
               'sphere.Left.NODE.set', 'disc.Right.NODE.set', 'cube.Right.NODE.set', 'cone.Right.NODE.set', 'sphere.First.NODE.set', 'sphere.First.BRANCH.set',
               'cube.Last.NODE.set', 'sphere.Right.BRANCH.add', 'sphere.Left.NODE.add', 'sphere+cylinder.Up.NODE.set', 'sphere+cone.Right.NODE.set'):
        start, nav, lev, mode = nm.split('.'); names = start.split('+'); br = 1 if lev == 'BRANCH' else 0
        js = R + "M31.hier();setSel(%s.map(M31.o));changed();S31.selectNeighbor('%s',%d,%d)();const own=M31.sel();" % (json.dumps(names), NAV[nav], br, 1 if mode == 'add' else 0)
        # the branch each measured node stands for, in AfterImage's terms (the node and its descendants)
        js += "const desc=n=>{const o=M31.o(n);if(!o)return[n];const out=[o.name],go=p=>objs.filter(x=>x.parent===p).forEach(k=>{out.push(k.name);go(k.name)});go(o.name);return out};return{own,desc:Object.fromEntries(objs.map(o=>[o.name,desc(o.name)]))}"
        def jn(r, o, br=br, mode=mode):
            ms = sels_in(r)[-1]; ok, s = same_sel(ms, o['own'], order=True)
            if ok: return 'MATCH', s
            if br and mode == 'set':
                want = [x for n in ms['objs'] for x in o['desc'].get(n, [n])]
                if sorted(want) == sorted(o['own']['objs']): return 'PARTIAL', s + ' -- ' + NOTE_BR
            if 'Camera_Root' in ms['objs']: return 'DIFF', s + ' -- ' + NOTE_ROOT
            return 'DIFF', s
        C.append(('k36.nbr.' + nm, js, jn))
    for c_, start in (('pnt', 3), ('pnt', 7), ('pnt', 0), ('edge', 11), ('poly', 5)):
        for nav in ('Up', 'Down', 'First', 'Last'):
            k = {'pnt': 'point', 'edge': 'edge', 'poly': 'polygon'}[c_]
            js = R + "prim('Cube','polymsh',1);setSel([sel]);comp='%s';setComp();cs.clear();cs.add(%d);M31.key('%s');return{own:M31.sel()}" % (
                k, start, {'Up': 'Select Parent', 'Down': 'Select First Child', 'First': 'Select First', 'Last': 'Select Last'}[nav])
            C.append(('k36.nbr.cube.%s%d.%s' % (c_, start, nav), js, lambda r, o: (lambda ok, s: ('MATCH' if ok else 'DIFF', s))(*same_sel(sels_in(r)[-1], o['own']))))
    for nm, prim, kk, ids in (('Grid.poly.32', 'Grid', 'polygon', [18, 19, 20, 26, 27, 28, 34, 35, 36]), ('Grid.poly.13', 'Grid', 'polygon', [0, 1, 8, 9]), ('Grid.pnt.6', 'Grid', 'point', '*'),
                              ('Grid.edge.7', 'Grid', 'edge', '*'), ('Grid.poly.7', 'Grid', 'polygon', '*'), ('Cube.pnt.18', 'Cube', 'point', [1, 2, 3, 4, 5, 6, 7]),
                              ('Cube.poly.15', 'Cube', 'polygon', [0, 1, 2, 3, 4]), ('Cube.pnt.6', 'Cube', 'point', '*')):
        js = R + "prim('%s','polymsh',1);setSel([sel]);comp='%s';setComp();cs.clear();const n=comp==='point'?sel.v.length:comp==='edge'?edges(sel).length:sel.f.length;(%s).forEach(i=>cs.add(i));M31.key('Shrink Selection');return{own:M31.sel()}" % (
            prim, kk, "[...Array(n).keys()]" if ids == '*' else json.dumps(ids))
        def js_(r, o):
            ms = sels_in(r)[-1]
            if not ms['comp'] and not ms['objs']:   # measured nothing left: AfterImage must have no component selected
                ok = not (o['own']['comp'] and o['own']['comp']['ids']); return ('MATCH' if ok else 'DIFF', 'measured nothing; ours %s' % (o['own']['comp'] and o['own']['comp']['ids']))
            ok, s = same_sel(ms, o['own']); return ('MATCH' if ok else 'DIFF', s)
        C.append(('k36.shrink.' + nm, js, js_))
    for d in ('Left', 'Right', 'Up', 'Down'):
        js = R + "const a=[M31.cam()];M31.key('View Nudge %s');a.push(M31.cam());return{c:a}" % d
        def jnu(r, o):
            m = p_cams(r); ok0, s0 = cam_full(o['c'][0], m[0]); ok1, s1 = cam_full(o['c'][1], m[1])
            return ('MATCH' if ok0 and ok1 else 'DIFF', 'after: ' + s1 + ('' if ok0 and ok1 else ' -- ' + NOTE_NUDGE))
        C.append(('k36.nudge.' + d, js, jnu))
    FR = {'cube.len4': "prim('Cube','polymsh',1);primSet17(sel,'length',4);setSel([sel]);",
          'cube.len16': "prim('Cube','polymsh',1);primSet17(sel,'length',16);setSel([sel]);",
          'sphere.r4': "prim('Sphere','polymsh',1);setSel([sel]);",
          'grid': "prim('Grid','polymsh',1);setSel([sel]);",
          'pnt2': "prim('Cube','polymsh',1);setSel([sel]);comp='point';setComp();cs.clear();cs.add(2);",
          'pnt0+6': "prim('Cube','polymsh',1);setSel([sel]);comp='point';setComp();cs.clear();cs.add(0);cs.add(6);"}
    for nm, setup in FR.items():
        js = R + setup + "changed();M31.key('Frame Selection');return{c:[M31.cam()]}"
        C.append(('k36.frame.' + nm, js, lambda r, o: (lambda ok, s: ('MATCH' if ok else 'DIFF', s))(*cam_full(o['c'][0], p_cams(r)[0]))))
    def jfoot(r, o):
        if o.get('page'): return 'DIFF', 'a page is drawn but not compared yet: %s' % o['page']
        return 'NOPAGE', ('Softimage: ICE tree "Footprints" with Name and Mute (False); compound node "Footprints" with input ports feet, Cutoff_Distance=2, '
                          'Enable_Cutoff_Distance=False. AfterImage applies its own footprint deformer (one setting, "Depth (AfterImage)") and draws no settings page for it')
    C.append(('cap36.footprints', R + "prim('Grid','polymsh',1);const g=sel;prim('Sphere','polymsh',1);setSel([g,sel]);driven2('foot','Footprints');setSel([g]);changed();const p=document.querySelector('[data-page29=\"deform.foot\"]');return{page:p?p.innerText.slice(0,300):null}", jfoot))
    return C

async def main():
    args = [a for a in sys.argv[1:] if not a.startswith('-')]; pat = args[0] if args else '.'; verbose = '-v' in sys.argv
    M = measured(); tot = {}; seen = set()
    async with async_playwright() as pw:
        b = await pw.chromium.launch(); pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(400); await pg.click('#note'); await pg.evaluate(HELP31)
        for name, js, judge in cases():
            seen.add(name)
            if not re.search(pat, name): continue
            r = M.get(name)
            if r is None: st, msg = 'NOT MEASURED', ''
            else:
                try: o = await pg.evaluate('()=>{' + js + '}'); st, msg = judge(r, o)
                except Exception as ex: st, msg = 'DIFF', 'AfterImage error: ' + str(ex)[:300]
            tot[st] = tot.get(st, 0) + 1
            print('%-8s %-34s %s' % (st, name, msg if (verbose or st != 'MATCH') else msg[:150]))
        await b.close()
    print('\nK36 TOTAL %d measured lines: %s | page errors: %s' % (len(M), ', '.join('%s %d' % kv for kv in sorted(tot.items())), errs[:3]))
    miss = sorted(set(M) - seen)
    if miss: print('measured lines without a case:', miss)
asyncio.run(main())
