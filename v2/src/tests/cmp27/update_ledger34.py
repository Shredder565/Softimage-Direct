#!/usr/bin/env python3
"""update_ledger34.py: reclassify the Model ledger entries that have m27 tests from compare27.py's last run (compare27_last.json).
Rules: any DIFF -> DIFFERENT; else any MATCH -> MATCHED (unless the entry's earlier evidence names a structural difference measured in the
same test, kept DIFFERENT: cameras / Light Box / Spot rigs); NOCHANGE, UNMEASURABLE and N.A. tests prove nothing: the class stays.
Writes model_ledger.json / model_ledger.md in place (adds a 'round 34' column to the totals) and prints the counts."""
import json, re, os
from collections import Counter
H = os.path.dirname(os.path.abspath(__file__))
J = json.load(open(os.path.join(H, 'model_ledger.json'))); R = json.load(open(os.path.join(H, 'compare27_last.json')))
names = [k for k in R if k.startswith('m27.')]
def expand(t):
    out = []
    for part in re.split(r'\s*/\s+|;\s*|,\s*', t):
        part = part.strip()
        if not part.startswith('m27.') and out: part = out[-1].rsplit('.', 1)[0] + '.' + part.lstrip('.')
        if not part.startswith('m27.'): continue
        m = re.match(r'(m27\.[\w.]*?)\(([+.]?\w+)\)$', part)
        if m:
            b = m.group(1).rstrip('.'); out += [b, b + m.group(2).lstrip('+') if m.group(2).startswith('+') else b + m.group(2)]; continue
        m = re.match(r'(m27\.[\w.]*?)(\w+?)(\d+)-(\d+)$', part)
        if m: out += ['%s%s%d' % (m.group(1), m.group(2), i) for i in range(int(m.group(3)), int(m.group(4)) + 1)]; continue
        if part.endswith('.*'): out += [n for n in names if n.startswith(part[:-1])]; continue
        segs = part.split('/')
        out.append(segs[0])
        for s in segs[1:]: out.append(segs[0].rsplit('.', 1)[0] + '.' + s.lstrip('.'))
    return [o for o in out if o in R]
SKIP = {'Create > Skeleton > Remove Neutral Pose': 'Softimage refused the scripted RemoveNeutralPose in m27.skel.SetRemoveNeutralPose: not measured'}
KEEP_DIFF = re.compile(r'but the original (makes|also makes)')
before = Counter(r['category'] for r in J['rows']); changed = []
for r in J['rows']:
    ts = expand(str(r.get('tests') or ''))
    if not ts or r['entry'] in SKIP: continue
    st = {t: R[t] for t in ts}; c0 = r['category']
    if any(v == 'DIFF' for v in st.values()): c = 'DIFFERENT'
    elif any(v == 'MATCH' for v in st.values()): c = 'DIFFERENT' if (c0 == 'DIFFERENT' and KEEP_DIFF.search(r['evidence'])) else 'MATCHED'
    else: c = c0
    note = 'compare27 round 34 (a27b): ' + ', '.join('%s %s' % (t.replace('m27.', ''), v) for t, v in st.items())
    r['evidence'] = re.sub(r' \| compare27 round 34 \(a27b\):.*$', '', r['evidence']) + ' | ' + note
    if c != c0: changed.append((r['entry'], c0, c))
    r['category'] = c
after = Counter(r['category'] for r in J['rows'])
J['totals_round33'] = J.get('totals_round33') or J['totals']; J['totals'] = dict(after)
json.dump(J, open(os.path.join(H, 'model_ledger.json'), 'w'), indent=1)
md = open(os.path.join(H, 'model_ledger.md')).read()
order = ['MATCHED', 'DIFFERENT', 'UNMEASURED-BUILT', 'RECORDED-ONLY', 'NOT-APPLICABLE']
tab = '| class | before fixes (a27) | after fixes (a27) | round 34 (a27b, results7b compared) |\n|---|---|---|---|\n'
old = J.get('totals_before_fixes', {})
for k in order: tab += '| %s | %s | %s | %s |\n' % (k, old.get(k, ''), J['totals_round33'].get(k, ''), after.get(k, 0))
tab += '| total | %d | %d | %d |\n' % (sum(old.values()), sum(J['totals_round33'].values()), sum(after.values()))
md = re.sub(r'## Totals\n\n.*?\n\n## Entries', '## Totals\n\n' + tab + '\nRound 34 (workspace a27b): every m27 test of softimage-results7b compared by compare27.py (cmp27/cases27.py, cmp27/special27.py); '
            'entries re-classed by update_ledger34.py: a DIFF makes the entry DIFFERENT, a MATCH (with no DIFF) MATCHED; NOCHANGE (Softimage\'s scripted '
            'command changed nothing, ours neither), UNMEASURABLE (Softimage refused or crashed) and N.A. tests leave the class as it was.\n\n## Entries', md, flags=re.S)
lines = md.split('\n'); rows = J['rows']; k = 0
for i, l in enumerate(lines):
    if re.match(r'\| \d+ \|', l):
        cells = l.split(' | '); r = rows[k]; k += 1
        # columns: # | entry | softimage | afterimage | class | evidence | tests
        cells[4] = r['category']; cells[5] = r['evidence'].replace('|', '/').replace('\n', ' ')
        lines[i] = ' | '.join(cells)
open(os.path.join(H, 'model_ledger.md'), 'w').write('\n'.join(lines))
print('before', dict(before)); print('after ', dict(after))
for e in changed: print('  %s: %s -> %s' % e)
