# compare30.py: AfterImage's main-window panels against panels.json (read from the Softimage 2015 SP2 install by tools30/extract30.py).
# Per panel: every control in order with its label and whether it does something, then MATCH / MISSING / EXTRA / DIFFERENT and totals.
# "Does something" is measured, not taken from a flag: the page is reloaded, a small scene is built, the control is clicked (fields: the
# scene is changed and the field must follow it; command line: a command is entered), and the app state before and after is compared.
#   live  = the state changed and the control did not report itself as recorded only
#   rec   = shown and marked recorded only (italic / "recorded only" message), as the existing convention does
#   DEAD  = neither: a control that looks like it works but did nothing  (must be 0)
# Menus opened by a control are read from the screen (every submenu opened) and compared item by item, separators included.
# Usage: python3 compare30.py [-v]      (-v lists every menu item)
import asyncio, json, sys, difflib, re
from playwright.async_api import async_playwright
URL = 'file:///home/claude/afterimage.html'
PJ = json.load(open('/home/claude/preview-src/cmp33/panels33.json'))['panels']
VERB = '-v' in sys.argv
norm = lambda s: re.sub(r'\s+', ' ', str(s or '')).strip()

SNAP = r"""()=>JSON.stringify({o:objs.map(o=>[o.name,o.kind,o.pos,o.rot,o.scl,(o.v||[]).length,(o.f||[]).length,o.parent||'',!!o.hidden,(o.members||[]).join(),(o.stack||[]).length,Object.keys(o.keys||{}).length,(o.cns||[]).length,JSON.stringify(o.clusters||[]),JSON.stringify((o.v||[]).slice(0,4))]),
 s:sels.map(o=>o.name),comp,cs:[...cs],tool,frame,pl:!!playing,loop,axm,immed,picking,cp:typeof cnsPick!=='undefined'?String(cnsPick):'',
 V:V.map(v=>[v.n,v.mode,JSON.stringify(v.show),v.zoom,v.d.className,v.d.style.display]),vs:$('#views').className+$('#views').style.gridTemplate,
 disp:['#left','#right','#range','#tl','#bot','#ppg','#help','#alt','#ask'].map(q=>{const e=$(q);return e?getComputedStyle(e).display:''}),ex:[...document.querySelectorAll('#exp')].map(e=>e.style.display).join(),
 pops:pops.length,on:[...document.querySelectorAll('button.on')].map(b=>b.textContent+'/'+b.title).join('|'),cam:[yaw,pitch,dist],undo:undoS.length,
 tools:$('#tools').textContent,help:$('#help')?$('#help').textContent.length+$('#help').style.display:'',tab:($('#alt')||{}).dataset?$('#alt').dataset.t:'',cm:$('#cmode').value})"""
SETUP = r"""()=>{closeAll();objs=[];setSel([]);undoS=[];cs.clear();comp='object';setComp();setTool('select');setFrame(1);
 prim('Sphere','polymsh',1);const sp=sel;prim('Cube','polymsh',1);const cu=sel;cu.parent=sp.name;cu.pos=[2,0,0];prim('Cone','polymsh',1);const co=sel;co.parent=sp.name;co.pos=[-2,0,0];
 setSel([cu]);run('ApplyOp "Twist"');cu.keys={1:{pos:[2,0,0],rot:[0,0,0],scl:[1,1,1]},10:{pos:[2,1,0],rot:[0,0,0],scl:[1,1,1]}};setSel([cu]);changed();say('ready')}"""
# a few controls need a situation in which they can act; this is the situation, not the answer
PRE = {
 'Add to Cluster or Group': "()=>{const a=objs.find(o=>o.name.startsWith('cone'));setSel([a]);group();const g=sel;setSel([g,objs.find(o=>o.name.startsWith('cube'))]);changed()}",
 'Remove from Group or Cluster': "()=>{setSel([objs.find(o=>o.name.startsWith('cube'))]);group();setSel([objs.find(o=>o.name.startsWith('cube'))]);changed()}",
 'Select Tool': "()=>setTool('t')",
 'View': "()=>{[...document.querySelectorAll('[data-grp=ref]')].find(b=>b.textContent==='Global').click()}",
 'MCP': "()=>tab('PPG')", 'Reset': "()=>setMax(1)",
 'Previous Frame': "()=>setFrame(5)", 'First Frame': "()=>setFrame(5)", 'Previous Key': "()=>setFrame(5)", 'Stop': "()=>play(true)",
 'LMB: Top view, MMB: Bottom view (hold Shift to frame)': "()=>{V[0].n='Front';draw()}",
 'Object': "()=>{const b=[...document.querySelectorAll('[data-grp=comp]')].find(x=>x.textContent==='Point');b.click()}",
 'Group': "()=>{const c=objs.find(o=>o.name.startsWith('cube')),d=objs.find(o=>o.name.startsWith('cone'));setSel([c,d]);group();setSel([c]);changed()}",
}
FIELD_CHANGE = r"""()=>{const c=objs.find(o=>o.name.startsWith('cone'));c.pos=[3,4,5];c.rot=[10,20,30];c.scl=[2,3,4];setSel([objs[0],c]);changed();setFrame(7);fields&&fields();changed()}"""

