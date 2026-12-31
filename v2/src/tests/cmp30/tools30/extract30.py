# Builds /home/claude/preview-src/cmp30/panels.json from the Softimage 2015 SP2 install files.
# Every control lists where it was read from.  Where the files give only part of a fact
# (e.g. a caption drawn at run time) the entry says so in "note".
import json, os, re, struct, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pefile
A = "/mnt/user-data/uploads/Softimage 2015 SP2/Application/"
B = A + "bin/"

def ustr(d, p):
    q = p
    while d[q:q+2] != b'\0\0': q += 2
    return d[p:q].decode('utf-16le', 'replace'), q+2

def al4(p): return (p+3) & ~3

def menu_res(dll):
    pe = pefile.PE(B+dll); out = {}
    for t in pe.DIRECTORY_ENTRY_RESOURCE.entries:
        if t.id != 4: continue
        for e in t.directory.entries:
            da = e.directory.entries[0].data.struct; d = pe.get_data(da.OffsetToData, da.Size)
            def rd(p):
                items = []
                while True:
                    fl = struct.unpack_from('<H', d, p)[0]; p += 2
                    if fl & 0x10:
                        t_, p = ustr(d, p); sub, p = rd(p); items.append([t_, sub])
                    else:
                        mid = struct.unpack_from('<H', d, p)[0]; p += 2; t_, p = ustr(d, p)
                        items.append([t_, mid] if t_ else 0)
                    if fl & 0x80: return items, p
            out[e.id] = rd(4)[0]
    return out

def clean(s):
    s = s.split('\t')[0].replace('&&', '\x01').replace('&', '').replace('\x01', '&')
    return s.strip() if s.strip() else s

def conv(items):
    """resource menu -> [label, [children]] / label / 0 (separator)"""
    out = []
    for it in items:
        if it == 0: out.append(0); continue
        t, x = it
        if isinstance(x, list): out.append([clean(t), conv(x)])
        else: out.append(clean(t))
    # drop leading separators that the resource keeps as anchors
    while out and out[0] == 0: out.pop(0)
    return out

def dlginit(dll):
    pe = pefile.PE(B+dll); out = {}
    for t in pe.DIRECTORY_ENTRY_RESOURCE.entries:
        if t.id != 240: continue
        for e in t.directory.entries:
            da = e.directory.entries[0].data.struct; d = pe.get_data(da.OffsetToData, da.Size)
            props = {}; p = 0
            while p < len(d)-12:
                if d[p] == 8 and d[p+1] == 0:
                    l1, l2 = struct.unpack_from('<II', d, p+4)
                    if l1 == l2 and 2 <= l1 < 64 and l1 % 2 == 0:
                        try: name = d[p+12:p+12+l1].decode('utf-16le')
                        except Exception: name = None
                        if name and name.isalnum():
                            q = p+12+l1; vl = struct.unpack_from('<I', d, q)[0]
                            if vl < 4000:
                                props[name] = d[q+4:q+4+vl].decode('utf-16le', 'replace'); p = q+4+vl; continue
                p += 1
            out[e.id] = props
    return out

def regions(props):
    R = [list(map(int, r.split()[1:])) for r in props['Regions'].split(',')]
    cap = props['Caption'].split('\t'); tip = props['Tooltip'].split('\t')
    return [dict(i=i, rect=r, caption=cap[i].strip() if i < len(cap) else '', tooltip=tip[i].strip() if i < len(tip) else '') for i, r in enumerate(R)]

def dictionary():
    D = A + "Dictionary/en/"; out = {}
    for fn in os.listdir(D):
        b = open(D+fn, 'rb').read(); p = 8; ents = {}
        while p+4 <= len(b):
            i = struct.unpack('>I', b[p:p+4])[0]; p += 4; q = p
            while q+1 < len(b) and not (b[q] == 0 and b[q+1] == 0): q += 2
            ents[i] = b[p:q].decode('utf-16le', 'replace'); p = al4(q+2)
        out[fn.split('.')[0]] = ents
    return out

