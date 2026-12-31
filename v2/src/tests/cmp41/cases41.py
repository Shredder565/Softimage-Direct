# Case table for compare41.py: every m10 test of softimage-results10.txt, rebuilt in AfterImage from its VBScript in golden/tests10.txt
# (generator golden/next_tests_10.py). Geometry cases: (test[#part], JS body for H27.run returning H41.G(object), marker, index).
# The scenes use H27 (cmp27/h27.js) and H41 (cmp41/h41.js). Only the test's own scene is built; where the test's input state was made by a
# Softimage command whose result is printed in the line (e.g. moved points), that printed state is used as the input.
import re, json
CM = "Create > Curve"; CS = "Create > Surf. Mesh"; CP = "Create > Poly. Mesh"; MC = "Modify > Curve"; MS = "Modify > Surf. Mesh"
MP = "Modify > Poly. Mesh"; MD = "Modify > Deform"; MK = "Create > Skeleton"
import os
G10 = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'golden', 'softimage-results10.txt')
L10 = {}
for l in open(G10):
    if '\t' in l:
        n, r = l.rstrip('\n').split('\t', 1); L10[n] = r
GEO = []; CASES = []; NOPRE = {}
def G(name, js, marker='', idx=0): GEO.append((name, js, marker, idx))
def C(name, js, check): CASES.append((name, js, check))
def gen(setup, P, L, pick):
    return setup + "H27.pick(%s);const n0=objs.length;H27.menu('%s','%s');return H41.newest(n0)" % (','.join("'%s'" % x for x in pick), P, L)
def mod(setup, P, L, target, comps=None):
    sel = ("H27.comps('%s','%s',%s);" % (target, comps[0], comps[1])) if comps else ("H27.pick('%s');" % target)
    return setup + sel + "H27.menu('%s','%s');return H41.by('%s')" % (P, L, target)
def nums(s): return [float(x) for x in s.strip(',').split(',') if x != '']
def close(a, b, tol=1e-3): return len(a) == len(b) and all(abs(x - y) <= tol for x, y in zip(a, b))
def jsarr(P): return json.dumps(P)
def pts_after(line, marker):
    k = line.find(marker); seg = line[k + len(marker):]
    m = re.search(r' P=([^ ]*)', seg); return [[float(x) for x in p.split(',')] for p in m.group(1).split(';') if p.count(',') == 2]
UNMEASURABLE = {}; NA = {}

# ===================================================================== 14a crease + Local Subdivision Refinement
for comps, c, ids in [("edge.0_1", 'edge', '[0,1]'), ("pnt.0", 'point', '[0]')]:
    for val in ["0.5", "1", "2"]:
        for lvl in (1, 2, 3):
            G(f"m10.crease.{comps}.v{val.replace('.', 'p')}.lvl{lvl}", f"H27.P('Cube','polymsh');const o=sel;E32.crease(o,'{c}',{ids},{val});H41.subdivAll(o,{lvl});return H41.G(o)", ' result: ')
    for val in ["0.25", "0.75", "1.5"]:
        G(f"m10.crease.{comps}.v{val.replace('.', 'p')}.lvl1", f"H27.P('Cube','polymsh');const o=sel;E32.crease(o,'{c}',{ids},{val});H41.subdivAll(o);return H41.G(o)", ' result: ')
for nm, prim, c, ids, val in [("cube.edge0.v0p5", "Cube", 'edge', '[0]', "0.5"), ("cube.edge0.v1", "Cube", 'edge', '[0]', "1"),
                              ("grid.edge60.v1", "Grid", 'edge', '[60,61]', "1"), ("grid.pnt40.v0p5", "Grid", 'point', '[40]', "0.5")]:
    G(f"m10.crease.{nm}.lvl1", f"H27.P('{prim}','polymsh');const o=sel;E32.crease(o,'{c}',{ids},{val});H41.subdivAll(o);return H41.G(o)", ' result: ')

# ===================================================================== 14f Weld Point Tool (WeldPoints on 3+ points)
for nm, prim, ids in [("cube.p012", "Cube", "[0,1,2]"), ("cube.p0123", "Cube", "[0,1,2,3]"), ("cube.p07", "Cube", "[0,7]"),
                      ("cube.p0167", "Cube", "[0,1,6,7]"), ("grid.p012", "Grid", "[0,1,2]"), ("grid.p40_41_49_50", "Grid", "[40,41,49,50]"),
                      ("grid.p0_80", "Grid", "[0,80]")]:
    G(f"m10.weld.{nm}", mod(f"H27.P('{prim}','polymsh');", MP, 'Weld Point Tool', prim.lower(), ('point', ids)))

# ===================================================================== 14g Raise Degree
ARC = "H27.P('Arc','crvlist');"; CIRCLE = "H27.P('Circle','crvlist');"
DEG2 = "H27.crv('crv',2,[[-4,0,0],[-2,3,0],[0,0,0],[2,-3,0],[4,0,0]]);"
DEG1 = "H27.crv('crv',1,[[-4,0,0],[-2,3,0],[0,0,0],[2,-3,0],[4,0,0]]);"
CUB4 = "H27.crv('crv',3,[[0,0,0],[1,2,0],[3,2,0],[4,0,0]]);"
# the operator's Degree setting (Softimage refused 4 and 5: '[set Degree failed]'); AfterImage: the Raise Degree setting, as E41.raiseDegree gives it
SETDEG = "const o2=H27.by('%s');if(typeof E41==='undefined'||!E41.raiseDegree)return {err:'no Degree setting for Raise Degree in AfterImage'};E41.raiseDegree(o2,%d,1);return H41.G(o2)"
for nm, setup, comp, deg in [("arc", ARC, "arc", None), ("arc.d4", ARC, "arc", 4), ("arc.d5", ARC, "arc", 5), ("circle", CIRCLE, "circle", None),
                             ("cubic4", CUB4, "crv", None), ("deg2", DEG2, "crv", None), ("deg1.d2", DEG1, "crv", 2), ("deg1.d5", DEG1, "crv", 5)]:
    G(f"m10.raisedeg.{nm}", mod(setup, MC, 'Raise Degree', comp))
    if deg: G(f"m10.raisedeg.{nm}#set Degree={deg}", setup + "H27.pick('%s');H27.menu('%s','Raise Degree');" % (comp, MC) + (SETDEG % (comp, deg)), ' set:')