PANELS = {  # panel -> JS returning [{text,title,rec,kind,sel}] in screen order; sel = a selector index into window.__ctl
 'MCP.Select': "hdr('Select')", 'MCP.Transform': "hdr('Transform')", 'MCP.Snap': "hdr('Snap')", 'MCP.Constrain': "hdr('Constrain')", 'MCP.Edit': "hdr('Edit')",
 'MCP.Tabs': "list([...document.querySelectorAll('#tabs button')])",
 'Toolbar.Model': "list([$('#module'),...$('#tools').children])",
 'Bottom.Timeline': "list([$('#tl')])", 'Bottom.Timerange': "list([$('#range')])",
 'Bottom.PanelSwitcher': "list([...document.querySelectorAll('#pswitch button')])",
 'Bottom.CommandLine': "list([$('#cmd')])",
 'Bottom.Playback': "between('#pbm','#anm')", 'Bottom.Animation': "between('#anm',null)",
 'Viewport.Header': "list([...V[0].d.querySelectorAll('.bar > button')])",
 'MenuBar': "list([...document.querySelectorAll('#menus .m'),$('#cmode')])",
}
HELP = r"""window.__ctl=[];
 window.list=els=>els.filter(Boolean).map(e=>{__ctl.push(e);return {i:__ctl.length-1,tag:e.tagName,text:(e.tagName==='SELECT'?e.value:e.tagName==='INPUT'?'':e.tagName==='CANVAS'?'':e.textContent).trim(),title:e.title||e.placeholder||'',
   rec:e.classList.contains('rec'),cls:e.className,ro:!!e.readOnly}});
 window.hdr=n=>{const h=$('#right .h[data-si='+n+']');const b=h.nextSibling;return list([h.querySelector('b'),...b.querySelectorAll('button,input,i')])};
 window.between=(a,b)=>{const out=[];let e=$(a);while(e&&(!b||e!==$(b))){out.push(e);e=e.nextElementSibling}return list(out)};
 window.readMenu=lv=>{const p=pops[lv];if(!p)return[];const out=[];[...p.children].forEach(d=>{if(d.tagName==='HR'){out.push(0);return}
   const t=d.textContent.replace(/^✓ /,'').trim();if(d.classList.contains('sub')){d.click();const k=readMenu(lv+1);closeFrom(lv+1);out.push([t,k])}
   else out.push([t,d.dataset.title?'title':d.classList.contains('live')?'live':d.classList.contains('rec')?'rec':'idle'])});return out};"""

def ai_name(c, si):
    """which Softimage control this AfterImage control shows, by the label rules; None if none"""
    t, ti = norm(c['text']), norm(c['title'])
    for s in si:
        names = [s['name']] + s.get('alt', []) + ([s['tooltip']] if s.get('tooltip') else [])
        if s.get('caption'):
            if t in [norm(s['caption'])] + [norm(a) for a in s.get('alt', [])]: return s['name']
        elif s['kind'] in ('header-menu', 'section', 'menu', 'tab', 'module') and s.get('label') is None and t == norm(s['name']): return s['name']
        elif ti in [norm(x) for x in names] or (s['kind'] in ('button', 'section', 'module', 'menu', 'tab', 'header-menu', 'toggle') and t in [norm(x) for x in names] and not s.get('label')): return s['name']
    return None

