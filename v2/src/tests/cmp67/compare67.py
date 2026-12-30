#!/usr/bin/env python3
"""compare67.py: engine67's stand-ins against what was MEASURED about Softimage's presets (golden/softimage-results7b.txt, softimage-results10.txt, read
here again from the raw files, not from struct67.json). This proves structure only, never geometry:
  STRUCTURE-MATCH    rigs: model name, number of objects, every object's name and type in the listing's order, and the box round all object centres (0.002).
                     Parents: for every object the parent used (or, where the effector had to move, the recorded original one) is checked against the
                     printed transforms: 'agree' = parent's global x local gives the printed global; 'unproved' = no object of the listing fits (neutral pose), or the local
                     transform is zero and only some other object at the same place would fit.
  NAMES+BOXES-MATCH  meshes: model name, mesh names, each mesh's box (0.002). Points and polygons are ours (counts printed, not compared).
  NAMES+COUNT-MATCH  faces: model name and number of objects (nothing else was measured). COUNTS-MATCH soccer ball: name, points, polygons, largest radius.
Also: every mesh closed, quads only, outward; one undo step removes everything; the message calls it a stand-in; nothing moves on a redraw.
Usage: compare67.py [-v]   (build: $AI_OUT or /home/claude/afterimage.html)"""
import asyncio, json, os, re, sys
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); V = '-v' in sys.argv
sys.path.insert(0, ROOT+'/tools')
from struct67 import A, B, fits, MODEL
RIG = {'Skeleton - Man - Basic': 'SkeletonManBasic', 'Skeleton - Man - Complete': 'SkeletonManComplete', 'Skeleton - Woman - Basic': 'SkeletonWomanBasic', 'Skeleton - Woman - Complete': 'SkeletonWomanComplete',
       'Biped - Box': 'BipedBox', 'Biped - SI|3D Skeleton': 'BipedSI3DSkeleton', 'Biped - Skeleton': 'BipedSkeleton', 'Biped - Rig': 'BipedRig', 'Quadruped - Rig': 'QuadrupedRig'}
MESH = {'Body - Man': 'Man', 'Body - Woman': 'Woman', 'Character - Man': 'ManCharacter', 'Mesh - Bull': 'Bull', 'Mesh - Car': 'Car', 'Mesh - Fish': 'Fish', 'Mesh - Horse': 'Horse', 'Mesh - Lizard': 'Lizard', 'Mesh - Male': 'Male', 'Mesh - T.rex': 'Trex'}
FACE = {'Face - Man': 'FaceMan', 'Face - Woman': 'FaceWoman'}
JS = """(l)=>{objs=[];setSel([]);undoS.length=0;const ball=l==='Soccer Ball';act('Get > Primitive > '+(ball?'Polygon Mesh':'Model'),l);const msg=[...document.querySelectorAll('*')].filter(e=>!e.children.length).map(e=>e.textContent).find(t=>/own stand-in/.test(t))||'';
 const G=()=>objs.map(o=>gx20(o).pos),g0=G();changed();draw();const g1=G(),drift=Math.max(...g0.map((p,i)=>Math.hypot(...p.map((x,k)=>x-g1[i][k]))));
 const R=objs.map((o,i)=>({n:o.si67name||o.name,t:o.si67type||(o.model?'#model':o.kind),model:!!o.model,p:o.parent||null,op:o.si67parent||null,id:o.name,g:g0[i],v:o.kind==='polymsh'?ev(o):null,f:o.kind==='polymsh'?o.f:null}));
 const n=undoS.length;undo();return{R,msg,undo:n,left:objs.length,drift}}"""
def solid(v, f):
    E = {}; vol = 0
    for l in f:
        for a, b in zip(l, l[1:]+l[:1]): E[(a, b)] = E.get((a, b), 0)+1
        for i in range(1, len(l)-1):
            a, b, c = v[l[0]], v[l[i]], v[l[i+1]]; vol += a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0])
    return all(len(l) == 4 for l in f) and all(c == 1 and (b, a) in E for (a, b), c in E.items()) and vol > 0
