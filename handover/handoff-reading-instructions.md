# Handoff: getting learners to read instructions (28 Nov 2026)

## Goal
Learners (Grades 7 to 9, Maths first) skip on-screen instructions. Build a culture of reading first, adaptive to all kinds of learners.

## What Stiano has said
- Brainstorm before building. Opus (medium effort) advice thread takes part in decisions; argue until agreed. Do not decide alone.
- Detect, without asking the child, whether instructions are read. Asking the child is possible but risky. Try instruction centred alone vs at the top.
- Parent report: besides performance analytics, a note such as "your child likely doesn't read instructions properly" with steps to take.
- Help slow learners and those who struggle to understand instructions. One step at a time; the whole year is available.
- First map all likely learner types and their likelihoods, then look at solutions.
- Instructions must be lively, interactive, fun (Duolingo spirit), for all ages. "It's a must."
- Wants viewable artifacts from the advice thread, "the way we built the other UI".
- Latest complaint: the handwritten ideas and fonts have gone; they were fine and must stay.
- Sent "1,2,3,4,5,8,9,12,11,14,16,17,19" (list not visible in this thread), then "okay begin".
- "Now we have the guide, you can give me the prototype again" (guide not visible in this thread).

## State on the PC (E:\EduVibe Ke)
- Branch feat/tile-lesson-style, last commit 533c13a (reading-first pilot in POW-9.04).
- Servers were running: backend :3000, frontend :5173.
- Prototype: http://localhost:5173/learner/player/POW-9.04 (review table: add #readlog).
- Login details: handover/test-learner.txt (never commit).
- This thread changed no code. Only this handoff file was added (untracked).
- Handwriting style (Caveat) is still in lessonplayer/tile.css at 533c13a; not checked on screen. Reference: handover/player-test/prototype/tile-lesson.html.

## Open questions
- Where did Stiano see the handwriting missing (which mock-up or screen)?
- Audio: "audio is not ready yet, so it's better to include the audio" is unclear. Leave out or add?
- What do the picked numbers refer to, and which "guide" is meant?

## Limits
No database, parent-child link, auth or deployment changes without Stiano's OK. Do not change Frank's work.
