# Handoff: lively lessons, part 2 (29 Nov 2026)

## Goal of the next thread
Convert DEC-7.03 (10 x 10 grid) to the lively style, then FRAC-7.02 (fraction bars), RATIO-8.05 (share tiles), WHL-7.15 (prime-factor tiles), one at a time.

## State
Branch `feat/tile-lesson-style`. Last commit 2fd5456. **All of this thread's work is uncommitted** in E:\EduVibe Ke: the commit and push were blocked by the permission check; needs Stiano's OK. Servers restarted (:3000, :5173).

## Done
- POW-9.04 master screens synced with the app; export validator now allows recap screens with 1 to 3 checkpoints (last screen must be a recap).
- POW-9.04 bank: worked-out answers capped at 125 (template, pool, player data). Photos part (b) stays "Work out" (max 64).
- Corrections: powers in Lexend highlighted pills (`MathText.tsx`, `mathRuns.ts`).
- INT-9.02 converted: 23 screens, plus/minus counters with flip (`Counters.tsx`, `signedMath.ts`), worked steps. Use it and POW-9.04 as models. Not viewed in a browser.

## Stiano's decisions
Evaluate capped about 125; large-power questions become Simplify; Evaluate still rejects the power form. No calculator. Corrections' powers in Lexend pills, not Caveat. Approved edits: backend/question-generation and gold-lesson screens.json (content only).

## Stiano's decisions on the PR 43 open questions (29 Nov, relayed by the coordinator)
- Fractions: teach both methods, LCM and "multiply the bottoms" as the fallback.
- Ratio: names stay visible.
- Highlighting is adaptive, not fixed: highlight what matters in the context, and know when not to.
- Diagrams: build each one as its lesson is converted.
- Mastery tracking is needed.
- Assign nothing to Frank until Stiano has discussed it and said how it should be built.
- Stiano asked for more explanation of questions 1 and 7 of that list; check the project chat before relying on either.

## Checks
`cd backend && npm run player:export`; `node --test test/questionGeneration.test.js test/conceptBrain.test.js`; `cd frontend && npm run build`; `node --experimental-strip-types scripts/check-worked-steps.mjs`.

## Open
- Handwritten notes or STOP effect on POW-9.04 Evaluate vs Simplify screens?
- INT-9.02 bank numbers too big for the head (11-16 x 3-9, debts 12-24 x 3-6, exam 12-19 x 3-8, chains to 162): cap them?
- Resume drops saved progress when lesson content changes (open item 1 of handoff-lively-player-fixes.md).
