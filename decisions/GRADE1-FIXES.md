# Grade 1 lesson fixes (tracker)

Started 15 Nov 2026. General product decisions stay in DECISIONS.md; this file is only the Grade 1 fixes.
Plan doc: "Grade 1 lessons: fix plan" (https://claude.ai/artifact/LKRn8bBt7gQkdhH43YBWA1). No production code until Stiano approves the plan.

## What Stiano found when testing (14 Nov)
These apply to every Grade 1 step, not only colour sort.
1. Every step gives a fixed 3 near-identical items with no rising difficulty, so the child replays the same game.
2. Answers can be found by tapping: wrong choices are always the answer +/-1 or +/-2, or the middle option. After 2 misses the tool answers for the child.
3. I do / We do replay even after the child succeeded.
4. The game celebrates first (Well done, 4 fixed stars, splash, brand wipe), then the server says the step isn't done, so the child sees the same question again.
5. "What was my rule?" is plain page text. Vibe never speaks or asks.
6. Wording too harsh or too adult for 6-7 year olds (about 40 "not X, it is Y" lines; words like array, rule, checkpoint; long "why" lines).
7. Also found in the audit: red for wrong answers on the number line, hundred chart text 10px, three text-only steps, tools differ in praise / retry / miss rules.

## Decided
- Vibe asks every question and gives hints in speech bubbles. No audio yet.
- Show me (I do) and We do only for a new concept, or after the child fails. Never replayed after a success.
- The engine decides "is the step done?" before anything celebrates.
- Difficulty ladders (easy, core, hard) are per-step settings; the engine generates the items. Nothing hand-written.
- Hard = the same skill, more demanding (closer choices, more steps, less support). Changing the skill is not "harder".
- Stretch kids beyond comfort in ways that feel easy. After a miss, add support (hint, fewer choices) instead of dropping a level; fade support; step back only after 3 misses.
- Mastery: BKT p(know) >= 0.95 from day one (BKT slip covers slips; kids don't need everything right). Only unhelped answers count as proof. At least 2 hard items right unhelped. A short check a few days later = "secure".
- 2-choice questions need more right answers as proof.
- Stars follow the 9 Nov effort rule in DECISIONS.md.
- Grades 1-3 follow one guided path.
- One sitting = about 10 questions at most (5-10 min). It ends when mastered or at the cap, then moves to the next lesson. A step not mastered is marked so and comes back later, probably the next day. Never shown as failing. (Stiano, 15 Nov)

## Rejected (don't raise again)
"Hard should become a different skill"; tap slips as a drawback; requiring everything right; "it will feel like a test"; "no threshold until we have data".

## Fix list
Status: [ ] not started, [~] in progress, [x] done.
1. [ ] Shared lesson player: end the step on mastery, check "done" before celebrating, progress dots, stars from what happened, Show me / We do triggers, remove auto-answer after 2 misses.
2. [ ] Answer shuffling and meaningful wrong choices (counting, ten frame, patterns), with a test.
3. [ ] Phrase bank and language rewrite of all Grade 1 lines.
4. [ ] Difficulty ladders, colour sort first as the pattern, then the other steps.
5. [ ] Vibe in all tools with picture bubbles, starting with "How did I sort?".
6. [ ] Visual fixes: number line red, hundred chart size, text-only steps.
7. [ ] Splash before Well done: not found in code; needs a live look first.
8. [~] Different teaching ways (design docs for Grades 1-3 done 15 Nov; no code yet) per skill (9 Nov rule: Way A objects, Way B drawing, Way C story/real life) and varied objects/containers. Today (checked 15 Nov): no ways or teaching cards exist in the Grade 1 engine; "switch way" is only in the old quiz; colour sort is always balls + a basket. Colour sort first as the pattern.

## Open
- Stuck concepts flagged for parents (help ladder step 4): Stiano wants them listed so parents can work on them when they have time. Where they show (parent screen and/or lessons section) to confirm.
- How skills, lessons, units and chapters show to the child (proposal in the thread, waiting for Stiano).
- Plan doc says "2 misses moves down a level"; to be corrected to "add support, step back after 3 misses".
