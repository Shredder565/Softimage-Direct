#!/bin/bash
# Full regression suite against /home/claude/afterimage.html. Prints one summary line per check.
cd /home/claude/preview-src
t(){ n=$1; shift; out=$(timeout 1200 "$@" 2>&1); echo "== $n: $(echo "$out" | grep -E "^ALL|TOTAL|total|exit=|MATCH|match|OK|Model |Animate |Render |/[0-9]+" | tail -${L:-2} | tr '\n' ' ' | cut -c1-300)"; }
t cmp22.p1 python3 cmp22/compare.py --part 1
t cmp22.p2 python3 cmp22/compare.py --part 2
t cmp22.p3 python3 cmp22/compare.py --part 3
t cmp22.r6 python3 cmp22/compare.py --r6
t cmp22.r7 bash -c "python3 cmp22/compare.py --r7 | grep ^part"
t cmp22.r7b python3 cmp22/compare.py --r7b
t gen7 python3 cmp22/compare_gen7.py
t gen5 python3 cmp22/compare_gen5.py
t cmp16 python3 cmp16/compare16.py
t cmp12 python3 cmp12/compare.py
t cmp24 python3 cmp24/compare24.py
t ik24 python3 cmp24/compare24_ik24.py
t ik25 python3 cmp24/compare24_ik25.py
t c14 python3 cmp19/compare14.py
t c25 python3 cmp25/compare25.py
t c13 python3 cmp25/compare13.py
t c18 python3 cmp25/compare18.py
t cons python3 cmp25/consistency.py
t c11 python3 compare11.py
t c15 bash -c "python3 compare15.py -q | grep ^ALL"
t c17 python3 cmp17/compare17.py
t c20 python3 compare20.py
t c29 python3 cmp33/compare29.py
t c29m python3 cmp33/compare29.py --measured
t c30 python3 cmp33/compare30.py
L=4 t c31 python3 cmp31/compare31.py
t c31m python3 cmp31/compare31.py --measured
t c32m python3 cmp32/compare32.py --measured
t c32 python3 cmp32/compare32.py
t c27 python3 cmp27/compare27.py
t c23 python3 cmp23/compare23.py
t c23r7b python3 cmp23/compare23.py --r7b
t c36 python3 cmp36/compare36.py
t c41 python3 cmp41/compare41.py
t c42 python3 cmp42/compare42.py
t c43 python3 cmp43/compare43.py
t c46 python3 cmp46/compare46.py
t c47 python3 cmp47/compare47.py
t c48 python3 cmp48/compare48.py
t c49 python3 cmp49/compare49.py
t c50 python3 cmp50/compare50.py
t c51 python3 cmp51/compare51.py
t c52 python3 cmp52/compare52.py
t c53 python3 cmp53/compare53.py
t c56 python3 cmp56/compare56.py
t c57 python3 cmp57/compare57.py
t c59 python3 cmp59/compare59.py
t c61 python3 cmp61/compare61.py
t c60 python3 cmp60/compare60.py
t c62 python3 cmp62/compare62.py
t c62g7 python3 cmp62/compare_gen7_62.py
t c65 python3 cmp65/compare65.py
t c64 python3 cmp64/compare64.py
L=1 t c67 python3 cmp67/compare67.py
L=3 t shot10 bash -c "python3 shot10.py | grep -E '^(Model|Animate|Render) '"
t c69 python3 cmp69/compare69.py
t c70 python3 cmp70/compare70.py