# ===================================================================== 14d Assemble
for nm, setup in [("gap2", "H27.tr('grid1',10,0,0);"), ("touching", "H27.tr('grid1',8,0,0);"), ("corner", "H27.ro('grid1',0,0,90);H27.tr('grid1',4,4,0);"),
                  ("vgap", "H27.tr('grid1',0,0,10);")]:
    G(f"m10.assemble.{nm}", gen("H27.P('Grid','surfmsh');H27.P('Grid','surfmsh');" + setup, CS, 'Assemble', ['grid', 'grid1']), ' NEW ')
    C(f"m10.assemble.{nm}#position", "H27.P('Grid','surfmsh');H27.P('Grid','surfmsh');" + setup + "H27.pick('grid','grid1');const n0=objs.length;H27.menu('%s','Assemble');const o=objs[n0];return o?{pos:o.pos,subs:(o.cp&&o.cp.subs41)?o.cp.subs41.length:1}:{err:'nothing made'}" % CS,
      lambda line, r: (lambda m: (close(nums(m.group(1))[:3], r['pos']) and line.count('ncv=') - 1 == r['subs'],
                       'new object at %s, measured %s; surfaces in the object: ours %d, measured %d' % (r['pos'], nums(m.group(1))[:3], r['subs'], line.count('ncv=') - 1)))(re.search(r'NEW surfmsh:surfmsh surfmsh@([-\d.,]+)', line)))

# ===================================================================== 14e Four-Sided
CV = lambda n, a, b, c, d: "H27.crv('%s',3,[%s,%s,%s,%s]);" % (n, a, b, c, d)
LN = lambda n, a, b: "H27.line('%s',%s,%s);" % (n, a, b)
FOUR = {
 'curved': CV('a', '[0,0,0]', '[1.3,0,-1]', '[2.7,0,-1]', '[4,0,0]') + CV('b', '[4,0,0]', '[5,0,1.3]', '[5,0,2.7]', '[4,0,4]') + CV('c', '[4,0,4]', '[2.7,0,5]', '[1.3,0,5]', '[0,0,4]') + CV('d', '[0,0,4]', '[-1,0,2.7]', '[-1,0,1.3]', '[0,0,0]'),
 'bulge3d': CV('a', '[0,0,0]', '[1.3,2,0]', '[2.7,2,0]', '[4,0,0]') + LN('b', '[4,0,0]', '[4,0,4]') + CV('c', '[4,0,4]', '[2.7,-1,4]', '[1.3,-1,4]', '[0,0,4]') + LN('d', '[0,0,4]', '[0,0,0]'),
 'dense': "H27.crv('a',3,[[0,0,0],[1,1,0],[2,0,0],[3,1,0],[4,0,0]]);" + LN('b', '[4,0,0]', '[4,0,4]') + LN('c', '[4,0,4]', '[0,0,4]') + LN('d', '[0,0,4]', '[0,0,0]'),
 'reversed': LN('a', '[0,0,0]', '[4,0,0]') + LN('b', '[4,0,4]', '[4,0,0]') + CV('c', '[4,0,4]', '[2.7,0,5]', '[1.3,0,5]', '[0,0,4]') + LN('d', '[0,0,0]', '[0,0,4]')}
for f, P in [("Mesh", CP), ("Nurbs", CS)]:
    for nm, setup in FOUR.items():
        G(f"m10.foursided.{f}.{nm}", gen(setup, P, 'Four-Sided', ['a', 'b', 'c', 'd']), ' NEW ')
# the settings sweep on Mesh.curved: subdivtype=1 (11 x 11 points)
G("m10.foursided.Mesh.curved#subdivtype=1", FOUR['curved'] + "H27.pick('a','b','c','d');const n0=objs.length;if(typeof E41==='undefined'||!('fourSidedSet' in E41))return {err:'Four-Sided settings (subdivtype) not kept by AfterImage'};E41.fourSidedSet={subdivtype:1};try{H27.menu('%s','Four-Sided')}finally{E41.fourSidedSet=null}return H41.newest(n0)" % CP, '<<subdivtype=1>>')

# ===================================================================== 14h Intersect Surfaces
INT = {'sphere.gridy1': ("H27.P('Sphere','surfmsh');H27.P('Grid','surfmsh');H27.tr('grid',0,1,0);", ['sphere', 'grid']),
       'sphere.gridvertical': ("H27.P('Sphere','surfmsh');H27.P('Grid','surfmsh');H27.ro('grid',90,0,0);", ['sphere', 'grid']),
       'sphere.grid45': ("H27.P('Sphere','surfmsh');H27.P('Grid','surfmsh');H27.ro('grid',45,0,0);H27.tr('grid',0,1,0);", ['sphere', 'grid']),
       'cylinder.grid': ("H27.P('Cylinder','surfmsh');H27.P('Grid','surfmsh');H27.tr('grid',0,0.5,0);", ['cylinder', 'grid']),
       'sphere.sphere': ("H27.P('Sphere','surfmsh');H27.P('Sphere','surfmsh');H27.tr('sphere1',3,0,0);", ['sphere', 'sphere1']),
       'torus.grid': ("H27.P('Torus','surfmsh');H27.P('Grid','surfmsh');H27.tr('grid',0,0.5,0);", ['torus', 'grid']),
       'grid.sphere.order': ("H27.P('Sphere','surfmsh');H27.P('Grid','surfmsh');H27.tr('grid',0,1,0);", ['grid', 'sphere'])}
for nm, (setup, pick) in INT.items():
    G(f"m10.intersect.{nm}", gen(setup, CM, 'Intersect Surfaces', pick), ' NEW ')

# ===================================================================== 14b / 14c texture projections and texture maps
# AfterImage side: E32.projection(o, type, withMap). Compared: the Texture_Support child (global and local transform), the cluster's property
# names (texture maps: '_<type number>' property on the cluster and the object), and the UVs of the projection (UV10: u,v,w per sample, in
# polygon-corner order) when the measured line prints them; AfterImage's UVs are read from the sample cluster's uv41[property] list.
TY = {'PlanarXY': 'planarxy', 'PlanarXZ': 'planarxz', 'PlanarYZ': 'planaryz', 'Cylindrical': 'cylindrical', 'Spherical': 'spherical',
      'Spatial': 'spatial', 'Cubic': 'cubic', 'UV': 'uv', 'UniqueUV': 'uniqueuv', 'Lollipop': 'lollipop'}
OURPROJ = ("const c=(o.clusters||[]).find(q=>q.name==='Texture_Coordinates_AUTO');const kids=objs.filter(k=>k.parent===o.name).map(k=>({name:k.name,g:xf20(k).g.map(x=>+x.toFixed(5)),l:[...k.pos,...k.rot,...k.scl]}));"
           "return {kids,cls:c?c.props.slice():null,props:(o.props||[]).slice(),uv:c&&c.uv41?c.uv41:null}")
