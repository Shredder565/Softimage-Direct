# cap33.py: the cap33.* measurements (golden/softimage-results8.txt, tests in cmp33/next_tests_33.py) against the settings pages AfterImage draws.
# Run as  compare29.py --measured [regex] [-v]  (compare29 execs this file in its own namespace: scene(), READ, PPG, RESET come from there).
# Each measured line lists, per property set, every parameter as  scriptname|caption|ValueType|Min|Max|SuggestedMin|SuggestedMax|Default|Value|Capabilities.
# For each parameter the page draws (a .r29 row with that data-id) it compares:
#   caption  - the row's caption with Softimage's Name (an empty caption counts only when ppg33 says the layout hides it: 'nolabel');
#   range    - a slider's ends with SuggestedMin / SuggestedMax;
#   value    - the starting value shown with Softimage's Value (numbers within 1e-3 relative, check boxes True/False, lists by value).
# Parameters Softimage lists that the page does not draw are counted (NOT DRAWN), not judged: the property-page layout of the SPDL decides what is shown,
# and Parameters also holds hidden ones. Captions Softimage gives for a parameter ppg33 marked 'not sourced' are the new information of this batch.
import re as _re, glob as _glob, json as _json, asyncio as _aio

CAP_SETMAP = {'NURBS Curve List': None}            # property sets that have no page in AfterImage (the curve list primitive has no settings)
CAP_PAGES = {  # test name -> list of (measured set name, page key)
}
for d, k in (('Bend', 'bend'), ('Bulge', 'bulge'), ('Twist', 'twist'), ('Taper', 'taper'), ('Shear', 'shear'), ('Fold', 'fold'), ('Randomize', 'randomize'),
             ('Smooth', 'smooth'), ('Relax', 'relax'), ('QStretch', 'qstretch'), ('ShapeJitter', 'jitter'), ('Push', 'push'), ('Wave', 'wave'),
             ('ClusterCenter', 'center'), ('CrvDeform', 'bycurve')):
    CAP_PAGES['cap33.deform.' + d] = 'deform.' + k
for p in 'Cone Cube Cylinder Disc Grid Sphere Torus Icosahedron Octahedron Tetrahedron Dodecahedron'.split(): CAP_PAGES['cap33.prim.' + p] = 'prim.' + p
for p in 'Arc Circle Spiral Square'.split(): CAP_PAGES['cap33.crv.' + p] = 'prim.' + p
CAP_PAGES['cap33.kine'] = {'Local Transform': 'kine.local', 'Global Transform': 'kine.global'}
CAP_PAGES['cap33.display'] = {'Display': 'display', 'Visibility': 'visibility'}
CAP_PAGES['cap33.topo.DeleteComponent'] = 'topo.DeleteComponent'
CAP_PAGES['cap33.volumedeform'] = None      # no page: the command failed in the batch (see report)
CAP_PAGES['cap33.footprints'] = None        # the test itself failed (VBScript 'Name redefined'); corrected test in cmp36/next_tests_36.py

def cap_measured():
    out = {}
    for f in sorted(_glob.glob('/home/claude/preview-src/golden/softimage-results*.txt')):
        for l in open(f, errors='ignore'):
            if l.startswith('cap33.') and '\t' in l:
                n, r = l.rstrip('\n').split('\t', 1); out[n] = r
    return out

def cap_parse(r):
    """-> [(set name, [dict(id, name, vt, min, max, smin, smax, default, value, caps)])]"""
    sets = []
    for m in _re.finditer(r'\[\[(.*?)#(.*?)\]\]', r):
        ps = []
        for item in m.group(2).split(' ;;'):
            item = item.strip()
            if not item: continue
            a = item.split('|')
            if len(a) < 10: continue
            ps.append(dict(id=a[0], name=a[1], vt=a[2], min=a[3], max=a[4], smin=a[5], smax=a[6], default=a[7], value=a[8], caps=a[9]))
        sets.append((m.group(1), ps))
    return sets

def cap_num(x):
    try: return float(x)
    except Exception: return None

def cap_name(n): return _re.sub(r'\[\d+\]$', '', n)   # "X Active[1]": Softimage numbers repeated parameter names; the caption is the name without it
CAPN = {'layout': 0}
def cap_judge(p, g, fp):
    """p: measured parameter, g: the drawn row (compare29 READ param()), fp: the parameter in ppg33.json. -> list of differences
    The caption is judged only where ppg33 has no caption from the files (label None or label_src set): a caption the SPDL layout gives may
    differ from the parameter's Name (e.g. Cube "U" for "U Subdivisions"), and this measurement does not say which one the page shows."""
    d = []
    if g.get('unknown'): return ['drawn as an unknown setting']
    sourced = fp is not None and fp.get('label') is not None and not fp.get('label_src')
    if not sourced:
        if g.get('label') != cap_name(p['name']): d.append('caption "%s", Softimage "%s"' % (g.get('label'), cap_name(p['name'])))
    elif g.get('label') != cap_name(p['name']): CAPN['layout'] += 1
    w = g.get('widget')
    if w == 'slider':
        lo, hi = cap_num(p['smin']), cap_num(p['smax'])
        if lo is not None and hi is not None and abs(lo) < 1e300 and abs(hi) < 1e300:
            if abs(g.get('min') - lo) > 1e-6 * max(1, abs(lo)) or abs(g.get('max') - hi) > 1e-6 * max(1, abs(hi)):
                d.append('slider %s to %s, Softimage suggested %s to %s' % (g.get('min'), g.get('max'), p['smin'], p['smax']))
    v = p['value']; gv = g.get('value')
    if v in ('?', ''): return d
    if p['vt'] == '11' or w == 'check':
        want = v == 'True'
        if w == 'check':
            if gv != want: d.append('starts %s, Softimage %s' % (gv, v))
        elif w in ('combo', 'radio', 'number', 'slider'):
            if gv is None or bool(gv) != want: d.append('starts %s, Softimage %s' % (gv, v))
    elif w in ('combo', 'radio', 'number', 'slider'):
        x = cap_num(v)
        if x is not None and (gv is None or not isinstance(gv, (int, float)) or abs(gv - x) > 1e-3 * max(1, abs(x))): d.append('starts %s, Softimage %s' % (gv, v))
    elif w == 'text':
        if str(gv) != v: d.append('starts "%s", Softimage "%s"' % (gv, v))
    return d

