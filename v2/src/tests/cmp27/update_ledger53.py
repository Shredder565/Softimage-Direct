#!/usr/bin/env python3
"""update_ledger53.py: re-class the Model ledger entries touched by round 53 (workspace a53, engine53.js).
Start: cmp27/model_ledger.json as merged after round 52 (245 MATCHED / 83 DIFFERENT / 43 UNMEASURED-BUILT / 7 RECORDED-ONLY / 21 N.A.).
Tests of an entry: its m16 tests (README-batch16 mapping, results cmp51/compare51_last.json re-run on this build) and its m51 tests (MAP53, results
cmp53/compare53_last.json). EXCL as update_ledger51 (storepose.modes does not decide Store Skeleton Pose; zzref.import does not decide the model commands).
Rule as before: any DIFF -> DIFFERENT; else any MATCH -> MATCHED; otherwise the class stays.
Usage: update_ledger53.py   (writes /home/claude/work/a53/ledger/model_ledger.json / .md)"""
import json, re
from collections import Counter
A = '/home/claude/work/a53'; SRC = A + '/src'
J = json.load(open(SRC + '/cmp27/model_ledger.json')); R16 = json.load(open(SRC + '/cmp51/compare51_last.json')); R51 = json.load(open(SRC + '/cmp53/compare53_last.json'))
md16 = open(SRC + '/golden/README-batch16.md').read(); MAP = {}
for m in re.finditer(r'^\| (\d+) \| (UNMEASURED-BUILT|RECORDED-ONLY) \| ([^|]+) \| ([^|]*) \|', md16, re.M):
    MAP.setdefault(int(m.group(1)), [t.strip() for t in m.group(4).split(',') if t.strip().startswith('m16.')])
P = lambda pre: [k for k in R51 if k.startswith('m51.' + pre)]
MAP53 = {375: P('wave.'), 270: P('vol.'), 362: P('vol.'), 295: P('crv.reparam'), 301: P('srf.openclose'), 238: P('skel.storepose4'), 128: P('prop.uniqueuv')}
EXCL = {i: {'m16.zzref.import'} for i in range(380, 388)}; EXCL[238] = {'m16.skel.storepose.modes'}
before = Counter(r['category'] for r in J['rows']); changed = []
for i in sorted(MAP53):
    r = J['rows'][i]; c0 = r['category']
    t16 = [x for x in MAP.get(i, []) if x in R16]; t51 = MAP53[i]
    vals = [R16[x] for x in t16 if not x.startswith('m16.cmd.') and x not in EXCL.get(i, set())] + [R51[x] for x in t51]
    c = 'DIFFERENT' if 'DIFF' in vals else 'MATCHED' if 'MATCH' in vals else c0
    r['evidence'] = re.sub(r' \| round 53 \(a53\):.*$', '', r['evidence']) + ' | round 53 (a53, engine53.js; softimage-results21 via cmp53/compare53.py, m16 re-run): ' + ', '.join(
        ['%s %s' % (x.replace('m16.', 'm16:'), R16[x]) for x in t16 if not x.startswith('m16.cmd.')] + ['%s %s' % (x.replace('m51.', 'm51:'), R51[x]) for x in t51])
    r['tests'] = (str(r.get('tests') or '') + ('; ' + ', '.join(t51) if t51 else '')).strip('; ')
    if c != c0: changed.append((i, r['entry'], c0, c))
    r['category'] = c
after = Counter(r['category'] for r in J['rows'])
J['totals_round52'] = dict(before); J['totals'] = dict(after)
json.dump(J, open(A + '/ledger/model_ledger.json', 'w'), indent=1)
md = open(SRC + '/cmp27/model_ledger.md').read()
tab = '| class | before round 53 (as merged) | round 53 (a53: engine53.js, m51 tests) |\n|---|---|---|\n'
for k in ['MATCHED', 'DIFFERENT', 'UNMEASURED-BUILT', 'RECORDED-ONLY', 'NOT-APPLICABLE']: tab += '| %s | %s | %s |\n' % (k, before.get(k, 0), after.get(k, 0))
tab += '| total | %d | %d |\n' % (sum(before.values()), sum(after.values()))
md = re.sub(r'## Totals\n\n.*?\n\n## Entries', '## Totals\n\n' + tab + '\nRound 53 (workspace a53): the m51 follow-up tests (softimage-results21) compared by cmp53/compare53.py and engine53.js, '
            'm16 re-run by cmp51/compare51.py; entries re-classed by update_ledger53.py. Earlier rounds: model_ledger.json totals_round*.\n\n## Entries', md, flags=re.S)
lines = md.split('\n'); rows = J['rows']; k = 0
for i, l in enumerate(lines):
    if re.match(r'\| \d+ \|', l):
        cells = l.split(' | '); r = rows[k]; k += 1; cells[4] = r['category']; cells[5] = r['evidence'].replace('|', '/').replace('\n', ' '); lines[i] = ' | '.join(cells)
open(A + '/ledger/model_ledger.md', 'w').write('\n'.join(lines))
print('before', dict(before)); print('after ', dict(after))
for e in changed: print('  %d %s: %s -> %s' % e)
for i in sorted(MAP53): print('  %d %s: %s' % (i, J['rows'][i]['entry'], J['rows'][i]['category']))
