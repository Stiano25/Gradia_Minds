# Handoff: systemic Grade 1-3 activity audit (paused 22 Nov 2026)

Branch: `kai-voice-clips` (nothing committed). Goal: every Grade 1-3 activity meets the Sorting / Which-has-more standard and the rules in docs/ui-developer-brief-vibe-lessons.md and decisions/DECISIONS.md (22 Nov: Grade 1 text <= 5 words, Grades 2-3 <= 8).

## Decisions from Stiano (22 Nov)
- Grade 1: the "why" reason text goes to the parent view, not the child.
- Grades 2-3 keep the Next button.
- Kai/audio playback is NOT wired in this work; do not replace the old Vibe with Kai.

## Done (verified by typecheck + tests at the time)
- Shell (`EngineLessonBlock.tsx`, `FocusShell.tsx`, `LearnPath.tsx`, `SectionCelebration.tsx`): Grade 1 plays every step in full-screen PlayShell, no Next/pills, auto-advance 1.0 s; Grades 2-3 keep Next at 56px, no "Your turn" pill; app frame covered. `ChildGradeContext` (frontend/src/engine/core/childText.tsx) wraps all branches.
- Shared text/buttons: `ToolTitle`, `VibeBubble`, `DecisionCard` capped per grade, Grade 1 gets no titles or reason text; buttons raised to 56px (`events.ts`, `LineZoomButton`, `art.tsx` Hit, answer chips); `ALONE_LINE` is empty.
- Order by size (1C3) rebuilt as a ways step on DragTemplate (`order` mode, shelf with slots, finger demo, tap or drag, one direction). Reverse direction dropped for now. Event method id is now `ways_1C3`.
- AI generator caps (`backend/utils/childWordCaps.js`, stepContent.js, contentFormatter.js, promptBuilder.js, questionHint.js, questionBankService.js, lessonGenerationService.js) and calm fallbacks.
- Check script: `cd backend && npm run check:learner-rules` (backend/scripts/check-learner-rules.js, allowlist backend/scripts/learner-rules-allowlist.json, tests in backend/test/learner-rules.test.js). Last run before the string rewrites finished: 1633 violations (883 generated text, 714 source text, 20 banned wording, 16 small targets); structure and AI-cap checks pass.

## Stopped mid-way (4 helpers killed at 00:20Z; files may be half-edited)
1. Narration: backend/engine/content/engineNarration.js and backend/engine/rules/activity.js (per-grade caps, rewrite show-me lines and why text).
2. Number-sense and place-value pack strings (frontend/src/engine/packs/maths/** except fractions/groups; core/methods strings).
3. Fractions and groups pack strings.
4. Tool and template strings (frontend/src/engine/tools/**, templates/**, ways/WaysTool.tsx, stepContent.ts) incl. the 'Press Show me, Let me try or On my own' text and sub-56px buttons.
`git status` / `git diff --stat` shows what they touched. Re-brief each with the same rules and let them continue from the current state.

## To do on resume
1. Check the stopped files compile (`cd frontend && npx tsc --noEmit`), re-run `cd backend && npm run gen:engine`, then `npm test` (29 story-engine failures were due to half-finished pack edits and a stale generated mirror).
2. Re-run helpers 1-4, then `npm run check:learner-rules` until it is empty or each remaining item is allowlisted with a reason.
3. Open question: Grade 1 "Why" cards still show text answers a non-reader cannot read. Proposal: skip showing Why to Grade 1 children (reason to parent) or give the options pictures.
4. Not verified in a browser: bubble position on tools' own top rails; Order by size look and feel; SVG hit sizes.
5. Final report: table of activity type, problems, fixed yes/no, plus the check script output.
