# Case table for compare27.py: every m27 test of softimage-results7b, rebuilt in AfterImage from its VBScript in golden/tests7b.txt.
# Each geometry case: (test, JS body run inside H27.run(()=>{...}) that returns H27.G(object), marker, index)
#   marker: the text in the measured line after which the compared geometry starts ('' = the first geometry of the line)
#   index : which geometry after the marker (0 = first)
# Scenes use H27 (cmp27/h27.js): reset, P(prim), line(LINE3), tr/ro/sc (Translate/Rotate/Scale, relative), pick, comps, menu.
CM = "Create > Curve"; CS = "Create > Surf. Mesh"; CP = "Create > Poly. Mesh"; MC = "Modify > Curve"; MS = "Modify > Surf. Mesh"
MP = "Modify > Poly. Mesh"; MD = "Modify > Deform"; MK = "Create > Skeleton"
CIRC_ARC = "H27.P('Circle','crvlist');H27.P('Arc','crvlist');"
TWO_GRIDS_SIDE = "H27.P('Grid','surfmsh');H27.P('Grid','surfmsh');H27.tr('grid1',10,0,0);"
BOOLSET = "H27.P('Cube','polymsh');H27.P('Sphere','polymsh');H27.tr('sphere',2,2,2);"
def gen(setup, P, L, pick):
    return setup + "H27.pick(%s);const n0=objs.length;H27.menu('%s','%s');return H27.newest(n0)" % (','.join("'%s'" % x for x in pick), P, L)
def mod(setup, P, L, target, comps=None):
    sel = ("H27.comps('%s','%s',%s);" % (target, comps[0], comps[1])) if comps else ("H27.pick('%s');" % target)
    return setup + sel + "H27.menu('%s','%s');return H27.G(H27.by('%s'))" % (P, L, target)

GEO = []
def G(name, js, marker='', idx=0): GEO.append((name, js, marker, idx))

# ---- Create > Curve
G('m27.crv.ExtractSegment', CIRC_ARC + "H27.comps('arc','point',[3,8]);const n0=objs.length;H27.menu('%s','Extract Segment');return H27.newest(n0)" % CM, ' NEW ')
G('m27.crv.ExtractFromEdges', gen("H27.P('Cube','polymsh');H27.comps('cube','edge',[0,1,2]);", CM, 'Extract from Edges', []).replace("H27.pick();", ""), ' NEW ')
G('m27.crv.ExtractFromSubcurves', gen(CIRC_ARC, CM, 'Extract from Subcurves', ['circle']), ' NEW ')
G('m27.crv.FitOnCurve.circle', gen(CIRC_ARC, CM, 'Fit on Curve', ['circle']), ' NEW ')
G('m27.crv.FitOnCurve.arc', gen(CIRC_ARC, CM, 'Fit on Curve', ['arc']), ' NEW ')
G('m27.crv.Blend.case0', gen("H27.line('a',[-4,0,0],[0,0,0]);H27.line('b',[4,2,0],[8,2,0]);", CM, 'Blend', ['a', 'b']), ' NEW ')
G('m27.crv.Blend.case1', gen("H27.line('a',[0,0,0],[4,0,0]);H27.line('b',[8,0,0],[8,4,0]);", CM, 'Blend', ['a', 'b']), ' NEW ')
G('m27.crv.Blend.case2', gen(CIRC_ARC, CM, 'Blend', ['arc', 'circle']), ' NEW ')
G('m27.crv.Blend.case3', gen("H27.P('Arc','crvlist');H27.P('Arc','crvlist');H27.tr('arc1',6,0,0);", CM, 'Blend', ['arc', 'arc1']), ' NEW ')
G('m27.crv.IntersectSurfaces', gen("H27.P('Grid','surfmsh');H27.P('Grid','surfmsh');H27.ro('grid1',90,0,0);", CM, 'Intersect Surfaces', ['grid', 'grid1']), ' NEW ')
G('m27.crv.IntersectSurfaces.sphere', gen("H27.P('Sphere','surfmsh');H27.P('Grid','surfmsh');", CM, 'Intersect Surfaces', ['sphere', 'grid']), ' NEW ')
# ---- Create > Surf. Mesh / Poly. Mesh generators
E2P = CIRC_ARC + "H27.P('Arc','crvlist');H27.tr('arc1',0,0,3);"
G('m27.gen.Extrusion2Profiles.Mesh', gen(E2P, CP, 'Extrusion - 2 Profiles', ['circle', 'arc', 'arc1']), ' NEW ')
G('m27.gen.Extrusion2Profiles.Nurbs', gen(E2P, CS, 'Extrusion - 2 Profiles', ['circle', 'arc', 'arc1']), ' NEW ')
FS = "H27.line('a',[0,0,0],[4,0,0]);H27.line('b',[4,0,0],[4,0,4]);H27.line('c',[4,0,4],[0,0,4]);H27.line('d',[0,0,4],[0,0,0]);"
G('m27.gen.FourSided.Mesh', gen(FS, CP, 'Four-Sided', ['a', 'b', 'c', 'd']), ' NEW ')
G('m27.gen.FourSided.Nurbs', gen(FS, CS, 'Four-Sided', ['a', 'b', 'c', 'd']), ' NEW ')
G('m27.gen.SurfaceFit', gen("H27.P('Grid','surfmsh');", CS, 'Fit', ['grid']), ' NEW ')
G('m27.gen.SurfaceFillet', gen("H27.P('Grid','surfmsh');H27.P('Grid','surfmsh');H27.ro('grid1',90,0,0);", CS, 'Fillet Intersection', ['grid', 'grid1']), ' NEW ')
G('m27.gen.Assemble', gen(TWO_GRIDS_SIDE, CS, 'Assemble', ['grid', 'grid1']), ' NEW ')
for nm in ['Difference', 'Intersect', 'Union']:
    G('m27.gen.Boolean.' + nm, gen(BOOLSET, CP + ' > Boolean', nm, ['cube', 'sphere']), ' NEW ')