def align(si_names, ai_keys):
    out = []
    sm = difflib.SequenceMatcher(a=si_names, b=ai_keys, autojunk=False)
    for op, a1, a2, b1, b2 in sm.get_opcodes():
        if op == 'equal': out += [('MATCH', si_names[a1+k], b1+k) for k in range(a2-a1)]
        elif op == 'delete': out += [('MISSING', si_names[k], None) for k in range(a1, a2)]
        elif op == 'insert': out += [('EXTRA', None, k) for k in range(b1, b2)]
        else:
            n = min(a2-a1, b2-b1)
            out += [('DIFFERENT', si_names[a1+k], b1+k) for k in range(n)]
            out += [('MISSING', si_names[k], None) for k in range(a1+n, a2)] + [('EXTRA', None, k) for k in range(b1+n, b2)]
    # a Softimage control that is present but in another place: report it once, as DIFFERENT (order)
    miss = {o[1]: i for i, o in enumerate(out) if o[0] == 'MISSING'}
    for i, o in enumerate(out):
        if o[0] == 'EXTRA' and ai_keys[o[2]] in miss:
            j = miss.pop(ai_keys[o[2]]); out[i] = ('DIFFERENT(order)', ai_keys[o[2]], o[2]); out[j] = None
    return [o for o in out if o]

def flat(items, depth=0):
    out = []
    for it in items:
        if it == 0: out.append(('----', None, depth)); continue
        if isinstance(it, list) and isinstance(it[1], list): out.append((norm(it[0]), 'sub', depth)); out += flat(it[1], depth+1)
        elif isinstance(it, list): out.append((norm(it[0]), it[1], depth))
        else: out.append((norm(it).replace('TITLE:', ''), None, depth))
    return out

def cmp_menu(si_items, ai_items, strip_lead=None):
    S = [x for x in flat(si_items) if 'Insertion Point' not in x[0] and 'insertion point' not in x[0]]
    A = [x for x in flat(ai_items) if 'Insertion Point' not in x[0] and 'insertion point' not in x[0]]
    if strip_lead:
        while A and (A[0][0] in strip_lead or A[0][0] == '----'): A.pop(0)
    sk = ['%d|%s' % (d, l) for l, _, d in S]; ak = ['%d|%s' % (d, l) for l, _, d in A]
    res = align(sk, ak); tot = {'MATCH': 0, 'MISSING': 0, 'EXTRA': 0, 'DIFFERENT': 0, 'live': 0, 'rec': 0, 'idle': 0}; lines = []
    for st, n, j in res:
        k = 'DIFFERENT' if st.startswith('DIFF') else st; tot[k] += 1
        if j is not None and A[j][1] in ('live', 'rec', 'idle') and k == 'MATCH': tot[A[j][1]] += 1
        lines.append('      %-16s %s%s' % (st, (n or ak[j]).split('|', 1)[1] if (n or ak[j]) else '', '' if j is None or A[j][1] in (None, 'sub') else '  [' + A[j][1] + ']'))
    return tot, lines