def chk_proj(line, r):
    if r is None or r.get('err'): return False, 'ours: %s' % r
    bad = []; good = []
    mk = re.findall(r' (\w+):Texture Support \w+@([-\d.,]+) local@([-\d.,]+)', line)
    for nm, g, l in mk:
        k = [x for x in r['kids'] if x['name'] == nm]
        if not k: bad.append('no %s child' % nm); continue
        if not close(nums(g), k[0]['g']) or not close(nums(l), k[0]['l']): bad.append('%s global %s local %s, measured %s / %s' % (nm, [round(x, 4) for x in k[0]['g']], [round(x, 4) for x in k[0]['l']], nums(g), nums(l)))
        else: good.append('support transform')
    mc = re.search(r'cls10\[Texture_Coordinates_AUTO:sample:\d+\{([^}]*)\}', line)
    if mc:
        names = [x.split('/')[0] for x in mc.group(1).split(';') if x]
        if names != r['cls']: bad.append('cluster properties %s, measured %s' % (r['cls'], names))
        else: good.append('cluster properties')
    mp = re.search(r'props10\[([^\]]*)\]', line)
    if mp:
        tp = [x.split('/')[0] for x in mp.group(1).split(';') if x.endswith('/TextureProp')]
        ours = [p for p in r['props'] if p.startswith('_')]
        if tp != ours: bad.append('object texture properties %s, measured %s' % (ours, tp))
        else: good.append('object properties')
    ms = re.search(r'cls10\[Texture_Coordinates_AUTO:sample:(\d+)', line); ns = int(ms.group(1)) if ms else None
    mu = re.search(r'uv\[Texture_Projection=([^ \]]*)', line)
    if mu:
        U = [nums(x) for x in mu.group(1).split(';') if x]
        ou = (r.get('uv') or {}).get('Texture_Projection')
        if not ou: bad.append('UVs: AfterImage computes none')
        elif (len(ou) != len(U) and not (len(U) == 49 and ns and len(ou) == ns)) or any(not close(a, b) for a, b in zip(U, ou)):   # measured lists stop at 49 UVs (UV10 in the helpers): then the first 49 and the sample count
            i = next((i for i, (a, b) in enumerate(zip(U, ou)) if not close(a, b)), min(len(U), len(ou)))
            bad.append('UVs differ (%d samples, first at %d: measured %s ours %s)' % (len(U), i, U[i] if i < len(U) else None, [round(x, 4) for x in ou[i]] if i < len(ou) else None))
        else: good.append('UVs')
    return not bad, '; '.join(bad) or ', '.join(good)
for ty in ["PlanarXZ", "PlanarYZ", "Spherical", "Spatial", "Cubic", "UniqueUV", "Lollipop", "Cylindrical"]:
    C(f"m10.tmap.{ty}.cube", f"H27.P('Cube','polymsh');const o=sel;if(!E32.TYPES['{TY[ty]}'])return {{err:'no {ty} projection type in AfterImage'}};E32.projection(o,'{TY[ty]}',1,1);" + OURPROJ, chk_proj)
C("m10.tmap.twice.cube", "H27.P('Cube','polymsh');const o=sel;E32.projection(o,'planarxy',1,1);E32.projection(o,'planarxy',1,1);" + OURPROJ, chk_proj)
def chk_const(line, r):
    m = dict(re.findall(r'siTxt(\w+)=(\d*)', line)); bad = []
    for k, v in m.items():
        t = TY.get(k)
        if not t or not v: continue
        o = (r or {}).get(t)
        if o is None or int(v) != o: bad.append('%s %s, measured %s' % (k, o, v))
    return not bad, '; '.join(bad) or 'type numbers of the texture-map properties'
C("m10.tmap.constants", "return E37.TNUM", chk_const)
for nm in [n for n in L10 if n.startswith('m10.proj.place.')]:
    line = L10[nm]; ty = nm.split('.')[-1] if nm.split('.')[-1] in TY else nm.split('.')[-1].split('.')[-1]
    ty = [t for t in TY if nm.endswith('.' + t)][0]
    prim = 'Cylinder' if '.cylinder.' in nm else 'Cube'
    P = pts_after(line, ' moved:')
    pos = re.search(r' cube@([-\d.,]+) moved:', line)
    xf = ''
    if pos:
        v = nums(pos.group(1)); xf = "o.pos=%s;o.rot=%s;o.scl=%s;" % (v[0:3], v[3:6], v[6:9])
    C(nm, f"H27.P('{prim}','polymsh');const o=sel;o.v={jsarr(P)};{xf}dirty(o);changed();E32.projection(o,'{TY[ty]}',0,1);" + OURPROJ, chk_proj)

# ===================================================================== 4 / 9 Create > Curve and Modify > Curve on knots
# Knots are not a selectable component in AfterImage; the cases call the knot commands' functions with the test's knot numbers (distinct knots,
# numbered from 0 as Softimage's crv.knot[i]); the menu entries give the same functions the knots nearest the selected curve points.
CUBIC7 = "H27.crv('crv',3,[[-6,0,0],[-4,3,0],[-2,0,0],[0,-3,0],[2,0,0],[4,3,0],[6,0,0]]);"
NEED = "if(typeof E41==='undefined'||!E41.%s)return {err:'no %s function in AfterImage'};"
def kfun(f): return NEED % (f, f)
G("m10.crv.MakeKnotsBezier.interior#before", CUBIC7 + "return H41.by('crv')", ' before:')
G("m10.crv.MakeKnotsBezier.interior", CUBIC7 + kfun('setKnotMult') + "E41.setKnotMult(H27.by('crv'),[1,2,3],3);return H41.by('crv')", ' after:')
G("m10.crv.MakeKnotsBezier.all", CUBIC7 + kfun('setKnotMult') + "E41.setKnotMult(H27.by('crv'),null,3);return H41.by('crv')", ' after:')
G("m10.crv.MakeKnotsNonBezier#bezier", CUBIC7 + kfun('setKnotMult') + "E41.setKnotMult(H27.by('crv'),[1,2,3],3);return H41.by('crv')", ' bezier:')
G("m10.crv.MakeKnotsNonBezier", CUBIC7 + kfun('setKnotMult') + "E41.setKnotMult(H27.by('crv'),[1,2,3],3);E41.setKnotMult(H27.by('crv'),[2],1);return H41.by('crv')", ' after:')
for m in (2, 3):
    G(f"m10.crvmod.SetKnotsMultiplicity.arc.m{m}", "H27.P('Arc','crvlist');" + kfun('setKnotMult') + f"E41.setKnotMult(H27.by('arc'),[3],{m});return H41.by('arc')")
for mode in range(7):
    G(f"m10.crvmod.AlignBezier.mode{mode}#bezier", CUBIC7 + kfun('setKnotMult') + "E41.setKnotMult(H27.by('crv'),[1,2,3],3);return H41.by('crv')", ' bezier:')
    G(f"m10.crvmod.AlignBezier.mode{mode}", CUBIC7 + kfun('alignBezier') + f"const o=H27.by('crv');E41.setKnotMult(o,[1,2,3],3);H27.pre={{crv:H41.G(o)}};E41.alignBezier(o,[2],{mode});const g=H41.G(o);g.pre=H27.pre.crv;return g", ' after:')
    NOPRE[f"m10.crvmod.AlignBezier.mode{mode}"] = False
