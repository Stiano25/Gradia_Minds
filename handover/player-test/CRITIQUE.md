# Teen lesson player: test notes

Tested in headless Chromium (cloud container) against the Vite dev server, signed in as a fake learner session. Not run on Stiano's PC: that needs a real learner login, and the code is the same. Phone 360x740 and desktop 1280x800. Nodes POW-9.04 and INT-9.02. Route: `/learner/player/<NODE>`.

Played: I do (reveal, crossed-out mistake), You do check right and wrong (p12, -42 routes through the mistake map to the failing step box), We do (3 steps), a full round of 5 (right, wrong then retry, right), round summary.

## What works
- Mistake map routing: a wrong answer highlights the failing step pill and shows "The slip: ..." with the lesson's feedback.
- Typed answers with on-screen keys (minus, ^, letters from the prompt); p7 gets a "Write the power with ^" nudge; p^7 and p⁷ both accepted.
- Bands move up after two correct and down after a miss; a miss is followed by a question that practises the failed step; no same template twice in a row.
- Round summary shows the highest band and which step boxes tripped the learner.
- Progress is local (localStorage). No backend or schema change.

## Honest critique: how adaptive and interactive it feels
1. Adaptive only within one node. There is no review or probe item from earlier nodes (round 2 should be 3 node + 1 review + 1 probe) and no BKT mastery. "Another round" just repeats the node.
2. Step-down to the prerequisite node only works when that node has a bundle. Only six gold nodes exist; INT-9.02's step prereqs point at stub ids (ROOT-multiplication-facts), so the learner gets a message, not a lesson.
3. Mistake feedback is lesson-worded, not question-worded. "p^4 is p·p·p·p" is shown on a question about 5^2 × 5^5. Needs question-aware feedback in the generator.
4. We do steps are not tied to step boxes (stepId is null in the lessons), so the step pills do not light up during We do.
5. I do is read-only: tap, tap, tap. A "predict the next line" tap would make it interactive. INT-9.02 shows Example B (the pattern) because Example A has no crossed-out mistake.
6. Only the You do check is a typed single answer. Typed working steps and KJSEA multiple-choice are not built.
7. The app shell (side nav, bottom tabs) stays around the player. A focus mode without it would feel faster on phones.
8. Questions drift to near-duplicates (5^2 × 5^5, then 5^2 × 5^6) because the pool has few distinct bases.
