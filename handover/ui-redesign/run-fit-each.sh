#!/bin/bash
# Runs the fit-check one state per browser start (a long single run stalls Edge on some PCs).
cd "$(dirname "$0")"
STATES="right right3 streak5 streak10 close close-round close-whole check-right check-wrong wrong-lead wrong-plain answer-typed choices round summary summary-ask notes show intro save prob-saving prob-offline prob-online leave"
for sz in 360x640 390x844; do for s in $STATES; do
  for try in 1 2 3; do
    out=$(timeout 90 node fit-check.mjs $s $sz 2>&1 | grep -E "^(PASS|FAIL)")
    [ -n "$out" ] && break
  done
  echo "${out:-NORESULT $s $sz}"
done; done
