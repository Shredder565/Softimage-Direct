# Batch 10 (workspace a10t): Model ledger UNMEASURED-BUILT entries + DIFFERENT follow-ups

Files
- `next_tests_10.py`: the tests. Exec it with `T` and `HELP` in the namespace (as `/home/claude/probe/gen9.py` does). It adds 13 helpers, all ending in `10` (OPOF10 PARAMS10 SRF10 TRIM10 UV10 CLS10 MAT10 KEYS10 SEL10 SUM10 MODEL10 CONST10 GENTRY10). Run on its own (`python3 next_tests_10.py`), it writes `tests10.txt` / `helpers10.txt` using `golden/helpers9.txt` as the base.
- `check10.py`: does the same exec as gen9.py. It then checks test count, duplicate names, helper redefinitions (against helpers8 and helpers9), the per-test rules (NewScene first, On Error, ERRS end, no `Dim t` or Dim of a helper name, no forbidden commands) and that If/End If and For/Next counts match. Last run: 265 tests, 0 duplicates, 0 redefinitions, 0 rule problems.
- Helpers used from helpers9 (all of them are also in helpers8): R GEO PARAMS POS LPOS ERRS LASTOBJ SWEEP OPSET JOINT RUN27 NEWGEO27 SCN27 SELN27 KIDS27 CRV27 HIST27 HARD27 EDG CURVE3 LINE3 POLY7.

Test count by group (prefix `m10.`): compname 19, model 10, mat 23, crv 13, gen 20, skel 14, text 2, comp 2, crvmod 19, srfmod 13, poly 9, deform 5, edit 2, crease 28, tmap 10, proj 29, assemble 4, foursided 8, weld 7, raisedeg 8, intersect 7, zsrf 5, zcrv 3, zprim 2, zskel 3. Total 265.

Design notes
- In results7b, the whole line was lost when any part of a long concatenation failed: every srfmod.* line came back as `[end failed: Type mismatch]` because `ops(0)` was not an object. Here, each printed piece is its own statement. The operator is found by OPOF10: the returned collection if there is one, otherwise the newest non-marker operator in the construction history.
- For refused generators, GENTRY10 tries several connection-set forms in order and stops at the first one that creates an object. The line records each form it tried (`try(form)` plus the error). The forms: comma = one port group of several inputs, `;` = separate port groups, and `bndry[]` / `isolineu[]` / `knotcrvu[]` component names, which were found as strings in the Softimage 2015 binaries (converter.dll / sicoresdk.dll). The `compname.*` tests only select each candidate string and print what Softimage resolved it to. They show which component syntax is valid.
- Group `z*` runs last: isoline / isopnt input forms (an isopnt input crashed InsertNurbsCrvKnot in batch 7b), CrvShift, StandIn / GeoShader by command name, and the rig scripts CreateSpine / MakeTail / StoreAction, whose arguments come from DSScripts/rigs.vbs and action.vbs and are not certain.
- No test runs ContinuityManager, InsertNurbsCrvKnot, Instantiate, a tool or a pick session. RUN27 (a command by name) is used only for these: preset models (`Get Man` etc.; the same kind of command was measured without trouble in results7b), shader commands (`Phong Shader` etc.; they apply to the selection), `Assemble Surface Mesh` (measured in results7b), and the StandIn / GeoShader fallbacks in group z.

## Ledger entry -> tests (UNMEASURED-BUILT, 123 entries)