M = menu_res('mcp.dll'); DI = dlginit('mcp.dll'); TB = menu_res('toolbarobj.dll'); VM = menu_res('vm.dll'); VC = menu_res('viewcontrol.dll')
XE = menu_res('XSI.exe'); OV = menu_res('objectview.dll'); DC = dictionary()
MCPD = DC['XSIMCP']; VCD = DC['XSIVIEWCONTROL']; VMD = DC['XSIVM']; TBO = DC['XSITOOLBAROBJ']
def mm(menus, mid): return conv(menus[mid][0][1])           # contents under the menu's single top item
def reg(dlg): return regions(DI[dlg])

def C(name, kind, src, **k):
    c = dict(name=name, kind=kind, src=src); c.update({a: b for a, b in k.items() if b not in (None, '', [])}); return c

P = {}
# ------------------------------------------------------------------ MCP: Select
r = reg(9200); s = 'mcp.dll dialog 9200 (Selection Panel) DLGINIT region '
P['MCP.Select'] = dict(source='mcp.dll dialog 9200 + DLGINIT (regions, captions, tooltips), bitmap SELEC1U, menus 201/353/356/470, XSIMCP.dict', controls=[
 C('Select', 'header-menu', s+'0; menu 201', menu=mm(M, 201)[:0] or conv(M[201][0][1]), note='panel title; clicking it opens the Select menu (mcp.dll menu 201 "Select")'),
 C('Select Tool', 'tool', s+'1', tooltip=r[1]['tooltip'], label='(arrow icon)'),
 C('Group', 'toggle', s+'2', caption=r[2]['caption'], tooltip=r[2]['tooltip']),
 C('Center', 'toggle', s+'8', caption=r[8]['caption'], tooltip=r[8]['tooltip']),
 C('Object', 'filter', s+'3', caption=r[3]['caption'], tooltip=MCPD[5012]),
 C('Point', 'filter', s+'4', caption='Point', tooltip=MCPD[5013], note='caption is drawn at run time; the dictionary names this button "Point Selection Filter"'),
 C('Edge', 'filter', s+'16', caption='Edge', tooltip=r[16]['tooltip'], note='caption drawn at run time (component filter); not in the files'),
 C('Polygon', 'filter', s+'5', caption='Polygon', tooltip=r[5]['tooltip'], note='caption drawn at run time (component filter); not in the files'),
 C('Additional Component or Object Filter', 'filter', s+'6', tooltip=r[6]['tooltip'], note='caption is the chosen filter, drawn at run time'),
 C('Click to select additional filter', 'menu', s+'7; menu 356', tooltip=r[7]['tooltip'], menu=conv(M[356][0][1])),
 C('Object Selection', 'field', 'mcp.dll dialog 9200 EDIT 267; XSIMCP.dict 267', tooltip=MCPD[267].lstrip('#')),
 C('Sub-object Selection', 'field', 'mcp.dll dialog 9200 EDIT 269; XSIMCP.dict 269', tooltip=MCPD[269].lstrip('#')),
 C('Select Parent', 'button', s+'12; XSIMCP.dict 5014', tooltip=MCPD[5014]),
 C('Select Previous Sibling', 'button', s+'13; XSIMCP.dict 5015; right-click menu 470', tooltip=MCPD[5015], menu=conv(M[470][0][1])),
 C('Select Next Sibling', 'button', s+'14; XSIMCP.dict 5016; right-click menu 470', tooltip=MCPD[5016], menu=conv(M[470][0][1])),
 C('Explore', 'menu', s+'9; menu 353', caption=r[9]['caption'], tooltip=r[9]['tooltip'], menu=conv(M[353][0][1])),
 C('Scene', 'button', s+'10', caption=r[10]['caption'], tooltip=r[10]['tooltip']),
 C('Selection', 'button', s+'15', caption=r[15]['caption'], tooltip=r[15]['tooltip']),
 C('Clusters', 'button', s+'11', caption=r[11]['caption'], tooltip=r[11]['tooltip']),
])
P['MCP.Select']['controls'][0]['menu'] = conv(M[201][0][1])
# ------------------------------------------------------------------ MCP: Transform
r = reg(9400); s = 'mcp.dll dialog 9400 (Transformation Panel) DLGINIT region '
def srt(L, tool, i_tool, i3, ia, dtool, dax, tip3):
    out = [C(L+' X', 'field', 'mcp.dll dialog 9400 EDIT 60x', note='value field left of the axis button'),
           C(dax[0], 'axis', s+str(ia[0])+'; XSIMCP.dict', label='x'),
           C(dtool, 'tool', s+str(i_tool)+'; XSIMCP.dict', label=tool),
           C(L+' Y', 'field', 'mcp.dll dialog 9400 EDIT 60x'),
           C(dax[1], 'axis', s+str(ia[1]), label='y'),
           C(tip3, 'axis', s+str(i3), label='(3-axis icon)'),
           C(L+' Z', 'field', 'mcp.dll dialog 9400 EDIT 60x'),
           C(dax[2], 'axis', s+str(ia[2]), label='z')]
    return out
