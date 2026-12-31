# Animate and Render ledger

Animate / Render ledger: every menu entry of the two modules that is not already in the Model ledger, with what is known about it.
MATCHED = the command's effect was replayed against a Softimage measurement by compare69 (the menu entry calls the same function);
STRUCTURE = names, partitions and overrides match the measurement, but the picture it should give is not reproduced;
BUILT = AfterImage does something of its own, never compared; PARTLY = part of it matches, the note says what does not; NONE = does nothing or is not available.

## Animate: 114 entries, 83 BUILT, 26 MATCHED, 2 PARTLY, 2 NONE, 1 DIFFERENT

| Entry | Status | Evidence |
|---|---|---|
| Create > Parameter > Set Expression... | PARTLY | a70.fn.* and a69.expr.*: 67 function tests and 11 of 12 expression tests match; an expression that measures the distance of the object it drives differs |
| Create > Parameter > Edit Expression... | PARTLY | a70.fn.* and a69.expr.*: 67 function tests and 11 of 12 expression tests match; an expression that measures the distance of the object it drives differs |
| Create > Parameter > Randomize Marked Parameters > 10% Relative | MATCHED | a70.rand.*: the range of the new values matches for positions and rotations; scaling is left alone |
| Create > Parameter > Randomize Marked Parameters > 25% Relative | MATCHED | a70.rand.*: the range of the new values matches for positions and rotations; scaling is left alone |
| Create > Parameter > Randomize Marked Parameters > 50% Relative | MATCHED | a70.rand.*: the range of the new values matches for positions and rotations; scaling is left alone |
| Create > Parameter > Randomize Marked Parameters > 75% Absolute | MATCHED | a70.rand.*: the range of the new values matches for positions and rotations; scaling is left alone |
| Create > Parameter > Randomize Marked Parameters > 100% Absolute | MATCHED | a70.rand.*: the range of the new values matches for positions and rotations; scaling is left alone |
| Create > Parameter > New Custom Parameter Set | BUILT | own version, not compared (batch 28/29 measured names and limits of parameters, not yet used) |
| Create > Parameter > Edit Custom Parameter Sets... | BUILT | own version, not compared (batch 28/29 measured names and limits of parameters, not yet used) |
| Create > Parameter > New Custom Parameter | BUILT | own version, not compared (batch 28/29 measured names and limits of parameters, not yet used) |
| Create > Parameter > Remove Custom Parameter | BUILT | own version, not compared (batch 28/29 measured names and limits of parameters, not yet used) |
| Create > Parameter > Edit Parameter Definition... | BUILT | own version, not compared (batch 28/29 measured names and limits of parameters, not yet used) |
| Create > Parameter > New Proxy Parameter | BUILT | own version, not compared (batch 28/29 measured names and limits of parameters, not yet used) |
| Create > Parameter > Remove Proxy Parameter | BUILT | own version, not compared (batch 28/29 measured names and limits of parameters, not yet used) |
| Create > Parameter > New DisplayInfo from Marked Parameters | BUILT | own version, not compared (batch 28/29 measured names and limits of parameters, not yet used) |
| Create > Parameter > Sample/Bracket Parameter Values... | BUILT | own version, not compared (batch 28/29 measured names and limits of parameters, not yet used) |
| Create > Path > Set Path | MATCHED | a70.path.plain/linear/tangent/five |
| Create > Path > Save Key on Path | MATCHED | a70.path.savekey |
| Create > Path > Convert Position Fcurves to Path | MATCHED | a70.path.convert, percentages within 0.01 |
| Create > Path > Set Trajectory | DIFFERENT | measured (a70.path.trajectory): the object runs along by frame; AfterImage uses the Set Path timing |
| Create > Path > Path Retime | BUILT | the measured command failed in a script, so this is a guess |
| Create > Path > Save Locked Key on Path | BUILT | own version, not compared |
| Create > Character > Biped Guide | BUILT | own simple version, not compared |
| Create > Character > Biped Dog Leg Guide | BUILT | own simple version, not compared |
| Create > Character > Quadruped Guide | BUILT | own simple version, not compared |
| Create > Character > Rig from Biped Guide | BUILT | own simple version, not compared |
| Create > Character > Rig from Biped Dog Leg Guide | BUILT | own simple version, not compared |
| Create > Character > Rig from Quadruped Guide | BUILT | own simple version, not compared |
| Create > Character > Hierarchy from Guide | BUILT | own simple version, not compared |
| Create > Character > Biped Tags > Center of Gravity | BUILT | own simple version, not compared |
| Create > Character > Biped Tags > Left Foot | BUILT | own simple version, not compared |
| Create > Character > Biped Tags > Right Foot | BUILT | own simple version, not compared |
| Create > Character > Biped - Define Step Marks | BUILT | own simple version, not compared |
| Create > Character > Constraints Outside Model Boundaries > Select | BUILT | own simple version, not compared |
| Create > Character > Constraints Outside Model Boundaries > Activate | BUILT | own simple version, not compared |
| Create > Character > Constraints Outside Model Boundaries > Deactivate | BUILT | own simple version, not compared |
| Create > Character > Constraints Outside Model Boundaries > Remove | BUILT | own simple version, not compared |
| Create > Character > Biped - Deform Motion | NONE | not available |
| Deform > Shape > Convert Shape Reference Mode... | NONE | not available |
| Deform > Shape > Store and Apply Shape Key | MATCHED | a70.shape.key.*: the points between two keyed shapes |
| Deform > Shape > Store Shape Key | MATCHED | a70.shape.store |
| Deform > Shape > Shape Manager... | BUILT | own version, not compared |
| Deform > Shape > Select Shape Key | BUILT | own version, not compared |
| Deform > Shape > Replace Shape Key | BUILT | own version, not compared |
| Deform > Shape > Apply Shape Key | BUILT | own version, not compared |
| Deform > Shape > Modulate Shape Key with Weight Map | BUILT | own version, not compared |
| Deform > Shape > Deform Keys > Link Deform with... | BUILT | own version, not compared |
| Deform > Shape > Deform Keys > Link Deform with Orientation... | BUILT | own version, not compared |
| Deform > Shape > Deform Keys > Save Deform Key | BUILT | own version, not compared |
| Deform > Shape > Deform Keys > Apply Deform Key | BUILT | own version, not compared |
| Deform > Shape > Preferences... | BUILT | own version, not compared |
| Deform > Envelope > Set Envelope | MATCHED | a69.env.*, a70.env.*: weights and moved points on a grid with nulls and a cylinder with bones |
| Deform > Envelope > Reset Actor | MATCHED | a69.env.setref |
| Deform > Envelope > Remove Deformers | MATCHED | a70.env.removedef (two deformers) |
| Deform > Envelope > Remove Envelope | MATCHED | a69.env.remove |
| Deform > Envelope > Set Reference Poses | BUILT | own version, not compared |
| Deform > Envelope > Reassign Locally | BUILT | own version, not compared |
| Deform > Envelope > Assign to No Deformer | BUILT | own version, not compared |
| Deform > Envelope > Edit Weights... | BUILT | own version, not compared |
| Deform > Envelope > Smooth Envelope Weights | BUILT | own version, not compared |
| Deform > Envelope > Mirror Weights | BUILT | own version, not compared |
| Deform > Envelope > Create Symmetry Mapping Template | BUILT | own version, not compared |
| Deform > Envelope > Lock Weights | BUILT | own version, not compared |
| Deform > Envelope > Unlock Weights | BUILT | own version, not compared |
| Deform > Envelope > Clear Weight Locks | BUILT | own version, not compared |
| Deform > Envelope > Select Deformer from Envelope | BUILT | own version, not compared |
| Deform > Envelope > Create Bounding Volume > Box | BUILT | own version, not compared |
| Deform > Envelope > Create Bounding Volume > Sphere | BUILT | own version, not compared |
| Deform > Envelope > Associate Bounding Volume > Inclusive | BUILT | own version, not compared |
| Deform > Envelope > Associate Bounding Volume > Exclusive | BUILT | own version, not compared |
| Deform > Envelope > Associate Bounding Volume > Limit | BUILT | own version, not compared |
| Actions > Store > Transformations - Current Values | MATCHED | a69.action.store.*, a70.action.marked.*: which parameters are stored |
| Actions > Store > Marked Parameters - Current Values | MATCHED | a69.action.store.*, a70.action.marked.*: which parameters are stored |
| Actions > Store > Transformations - Fcurves | MATCHED | a69.action.store.*, a70.action.marked.*: which parameters are stored |
| Actions > Store > Marked Parameters - Fcurves | MATCHED | a69.action.store.*, a70.action.marked.*: which parameters are stored |
| Actions > Store > Animated Parameters - Fcurves | MATCHED | a69.action.store.*, a70.action.marked.*: which parameters are stored |
| Actions > Store > Local Transformations - Animation or Current Values | MATCHED | a69.action.store.*, a70.action.marked.*: which parameters are stored |
| Actions > Store > Marked Parameters - Animation or Current Values | MATCHED | a69.action.store.*, a70.action.marked.*: which parameters are stored |
| Actions > Store > Keyable Parameters - Current Values | BUILT | own version, not compared (keyable parameters and character key sets stored nothing in the measurement, because none were set up) |
| Actions > Store > Character Key Set - Current Values | BUILT | own version, not compared (keyable parameters and character key sets stored nothing in the measurement, because none were set up) |
| Actions > Store > Keyable Parameters - Fcurves | BUILT | own version, not compared (keyable parameters and character key sets stored nothing in the measurement, because none were set up) |
| Actions > Store > Character Key Set - Fcurves | BUILT | own version, not compared (keyable parameters and character key sets stored nothing in the measurement, because none were set up) |
| Actions > Store > Transformations - All Sources | BUILT | own version, not compared (keyable parameters and character key sets stored nothing in the measurement, because none were set up) |
| Actions > Store > Marked Parameters - All Sources | BUILT | own version, not compared (keyable parameters and character key sets stored nothing in the measurement, because none were set up) |
| Actions > Store > Animated Parameters - Fcurves & Expressions | BUILT | own version, not compared (keyable parameters and character key sets stored nothing in the measurement, because none were set up) |
| Actions > Store > Keyable Parameters - All Sources | BUILT | own version, not compared (keyable parameters and character key sets stored nothing in the measurement, because none were set up) |
| Actions > Store > Keyable Parameters - Animation or Current Values | BUILT | own version, not compared (keyable parameters and character key sets stored nothing in the measurement, because none were set up) |
| Actions > Store > Character Key Set - Animation or Current Values | BUILT | own version, not compared (keyable parameters and character key sets stored nothing in the measurement, because none were set up) |
| Actions > Apply > Action | MATCHED | a70.action.apply.* |
| Actions > Apply > Paste Action... | BUILT | own version, not compared |
| Actions > Apply > Reconnect Animation Mixer | BUILT | own version, not compared |
| Actions > Templates > Create Empty Cnx Template | BUILT | own version, not compared |
| Actions > Templates > Create Empty Value Template | BUILT | own version, not compared |
| Actions > Templates > Create Connection Template | BUILT | own version, not compared |
| Actions > Templates > Create Value Template | BUILT | own version, not compared |
| Tools > Plot > All Transformations | MATCHED | a69.plot.expr, a70.plot.seg3: the keys made (the menu entry plots its own channels the same way) |
| Tools > Plot > Rotations | MATCHED | a69.plot.expr, a70.plot.seg3: the keys made (the menu entry plots its own channels the same way) |
| Tools > Plot > Positions | MATCHED | a69.plot.expr, a70.plot.seg3: the keys made (the menu entry plots its own channels the same way) |
| Tools > Plot > Marked Parameters | MATCHED | a69.plot.expr, a70.plot.seg3: the keys made (the menu entry plots its own channels the same way) |
| Tools > Plot > Shearing and SRT | BUILT | own version, not compared |
| Tools > Plot > Keyable Parameters | BUILT | own version, not compared |
| Tools > Plot > Constrained Transforms | BUILT | own version, not compared |
| Tools > Plot > Shape | BUILT | own version, not compared |
| Tools > Plot > Curve | BUILT | own version, not compared |
| Tools > Devices > Manage Device Drivers | BUILT | no input devices in a browser; only messages |
| Tools > Devices > Start Capture | BUILT | no input devices in a browser; only messages |
| Tools > Devices > Stop Capture | BUILT | no input devices in a browser; only messages |
| Tools > Devices > Enable All Devices | BUILT | no input devices in a browser; only messages |
| Tools > Devices > Disable All Devices | BUILT | no input devices in a browser; only messages |
| Tools > Import/Export > Import Mixer (replace) | BUILT | own file format, cannot read Softimage files |
| Tools > Import/Export > Import Action | BUILT | own file format, cannot read Softimage files |
| Tools > Import/Export > Import Referenced Action | BUILT | own file format, cannot read Softimage files |
| Tools > Import/Export > Export Mixer | BUILT | own file format, cannot read Softimage files |
| Tools > Import/Export > Export Action | BUILT | own file format, cannot read Softimage files |

