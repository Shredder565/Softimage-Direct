#!/bin/bash
# Build AfterImage = base65.html (release with engines 1-65, public copy) + every engineNN.js above 65.
# AI_SRC = source folder (default: this folder), AI_OUT = output html.
D=${AI_SRC:-$(cd "$(dirname "$0")" && pwd)}; export D AI_OUT=${AI_OUT:-/home/claude/afterimage.html}
python3 - <<'P'
import os,re,glob
D=os.environ['D']; s=open(D+'/base65.html').read(); M='/*@@NEW-ENGINES@@*/'; assert s.count(M)==1
f=sorted((int(m.group(1)),x) for x in glob.glob(D+'/engine*.js') for m in [re.search(r'/engine(\d+)\.js$',x)] if m)
new=[x for n,x in f if n>65]
s=s.replace(M,'\n'.join(open(x).read() for x in new)); open(os.environ['AI_OUT'],'w').write(s)
print('built',os.environ['AI_OUT'],len(s),'with',[os.path.basename(x) for x in new])
P
