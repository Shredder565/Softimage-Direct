# Softimage tests that would settle what round 22 (workspace a22, engine22.js) could not pin down from the measurements:
# Bevel Components distance types / units / rounding profile / junction tessellation / miter, Dice Polygons grid size, Polygon Reduction cache type.
# Style of /home/claude/probe/gen.py and gen3.py: one T(name, body) per test; uses HELP's helpers GEO, PARAMS, R, POS. Paste after the existing
# tests in gen.py / gen3.py (before the lines that write tests.txt / helpers.txt) and append NT_HELP to HELP:
#     exec(open('/home/claude/work/a22/next_tests.py').read()); HELP += NT_HELP
# Every test builds a fresh scene and a FRESH operator, and changes settings on that operator only, so no result depends on an earlier test
# (the toposweep.* results did: Dice and Polygon Reduction kept state from earlier settings of the same sweep).
NT_HELP = r'''
Function PSET(o, nm, v)
  Dim n
  On Error Resume Next
  For Each n In o.Primitives
    n.Parameters(nm).Value = v
    Err.Clear
  Next
  For Each n In o.ActivePrimitive.ConstructionHistory
    n.Parameters(nm).Value = v
    Err.Clear
  Next
End Function
Function OPSET(op, nm, v)
  On Error Resume Next
  op.Parameters(nm).Value = v
  If Err.Number <> 0 Then OPSET = " [set " & nm & " failed]" Else OPSET = ""
  Err.Clear
End Function
'''
# --------------------------------------------------------------- helpers to write the VBScript bodies
def _topo(base, target, op, settings, size=None, extra_prim=None, read=True):
    """fresh scene, primitive (optionally resized), ApplyTopoOp, then each (name, value) set in order; returns GEO and the op's settings"""
    s = '  NewScene , False\n  Dim o, ops, s\n  Set o = CreatePrim("%s", "MeshSurface")\n' % base
    if size:
        for k, v in size: s += '  PSET o, "%s", %s\n' % (k, v)
    s += '  Set ops = ApplyTopoOp("%s", "%s")\n  s = ""\n' % (op, target)
    for k, v in settings: s += '  s = s & OPSET(ops(0), "%s", %s)\n' % (k, v)
    s += '  T = s & " " & GEO(o)' + (' & PARAMS(ops(0))' if read else '') + '\n'
    return s
BV = 'BevelComponent'
# --------------------------------------------------------------- 1. Bevel Distance Type (0, 1, 2) against Distance and size
# Ours: type 2 cuts d^1.5 along each polygon (d = type-1 distance = Distance x nearby edge length / 8). The other reading (d x 0.707 at 90 degrees,
# d x 0.25 flat) is scale-free: the resized cube / grid tells them apart. Type 0 is not measured at all.
for base, tgt, size, tag in [("Cube", "cube.edge[0]", None, "cube8"), ("Cube", "cube.edge[0]", [("length", 4)], "cube4"), ("Cube", "cube.edge[0]", [("length", 16)], "cube16"),
                             ("Grid", "grid.edge[0]", None, "grid8"), ("Grid", "grid.edge[0]", [("ulength", 16), ("vlength", 16)], "grid16"),
                             ("Grid", "grid.poly[0]", None, "gridcell"), ("Octahedron", "octahedron.edge[0]", None, "octa"), ("Sphere", "sphere.edge[0]", None, "sphere"),
                             ("Cylinder", "cylinder.edge[0]", None, "cyl")]:
    for dt in (0, 1, 2):
        for ratio in (0.25, 0.5, 1):
            T(f"bevel22.dtype{dt}.{tag}.r{ratio}", _topo(base, tgt, BV, [("distancetype", dt), ("ratio", ratio)], size))
# --------------------------------------------------------------- 2. Bevel Units (0, 1, 2)
# Measured: units 2 leaves an edge / polygon bevel undone and halves a point bevel. Which value is "SI units" and what 0 does are not known.
for base, tgt, size, tag in [("Cube", "cube.edge[0]", None, "cubeedge"), ("Cube", "cube.pnt[0]", None, "cubepnt"), ("Cube", "cube.poly[0]", None, "cubepoly"),
                             ("Cube", "cube.edge[0]", [("length", 4)], "cube4edge"), ("Cube", "cube.pnt[0]", [("length", 4)], "cube4pnt"),
                             ("Grid", "grid.edge[0]", None, "gridedge"), ("Sphere", "sphere.edge[0]", None, "sphereedge"), ("Sphere", "sphere.pnt[0]", None, "spherepnt")]:
    for un in (0, 1, 2):
        for ratio in (0.1, 0.5, 2):
            T(f"bevel22.units{un}.{tag}.r{ratio}", _topo(base, tgt, BV, [("units", un), ("ratio", ratio)], size))
    T(f"bevel22.units2.{tag}.type2", _topo(base, tgt, BV, [("units", 2), ("distancetype", 2)], size))
