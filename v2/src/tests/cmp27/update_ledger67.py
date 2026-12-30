#!/usr/bin/env python3
"""update_ledger67.py: puts the 22 preset-model entries (engine67's stand-ins) in a class of their own, BEST-GUESS: AfterImage makes its own original
stand-in with the measured structure; it is NOT Softimage's model, so an entry here is never MATCHED, whatever compare27's count / name check says.
Start: the CURRENT cmp27/model_ledger.json of LEDGER_SRC (default /home/claude/preview-src). Evidence: cmp67/compare67_last.json.
Usage: update_ledger67.py [outdir]   (default: outdir = LEDGER_SRC/cmp27, in place)"""
import json, os, re, sys
from collections import Counter
P = os.environ.get('LEDGER_SRC', '/home/claude/preview-src')+'/cmp27'; OUT = sys.argv[1] if len(sys.argv) > 1 else P; HERE = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(HERE+'/../cmp67/compare67_last.json')); J = json.load(open(P+'/model_ledger.json')); before = Counter(r['category'] for r in J['rows']); hit = set()
for i, r in enumerate(J['rows']):
    l = r['entry'].split(' > ')[-1]
    if l not in R or not re.match(r'Get > Primitive > (Model|Polygon Mesh) > ', r['entry']): continue
    c = R[l]; assert c['st'] != 'DIFF', (l, c['bad']); hit.add(i); assert r['category'] in ('DIFFERENT', 'BEST-GUESS'), (l, r['category'])
    r['category'] = 'BEST-GUESS'; r['afterimage'] = "live; makes AfterImage's own original stand-in: " + c['info'] + '; the message says it is a stand-in'
    r['evidence'] = re.sub(r' \| round 67 .*$', '', r['evidence']) + " | round 67 (engine67.js): own stand-in, NOT Softimage's shape or pose; cmp67/compare67.py %s (structure only)" % c['st']
assert len(hit) == 22, len(hit)
after = Counter(r['category'] for r in J['rows']); J['totals_round66'] = J.get('totals_round66') or dict(before); J['totals'] = dict(after)
os.makedirs(OUT, exist_ok=True); md = open(P+'/model_ledger.md').read(); json.dump(J, open(OUT+'/model_ledger.json', 'w'), indent=1)
tab = '| class | before round 67 | round 67 (engine67.js) |\n|---|---|---|\n'
for k in ['MATCHED', 'DIFFERENT', 'BEST-GUESS', 'UNMEASURED-BUILT', 'RECORDED-ONLY', 'NOT-APPLICABLE']: tab += '| %s | %d | %d |\n' % (k, before[k], after[k])
tab += '| total | %d | %d |\n' % (sum(before.values()), sum(after.values()))
md = re.sub(r'## Totals\n\n.*?\n\n## Entries', lambda m: '## Totals\n\n'+tab+"\nBEST-GUESS: AfterImage makes its own original stand-in for one of Softimage's preset models. Names, types, object counts and overall sizes are the "
            'measured ones (cmp67/compare67.py); shapes, poses and proportions are our own. Never counted as MATCHED.\nEntries re-classed by update_ledger67.py; earlier rounds: model_ledger.json totals_round*.\n\n## Entries', md, flags=re.S)
L = md.split('\n'); k = 0
for i, l in enumerate(L):
    if re.match(r'\| \d+ \|', l):
        c = l.split(' | '); r = J['rows'][k]; assert c[1] == r['entry']
        if k in hit: c[3] = r['afterimage'].replace('|', '/'); c[4] = r['category']; c[5] = r['evidence'].replace('|', '/')
        L[i] = ' | '.join(c); k += 1
assert k == len(J['rows']); open(OUT+'/model_ledger.md', 'w').write('\n'.join(L)); print('before', dict(before)); print('after ', dict(after))