bx = lambda P: [[min(p[k] for p in P) for k in range(3)], [max(p[k] for p in P) for k in range(3)]]
near = lambda a, b, t=.002: all(abs(x-y) <= t for p, q in zip(a, b) for x, y in zip(p, q))
async def main():
    out = {}; errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1400, 'height': 900}); pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://'+os.environ.get('AI_OUT', '/home/claude/afterimage.html')); await pg.wait_for_timeout(400); await pg.click('#note')
        for l in [*RIG, *MESH, *FACE, 'Soccer Ball']:
            r = await pg.evaluate(JS, l); R = r['R']; bad = []; info = ''
            if 'own stand-in' not in r['msg']: bad.append('the message does not say stand-in')
            if r['undo'] != 1 or r['left']: bad.append('undo: %d steps, %d objects left' % (r['undo'], r['left']))
            if r['drift'] > 1e-6: bad.append('objects move by %g on a redraw' % r['drift'])
            ms = [o for o in R if o['f']]
            for o in ms:
                if not solid(o['v'], o['f']): bad.append(o['n']+' is not a closed, all-quad, outward mesh')
            if l in RIG:
                L = A['m27.prim.Model.'+RIG[l]]; O = [(a, t, [float(x) for x in g.split(',')], [float(x) for x in q.split(',')]) for a, t, g, q in re.findall(r'(\w+):(\S+) \1@([-\d.,]+), local@([-\d.,]+),', L)]
                n = int(re.search(r'count=(\d+)', L).group(1))-4; m = re.search(r'model=(\w+)', L).group(1); K = R[1:]
                if len(R) != n: bad.append('%d objects, measured %d' % (len(R), n))
                if R[0]['n'] != m: bad.append('model %s, measured %s' % (R[0]['n'], m))
                d = [(k['n'], k['t'], o[0], o[1]) for k, o in zip(K, O) if (k['n'], k['t']) != (o[0], o[1])]
                if d: bad.append('names / types differ: %s' % d[:3])
                if not near(bx([k['g'] for k in K]), bx([o[2][:3] for o in O])): bad.append('box of the centres %s' % bx([k['g'] for k in K]))
                ix = {k['id']: i for i, k in enumerate(K)}; ix[R[0]['id']] = -1; ag = un = mv = 0
                for i, k in enumerate(K):
                    q = ix[k['op'] or k['p']]; mv += bool(k['op'])
                    if fits(O[q][2] if q >= 0 else MODEL, O[i][3], O[i][2]): ag += 1
                    elif not any(fits(O[j][2] if j >= 0 else MODEL, O[i][3], O[i][2]) for j in range(-1, i)): un += 1
                    elif max(map(abs, O[i][3][:6])) < 1e-6: un += 1   # local all zero: any object at the same place 'fits', also a neutral pose does; proves no parent
                    else: bad.append('parent of %s' % k['n'])
                info = '%d objects; parents: %d agree with the printed transforms, %d unproved; %d effectors moved under their chain root' % (len(R), ag, un, mv); ok = 'STRUCTURE-MATCH'
            elif l in MESH:
                L = B['m10.model.'+MESH[l]]; m = re.search(r'model10\[(\w+):#model', L).group(1); O = re.findall(r'(\w+):polymsh \w+@[-\d.,]+ polymsh pts=(\d+) polys=(\d+) box=(\S+)', L)
                if R[0]['n'] != m or [o['n'] for o in ms] != [o[0] for o in O] or len(R) != len(O)+1: bad.append('names %s' % [o['n'] for o in R])
                for k, o in zip(ms, O):
                    if not near(bx(k['v']), [[float(x) for x in q.split(',')] for q in o[3].split(':')]): bad.append('%s box %s, measured %s' % (k['n'], bx(k['v']), o[3]))
                info = ', '.join('%s %d/%d (measured %s/%s)' % (k['n'], len(k['v']), len(k['f']), o[1], o[2]) for k, o in zip(ms, O)); ok = 'NAMES+BOXES-MATCH'
            elif l in FACE:
                m = re.search(r'count (\d+)->(\d+) model=(\w+)', A['m27.prim.Model.'+FACE[l]]); n = int(m.group(2))-int(m.group(1))
                if len(R) != n or R[0]['n'] != m.group(3): bad.append('%d objects, model %s; measured %d, %s' % (len(R), R[0]['n'], n, m.group(3)))
                info = '%d objects, model %s; parts, size and shape not measured' % (len(R), R[0]['n']); ok = 'NAMES+COUNT-MATCH'
            else:
                m = re.search(r'pts=(\d+) polys=(\d+) box=(\S+)', A['m27.prim.Mesh.SoccerBall']); o = R[0]; c = (len(o['v']), len(o['f'])); mb = [[float(x) for x in q.split(',')] for q in m.group(3).split(':')]; rad = max(sum(x*x for x in p)**.5 for p in o['v'])
                if o['n'] != 'SoccerBall' or c != (int(m.group(1)), int(m.group(2))): bad.append('%s %s' % (o['n'], c))
                if abs(rad-mb[1][1]) > .002: bad.append('radius %.4f' % rad)
                info = '%d/%d, radius %.4f (measured box half height %s); box differs by up to %.2f, the points lie elsewhere' % (*c, rad, mb[1][1], max(abs(x-y) for p, q in zip(bx(o['v']), mb) for x, y in zip(p, q))); ok = 'COUNTS-MATCH'
            out[l] = dict(st='DIFF' if bad else ok, info=info, bad=bad); print('%-18s %-28s %s' % (out[l]['st'], l, '; '.join(bad[:4]+[info])))
        await b.close()
    from collections import Counter
    print('TOTAL %d/%d stand-ins agree with what was measured (structure only, NOT geometry) %s  page errors: %s' % (sum(o['st'] != 'DIFF' for o in out.values()), len(out), dict(Counter(o['st'] for o in out.values())), errs[:3]))
    json.dump(out, open(HERE+'/compare67_last.json', 'w'), indent=0)
asyncio.run(main())
