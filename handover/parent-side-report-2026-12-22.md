# Parent side: what was built (22 Dec 2026)

Branch `feat/parent-side` (pushed, not merged, no PR). `npm run build` passes. Checked with mocked API responses only: no real backend, login, payment or device.
Renders: project files `parent-side-renders/` (`a`, `b`, `c`, `d` phone; `wide` all seven sizes: 360x800, 390x844, 768x1024, 1024x768, 1280x640, 1280x720, 1920x1080).

## Screens
| Screen | Approved design or spec | Result | Fixed |
|---|---|---|---|
| Parent home | parent-home-sentence-v2; wide: P2 | Matches. Differs: button reads "Sit with X" + lesson (Together time not built); under 760px tall, wide layout hides the mastery pips and cuts subject lines to one | Pace rule, tray, long lesson names, avatar over text |
| All subjects | all-390 | Matches. Wide, 860px+ tall: folded into home | - |
| Pace | pace-390 | Matches. Differs: "Back to {name}" instead of "Pick a time together" | Planned lesson count by grade |
| Subject screen | Dec 20 intent (no drawing) | Built. Real families have no mistake list (not sent) | New |
| Stuck walk-through | walk-v1 | Sample matches (5 steps). Real families: 2 of 5 steps, rest has no data | Arrow, wording, ending |
| Report | parent-download-report v2 | Same layout; pages without real data left out | Rebuilt |
| Settings + sub-screens | design-instructions 5 | Matches; adds a Privacy notice row (it lived in the removed footer) | Rebuilt |
| Plans and payment states | design-instructions 6 | Matches | Rebuilt; payment calls unchanged |
| Plan banner | F3 | Matches on phone; not rendered on wide | Moved |
| Who's learning | design-instructions 2, v2-16 | Matches. Missing: card counts (no data) | Logo, sizes |
| Add child | design-instructions 4 | Matches. Birth month and year still asked, default Jan 2012 | Progress bar, no default grade |
| Parent PIN, login | design-instructions 1, 3 | Matches | Layout only |
| Learner My progress, Recommendations | Stiano 22 Dec | Hidden: routes redirect home, links removed, files kept | Done |

## Pace sentence and track
Real mismatch in the old code: the sentence compared this week's rounds with the whole week's 8, the track marked where the child should be by today. Both now use one rule (the prototype's): behind only if rounds < 8 x day / 7 - 0.5. The avatar is never past the "by today" stretch when the sentence says slower; at the boundary it can sit on its left edge. The pace screen still projects the year from this week's rounds, so early in a week "on pace" can lead to "takes N school years" (same in the prototype).

## Picks relied on (Stiano can change)
1 red errors, yellow warnings. 2 pace track kept. 3 rounds allowed in sentences. 4 subject screen (now built). 5 sections without data hidden. 8 no default grade. 10 paper step card B. 9 replaced by Stiano's yes to hiding the two learner pages. 6 (Together time) not part of this step.

## Missing data (no endpoint added)
Mistake list per lesson (computed, not sent); stuck or refresh state per gap; question, working and fix for the walk-through; report wins, questions and history over 2 weeks / month / term; card counts.

## Left for others
- "one step at a time" still shows to learners: `pages/learner/player/firstMissLead.ts` (lesson player thread's files).
- Known security gap, unchanged: anyone who knows the Gradia ID of a child who has not logged in can set their PIN.

## Changes to existing code
All under `frontend/src/`: see `git diff origin/main --stat`. Removed: `pages/parent/ParentDashboard.tsx` (unused), `styles/parent.css`, `components/parent/ParentModal.tsx` (only the old parent frame used them). `components/layout/Shell.tsx`, `App.tsx` (redirects), `GlobalSearchModal.tsx` (two links). No backend, schema, auth, payment or parent-child link changes.
