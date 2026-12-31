#!/usr/bin/env python3
"""Compares AfterImage (workspace a17) with the Softimage settings sweeps deformsweep.* and primsweep.* (softimage-results3.txt).
Usage: python3 compare17.py [-v] [name-filter ...]
Per setting prints MATCH / NO-EFFECT (Softimage's geometry is the starting one, and ours too) / MOVING-ONLY (QStretch) / DIFF.
A setting is MATCH only if point count, polygon count and every listed point (within 0.001, same order) agree, and polygon lists are equal.
"""
import asyncio, sys, re, json
sys.path.insert(0, '/home/claude/work/a17')
from meas import parse, sweeps, base
from playwright.async_api import async_playwright
URL = 'file:///home/claude/afterimage.html'
TOL = 0.001
args = [a for a in sys.argv[1:] if not a.startswith('-')]
VERB = '-v' in sys.argv

# Softimage script name -> AfterImage setting id (only where they differ)
ALIAS = {'usebboxcentre': 'usebbox', 'centreoffsetx': 'offx', 'centreoffsety': 'offy', 'centreoffsetz': 'offz', 'preservebordervertices': 'preserveborder'}

JS = r"""([name,setting,value])=>{
 const parts=name.split('.');objs=[];setSel([]);frame=1;
 const give=(o,pts)=>{const v=pts||ev(o);return{kind:o.kind,v:v.map(p=>p.slice()),f:o.kind==='polymsh'?o.f.map(l=>l.slice()):null,note:o.cmpNote||''}};
 if(parts[0]==='deformsweep'){
  prim(parts[2],'polymsh',1);const o=sel,n0=o.stack.length;run('ApplyOp "'+parts[1]+'"');if(o.stack.length===n0)return{nb:'deformer not built'};
  const op=o.stack[o.stack.length-1];if(setting){if(!(setting in op.p)&&!(DEFS[op.k].params||[]).some(d=>d.id===setting))return{nb:'no setting '+setting+' on '+op.k, v:ev(o).map(p=>p.slice())};op.p[setting]=value;dirty(o)}
  return give(o)}
 if(parts[0]==='primsweep'){
  const k=parts[1]==='MeshSurface'?'polymsh':'crvlist';prim(parts[2],k,1);const o=sel;
  if(setting){if(typeof primSet17!=='function')return{nb:'no primitive settings'};const r=primSet17(o,setting,value);if(r&&r.nb)return r}
  if(k!=='polymsh'){const g=give(o,(o.cp&&o.cp.p)||o.v);return g}
  return give(o)}
 return{nb:'unknown'}}"""

def canon(l):
    i = l.index(min(l)); return tuple(l[i:] + l[:i])

def cmp(meas, got):
    if 'nb' in got: return 'NOTBUILT', got['nb']
    V = got['v']; n = len(V)
    if n != meas['pts']: return 'DIFF', 'points %d, measured %d' % (n, meas['pts'])
    if meas['polys'] is not None and got['f'] is not None and len(got['f']) != meas['polys']:
        return 'DIFF', 'polygons %d, measured %d' % (len(got['f']), meas['polys'])
    P = meas['P']; worst = 0; wi = -1
    for i, p in enumerate(P):
        d = max(abs(p[k] - V[i][k]) for k in range(3))
        if d > worst: worst, wi = d, i
    lo = [min(p[k] for p in V) for k in range(3)]; hi = [max(p[k] for p in V) for k in range(3)]
    boxd = max(max(abs(lo[k] - meas['box'][0][k]), abs(hi[k] - meas['box'][1][k])) for k in range(3))
    fn = ''
    if meas['F'] is not None and got['f'] is not None:
        if got['f'] == meas['F']: fn = 'F=same'
        elif sorted(canon(l) for l in got['f']) == sorted(canon(l) for l in meas['F']): fn = 'F=same-set'
        else: fn = 'F=different'
    if worst <= TOL and boxd <= TOL:
        if fn == 'F=different' or fn == 'F=same-set': return 'DIFF', 'points match but polygon lists differ (%s)' % fn
        return 'MATCH', fn
    return 'DIFF', 'worst point %d: measured %s ours %s (off %.4f); box off %.4f' % (wi, P[wi] if wi >= 0 else '', [round(x, 4) for x in V[wi]] if wi >= 0 else '', worst, boxd)

def val(v):
    if v == 'True': return True
    if v == 'False': return False
    return float(v)

async def main():
    B = base()
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1400, 'height': 900}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(400); await pg.click('#note')
        tally = {}; per = {}
        for n, grp, s, v, r in sweeps():
            if args and not any(a in n + '.' + s for a in args): continue
            if r.startswith('ERROR'): continue
            meas = parse(r)
            kind = n.split('.')[0]
            # did the setting change anything in Softimage? (deformers: against the measured starting result)
            noeff = False
            if True:
                bl = B.get(('deform.' if kind == 'deformsweep' else 'prim.') + '.'.join(n.split('.')[1:]))
                if bl:
                    bd = parse(bl)
                    noeff = bd['pts'] == meas['pts'] and all(max(abs(a - c) for a, c in zip(x, y)) < TOL for x, y in zip(bd['P'], meas['P']))
            sid = ALIAS.get(s, s) if kind == 'deformsweep' else s
            try: got = await pg.evaluate(JS, [n, sid, val(v)])
            except Exception as e: got = {'nb': 'script error: ' + str(e)[:200]}
            if 'QStretch' in n:
                st, why = ('MOVING-ONLY', 'acts only on a moving object; the sweep object stands still')
                if 'nb' not in got:
                    s2, w2 = cmp(meas, got); why += ' (ours %s)' % ('same' if s2 == 'MATCH' else 'differs: ' + w2)
                    if s2 != 'MATCH': st = 'DIFF'
            elif noeff and 'nb' in got and 'v' in got:
                st, why = cmp(meas, {'v': got['v'], 'f': None, 'kind': 'polymsh'})
                st = 'NO-EFFECT' if st == 'MATCH' else 'DIFF'; why = 'changed nothing in Softimage; ' + ('AfterImage has no such setting and is unchanged too' if st == 'NO-EFFECT' else why)
            else:
                st, why = cmp(meas, got)
                if noeff and st == 'MATCH': st, why = 'NO-EFFECT', 'changed nothing in Softimage; ours unchanged too ' + why
            tally[st] = tally.get(st, 0) + 1
            g = n.split('.')[0] + '.' + n.split('.')[1]
            per.setdefault(g, {}); per[g][st] = per[g].get(st, 0) + 1
            if VERB or st not in ('MATCH', 'NO-EFFECT', 'MOVING-ONLY'):
                print('%-32s %-34s %-12s %s' % (n, s + '=' + v, st, why))
            else:
                print('%-32s %-34s %-12s' % (n, s + '=' + v, st))
        for g in sorted(per): print('GROUP', g, ' '.join('%s=%d' % kv for kv in sorted(per[g].items())))
        print('TOTAL', ' '.join('%s=%d' % kv for kv in sorted(tally.items())), '| page errors:', errs[:5])
        await b.close()
asyncio.run(main())