| # | entry | tests |
|---|---|---|
| 59 | Stand-in | zprim.StandIn |
| 60 | Geometry Shader Primitive | zprim.GeoShader |
| 85 / 86 | Body Man / Woman | model.Man, model.Woman |
| 89 | Character Man | model.ManCharacter |
| 90-96 | Mesh Bull / Car / Fish / Horse / Lizard / Male / T.rex | model.Bull, model.Car, model.Fish, model.Horse, model.Lizard, model.Male, model.Trex |
| 97 | Assign Material | mat.Assign |
| 98 | UnAssign Material | mat.UnAssign |
| 99 | Make Material Local | mat.MakeLocal.shared, mat.MakeLocal.scene |
| 100-117 | Phong ... Toon Paint Rounded | mat.Phong, mat.Lambert, mat.Blinn, mat.CookTorrance, mat.Strauss, mat.Anisotropic, mat.Constant, mat.ICEParticleVolume, mat.AmbientOcclusion, mat.Architectural, mat.CarPaint, mat.ToonHost, mat.ToonPaint, mat.ToonPaintAmbient, mat.ToonPaintandHost, mat.ToonPaintHighlight, mat.ToonPaintRimlight, mat.ToonPaintRounded (+ mat.Phong.ApplyShader, explicit form) |
| 173 | Draw Cubic by Bezier-Knot Points | crv.MakeKnotsBezier.interior, crv.MakeKnotsBezier.all, crv.KnotPointsCubic. These cover the scripted result only: SICreateCurve(.., 3, 2) was refused, so they build a cubic and make its knots Bezier |
| 179 | Extract from Surface | crv.ExtractFromSurface.{isolineu, isolinev, knotcrvu, knotcrvv, bndry0, bndry1}; compname.* |
| 185 | Curve Merge | crv.Merge.{comma, gap, three} |
| 187 / 203 | Curve Net (Nurbs / Mesh) | gen.CurveNet.{Nurbs,Mesh}.{groups, curved} |
| 192 / 208 | Loft (Nurbs / Mesh) | gen.Loft.{Nurbs,Mesh}.{comma, two} |
| 195 / 211 | Blend (Nurbs / Mesh) | gen.Blend.{Nurbs,Mesh}.bndry, gen.Blend.Mesh.meshgrids |
| 198 | Surface Merge | gen.SurfaceMerge.comma |
| 201 | Snap Boundary | gen.SnapBoundary.{objects, bndry} (ApplyOp "SnapFace", the operator DSScripts' ApplySnapFaceOp applies) |
| 215 | Extract Polygons (delete) | gen.ExtractPolygons.{cmd, cmd.delete} |
| 217 | Mesh Merge | gen.MeshMerge.{comma, touching} |
| 225 | Chain Preferred Axis | skel.ChainPreferredAxis.{bone1, root} |
| 227 | Break Chain at Bone | skel.BreakChainAtBone.{bone1, selected} |
| 231 | Reset Bone to Preferred Rotation | skel.ResetBoneToPreferredRotation.{selected, collection} |
| 232 | Align Root to First Bone | skel.AlignRootToFirstBone.{slanted, movedroot} (results7b's chain was already aligned, so nothing changed) |
| 233 | Key All Bone Rotations | skel.KeyAllBoneRotations.{eff, root}: prints the keys (results7b printed transforms only) |
| 234 | Create Chain from Curve | skel.CreateChainFromCurve.{arc5, arc3cns} (3 arguments, as in DSScripts/chains.vbs) |
| 235 | Create Spine | zskel.CreateSpine |
| 236 | Create Tail | zskel.MakeTail |
| 239 / 240 | Store / Apply Skeleton Pose | zskel.StoreApplySkeletonPose |
| 242 | Remove Neutral Pose | skel.RemoveNeutralPose.{srt, srt.nokeep} |
| 249 / 250 | Text Planar / Solid Mesh | text.PlanarMesh, text.SolidMesh (text curves through CurveListToPlanar/SolidMeshForText) |
| 271 | Attach/Detach Volume Deform | comp.AttachVolumeDeform.{propvolume.points, volumedeform.reversed} |
| 282-284, 286, 287 | Align Bezier Handles (3 modes), Make Bezier-Knots Corners, Make Knot Segments Linear | crvmod.AlignBezier.mode0 ... mode6, crvmod.AlignBezier.mode0.knot3, crvmod.AlignBezier.constants (gives the siCurveKnot* constant values, so each mode can be matched to its menu entry) |
| 285 | Make Knots Bezier | crv.MakeKnotsBezier.* |
| 288 | Make Knots Non-Bezier | crv.MakeKnotsNonBezier |
| 291 | Curve Inverse | crvmod.Inverse.{arc, cubic} (preset CrvInverse) |
| 292 | Curve Open/Close | crvmod.OpenClose.{cubic, circle, line} |
| 293 | Shift U | zcrv.ShiftU.{isopnt, knot, object} |
| 296 | Curve Reparameterize | crvmod.Reparameterize.uneven |
| 297 | Set Knots Multiplicity | crvmod.SetKnotsMultiplicity.arc.{m2, m3} (command SetCurveKnotMultiplicity) |
| 298 | Curve Stitch | crvmod.Stitch.{arcs, bndry} |
| 299 | Insert Knot Curve (surface) | zsrf.InsertKnotCurve.{isolineu, isolinev} |
| 300 | Remove Knot (surface) | srfmod.RemoveKnot.{knotcrvu, knotcrvv} |
| 302 | Surface Open/Close | srfmod.OpenClose.{grid, cylinder} |
| 306 | Surface Reparameterize | srfmod.Reparameterize.moved |
| 307 | Extend to Curve | srfmod.ExtendToCurve.{bndry, object}, zsrf.ExtendToCurve.knotcrvu |
| 308 | Surface Stitch | srfmod.Stitch.{objects, bndry} |
| 309 | Snip | zsrf.Snip.{isolineu, isolinev} |
| 310 | Trim by Projection | srfmod.TrimByProjection.{rotated.above, flat.above, flat.on} (prints the trim curves: a trim moves no points) |
| 311 | Delete Trim | srfmod.DeleteTrim.flat |
| 312 | Add/Edit Polygon Tool | poly.AddPolygon.points, poly.CreatePolygon.cube (operators only; the tool path cannot be scripted) |
| 313 | Add Edge Tool | poly.AddEdge.edges (operator only) |
| 345 | Turn Polygon Internal Edges | poly.TurnPolygonInternalEdges.{topo.poly, applyop.poly, topo.edges} |
| 357 | Bridge Boundary Points/Edges | poly.BridgeBoundary.{points, edges, twosets} |
| 359 | Deform by Cage | deform.byCage.{movedpoint, scaledcage} (results7b never moved the cage, so nothing changed) |
| 370 | Footprints | deform.Footprints.feet |
| 376 | Deform by Wave | deform.Wave.{frames, moved} (frames 1 / 10 / 25) |
| 394 | Cut | edit.CutPaste |
| 395 / 396 | Copy / Paste | edit.CopyPaste, edit.CutPaste |

## Follow-ups for DIFFERENT entries (and others whose measurement did not settle the rule)

| entry | what was missing | tests |
|---|---|---|
| 275 Set Edge/Vertex Crease Value (+ Local Subdivision) | results8 has level 2 only | crease.{edge.0_1, pnt.0}.v{0p5,1,2}.lvl{1,2,3}; crease.{edge.0_1, pnt.0}.v{0p25,0p75,1p5}.lvl1; crease.cube.edge0.{v0p5,v1}.lvl1, crease.grid.edge60.v1.lvl1, crease.grid.pnt40.v0p5.lvl1 |
| 134-143 Texture Map | map name numbers _1 _2 _4 _5 _6 _8 | tmap.constants (numeric siTxt* values), tmap.{PlanarXZ, PlanarYZ, Spherical, Spatial, Cubic, UniqueUV, Lollipop, Cylindrical}.cube, tmap.twice.cube |
| 119-133 Texture Projection / support placement | support at -1,2,-3 after the cylinder's points were moved 1,2,3; off-centre placement rule | proj.place.cube.{px3,py2,pzm5,p123}.{PlanarXY,Cylindrical,Spherical,Cubic,Spatial} (moved points, support transform, UVs); proj.place.cylinder.p123.{PlanarXY,Cylindrical,Spherical,UV} (prints the moved points); proj.place.cube.{objscale.Cylindrical, objrot.PlanarXY, pntscale.PlanarXY, pntscale.Cylindrical, pntrot.Spherical} |
| 199 Assemble | knot vectors of the joined surface | assemble.{gap2, touching, corner, vgap} |
| 191 / 207 Four-Sided | only straight borders measured | foursided.{Mesh,Nurbs}.{curved, bulge3d, dense, reversed} (+ settings sweep on Mesh.curved) |
| 319 Weld Point Tool | only 2 points measured | weld.cube.{p012, p0123, p07, p0167}, weld.grid.{p012, p40_41_49_50, p0_80} |
| 295 Raise Degree | only degree 1 to 3 measured | raisedeg.{arc, arc.d4, arc.d5, circle, cubic4, deg2, deg1.d2, deg1.d5} |
| 184 Intersect Surfaces | flat cut only (plus one sphere x grid) | intersect.{sphere.gridy1, sphere.gridvertical, sphere.grid45, cylinder.grid, sphere.sphere, torus.grid, grid.sphere.order} |
| 190 / 206 Extrusion - 2 Profiles | inputs not accepted in results7b | gen.Extrusion2Profiles.{Nurbs,Mesh}.forms |

## Entries still untestable from a script (31)

| # | entry | why |
|---|---|---|
| 74 | Associate Light | The menu command starts a pick session. The scripted arguments of LightAssociate are unknown, and a call with missing arguments could start the same pick and stall the batch. |
| 75 | Light Rig from Image | Needs an image file and a wizard dialog. |
| 176 | Sketch | Freehand drawing tool; there is no scripted equivalent. |
| 200 | Continuity Manager | Opened an interactive pick and stalled batch 7b; excluded by rule. |
| 221 / 222 | 2D / 3D Chain tools | Drawing tools. Their scripted equivalents (Create2D/3DSkeleton, AppendBone) are already MATCHED. |
| 226 | Add Bone to Chain | Interactive tool (AppendBone already MATCHED). |
| 228 | Move Joint/Branch | Interactive translate tool. |
| 237 | Create Control Splines | MakeControlSplines takes a FromUI flag that opens its dialog, and its other arguments are not certain. |
| 247 | New Empty Referenced Model | Needs a model file path and may open a file browser. |
| 251 / 252 / 253 / 266 / 267 / 276 | Move Point, Tweak Component, Tweak User Normals, View Plane Proportional / Pivot Transform, Tweak Curve | Interactive tools. The component transforms they perform are already covered by compare20 xformcomp.*. |
| 259 | Set User Normals > Set Value... | Opens a dialog for the value. |
| 289 | Insert Bezier-Knot | Runs InsertNurbsCrvKnot, which crashed Softimage in batch 7b; excluded by rule. |
| 290 | Insert Knot | Same operator: crashed. |
| 316 | Knife Tool | Interactive. Its operator SlicePolygons was measured in results.txt (topo.SlicePolygons.*). |
| 317 / 318 | Split Edge / Split Polygon tools | Interactive. Their operators are MATCHED by script (cmp12). |
| 381-388 | Update Referenced Model, Set Resolution (Offloaded / 1st / 2nd / 3rd), Make Referenced Model Local, Commit To Reference, Add Empty Delta | Need a referenced model, which means an external .emdl file on the user's PC. They change no geometry, selection or transform in a test scene. |
| 393 | Repeat | Repeats the last command typed in the UI; there is no scripted form. |

Partly covered: 312 Add/Edit Polygon Tool and 313 Add Edge Tool (operator only, not the tool path); 173 Draw Cubic by Bezier-Knot Points (the resulting curve shape, not the drawing tool).

Low-confidence argument forms (an error here only costs that line): ExtractFromComponents with a delete flag, RemoveNeutralPose(.., siSRT, keep), StoreAction(.., type 2, ..), CreateSpine, MakeTail, PolygonAdd on points, the Footprints `feet` port assignment, GetPrim "StandIn" / "GeoShader".
