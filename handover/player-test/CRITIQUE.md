# Teen lesson player: test notes (round 2)

Tested in headless Chromium (cloud container) against the Vite dev server with a fake learner session. Not run on Stiano's PC (needs a real learner login; code is identical). Phone 360x740 and desktop 1280x800. Nodes POW-9.04 and INT-9.02. Route: `/learner/player/<NODE>`. Screenshots in this folder.

## Changed since round 1
1. Feedback in rounds is question-aware: "The slip: <what they did>" plus "Look again at step N: <label>". The lesson's example-bound hint now shows only in the You do check, where the question is the lesson example.
2. We do lines carry a step id (inferred, see below). A wrong We do answer lights that step pill and says "Check step N". In rounds, after a missed question is revealed, "Practise this step" replays only the We do lines for that step, then returns, without touching the score.
3. Near-duplicates: the picker avoids repeating a template or number set within a round; the export drops same-template same-numbers questions.
4. Focus mode: the player covers the app shell; one quiet "Exit".
5. Cross-node: after a strong round the next round adds one Probe question from the next node in the ladder; after a weak round, one Review question from the prerequisite. If that node has no bundle yet the summary says "Next up: <title>. Coming soon." / "Review of <title> is coming soon." Tested with the next and prerequisite bundles mocked, because only six nodes have bundles.
6. I do auto-plays line by line; tap or Skip shows everything; Replay at the end; no auto-play with reduced motion.
Also fixed: stray topic label above word problems, "(answer: x)" clutter on multi-part questions, letter keys wrongly created from part labels (a), (b).

## Honest critique
1. The probe and review paths are verified only with mocked bundles. In the real data none of the six nodes links to another bundled node, so a learner today only sees "coming soon". The feature is real but invisible until more nodes have pools.
2. The We do step ids are inferred by me from the mistake map (the lessons do not annotate steps). Stiano should check them: DEC-7.03 s3,s2,s1; FRAC-7.02 s4,s4,s4; INT-9.02 s2,s2,s3; POW-9.04 s2,s3,s1; RATIO-8.05 s2,s3,s4; WHL-7.15 s1,s3,s2. FRAC-7.02 puts all three on one step, so its step practice cannot differ.
3. Mistake hints name the step and the slip but cannot say anything specific to the numbers; the generator has no per-question hint text. Real question-specific hints need new content in the templates.
4. A weak round always means 3+ misses, so the step-down panel shows before a review question can follow. Review only comes after "Keep practising here".
5. No BKT or mastery model: "adaptive" is band movement, step-focused follow-ups and cross-node probes within a session. Progress is local only.
6. I do is still watch-only. Typed working steps and KJSEA multiple choice are not built.
7. WHL-7.15 exam band has only 34 distinct questions (2 templates), so it repeats sooner.
8. Pool wording is mixed: plain lines like "Multiply (-5) by (-5)" sit beside long word problems in the same band.

## Phone polish (round 3)
Powers shown as superscripts everywhere the learner reads (the input box keeps what was typed); slip box shows "You wrote ..." with the learner's answer; "YOU TRY" label removed; keypad and main button docked at the bottom of the phone screen, with feedback above the dock. New phone shots: `POW-9.04-phone-01-youdo-wrong`, `-02-wedo-hint`, `-03-round-q`, `-04-round-feedback`. Older shots from before this change (desktop, intro, I do) are otherwise unchanged; the phone You do / We do shots from round 2 were replaced.