G("m10.crvmod.AlignBezier.mode0.knot3", CUBIC7 + kfun('alignBezier') + "const o=H27.by('crv');E41.setKnotMult(o,[1,2,3],3);const pre=H41.G(o);E41.alignBezier(o,[1,3],0);const g=H41.G(o);g.pre=pre;return g", ' after:')
def chk_aconst(line, r):
    m = {k: v for k, v in re.findall(r'siCurveKnot(\w+)=(\d*)', line) if v}
    if not r or r.get('err'): return False, 'ours: %s' % r
    bad = ['%s %s, measured %s' % (k, r.get(k), v) for k, v in m.items() if r.get(k) != int(v)]
    return not bad, '; '.join(bad) or 'align modes ' + ','.join('%s=%s' % kv for kv in sorted(m.items()))
C("m10.crvmod.AlignBezier.constants", kfun('ALIGN') + "return E41.ALIGN", chk_aconst)
G("m10.crv.KnotPointsCubic", "act('Create > Curve','Draw Cubic by Knot Points');tmp.pts=[[-6,0,0],[-3,3,0],[0,0,0],[3,-3,0],[6,0,0]];const n0=objs.length;endDraw();return H41.G(objs[n0])")
for nm, idx in [("knotcrvu", "['u',3]"), ("knotcrvv", "['v',3]"), ("bndry0", "['b',0]"), ("bndry1", "['b',1]")]:
    G(f"m10.crv.ExtractFromSurface.{nm}", "H27.P('Grid','surfmsh');" + kfun('extractSurfCurve') + f"const n0=objs.length;E41.extractSurfCurve(H27.by('grid'),...{idx});return H41.newest(n0)", ' NEW ')
for nm in ['comma', 'gap', 'three']:
    UNMEASURABLE[f"m10.crv.Merge.{nm}"] = 'Softimage refused every input form of ApplyGenOp CrvMerge (nothing created)'
G("m10.crvmod.Inverse.arc", mod("H27.P('Arc','crvlist');", MC, 'Inverse', 'arc'))
G("m10.crvmod.Inverse.cubic", mod(CUBIC7, MC, 'Inverse', 'crv'))
G("m10.crvmod.OpenClose.cubic", mod(CUBIC7, MC, 'Open/Close', 'crv'))
G("m10.crvmod.OpenClose.circle", mod("H27.P('Circle','crvlist');", MC, 'Open/Close', 'circle'))
NOPRE["m10.crvmod.OpenClose.circle"] = NOPRE["m10.crvmod.OpenClose.cubic"] = NOPRE["m10.crvmod.OpenClose.line"] = True   # the measured line changed the knots (closed -> open), not the points
G("m10.crvmod.OpenClose.line", mod("H27.crv('ln',1,[[0,0,0],[4,0,0],[4,3,0]]);", MC, 'Open/Close', 'ln'))
G("m10.crvmod.Reparameterize.uneven", mod("H27.crv('crv',3,[[0,0,0],[0.2,1,0],[0.5,1.5,0],[4,2,0],[9,0,0],[9.5,-1,0]]);", MC, 'Reparameterize', 'crv'))
UNMEASURABLE["m10.crvmod.Stitch.arcs"] = 'Softimage refused ApplyTopoOp CrvStitch on "arc;arc1" (both arcs printed unchanged)'
UNMEASURABLE["m10.crvmod.Stitch.bndry"] = 'Softimage refused ApplyTopoOp CrvStitch on the boundary form (both arcs printed unchanged)'

# ===================================================================== 10 Modify > Surf. Mesh, z group
NG = "H27.P('Grid','surfmsh');"
for d in 'uv':
    G(f"m10.srfmod.RemoveKnot.knotcrv{d}", NG + kfun('removeSrfKnot') + f"E41.removeSrfKnot(H27.by('grid'),'{d}',3);return H41.by('grid')")
G("m10.srfmod.OpenClose.grid", mod(NG, MS, 'Open/Close', 'grid'))
G("m10.srfmod.OpenClose.cylinder", mod("H27.P('Cylinder','surfmsh');", MS, 'Open/Close', 'cylinder'))
G("m10.srfmod.Reparameterize.moved", NG + "const o=H27.by('grid');for(let i=0;i<11;i++)o.cp.p[i][2]-=3;G11.surf(o,[...Array(o.cp.nv).keys()].map(j=>o.cp.p.slice(j*o.cp.nu,(j+1)*o.cp.nu)),o.cp.u,o.cp.v);H27.pick('grid');H27.menu('%s','Reparameterize');return H41.by('grid')" % MS)
ARCX = "H27.P('Arc','crvlist');H27.ro('arc',90,0,0);H27.tr('arc',-2,0,-8);"
G("m10.srfmod.ExtendToCurve.bndry", NG + ARCX + kfun('extendToCurve') + "E41.extendToCurve(H27.by('grid'),['b',0],H27.by('arc'));return H41.by('grid')")
G("m10.srfmod.Stitch.bndry", NG + "H27.P('Grid','surfmsh');H27.tr('grid1',9,0.5,0);" + kfun('stitchSrf') + "E41.stitchSrf(H27.by('grid'),2,H27.by('grid1'),0);return H41.by('grid')")
G("m10.srfmod.Stitch.bndry#grid1", NG + "H27.P('Grid','surfmsh');H27.tr('grid1',9,0.5,0);" + kfun('stitchSrf') + "E41.stitchSrf(H27.by('grid'),2,H27.by('grid1'),0);return H41.by('grid1')", ' grid1:')
for nm in ['ExtendToCurve.object']:
    UNMEASURABLE['m10.srfmod.' + nm] = 'Softimage refused ApplyTopoOp ExtendSrfToCrv on "grid;arc" (grid printed unchanged)'
UNMEASURABLE['m10.zsrf.ExtendToCurve.knotcrvu'] = 'Softimage refused ApplyTopoOp ExtendSrfToCrv on "grid.knotcrvu[0];arc" (grid printed unchanged)'
UNMEASURABLE['m10.srfmod.Stitch.objects'] = 'Softimage refused ApplyTopoOp SrfStitch on "grid;grid1" (both printed unchanged)'
UNMEASURABLE['m10.srfmod.DeleteTrim.flat'] = 'Softimage made no trim curve (trimcrv-select failed) and refused DeleteTrim'
UNMEASURABLE['m10.zcrv.ShiftU.object'] = 'Softimage refused ApplyTopoOp CrvShift on the whole circle (printed unchanged)'
TRIMS = {'rotated.above': "H27.ro('circle',90,0,0);H27.tr('circle',0,3,0);", 'flat.above': "H27.tr('circle',0,3,0);", 'flat.on': ''}
def chk_trim(line, r):
    if r is None or r.get('err'): return False, 'ours: %s' % r
    meas = 'trimcrv-selected' in line
    return meas == r['trimmed'], 'trim curve made: measured %s, ours %s (grid control points unchanged: %s)' % (meas, r['trimmed'], r['same'])
