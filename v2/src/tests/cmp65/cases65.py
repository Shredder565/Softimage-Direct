# Case table for compare65.py: the m63 tests of golden/tests26.txt rebuilt in AfterImage (hand-written).
import re, json
CASES = []; NA = {}
def C(name, js, check): CASES.append((name, js, check))
def nums(s): return [float(x) for x in s.strip(',').split(',') if x != '']
def close(a, b, tol=1e-3): return len(a) == len(b) and all(abs(x - y) <= tol for x, y in zip(a, b))
def err(r): return r is None or (isinstance(r, dict) and r.get('err'))
def pts(seg): return [nums(p) for p in seg.split(';') if p.count(',') == 2]
def geoP(line, marker): s = line.split(marker, 1)[1]; return pts(s.split('P=', 1)[1].split(' F=')[0])
def pts51(line, marker): s = line.split(marker, 1)[1]; return pts(s.split('pts51[', 1)[1].split(']')[0])
def cmp_pts(M, O, what):
    if O is None: return False, '%s: ours none' % what
    if len(M) != len(O): return False, '%s: %d points measured, ours %d' % (what, len(M), len(O))
    bad = [(i, m, o) for i, (m, o) in enumerate(zip(M, O)) if not close(m, o)]
    if bad:
        i, m, o = max(bad, key=lambda b: max(abs(x - y) for x, y in zip(b[1], b[2])))
        return False, '%s: %d of %d points differ, worst at %d: measured %s ours %s' % (what, len(bad), len(M), i, m, [round(x, 4) for x in o])
    return True, '%s: all %d points' % (what, len(M))
def chk_geo(marker, what='points', key='v'):
    def f(line, r):
        if err(r): return False, 'ours: %s' % r
        return cmp_pts(geoP(line, marker), r[key], what)
    return f
SPH = "H27.P('Sphere','polymsh');"
# move a curve's control point i by d (the original's Translate "crv.pnt[i]")
MVCP = "const mvcp=(o,i,d)=>{const cp=o.cp;cp.p[i]=cp.p[i].map((x,k)=>x+d[k]);const N=NC11.spans(cp),v=[];for(let j=0;j<=N*4;j++)v.push(NC11.at(cp,j/4));o.v=v;o.f=[v.map((_,j)=>j)];o.cpSig=sig11(o.v);dirty(o);changed()};"
# ---------------------------------------------------------------- 1. by Spine after the curve changes
SPINE = SPH + "H27.P('Arc','crvlist');H27.pick('sphere','arc');H27.menu('Modify > Deform','by Spine');const o=H27.by('sphere'),a=H27.by('arc');" + MVCP
for tag, js in [('objmove', "a.pos=[1,0,0];dirty(a);changed();"), ('pntmove', "mvcp(a,18,[0,2,0]);"),
                ('pntmove.r4', "o.stack.find(q=>q.k==='byspine63').p.radius=4;dirty(o);mvcp(a,18,[0,2,0]);"), ('rotate', "a.rot=[0,0,30];dirty(a);changed();")]:
    C('m63.spine.' + tag, SPINE + js + "return {v:ev(o)}", chk_geo(' sphere:', 'sphere'))