for nm, lab in [('keep', 'Extract Polygons (keep)')]:   # .delete: see special27.NA
    G('m27.gen.ExtractPolygons.' + nm, "H27.P('Cube','polymsh');H27.comps('cube','polygon',[0,1]);const n0=objs.length;H27.menu('%s','%s');return H27.newest(n0)" % (CP, lab), ' NEW ')
    G('m27.gen.ExtractPolygons.' + nm + '#source', "H27.P('Cube','polymsh');H27.comps('cube','polygon',[0,1]);H27.menu('%s','%s');return H27.G(H27.by('cube'))" % (CP, lab), ' source: ')
G('m27.gen.MeshSubdivide.cube', gen("H27.P('Cube','polymsh');", CP, 'Subdivision', ['cube']), ' NEW ')
G('m27.gen.MeshSubdivide.grid', gen("H27.P('Grid','polymsh');", CP, 'Subdivision', ['grid']), ' NEW ')
G('m27.gen.CurvesToMesh.circle', gen("H27.P('Circle','crvlist');", CP, 'Curves To Mesh', ['circle']), ' NEW ')
G('m27.gen.CurvesToMesh.square', gen("H27.P('Square','crvlist');", CP, 'Curves To Mesh', ['square']), ' NEW ')
G('m27.gen.CurvesToMesh.hole', gen("H27.P('Circle','crvlist');H27.P('Circle','crvlist');H27.sc('circle1',.5,.5,.5);", CP, 'Curves To Mesh', ['circle', 'circle1']), ' NEW ')
G('m27.gen.CurvesToMesh.arc', gen("H27.P('Arc','crvlist');", CP, 'Curves To Mesh', ['arc']), ' NEW ')
G('m27.gen.NurbsToMesh.grid', gen("H27.P('Grid','surfmsh');", CP, 'Nurbs To Mesh', ['grid']), ' NEW ')
G('m27.gen.NurbsToMesh.sphere', gen("H27.P('Sphere','surfmsh');", CP, 'Nurbs To Mesh', ['sphere']), ' NEW ')
# ---- Modify > Curve
G('m27.crvmod.RemoveKnots', mod("H27.P('Arc','crvlist');", MC, 'Remove Knots', 'arc', ('point', '[3]')))
G('m27.crvmod.OpenClose', mod("H27.P('Arc','crvlist');", MC, 'Open/Close', 'arc'))
G('m27.crvmod.OpenClose.circle', mod("H27.P('Circle','crvlist');", MC, 'Open/Close', 'circle'))
G('m27.crvmod.Clean', mod("H27.P('Arc','crvlist');", MC, 'Clean', 'arc'))
G('m27.crvmod.RaiseDegree', mod("H27.crv('crv',1,[[-4,0,0],[-2,3,0],[0,0,0],[2,-3,0],[4,0,0]]);", MC, 'Raise Degree', 'crv'))
G('m27.crvmod.Reparameterize', mod("H27.P('Arc','crvlist');", MC, 'Reparameterize', 'arc'))
G('m27.crvmod.SetKnotsMultiplicity', mod("H27.P('Arc','crvlist');", MC, 'Set Knots Multiplicity', 'arc', ('point', '[3]')))
# ---- Modify > Surf. Mesh
G('m27.srfmod.InvertNormals', mod("H27.P('Grid','surfmsh');", MS, 'Invert Normals', 'grid'))
G('m27.srfmod.OpenClose', mod("H27.P('Grid','surfmsh');", MS, 'Open/Close', 'grid'))
G('m27.srfmod.ShiftUV', mod("H27.P('Cylinder','surfmsh');", MS, 'Shift UV', 'cylinder'))
G('m27.srfmod.SwapUV', mod("H27.P('Grid','surfmsh');", MS, 'Swap UV', 'grid'))
G('m27.srfmod.Clean', mod("H27.P('Grid','surfmsh');", MS, 'Clean', 'grid'))
G('m27.srfmod.Reparameterize', mod("H27.P('Grid','surfmsh');", MS, 'Reparameterize', 'grid'))
TRIMSET = "H27.P('Grid','surfmsh');H27.P('Circle','crvlist');H27.sc('circle',.5,.5,.5);H27.ro('circle',90,0,0);H27.tr('circle',0,3,0);"
G('m27.srfmod.TrimByProjection', TRIMSET + "H27.pick('grid','circle');H27.menu('%s','Trim by Projection');return H27.G(H27.by('grid'))" % MS)
G('m27.srfmod.DeleteTrim', TRIMSET + "H27.pick('grid','circle');H27.menu('%s','Trim by Projection');return H27.G(H27.by('grid'))" % MS, ' trimmed:')
# ---- Modify > Poly. Mesh
G('m27.poly.AddVertex', "H27.P('Cube','polymsh');run('SplitEdge \"cube.edge[0]\", 0.25');return H27.G(H27.by('cube'))")   # the test's own script command (round 39)
G('m27.poly.WeldPointTool', mod("H27.P('Cube','polymsh');", MP, 'Weld Point Tool', 'cube', ('point', '[0,1]')))
for nm, c in [('poly', 'polygon'), ('edge', 'edge'), ('pnt', 'point')]:
    G('m27.poly.DisconnectComponent.' + nm, mod("H27.P('Cube','polymsh');", MP, 'Disconnect Components', 'cube', (c, '[0]')))
