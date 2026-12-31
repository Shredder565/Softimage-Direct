# writes src/engine30.js: the menu texts read from the install (panels.json) followed by the hand-written code in tools30/engine30_code.js
import json
P=json.load(open('/home/claude/preview-src/cmp30/panels.json'))['panels']
def ctl(panel,name): return next(c for c in P[panel]['controls'] if c['name']==name)
conv0=lambda items:[0 if it==0 else [it[0],conv0(it[1])] if isinstance(it,list) else [it,0] for it in items]
D=dict(select=ctl('MCP.Select','Select')['menu'],filter=ctl('MCP.Select','Click to select additional filter')['menu'],sibling=ctl('MCP.Select','Select Next Sibling')['menu'],
 explore=ctl('MCP.Select','Explore')['menu'],transform=ctl('MCP.Transform','Transform')['menu'],reference=ctl('MCP.Transform','Ref')['menu'],symmetry=ctl('MCP.Transform','Sym')['menu'],
 snap=ctl('MCP.Snap','Snap')['menu'],snapPoints=ctl('MCP.Snap','Snap to Points')['menu'],snapSegments=ctl('MCP.Snap','Snap to Segments')['menu'],snapFacets=ctl('MCP.Snap','Snap to Facets')['menu'],
 constrain=ctl('MCP.Constrain','Constrain')['menu'],edit=ctl('MCP.Edit','Edit')['menu'],playback=ctl('Bottom.Playback','Playback')['menu'],animation=ctl('Bottom.Animation','Animation')['menu'],
 letter=ctl('Viewport.Header','View letter')['menu'],camera=ctl('Viewport.Header','Camera menu')['menu'],show=ctl('Viewport.Header','Show menu')['menu'],display=ctl('Viewport.Header','Display mode menu')['menu'],
 file=conv0(ctl('MenuBar','File')['menu']))
code=open('/home/claude/work/a30/tools30/engine30_code.js').read()
out='// engine30: main window panels as in Softimage 2015\'s default Model layout. Menu texts below are read from the install by tools30/extract30.py (panels.json).\nconst SI30='+json.dumps(D,separators=(',',':'))+';\n'+code
open('/home/claude/preview-src/engine30.js','w').write(out); print(len(out))
