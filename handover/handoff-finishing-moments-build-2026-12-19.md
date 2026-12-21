# Handoff: build the finishing moments (2026-12-19)

From the thread "Build finishing moments with real rounds". Stiano approved everything on the review page (https://claude.ai/artifact/EaEJwRCLRussZmr53UJxJW): "one of the best things we have done". Read handover/app-redesign-record-2026-12-18.md (finishing moments round 3) first.

## Approved
- Round done: 1A thread (with "Start round 2" opening round 2 Q1, and the three "Show me" replies), 1B voice note, 1C story. Lines name the round's real work, built from the 5 questions of the round.
- Learned: 2A (was 3C) new card, pencil inked in by a pen, "Add to my deck" lands the card on its deck in the Lessons tab (concept C), sheet opens with the next lesson.
- Deck complete: 3A (was 5B).
- "Show me" = full lesson screens, the question broken down one idea per screen (read, tap total, tap ratio or bracket, tap what is asked, check, each step with real numbers, slipped step yellow with its own check, solved finish, Start round 2).
- Mock-up source: app-concepts/finishing-moments/round3/src (build.py, shot.js, walk.js). Renders: round3/*.png.

## Checked facts for the build
- Missed step: pool distractors carry failingStep; useLessonPlayer.ts buildFix maps the typed wrong answer to the step and records it. If the wrong answer matches no distractor, the step is unknown (fallback: lastMissStep, else "Show me again" from step 1).
- "Show me step k" / "Show me again": every lesson (76 lessons + 6 gold) has iDoScreens in *.screens.json (1,203 screens: tap, check, reveal, rule, mistake). Screens have NO step id, so jumping to step k needs a stepId added to each screen (bulk job: DeepSeek prompt file in handover/, tight scope).
- "Show me question N": pool question has params (rs, T, names), the learner's wrong answer, and per-part `why` keyed by step with the real numbers. workedSteps.ts verifiedWorkedSteps does not cover ratio sharing or fraction brackets, so the pool why-lines are the source. Tap screens (total, ratio, asked) are built from the params per template.
- Round rules: roundPlan.ts (round 1 = 5 lesson questions; from round 2, 1 review + 1 probe when available). Exam parts are asked together.

## Open
- Check wrong options in the mock-up are drafts; use pool distractors.
- Round 2 Q1 in the mock-up is fixed; the app adapts the band.
- Lessons-tab counts in the mock-up are illustrative. Fractions card title shortened.
- Low-score chat lines and the card's context line are drafts (DeepSeek can write the bulk).
- Critical areas (database schema, production data) need Stiano's OK before any change.

## Parked (Stiano, Dec 19): worked lines for "Show me question"
- Stiano picked option A: write the missing per-step why-lines with DeepSeek (about 610 parts missing some steps, about 84 with none; 82 pools, 1,484 parts). Each line checked against the stored answer.
- Give Stiano the DeepSeek prompt file during the build, not before.