for nm, pl in TRIMS.items():
    C(f"m10.srfmod.TrimByProjection.{nm}", NG + "H27.P('Circle','crvlist');H27.sc('circle',.5,.5,.5);" + pl + "const g=H27.by('grid'),pre=JSON.stringify(g.cp.p);H27.pick('grid','circle');H27.menu('%s','Trim by Projection');return {trimmed:!!g.trim,same:JSON.stringify(g.cp.p)===pre}" % MS, chk_trim)
G("m10.zcrv.ShiftU.knot", "H27.P('Circle','crvlist');" + kfun('shiftU') + "E41.shiftU(H27.by('circle'),4);return H41.by('circle')")

# ===================================================================== 5 generators (other input forms)
LOFT3 = "H27.P('Circle','crvlist');H27.P('Circle','crvlist');H27.P('Circle','crvlist');H27.tr('circle1',0,3,0);H27.tr('circle2',0,6,0);H27.sc('circle1',.5,.5,.5);"
NET4 = "H27.line('u0',[0,0,0],[4,0,0]);H27.line('u1',[0,0,4],[4,0,4]);H27.line('v0',[0,0,0],[0,0,4]);H27.line('v1',[4,0,0],[4,0,4]);"
NET6 = (CV('u0', '[0,0,0]', '[1.3,1,0]', '[2.7,1,0]', '[4,0,0]') + CV('u1', '[0,0,2]', '[1.3,2,2]', '[2.7,2,2]', '[4,0,2]') + CV('u2', '[0,0,4]', '[1.3,1,4]', '[2.7,1,4]', '[4,0,4]')
        + LN('v0', '[0,0,0]', '[0,0,4]') + LN('v1', '[4,0,0]', '[4,0,4]'))
for f, P in [("Nurbs", CS), ("Mesh", CP)]:
    G(f"m10.gen.Loft.{f}.comma", gen(LOFT3, P, 'Loft', ['circle', 'circle1', 'circle2']), ' NEW ')
    G(f"m10.gen.Loft.{f}.two", gen(LOFT3, P, 'Loft', ['circle', 'circle1']), ' NEW ')
    G(f"m10.gen.CurveNet.{f}.groups", gen(NET4, P, 'Curve Net', ['u0', 'u1', 'v0', 'v1']), ' NEW ')
    G(f"m10.gen.CurveNet.{f}.curved", gen(NET6, P, 'Curve Net', ['u0', 'u1', 'u2', 'v0', 'v1']), ' NEW ')
    G(f"m10.gen.Extrusion2Profiles.{f}.forms", gen("H27.P('Circle','crvlist');H27.P('Arc','crvlist');H27.P('Arc','crvlist');H27.tr('arc1',0,0,3);", P, 'Extrusion - 2 Profiles', ['arc', 'arc1', 'circle']), ' NEW ')
G("m10.gen.Blend.Nurbs.bndry", gen("H27.P('Grid','surfmsh');H27.P('Grid','surfmsh');H27.tr('grid1',12,3,0);", CS, 'Blend', ['grid', 'grid1']), ' NEW ')
UNMEASURABLE['m10.gen.Blend.Mesh.bndry'] = 'Softimage refused every input form of ApplyGenOp MeshBlend (nothing created)'
UNMEASURABLE['m10.gen.Blend.Mesh.meshgrids'] = 'Softimage refused every input form of ApplyGenOp MeshBlend (nothing created)'
G("m10.gen.SurfaceMerge.comma", gen("H27.P('Grid','surfmsh');H27.P('Grid','surfmsh');H27.tr('grid1',8,0,0);", CS, 'Merge', ['grid', 'grid1']), ' NEW ')
G("m10.gen.MeshMerge.comma", gen("H27.P('Grid','polymsh');H27.P('Grid','polymsh');H27.tr('grid1',8.2,0,0);", CP, 'Merge', ['grid', 'grid1']), ' NEW ')
G("m10.gen.MeshMerge.touching", gen("H27.P('Grid','polymsh');H27.P('Grid','polymsh');H27.tr('grid1',8,0,0);", CP, 'Merge', ['grid', 'grid1']), ' NEW ')
UNMEASURABLE['m10.gen.SnapBoundary.objects'] = 'Softimage refused ApplyOp SnapFace on "grid;grid1" (both printed unchanged)'
SNAP = "H27.P('Grid','surfmsh');H27.P('Grid','surfmsh');H27.tr('grid1',10,0,0);H27.tr('grid1',-1.5,0.5,0);H27.pick('grid','grid1');H27.menu('%s','Snap Boundary');" % CS
G("m10.gen.SnapBoundary.bndry", SNAP + "return H41.by('grid')", ' grid:')
G("m10.gen.SnapBoundary.bndry#grid1", SNAP + "return H41.by('grid1')", ' grid1:')
for nm, lab in [('cmd', 'Extract Polygons (keep)'), ('cmd.delete', 'Extract Polygons (delete)')]:
    G(f"m10.gen.ExtractPolygons.{nm}", "H27.P('Cube','polymsh');H27.comps('cube','polygon',[0,1]);const n0=objs.length;H27.menu('%s','%s');return H41.newest(n0)" % (CP, lab), ' NEW ')
G("m10.gen.ExtractPolygons.cmd#source", "H27.P('Cube','polymsh');H27.comps('cube','polygon',[0,1]);H27.menu('%s','Extract Polygons (keep)');return H41.by('cube')" % CP, ' source: ')
# (cmd.delete: the measured source kept its 6 polygons -- the delete argument of ExtractFromComponents was not honoured in that form; only the new
#  object is compared)

# ===================================================================== 11 Modify > Poly. Mesh
NA['m10.poly.AddPolygon.points'] = 'ApplyTopoOp PolygonAdd on cube points 0,1,4 changed nothing in Softimage; AfterImage\'s Add/Edit Polygon Tool is interactive (no scripted form to compare)'
NA['m10.poly.CreatePolygon.cube'] = 'CreatePolygon after deleting a polygon: the measured result is the holed cube (no polygon re-made); AfterImage has no scripted CreatePolygon to compare'
UNMEASURABLE['m10.poly.AddEdge.edges'] = 'Softimage refused ApplyTopoOp AddEdge on cube.edge[0,2] (cube printed unchanged)'
UNMEASURABLE['m10.poly.TurnPolygonInternalEdges.topo.poly'] = 'Softimage refused ApplyTopoOp TurnEdgeOp (mesh printed unchanged)'
UNMEASURABLE['m10.poly.TurnPolygonInternalEdges.topo.edges'] = 'Softimage refused ApplyTopoOp TurnEdgeOp (mesh printed unchanged)'
TRI = "H27.P('Grid','polymsh');const g=H27.by('grid');g.v=[];g.f=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)g.v.push([-4+4*i,0,-4+4*j]);g.f=[[0,1,4,3],[1,2,5,4],[3,4,7,6],[4,5,8,7]];dirty(g);H27.comps('grid','polygon',[0,1]);H27.menu('%s','Triangulate');" % MP
G("m10.poly.TurnPolygonInternalEdges.applyop.poly#tri", TRI + "return H41.by('grid')", ' tri:')
G("m10.poly.TurnPolygonInternalEdges.applyop.poly", TRI + "H27.comps('grid','polygon',[0,1]);H27.menu('%s','Turn Polygon Internal Edges');return H41.by('grid')" % MP, ' tri:', 1)
for nm, c, ids in [('points', 'point', '[0,1,2,3,4,5,6,7]'), ('edges', 'edge', 'edges(H27.by("cube")).map((_,i)=>i)'), ('twosets', 'point', '[0,1,2,3,4,5,6,7]')]:
    G(f"m10.poly.BridgeBoundary.{nm}", "H27.P('Cube','polymsh');H27.comps('cube','polygon',[0,5]);H27.menu('%s','Delete Components');H27.comps('cube','%s',%s);H27.menu('%s','Bridge Boundary Points/Edges');return H41.by('cube')" % (MP, c, ids, MP), ' holed:', 1)

