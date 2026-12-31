# What has been checked against the original

Method: Ghidra (headless, in the work area) on copies of the install's DLLs, plus the install's own preset files.
The decompiled text is read to learn what a function does; AfterImage's code is then written or corrected by hand.
Nothing decompiled is copied in. Every function of deformop.dll is decompiled to text for searching (2,735 functions).

## Deformers (deformop.dll, class C3DDeform and its operators)

Shared by all four below, read from the code:
- Each point's position along the chosen axis is taken as a share of the object's bounding box (0 to 100, "% of Length").
- That share is looked up on a profile curve ("Weight"); the result scales the effect.
- A weight map, when connected, multiplies the effect again.

| Operator | What the code does | Factory settings (from the install's .Preset file) | AfterImage |
|---|---|---|---|
| Twist | Turns each point about the axis by Angle x profile (and x a second, radial profile when Vortex is on). Clockwise about +X and +Z, the other way about Y. | Angle 90, axis X, profile rising smoothly from 0 at the low end to 1 at the high end | Matches. Was: 45 degrees, spread evenly from -half to +half, wrong way round on X and Z |
| Taper | Multiplies the enabled coordinates by 1 + Amplitude x profile | Amplitude 0.5, axis X, Y and Z enabled, profile 0 up to the middle then falling smoothly to -1 by 65% | Matches. Was: a straight-line narrowing over the whole length |
| Bulge | Multiplies the enabled coordinates by 1 + Amplitude x profile | Amplitude 1, axis Y, X and Z enabled, profile a smooth bump: 0 at the ends, 1 in the middle | Matches. Was: amplitude 0.5 with a sine bump |
| Shear | Adds Amplitude x profile to the enabled coordinates | Amplitude 1, axis Y, X enabled, profile rising smoothly from 0 to 1 | Matches. Was: a straight-line slant centred on the middle |
| Bend | Only points above the object's centre along the axis move (below it with Bend Bottom). The moving part is wrapped onto an arc of the given Radius, one radian per radius of length, until Angle is used up; beyond that it continues straight. Radius 0 turns the whole moving part as a hinge. Bend Direction turns the bend about the axis. | Angle 90, axis Y, radius 2, direction 0, Bend Bottom off | Matches in form. Was: the whole object wrapped evenly end to end, radius worked out from the length. Not confirmed: which way positive Bend Direction turns (the sign depends on a matrix convention I could not test without running Softimage) |

| Fold | Works about the centre of the object's bounding box, in a frame turned by Direction about the Normal axis. Type 0 creases: each side is lifted by a quarter of Angle, and Distortion does the same across the third direction. Type 1 rolls the object onto a cylinder of radius length / Angle; Distortion curls the third direction too. | Normal Y, Angle 180, Distortion 0, Type 1, Direction 0 | New in AfterImage, written to match. Not confirmed: the sign of Direction, and which of the two remaining axes the fold runs along when Normal is Y or Z (the original keeps that from an earlier state) |
| Push | Each point moves along its own normal by Amplitude (times the weight map's value when one is connected). The normal is made unit length first. If no normal can be had, straight up is used. | Amplitude 0 | Matches (ours already moved points along unit normals; only the starting value was wrong). Weight maps are not supported here |
| Randomize | Correction: the table-of-29 routine first recorded here belongs to Shape Jitter. Randomize runs on the graphics card. From the code: the seed starts the C library's generator and every point, in order, draws four numbers between 0 and 1 (rand / 32767). The program that turns those numbers into a move is a shader whose text is not in the install's files. | X 1, Y 0.5, Z 0, seed 17 | The draw matches: same generator, same order, four numbers per point. The move is assumed to be (number - 0.5) x amplitude on each axis, as Shape Jitter does; it could equally be twice that. One for the screenshot list |
| Shape Jitter | A table of 29 random values from -0.5 to 0.5 is drawn per frame from the seed; each point picks one entry for each of X, Y and Z and moves by entry x amplitude. With Cumulative on, each frame's table is added to the one before. A frequency and a tension setting blend between frames' tables. | In the code's own set-up: seed 17, amplitude X 0.1, cumulative off | Rebuilt this way (was: my own random move of 0.2 per frame). Not confirmed: the exact numbers (the picks come after all the tables in the random stream, and how many tables there are depends on a time value I could not trace); frequency and tension are not built |

| Wave | Needs a separate wave control object. For each point: take its position relative to the wave's centre; measure a distance (within the wave's plane for a circular wave, along one direction for a planar wave, in all directions for a spherical one); look that distance up on the wave's profile curve and multiply by Amplitude; fade it out linearly between two heights above the wave's plane; then move the point along the plane's normal (or along a second axis, or outwards, depending on a mode). | Amplitude and spread 0 in the preset | Read and understood, not built: there is no wave control object here yet, and the travelling of the wave over time was not followed |

| Lattice | The point's place inside the lattice is found per axis (cell number and position within the cell). Each axis is blended in one of two ways, chosen on the lattice object: straight-line between the two nearest lattice points, or as a smooth curve through four of them (uniform cubic B-spline, so a single moved lattice point pulls the surface towards it without the surface reaching it). Outside the lattice, and for the extra points the curve needs at the ends, the row of lattice points is continued in a straight line. | Scope 1, scale mode 1 | Curve blending now built to match and used by default; straight-line stays available. Checked: an untouched lattice changes nothing, a lattice moved bodily moves the object by the same amount, and raising the centre point by 3 lifts the object's centre by 0.889 (straight-line gave 3). Not confirmed: that Curve is the original's starting choice (it is a setting on the lattice object, whose preset I have not decoded), and the starting number of lattice points (3 per axis here). Falloff and scope are not built |
| Smooth | A very large routine (about 1,600 decompiled lines); only its outline was read. Strength is used as a count: its whole part is the number of smoothing passes. Each point's result is then blended from the old position towards the smoothed one by a per-point weight (falloff radius and sharpness, weight map) times (1 + Extrapolation). Options exist to keep borders, hard edges and creases, to limit by normal or curvature, and to use a custom neighbourhood filter. | Strength 1, extrapolation 0, falloff radius 0, sharpness 3, all the keep and limit switches off | Strength now counts passes and starts at 1, Extrapolation added; AfterImage's own Repeat setting is gone. Was: strength as a 0 to 1 blend, 0.5 by default, repeated twice. Not confirmed: what one pass does exactly (taken as: move each point to the average of the points it shares an edge with), and what a fractional Strength does (taken as a final partial pass). Falloff and the keep and limit switches are not built |
| Shrink Wrap | Not read: its routine is the largest in the file (over 12,000 bytes of code). The parameter file gives the Projection choices: Toward Inner Object, Toward Center, Parallel to Axes, Follow Vertex Normals, Closest Vertex, Closest Surface. | Amplitude 1, Projection Toward Inner Object, reverse off | Projection added with four of the six choices (inner object, centre, closest vertex, closest surface), starting on Toward Inner Object as the original does. Was: closest vertex only. Checked: a sphere wrapped onto a cube lands every point on the cube's surface in all four. Built from the settings' names, not from the code. Parallel to Axes, Follow Vertex Normals, Reverse and the two-direction option are not built |
| Deform by Cage | Read in outline. For every cage point the routine builds a frame (three directions and a position, taken from the cage surface at that point), once for the cage at rest and once for the cage now. Each object point is carried from the old frames to the new ones and blended by per-point weights, the same way an envelope works with bones. The weights come from a separate assignment operator (not read). | No settings of its own | Now works this way: turning or moving the cage turns or moves what it holds. Checked: an untouched cage changes nothing, a cage moved by 2 moves the object by exactly 2, and a cage turned 90 degrees turns the object exactly with it (the old method could only slide points). Not confirmed: how the original picks each frame's directions (here: the cage point's normal and the direction to a neighbouring cage point), and the weights (here still my own falloff by distance) |
| Deform by Curve | For each point, its coordinate along the chosen axis is divided by the curve's length to give a place along the curve. The curve is asked for its position, tangent, normal and binormal there. Inside the curve's span the point's axis coordinate is dropped and its other two coordinates are placed in that frame; past the end, the leftover distance continues straight. Extra settings shift, scale and roll the result along the curve (that part was not read). | Axis value 0 in the parameter file; the code's own set-up says Y | Rebuilt to match: distance along the axis is real distance along the curve, starting at the curve's start, with a frame that follows the curve and straight run-off at both ends. Was: the object stretched to fit the whole curve, with no turning of the cross-section. Checked: a straight curve along X leaves the object unchanged; on a quarter circle of radius 10 the point at distance 5 pi lands on the end of the arc and a point 4 further runs straight on. Not confirmed: the starting axis (X used), which way the frame's normal faces (the curve's own normal is used by the original; a steady up-vector frame here), and the translate, scale and roll settings are not built |
Confirmed from the original's property page: Twist starts with "Twist" on and "Vortex" off.

## Factory settings decoded from the install's operator presets

The full list for 45 operators is in `factory.json` (made by `dec.py`). The preset format stores small numbers in a short form; the decoding of those was worked out from examples and a few values may be wrong (marked by eye below where they look odd).

| Preset | Starting values | In AfterImage |
|---|---|---|
| BevelComponent | ratio 0.5 | Not applied yet: the command here uses its own fixed amounts or a different method |
| DicePolygons | planeref 2, merge 1, style 2, tolerance 0.001, nbslicesx 1, nbslicesz 1, gridlike False, disconnectedges False | Matched: one cut across each axis (was two) |
| ExtrudeComponentAxis | length 1.0, inset 0.0, insetlocked False, insetangle 45, x False, y True, z False, frame 1, merge True | Not applied yet: the command here uses its own fixed amounts or a different method |
| ExtrudeComponentNormal | duplicate False, length 1.0, inset 0.0, insetlocked False, subdivs 0, orthogonal True, alongvertex False | Not applied yet: the command here uses its own fixed amounts or a different method |
| InsetPolygons | length 0.0, inset 0.2, insetlocked False, x False, y True, z False, frame 1, merge True, subdivs 0 | Not applied yet: the command here uses its own fixed amounts or a different method |
| OffsetPolygons | offset 0.2 | Matched: 0.2 (was 0.25) |
| MeshSubdivide | SubdivisionDepth 1, SubdivisionRule 0 | Not applied yet: the command here uses its own fixed amounts or a different method |
| SubdivideEdge | subdivisions 2, paralleledgeloop False, connect True | Not applied yet: the command here uses its own fixed amounts or a different method |
| SubdividePolygon | subdivisions 1, subdivtype 0, tile True | Not applied yet: the command here uses its own fixed amounts or a different method |
| PolygonReduction | ratiomethod 0, ratio 50, wmapmultiplicator 1.0, metric 0, geomorph False, quadlineweight 0.0, enforcesymmetry True, usesymmetrymap True, fullquadloopcollapse False | Not applied yet: the command here uses its own fixed amounts or a different method |
| Quadrangulate | polygonanglethreshold 30, testcornerangle True, maxcornerrightangledeviation 45, testquadalignment True, maxalignmentangle 30, projectionplane 3, preservehardedge True | Not applied yet: the command here uses its own fixed amounts or a different method |
| WeldPoints | distance 0.01, usedistance False, collapsedoubleedges True | Not applied yet: the command here uses its own fixed amounts or a different method |
| WeldEdges | distance 1.0, target 0, oppositedirection True, growselection False, bridge False | Not applied yet: the command here uses its own fixed amounts or a different method |
| FilterPoints | distance 0.01, maxnormalangledifference 90, usemaxnormalangledifference False, autogrouptype 0, collapsedoubleedges True, deletedoublepolygons True, borderpointsonly False, usertargetcluster 0 | Matched: 0.01 (was 0.5) |
| MeshMerge | tolerance 0.5, blend False | Not applied yet: the command here uses its own fixed amounts or a different method |
| SymmetrizePolygon | planeoffset 0.0, weld True, weldonlysym False, weldbridge False, welddo90degreescheck False, weldtolerance 0.1 | Not applied yet: the command here uses its own fixed amounts or a different method |
| SplitEdge | ratioedge 50, paralleledgeloop False, connect True | Not applied yet: the command here uses its own fixed amounts or a different method |
| SlicePolygons | sliceplane 0, planeoffset 0.0, planeoffsetbboxpercentage 50, tolerance 0.001, nbslices 1, slicespacing 0.5, slicescoverbbox False, usebbox True, planeposx 0.0 | Not applied yet: the command here uses its own fixed amounts or a different method |
| Smooth | strength 1.0, falloffradius 0.0, falloffsharpness 3, extrapolation 0.0, considernonsmoothedneighbors True, restrictnormalvalue 0, restrictcurvaturevalue 0, preservebordervertices False, meshpreservehardedges False | Not applied yet: the command here uses its own fixed amounts or a different method |
| Relax | strength 20, falloffradius 0.0, falloffsharpness 3, extrapolation 0.0, considernonsmoothedneighbors True, restrictnormalvalue 0, restrictcurvaturevalue 0, preservebordervertices True, meshpreservehardedges False | Not applied yet: the command here uses its own fixed amounts or a different method |
| ShrinkWrap | rev False, ampl 1.0, proj 0, bboxctr False, alongx False, alongy False, alongz False | Not applied yet: the command here uses its own fixed amounts or a different method |
| Lattice | scope 1, sclmode 1 | Not applied yet: the command here uses its own fixed amounts or a different method |
| Wave | ampl 0.0, spread 0.0, Startoffset 33.366667, End -33.366667 | Not applied yet: the command here uses its own fixed amounts or a different method |

Odd-looking and unconfirmed: Relax strength 20 against Smooth strength 1; Wave amplitude and spread both 0.

## Animation: function curves (gk10.dll, class GkStdFCurve)

Read: the evaluation routine, the segment routine, the two handle routines, the automatic-slope routine and the peak test.

| What | What the code does | AfterImage |
|---|---|---|
| A segment between two keys | One of three kinds, stored on the earlier key: constant (holds the earlier value), linear, or a cubic Bezier curve in time and value with one handle on each key | Matches for all three. New keys are cubic, which is the original's usual setting (a preference; not read from the code) |
| Automatic handles | Each handle sits a third of the way to the neighbouring key. The slope at a key is the line from the previous key's value to the next key's value, reduced or set to zero so that neither handle goes above or below those two neighbours. A key that is a peak or a dip gets a flat tangent. | Matches. Was: straight lines between keys. Two keys now give a slow start and a slow stop, as in the original |
| Before the first and after the last key | Four choices: hold the end value, continue along the end slope, repeat the curve, or repeat it with each repeat starting where the last ended | All four now work. Hold is the default. There is no curve editor to pick them in, so they are set from the command line: `SetExtrapolation cycle` (or constant, gradient, relativecycle) on the selected object; `SetInterpolation linear` (or constant, spline) likewise |
| A key with different values on its left and right | Supported by the original (a step at the key) | Not supported |
| Hand-edited handles, locked or broken tangents | Stored per key with flags | Not supported: there is no curve editor here |

Applies to position, rotation and scaling keys. Path animation, shape keys and the mixer still use straight-line blending.

## Where the polygon tools are

Extrude, bevel, inset, weld and the other polygon operators are in `topologyop.dll`, not `mopolymesh.dll` (which holds the mesh
data structures and the subdivision surface code). Both files are analysed and saved in the work area (Ghidra projects `topo` and
`poly`), ready to read; none of their functions has been read yet.

## Extrude, inset, duplicate (from the factory settings, not yet from the code)

The operator's main routine is one function of about 1,200 decompiled lines in `topologyop.dll` (at 18003aad0). Its set-up part
has now been read; the mesh surgery itself is done through calls into the mesh library and has not been followed.

Confirmed from the code: the extrusion is built in (subdivisions + 1) equal steps; each step moves by length / steps along every
enabled axis of the frame, and applies the per-step scale, rotation and translation (each divided evenly over the steps unless the
"per subdivision" switch is on); the inset is a distance, or, in angle mode, tan(angle) x length.

Still from the settings only: What changed in AfterImage comes from the decoded starting values and their documented meaning:

| Setting | Original | AfterImage |
|---|---|---|
| Merge on | Selected polygons that share an edge extrude as one piece with one wall round the outside | Matches. Was: every polygon extruded on its own, with walls between neighbours |
| Along Axis, component frame, Y only, length 1 | The piece moves 1 unit along its own normal | Matches. Was: always straight up the world Y axis |
| Along Normal, length 1 | Each point moves along its own normal | Matches for the points of the piece |
| Inset 0.2 | The outline moves inwards by 0.2 units | Matches. Was: shrunk by a quarter of its size |
| Subdivisions, per-step scale / rotate / translate, skirting, inset angle | Present in the original | Not built |

## Local subdivision, symmetrize, merge (from the factory settings, not yet from the code)

| Command | Original's starting behaviour | AfterImage |
|---|---|---|
| Local Subdivision Refinement | Level 1, rule 0 (Catmull-Clark): polygons become quads and the shape is rounded | Now the standard Catmull-Clark rules, on the whole mesh or on the selected polygons. Was: a flat split with no rounding. Not confirmed: that the original's rule 0 is the textbook rule in every detail (creases, borders); `subdivision.dll` has not been read |
| Symmetrize Polygons | Plane YZ, weld on, weld tolerance 0.1 | Points within 0.1 of the plane are welded onto it; selected polygons only, when some are selected. Was: whole object, exact matches only |
| Merge | Tolerance 0.5, blend off | Border points of different meshes within 0.5 are welded. Was: no welding |

## Bevel Components (from the parameter file and factory settings, not from the code)

The operator has 22 settings; the only one with a stated starting value is Distance 0.5, and rounding subdivisions start at 0, so the
starting behaviour is a plain chamfer. The routine that does the work was not found (the function first taken for it only lists the settings).

| | Original's starting behaviour | AfterImage |
|---|---|---|
| Polygons selected | The outline is cut back by 0.5 on both sides and joined by a flat strip | Matches for a simple corner (checked on a cube: top shrinks by 0.5, the old rim slides 0.5 down the sides). Where several edges lead away from one outline point it slides along their average, which is my own choice. Was: an inset and lift of my own sizes |
| Edges or points selected | Bevelled directly | Not built |
| Rounding, mitering, collision handling, hard-edge marking | Present | Not built |

## Constraints (new; checked against the parameter files, not yet against the code)

The main command panel's Constrain menu was missing altogether. It now carries the original's entries in the original's order (read off the screen, listed in the measurements table).
Select the object, choose the constraint, click the driver.

`kinecns.dll` registers these constraints: Position, Orientation, Scaling, Pose, Direction, Distance, Two Points, Three Points,
N Points, Symmetry, Line, Plane, Curve, Path, Trajectory, Surface, Bounding Volume, Bounding Plane, Object to Cluster, and an
Up Vector that several of them share. Their parameter files were read and six of their presets decoded (`factory-cns.json`); their code was not read.

| Constraint | Original's settings (parameter file) | AfterImage |
|---|---|---|
| Position | Factory: both offsets 0, not affected by orientation or scaling, coupling 1, up vector off | Takes the driver's position; with CnsComp lit keeps the present offset. No attach-point offsets |
| Orientation | Offset X, Y, Z | Takes the driver's rotation; no offset |
| Scaling, Pose | Pose factory: constrain position, orientation and scaling all on, offsets 0 | Matches the starting state; the three switches and offsets are not built |
| Direction | Factory settings (decoded from the constraint's preset): axis to align X (1, 0, 0), target offset 0, up vector off, up axis Y | Matches the starting state: X axis points at the driver, up vector off. X is confirmed. The up vector is now built (the object is rolled about X so its Y leans as far towards world Y as it can); with no property page for constraints it is switched from the command line: `SetUpVector on`. Roll, a separate up-vector object and the target offset are not built |
| Distance | Distance | Holds the distance it had when applied |
| Two Points | Factory: Distance Percentage 50, up vector on (up axis Y), coupling 3 | Sits half-way between the two drivers, X along the line from the first to the second, Y kept up by the up vector. That X runs along the line is assumed |
| Three Points | Factory: U, V and W each 33.33 percent, up vector on | New: sits at the weighted average of the three drivers (their centre at the starting values). Its orientation is not built |
| N Points | none | Sits at the average of the drivers; the original also orients it |
| Symmetry | Plane of Symmetry 2; constrain position, orientation, scaling | New: mirrors the driver across YZ. That plane 2 means YZ is assumed  Read in `kinecns.dll`: the driver's whole transform is reflected through the plane, which agrees with the measured result |
| Bounding Volume | Bounding Type: Outside, Inside, On Surface or Monitor Only (the preset holds 0, undefined, so the real start is set when it is applied); Constrained Shape Type starts on Surface Bounding Box; Threshold 0; a read-only Location reports where the object is | New: the object's centre is kept inside the driver's bounding box (inside its ball when the driver is a sphere). Inside is my choice of start; `SetBoundingType outside` or `on surface` changes it. Only the centre is tested, not the object's own box or surface; Monitor Only and Threshold are not built |
| Bounding Plane | No settings. Read in `kinecns.dll`: a floor. Both bounding boxes are taken in the driver's own space; while the object's box overlaps the driver's box in the driver's X and Z and its underside is below the driver's top, the object is lifted along the driver's Y until it rests on top. A driver with no geometry does nothing | Rebuilt to that rule (was: the object's centre kept above the driver's XZ plane). Confirmed by measurement |
| Line, Plane | Registered inside `kinecns.dll`, but the install refuses to apply either by name and neither is in the Constrain menu | Left out |
| Surface (Param), Object to Cluster, Trajectory, Parent Pose | Not read | Not built |

Constraints here ignore parenting.

## Primitives: factory sizes (decoded from the install's primitive presets, `factory-prim.json`)

| Primitive | Original | AfterImage |
|---|---|---|
| Cube | Length 8 | Was right |
| Sphere | Radius 4 | Was right |
| Grid | 8 by 8 | Was right |
| Torus | Radius 3, section radius 1 | Was right |
| Disc | Inner radius 2, outer radius 4 | Outer was right; inner not checked |
| Circle, Square | Radius 4; length 8 | Were right |
| Cylinder | Radius 1, height 4 | Corrected (radius was 2) |
| Cone | Radius 1, height 4 | Corrected (radius was 2) |
| Tetrahedron, Octahedron, Icosahedron, Dodecahedron | Radius 4 | Corrected (was 3.2) |
| Arc | Radius 4, from 0 to 90 degrees | Corrected (was a half circle) |
| Spiral | Five values (1, 4, 2, 0, 540) whose names were not matched | Not changed |

Not found: the numbers of subdivisions each primitive starts with. They are not in the presets, the parameter files or the scripts. The one
stated value is the mesh primitive node's own default of 8, 8 and 8 (U, V, base), which agrees with AfterImage's sphere (8 by 8) and grid (8 by 8).
The per-primitive values are set in `nodeop.dll`, a 17 MB file not yet analysed. On the list below.

## Measured in the running Softimage (WORK PC, 9 December)

Method: scripts typed into Softimage's own script editor create an object, apply the command at its starting settings and log the
settings and the resulting point positions. The same set-up is then run in AfterImage and the numbers compared to three decimals.

| What | Softimage | AfterImage |
|---|---|---|
| Twist (sphere, defaults) | Twist on, Vortex off, angle 90, axis X; four test points | All four points identical |
| Taper (sphere, defaults) | four test points | All identical |
| Bulge (sphere, defaults) | four test points | Was off by up to 0.06; the profile curve's handles sit at 29.17 and 70.83, not at thirds. Fixed; now identical |
| Shear (sphere, defaults) | four test points; the profile is a straight line | Was using a smooth curve (the preset marks this curve as linear). Fixed; now identical |
| Bend (cube, Direction 20) | two test points | Identical, so the sign of Bend Direction is confirmed |
| Fold (cube, Direction 20) | three test points | Identical, so the fold's axes and the sign of Direction are confirmed |
| Lattice (sphere; centre lattice point raised 3, then another moved 2) | 125 lattice points (4 subdivisions each way), interpolation value 1 on all three axes, size 8; seven measured positions | Lattice now starts 5 by 5 by 5 (was 3 by 3 by 3); all seven positions identical. Curve blending as the starting mode is confirmed |
| Smooth (cube) | Strength 1: corner 4 goes to 2.667; strength 2: 1.778; strength 1.5: 2.222 | Was 1.333 at strength 1. One pass moves each point half-way to the average of its neighbours, not all the way. Fixed; all three identical |
| Randomize (sphere, defaults) | Seed 17, X 1, Y 0.5; largest move 0.477 in X, 0.243 in Y, none in Z | Range confirmed (half the amplitude either way). The individual numbers do not match: the routine that ran is not the one read from the code |
| Primitive subdivisions | Cube 1,1,1 (8 points); Sphere 8,8 (58); Cylinder 8,2, base 2 (42); Cone 8,2, base 2 (26); Torus 8,8 (64); Disc 8,8 (72); Grid 8,8 (81) | Cube, sphere and grid were right. Cylinder, cone, torus and disc rebuilt; point counts now equal |
| Deform by Curve | Axis starts on Y | Was X. Fixed |
| Shrink Wrap | Projection 0, amplitude 1 | As assumed |
| Bounding Volume constraint | Bounding Type starts at 0 (undefined), shape 1 | Now does nothing until a type is set with `SetBoundingType` (it started on Inside before) |
| Symmetry constraint | Plane 2, which the parameter file names "YZ plane (x=0)" | As assumed |
| Extrude Along Axis (one cube polygon; two touching grid polygons) | Cube: 12 points, 10 polygons, the polygon moves 1 along its own normal. Grid: 6 new points and 6 new polygons | Identical counts and movement; touching polygons going as one piece is confirmed |
| Inset Polygons (one cube polygon) | Corners move in by 0.2 | Identical |
| Bevel Components (one cube polygon) | 12 points, 10 polygons; the polygon's corners move in by 0.707 and the old corners slide 0.707 down the sides | Was 0.5. Distance is measured from the old edge to the new flat face, so on a square corner each side is cut back 0.5 x 1.414. Fixed; identical |
| Local Subdivision Refinement (whole cube) | 26 points, 24 polygons; face point (4,0,0), edge point (3,3,0), corner (2.222,2.222,2.222) | Identical: the textbook Catmull-Clark rule is confirmed |
| Keys (two keys; four keys) | Values at seven in-between frames | Identical to four decimals |
| Direction constraint | With no up vector the object takes the shortest turn that points X at the driver | Was a different roll. Fixed; axes identical |
| Two Points constraint | Half-way between the drivers, X along the line from first to second, Y up | Identical |
| Three Points constraint | At the centre; X points to the first driver, Y is the triangle's normal | Orientation added; identical |
| N Points constraint | At the centre, no turning | Identical |
| Distance constraint | The object jumps onto the driver (Distance starts at 0) | Was holding its present distance. Fixed (it still holds it when CnsComp is lit) |
| Symmetry constraint | Position mirrored in X; rotation (rx, ry, rz) becomes (-rx, 180 - ry, -rz) | Rotation was wrong. Fixed; axes identical |
| Push (sphere, amplitude 1) | three test points | Was off by up to 0.09: point normals in the original are the plain average of the surrounding polygons' normals, not weighted by polygon size. Fixed; identical |
| Shrink Wrap (large sphere onto a cube, defaults) | three test points | Identical: "toward inner object" aims at the target's centre |
| Dice Polygons (cube) | 18 points, 16 polygons: cut across X and Z only | Was cutting across Y too. Fixed; identical counts |
| Slice Polygons (cube) | 12 points, 10 polygons: one cut across X at the middle | Identical counts |
| Symmetrize Polygons (whole sphere) | 116 points, 128 polygons: everything is copied across, with no welding on a closed shape | Was welding every point near the plane. Now only open-border points are welded; identical counts |
| Weld Points (two cube points) | 7 points, 6 polygons; the two meet half-way | Identical: 7 points, 6 polygons, at the half-way point |
| Polygon Reduction (sphere, defaults) | 29 points, 43 polygons: Ratio 50 leaves half the points | Point count now matches (29). Rebuilt as edge-by-edge collapsing, cheapest edge first, with flat triangle pairs joined back to quads. Which edges go is not the original's choice: 33 polygons here against 43 |
| Merge (two grids side by side) | Gap 0, 0.2 or 0.4: 153 points, the nine border pairs welded at the half-way point. Gap 0.6: 162 points, nothing welded. Two closed cubes, touching or not: 16 points, nothing welded | Identical rule: only open-border points, within 0.5, meeting half-way |
| Spiral curve | 19 control points in the XY plane from (4,0,0); each is 33.75 degrees further round, 0.125 closer to the centre and 0.0625 further along Z | Was a three-turn spiral rising along Y. Now follows the same rule, drawn through 73 points; the original's smooth curve runs slightly inside its control points, ours passes through them |
| Position, Orientation, Scaling, Pose constraints | The object takes the driver's position, rotation, scaling, or all three | Identical |
| Bounding Volume constraint | Does nothing against an ordinary polygon cube. Against an implicit sphere or cube: Inside pulls the object to the surface along the line to the centre (sphere) or to the nearest point of the box; Outside pushes it out to the surface (sphere) or through the nearest face (cube); On Surface puts it on the surface | Same rules, but here they are applied to any driver (ball for an object named sphere, bounding box otherwise), because there are no implicit objects |
| Bounding Plane constraint | Sphere (radius 4) over an 8 x 8 grid: placed at height -3 or 3 it comes to rest at 4; at 6 it stays; moved sideways so its box no longer overlaps the grid's, it stays at -3; overlapping again at x 7.9 it is back at 4. A null as the driver does nothing | Identical |
| Curve (Path) constraint on an arc | Starts at 0 percent, the curve's start (0,4,0); 25 gives (1.531,3.696,0), 50 (2.828,2.828,0), 100 (4,0,0). Tangent on: rotation Z 0, -45, -90 | Identical positions; rotations within 0.01 degrees |
| Curve (Param) constraint on an arc | U 0, 0.25, 0.5, 1 give the same four points | Identical on the arc. Ours goes by length along the curve, which is only the same thing on evenly drawn curves |
| Constrain menu | Read off the screen: Position, Orientation, Direction / Pose, Distance, Scaling, Symmetry / Curve (Path), Curve (Param), Surface (Param) / 2 Points, 3 Points, N Points / Object to Cluster / Pin Object into Position (Toggle) / Up-Vector, Chain Up Vector, Chain Preferred Axis / Bounding Volume, Bounding Plane / Remove Constraint, Remove All Constraints / Constraint Compensation, Child Transform Compensation / Select Constraining Objects, Select Objects Constrained | Same entries in the same order. Surface (Param), Object to Cluster, Pin Object and the two Chain entries only report that they are not built |
| Shape Jitter | Starts with amplitude 0.1 on each axis, seed 17, frequency 0.1, cumulative off | As built |
| Deform by Curve (cube along an arc, axis Y) | Four test points. The object's X rides on the curve's normal, which points to the inside of the bend; Z rides on normal x tangent | Was using a steady up-direction frame. Fixed, and the curve is now smoothed before measuring along it; all four points within 0.001 |
| Curve primitives | Arc, circle, square and spiral lie in the XY plane. Arc: (0,4,0) round to (4,0,0). Circle: starts at (4,0,0), runs towards -Y. Square: starts at (-4,-4,0), runs towards +Y | Were lying flat in XZ. Arc, circle and square fixed; spiral not changed |

## Still open

1. Randomize: the exact per-point numbers (only the range is settled).
2. Surface (Param), Object to Cluster, Pin Object into Position and the two Chain entries of the Constrain menu: not built.
3. Up-Vector with a picked object, and Remove Constraint by picking the driver, are built but not measured.
4. Polygon reduction: point count matched, the choice of edges is not. Weld and merge: matched.
5. Shape Jitter's exact numbers.
6. Cage.

## Not yet read
Correction to an earlier note: deformop.dll holds many more operators than the six first found (also Randomize, Push, Wave, Lattice, Cage, QStretch, Shape Jitter, deform by curve and by surface, and envelope assignment). Read so far: Bend, Bulge, Taper, Shear, Twist, Fold, Randomize, Push, Wave, Lattice, Deform by Curve, Shape Jitter, Randomize's draw, and Smooth and Cage in outline. Still unread there: Deform by Surface, QStretch (56 settings driven by an object's speed and acceleration) and the cage weight assignment. Also unread: all of mopolymesh.dll, monurbs.dll, kineoper.dll, the tools, animation and render.

## Batch measurements (13 December)

Softimage can run a script file from its command box, so measurements are now taken hundreds at a time. The scripts and raw results are in `golden/`
(`gen.py`, `softimage-results.txt`: 718 tests, 341 with data; `softimage-results2.txt`: 95 tests, 51 with data). Three comparison scripts replay the
same cases in AfterImage and compare every point and polygon:

| Group | Script | Matching on the merged build |
|---|---|---|
| Primitives, deformers, curve-to-surface tools | `compare11.py` | 84 of 88. Not built: Birail, Curve Fillet (the test curves gave degenerate shapes in Softimage) |
| Polygon tools | `cmp12/compare.py` | 195 of 203. Different: Polygon Reduction (6 whole-object cases: point counts match, the choice of edges does not), Quadrangulate on a whole sphere (57 polygons against 56), Symmetrize on a whole sphere (matches only when the sphere carries Softimage's numbering from the measurement file; to be looked at) |
| Constraints, function curves, skeleton rest pose | `compare13.py` | 49 of 49 |

Limits of these matches: curves and NURBS surfaces match on control points only; Noise matches because Softimage's operator moved nothing in the test;
QStretch matches only for an object that is not moving; several constraint and polygon-tool rules fit a single measured case each
(listed in the agents' notes at the top of `engine11.js`, `engine12.js`, `engine13.js`; follow-up tests are in `golden/next_batch_cns_ik.py`).
Randomize's number sequence is solved exactly (state x 663608941 mod 2^32, three numbers per point). No IK solver yet; the second batch has the bone
angles for eleven end positions to build it from.

## Third batch and second round of agents (14 December)

`golden/softimage-results3.txt`: 347 measurements (settings sweeps, Polygon Reduction one point at a time, constraint and IK follow-ups, transform modes),
all returned data. Totals on the merged build, each from its own comparison script:

| Area | Script | Matching |
|---|---|---|
| Primitives, deformers, generators at defaults | `compare11.py` | 84 of 88 |
| Polygon tools at defaults | `cmp12/compare.py` | 196 of 203 |
| Constraints, function curves (first set) | `compare13.py` | 49 of 49 |
| Two-bone IK (first set) | `cmp19/compare14.py` | 11 of 12 |
| New-scene and render starting values | `compare15.py` | 913 of 913 values; 93 of 780 settings act in AfterImage, the rest are recorded only and marked so |
| Polygon tools across settings | `cmp16/compare16.py` | 868 of 923 sweep lines (291 of 312 settings that change geometry); Polygon Reduction order 7 of 78 steps |
| Deformers and primitives across settings | `cmp17/compare17.py` | 205 matched, 134 no effect in either program, 0 different; QStretch's 172 not testable (needs motion) |
| Constraint follow-ups | `compare18.py` | 65 of 67 (190 of 193 stages) |
| IK follow-ups | `cmp19/compare19.py` | 69 of 94 (272 of 324 stages); chains of three or more bones and the 3D chain approximate |
| Transform modes, parenting, components | `compare20.py` | 30 of 30 |

Main open items: Polygon Reduction's edge order (exact on the cube and octahedron only); bevel distance types, units and rounding subdivisions;
Pose with an unevenly scaled driver; Surface constraint tangent; Softimage's step schedule for IK chains of three or more bones and its 3D chain;
constraints on parented objects. The operator survey (828 tests) is still running; one operator (Curve Snap as a generator) crashed Softimage.

## Round of 15 December (AfterImage 2.2)

Four agents worked from the existing measurements; the coordinator merged and re-ran every comparison on the combined build.

- Polygon Reduction (engine23): the edge order read from `topologyop.dll` (quadric per point from fan triangles, border planes, a "free" class
  ordered by fan area, collapse checks, Enforce Symmetry pairing, midpoint placement, Softimage's output order). Exact on cube, octahedron and grid
  step by step; sphere, torus and icosahedron differ because their tied edges are separated only by the last bits of the point positions.
- Polygon Reduction cache and counts (engine22, engine26): Cache Type 2 empties the result until reapplied (unless Use LOD); Nb Points and
  Nb Triangles follow the result while Ratio Method is 0. Sweep replayed in order: 74 of 74.
- Bevel (engine22): Distance Type 2, Units 2, Uniform Miter and rounding subdivisions (cubic profile, k = 0.5304 x Sharpness), each fitted to
  one or two cases. Dice grid size and the rounding junction inside a grid cell still differ.
- IK (engine24): Softimage's 2D and 3D solvers from `kinechain.dll` (least-squares step with halving, tolerance 5e-5 or 0.005 of chain length,
  0.718 approach from a straight start). 92 of 94 follow-ups, 12 of 12 two-bone cases.
- Constraints (engine25): Pose stretch order (unsorted Golub-Kahan SVD; split between uniform and non-uniform scaling fitted to five cases),
  Surface tangent (shortest turn of the start X axis onto the surface U direction). 67 of 67. Constraints on parented objects work in world space,
  checked for consistency only (103 of 103 in each of three parenting set-ups).

Batch 4 (`golden/tests4.txt`, 1,568 tests) holds every follow-up test the agents asked for plus the unfinished operator survey; it is waiting to be
run on the HOME PC.

## Batch 4 and AfterImage 2.3 (15 December)

Batch 4 ran on the HOME PC (`golden/softimage-results4.txt`); its 13 repeated tests were byte-identical to the WORK PC's. The operator survey
stopped after a second crash (Curve To Curve Point Adaptor). Totals on the merged 2.3 build:

| Area | Script | Matching |
|---|---|---|
| Polygon Reduction (step sequences, hand-built meshes, settings) | `cmp23/compare23.py` | 454 of 584; sphere 28/28, torus 16/16, cube, octahedron, grid exact; hand-built meshes 90/90; icosahedron 0/8 (its points differ from Softimage's by up to 7.8e-5) |
| Polygon tools, default settings | `cmp12/compare.py` | 201 of 203 |
| Polygon tools across settings | `cmp16/compare16.py` | 952 of 1001 |
| Bevel, Dice, Polygon Reduction on fresh operators | `cmp22/compare.py` part 3 | 329 of 393 (distance type 78/81, units 80/80, rounding 68/84, miter 12/13, Dice 38/39; rounded junctions not built) |
| Constraints with parenting, Pose order, Surface tangent | `cmp25/compare25.py` | 119 of 128 lines, 1314 of 1345 readings; Symmetry acting both ways not built |
| IK batch 4 | `cmp24/compare24_ik24.py` | 45 of 57 (all 12 different are solver=1) |

Rules corrected by batch 4: bevel distance type 2 (offset (h/2)/sin(half the normal angle)), bevel units 0/1, Dice grid size (writes Number of
Slices = floor(size/Grid Size)+1), Cache Type 2 (writes Ratio 100), Polygon Reduction arithmetic order, fan walk order and the sphere/torus point
construction, minimum 3 points, constraint Pose stretch order, Surface tangent from the NURBS control net, Direction reference rotation.
Not built and not settled: Birail and Curve Fillet (the batch-4 inputs were evidently not connected), Use LOD stage choice, quad-loop weights,
preserve volume (partial), IK solver=1, rounded bevel junctions.
Softimage's Translate treats an omitted value as 0; AfterImage does the same since engine 70 (see round 70).


## Engines 27–38 and batches 5–9 (16–21 December)

Batches 5 to 9 ran on the HOME PC in the background (`golden/softimage-results5.txt` … `softimage-results9.txt`). Three tests can't be measured:
Continuity Manager and Insert Knot crash Softimage every time, and one test had a script error that its batch 9 replacement fixes. Instancing an object
that isn't a model opens a modal message (`golden/dialogs8.txt`).

| Engine | What it does | Proven by |
|---|---|---|
| 27 | Model ledger fixes; `cmp27/model_ledger.md` lists every Model entry | `cmp27/compare27.py` |
| 28, 31 | Softimage's default key map; navigation tools (S: left pans, middle dollies, right orbits), hierarchy selection, lasso/raycast/paint selection, Duplicate/Delete tools, tweak rotate/scale/slide/weld | `cmp31/compare31.py`: 211 of 345 bindings, 0 different; 40 of 40 mouse checks |
| 29 | Settings pages from the SPDL files | `cmp33/compare29.py`: 71 of 71 pages |
| 30, 33 | Panels and menus from the DLL resources | `cmp33/compare30.py`: 145 controls, 0 missing, 0 dead; 1293 menu items |
| 32, 37 | Curve Blend, Symmetrize, hard edges and creases, texture projections, weight and symmetry maps, Catmull-Clark Subdivision with Softimage's point numbering | `cmp32/compare32.py`: 42 of 52; 28 of 28 older measured cases |
| 34 | Curve fits (least-squares cubic, 10 spans), Four-Sided (Coons), Surface Fit, Intersect Surfaces (straight cuts), Nurbs To Mesh, Triangulate, Raise Degree (degree 1), skeleton limits and neutral pose, delete/dissolve renumbering, Weld Point Tool | `cmp27/compare27.py`: 77 of 150 |
| 35 | Polygon Reduction: Geomorph last step, Full Quad Loop Collapse, Metric on end quads | `cmp23/compare23.py`: 1241 of 1324; `--r7b` 336 of 390 |
| 36 | Grow Selection on points, Duplicate of a child, Instance Single message, cluster names, Save Key channels, 130 measured settings captions and 7 slider ranges | `cmp31/compare31.py --measured`, `cmp33/compare29.py --measured` (31 of 31 with data) |
| 38 | Frame Selection/Frame All distance (0.9341539·height + 1.4999234·depth in camera axes; Camera view, default lens only), Shrink Selection on points | `cmp36/compare36.py`: 47 of 56 |

Model ledger (399 entries): 118 match, 87 measured and different, 123 built but unmeasured, 50 recorded only, 21 not applicable.
`suite.sh` runs every comparison and regression check in one go against the current build.

Not settled: the rule for an edge crease of 0.5; Quadrangulate's 135° corner (rounding decides); the torus's last Polygon Reduction steps;
Metric cost on bumpy meshes; View Nudge in an interactive session; branch selection; the scene camera and light as scene objects; the Footprints page.

## Engines 66 and 67: AfterImage's own best guesses (30 December)

Unlike most earlier engines, these follow Softimage's public documentation or a stated guess, not measurements.

- **Engine 66, editors:** Render Tree, Texture Layer Editor, Expression Editor, Animation Mixer (with camera-sequencer shots), Image Clip Viewer, Fx Tree and Fx Viewer,
  Browser, Netview, SDK Explorer, Weight Editor, Object View, Scene Search, inspected-node history, reference planes, Manipulate tool, 3D context menu, subdivision display.
  Guesses are listed in `UNV66`. Every new key has a check of its effect (`cmp31/keys66.py`).
  Only the diffuse colour reaching a material's Surface port is drawn. Mixer, clips, Fx tree, shots and reference planes are not saved in scene files and can't be undone.
  Shift+V (Toggle PropVolume) is deliberately unbound: the volume operator moves no points here, so the key would do nothing visible.
- **Engine 67, preset models and rigs:** 22 original stand-ins with Softimage's measured names, object counts and overall sizes. Shapes, poses and joint places are AfterImage's own;
  no Autodesk points are used. Rig controls are drawn but do not drive the rig. The ledger class is BEST-GUESS, never MATCHED. The presets now work in this public copy.
- compare27 counts 11 presets as matching because it compares only names and object counts for them. That is not a geometry match.

## Engine 68: best guesses for the unsolved Model rules (30 December)

Fitted constants and heuristics are allowed here, and each ledger entry's evidence says what is fitted.
- **Now matching every measured case:** Deform by Cage (weights 1/(distance+1)^4 over the cage's triangles), Duplicate Polygons, Curve Net with three curved curves (fitted reading of the
  knot value), Extend to Curve (fitted: a span near 1 snaps to 1). Symmetrize needed no change; its open case was a limit of the comparison script.
- **Closer, still BEST-GUESS:** Birail and Extrusion 2 Profiles (exact except for a closed circle as the profile), Dice numbering (31 of 34), Unique UVs (11 of 17),
  Intersect Surfaces (within 0.018), surface Fillet, Weld numbering (26 of 27), Chain Preferred Axis, Chain from Curve.
  Wave uses a table of the three measured start frames, so matching those proves nothing about other values.
- The agent's fitted Soccer Ball was left out because it was derived from listed points of the original mesh; engine 67's own ball is used.

Ledger: 278 matched, 34 best guess, 15 different, 44 built but unmeasured, 7 recorded only, 21 not applicable (399).

## Round 69 (31 Dec): Animate and Render commands
- Batches 27, 28 and 29 on Softimage 2015 SP2 (245 tests): the argument lists of the Animate/Render commands, then their behaviour. All ran without a crash.
- `engine69.js` rebuilds from those numbers: envelopes, expressions, path constraints with keyed percentage, randomize, shape keys, action store/apply, plotting, mixer clips, and pass presets with their partitions.
- `cmp69/compare69.py` replays 148 of the tests: 147 match. The one that does not is an expression measuring the distance of the very object it drives (a dependency cycle).
- Envelope rule found: two nearest deformers, weight proportional to 1/distance^4, distance to a bone measured to its whole segment, complete transforms blended.
- Pass presets match in structure only; Shadow, Reflection, Caustics and similar passes still draw like an ordinary pass.
- `cmp69/ar_ledger.md` lists all 182 Animate/Render entries that are not in the Model ledger: 34 matched, 2 partly, 17 structure only, 115 built but never compared, 13 not available, 1 different.

## Round 70 (31 Dec): left-out values, envelope tools, custom parameters
- Batches 30 to 34 on Softimage 2015 SP2 (212 tests). `engine70.js`; `cmp70/compare70.py` 77 of 78. The one that differs: 3 sphere points that are equally far from two deformers.
- Translate/Rotate/Scale with `siAbsolute`: a left-out position or rotation is 0, a left-out scale is 1, unless the call names single axes (`siX`, `siY`, `siZ`). With `siRelative` it changes nothing. The two older chain comparisons used a left-out value to mean one axis; they now say `siX` and so on.
- Smooth Envelope Weights: average with the edge neighbours, each counting 1-3t^2+2t^3 with t = distance / 4 (a fixed 4 units in the object's own space).
- Set Reference Poses acts on deformers and assigns the weights again. Mirror Weights pairs each deformer with the one nearest to its mirrored position; names make no difference.
- Custom parameter sets, limits, proxies, tags, trajectory, constraints that leave a model: measured and rebuilt.
- Not solved: storing actions of keyable parameters or a character key set by script always gave an empty action.
- Animate ledger (114 entries): 48 matched, 5 partly, 59 built but never compared, 2 not available. Render (68) unchanged.
