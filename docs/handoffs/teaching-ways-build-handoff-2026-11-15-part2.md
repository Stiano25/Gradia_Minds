# Handoff: teaching ways build, part 2 (15 Nov 2026)

## Goal
Close the Grades 1-3 teaching ways gaps. Code is built; PR #18 is open on branch claude/project-thread-xfzr5u (last commit 007bd00). Backend 451/451, frontend type check clean. Nothing seen in a browser yet.

## Decisions (Stiano)
- `summary` field for the 15 no-outcome steps; `outcome` stays official curriculum text.
- 1C0 matching added as first Grade 1 skill; step count now 96. No ordinals in Grade 1. 1C7 stays tap version.
- 3W2 thousand cube range 1000-4999 confirmed.
- Regrouping steps (2A3 2A6 2S5 3A2 3A5 3S2): step back to place value, then number facts once, then park. Second park: stop offering, parent dashboard says "Waiting for a grown-up".
- Named-mistake distractors record `mistake` + `mistakeClass` (regroup/facts) in the evidence.

## Open
- No parent resume button/endpoint; `resumeStep(state)` in path.js is unused. Need a parent endpoint + button.
- Route the step-back by `mistakeClass` (path.js not changed yet).
- 1C0 reuses 1C2 matching; a real same/different task needs engine work.
- Column board and bundles stop at 999.
- 1C7 "needs audio" is in the doc only, no flag in steps.js.
- Look at thousand cube, division tool, named-mistake choices and dashboard wording in a browser.
- Decide whether to merge PR #18.