# ---------------------------------------------------------------- 5. by Surface: point moved before (then frozen) / after applying
SRF = SPH + "const g=H27.P('Grid','surfmsh');"
C('m63.srfdef.moved.frozen', SRF + "run('Translate \"grid.pnt[(7,3)]\", 0, 3, 0');H27.pick('grid');act('Edit','Freeze');H27.pick('sphere','grid');H27.menu('Modify > Deform','by Surface');return {v:ev(H27.by('sphere'))}", chk_geo(' sphere:', 'sphere'))
C('m63.srfdef.moved.after', SRF + "H27.pick('sphere','grid');H27.menu('Modify > Deform','by Surface');run('Translate \"grid.pnt[(7,3)]\", 0, 3, 0');return {v:ev(H27.by('sphere'))}", chk_geo(' sphere:', 'sphere'))
# ---------------------------------------------------------------- 6. Chain Preferred Axis variants
OURXF = "const XF=()=>{const r={};objs.forEach(o=>{r[o.name]=[xf20(o).g.map(x=>+x.toFixed(5)),o.parent||'Scene_Root']});return r};"
CH = OURXF + "run('Create2DSkeleton 0,0,0,3,4,0,0,0,1,0');run('AppendBone \"eff\",6,4,0');run('AppendBone \"eff\",8,6,0');act('Get > Primitive','Null');const nl=sel;nl.pos=[2,3,4];dirty(nl);"
def chk_xf(names, seg=None, end=None):
    def f(line, r):
        if err(r): return False, 'ours: %s' % r
        Lx = line.split(seg, 1)[1] if seg else line
        if end: Lx = Lx.split(end, 1)[0]
        meas = {m.group(1): nums(m.group(2)) for m in re.finditer(r'(\w+)@([-\d.,E+]+)', Lx) if m.group(1) != 'local'}
        ours = r['xf']; bad = []
        for n in names:
            if n not in ours: bad.append('%s missing' % n); continue
            if n not in meas: bad.append('%s not measured' % n); continue
            if not close(meas[n], ours[n][0]): bad.append('%s measured %s ours %s' % (n, meas[n], [round(x, 4) for x in ours[n][0]]))
        return not bad, '; '.join(bad) or 'global transforms of ' + ','.join(names)
    return f
SK4 = ['bone', 'bone1', 'bone2', 'eff']
C('m63.prefaxis.first', CH + "H27.pick('bone',nl.name);act('Create > Skeleton','Chain Preferred Axis');return {xf:XF()}", chk_xf(SK4))
C('m63.prefaxis.bone1.moveeff#before', CH + "H27.pick('bone1',nl.name);act('Create > Skeleton','Chain Preferred Axis');return {xf:XF()}", chk_xf(SK4, ' before:', ' after:'))
C('m63.prefaxis.bone1.moveeff', CH + "H27.pick('bone1',nl.name);act('Create > Skeleton','Chain Preferred Axis');run('Translate \"eff\", 7, 4, 1, siAbsolute, siGlobal');return {xf:XF()}", chk_xf(SK4, ' after:'))
C('m63.prefaxis.bone1.movenull', CH + "H27.pick('bone1',nl.name);act('Create > Skeleton','Chain Preferred Axis');run('Translate \"'+nl.name+'\", 2, -3, 4, siAbsolute, siGlobal');return {xf:XF()}", chk_xf(SK4))
# ---------------------------------------------------------------- 7. Create Chain from Curve
def chk_scene(names):
    def f(line, r):
        if err(r): return False, 'ours: %s' % r
        Lx = line.split('scene[', 1)[1].split(']', 1)[0]
        meas = {m.group(1): nums(m.group(2)) for m in re.finditer(r'(\w+)@([-\d.,E+]+)', Lx)}
        par = {a: b for a, b in re.findall(r';?(\w+):\w+:(\w+)#', Lx)}
        DEF = {'Camera_Root', 'Camera', 'Camera_Interest', 'light'}
        ours = r['xf']; bad = []
        for n in [k for k in meas if k not in DEF]:
            if n not in ours: bad.append('%s missing' % n); continue
            if not close(meas[n], ours[n][0]): bad.append('%s measured %s ours %s' % (n, meas[n], [round(x, 4) for x in ours[n][0]]))
            if par.get(n) and ours[n][1] != par[n]: bad.append('%s parent %s, measured %s' % (n, ours[n][1], par[n]))
        extra = [n for n in ours if n not in meas]
        if extra: bad.append('ours also has %s' % extra)
        return not bad, '; '.join(bad) or 'global transforms and parents of ' + ','.join(k for k in meas if k not in DEF)
    return f