async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(); pg = await b.new_page(viewport={'width': 1400, 'height': 900}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        async def fresh():
            await pg.goto(URL); await pg.wait_for_timeout(250)
            if await pg.query_selector('#note'): await pg.click('#note')
            await pg.evaluate(HELP); await pg.evaluate(SETUP)
        GT = {'MATCH': 0, 'MISSING': 0, 'EXTRA': 0, 'DIFFERENT': 0, 'live': 0, 'rec': 0, 'DEAD': 0}; MT = {'MATCH': 0, 'MISSING': 0, 'EXTRA': 0, 'DIFFERENT': 0, 'live': 0, 'rec': 0, 'idle': 0}
        summary = []
        for pn, js in PANELS.items():
            si = PJ[pn]['controls']
            await fresh(); ai = await pg.evaluate(js)
            keys = []
            for c in ai:
                n = ai_name(c, si); keys.append(n if n else 'X:' + (c['text'] or c['title'] or c['tag']))
            ordered = pn != 'Viewport.Header'
            si_names = [s['name'] for s in si]
            if pn == 'Viewport.Header':   # order of the header icons is not in the files: compare as a set; MemoCam counted once
                seen = []; [seen.append(k) for k in keys if k not in seen]; keys2 = seen
                res = [('MATCH', n, keys.index(n)) for n in si_names if n in keys2] + [('MISSING', n, None) for n in si_names if n not in keys2] + [('EXTRA', None, keys.index(k)) for k in keys2 if k not in si_names]
            else:
                res = align(si_names, keys)
            tot = {'MATCH': 0, 'MISSING': 0, 'EXTRA': 0, 'DIFFERENT': 0, 'live': 0, 'rec': 0, 'DEAD': 0}; rows = []
            for st, n, j in res:
                act = ''
                if j is not None and next((x for x in si if x['name']==n),{}).get('kind')=='section': act='label'
                elif j is not None:
                    c = ai[j]
                    await fresh(); ai2 = await pg.evaluate(js); c = ai2[j]
                    pre = PRE.get(n)
                    if pre: await pg.evaluate(pre)
                    before = await pg.evaluate(SNAP); await pg.evaluate("()=>say('')")
                    i = c['i']
                    if c['tag'] == 'INPUT' and pn == 'Bottom.CommandLine':
                        await pg.evaluate("i=>{const e=__ctl[i];e.value='CreatePrim \"Torus\", \"MeshSurface\"';e.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))}", i)
                    elif c['tag'] == 'INPUT':
                        v0 = await pg.evaluate("i=>__ctl[i].value", i); await pg.evaluate(FIELD_CHANGE); v1 = await pg.evaluate("i=>__ctl[i].value", i)
                        before, after = v0, v1
                    elif c['tag'] == 'SELECT':
                        await pg.evaluate("i=>{const e=__ctl[i];e.value=e.options[1].value;e.dispatchEvent(new Event('change',{bubbles:true}))}", i)
                    elif c['tag'] in ('CANVAS', 'DIV') and pn in ('Bottom.Timeline', 'Bottom.Timerange'):
                        if pn == 'Bottom.Timeline':
                            box = await pg.evaluate("i=>{const r=__ctl[i].getBoundingClientRect();return [r.left,r.top,r.width,r.height]}", i)
                            await pg.mouse.click(box[0] + box[2]*0.5, box[1] + box[3]/2)
                        else:
                            await pg.evaluate("i=>{const e=__ctl[i].querySelectorAll('input')[1];e.value='40';e.dispatchEvent(new Event('change'))}", i)
                            await pg.evaluate("()=>{const b=document.querySelector('[data-t=last]');b.click()}")
                    else:
                        await pg.evaluate("i=>{const e=__ctl[i];e.scrollIntoView&&e.scrollIntoView();e.click()}", i)
                    await pg.wait_for_timeout(60)
                    if not (c['tag'] == 'INPUT' and pn != 'Bottom.CommandLine'): after = await pg.evaluate(SNAP)
                    said = await pg.evaluate("()=>$('#say').textContent")
                    recmsg = re.search(r'recorded only|not built|nothing in AfterImage', said, re.I)
                    if c['rec'] or (recmsg and before == after) or (recmsg and c['tag'] != 'INPUT' and before != after and 'rec' in c['cls']): act = 'rec'
                    elif before != after and not recmsg: act = 'live'
                    elif before != after and recmsg: act = 'rec'
                    else: act = 'DEAD'
                    await pg.evaluate("()=>{if(typeof play==='function')play(false)}")
                k = 'DIFFERENT' if st.startswith('DIFF') else st
                tot[k] += 1
                if act in tot: tot[act] += 1
                shown = (ai[j]['text'] or '') + ((' "' + ai[j]['title'] + '"') if ai[j]['title'] else '') if j is not None else ''
                rows.append('  %-17s %-45s | AfterImage: %-50s %s' % (st, n or '', shown[:50], act))
            print('== %s   (%s)' % (pn, PJ[pn]['source'][:110]))
            for r in rows: print(r)
            print('   totals: %d controls in Softimage; MATCH %d, MISSING %d, EXTRA %d, DIFFERENT %d;  AfterImage controls: live %d, recorded-only %d, DEAD %d' % (len(si), tot['MATCH'], tot['MISSING'], tot['EXTRA'], tot['DIFFERENT'], tot['live'], tot['rec'], tot['DEAD']))
            for k in GT: GT[k] += tot.get(k, 0)
            # menus
            mt = {'MATCH': 0, 'MISSING': 0, 'EXTRA': 0, 'DIFFERENT': 0, 'live': 0, 'rec': 0, 'idle': 0}
            for s in si:
                if 'menu' not in s or not s['menu']: continue
                await fresh(); ai2 = await pg.evaluate(js); keys2 = [ai_name(c, si) for c in ai2]
                if s['name'] not in keys2: print('   menu of %-30s : control missing, %d menu items not compared' % (s['name'], len(flat(s['menu'])))); continue
                occ = [x['name'] for x in si[:si.index(s)]].count(s['name']); idx = [k for k, x in enumerate(keys2) if x == s['name']]
                if occ >= len(idx): print('   menu of %-30s : control missing' % s['name']); continue
                c = ai2[idx[occ]]
                opener = {'Ref': 'contextmenu', 'Plane': 'contextmenu', 'Sym': 'contextmenu', 'Snap to Points': 'contextmenu', 'Snap to Segments': 'contextmenu', 'Snap to Facets': 'contextmenu',
                          'Select Previous Sibling': 'contextmenu', 'Select Next Sibling': 'contextmenu', 'View letter': 'contextmenu'}.get(s['name'], 'click')
                if c['tag'] == 'SELECT': items = await pg.evaluate("i=>[...__ctl[i].options].map(o=>[o.text,'live'])", c['i'])
                else: items = await pg.evaluate("([i,how])=>{const e=__ctl[i];closeAll();if(how==='click')e.click();else e.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true}));return readMenu(0)}", [c['i'], opener])
                t, lines = cmp_menu(s['menu'], items, strip_lead=['Top', 'Front', 'Right', 'Camera'] if s['name'] == 'Camera menu' else None)
                print('   menu of %-30s : MATCH %3d  MISSING %3d  EXTRA %3d  DIFFERENT %3d   (matched leaves: live %d, recorded-only %d, unmarked %d)' % (s['name'], t['MATCH'], t['MISSING'], t['EXTRA'], t['DIFFERENT'], t['live'], t['rec'], t['idle']))
                if VERB or any(not l.strip().startswith('MATCH') for l in lines):
                    for l in lines:
                        if VERB or not l.strip().startswith('MATCH'): print(l)
                for k in mt: mt[k] += t[k]
            if any(mt.values()): print('   menus total: MATCH %d, MISSING %d, EXTRA %d, DIFFERENT %d; matched leaves live %d, recorded-only %d' % (mt['MATCH'], mt['MISSING'], mt['EXTRA'], mt['DIFFERENT'], mt['live'], mt['rec']))
            for k in MT: MT[k] += mt[k]
            summary.append((pn, len(si), tot, mt))
            print()
        # live menu entries must act: run each in the standard scene and report those that raise
        await fresh()
        bad = await pg.evaluate(r"""()=>{const out=[];const run1=(P,items)=>items.forEach(it=>{if(it===0)return;if(Array.isArray(it)&&Array.isArray(it[1]))return run1(P+' > '+it[0],it[1]);const l=Array.isArray(it)?it[0]:it;const f=cmd(P,l);if(!f)return;
              try{closeAll();f();if(typeof play==='function')play(false);closeAll();const a=document.querySelector('#ask');if(a)a.style.display='none'}catch(e){out.push(P+' > '+l+': '+e.message)}});
           [['MCP Select',SI30.select],['MCP Transform',SI30.transform],['MCP Snap',SI30.snap],['MCP Constrain',SI30.constrain],['MCP Edit',SI30.edit],['Animation Panel',SI30.animation],['Playback Panel',SI30.playback],['MCP Filter',SI30.filter],['MCP Sibling',SI30.sibling],['MCP Explore',SI30.explore],['MCP Symmetry',SI30.symmetry]].forEach(([P,it])=>run1(P,it));return out}""")
        print('== SUMMARY')
        for pn, n, t, m in summary:
            print('  %-22s Softimage %3d | MATCH %3d MISSING %2d EXTRA %2d DIFFERENT %2d | live %3d rec %2d DEAD %d | menu items MATCH %4d MISSING %3d EXTRA %3d DIFF %2d (live %d, rec %d)' % (
                pn, n, t['MATCH'], t['MISSING'], t['EXTRA'], t['DIFFERENT'], t['live'], t['rec'], t['DEAD'], m['MATCH'], m['MISSING'], m['EXTRA'], m['DIFFERENT'], m['live'], m['rec']))
        print('  ALL controls: MATCH %d, MISSING %d, EXTRA %d, DIFFERENT %d; live %d, recorded-only %d, DEAD %d' % (GT['MATCH'], GT['MISSING'], GT['EXTRA'], GT['DIFFERENT'], GT['live'], GT['rec'], GT['DEAD']))
        print('  ALL menu items: MATCH %d, MISSING %d, EXTRA %d, DIFFERENT %d; matched leaves live %d, recorded-only %d, unmarked %d' % (MT['MATCH'], MT['MISSING'], MT['EXTRA'], MT['DIFFERENT'], MT['live'], MT['rec'], MT['idle']))
        print('  live menu entries that raised an error when run in the test scene:', bad)
        print('  page errors:', errs[:5])
        await b.close()
asyncio.run(main())
