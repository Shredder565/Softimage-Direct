# Parse Softimage's default key map (XML) into keymap.json and keymap.md
import xml.etree.ElementTree as ET, json, sys, collections
SRC='/mnt/user-data/uploads/Softimage 2015 SP2/Application/keymaps/Softimage.xsikm'
OUT='/home/claude/work/a28/'
# keylists that belong to the UI (main window, 3D views, tools used in modelling)
RELEVANT=['','Global','XSI','View Shortcuts','Layout Shortcuts','Select Tool','Transform Tool','Transform Tool Proportional',
 'Tweak Tool','Tweak Tool Proportional','Tweak Normals Tool','Add Edge Tool','Curve Direct Manip Tool','Walk Tool','Drive Tool',
 'Virtual Slider Interactive Tool','Object View','Scene Explorer','Scene Search']
MOD={'DSCMD_CTRL':'Ctrl','DSCMD_SHIFT':'Shift','DSCMD_ALT':'Alt','DSCMD_MOD_SHIFT':'(Shift)','DSCMD_MOD_CTRL_SHIFT':'(Ctrl+Shift)'}
KEYN={'VK_ESCAPE':'Esc','VK_F1':'F1','VK_TAB':'Tab','VK_DELETE':'Delete','VK_BACK':'Backspace','VK_RETURN':'Enter','VK_SPACE':'Space',
 'VK_OEM_PLUS':'=','VK_OEM_MINUS':'-','VK_OEM_1':';','VK_OEM_2':'/','VK_OEM_3':'`','VK_OEM_4':'[','VK_OEM_5':'\\','VK_OEM_6':']','VK_OEM_7':"'",
 'VK_OEM_COMMA':',','VK_OEM_PERIOD':'.','VK_INSERT':'Insert','VK_HOME':'Home','VK_END':'End','VK_PRIOR':'PageUp','VK_NEXT':'PageDown',
 'VK_UP':'Up','VK_DOWN':'Down','VK_LEFT':'Left','VK_RIGHT':'Right','VK_ADD':'Num+','VK_SUBTRACT':'Num-','VK_MULTIPLY':'Num*','VK_DIVIDE':'Num/','VK_APPS':'Menu'}
def keyname(k):
    if k is None: return None
    if k in KEYN: return KEYN[k]
    if k.startswith('VK_NUMPAD'): return 'Num'+k[9:]
    if k.startswith('VK_F') and k[4:].isdigit(): return k[3:]
    return k
root=ET.parse(SRC).getroot()
out=[];lists=[]
for kl in root.iter('keylist'):
    n=kl.get('name');ks=kl.findall('key');lists.append({'keylist':n,'guid':kl.get('guid'),'commands':len(ks),'bound':sum(1 for k in ks if k.get('key')),'relevant':n in RELEVANT})
    for k in ks:
        f=int(k.get('flags') or 0);mods=[MOD[m] for m in (k.get('modifier') or '').split('|') if m]
        sc=None
        if k.get('key'):
            plain=[m for m in mods if not m.startswith('(')];opt=[m for m in mods if m.startswith('(')]
            sc='+'.join(plain+[keyname(k.get('key'))])+(' '+' '.join(opt)+' allowed' if opt else '')
        out.append({'keylist':n,'name':k.get('name'),'key':k.get('key'),'modifier':k.get('modifier'),'mods':mods,'shortcut':sc,
                    'guid':k.get('guid'),'flags':f,'flags_hex':hex(f),'supra':bool(f&0x200) and bool(k.get('key')),'relevant':n in RELEVANT})
json.dump({'source':SRC,'keymap':root.find('keymap').get('name'),
  'notes':{'supra':'flags bit 0x200 is set on every tool-activating key (Translate/Rotate/Scale, selection tools, Navigation, Tweak, topology tools, paint tools, Walk keys, proportional R): taken as the hold-to-use (supra) mark',
           '(Shift)':'DSCMD_MOD_SHIFT: the key works with or without Shift held'},
  'keylists':lists,'bindings':out},open(OUT+'keymap.json','w'),indent=1)
md=['# Softimage 2015 SP2 default key map (Softimage.xsikm)','',
 'Parsed from `%s`. %d keylists, %d commands, %d with a key. `supra` = flags bit 0x200 (hold-to-use tool key). `(Shift) allowed` = DSCMD_MOD_SHIFT.'%(SRC,len(lists),len(out),sum(1 for b in out if b['key'])),'',
 '| keylist | commands | with a key | UI/Model |','|---|---|---|---|']
md+=['| %s | %d | %d | %s |'%(l['keylist'] or '(application)',l['commands'],l['bound'],'yes' if l['relevant'] else '') for l in lists]
for l in lists:
    md+=['','## '+(l['keylist'] or '(application, no name)')+(' (UI/Model)' if l['relevant'] else ''),'','| command | key | supra | flags |','|---|---|---|---|']
    bs=[b for b in out if b['keylist']==l['keylist']]
    md+=['| %s | %s | %s | %s |'%(b['name'].replace('|','\\|'),(b['shortcut'] or '').replace('|','\\|'),'hold' if b['supra'] else '',b['flags_hex']) for b in bs if b['key']]
    nk=[b['name'] for b in bs if not b['key']]
    if nk: md+=['','No key (%d): '%len(nk)+', '.join(nk)]
open(OUT+'keymap.md','w').write('\n'.join(md)+'\n')
print(len(out),sum(1 for b in out if b['key']),sum(1 for b in out if b['key'] and b['relevant']))
