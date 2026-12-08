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
| Bend | Not read yet | Angle 90, axis Y, radius 2 | Starting values updated; the maths is still AfterImage's own |

Assumed, not confirmed: Twist's "twist along the axis" switch starts on and "vortex" starts off (the two flags sit
after the curve data in the preset and were not decoded).

## Not yet read
Every other operator in deformop.dll, and all of mopolymesh.dll, monurbs.dll, kineoper.dll, the tools, animation and render.