C('m63.chaincrv.spiral4', OURXF + "H27.P('Spiral','crvlist');E41.chainFromCurve(H27.by('spiral'),4,0);return {xf:XF()}", chk_scene(None))
C('m63.chaincrv.arc1', OURXF + "H27.P('Arc','crvlist');E41.chainFromCurve(H27.by('arc'),1,0);return {xf:XF()}", chk_scene(None))
C('m63.chaincrv.arc3cns.crv#crv', "H27.P('Arc','crvlist');E41.chainFromCurve(H27.by('arc'),3,1);const c=H27.by('arc_crv');return {v:c?cpOf11(c).p:null}",
  lambda line, r: (False, 'ours: %s' % r) if err(r) else cmp_pts(pts51(line, 'arc_crv:'), r['v'], 'arc_crv control points'))
C('m63.chaincrv.arc3cns.crv', OURXF + MVCP + "H27.P('Arc','crvlist');const a=H27.by('arc');E41.chainFromCurve(a,3,1);mvcp(a,18,[0,2,0]);return {xf:XF()}", chk_scene(None))
# ---------------------------------------------------------------- 8. NURBS texture samples (UV map) on a sphere / cylinder
def chk_uvall(line, r):
    if err(r): return False, 'ours: %s' % r
    n = int(re.search(r'sample:(\d+)', line).group(1)); U = [nums(x) for x in line.split('uvall63[', 1)[1].split('=', 1)[1].split(' ')[0].split(';') if x]
    bad = []
    if r['n'] != n: bad.append('sample count %s, measured %d' % (r['n'], n))
    O = r['uv'] or []
    if len(O) != len(U): bad.append('%d UVs, measured %d' % (len(O), len(U)))
    d = [i for i, (a, b) in enumerate(zip(U, O)) if not close(a, b[:2])]
    if d: bad.append('%d UVs differ, first at %d: measured %s ours %s' % (len(d), d[0], U[d[0]], [round(x, 4) for x in O[d[0]][:2]]))
    return not bad, '; '.join(bad) or 'sample count %d and every UV' % n
for tag, prim in [('sphere', 'Sphere'), ('cylinder', 'Cylinder')]:
    C('m63.tmapuv.nurbs.' + tag, "H27.P('%s','surfmsh');const o=sel;H27.pick(o.name);act('Get > Property > Texture Map','UV');const c=(o.clusters||[]).find(q=>q.name==='Texture_Coordinates_AUTO');return {n:c?c.ids.length:null,uv:c&&c.uv41?c.uv41.Texture_Projection:null}" % prim, chk_uvall)
# ---------------------------------------------------------------- 3. Wave envelope: other start / end values (frames compared point by point)
import sys as _s, os as _o; _s.path.insert(0, _o.path.join(_o.path.dirname(_o.path.dirname(_o.path.abspath(__file__))), 'cmp53')); _s.path.insert(0, _o.path.join(_o.path.dirname(_o.path.dirname(_o.path.abspath(__file__))), 'cmp41'))
from cases53 import chk_frames
L26 = {l.split('\t')[0]: l.rstrip('\n').split('\t', 1)[1] for l in open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))), 'golden', 'softimage-results26.txt')) if '\t' in l}
for tag, st, en in [('st5', 0.1667, None), ('st20', 0.6667, None), ('st10.end50', 0.3333, 1.6667), ('st10.end5', 0.3333, 5)]:
    frs = [int(x) for x in re.findall(r' frame(\d+):', L26['m63.wave.' + tag])]
    C('m63.wave.' + tag, "H27.P('Grid','polymsh');H27.menu('Get > Primitive > Control Object','Wave');const W=sel;H27.pick('grid',W.name);H27.menu('Modify > Deform','Wave');"
      "const o=H27.by('grid'),op=o.stack.find(q=>q.k==='wave');op.p.Startoffset51=%s;%s" % (st, ('op.p.End51=%s;' % en) if en else '') +
      "const out={};for(const f of %s){setFrame(f);changed();out[f]=H41.G(o).v}setFrame(1);return out" % json.dumps(frs), chk_frames)
