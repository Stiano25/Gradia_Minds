# Target: "Go back a step" (2026-12-20, draft for coordinator, then Stiano)

## What it is today (checked in code)
- Trigger: 3 misses in a row, or 3 misses in one round; shown once per round (useLessonPlayer.ts:1390).
- Two forms:
  - Mid-round: yellow panel, "Let us go back a step", one line, buttons "Open that lesson" (only if the earlier lesson exists) and "Keep practising here" (LessonPlayer.tsx:762-776).
  - On the round's last question: merged into the round-done screen (RoundStopStage.tsx): score star, marks, "Let's look again" or "Good round!", the line, then Open that lesson / Keep practising here / Show me again / Back to lessons, plus "How was this round?" on the first round (useLessonPlayer.ts:1392).
- The line has three versions (LessonPlayer.tsx:412-422):
  - no earlier lesson: "Take a short break from this one and try again later."
  - earlier lesson exists: "This one builds on X. A quick look there will help."
  - earlier lesson not built: "X is coming soon. Keep practising here for now."

## Target
- Who: a Grade 7 to 9 learner who has just missed 3 questions, often alone on a shared phone. Their worst moment in a lesson.
- Job: stop the run of misses before it turns into "I'm bad at maths", say plainly that the gap is an earlier idea (not them), and give one clear next move.
- Why now: it fires often for exactly the learners we most need to keep; today it is a plain yellow box with two equal-looking choices.
- Success: the learner takes a next step (opens the earlier lesson, or keeps going) instead of closing the app, and later finishes the lesson they were stuck on. No real data yet (pilot paused); measure in the pilot.

## Problems in today's version (to fix in the design)
1. The heading says "go back a step", but the second button keeps them where they are; the two disagree.
2. "Take a short break and try again later" comes with only a "Keep practising here" button.
3. "Coming soon" promises a lesson that isn't built (rule 21).
4. The end-of-round form stacks up to 4 buttons and a rating; it should fold into the approved round-done finishing moment (1A/1B/1C) as one extra choice.
5. It names the earlier lesson by title only; it doesn't show which step went wrong. Checked: the round can name it for the last miss. On a miss, findMiss maps the wrong answer to a listed mistake or distractor and its step (useLessonPlayer.ts:814-821), stored as round.lastMissStep (1344), and every lesson step has a label (line 53). That is also how the earlier lesson is chosen (the step's prereq). If the wrong answer matches no listed mistake, there is no step (null), so the screen needs a version without one.

## Open for Stiano before drawing
- Should the mid-round stop stay a pause inside the lesson, or become its own moment?
- Is "Open that lesson" the main action, or "Keep practising here"?

## Agreed (Stiano, 2026-12-20 15:34: "go with your recommendations")
- Mid-round: a short pause inside the lesson, not its own big moment.
- Lead action: "Open that lesson" when the earlier lesson exists; otherwise "Keep practising here".
- Show the step that tripped them when the last miss matched a listed mistake; a version with no step for unlisted misses.
- End-of-round form folds into the approved round-done finishing moment as one extra choice.
- Fix the copy problems listed above (heading vs button, "take a break", "coming soon").
