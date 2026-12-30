#!/bin/bash
# copies of the comparison scripts pointed at this workspace's build; "bash suite.sh" runs the full suite, "bash suite.sh prep" only makes the copies
A=/home/claude/work/a66; rm -rf $A/suite_src; cp -r $A/src $A/suite_src; rm -rf $A/suite_src/__pycache__
grep -rlI --include='*.py' --include='*.sh' -e /home/claude/afterimage.html -e /home/claude/preview-src $A/suite_src | xargs sed -i "s#/home/claude/afterimage.html#$A/afterimage.html#g; s#/home/claude/preview-src#$A/suite_src#g"
export AI_OUT=$A/afterimage.html AI_SRC=$A/src; [ "$1" = prep ] || bash $A/suite_src/suite.sh > $A/suite66.txt 2>&1
