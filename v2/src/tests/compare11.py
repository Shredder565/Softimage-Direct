#!/usr/bin/env python3
"""Compares AfterImage (workspace a11) with the Softimage measurements for the groups prim.*, deform.*, gen.*
Usage: python3 compare.py [-v] [name-filter]
Per test prints MATCH / MATCH-UNORDERED (same points, different point order) / DIFF with the reason.
A test is MATCH only if point count, polygon count and every listed point (within 0.001, same order) agree;
polygon index lists are compared too and reported as F=same / F=same-set (same polygons, other order or start corner) / F=different.
"""
import asyncio, sys, re, json
from playwright.async_api import async_playwright
RES = '/home/claude/preview-src/golden/softimage-results.txt'
URL = 'file:///home/claude/work/a11/afterimage.html'
TOL = 0.001
args = [a for a in sys.argv[1:] if not a.startswith('-')]
VERB = '-v' in sys.argv

def parse(r):
    d = {'kind': r.split(' ')[0]}
    m = re.search(r'pts=(\d+)', r); d['pts'] = int(m.group(1)) if m else None
    m = re.search(r'polys=(\d+)', r); d['polys'] = int(m.group(1)) if m else None
    m = re.search(r'box=([-\d.,eE]+):([-\d.,eE]+)', r)
    d['box'] = [[float(x) for x in m.group(k).split(',')] for k in (1, 2)] if m else None
    m = re.search(r' P=([^ ]*)', r)
    d['P'] = [[float(x) for x in p.split(',')] for p in m.group(1).split(';') if p] if m else []
    m = re.search(r' F=([\d,]*)', r)
    F = None
    if m:
        a = [int(x) for x in m.group(1).split(',') if x != '']; F = []; i = 0
        while i < len(a):
            n = a[i]; F.append(a[i + 1:i + 1 + n]); i += n + 1
    d['F'] = F
    return d

JS = r"""(name)=>{
 const parts=name.split('.'),out={};
 objs=[];setSel([]);frame=1;
 const mk=(P,k)=>{prim(P,k,1);return sel};
 const give=(o,pts)=>{const v=pts||ev(o);return{kind:o.kind,v:v.map(p=>p.slice()),f:o.kind==='polymsh'?o.f.map(l=>l.slice()):null,note:o.cmpNote||''}};
 const DN={Bend:'bend',Bulge:'bulge',Fold:'fold',Noise:'noise',Push:'push',QStretch:'qstretch',Randomize:'randomize',Relax:'relax',Shear:'shear',Smooth:'smooth',Taper:'taper',Twist:'twist',ShapeJitter:'jitter'};
 if(parts[0]==='prim'){
  if(parts[1]==='Null'||parts[1]==='Lattice'){(parts[1]==='Null'?nullIcon:lattice)();const o=sel,x=o.v.map(p=>p[0]),r={xf:[...o.pos,...o.rot,...o.scl],kind:o.kind};
   if(parts[1]==='Lattice'){r.size=Math.max(...x)-Math.min(...x);r.perAxis=new Set(x.map(t=>t.toFixed(4))).size}return r}
  const k={MeshSurface:'polymsh',NurbsCurve:'crvlist',NurbsSurface:'surfmsh'}[parts[1]];
  const o=mk(parts[2],k);if(!o)return{nb:'prim returned nothing'};
  if(k!=='polymsh'){const g=give(o,(o.cp&&o.cp.p)||o.v);if(o.cp&&o.cp.p!==o.v)g.note='compared on control points (o.cp), not on the drawn points (o.v)';return g}
  return give(o)}
 if(parts[0]==='deform'){
  const o=mk(parts[2],'polymsh'),n0=o.stack.length;run('ApplyOp "'+parts[1]+'"');  // the same script command the measurement used
  const op=o.stack[o.stack.length-1],made=o.stack.length>n0;
  if(!made&&parts[1]!=='Noise')return{nb:'deformer not built ('+parts[1]+')'};
  if(!made)o.cmpNote='no operator is made, as in the original (its result line shows an unnamed operator with no settings)';
  if(parts[3]){const m=/^(frame|seed|amplx)(.+)$/.exec(parts[3]);if(!m)return{nb:'variant not understood'};
   if(m[1]==='frame'){frame=+m[2];if(typeof applyAnim==='function')applyAnim()}else if(op)op.p[m[1]]=+m[2];dirty(o)}
  return give(o)}
 if(parts[0]==='gen'){
  if(typeof genTest11!=='function')return{nb:'generator test hook missing'};
  mk('Circle','crvlist');mk('Arc','crvlist');const c1=mk('Circle','crvlist');c1.pos=[0,0,5];mk('Square','crvlist');
  const r=genTest11(parts[1],parts[2]==='MeshSurface'?'polymsh':'surfmsh');if(!r||r.nb)return r||{nb:'generator returned nothing'};
  const g=give(r,r.kind==='polymsh'?null:((r.cp&&r.cp.p)||r.v));if(r.kind!=='polymsh'&&r.cp)g.note='compared on control points (o.cp), not on the drawn points (o.v)';return g}
 return{nb:'unknown test'}}"""

