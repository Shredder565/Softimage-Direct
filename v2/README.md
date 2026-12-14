# AfterImage 2.1 (browser version)

A separate, single-file take on AfterImage. Open `AfterImage-2.1.html` in a browser; nothing to install.
The 1.x application in the rest of this repository is unchanged.

## What it is

One self-contained HTML page with its own small engine (plain JavaScript, 2D canvas): the Softimage-style
layout, the Model, Animate and Render menus, object and component selection, transform handles, the tweak tool,
deformers, polygon tools, curves, keys, passes and a simple renderer.

In the menus an amber dot marks an entry that does something here; italic entries are recorded only.

## What it is not

- Simulate, Hair and ICE are left out on purpose.
- Surfaces are grids of points, not true NURBS. Envelopes move points by position only. Text uses a block font.
- Autodesk's sample models (Primitive > Model) are not included in this public copy.

## Checked against Softimage

From 2.1, behaviour is compared with a running Softimage 2015 SP2. Test scripts run inside Softimage build small scenes, apply one
command and record every resulting point, polygon, transform or setting (`golden/`: the scripts and their raw results). Comparison
scripts in `src/tests/` replay the same cases here and count exact matches (points within 0.001, angles within 0.01 degrees).

| Area | Matching Softimage |
|---|---|
| Primitives, deformers, curve-to-surface tools, default settings | 84 of 88 |
| Polygon tools, default settings | 196 of 203 |
| Polygon tools across their settings | 868 of 923 |
| Deformers and primitives across their settings | 205 match, 0 differ (134 settings changed nothing in either program) |
| Constraints and function curves | 49 of 49; follow-ups 65 of 67 |
| Inverse kinematics | 11 of 12; follow-ups 69 of 94 |
| Move, rotate, scale reference modes and parenting | 30 of 30 |
| New-scene and render starting values | 913 of 913 (most render settings are recorded only and marked so) |

Known differences: Polygon Reduction's choice of edges (exact on cube and octahedron only), bevel distance types, units and rounding,
IK chains of three or more bones and the 3D chain (approximate, up to about 0.8 degrees), Pose with an unevenly scaled driver,
the Surface constraint's tangent, constraints on parented objects. Details in `RE-NOTES.md`.

## How it was made, and how that differs from 1.x

The 1.x code follows this repository's analyst / implementer split. This file did not: it was written in working sessions in which
the same author also read decompiled output of the original (`deformop.dll` for the deformers, `gk10.dll` for function curves, the
set-up part of extrude in `topologyop.dll`) to learn what each does, and decoded the factory settings in the install's operator
presets. No decompiled or Autodesk code was copied; the code here is original. `RE-NOTES.md` lists exactly what was checked, what
was matched, and what is still assumed. Treat this folder as outside the clean-room track.

Menu labels, operator parameter names and factory starting values come from the data files of a Softimage 2015 SP2 install, as in 1.x.

## Source

`src/engine*.js` are the engine in load order; `src/patch.py` stitches them into the page (paths inside it are
those of the session it was written in). `src/tests` are the headless browser checks. `src/factory.json` holds the decoded factory settings (made by `src/dec.py`).