# --------------------------------------------------------------- 3. Rounding: subdivisions, sharpness, extrapolation (the profile)
# Ours: cubic Bezier A, A + k(C - A), B + k(C - B), B with k = 0.5304 x Sharpness (fits the one measured middle point, 0.3978 of the way to the corner).
# n = 2 and 3 give points at other parameters (cubic vs rational quadratic vs circle); octahedron / cylinder / sphere edges give other corner angles.
for base, tgt, tag in [("Cube", "cube.edge[0]", "cubeedge"), ("Cube", "cube.poly[0]", "cubepoly"), ("Octahedron", "octahedron.edge[0]", "octaedge"),
                       ("Octahedron", "octahedron.poly[0]", "octapoly"), ("Cylinder", "cylinder.edge[0]", "cyledge"), ("Sphere", "sphere.edge[0]", "sphereedge"),
                       ("Grid", "grid.edge[0]", "gridedge")]:
    for n in (1, 2, 3):
        T(f"bevel22.round.{tag}.n{n}", _topo(base, tgt, BV, [("nbsubdivs", n)]))
    for sh in (0, 0.5, 2):
        T(f"bevel22.round.{tag}.n2.sharp{sh}", _topo(base, tgt, BV, [("nbsubdivs", 2), ("tesselatesharpness", sh)]))
    for ex in (-1, 0.5):
        T(f"bevel22.round.{tag}.n2.extra{ex}", _topo(base, tgt, BV, [("nbsubdivs", 2), ("roundingextrapolation", ex)]))
    T(f"bevel22.round.{tag}.n2.extra0.5.tangent", _topo(base, tgt, BV, [("nbsubdivs", 2), ("roundingextrapolation", 0.5), ("tangentroundingextrapolation", "True")]))
    T(f"bevel22.round.{tag}.n1.ratio0.25", _topo(base, tgt, BV, [("nbsubdivs", 1), ("ratio", 0.25)]))
    T(f"bevel22.round.{tag}.n1.dtype2", _topo(base, tgt, BV, [("nbsubdivs", 1), ("distancetype", 2)]))
    T(f"bevel22.round.{tag}.n1.center0.5", _topo(base, tgt, BV, [("nbsubdivs", 1), ("center", 0.5)]))
# --------------------------------------------------------------- 4. Rounding junctions (the grid cell case not reproduced) and miter
# Measured once (grid.poly[0], n = 1): each corner triangle where two bevel strips meet becomes three quads round a middle point; the inner strip ends
# bend. Cells away from the border, two cells, junction settings and the miter combine below.
for tgt, tag in [("grid.poly[0]", "cell0"), ("grid.poly[10]", "cell10"), ("grid.poly[0,1]", "cells01"), ("grid.poly[10,11,19]", "cellsL"), ("grid.edge[0,1]", "edges01")]:
    for n in (1, 2):
        T(f"bevel22.junction.{tag}.n{n}", _topo("Grid", tgt, BV, [("nbsubdivs", n)]))
    T(f"bevel22.junction.{tag}.n1.notess", _topo("Grid", tgt, BV, [("nbsubdivs", 1), ("tesselatejunctions", "False")]))
    T(f"bevel22.junction.{tag}.n1.param1", _topo("Grid", tgt, BV, [("nbsubdivs", 1), ("junctionparaterization", 1)]))
    T(f"bevel22.junction.{tag}.n1.miter", _topo("Grid", tgt, BV, [("nbsubdivs", 1), ("miter", "True")]))
    T(f"bevel22.junction.{tag}.n1.minangle90", _topo("Grid", tgt, BV, [("nbsubdivs", 1), ("minangleforjunctionmitering", 90)]))
    T(f"bevel22.miter.{tag}", _topo("Grid", tgt, BV, [("miter", "True")]))
    T(f"bevel22.miter.{tag}.minangle90", _topo("Grid", tgt, BV, [("minangleforjunctionmitering", 90)]))
for base, tgt, tag in [("Cube", "cube.edge[0,1]", "cubeedges01"), ("Sphere", "sphere.poly[0]", "spherepoly"), ("Cylinder", "cylinder.poly[0]", "cylpoly")]:
    T(f"bevel22.miter.{tag}", _topo(base, tgt, BV, [("miter", "True")]))
    T(f"bevel22.junction.{tag}.n1", _topo(base, tgt, BV, [("nbsubdivs", 1)]))
