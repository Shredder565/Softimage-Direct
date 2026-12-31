#!/usr/bin/env python3
"""compare62.py: round-62 checks of Create > Curve > Fillet Intersection through AfterImage's own entry points (the script command
ApplyGenOp "CrvFillet" and the menu), against measurements that compare_gen5 / compare_gen7 / compare11 do not rebuild:
softimage-results.txt gen.CrvFillet.*, softimage-results4.txt gen4.CrvFillet.* and opall.ApplyGenOp.CrvFillet, and the menu entry on the
gen6.CrvFillet.corner90 / cross / deg3 scenes of softimage-results7a. MATCH = 4 control points within 0.001 in order.
Usage: compare62.py   (AI_OUT = the build, default /home/claude/afterimage.html)"""
import re, os, sys, json, asyncio
from playwright.async_api import async_playwright
G = '/home/claude/preview-src/golden/'; HTML = 'file://' + os.environ.get('AI_OUT', '/home/claude/afterimage.html')
H = open('/home/claude/preview-src/cmp27/h27.js').read()
def line(f, n):
    for l in open(G + f):
        if l.startswith(n + '\t'): return l.rstrip('\n').split('\t', 1)[1]
def pts(txt):
    m = re.search(r'crvlist pts=\d+ [^P]*P=([^ ]*)', txt); return [[float(x) for x in p.split(',')] for p in m.group(1).split(';') if p.count(',') == 2]
SCRIPT = "run('ApplyGenOp \"CrvFillet\", \"NurbsCurve\", \"%s\"');return H27.G(objs[objs.length-1])"
MENU = "H27.pick(%s);const n0=objs.length;H27.menu('Create > Curve','Fillet Intersection');return H27.newest(n0)"
CASES = [
 ('gen.CrvFillet.NurbsSurface', 'softimage-results.txt', "H27.P('Arc','crvlist');H27.P('Circle','crvlist');" + SCRIPT % 'arc;circle'),
 ('gen.CrvFillet.MeshSurface', 'softimage-results.txt', "H27.P('Arc','crvlist');H27.P('Circle','crvlist');" + SCRIPT % 'arc;circle'),
 ('opall.ApplyGenOp.CrvFillet', 'softimage-results4.txt', "H27.P('Circle','crvlist');H27.P('Arc','crvlist');" + SCRIPT % 'circle;arc'),
] + [('gen4.CrvFillet.' + k, 'softimage-results4.txt', "H27.P('Arc','crvlist');H27.P('Arc','crvlist');H27.ro('arc1',0,0,180);H27.tr('arc1',8,0,0);" + SCRIPT % 'arc;arc1')
     for k in ('NurbsCurve', 'NurbsSurface', 'MeshSurface')] \
  + [('gen4.CrvFillet.lines.' + k, 'softimage-results4.txt', "H27.line('a',[-4,0,0],[0,0,0]);H27.line('b',[2,0,0],[2,4,0]);" + SCRIPT % 'a;b')
     for k in ('NurbsCurve', 'NurbsSurface', 'MeshSurface')] + [
 ('gen6.CrvFillet.corner90 [menu]', 'softimage-results7a.txt', "H27.line('a',[-4,0,0],[0,0,0]);H27.line('b',[0,0,0],[0,4,0]);" + MENU % "'a','b'"),
 ('gen6.CrvFillet.cross [menu]', 'softimage-results7a.txt', "H27.line('a',[-4,0,0],[0,0,0]);H27.line('b',[-1,-3,0],[1,3,0]);" + MENU % "'a','b'"),
 ('gen6.CrvFillet.corner60 [menu]', 'softimage-results7a.txt', "H27.line('a',[-4,0,0],[0,0,0]);H27.line('b',[0,0,0],[2,3.4641,0]);" + MENU % "'a','b'"),
 ('gen6.CrvFillet.deg3 [menu]', 'softimage-results7a.txt', "H27.crv('a',3,[[-4,0,0],[-3,1,0],[-1,1,0],[0,0,0]]);H27.crv('b',3,[[0,0,0],[1,1,0],[1,3,0],[0,4,0]]);" + MENU % "'a','b'"),
 ('gen6.CrvFillet.space [menu]', 'softimage-results7a.txt', "H27.line('a',[-4,0,0],[0,0,0]);H27.line('b',[0,0,1],[0,4,1]);" + MENU % "'a','b'"),
]
async def main():
    tot = [0, 0]
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(250)
        try: await pg.click('#note', timeout=1500)
        except Exception: pass
        await pg.evaluate("()=>{" + H + "}")
        for name, f, js in CASES:
            meas = pts(line(f, name.split(' [')[0])); r = await pg.evaluate("()=>H27.run(()=>{" + js + "})"); tot[1] += 1
            if not r or r.get('err'): st, why = 'DIFF', 'ours: %s' % r
            elif len(r['v']) != len(meas): st, why = 'DIFF', 'points %d, measured %d' % (len(r['v']), len(meas))
            else:
                d = max(max(abs(a - c) for a, c in zip(x, y)) for x, y in zip(meas, r['v'])); st, why = ('MATCH', '') if d <= 1e-3 else ('DIFF', 'max difference %.4f: measured %s ours %s' % (d, meas, [[round(c, 4) for c in q] for q in r['v']]))
            tot[0] += st == 'MATCH'; print('%-6s %-36s %s' % (st, name, why))
        await b.close()
    print('TOTAL %d/%d  page errors: %s' % (tot[0], tot[1], errs[:3]))
asyncio.run(main())