# ===================================================================== 12 Modify > Deform
CAGE = "H27.P('Sphere','polymsh');H27.P('Cube','polymsh');H27.sc('cube',1.5,1.5,1.5);H27.pick('sphere','cube');H27.menu('%s','by Cage');const c=H27.by('cube');" % MD
G("m10.deform.byCage.movedpoint#applied", CAGE + "return H41.by('sphere')", ' applied:')
G("m10.deform.byCage.movedpoint", CAGE + "c.v[7]=c.v[7].map(x=>x+3);dirty(c);changed();return H41.by('sphere')", ' moved:')
G("m10.deform.byCage.scaledcage", CAGE + "c.v=c.v.map(p=>[p[0]*2,p[1],p[2]]);dirty(c);changed();return H41.by('sphere')", ' scaled:')
UNMEASURABLE['m10.deform.Footprints.feet'] = 'Softimage could not set the ICE node\'s feet port ("Member not found"); the grid is printed unchanged'
NA['m10.deform.Wave.frames'] = 'not rebuilt in compare41: the measured Wave is evaluated at frames 1 / 10 / 25 of the play control, which compare41 does not drive'
NA['m10.deform.Wave.moved'] = 'not rebuilt in compare41: the measured Wave is evaluated at frames 1 / 12 of the play control, which compare41 does not drive'

# ===================================================================== 3 Get > Material
MATL = {"Phong": "Phong", "Lambert": "Lambert", "Blinn": "Blinn", "CookTorrance": "Cook-Torrance", "Strauss": "Strauss", "Anisotropic": "Anisotropic",
        "Constant": "Constant", "ICEParticleVolume": "ICE Particle Volume", "AmbientOcclusion": "Ambient Occlusion", "Architectural": "Architectural",
        "CarPaint": "Car Paint", "ToonHost": "Toon Host", "ToonPaint": "Toon Paint", "ToonPaintAmbient": "Toon Paint Ambient",
        "ToonPaintandHost": "Toon Paint and Host", "ToonPaintHighlight": "Toon Paint Highlight", "ToonPaintRimlight": "Toon Paint Rimlight", "ToonPaintRounded": "Toon Paint Rounded"}
MINFO = "const MI=n=>{const o=H27.by(n);if(typeof E41==='undefined'||!E41.matInfo)return null;const m=E41.matInfo(o);return n+':'+n+'.'+m.name+' usedby='+m.usedby+' shader:'+m.shader+'/'+m.progid};"
def chk_mat(line, r):
    if r is None or (isinstance(r, dict) and r.get('err')): return False, 'ours: %s' % r
    segs = re.findall(r'mat10\[(\w+):([\w.]+) usedby=(\d+) localprops=\d+ shader:(\w+)/([^ \]{]+(?: [^ \]{]+)?(?:\.\d+\.\d+)?)', line)
    meas = ['%s:%s usedby=%s shader:%s/%s' % s for s in segs]
    bad = [] if meas == r else ['measured %s | ours %s' % (meas, r)]
    return not bad, '; '.join(bad) or 'material names, users and shaders (%d listings)' % len(meas)
for t, lab in MATL.items():
    C(f"m10.mat.{t}", MINFO + f"H27.P('Cube','polymsh');const a=MI('cube');H27.pick('cube');act('Get > Material','{lab}');return [a,MI('cube')]", chk_mat)
C("m10.mat.Phong.ApplyShader", MINFO + "H27.P('Cube','polymsh');H27.pick('cube');act('Get > Material','Phong');return [MI('cube')]", chk_mat)
C("m10.mat.Assign", MINFO + "H27.P('Cube','polymsh');H27.P('Sphere','polymsh');H27.pick('cube');act('Get > Material','Phong');const a=MI('cube');H27.pick('cube','sphere');act('Get > Material','Assign Material');return [a,MI('cube'),MI('sphere')]", chk_mat)
C("m10.mat.UnAssign", MINFO + "H27.P('Cube','polymsh');H27.pick('cube');act('Get > Material','Phong');const a=MI('cube');act('Get > Material','UnAssign Material');return [a,MI('cube')]", chk_mat)
C("m10.mat.MakeLocal.shared", MINFO + "H27.P('Cube','polymsh');H27.P('Sphere','polymsh');H27.pick('cube','sphere');act('Get > Material','Phong');const a=[MI('cube'),MI('sphere')];H27.pick('cube');act('Get > Material','Make Material Local');return a.concat([MI('cube'),MI('sphere')])", chk_mat)
C("m10.mat.MakeLocal.scene", MINFO + "H27.P('Cube','polymsh');const a=MI('cube');H27.pick('cube');act('Get > Material','Make Material Local');return [a,MI('cube')]", chk_mat)

# ===================================================================== 6 Create > Skeleton, z rig scripts, Get > Primitive stand-in / geometry shader
CHAIN3 = "run('Create2DSkeleton 0,0,0,3,4,0,0,0,1,0');run('AppendBone \"eff\",6,4,0');run('AppendBone \"eff\",8,6,0');"
OURXF = "const XF=()=>{const r={};objs.forEach(o=>{r[o.name]=[xf20(o).g.map(x=>+x.toFixed(5)),o.parent||'Scene_Root']});return r};"
DEFAULT = {'Camera_Root', 'Camera', 'Camera_Interest', 'light'}
def chk_xf(names=None, seg=None, tree=False, pre=False):
    def f(line, r):
        if r is None or (isinstance(r, dict) and r.get('err')): return False, 'ours: %s' % r
        L = line.split(seg, 1)[1] if seg else line
        meas = {m.group(1): nums(m.group(2)) for m in re.finditer(r'(\w+)@([-\d.,E+]+)', L) if m.group(1) != 'local'}
        par = {a: b for a, b in re.findall(r';?(\w+):\w+:(\w+)#', L)}
        ours = r['xf']; bad = []
        for n in (names or [k for k in meas if k not in DEFAULT]):
            if n not in ours: bad.append('%s missing' % n); continue
            if not close(meas[n], ours[n][0]): bad.append('%s measured %s ours %s' % (n, meas[n], [round(x, 4) for x in ours[n][0]]))
            if tree and par.get(n) and ours[n][1] != par[n]: bad.append('%s parent %s, measured %s' % (n, ours[n][1], par[n]))
        if tree:
            extra = [n for n in ours if n not in meas]
            if extra: bad.append('ours also has %s' % extra)
        if not bad and pre and r.get('pre') and all(n in r['pre'] and close(meas[n], r['pre'][n][0]) for n in (names or [k for k in meas if k not in DEFAULT])):
            return 'same', 'global transforms%s (measured: unchanged by the command; ours the same)' % (' and parents' if tree else '')
        return not bad, '; '.join(bad) or 'global transforms%s of %s' % (' and parents' if tree else '', ','.join(names or [k for k in meas if k not in DEFAULT]))
    return f
