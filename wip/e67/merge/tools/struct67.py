#!/usr/bin/env python3
"""struct67.py: what engine67's stand-ins take from the Softimage measurements, and nothing else.
Reads golden/softimage-results7b.txt (m27.prim.Model.*, m27.prim.Mesh.SoccerBall) and softimage-results10.txt (m10.model.*), writes tools/struct67.json:
  rigs   : model name, number of new objects, and per object [name, type, parent index (-1 = the model), how the parent was worked out],
           plus ONE box around all object centres. No per-object position, rotation or scaling is written.
  meshes : model name, per mesh its name, the point / polygon counts and its overall box. The printed sample points (P=) are never read.
Parents are NOT printed by the tests. They are worked out here from the listing (parents before children, depth first: an object's parent is the object
before it or one of that object's ancestors) and from whether  parent's global x printed local = printed global:
  'fit'    exactly one candidate fits
  'multi'  several fit (they share one transform); the nearest one is taken
  'order'  none fits (the object has a neutral pose); chain elements: the chain before them; others: rule by name below, and not above the parent that the objects listed after it need - a guess."""
import re, os, json, math
H = os.path.dirname(os.path.abspath(__file__)); G = os.path.join(os.path.dirname(H), 'golden')
def rd(f): return dict(l.rstrip('\n').split('\t', 1) for l in open(os.path.join(G, f)) if '\t' in l)
A, B = rd('softimage-results7b.txt'), rd('softimage-results10.txt')
def R(r):
    a, b, c = (math.radians(x) for x in r); ca, sa, cb, sb, cc, sc = math.cos(a), math.sin(a), math.cos(b), math.sin(b), math.cos(c), math.sin(c)
    return [[cc*cb, cc*sb*sa-sc*ca, cc*sb*ca+sc*sa], [sc*cb, sc*sb*sa+cc*ca, sc*sb*ca-cc*sa], [-sb, cb*sa, cb*ca]]
mv = lambda M, p: [sum(M[i][k]*p[k] for k in range(3)) for i in range(3)]
mm = lambda X, Y: [[sum(X[i][k]*Y[k][j] for k in range(3)) for j in range(3)] for i in range(3)]
def fits(pg, l, g):
    q = mv(R(pg[3:6]), [l[k]*pg[6+k] for k in range(3)])
    if max(abs(q[k]+pg[k]-g[k]) for k in range(3)) > .004: return False
    M, N = mm(R(pg[3:6]), R(l[3:6])), R(g[3:6])
    return max(abs(M[i][j]-N[i][j]) for i in range(3) for j in range(3)) < .003
MODEL = [0]*6+[1]*3
def rig(line):
    n = int(re.search(r'count=(\d+)', line).group(1)) - 4; name = re.search(r'model=(\w+):#model', line).group(1)
    O = [(a, t, [float(x) for x in g.split(',')], [float(x) for x in l.split(',')]) for a, t, g, l in re.findall(r'(\w+):(\S+) \1@([-\d.,]+), local@([-\d.,]+),', line)]
    out = []; par = []; ix = {o[0]: i for i, o in enumerate(O)}; assert len(ix) == len(O)
    for i, (a, t, g, l) in enumerate(O):
        st = []; p = i-1
        while p >= 0: st.append(p); p = par[p]
        st.append(-1); F = [p for p in st if fits(O[p][2] if p >= 0 else MODEL, l, g)]
        if t in ('bone', 'eff'):                # a chain element hangs in its own chain, whatever else happens to fit
            ch = [p for p in st if p >= 0 and O[p][1] in ('root', 'bone')]
            if t == 'bone': F2 = ch[:1]
            else:                                # effector: of the nearest chain in the ancestors that has none yet
                F2 = []
                for p in ch:
                    r = p
                    while O[r][1] != 'root': r = par[r]
                    if not any(O[k][1] == 'eff' and root_of(k, par, O) == r for k in range(i)): F2 = [p, r]; break
            G2 = [p for p in F2 if p in F]
            if G2: par.append(G2[0]); how = 'fit' if len(F) == 1 else 'multi'
            elif F and t == 'eff': par.append(F[0]); how = 'fit' if len(F) == 1 else 'multi'
            else: par.append(F2[-1]); how = 'order'
        elif F:
            q = ahead(i, st, O, True); ok = [p for p in F if q is None or st.index(p) <= st.index(q)]   # a fit that would close a parent needed later is chance
            if ok: par.append(ok[0]); how = 'fit' if len(F) == 1 else 'multi'
            else: par.append(q); how = 'order'
        else:
            p = guess(a, t, st, O); q = ahead(i, st, O)      # the listing goes on under q, so this object cannot have closed q
            if q is not None and st.index(q) < st.index(p): p = q
            par.append(p); how = 'order'
        out.append([a, t, par[i], how])
    c = [o[2][:3] for o in O]
    return dict(model=name, n=n, objs=out, box=[[round(min(p[k] for p in c), 3) for k in range(3)], [round(max(p[k] for p in c), 3) for k in range(3)]])
