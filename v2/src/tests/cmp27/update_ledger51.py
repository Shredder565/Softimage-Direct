#!/usr/bin/env python3
"""update_ledger51.py: re-class the Model ledger entries covered by batch 16 (m16 tests, round 51, workspace a51, engine51.js).
Start: cmp27/model_ledger.json / .md as merged before round 51 (198 MATCHED / 82 DIFFERENT / 62 UNMEASURED-BUILT / 36 RECORDED-ONLY / 21 N.A.).
Tests of an entry: the m16 tests listed for its row in golden/README-batch16.md (results: cmp51/compare51_last.json). m16.cmd.* (command
definitions, N.A.) never decide a class. Exceptions (EXCL): m16.zzref.import measures referencing a model, not the Update / Make Local /
Commit / Add Delta commands, so it does not decide those entries; m16.skel.storepose.modes compared Store + Apply with a static-value source
(the Store Skeleton Pose mode 4 returned no source when scripted), so it decides Apply Skeleton Pose only.
Rule as rounds 34-48: any DIFF -> DIFFERENT; else any MATCH -> MATCHED; otherwise the class stays (NOCHANGE / UNMEASURABLE / N.A. prove nothing).
Usage: update_ledger51.py   (writes /home/claude/work/a51/ledger/model_ledger.json / .md)"""
import json, re, os
from collections import Counter
A = '/home/claude/work/a51'; SRC = A + '/src'
J = json.load(open(SRC + '/cmp27/model_ledger.json')); R = json.load(open(SRC + '/cmp51/compare51_last.json'))
md16 = open(SRC + '/golden/README-batch16.md').read()
MAP = {}
for m in re.finditer(r'^\| (\d+) \| (UNMEASURED-BUILT|RECORDED-ONLY) \| ([^|]+) \| ([^|]*) \|', md16, re.M):
    MAP.setdefault(int(m.group(1)), [t.strip() for t in m.group(4).split(',') if t.strip().startswith('m16.')])
EXCL = {380: {'m16.zzref.import'}, 381: {'m16.zzref.import'}, 382: {'m16.zzref.import'}, 383: {'m16.zzref.import'}, 384: {'m16.zzref.import'},
        385: {'m16.zzref.import'}, 386: {'m16.zzref.import'}, 387: {'m16.zzref.import'}, 238: {'m16.skel.storepose.modes'}}
before = Counter(r['category'] for r in J['rows']); changed = []
for i, tests in sorted(MAP.items()):
    r = J['rows'][i]; c0 = r['category']
    t = [x for x in tests if x in R]
    vals = [R[x] for x in t if not x.startswith('m16.cmd.') and x not in EXCL.get(i, set())]
    if 'DIFF' in vals: c = 'DIFFERENT'
    elif 'MATCH' in vals: c = 'MATCHED'
    else: c = c0
    r['evidence'] = re.sub(r' \| round 51 \(a51\):.*$', '', r['evidence']) + ' | round 51 (a51, engine51.js; softimage-results16 via cmp51/compare51.py): ' + (
        ', '.join('%s %s%s' % (x.replace('m16.', 'm16:'), R[x], ' (not deciding)' if x in EXCL.get(i, set()) else '') for x in t) or 'no m16 test')
    r['tests'] = (str(r.get('tests') or '') + ('; ' + ', '.join(t) if t else '')).strip('; ')
    if c != c0: changed.append((i, r['entry'], c0, c))
    r['category'] = c
after = Counter(r['category'] for r in J['rows'])
J['totals_round48'] = dict(before); J['totals'] = dict(after)
json.dump(J, open(A + '/ledger/model_ledger.json', 'w'), indent=1)
md = open(SRC + '/cmp27/model_ledger.md').read()
order = ['MATCHED', 'DIFFERENT', 'UNMEASURED-BUILT', 'RECORDED-ONLY', 'NOT-APPLICABLE']
tab = '| class | before round 51 (as merged) | round 51 (a51: engine51.js, m16 tests) |\n|---|---|---|\n'
for k in order: tab += '| %s | %s | %s |\n' % (k, before.get(k, 0), after.get(k, 0))
tab += '| total | %d | %d |\n' % (sum(before.values()), sum(after.values()))
md = re.sub(r'## Totals\n\n.*?\n\n## Entries', '## Totals\n\n' + tab + '\nRound 51 (workspace a51): the batch-16 tests (softimage-results16, 125 m16 tests on the 36 UNMEASURED-BUILT and 36 RECORDED-ONLY entries) compared by '
            'cmp51/compare51.py and engine51.js; entries re-classed by update_ledger51.py (a DIFF makes it DIFFERENT, MATCHes alone MATCHED, otherwise the class stays). '
            'Earlier rounds: see model_ledger.json totals_round33/39/41/43/44/46/48.\n\n## Entries', md, flags=re.S)
lines = md.split('\n'); rows = J['rows']; k = 0
for i, l in enumerate(lines):
    if re.match(r'\| \d+ \|', l):
        cells = l.split(' | '); r = rows[k]; k += 1
        cells[4] = r['category']; cells[5] = r['evidence'].replace('|', '/').replace('\n', ' ')
        lines[i] = ' | '.join(cells)
open(A + '/ledger/model_ledger.md', 'w').write('\n'.join(lines))
print('before', dict(before)); print('after ', dict(after))
for e in changed: print('  %d %s: %s -> %s' % e)
