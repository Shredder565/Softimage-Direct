#!/usr/bin/env python3
"""Next Softimage batch for Polygon Reduction (workspace a23). Style of /home/claude/probe/gen3.py.
Writes /home/claude/work/a23/tests_a23.txt and helpers_a23.txt (run them with /home/claude/probe/run.vbs, replacing the file names as gen3.py does).
What each group separates (see the notes at the top of src/engine23.js for the rule as built):
 red23.prim.*     the primitives' point positions to full precision (CStr plus the residual): Softimage's choice among edges of exactly
                  symmetric cost (sphere, torus, icosahedron) follows the last bits of these numbers; with them AfterImage can use the same numbers.
 red23.mesh.*     small hand-built meshes (AddPolygonMesh), every step one point at a time: two quads, a strip, a lifted strip, a flat fan, a pyramid,
                  a closed box with one corner pulled out. Checks: border before inner (flat "free" class ordered by fan area), edge-number tie-break,
                  the pairing of two equal-cost edges, the shared-point pair being put back, the link check.
 red23.jitter.*   sphere / torus / icosahedron / grid with every point moved by a small fixed amount (ties broken): the full quadric order can then be
                  compared step by step, independent of rounding.
 red23.set.*      every setting that the rule reads (or that is not built), each on a fresh operator (the old sweep broke after Cache Type 2), at
                  ratios that really reduce: sharpness ratio, boundaries weight / preserve boundaries, enforce symmetry, symmetry tolerance, ratio
                  method 1 and 2 with nb points / nb triangles, quad line weight, full quad loop collapse, preserve volume, use existing vertex
                  position, metric, cache type, use LOD.
 red23.nosym.*    the three symmetric primitives one point at a time with Enforce Symmetry off (no pairing at all).
"""
import re
src=open('/home/claude/preview-src/golden/gen.py').read()
HELP=re.search(r"HELP = r'''(.*?)'''",src,re.S).group(1).lstrip("\n")
HELP+=r'''
Function FULLP(o)
  Dim a, n, i, k, s, x
  a = o.ActivePrimitive.Geometry.Points.PositionArray
  n = UBound(a, 2) + 1
  s = " FULL="
  For i = 0 To n - 1
    For k = 0 To 2
      x = a(k, i)
      s = s & CStr(x) & "~" & CStr(x - CDbl(CStr(x))) & ","
    Next
    s = s & ";"
  Next
  FULLP = s
End Function
Function STEPS(o, ops, n, kmin)
  Dim s, k
  s = ""
  For k = n - 1 To kmin Step -1
    ops(0).Parameters("ratio").Value = 100 * (1 - (k - 0.5) / n)
    s = s & " <<keep" & k & ">> " & GEO(o)
  Next
  STEPS = s
End Function
Function RATIOS(o, ops)
  Dim s, r
  s = ""
  For Each r In Array(25, 50, 75)
    ops(0).Parameters("ratio").Value = r
    s = s & " <<ratio" & r & ">> " & GEO(o)
  Next
  RATIOS = s
End Function
'''
tests=[]
def T(n,b): tests.append((n,"Function T()\n"+b.strip("\n")+"\nEnd Function\n"))
def vb(nums): return "Array("+",".join(repr(float(x)) if isinstance(x,float) else str(x) for x in nums)+")"
# ---- full-precision primitive positions
for p in ["Sphere","Torus","Icosahedron","Grid","Cube","Octahedron"]:
    T(f"red23.prim.{p}",f'''
  NewScene , False
  Dim o
  Set o = CreatePrim("{p}", "MeshSurface")
  T = FULLP(o)
''')
# ---- hand-built meshes
meshes={
 # two flat quads side by side
 "twoquads":([0,0,0, 1,0,0, 2,0,0, 0,0,1, 1,0,1, 2,0,1],[4,0,3,4,1, 4,1,4,5,2]),
 # flat strip of 4 quads
 "strip":([0,0,0,1,0,0,2,0,0,3,0,0,4,0,0, 0,0,1,1,0,1,2,0,1,3,0,1,4,0,1],[4,0,5,6,1, 4,1,6,7,2, 4,2,7,8,3, 4,3,8,9,4]),
 # same strip, point 7 lifted
 "strip.lift":([0,0,0,1,0,0,2,0,0,3,0,0,4,0,0, 0,0,1,1,0,1,2,0.5,1,3,0,1,4,0,1],[4,0,5,6,1, 4,1,6,7,2, 4,2,7,8,3, 4,3,8,9,4]),
 # flat fan of 6 triangles around a centre (hexagon)
 "fan":([0,0,0, 2,0,0, 1,0,1.732, -1,0,1.732, -2,0,0, -1,0,-1.732, 1,0,-1.732],[3,0,1,2, 3,0,2,3, 3,0,3,4, 3,0,4,5, 3,0,5,6, 3,0,6,1]),
 # same fan with the centre lifted (a low pyramid with an open base)
 "fan.lift":([0,1,0, 2,0,0, 1,0,1.732, -1,0,1.732, -2,0,0, -1,0,-1.732, 1,0,-1.732],[3,0,1,2, 3,0,2,3, 3,0,3,4, 3,0,4,5, 3,0,5,6, 3,0,6,1]),
 # closed square pyramid
 "pyramid":([-1,0,-1, 1,0,-1, 1,0,1, -1,0,1, 0,2,0],[4,0,1,2,3, 3,0,4,1, 3,1,4,2, 3,2,4,3, 3,3,4,0]),
 # closed box with one corner pulled out (no symmetric ties)
 "box.pulled":([-1,-1,-1, 1,-1,-1, -1,1,-1, 1,1,-1, -1,-1,1, 1,-1,1, -1,1,1, 1.6,1.3,1.2],[4,0,2,3,1, 4,0,1,5,4, 4,0,4,6,2, 4,1,3,7,5, 4,2,6,7,3, 4,4,5,7,6]),
 # 3x3 flat grid made by hand (to compare with the primitive's numbering)
 "grid3":([x for j in range(4) for i in range(4) for x in (i,0,j)],[v for j in range(3) for i in range(3) for v in (4,j*4+i,(j+1)*4+i,(j+1)*4+i+1,j*4+i+1)]),
}
for name,(P,F) in meshes.items():
    n=len(P)//3
    T(f"red23.mesh.{name}",f'''
  NewScene , False
  Dim o, ops
  Set o = ActiveSceneRoot.AddPolygonMesh({vb(P)}, {vb(F)}, "m")
  Set ops = ApplyTopoOp("PolygonReduction", "m")
  T = PARAMS(ops(0)) & STEPS(o, ops, {n}, 3)
''')
    T(f"red23.mesh.{name}.nosym",f'''
  NewScene , False
  Dim o, ops
  Set o = ActiveSceneRoot.AddPolygonMesh({vb(P)}, {vb(F)}, "m")
  Set ops = ApplyTopoOp("PolygonReduction", "m")
  ops(0).Parameters("enforcesymmetry").Value = False
  T = STEPS(o, ops, {n}, 3)
''')
# ---- jittered primitives (every point moved by a fixed small amount before the reduction)
for p,n,kmin in [("Sphere",58,30),("Torus",64,40),("Icosahedron",12,4),("Grid",81,50),("Cube",8,4)]:
    T(f"red23.jitter.{p}",f'''
  NewScene , False
  Dim o, ops, i, a, g
  Set o = CreatePrim("{p}", "MeshSurface")
  Set g = o.ActivePrimitive.Geometry
  a = g.Points.PositionArray
  For i = 0 To UBound(a, 2)
    a(0, i) = a(0, i) + 0.013 * ((i * 7) Mod 11)
    a(1, i) = a(1, i) + 0.017 * ((i * 5) Mod 13)
    a(2, i) = a(2, i) + 0.011 * ((i * 3) Mod 7)
  Next
  g.Points.PositionArray = a
  FreezeObj o
  Set ops = ApplyTopoOp("PolygonReduction", "{p.lower()}")
  T = FULLP(o) & STEPS(o, ops, {n}, {kmin})
''')
# ---- enforce symmetry off on the symmetric primitives
for p,n,kmin in [("Sphere",58,30),("Torus",64,48),("Icosahedron",12,4)]:
    T(f"red23.nosym.{p}",f'''
  NewScene , False
  Dim o, ops
  Set o = CreatePrim("{p}", "MeshSurface")
  Set ops = ApplyTopoOp("PolygonReduction", "{p.lower()}")
  ops(0).Parameters("enforcesymmetry").Value = False
  T = STEPS(o, ops, {n}, {kmin})
''')
# ---- settings, each on a fresh operator, at ratios that reduce
SET=[("sharpnessratio",[0,0.25,0.75,1]),("boundariesweight",[0,0.5,1.5,2,3]),("preserveboundaries",["False"]),("enforcesymmetry",["False"]),
     ("symmetrytolerancelevel",[1,3,10]),("quadlineweight",[0.5,1]),("fullquadloopcollapse",["True"]),("preservevolumeamount",[0.5,1]),
     ("useexistingvertexposition",["True"]),("metric",[1,2]),("cachetype",[0,2]),("geomorph",["True"]),("weightmapweight",[0.5]),
     ("uselod",["True"]),("lodminratio",[50]),("wmapmultiplicator",[2])]