SK4 = ['bone', 'bone1', 'bone2', 'eff']
C("m10.skel.ChainPreferredAxis.bone1", OURXF + CHAIN3 + "act('Get > Primitive','Null');const nl=sel;nl.pos=[2,3,4];dirty(nl);H27.pick('bone1',nl.name);const pre=XF();act('%s','Chain Preferred Axis');return {xf:XF(),pre}" % MK, chk_xf(SK4, pre=True))
UNMEASURABLE['m10.skel.ChainPreferredAxis.root'] = 'Softimage refused ApplyOp SkeletonPrefAxis on the root (chain printed unchanged)'
C("m10.skel.BreakChainAtBone.bone1", OURXF + CHAIN3 + "H27.pick('bone1');const pre=XF();act('%s','Break Chain at Bone');return {xf:XF(),pre}" % MK, chk_xf(None, 'scene[', tree=True, pre=True))
C("m10.skel.BreakChainAtBone.selected", OURXF + CHAIN3 + "H27.pick('bone1');const pre=XF();act('%s','Break Chain at Bone');return {xf:XF(),pre}" % MK, chk_xf(None, 'scene[', tree=True, pre=True))
UNMEASURABLE['m10.skel.ResetBoneToPreferredRotation.selected'] = 'Softimage refused ResetBoneToPreferredRotation (Type mismatch); the chain is printed as rotated before'
UNMEASURABLE['m10.skel.ResetBoneToPreferredRotation.collection'] = 'Softimage refused ResetBoneToPreferredRotation (Type mismatch); the chain is printed as rotated before'
C("m10.skel.AlignRootToFirstBone.slanted", OURXF + CHAIN3 + "H27.pick('root');const pre=XF();act('%s','Align Root to First Bone');return {xf:XF(),pre}" % MK, chk_xf(['root'] + SK4, 'scene[', tree=True))
C("m10.skel.AlignRootToFirstBone.movedroot", OURXF + CHAIN3 + "H27.ro('root',0,30,0);H27.pick('eff');act('%s','Align Root to First Bone');return {xf:XF()}" % MK, chk_xf(['root'] + SK4))
def chk_keys(line, r):
    if r is None or (isinstance(r, dict) and r.get('err')): return False, 'ours: %s' % r
    meas = {n: dict(re.findall(r'(rot[xyz])=FCurve@1:([-\d.]+)', b)) for n, b in re.findall(r'keys10\[(\w+):([^\]]*)\]', line)}
    bad = []
    for n, k in meas.items():
        o = r.get(n) or {}
        if set(k) != set(o): bad.append('%s keyed %s, measured %s' % (n, sorted(o), sorted(k))); continue
        for p, v in k.items():
            if abs(float(v) - o[p]) > 1e-3: bad.append('%s.%s %s, measured %s' % (n, p, o[p], v))
    return not bad, '; '.join(bad) or 'rotation keys at frame 1 of root, bone, bone1, bone2, eff'
# AfterImage's keys (engine2): o.keys[frame] = whole transform; the channels keyed are o.keyCh41[frame] when recorded, else all nine.
KEYJS = ("const K={};['root','bone','bone1','bone2','eff'].forEach(n=>{const o=H27.by(n),r={};const k=o.keys&&o.keys[1];if(k){const ch=(o.keyCh41&&o.keyCh41[1])||['posx','posy','posz','rotx','roty','rotz','sclx','scly','sclz'];"
         "const L=(typeof E41!=='undefined'&&E41.localRot)?E41.localRot(o):o.rot;ch.forEach(c=>{if(c.startsWith('rot'))r[c]=+L['xyz'.indexOf(c[3])].toFixed(4);else r[c]=0})}K[n]=r});return K")
for nm, inp in [("eff", "eff"), ("root", "root")]:
    C(f"m10.skel.KeyAllBoneRotations.{nm}", CHAIN3 + "const b=H27.by('bone1');b.rot[2]+=15;dirty(b);changed();H27.pick('%s');act('%s','Key All Bone Rotations');" % (inp, MK) + KEYJS, chk_keys)
for nm, n, cns in [("arc5", 5, 0), ("arc3cns", 3, 1)]:
    C(f"m10.skel.CreateChainFromCurve.{nm}", OURXF + "H27.P('Arc','crvlist');H27.pick('arc');if(typeof E41==='undefined'||!E41.chainFromCurve)return {err:'Create Chain from Curve takes its bone count from a dialog in AfterImage; no scripted form'};E41.chainFromCurve(H27.by('arc'),%d,%d);return {xf:XF()}" % (n, cns), chk_xf(None, 'scene[', tree=True))
UNMEASURABLE['m10.skel.RemoveNeutralPose.srt'] = 'Softimage refused RemoveNeutralPose (Type mismatch)'
UNMEASURABLE['m10.skel.RemoveNeutralPose.srt.nokeep'] = 'Softimage refused RemoveNeutralPose (Type mismatch)'
UNMEASURABLE['m10.zskel.StoreApplySkeletonPose'] = 'StoreAction returned Nothing and ApplyAction failed in Softimage (the rotated chain is printed twice)'
UNMEASURABLE['m10.zskel.MakeTail'] = 'Softimage refused MakeTail with these arguments (scene unchanged)'
NA['m10.zskel.CreateSpine'] = 'AfterImage\'s Create Spine entry has no scripted form taking the hip / chest objects and the vertebra count (CreateSpine "hip", "chest", 4); not compared'
def chk_prim(line, r):
    if r is None or (isinstance(r, dict) and r.get('err')): return False, 'ours: %s' % r
    m = re.search(r'last=(\w+):(\w+) \w+@([-\d.,]+)', line)
    bad = []
    if r['name'] != m.group(1): bad.append('name %s, measured %s' % (r['name'], m.group(1)))
    if not close(nums(m.group(3)), r['g']): bad.append('transform %s, measured %s' % (r['g'], nums(m.group(3))))
    return not bad, '; '.join(bad) or 'name %s and transform (type %s not held by AfterImage, which makes a null)' % (m.group(1), m.group(2))