## Render: 68 entries, 32 BUILT, 17 STRUCTURE, 11 NONE, 8 MATCHED

| Entry | Status | Evidence |
|---|---|---|
| Pass > Edit > New Pass > Empty | MATCHED | a70.pass.new.pass |
| Pass > Edit > New Pass > Isolate Matte | MATCHED | a70.pass.new.isolate_matte_pass |
| Pass > Edit > New Pass > RGBA Matte | STRUCTURE | a70.pass.new.rgba_matte_pass: partitions, members and overrides; the picture was not compared |
| Pass > Edit > New Pass > White Matte | STRUCTURE | a70.pass.new.white_matte_pass: partitions, members and overrides; the picture was not compared |
| Pass > Edit > New Pass > Depth | STRUCTURE | a70.pass.new.depth_pass: partitions, members and overrides; the picture was not compared |
| Pass > Edit > New Pass > Shadow | STRUCTURE | a70.pass.new.shadow_pass: partitions, members and overrides; the picture was not compared |
| Pass > Edit > New Pass > Selective Shadow | STRUCTURE | a70.pass.new.selective_shadow_pass: partitions, members and overrides; the picture was not compared |
| Pass > Edit > New Pass > Reflection | STRUCTURE | a70.pass.new.reflection_pass: partitions, members and overrides; the picture was not compared |
| Pass > Edit > New Pass > Refraction | STRUCTURE | a70.pass.new.refraction_pass: partitions, members and overrides; the picture was not compared |
| Pass > Edit > New Pass > Ambient | STRUCTURE | a70.pass.new.ambient_pass: partitions, members and overrides; the picture was not compared |
| Pass > Edit > New Pass > Ambient/Diffuse | STRUCTURE | a70.pass.new.ambient_diffuse_pass: partitions, members and overrides; the picture was not compared |
| Pass > Edit > New Pass > Diffuse | STRUCTURE | a70.pass.new.diffuse_pass: partitions, members and overrides; the picture was not compared |
| Pass > Edit > New Pass > Highlight | STRUCTURE | a70.pass.new.highlight_pass: partitions, members and overrides; the picture was not compared |
| Pass > Edit > New Pass > Caustics | STRUCTURE | a70.pass.new.caustic_pass: partitions, members and overrides; the picture was not compared |
| Pass > Edit > New Pass > Global Illumination | STRUCTURE | a70.pass.new.global_illumination_pass: partitions, members and overrides; the picture was not compared |
| Pass > Edit > New Pass > Glow | STRUCTURE | a70.pass.new.glow_pass: partitions, members and overrides; the picture was not compared |
| Pass > Edit > New Pass > Lens Flare | STRUCTURE | a70.pass.new.lens_flare_pass: partitions, members and overrides; the picture was not compared |
| Pass > Edit > New Pass > Volumic | STRUCTURE | a70.pass.new.volumic_pass: partitions, members and overrides; the picture was not compared |
| Pass > Edit > New Pass > Toon | STRUCTURE | a70.pass.new.toon: partitions, members and overrides; the picture was not compared |
| Pass > Edit > New Pass > Based on Layers | MATCHED | a70.pass.fromlayers |
| Pass > Edit > New Pass > Image Based Lighting | NONE | not available |
| Pass > Edit > New Pass > More... | NONE | not available |
| Pass > Partition > New Partition | MATCHED | a70.pass.partition, partname |
| Pass > Partition > Add to Partition | MATCHED | a70.pass.partition, partname |
| Pass > Partition > Remove from Partition | MATCHED | a70.pass.partition, partname |
| Pass > RenderPass | MATCHED | a70.pass.current |
| Pass > Edit > Delete Current Pass | MATCHED | a70.pass.current |
| Pass > Edit > Edit Current Pass | BUILT | own version, not compared |
| Pass > Edit > Duplicate Current Pass | BUILT | own version, not compared |
| Modify > Materials | BUILT | own version, not compared |
| Modify > Shader | BUILT | own version, not compared |
| Modify > Texture | BUILT | own version, not compared |
| Modify > Projection > Inspect Current UV | BUILT | own version, not compared |
| Modify > Projection > Inspect All UVs | BUILT | own version, not compared |
| Modify > Projection > Reproject | BUILT | own version, not compared |
| Modify > Projection > Edit Projection Tool | BUILT | own version, not compared |
| Render > Regions > Region Tool | BUILT | own version, not compared |
| Render > Regions > Save Region Image As... | BUILT | own version, not compared |
| Render > Regions > Refresh | BUILT | own version, not compared |
| Render > Regions > Hide/Unhide | BUILT | own version, not compared |
| Render > Regions > Track Selection | BUILT | own version, not compared |
| Render > Regions > Refresh Mode > Interactive | BUILT | own version, not compared |
| Render > Regions > Refresh Mode > Manual | BUILT | own version, not compared |
| Render > Regions > Display > Alpha-Blended RGB | BUILT | own version, not compared |
| Render > Regions > Display > RGB Only | BUILT | own version, not compared |
| Render > Regions > Display > Alpha | BUILT | own version, not compared |
| Render > Regions > Display > Red | BUILT | own version, not compared |
| Render > Regions > Display > Green | BUILT | own version, not compared |
| Render > Regions > Display > Blue | BUILT | own version, not compared |
| Render > Render > Current Pass | BUILT | own version, not compared |
| Render > Render > Selected Passes | BUILT | own version, not compared |
| Render > Render > All Passes | BUILT | own version, not compared |
| Render > Render > Current Frame | BUILT | own version, not compared |
| Render > Render > Current Frame (All Passes) | BUILT | own version, not compared |
| Render > Render > Pass Options... | BUILT | own version, not compared |
| Render > Export > Current Pass | BUILT | own version, not compared |
| Render > Export > Selected Passes | BUILT | own version, not compared |
| Render > Export > All Passes | BUILT | own version, not compared |
| Render > Preview | BUILT | own version, not compared |
| Modify > Projection > Swim | NONE | not available |
| Modify > Projection > Stick | NONE | not available |
| Modify > Ambience | NONE | not available |
| Render > Regions > Refresh Mode > Camera, Time and Region State | NONE | not available |
| Render > Regions > All Options... | NONE | not available |
| Render > Regions > Active Viewport Options... | NONE | not available |
| Render > Render > Scene Options... | NONE | not available |
| Render > Render > Renderer Options... | NONE | not available |
| Render > Export > Selected Object... | NONE | not available |
