#!/bin/bash
# Rebuild the working folder from this repository alone:  bash v2/src/restore.sh
# Makes /home/claude/preview-src (engines, comparison scripts, measurements), /home/claude/probe (test generator) and /tmp/build.sh, then builds.
set -e; R=$(cd "$(dirname "$0")/.." && pwd); P=/home/claude/preview-src; mkdir -p $P/golden /home/claude/probe
cp -r $R/src/. $P/; cp -r $R/src/tests/. $P/; rm -rf $P/tests; cp $R/golden/* $P/golden/
for r in 6 7a 7b; do [ -f $P/golden/softimage-results$r.txt ] || cp $P/golden/results$r.txt $P/golden/softimage-results$r.txt; done
cp $R/golden/tests*.txt $R/golden/helpers*.txt $R/golden/gen*.py $R/golden/run*.vbs /home/claude/probe/
sed '4s#.*#D=${AI_SRC:-/home/claude/preview-src}; export D AI_OUT=${AI_OUT:-/home/claude/afterimage.html}#' $P/build2.sh > /tmp/build.sh; bash /tmp/build.sh
