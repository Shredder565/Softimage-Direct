# AfterImage 2.0 (browser version)

A separate, single-file take on AfterImage. Open `AfterImage-2.0.html` in a browser; nothing to install.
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
- Nothing has been compared by eye against a running Softimage.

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
