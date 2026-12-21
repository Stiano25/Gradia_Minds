# Handoff: parent home overview and guided subject flow (2026-12-20)

## Goal
Draw ONE version (Stiano, Dec 20: "I will only need one this time") of the parent home and the guided subject flow, phone first, with year-in sample data (several subjects, about 60 lessons, some mastered, some not, some stuck, a child not practising enough).

## What Stiano asked (Dec 20, thread "Draw parent page visual directions")
- Parents choose the subject. The three directions (review page Rdfn9TvGZ451YfgFJxXZQP) all opened on one issue; he asked "what if there are 15 mistakes?" and wants the child's level shown first, with mistakes 2 or 3 taps away.
- Levels come from OUR results system, not Kenyan schools / KNEC / CBE (he corrected this).
- Think a year ahead: many subjects and lessons, some mastered, some not. Parents must see what is not yet mastered.
- Home = an overview of what is happening, plus suggestions, including when the child is not doing enough lessons. Tapping a subject = the system leads the parent through it.

## Our results system (checked in code, branch feat/mastery-levels and later)
- Per lesson (node) stage: started (0), Learned 1, Remembering 2, Holding 3, Strong 4, Mastered 5 (backend/config/mastery.js levelNames; stageFor in backend/parent/services/nodeParentReportLogic.js). States: needs_refresh (2 wrong checks in a row) and stuck (3 misses in a row, or 12 answers without Learned).
- Mastered needs about 80+ days of spaced checks, so most lessons a year in sit at 1 to 4.
- Per topic (family) status: on_track / likely_gap / not_enough_data.
- Mistakes: last 10 wrong first tries per lesson, grouped by mistakeId and failingStepId with counts, most common first (recentMistakes).
- Practice: practiceDays and targetDays already in the parent report.
- The check schedule (nextCheckAt, estimate) must never be sent to the apps: no "a check is due" suggestions.

## Agreed in the thread (Stiano answered "I will only need one this time" after this proposal; confirm the reading in one line before drawing)
- Three parent groups: **Needs help** (stuck or needs refresh: the only group that asks something of the parent), **On its way** (started to Strong), **Mastered**.
- **Home (one screen):** one bar per subject built from its lessons, coloured by group, with a "needs help" count; practice (days vs target, last practised); 2 to 3 system-chosen suggestions in order: not practising enough (with Together time), a stuck lesson, something to praise. Optional: one "Needs help" list across subjects.
- **Tap a subject:** guided. Opens on the most urgent lesson with its grouped mistakes and one action, then Next to the next issue, then the topics going well.
- Mistakes never as a flat list: grouped, e.g. "added first ×6".

## Fixed
Round 5 stage, 58px green pill, Lexend / Encode Sans / Shantell Sans, colour meanings, approved door, avatar row with J, Together picker. Rulebook: handover/parent-experience/design-rulebook-v1.md. Visual language: Stiano has not picked A, B or C; our pick is B (lesson-card paper for the stuck lesson). Ask him if unsure.

## Reuse
Build pipeline and renders: app-concepts/parent-directions/src (common.py, b.py, shot.js, breakui.js), SCORECARDS.md for the check method. Real FRAC-8.02 step and mistake as in that folder.

## Process
Coordinator first (plan, then renders), then Stiano. Nothing built in the app, no branch.
