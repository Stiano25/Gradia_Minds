# Decimal-point slip: fix and safeguards (branch fix/decimal-point-slip)

Trigger: 1728 typed for 1.2^3 (answer 1.728) got the full walkthrough instead of a decimal hint.

Changes (file, what, why):
- frontend/src/pages/learner/player/marking.ts: new 'point' close slip (same digits, point a power of ten out, a decimal point involved). Covers every typed decimal answer in all nodes.
- frontend/src/pages/learner/player/useLessonPlayer.ts: after a point slip, one extra try with only the decimal-place idea before the full walkthrough (round and we-do).
- backend/test/marker-slips.test.js: runs the real marker on point, sign and rounding slips.
- backend/question-generation/validate.js: runs the real marker on shifted-point and sign slips of every plain decimal answer (error `slip-uncovered`); warns `no-point-mistake` when a node has decimal answers but no mistake naming a decimal-point slip.
- POW-9.01 (m10), RATIO-8.04 (m5), RATIO-8.09 (m5): decimal-point mistake plus a x10 distractor for non-whole answers. RATIO-8.04 rateKit now offers 4 distractors. Pools and player data rebuilt.
- lib/pow.js, DEC-8.05.js, DEC-8.06.js: pow10(negative) now Number(`1e${p}`). `10 ** -4` is 0.00009999999999999999 on some engines (Linux Node 22 here) and 0.0001 on others, which made 4 stored questions fail "recompute-mismatch" there. Pools are unchanged.

Not covered: slips that depend on a question's meaning (order of operations, units, fraction flips) need real wrong answers from play-testing.
Needs Node 22.6+ (the validator and test import marking.ts directly).