for base in ["Grid","Sphere","Cube","Torus"]:
    for s,vals in SET:
        for v in vals:
            extra='  ops(0).Parameters("uselod").Value = True\n' if s=="lodminratio" else ''
            T(f"red23.set.{base}.{s}={v}",f'''
  NewScene , False
  Dim o, ops
  Set o = CreatePrim("{base}", "MeshSurface")
  Set ops = ApplyTopoOp("PolygonReduction", "{base.lower()}")
{extra}  ops(0).Parameters("{s}").Value = {v}
  T = PARAMS(ops(0)) & RATIOS(o, ops)
''')
    for meth,par,vals in [(1,"nbpts",[40,20,6]),(2,"nbtris",[100,60,20])]:
        for v in vals:
            T(f"red23.set.{base}.ratiomethod={meth}.{par}={v}",f'''
  NewScene , False
  Dim o, ops
  Set o = CreatePrim("{base}", "MeshSurface")
  Set ops = ApplyTopoOp("PolygonReduction", "{base.lower()}")
  ops(0).Parameters("ratiomethod").Value = {meth}
  ops(0).Parameters("{par}").Value = {v}
  T = PARAMS(ops(0)) & " " & GEO(o)
''')
if __name__=='__main__':
    open("/home/claude/work/a23/tests_a23.txt","w",newline="\r\n").write("".join(f"'=== {n}\n{b}" for n,b in tests))
    open("/home/claude/work/a23/helpers_a23.txt","w",newline="\r\n").write(HELP)
    import collections
    print(len(tests),collections.Counter('.'.join(n.split('.')[:2]) for n,_ in tests))