ctl = [C('Transform', 'header-menu', s+'0; menu 204', menu=conv(M[204][0][1]))]
ctl += srt('Scale', 's', 1, 7, (4, 5, 6), MCPD[5017], [MCPD[5018], MCPD[5019], MCPD[5020]], r[7]['tooltip'])
ctl += srt('Rotation', 'r', 2, 21, (15, 16, 17), MCPD[5021], [MCPD[5022], MCPD[5023], MCPD[5024]], r[21]['tooltip'])
ctl += srt('Translation', 't', 3, 22, (18, 19, 20), MCPD[5025], [MCPD[5026], MCPD[5027], MCPD[5028]], r[22]['tooltip'])
tips = {'Global': MCPD[5037], 'Local': MCPD[5034], 'View': MCPD[5036], 'Par': MCPD[5030], 'Ref': MCPD[5035], 'Plane': MCPD[5033], 'COG': MCPD[5029], 'Prop': MCPD[5031], 'Sym': MCPD[5032]}
order = sorted([x for x in r if x['caption'] in tips], key=lambda x: (x['rect'][1]//10, x['rect'][0]))
for x in order:
    k = x['caption']; c = C(k, 'mode', s+str(x['i'])+'; tooltip XSIMCP.dict', caption=k, tooltip=tips[k])
    if k == 'Ref': c['menu'] = conv(M[482][0][1]); c['src'] += '; right-click menu 482'
    if k == 'Plane': c['menu'] = conv(M[482][0][1]); c['src'] += '; right-click menu 482'
    if k == 'Sym': c['menu'] = conv(M[483][0][1]); c['src'] += '; right-click menu 483'
    ctl.append(c)
P['MCP.Transform'] = dict(source='mcp.dll dialog 9400 + DLGINIT, bitmap SRTU, menus 204/482/483, XSIMCP.dict 5017-5037', controls=ctl,
    disabled_in_original=[x['tooltip'] for x in r if 'enabled one day' in x['tooltip']],
    note='Regions 23-25 are 6x6 "reset xfo" spots whose tooltip says they are not enabled; left out. Field/axis/tool order is the panel read row by row.')
# ------------------------------------------------------------------ MCP: Snap
r = reg(10000); s = 'mcp.dll dialog 10000 (Snap Panel) DLGINIT region '
P['MCP.Snap'] = dict(source='mcp.dll dialog 10000 + DLGINIT, bitmap SNAPU, menus 10002/10004-10006', controls=[
 C('Snap', 'header-menu', s+'0; menu 10002', menu=conv(M[10002][0][1])),
 C(r[1]['tooltip'], 'toggle', s+'1', label='ON'),
 C(r[2]['tooltip'], 'toggle', s+'2; right-click menu 10004', label='(points icon)', menu=conv(M[10004][0][1])),
 C(r[3]['tooltip'], 'toggle', s+'3; right-click menu 10005', label='(segments icon)', menu=conv(M[10005][0][1])),
 C(r[4]['tooltip'], 'toggle', s+'4; right-click menu 10006', label='(facets icon)', menu=conv(M[10006][0][1])),
 C(r[5]['tooltip'], 'toggle', s+'5', label='(grid icon)'),
])
# ------------------------------------------------------------------ MCP: Constrain
r = reg(9500); s = 'mcp.dll dialog 9500 (Constraint Panel) DLGINIT region '
P['MCP.Constrain'] = dict(source='mcp.dll dialog 9500 + DLGINIT, bitmap CONSTU, menu 293, XSIMCP.dict 5004/5005', controls=[
 C('Constrain', 'header-menu', s+'0; menu 293', menu=conv(M[293][0][1])),
 C('Parent', 'tool', s+'1', caption=r[1]['caption'], tooltip=MCPD[5004]),
 C('Cut', 'button', s+'2', caption=r[2]['caption'], tooltip=MCPD[5005]),
 C('CnsComp', 'toggle', s+'3', caption=r[3]['caption'], tooltip=r[3]['tooltip']),
 C('ChldComp', 'toggle', s+'4', caption=r[4]['caption'], tooltip=r[4]['tooltip']),
])
# ------------------------------------------------------------------ MCP: Edit
r = reg(346); s = 'mcp.dll dialog 346 (Edit Panel) DLGINIT region '
P['MCP.Edit'] = dict(source='mcp.dll dialog 346 + DLGINIT, bitmap EDITU, menu 203, XSIMCP.dict 201/202/10004/10005', controls=[
 C('Edit', 'header-menu', s+'0; menu 203', menu=conv(M[203][0][1])),
 C('Freeze', 'button', s+'1', caption=r[1]['caption'], tooltip=r[1]['tooltip']),
 C('Group', 'button', s+'2', alt=['Cluster'], caption='Group', resource_caption=r[2]['caption'], tooltip=r[2]['tooltip'], note='resource caption is "Cluster"; the dictionary holds Group/Cluster/Ungroup/Uncluster for the run-time caption, which follows the selection (objects: Group)'),
 C(r[3]['tooltip'], 'button', s+'3', label='+'),
 C(r[4]['tooltip'], 'button', s+'4', label='-'),
 C('Freeze M', 'button', s+'5', caption=r[5]['caption'], tooltip=r[5]['tooltip']),
 C('Immed', 'toggle', s+'6', caption=r[6]['caption'], tooltip=r[6]['tooltip']),
])
# ------------------------------------------------------------------ MCP switcher (layout)
P['MCP.Tabs'] = dict(source='layouts/default.xsily: tray switcher "mcp" children displaynames', controls=[
 C('MCP', 'tab', 'default.xsily switcher mcp, child 1 displayname'), C('KP/L', 'tab', 'default.xsily child 2 displayname'), C('PPG', 'tab', 'default.xsily child 3 displayname')])
# ------------------------------------------------------------------ Model toolbar
T = TB[204]; ctl = [C('Model', 'module', 'toolbarobj.dll menu 204 is the Model toolbar; module menus 204/237/234/205/297/303', note='module name shown at the top of the toolbar')]
for sec, kids in T:
    ctl.append(C(clean(sec), 'section', 'toolbarobj.dll menu 204 top item'))
    for k in kids:
        if k == 0: continue
        ctl.append(C(clean(k[0]), 'menu', 'toolbarobj.dll menu 204 > '+clean(sec), section=clean(sec), menu=conv(k[1])))
P['Toolbar.Model'] = dict(source='toolbarobj.dll menu 204; layouts/default.xsily frame toolbar_panel (Toolbar Panel)', controls=ctl)
# ------------------------------------------------------------------ bottom
P['Bottom.Timeline'] = dict(source='layouts/default.xsily frame "timeline" (type Timeline, dopesheet=true) under the viewers; views/timeline.xsivw has no content', controls=[C('Timeline', 'timeline', 'default.xsily frame timeline')])
P['Bottom.Timerange'] = dict(source='layouts/default.xsily frame "timerange"; views/timerange.xsivw has no content', controls=[C('Timerange', 'timerange', 'default.xsily frame timerange', note='inner controls (start/end fields, range bar) are not in the files')])
ps = open(A+'toolbars/PanelSwitcher.xsitb', encoding='latin-1').read()
ctl = []
for m in re.finditer(r'<item type="scriptbutton" label="([^"]+)"[^>]*tooltip="([^"]+)">\s*<scripttext>(.*?)</scripttext>', ps, re.S):
    body = m.group(3).replace('&lt;', '<').replace('&gt;', '>').replace('&quot;', '"')
    ctl.append(C(m.group(1), 'button', 'toolbars/PanelSwitcher.xsitb', tooltip=m.group(2), script=re.sub(r'\s+', ' ', body.replace('<![CDATA[', '').replace(']]>', '')).strip()[:200]))
P['Bottom.PanelSwitcher'] = dict(source='toolbars/PanelSwitcher.xsitb; default.xsily frame panel_switcher (260 px, bottom left)', controls=ctl)
P['Bottom.CommandLine'] = dict(source='default.xsily frame command_line (type Command Line); views/commandline.xsivw has no content', controls=[C('Command Line', 'field', 'default.xsily frame command_line', note='inner layout not in the files')],
    note='the status / mouse-hint line is drawn by the main window; no file describes it')
r = reg(9700); s = 'mcp.dll dialog 9700 (Playback Panel) DLGINIT region '
icon = {1: ('Previous Frame', 5009), 2: ('Next Frame', 5008), 3: ('First Frame', 5006), 8: ('Play Backwards from the End Frame', 5010), 4: ('Stop', None), 10: ('Play Forwards from the Start Frame', 5011), 5: ('Last Frame', 5007)}
ctl = [C('Playback', 'header-menu', s+'0; menu 219', menu=conv(M[219][0][1]))]
for i in sorted(range(1, 11), key=lambda i: r[i]['rect'][0]):
    if i in icon:
        n, d = icon[i]; ctl.append(C(n, 'button', s+str(i)+('; XSIMCP.dict %d' % d if d else ''), note='name given to this icon by its shape (bitmap PLAYU); the files hold the tooltips but not which icon carries which' if i in (1, 2, 3, 5, 8, 10) else 'square icon; no tooltip in the files'))
    else:
        ctl.append(C(r[i]['tooltip'], 'toggle', s+str(i)))
    if i == 9: ctl.append(C('Current Frame', 'field', 'mcp.dll dialog 9700 EDIT 264 (x=235 dlu); XSIMCP.dict 264'))
P['Bottom.Playback'] = dict(source='mcp.dll dialog 9700 + DLGINIT, bitmap PLAYU, menu 219, XSIMCP.dict 5006-5011', controls=ctl,
    note='"Play All Frames VS. Real-Time Playback" caption is drawn at run time (dictionary 10006-10008: All, RT, RT%)')
r = reg(9800); s = 'mcp.dll dialog 9800 (Animation Panel) DLGINIT region '
P['Bottom.Animation'] = dict(source='mcp.dll dialog 9800 + DLGINIT, bitmap 522/465 (Animation panel), menu 202, XSIMCP.dict', order='column by column (left, then top): the panel is a horizontal strip two rows high', controls=[
 C('Animation', 'header-menu', s+'0 (0,0); menu 202', menu=conv(M[202][0][1])),
 C(r[2]['tooltip'], 'toggle', s+'2 (0,25)', label='Auto'),
 C('Previous Key', 'button', s+'1 (36,25); XSIMCP.dict 5000'),
 C('Next Key', 'button', s+'4 (54,25); XSIMCP.dict 5001'),
 C('Set Key', 'button', s+'3 (72,4); XSIMCP.dict 5002/5040/5041 (key icon)', alt=['Set Key on Keyable Parameters','Set Key on Marked Parameters','Set Key on Marked Keyable Parameters'], note='tooltip depends on the key mode (marked / keyable / marked keyable)'),
 C('Character Key Set', 'field', s+'8 (107,0)', note='caption "Need To Set This Text" in the resource; XSIMCP.dict 10011 "(No Character Key Sets Found)"'),
 C('Marked Parameter', 'field', s+'6 (107,23); XSIMCP.dict 285', tooltip=r[6]['tooltip']),
 C(r[9]['tooltip'], 'menu', s+'9 (264,0)'),
 C(r[10]['tooltip'], 'menu', s+'10 (335,0)', note='not drawn in the bitmap; shown when layers exist'),
 C('Clear Marking', 'button', s+'7 (336,23); XSIMCP.dict 5003', note='icon "C" in the bitmap; the resource puts the tooltip "Lock/Unlock Marking" on this region and none on the lock icon, so which of the two carries which name is inferred'),
 C(r[11]['tooltip'], 'field', s+'11 (360,0)'),
 C('Lock/Unlock Marking', 'toggle', s+'5 (360,23)'),
])
# ------------------------------------------------------------------ viewport header
cams = ['Camera', 'User', 'Top', 'Bottom', 'Front', 'Back', 'Right', 'Left']
P['Viewport.Header'] = dict(source='vm.dll menus 202/272/290, viewcontrol.dll menus 101/102/128, objectview.dll menu 202 (display modes, Object View copy), XSIVIEWCONTROL.dict 10-12, XSIVM.dict', controls=[
 C('View letter', 'menu', 'vm.dll menu 272 (RESIZE); XSIVM.dict 312', menu=conv(VM[272][0][1]), label='A/B/C/D'),
 C('Camera menu', 'menu', 'viewcontrol.dll menu 101 (bottom part); camera list is built at run time (XSIVM.dict 306-311, 319-321)', menu=conv(VC[101][0][1]), note='the list of cameras/views above these entries is made at run time and is not in the files'),
 C('MemoCam', 'button', 'XSIVM.dict 315-317 (MemoCam messages)', note='count (4) and look not in the files'),
 C(VCD[10], 'button', 'XSIVIEWCONTROL.dict 10', label='x'),
 C(VCD[11], 'button', 'XSIVIEWCONTROL.dict 11', label='y'),
 C(VCD[12], 'button', 'XSIVIEWCONTROL.dict 12', label='z'),
 C('Show menu', 'menu', 'viewcontrol.dll menu 102 (visibility / eye menu)', menu=conv(VC[102][0][1])),
 C('Display mode menu', 'menu', 'objectview.dll menu 202 (the Object View copy of the display menu; the main viewer builds its own at run time)', menu=conv(OV[202][0][1]), note='proxy source'),
 C('Mute/Solo', 'menu', 'vm.dll menu 290', menu=conv(VM[290][0][1])),
], default_views={'A': 'Top', 'B': 'Camera', 'C': 'Front', 'D': 'Right'}, default_views_note='vm.dll menu 202 lists Top, Right, Perspective, Front; which pane holds which is not in the files',
   note='The order of the header controls is not in the files; the order here is AfterImage\'s and is not compared.')
# ------------------------------------------------------------------ menu bar
mb = XE[128]
def top(name):
    for t, k in mb:
        if clean(t) == name: return conv(k)
P['MenuBar'] = dict(source='XSI.exe menu 128 (File, Edit, View, Display, Window, Help); XSI.exe menu 344 (the full File menu that replaces 128\'s)', controls=[
 C('File', 'menu', 'XSI.exe menu 344', menu=conv(XE[344][0][1])),
 C('Edit', 'menu', 'XSI.exe menu 128 > Edit', menu=top('Edit'), note='"Edit Insertion Point" is filled at run time'),
 C('View', 'menu', 'XSI.exe menu 128 > View', menu=top('View'), note='"View insertion point" is filled at run time (the views list)'),
 C('Display', 'menu', 'XSI.exe menu 128 > Display', menu=top('Display'), note='only an insertion point in the files'),
 C('Window', 'menu', 'XSI.exe menu 128 > Window', menu=top('Window')),
 C('Help', 'menu', 'XSI.exe menu 128 > Help', menu=top('Help')),
 C('Construction Mode', 'menu', 'toolbarobj.dll menu 291; XSITOOLBAROBJ.dict 40811-40814', menu=[TBO[40811], TBO[40812], TBO[40813], TBO[40814]]),
])
json.dump(dict(generated_by='tools30/extract30.py', install=A, panels=P), open('/home/claude/preview-src/cmp30/panels.json', 'w'), indent=1)
for k, v in P.items(): print(k, len(v['controls']), [c['name'] for c in v['controls']])
