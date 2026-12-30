# Brief for AfterImage agents
AfterImage: single-HTML browser rebuild of Autodesk Softimage 2015 SP2's UI, Model, Animate, Render behaviour. Workspace was rebuilt on 30 Dec from the repo (/home/claude/softimage-direct, branch afterimage-2.0, folder v2).
- Main source: /home/claude/preview-src (engine2..65.js, cmpNN/ comparison scripts, golden/ Softimage measurements, cmp27/model_ledger.json+md). Do NOT edit it, nor /home/claude/afterimage.html (main build).
- Build is now: base65.html (release with engines 1-65; public copy, MODELS={}) + every engineNN.js above 65. In your own workspace: AI_SRC=<ws>/src AI_OUT=<ws>/afterimage.html bash /tmp/build.sh . Your engine is appended after engine65 inside the same script scope: it may wrap/override earlier global functions (assignment to let/function names works; const cannot be reassigned).
- Original hand-written code only. No Autodesk code, images, mesh points or fonts. Measured names, counts, sizes and values are facts and may be used.
- Keep the user's colour scheme (CSS variables) and button look. ICE, Hair, Simulate are out of scope.
- Strict honesty: never count a do-nothing command as working; a match needs a check of the effect; label guesses as guesses.
- compare scripts default to /home/claude/afterimage.html; point your copies at your build. compare41 and others read AI_OUT.
- Regression baseline: /tmp/suite_base.txt (output of /home/claude/preview-src/suite.sh).
- SAVE OFTEN: the workspace can vanish. At every working milestone run: bash /home/claude/work/save.sh <your engine number> <files...>
