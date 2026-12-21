set -e
export AI_SRC=${AI_SRC:-/home/claude/preview-src} AI_OUT=${AI_OUT:-/home/claude/afterimage.html}
python3 /tmp/audit/patch.py
python3 - <<'P'
import os,re
o=os.environ['AI_OUT'];s=open(o).read()
i=s.index('<div id="note">'); j=s.index('</div>',i)
note="AfterImage, browser version. Keys follow Softimage's default key map (File > Command Mapping lists them). Click to select, drag a box to select several; hold S and drag to navigate (left pans, middle dollies, right orbits), or tap S to stay in navigation; Alt-drag or O orbits. Space selects objects; T, E, Y select points, edges, polygons. V move (arrows), C rotate (rings), X scale (boxes): drag a coloured handle to stay on one axis. Hold a tool key to use it once, tap it to keep it. M tweak: drags whichever of Object, Point, Edge or Polygon is lit (in Tweak, V keeps the tweak; press Space to leave it). Menu entries with an amber dot work; italic ones are recorded only. Click to hide."
s=s[:i]+'<div id="note">'+note+s[j:]
s=re.sub(r'<title>.*?</title>','<title>AfterImage 2.3</title>',s)
s=s.replace('AfterImage 0.48','AfterImage 2.3')
open(o,'w').write(s)
P