def canon(l):
    i = l.index(min(l)); return tuple(l[i:] + l[:i])

def cmp(meas, got):
    if 'nb' in got: return 'NOTBUILT', got['nb']
    V = got['v']; n = len(V); notes = []
    if got['kind'] != meas['kind']: notes.append('kind %s vs measured %s' % (got['kind'], meas['kind']))
    if n != meas['pts']: return 'DIFF', 'points %d, measured %d' % (n, meas['pts'])
    if meas['polys'] is not None and got['f'] is not None and len(got['f']) != meas['polys']:
        return 'DIFF', 'polygons %d, measured %d' % (len(got['f']), meas['polys'])
    P = meas['P']; worst = 0; wi = -1
    for i, p in enumerate(P):
        d = max(abs(p[k] - V[i][k]) for k in range(3))
        if d > worst: worst, wi = d, i
    lo = [min(p[k] for p in V) for k in range(3)]; hi = [max(p[k] for p in V) for k in range(3)]
    boxd = max(max(abs(lo[k] - meas['box'][0][k]), abs(hi[k] - meas['box'][1][k])) for k in range(3))
    fnote = ''
    if meas['F'] is not None and got['f'] is not None:
        if got['f'] == meas['F']: fnote = 'F=same'
        elif sorted(canon(l) for l in got['f']) == sorted(canon(l) for l in meas['F']):
            fnote = 'F=same-set' + (' (same polygon order, other start corner)' if [canon(l) for l in got['f']] == [canon(l) for l in meas['F']] else ' (other polygon order)')
        else: fnote = 'F=different'
    elif meas['kind'] == 'polymsh': fnote = 'F not in measurement'
    if got.get('note'): notes.append(got['note'])
    if worst <= TOL and boxd <= TOL:
        if fnote == 'F=different': return 'DIFF', 'points match in order but polygon index lists differ'
        return 'MATCH', ' '.join(x for x in [fnote] + notes if x)
    # unordered check (only meaningful when the measurement lists every point)
    if len(P) == n:
        used = [False] * n; ok = True
        for p in P:
            for j, q in enumerate(V):
                if not used[j] and max(abs(p[k] - q[k]) for k in range(3)) <= TOL: used[j] = True; break
            else: ok = False; break
        if ok and boxd <= TOL: return 'MATCH-UNORDERED', 'same points, different order'
    return 'DIFF', 'worst point %d: measured %s ours %s (off %.4f); box off %.4f %s' % (wi, P[wi] if wi >= 0 else '', [round(x, 4) for x in V[wi]] if wi >= 0 else '', worst, boxd, ' '.join(notes))

async def main():
    lines = [l.rstrip('\n').split('\t', 1) for l in open(RES)]
    lines = [(n, r) for n, r in lines if re.match(r'(prim|deform|gen)\.', n)]
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1400, 'height': 900}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(400); await pg.click('#note')
        tally = {}
        for n, r in lines:
            if args and not any(a in n for a in args): continue
            if r.startswith('ERROR'): tally['SKIP'] = tally.get('SKIP', 0) + 1; continue
            if not re.match(r'(polymsh|crvlist|surfmsh) ', r):
                # transform + settings line: compare position/rotation/scaling, and for the lattice its subdivisions and size
                got = await pg.evaluate(JS, n); mx = [float(x) for x in r.split('@')[1].split(' ')[0].strip(',').split(',')]
                ok = all(abs(a - b) < TOL for a, b in zip(mx, got['xf'])); why = 'transform ' + ('same' if ok else 'differs %s' % got['xf'])
                if 'Lattice' in n:
                    sub = int(re.search(r'subdivx=(\d+)', r).group(1)); size = float(re.search(r'sizex=([\d.]+)', r).group(1))
                    ok = ok and got['perAxis'] == sub + 1 and abs(got['size'] - size) < TOL; why += '; %d points an axis (measured %d subdivisions), size %g (measured %g)' % (got['perAxis'], sub, got['size'], size)
                else: why += '; icon size and colours not compared'
                st = 'MATCH' if ok else 'DIFF'; tally[st] = tally.get(st, 0) + 1; print('%-40s %-15s %s' % (n, st, why)); continue
            meas = parse(r)
            try: got = await pg.evaluate(JS, n)
            except Exception as e: got = {'nb': 'script error: ' + str(e)[:200]}
            st, why = cmp(meas, got)
            tally[st] = tally.get(st, 0) + 1
            print('%-40s %-15s %s' % (n, st, why))
            if VERB and st != 'MATCH' and 'v' in got:
                print('   measured:', ';'.join(','.join('%g' % x for x in q) for q in meas['P'][:24]))
                print('   ours    :', ';'.join(','.join('%g' % round(x, 4) for x in q) for q in got['v'][:24]))
                if meas['F'] is not None and got['f'] is not None:
                    print('   F meas:', meas['F'][:12]); print('   F ours:', got['f'][:12])
        print('TOTAL', ' '.join('%s=%d' % kv for kv in sorted(tally.items())), '| page errors:', errs[:3])
        await b.close()
asyncio.run(main())