# --------------------------------------------------------------- 5. Dice Polygons: Grid-like with Grid Size on a fresh operator (with the settings read back)
# Measured inside a sweep only: Grid Size 1 -> 8 parts, then 1.5 -> 10 parts, and still 10 after Grid Size was put back to 1. On a fresh operator:
for base, tgt, tag in [("Cube", "cube", "cubeobj"), ("Cube", "cube.poly[0]", "cubepoly"), ("Grid", "grid", "gridobj")]:
    for g in (0.5, 0.8, 1, 1.5, 2, 3):
        T(f"dice22.{tag}.gridlike.g{g}", _topo(base, tgt, "DicePolygons", [("gridlike", "True"), ("gridsize", g)]))
    T(f"dice22.{tag}.g1.5.then.gridlike", _topo(base, tgt, "DicePolygons", [("gridsize", 1.5), ("gridlike", "True")]))
    T(f"dice22.{tag}.gridsize1.5.only", _topo(base, tgt, "DicePolygons", [("gridsize", 1.5)]))
    T(f"dice22.{tag}.gridlike.g1.5.disconnect", _topo(base, tgt, "DicePolygons", [("gridlike", "True"), ("gridsize", 1.5), ("disconnectedges", "True")]))
    # the sweep's own order, reading geometry AND settings after every change and every put-back
    T(f"dice22.{tag}.sweepreplay", f'''
  NewScene , False
  Dim o, ops, s, x
  Set o = CreatePrim("{base}", "MeshSurface")
  Set ops = ApplyTopoOp("DicePolygons", "{tgt}")
  Set x = ops(0)
  s = PARAMS(x)
  x.Parameters("gridlike").Value = True
  s = s & " <<gridlike=True>> " & GEO(o) & PARAMS(x)
  x.Parameters("gridlike").Value = False
  s = s & " <<back gridlike=False>> " & GEO(o) & PARAMS(x)
  x.Parameters("gridsize").Value = 1.5
  s = s & " <<gridsize=1.5>> " & GEO(o) & PARAMS(x)
  x.Parameters("gridsize").Value = 1
  s = s & " <<back gridsize=1>> " & GEO(o) & PARAMS(x)
  T = s
''')
# --------------------------------------------------------------- 6. Polygon Reduction: Cache Type on a fresh operator, and what refreshes it
# Measured inside a sweep: cachetype 2 -> empty mesh; after putting it back to 1 the operator stayed empty (Use LOD on still worked).
for base in ("Cube", "Grid", "Sphere"):
    lo = base.lower()
    for ct in (0, 1, 2):
        for ratio in (0, 50):
            T(f"reduce22.{base}.cachetype{ct}.r{ratio}", _topo(base, lo, "PolygonReduction", [("ratio", ratio), ("cachetype", ct)]))
    T(f"reduce22.{base}.cache.history", f'''
  NewScene , False
  Dim o, ops, s, x
  Set o = CreatePrim("{base}", "MeshSurface")
  Set ops = ApplyTopoOp("PolygonReduction", "{lo}")
  Set x = ops(0)
  s = GEO(o) & PARAMS(x)
  x.Parameters("cachetype").Value = 2
  s = s & " <<cachetype=2>> " & GEO(o) & PARAMS(x)
  x.Parameters("cachetype").Value = 1
  s = s & " <<back cachetype=1>> " & GEO(o) & PARAMS(x)
  x.Parameters("ratio").Value = 25
  s = s & " <<ratio=25>> " & GEO(o)
  x.Parameters("ratio").Value = 50
  s = s & " <<ratio=50>> " & GEO(o)
  x.Parameters("uselod").Value = True
  s = s & " <<uselod=True>> " & GEO(o)
  x.Parameters("uselod").Value = False
  s = s & " <<uselod=False>> " & GEO(o)
  x.Parameters("cachetype").Value = 0
  s = s & " <<cachetype=0>> " & GEO(o)
  x.Parameters("cachetype").Value = 1
  s = s & " <<cachetype=1 again>> " & GEO(o)
  x.Parameters("preserveboundaries").Value = False
  s = s & " <<preserveboundaries=False>> " & GEO(o)
  T = s
''')
    T(f"reduce22.{base}.uselod.cachetype2", _topo(base, lo, "PolygonReduction", [("cachetype", 2), ("uselod", "True")]))
    # Use LOD: which ratio the LOD output uses (the grid's 8 points with non-midpoint positions suggest a stage-by-stage reduction)
    for lr, mr in ((50, 90), (50, 60), (25, 90), (75, 90)):
        T(f"reduce22.{base}.uselod.lodratio{lr}.min{mr}", _topo(base, lo, "PolygonReduction", [("uselod", "True"), ("lodratio", lr), ("lodminratio", mr)]))
