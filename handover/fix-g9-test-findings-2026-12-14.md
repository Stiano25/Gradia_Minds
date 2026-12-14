# Fixes for the Grade 9 test findings, all topics (14 Dec 2026)

Branch `fix/g9-test-findings`. Findings: `g9-test-findings-2026-12-14.pdf`. No database, auth, payment or deployment changes. Shared code changed (some first written by Frank), logged here.

## Lesson content (all 82 nodes, regenerated)
| File | What | Why |
|---|---|---|
| backend/question-generation/export-player.js | Earlier exam parts show their question and answer; typing instructions removed from them; doubled "(b) (b)" removed | Parts asked alone could not be answered |
| same | Wrapping quotation marks removed; unit answers also accept the bare number; thousands numbers no longer accept "5,0,0"; practice questions no longer print "Answer: ..." | Unit answers could not be typed on a phone; answers were on screen |
| templates/*.js, lib/ratioq.js | Praise lines rewritten to show the working; "one in each box" is now "with a comma between them" | Confusing lines; there is only one box |
| concept-brain lessons RATIO-8.01/8.03, gold-lessons/RATIO-8.05 | Same comma wording | |

Question ids, order, answers, wrong-answer values and numbers are unchanged.

## Lesson player
| File | What |
|---|---|
| player/firstMissLead.ts | No more "Did you ..."; unmatched misses point to a step |
| player/marking.ts, FeedbackSheet.tsx | Sign and rounding lines use the real numbers; spaces between numbers count ("310" no longer passes for "3 and 10"); list wrong answers match |
| player/keypadLetters.ts, Keypad.tsx | Letter keys only when the answer needs them; new comma, ×, space, yes/no and prime/composite keys |
| Counters.tsx | Correct counter message |
| AnswerInput.tsx, useLessonPlayer.ts | Typed answer stays visible until retry |
| LessonPlayer.tsx, RoundStopStage.tsx | Lesson code removed from the header; one end screen when the step-back falls on the last question |
| auth/PinPad.tsx | Touch devices say "Tap the boxes to type" |
| learner/Dashboard.tsx | (earlier today) learning-style sheet removed |

## Parent side
| File | What |
|---|---|
| nodeCatalogService.js, lessonCatalogService.js, progressData.ts, homeData.ts, Dashboard.tsx | New `started` flag: a passed, unmastered lesson now counts as started |
| ScoresChart.tsx, learner-states.css | Percentages, colour key, full lesson names |
| progress/recommendations.ts, Recommendations.tsx | Each lesson once; heading is "Worth practising" |
| parent/services/parentDashboardService.js | Home, Progress and Tips name the same gap (the earlier lesson behind a stuck one) |

## Checks
`npm test` 676 pass, `questions:validate` 0 errors, `tsc` clean, `player/*.check.mjs` pass (`playerData.check.mjs` types all 14,532 answers with the keys shown). Replayed in headless Edge: integers, divisibility and ratio screens, parent pages.

## Not seen on screen
The merged end screen, the PIN wording on a real phone, rounding lines.

## Still open
- "13/10" counts as 1 3/10 (it is a real form of it).
- Lesson list at `/learner/player` still shows codes.
- Lesson `step.why` lines were not reviewed, and not every praise-line shape was read by hand.
- A round saved half-way before this change may not match its question once.
