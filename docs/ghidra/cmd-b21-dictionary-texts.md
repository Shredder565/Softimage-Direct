# CMD-B21: dictionary texts (TOOL-01 fixed) and the message ids they close

Run: 2026-12-04, si-analyst batch 21. **The PC ("shore") was not connected to the bridge for the whole
run**, so no binary was opened and no golden was taken. This batch is built from repository data only:
the 28 English dictionaries copied under `data/si/dict/` (from `Application\Dictionary\en\`).

No decompiler output or disassembly is reproduced. Dictionary texts are UI strings shipped as data.

## 1. TOOL-01: `.dict` record layout (fixed)

`tools/parse_dict.py` lost about half of every dictionary because it did not skip record padding.
Layout as now parsed (verified on all 28 files: every file yields exactly its header count):

| Offset | Size | Field |
|--------|------|-------|
| 0 | 4 | BE uint32, always 0 |
| 4 | 4 | BE uint32 record count |
| 8 | … | records |

Record: BE uint32 id, UTF-16LE text, u16 0 terminator, then zero bytes up to the next 4-byte file
offset. The padding of the last record may be cut off at end of file (13 of 28 files end 2 bytes early).
Ids are stored in ascending order.

`data/si/dict.json` regenerated: **5 399 records (was 2 745)**. Every text the old parse got right is
unchanged; the 28 records the old parse filed under id `0` (a misaligned read that glued the next id's
low bytes onto the text) are gone, so no dictionary has an id 0.

## 2. XSIMSGCAT lookup rule

`XSIMSGCAT` texts mostly start with `<n>$`. For 318 of the 388 prefixed records `<n>` equals the
record id; for 70 it does not (e.g. record 51 is `49$Wrong file kind: < %s >`), and 56 records have no
prefix. Task error ids resolve **by record id, not by the `<n>$` prefix** `(inferred)`: in every case
where the two disagree and the calling context is known, only the record id gives a fitting text
(`XSIMODELTASKS` loader 0x33 "invalid / unsupported file, with the file name" → record 51 "Wrong file
kind: < %s >"; envelope reassign 0x1d0 → record 464 "Unable to complete reassigning points to specific
deformers…", which has no prefix at all; group task 0x34 → record 52 "The group %s cannot be added to
the model."). The `<n>$` prefix is not shown to the user `(inferred)`; `src/ui/si.ts` `siMessage`
already looks up by record id and strips the prefix, which matches.

## 3. Answers to open questions in earlier notes

Texts below are verbatim from `data/si/dict.json` (`\n` = line break). "Key" = record id.

### cmd-03b-particle-scripts.md Q4: closed

| Id | Text | Used by |
|----|------|---------|
| XSISCRIPTS 1098 | Pick ParType | `AddParticleEvent` |
| XSISCRIPTS 1099 | Pick cloud or ParType | `AddParticleGoal`, target |
| XSISCRIPTS 1100 | Select an object that you want as a particle goal | `AddParticleGoal`, goal |
| XSISCRIPTS 1101 | Pick Cloud, Cloth, SoftBody or Hair | `AddParticleForce`, target |
| XSISCRIPTS 1102 | Pick Force | `AddParticleForce`, force |

The pairing by order in the note was right.

### cmd-01b-sdk-helpers.md Q2: confirmed absent

XSISCRIPTS has no record 1532 in the full decode (254 records; id runs 1000–1096, 1098–1198, 1300–1303,
1307–1312, 1400–1410, 1480, 1500, 1502–1531, 10000–10002; 1531 is the last id before the 10000 block). The `PackageAddonUI` title still needs the fallback rule of the lookup (binary or golden).

### cmd-19a-seqcam.md Q2 (text part), cmd-b11g

XSIMSGCAT 463: "Unable to plot Camera Sequencer unless there are shot clips."

### cmd-b11d-tasks-b10-confirmations-binary.md (Tag / Untag): closed

XSITASKS 1069 (0x42d): "Failed to tag or untag object %s. Only parameters can be tagged."
XSITASKS 1073 (0x431): "The tag level %d is invalid".

### cmd-b6b Q3, cmd-b6d Q2 (id part), cmd-b6e Q2 (XSISCRIPTS)

| Id | Text |
|----|------|
| 1014 | Please select an object and optionally some vertices or a cluster first. |
| 1020 | You must select only one clip. |
| 1024 | No time warp must be applied to the clip. |
| 1027 | Click OK to Trim Clip... |
| 1029 | Something went wrong... |
| 1069 | Enter Frames to Key:\n(use commas to separate) |
| 1094 | Select Curve To Trim With |
| 1095 | Deselect Curve To Trim With |
| 1134 | Store environment caches in mixer |
| 1159 | Pick an object to match pose to |

### String-keyed translations (cmd-b6a Q10, cmd-b6b Q3 "Warning", cmd-b6c Q12, cmd-b7c workgroup keys)

None of the keys (`Warning`, `Align`, `Set Path`, `Connect to Workgroup`, …) occurs as a text in any of
the 28 English dictionaries. English text = the key itself `(inferred)`: a string-keyed lookup that
finds no entry returns the key. Not closed until a golden or the lookup code confirms it.

### cmd-b7c-addon-scripts.md Q6 (XSIPLUGINUI / XSISCRIPTS part): closed

| Id | Text |
|----|------|
| XSIPLUGINUI 7158 | This workgroup directory does not exist\n%s |
| 7164 | You may need to restart Softimage to make all workgroup items available.  For details, look up "workgroups, connecting" in the Softimage Guides index. |
| 7191 | Action failed\n%s |
| 7203 | Please specify a name for the new item |
| 7204 | Please specify a unique name for the new item |
| 7205 | %s was not found in the scene |
| 7206 | Invalid range |
| 7207 | Default cannot be less than min |
| 7208 | Default cannot be greater than max |
| 7209 | UI min cannot be less than min |
| 7210 | UI max cannot be greater than max |
| 7211 | UI max must be greated than UI min (sic) |
| 7214 | Search and Replace Strings in Paths... |
| 7215 | Copy Files to Project... |
| 7216 | Type a string to search in file paths |
| 7217 | Type a string to replace in file paths |
| 7120 / 7123 | Name / Type |
| 7223 | No Parameter defined |
| 7224 | No Semantic Parameter defined |
| 7225 | No matrix defined |
| 7226–7229 | UI Name / Min / Max / Default |
| 7230–7233 | Description / Texturable / Animatable / Inspectable |
| 7234–7237 | Hard Limit Min / Hard Limit Max / Soft Limit Max / Soft Limit Min (note the Max-before-Min order) |
| 7238–7243 | Attribute / No Option defined / Value / Atribute Value (sic) / Main / ReadOnly |
| 8000–8005 | User Path (Usr) / File Type / Status / Resolved Path (Res) / AlienBrain / Owner |
| XSISCRIPTS 1183 | Delete Unconnected Nodes |
| XSISCRIPTS 1188 | Create SSS Lightmap |

`EXTPOLYGONIZER` is not in the repo (still open).

### cmd-b18e-iceflow-oneclick.md (UI strings): closed

| Id | Text | Role in the note |
|----|------|------------------|
| XSIPLUGINUI 7274 (0x1c6a) | Preparing to Send | status at start |
| 7267 (0x1c63) | Sending data... | progress caption |
| 7269 (0x1c65) | Send to %s | prompt template |
| 7273 (0x1c69) | No selection exists, do you want to send the entire scene? | prompt (the note called it "title"; the text is the question) |
| 7276 (0x1c6c) | Connected to | status at end |
| 7253 (0x1c55) | No ICE Tree to return, cancelling operation. | SendBack error (the note called it "title") |
| 7270 (0x1c66) | Please start the 'Send to' workflow from %s | SendBack error text |
| 7271 (0x1c67) | Softimage cannot currently initiate the 'Send to' session for %s. The 'Send to' session must start from %s | SendBack log line |
| 7277 / 7278 (0x1c6d / 0x1c6e) | Connected / Busy | state strings |

### cmd-b15f-misc-scripts.md Q5 (XSIPLUGINUI part)

The wizard ids 7165–7197 listed in the note: 7165 "Please specify a name for the command."; all others
are in `data/si/dict.json` under `XSIPLUGINUI` with the meanings the note gives from the constant
names. `EXTSYFLEX` and `XSIACTION2` are not in the repo (still open).

### cmd-b15a-modeltasks.md (XSIMODELTASKS / error ids)

XSIMODELTASKS has records 1–31 only. 0x13 "The model delta %s has been deleted since it is not needed
anymore." (warning), 0x14 "Couldn't save model - no customfileexport event available for this
extension: ", 0x15 "Couldn't load model - no customfileimport event available for this extension: ",
0x16 "The file %s could not be found. The reference model will be offloaded.", 0x17 "All Reference
Model commands are not available in the Mod Tool version", 0x1c "Unable to save file to disk (check
target path)". The larger ids are XSIMSGCAT records (rule of section 2): 0x33 "Wrong file kind: < %s >",
0x38 "This object has no model.", 0x51 "Read-only destination: %s", 0xa0 "Low disk space for %s",
0x11c "The filename argument specified \"%s\" cannot be found."

### cmd-b7a-uitasks-group-view-binary.md Q1: closed (by section 2)

XSIMSGCAT records: 0x17 "File not found: %s.", 0x1e "Command was cancelled.", 0x26 "File %s has been
copied into %s", 0x3b "The file already exist: %s.", 0x6f "Invalid objects used for this operation.",
0x79 "Could not find annotation or synoptic view attachements", 0x7a "Synoptic property is empty",
0x3eb "Argument %Ld is invalid", 1000 "Unspecified failure".

### cmd-b12a / b12b / b12c / b12d / b12e / b19c (XSIOPTASKS and task ids)

| Id | Dictionary | Text |
|----|-----------|------|
| 0x3ef | XSIOPTASKS | Pick Constraining |
| 0x3fa | XSIOPTASKS | Pick Element |
| 0x407 | XSIOPTASKS | Operator writing on the geometry cannot be moved at the top of its stack. |
| 0x409 | XSIOPTASKS | This generator operator transfers some shapes or envelope weight props. If they are used i… (full text in `dict.json`) |
| 0x40a | XSIOPTASKS | Only part of the envelope weights or shape keys are currently transferred on the output ge… (full text in `dict.json`) |
| 0x415 | XSIOPTASKS | Attribute not found.  Could not remove attribute. |
| 0x417 | XSIOPTASKS | Output ports cannot be removed. |
| 0x41c / 0x41d / 0x41e | XSIOPTASKS | Invalid component data type. / Invalid component context type. / Invalid component structure type. |
| 0x425 | XSIOPTASKS | ICETrees in a referenced model cannot be modified! |
| 0x428 | XSIOPTASKS | Selected cluster does not match envelope cluster type. |
| 0x429–0x42c | XSIOPTASKS | Vertex / Edge / Polygon / Subsurface cluster expected. |
| 0x42e | XSIOPTASKS | Invalid port data type. |
| 0x42f | XSIOPTASKS | Cannot set port type. Port is already connected. |
| 0x430 | XSIOPTASKS | Cannot set port type. Port does not support provided type. |
| 0x434 | XSIOPTASKS | Attribute %s does not exist or is not custom static |
| 0x435 | XSIOPTASKS | Attribute %s already exists |
| 0x437 | XSIOPTASKS | Attribute %s is in use |
| 0x438 | XSIOPTASKS | Attribute name '%s' is invalid |
| 0x1e | XSIMSGCAT | Command was cancelled. |
| 0x29 | XSIMSGCAT | Some input objects are invalid for this operator. |
| 0x5c–0x60 | XSIMSGCAT | Operation denied. It will cause evaluation problems. / Operation denied. It will cause cycles. / This operator cannot be moved. / This operator is already in place. / The operator specified is not attached to this object. |
| 0x6f | XSIMSGCAT | Invalid objects used for this operation. |
| 0x7b–0x7d | XSIMSGCAT | Invalid Selection. Select the operator or the input object after which the new picked input object will be inserted / … the input object that you want to remove. / … the input that you want to substitute for another. |
| 0x111–0x115 | XSIMSGCAT | Operator parameter is invalid. / Output is not related to an operator. / Non valid input clusters for operator. / Non valid input cluster properties for operator. / Non valid input properties for operator. |
| 0x162 | XSIMSGCAT | Returning already generated UV texture coordinate cluster property. None re-generated. |
| 0x174 | XSIMSGCAT | The exposed port you are trying to remove is connected outside of the compound. |
| 0x1d0 | XSIMSGCAT | Unable to complete reassigning points to specific deformers. '%s' does not belong to original deformers. |

cmd-b12d says these "are not in `data/si`": they were, but lost by the old parser.

### cmd-b8b Q1 (error-map part), cmd-b20b Q3 (message part)

XSIMSGCAT records: 0x3d "Too many input objects. Only %s was considered.", 0x8e "There is no
expression operator driving your parameter.", 0x8f "There is no interpolator driving this parameter.",
0x90 "There is no existing key at this index.", 0x9f "%s argument is invalid", 0x3eb "Argument %Ld is
invalid"; 0x34 "The group %s cannot be added to the model. ", 0x93 "All objects must belong to the same
partition within the same pass as the pass of the target partition.", 0x61 "Geometry does not contain
enough components.", 0x62 "Components must be of same type as in cluster."

## 4. Still open (dictionaries not in the repo)

`XSIFCURVE` (CMD-B8-XSIFCURVE, cmd-b8b Q1 `0x27`–`0x36`, cmd-b8c 0x24 / 0x3a), `XSIACTION2`,
`XSIPROPERTYTASKS`, `XSISHADERTASKS` (cmd-b16b item 5), `XSIGROUPTASKS` (string 11), `EXTSYFLEX`,
`EXTPOLYGONIZER`. Next PC session: copy `Application\Dictionary\en\*.dict` in full into `data/si/dict/`
(only 28 files are there) and rerun `python3 tools/parse_dict.py data/si/dict data/si/dict.json`.

## 5. For the wire agent

1. Run the `strings()` step of `tools/build_si_ui.py` (or the whole script) to regenerate
   `src/data/si/strings.json` from the fixed `data/si/dict.json`. Every `[XSITASKS n: text not in the
   dictionary]` / `[simsgcat n: …]` placeholder of `tasksB11bShared.ts` whose id is listed above then
   resolves. The id-0 special case in `strings()` is now dead code (no id 0 remains).
2. Any code that looked up an id-`0` text of a dictionary was reading a misparsed record; there is no
   such id.
3. Rerun `tools/build_ui_surface_audit.py`: it reads `dict.json` and saw only half of each table.
4. Where the wire used its own English wording for the messages above, switch to the dictionary text
   (via `siString` / `siMessage`).