for nm, pr, c, ix in [('Cube.pnt0', 'Cube', 'point', '[0]'), ('Grid.pnt40', 'Grid', 'point', '[40]'), ('Grid.edge', 'Grid', 'edge', '[60,61]'), ('Cube.poly0', 'Cube', 'polygon', '[0]')]:
    G('m27.poly.DissolveClean.' + nm, mod("H27.P('%s','polymsh');" % pr, MP, 'Dissolve and Clean Adjacent Vertices', pr.lower(), (c, ix)))
G('m27.poly.DuplicatePolygons', mod("H27.P('Cube','polymsh');", MP, 'Duplicate Polygons', 'cube', ('polygon', '[0,1]')))
PATH = "H27.P('Cube','polymsh');H27.line('path',[0,4,0],[0,10,3]);setSel([H27.by('cube'),H27.by('path')]);comp='polygon';cs=new Set([2]);"
G('m27.poly.DuplicatePolygonsAlongCurve', PATH + "H27.menu('%s','Duplicate Polygons Along Curve');return H27.G(H27.by('cube'))" % MP)
G('m27.poly.ExtrudeAlongCurve', PATH + "H27.menu('%s','Extrude Along Curve');return H27.G(H27.by('cube'))" % MP)
G('m27.poly.ApplyThickness.grid', mod("H27.P('Grid','polymsh');", MP, 'Apply Thickness', 'grid'))
G('m27.poly.ApplySliceBetweenTwoVertices', mod("H27.P('Cube','polymsh');", MP, 'Apply Slice Between Two Vertices', 'cube', ('point', '[0,3]')))
G('m27.poly.CapHole', "H27.P('Cube','polymsh');H27.comps('cube','polygon',[0]);H27.menu('%s','Delete Components');H27.comps('cube','point',[0]);H27.menu('%s','Cap Hole');return H27.G(H27.by('cube'))" % (MP, MP), ' capped:')
G('m27.poly.CapHole#holed', "H27.P('Cube','polymsh');H27.comps('cube','polygon',[0]);H27.menu('%s','Delete Components');return H27.G(H27.by('cube'))" % MP, ' holed:')
for nm, pr, c in [('Cube.obj', 'Cube', None), ('Cube.poly0', 'Cube', ('polygon', '[0]')), ('Sphere.obj', 'Sphere', None), ('Grid.poly01', 'Grid', ('polygon', '[0,1]'))]:
    G('m27.poly.Triangulate.' + nm, mod("H27.P('%s','polymsh');" % pr, MP, 'Triangulate', pr.lower(), c))