def ahead(i, st, O, top=False):
    gl = lambda p: O[p][2] if p >= 0 else MODEL
    for j in range(i+1, len(O)):
        if any(fits(O[k][2], O[j][3], O[j][2]) for k in range(i, j)): continue
        for q in (st[::-1] if top else st):
            if fits(gl(q), O[j][3], O[j][2]): return q
        if O[j][1] not in ('bone', 'eff'): continue
    return None
def root_of(k, par, O):
    p = par[k]
    while p >= 0 and O[p][1] != 'root': p = par[p]
    return p
def guess(a, t, st, O):
    """objects in a neutral pose: no parent can be read off. Foot parts under the foot before them, everything else under the nearest body control."""
    want = {'Hip': 'UpperBody', 'Chest': 'UpperBody', 'Head': 'ChestBone|TopVertebra|UpperBody', 'SpineEnd': 'Chest', 'root': 'HipPlate'}.get(a)
    if want:
        for p in st:
            if p >= 0 and re.fullmatch(want, O[p][0]): return p
    m = re.fullmatch(r'(B?(?:Left|Right))(Tip|Roll|Extension)', a)
    if m:
        for p in st:
            if p >= 0 and O[p][0].startswith(m.group(1)): return p
    if re.search(r'Foot$|^UpperBody$', a) or t == 'crvlist' and re.search('UpV', a):
        for p in st:
            if p >= 0 and O[p][0] == 'GlobalSRT': return p
    return next((p for p in st if p == -1 or O[p][1] not in ('eff',)), -1)
rigs = {}
for k, lab in [('SkeletonManBasic', 'Skeleton - Man - Basic'), ('SkeletonManComplete', 'Skeleton - Man - Complete'), ('SkeletonWomanBasic', 'Skeleton - Woman - Basic'),
        ('SkeletonWomanComplete', 'Skeleton - Woman - Complete'), ('BipedBox', 'Biped - Box'), ('BipedSI3DSkeleton', 'Biped - SI|3D Skeleton'),
        ('BipedSkeleton', 'Biped - Skeleton'), ('BipedRig', 'Biped - Rig'), ('QuadrupedRig', 'Quadruped - Rig')]:
    r = rig(A['m27.prim.Model.'+k]); assert r['n'] == len(r['objs'])+1, (k, r['n'], len(r['objs'])); rigs[lab] = r
meshes = {}
for k, lab in [('Man', 'Body - Man'), ('Woman', 'Body - Woman'), ('ManCharacter', 'Character - Man'), ('Bull', 'Mesh - Bull'), ('Car', 'Mesh - Car'), ('Fish', 'Mesh - Fish'),
        ('Horse', 'Mesh - Horse'), ('Lizard', 'Mesh - Lizard'), ('Male', 'Mesh - Male'), ('Trex', 'Mesh - T.rex')]:
    l = B['m10.model.'+k]
    meshes[lab] = dict(model=re.search(r'model10\[(\w+):#model', l).group(1), parts=[dict(name=a, pts=int(p), polys=int(f), box=[[float(x) for x in q.split(',')] for q in b.split(':')])
        for a, p, f, b in re.findall(r'(\w+):polymsh \w+@[-\d.,]+ polymsh pts=(\d+) polys=(\d+) box=(\S+)', l)])
for k, lab in [('FaceMan', 'Face - Man'), ('FaceWoman', 'Face - Woman')]:
    m = re.search(r'count (\d+)->(\d+) model=(\w+):#model', A['m27.prim.Model.'+k]); meshes[lab] = dict(model=m.group(3), n=int(m.group(2))-int(m.group(1)), parts=None)
m = re.search(r'pts=(\d+) polys=(\d+) box=(\S+)', A['m27.prim.Mesh.SoccerBall'])
ball = dict(name='SoccerBall', pts=int(m.group(1)), polys=int(m.group(2)), box=[[float(x) for x in q.split(',')] for q in m.group(3).split(':')])
json.dump(dict(rigs=rigs, meshes=meshes, ball=ball), open(os.path.join(H, 'struct67.json'), 'w'), indent=0)
if __name__ == '__main__':
    from collections import Counter
    for l, r in rigs.items():
        print(l, r['n'], dict(Counter(o[3] for o in r['objs'])), r['box'])
        print('   order:', ', '.join(o[0]+'<'+(r['objs'][o[2]][0] if o[2] >= 0 else 'MODEL') for o in r['objs'] if o[3] == 'order'))
    for l, r in meshes.items(): print(l, r)