FLAT = r"""(key)=>{const root=document.querySelector('[data-page29="'+key+'"]');if(!root)return null;const out={};
 root.querySelectorAll('[data-set29]').forEach(s=>{out[s.dataset.set29]=[...s.querySelectorAll('.r29')].map(r=>r.dataset.id.toLowerCase())});return out}"""

async def cap_main():
    args = [a for a in sys.argv[1:] if not a.startswith('-')]; pat = args[0] if args else '.'; verbose = '-v' in sys.argv
    M = cap_measured(); tot = {'MATCH': 0, 'DIFF': 0, 'NOPAGE': 0, 'NOT MEASURED': 0}; cnt = {'params': 0, 'drawn': 0, 'notdrawn': 0, 'ok': 0, 'bad': 0}
    kinds = {}
    async with async_playwright() as pw:
        b = await pw.chromium.launch(); pg = await b.new_page(viewport={'width': 1400, 'height': 1000}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(HTML); await pg.wait_for_timeout(400); await pg.click('#note')
        for name in sorted(CAP_PAGES):
            if not _re.search(pat, name): continue
            res = M.get(name)
            if res is None: tot['NOT MEASURED'] += 1; print('NOT MEASURED %s' % name); continue
            target = CAP_PAGES[name]; sets = cap_parse(res)
            if target is None or not sets:
                why = 'the measurement is an error: ' + res[:90] if res.startswith('ERROR') else 'no property set measured: ' + res[:120]
                tot['NOPAGE'] += 1; print('NO DATA  %-30s %s' % (name, why)); continue
            diffs = []; nd = []
            for sname, ps in sets:
                if not ps: continue          # an empty property set (e.g. "Primitive Dodecahedron Operator"): nothing to show
                if sname in CAP_SETMAP and CAP_SETMAP[sname] is None:
                    nd.append('%s (%d, no page)' % (sname, len(ps))); cnt['params'] += len(ps); cnt['notdrawn'] += len(ps); continue
                key = target[sname] if isinstance(target, dict) else target
                if isinstance(target, dict) and sname not in target: continue
                r = await pg.evaluate('()=>{' + scene(key, PPG['pages'][key]) + 'return "ok"}')
                got = await pg.evaluate(READ, key) if r == 'ok' else None
                if got is None: diffs.append('%s: page %s not drawn (%s)' % (sname, key, r)); continue
                gsets = [n for n in got['tree'] if n['t'] == 'set']
                gs = next((g for g in gsets if g['name'] == sname), None)
                if gs is None: diffs.append('%s: no such property set on page %s (sets %s)' % (sname, key, [g['name'] for g in gsets])); continue
                rows = {}
                def walk(nodes):
                    for n in nodes:
                        if n['t'] == 'param': rows[n['id'].lower()] = n
                        for c in n.get('children', []): walk([c])
                        if n['t'] in ('tab', 'group', 'row'): pass
                walk(gs['children'])
                for p in ps:
                    cnt['params'] += 1; g = rows.get(p['id'].lower())
                    if g is None: cnt['notdrawn'] += 1; nd.append('%s.%s' % (sname, p['id'])); continue
                    fset = next((x for x in PPG['pages'][key]['sets'] if x['name'] == sname), {'params': {}})
                    cnt['drawn'] += 1; dd = cap_judge(p, g, fset['params'].get(p['id'].lower()) or fset['params'].get(p['id']))
                    if dd: cnt['bad'] += 1; diffs += ['%s.%s: %s' % (sname, p['id'], x) for x in dd]
                    else: cnt['ok'] += 1
                    for x in dd: k = x.split(' ')[0]; kinds[k] = kinds.get(k, 0) + 1
            st = 'MATCH' if not diffs else 'DIFF'; tot[st] += 1
            print('%-8s %-30s %d set(s); %s' % (st, name, len(sets), ('not drawn: ' + ', '.join(nd)) if nd and verbose else ('%d measured parameter(s) not drawn' % len(nd) if nd else 'every measured parameter drawn')))
            for x in diffs[:60 if verbose else 15]: print('    - ' + x)
            if len(diffs) > (60 if verbose else 15): print('    ... %d more' % (len(diffs) - (60 if verbose else 15)))
        await b.close()
    print('\nCAP33 TOTAL tests %d: MATCH %d, DIFF %d, no data %d, not measured %d' % (sum(tot.values()), tot['MATCH'], tot['DIFF'], tot['NOPAGE'], tot['NOT MEASURED']))
    print('parameters measured %d: drawn %d (all-same %d, differing %d), not drawn %d; differences by kind %s; page errors %s' % (
        cnt['params'], cnt['drawn'], cnt['ok'], cnt['bad'], cnt['notdrawn'], kinds, errs[:3]))
    print('captions from the SPDL layout that differ from the parameter Name (not judged): %d' % CAPN['layout'])

_aio.run(cap_main())