TRI = "H27.P('Grid','polymsh');H27.comps('grid','polygon',[0,1]);H27.menu('%s','Triangulate');" % MP
for nm in ['Difference', 'Intersect', 'Union']:
    G('m27.poly.Boolean.' + nm, BOOLSET + "H27.pick('cube','sphere');H27.menu('%s > Boolean','%s');return H27.G(H27.by('cube'))" % (MP, nm))
G('m27.poly.BridgeBoundaryEdges.grids', mod("H27.P('Grid','polymsh');", MP, 'Weld Boundary Points/Edges', 'grid', ('edge', '[0,1,2,3]')))
G('m27.poly.AddSmoothEdgeLoop', mod("H27.P('Cube','polymsh');", MP, 'Add Smooth Edge Loop Tool', 'cube', ('edge', '[0]')))
G('m27.poly.DeleteComponent.Grid.edge', mod("H27.P('Grid','polymsh');", MP, 'Delete Components', 'grid', ('edge', '[60,61]')))
# ---- Modify > Deform with a second object
SPH = "H27.P('Sphere','polymsh');"
G('m27.deform2.byLattice', SPH + "H27.menu('Get > Primitive','Lattice');const L=sel;L.v[13][1]+=3;dirty(L);H27.pick('sphere',L.name);H27.menu('%s','by Lattice');return H27.G(H27.by('sphere'))" % MD)
G('m27.deform2.byCurve', SPH + "H27.P('Arc','crvlist');H27.pick('sphere','arc');H27.menu('%s','by Curve');return H27.G(H27.by('sphere'))" % MD)
G('m27.deform2.bySurface', SPH + "H27.P('Grid','surfmsh');run('Translate \"grid.pnt[(7,3)]\", 0, 3, 0');H27.pick('sphere','grid');H27.menu('%s','by Surface');return H27.G(H27.by('sphere'))" % MD)
G('m27.deform2.bySpine', SPH + "H27.P('Arc','crvlist');H27.pick('sphere','arc');H27.menu('%s','by Spine');return H27.G(H27.by('sphere'))" % MD)
G('m27.deform2.byCage', SPH + "H27.P('Cube','polymsh');H27.sc('cube',1.5,1.5,1.5);H27.pick('sphere','cube');H27.menu('%s','by Cage');return H27.G(H27.by('sphere'))" % MD)
G('m27.deform2.ShrinkWrap', SPH + "H27.P('Cube','polymsh');H27.sc('cube',.5,.5,.5);H27.pick('sphere','cube');H27.menu('%s','Shrink Wrap');return H27.G(H27.by('sphere'))" % MD)
# the test moved its own null to (0,2,0) BEFORE applying the operator (AfterImage's entry makes its own centre at the points): the sphere stays
G('m27.deform2.ClusterCenter', SPH + "H27.comps('sphere','point',[1,10,11,12]);H27.menu('%s','Cluster Center');return H27.G(H27.by('sphere'))" % MD)
# ---- tests whose measured result is the object unchanged (the comparison still runs: NOCHANGE if ours is unchanged too)
G('m27.poly.AddEdge.pnts', mod("H27.P('Cube','polymsh');", MP, 'Add Edge Tool', 'cube', ('point', '[0,3]')))
G('m27.deform2.byVolume', SPH + "H27.menu('Get > Primitive > Control Object','Volume Deform');const V=sel;V.pos[0]+=3;dirty(V);H27.pick('sphere',V.name);H27.menu('%s','by Volume');return H27.G(H27.by('sphere'))" % MD)
G('m27.deform2.Wave', SPH + "H27.menu('Get > Primitive > Control Object','Wave');const W=sel;H27.pick('sphere',W.name);H27.menu('%s','Wave');return H27.G(H27.by('sphere'))" % MD)