# ---------------------------------------------------------------- 2. by Cage with global moves (cage printed in its local frame)
CAGE = SPH + "H27.P('Cube','polymsh');H27.sc('cube',1.5,1.5,1.5);H27.pick('sphere','cube');H27.menu('Modify > Deform','by Cage');const o=H27.by('sphere'),c=H27.by('cube');"
for tag, js in [('objmove', "c.pos=[2,0,0];dirty(c);changed();"), ('allpnt', "c.v=c.v.map(p=>[p[0]+2/1.5,p[1],p[2]]);dirty(c);changed();"),
                ('pnt7.x', "c.v[7]=[c.v[7][0]+2,c.v[7][1],c.v[7][2]];dirty(c);changed();"), ('pnt7.y', "c.v[7]=[c.v[7][0],c.v[7][1]+2,c.v[7][2]];dirty(c);changed();"),
                ('pnt0.xyz', "c.v[0]=c.v[0].map(x=>x-4/3);dirty(c);changed();"), ('scalex.global', "c.v=c.v.map(p=>[p[0]*2,p[1],p[2]]);dirty(c);changed();")]:
    C('m63.cage.' + tag, CAGE + js + "return {v:ev(o)}", chk_geo(' sphere:', 'sphere'))
for tag, meas in [('m10moved', "c.v[7]=[4.557,3.5217,7.3854];"), ('m10scaled', "c.v=[[-8,-4,-8],[4,-4,-4],[-8,4,-8],[4,4,-4],[-4,-4,4],[8,-4,8],[-4,4,4],[8,4,8]];")]:
    C('m63.cage.' + tag, CAGE + meas + "dirty(c);changed();return {v:ev(o)}", lambda line, r: (False, 'ours: %s' % r) if err(r) else cmp_pts(pts51(line, ' sphere:'), r['v'], 'sphere (cage set to the printed points)'))
for tag in ['falloff.default', 'strength2', 'falloff3']:
    C('m63.cage.grid.' + tag, "const g=H27.P('Grid','polymsh');g.v=[];for(const x of [-4,-2,0,2,4])for(const z of [-4,-2,0,2,4])g.v.push([x,0,z]);g.f=[];for(let i=0;i<4;i++)for(let j=0;j<4;j++)g.f.push([i*5+j,(i+1)*5+j,(i+1)*5+j+1,i*5+j+1]);dirty(g);" + "H27.P('Cube','polymsh');H27.sc('cube',1.25,1.25,1.25);H27.pick('grid','cube');H27.menu('Modify > Deform','by Cage');const o=H27.by('grid'),c=H27.by('cube');"
      "c.v[7]=[c.v[7][0],c.v[7][1]+1.6,c.v[7][2]];dirty(c);changed();return {v:ev(o)}", lambda line, r: (False, 'ours: %s' % r) if err(r) else cmp_pts(pts51(line, ' grid:'), r['v'], 'grid'))
# ---------------------------------------------------------------- 4. Unique UVs (polymesh): the object rebuilt from its printed points / polygons
def chk_uuv(line, r):
    if err(r): return False, 'ours: %s' % r
    U = [nums(x) for x in line.split('uvall63[', 1)[1].split('=', 1)[1].split(' ')[0].split(';') if x]; O = r.get('uv')
    if not O: return False, 'UVs: AfterImage computes none (%d measured)' % len(U)
    return cmp_pts([u + [0] for u in U], [list(o[:2]) + [0] for o in O], 'UVs')
for tag in [k for k in L26 if k.startswith('m63.uuv.')]:
    Lx = L26[tag]; P = pts(Lx.split('P=', 1)[1].split(' F=')[0]); F = [[int(x) for x in q.split(',') if x] for q in Lx.split('polys63[', 1)[1].split(']')[0].split(';') if q]
    if len(P) >= 100: NA[tag] = 'object has %d points; GEO prints 100 at most, so it cannot be rebuilt exactly here' % len(P); continue
    C(tag, "const o=add({kind:'polymsh',name:'grid',v:%s,f:%s});dirty(o);H27.pick('grid');act('Get > Property > Texture Projection','Unique UVs (polymesh)');"
      "const c=(o.clusters||[]).find(q=>q.name==='Texture_Coordinates_AUTO');return {uv:c&&c.uv41?c.uv41.Texture_Projection:null}" % (json.dumps(P), json.dumps(F)), chk_uuv)
