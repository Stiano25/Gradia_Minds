# Parent screens: the child's actual mistakes (22 Dec 2026)

Branch `feat/parent-stuck-mistakes`. Grades 7 to 9 only. No SQL and no database writes.

## Backend
| File | What changed | Why |
|---|---|---|
| `backend/parent/services/parentStuckLessonsService.js` (new) | Reads the child's answers and returns, per gap name, up to 3 mistakes with up to 5 newest examples. | Parent screens need the real mistakes. |
| `backend/parent/controllers/parentController.js`, `backend/parent/routes/index.js` | New `GET /parent/child/:id/stuck-lessons`. | Serves the above. |
| `backend/parent/services/nodeParentReportLogic.js` | Also returns `gapSources` (gap name and the lesson that put it there). The weekly report does not forward it. | One selection rule, so the two cannot drift. |
| `backend/parent/services/parentWeeklyReportService.js` | `linkedChild` exported, with optional `db` and `findUser` for tests. | Same ownership check. |
| `backend/learner/services/masteryLogic.js` | New `firstTryRows`; `firstTryScores` uses it. Same behaviour. | Same first-try rule for counting. |
| `backend/test/parentStuckLessons.test.js` (new) | Ownership, grouping and counts, gap target, other grades. | |

## Frontend
| File | What changed | Why |
|---|---|---|
| `frontend/src/lib/api.ts` | `getChildStuckLessons` and its type. | |
| `frontend/src/pages/parent/home/parentStuck.ts` (new) | Matches saved answers to `/player-data` lesson files (id and prompt must both match). | Nothing is shown that the files cannot back up. |
| `frontend/src/pages/parent/home/parentHomeData.ts` | Fills `subject.mistakes`; `loadWalkthrough` builds real data when given a child id. | |
| `frontend/src/pages/parent/home/parentSample.ts` | Sample-only fields are optional; `real` added. | One type for both. |
| `frontend/src/pages/parent/ParentStuckWalkthrough.tsx` | Real content for all 5 steps, "With" screen and end screen. | The two-step version stays when there is no usable example. |
| `frontend/src/pages/parent/home/HomeDetail.tsx`, `frontend/src/pages/parent/ParentSubjectReport.tsx` | Type names only. | The report does not show mistakes. |
| `frontend/src/styles/parent-home.css` | Styles for long questions, reasons and the child's answer with its arrow. | Readable on phones. |

## Choices to know about
- Mistake notes and feedback in the lesson files quote the lesson's own example numbers. Parts that quote numbers the child's question does not have are dropped. A note with nothing left is not listed; step 2 is then headed "What {name} wrote".
- Where a stuck lesson points at an earlier lesson, the list is headed by the earlier lesson's name (as in the weekly report), but the question card names the lesson the question came from.
- On wide screens the parent home's right-hand panel now shows the mistakes too.

## Follow-up: wording a parent can read
- `parentMistakeWords.json` (new): plain wording for all 474 mistakes (what the child did, why it is wrong, what to listen for). Lesson files unchanged. Check: `node --experimental-strip-types scripts/check-parent-words.mjs` from `frontend/`.
- `parentWhys.ts` (new): turns the lesson's "You ..." reason sentences into instructions.
- `mathRuns.ts` (new) and `Maths`: a line no longer breaks inside an expression.
- Step 3 now names the child's answer and the right answer. When the lesson needing help is an earlier one, both lessons are named.
- Subject screen on wide screens: divider and vertical placement as on the parent home.
- `together-time-build-2026-12-22.md`: the migration has been run.

For later: the "Show me" breakdown plan (`feat/show-me-breakdown`, not pushed yet) has tap, check and work screens per question, plus lines for the child's own wrong answer. That could feed step 2 (working) and step 3 (tap check), once a lesson has its breakdown file. It only covers the questions that pass its check.