C("m10.zprim.StandIn", "act('Get > Primitive','Stand-in');return {name:sel.name,g:xf20(sel).g}", chk_prim)
C("m10.zprim.GeoShader", "act('Get > Primitive','Geometry Shader Primitive');return {name:sel.name,g:xf20(sel).g}", chk_prim)

# ===================================================================== 13 Edit > Cut / Copy / Paste
def chk_scene(seg):
    def f(line, r):
        if r is None or (isinstance(r, dict) and r.get('err')): return False, 'ours: %s' % r
        L = line.split(seg, 1)[1].split(']')[0] if seg else line.split('scene[', 1)[1].split(']')[0]
        meas = {m.group(1): nums(m.group(2)) for m in re.finditer(r'(\w+)@([-\d.,E+]+)', L)}
        meas = {k: v for k, v in meas.items() if k not in DEFAULT}
        bad = []
        if sorted(meas) != sorted(r['xf']): bad.append('objects %s, measured %s' % (sorted(r['xf']), sorted(meas)))
        for n in meas:
            if n in r['xf'] and not close(meas[n], r['xf'][n][0]): bad.append('%s at %s, measured %s' % (n, r['xf'][n][0], meas[n]))
        ms = re.search(r'sel\[([^\]]*)\]', line)
        if ms and seg is None:
            s = [x for x in ms.group(1).split(';') if x]
            if s != r.get('sel'): bad.append('selection %s, measured %s' % (r.get('sel'), s))
        return not bad, '; '.join(bad) or 'objects, transforms' + (' and selection' if ms and seg is None else '')
    return f
C("m10.edit.CopyPaste", OURXF + "H27.P('Cube','polymsh');H27.tr('cube',2,0,0);H27.pick('cube');act('Edit','Copy');act('Edit','Paste');return {xf:XF(),sel:sels.map(o=>o.name)}", chk_scene(None))
C("m10.edit.CutPaste#cut", OURXF + "H27.P('Cube','polymsh');H27.tr('cube',2,0,0);H27.pick('cube');act('Edit','Cut');return {xf:XF()}", chk_scene('cut: scene['))
C("m10.edit.CutPaste", OURXF + "H27.P('Cube','polymsh');H27.tr('cube',2,0,0);H27.pick('cube');act('Edit','Cut');act('Edit','Paste');return {xf:XF(),sel:sels.map(o=>o.name)}", chk_scene(None) if False else (lambda line, r: chk_scene('pasted: scene[')(line, r)))

# ===================================================================== 2 Get > Primitive > Model (preset models)
MODELS = {'Man': 'Body - Man', 'Woman': 'Body - Woman', 'ManCharacter': 'Character - Man', 'Bull': 'Mesh - Bull', 'Car': 'Mesh - Car', 'Fish': 'Mesh - Fish',
          'Horse': 'Mesh - Horse', 'Lizard': 'Mesh - Lizard', 'Male': 'Mesh - Male', 'Trex': 'Mesh - T.rex'}
def chk_model(line, r):
    if r is None or (isinstance(r, dict) and r.get('err')): return False, 'ours: %s' % r
    mm = re.search(r'model10\[(\w+):#model', line); bad = []
    meshes = re.findall(r'(\w+):polymsh \w+@([-\d.,]+) polymsh pts=(\d+) polys=(\d+) box=\S+ P=([^ ]*)', line)
    if not r['model'] or r['model'] != mm.group(1): bad.append('model node %s, measured %s' % (r['model'], mm.group(1)))
    for nm, xf, pts, pol, P in meshes:
        o = r['objs'].get(nm)
        if not o: bad.append('no mesh %s (ours: %s)' % (nm, ', '.join('%s %s %d/%d' % (k, v['kind'], v['n'], v['f']) for k, v in r['objs'].items()))); continue
        if o['n'] != int(pts) or o['f'] != int(pol): bad.append('%s %d points %d polygons, measured %s / %s' % (nm, o['n'], o['f'], pts, pol)); continue
        PP = [nums(p) for p in P.split(';') if p.count(',') == 2]
        if any(not close(a, b) for a, b in zip(PP, o['P'])): bad.append('%s points differ' % nm)
        if not close(nums(xf), o['g']): bad.append('%s transform %s, measured %s' % (nm, o['g'], nums(xf)))
    return not bad, '; '.join(bad) or 'model node, meshes (names, counts, first points, transforms)'
for t, lab in MODELS.items():
    C(f"m10.model.{t}", "const n0=objs.length;act('Get > Primitive > Model','%s');const N=objs.slice(n0),m=N.find(o=>o.kind==='model'||o.model41);const R={};N.forEach(o=>{if(o!==m)R[o.name]={kind:o.kind,n:(o.v||[]).length,f:(o.f||[]).length,P:(typeof ev==='function'?ev(o):o.v).slice(0,8),g:xf20(o).g.map(x=>+x.toFixed(4))}});return {model:m?m.name:null,objs:R}" % lab, chk_model)

# ===================================================================== 7 / 8 text meshes, volume deform
def chk_text(line, r):
    if r is None or (isinstance(r, dict) and r.get('err')): return False, 'ours: %s' % r
    m = re.search(r'NEW \w+ \S+ polymsh pts=(\d+) polys=(\d+)', line); t = re.search(r'text:\w+ crvlist pts=(\d+)', line)
    ok = r['n'] == int(m.group(1)) and r['f'] == int(m.group(2))
    return ok, 'text mesh %d points %d polygons, measured %s / %s (text curve points: measured %s, ours %s)' % (r['n'], r['f'], m.group(1), m.group(2), t.group(1), r['t'])
for nm, lab in [('Planar', 'Planar Mesh'), ('Solid', 'Solid Mesh')]:
    C(f"m10.text.{nm}Mesh", "const n0=objs.length;act('Create > Text','%s');const N=objs.slice(n0),m=N.filter(o=>o.kind==='polymsh').pop(),t=N.find(o=>o.kind==='crvlist');return m?{n:m.v.length,f:m.f.length,t:t?t.v.length:null}:{err:'no mesh made'}" % lab, chk_text)
G("m10.comp.AttachVolumeDeform.propvolume.points", "H27.P('Sphere','polymsh');act('Get > Primitive > Control Object','Volume Deform');const V=sel;V.pos[0]+=3;dirty(V);H27.pick('sphere',V.name);H27.menu('Modify > Component','Attach/Detach Volume Deform');return H41.by('sphere')", ' volume_deform@0,0,0,0,0,0,1,1,1, ')
UNMEASURABLE['m10.comp.AttachVolumeDeform.volumedeform.reversed'] = 'Softimage refused ApplyOp VolumeDeform (sphere printed unchanged)'

# ===================================================================== 1 component-name probes (selection by name only)
for n in [n for n in L10 if n.startswith('m10.compname.') and not L10[n].startswith('ERROR')]:
    NA[n] = 'component-name probe (SelectObj of a subcomponent string; nothing applied): AfterImage has no NURBS subcomponent selection by name; the accepted syntax is reported, not compared'
