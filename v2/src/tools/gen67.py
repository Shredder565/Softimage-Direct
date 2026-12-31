#!/usr/bin/env python3
"""gen67.py: writes ../engine67.js = header + data (names, types, parents, overall boxes from struct67.json; run struct67.py first) + the hand-written
mesh67.js (shapes), rig67.js (figure and rigs), cmd67.js (presets, menu)."""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(H+'/struct67.json'))
T = {'null':'n','root':'r','bone':'b','eff':'e','crvlist':'c','polymsh':'p','cube':'q','surfmsh':'s'}
rigs = {k: dict(m=r['model'], b=r['box'], o=';'.join('%s,%s,%d,%s' % (n, T[t], p, h[0]) for n, t, p, h in r['objs'])) for k, r in D['rigs'].items()}
meshes = {k: dict(m=r['model'], **({'p': [[p['name'], p['box']] for p in r['parts']]} if r['parts'] else {})) for k, r in D['meshes'].items()}
data = dict(rigs=rigs, meshes=meshes, ball=dict(n='SoccerBall', r=D['ball']['box'][1][1]))
head = '''// ================================================================ engine67.js: AfterImage's own stand-ins for Softimage's preset models (Get > Primitive >
// Model > Skeleton / Biped / Quadruped / Body / Character / Face / Mesh) and for the Soccer Ball. Written by tools/gen67.py; hand-written shapes and figure.
// NOT Softimage's models: every mesh is our own coarse box-modelled shape, every rig is our own figure. Taken from the measurements (results7b, results10):
// object names, types, how many, the parent links as far as they can be worked out (letter f = the printed transforms fit one parent, m = several objects
// share the place, o = guessed from the listing order), and overall boxes. No point, polygon or object position of the presets is used.
// Differences on purpose: a chain's effector is always the child of its chain root here (where the original hangs it elsewhere: o.si67parent); constraints,
// expressions, neutral poses and the small scalings of the originals (nulls .1, hands .5) are not rebuilt; names are unique in the whole scene
// (Softimage lets a model and its mesh share one: Horse / Horse -> here Horse / Horse1, the original name in o.si67name).
'''
open(os.path.dirname(H)+'/engine67.js', 'w').write(head + open(H+'/mesh67.js').read() + 'E67.DATA=' + json.dumps(data, separators=(',', ':')) + ';\n' + open(H+'/rig67.js').read() + open(H+'/cmd67.js').read())
print('engine67.js', os.path.getsize(os.path.dirname(H)+'/engine67.js'))
