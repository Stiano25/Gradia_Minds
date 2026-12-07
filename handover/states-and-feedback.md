# States and feedback (Grades 7-9): decisions

Status: AGREED, ready to build (see build brief). Was in discussion with Stiano (Opus thread "Define app feedback states", started 2026-12-04).
Nothing here is agreed yet unless marked AGREED. Do not build from PROPOSED items.

Read first: handover/decision-g9-11-node-generation.md, handover/player-test/understand-first-storyboard.md.
Branch looked at: feat/ui-redesign (last commit b1ae2d1). Benchmark for quality: learner home.

## Fixed preferences (from Stiano, always apply)
- NO half tick anywhere (2026-12-04, 'not making sense'). The close mark is a yellow pen circle drawn round the slip (deep yellow #E0A800 stroke), and a yellow disc with a white pen-circle in disc-style UI.
- Icons over emojis. No default icon set unless it looks good and communicates clearly.
- Feedback lines are plain centred Lexend text, not small cards.
- A right answer carries real emotion, not a plain card.
- Baloo 2, Caveat handwritten notes and Lexend numbers stay.
- Understand-first tone: assume the learner is new to the idea, never cram.

## What exists today (feat/ui-redesign)
- Right answer (FeedbackSheet.tsx CorrectSheet): green sheet from the bottom, yellow disc with white lucide Check, ripple + sparkles, sound, learner avatar top right. Headline pool: "Yes!", "You got it!", "Nice thinking!", "That's the one!", "Spot on!". Caveat line pool: "you really thought that through", "that took careful thinking", "you stuck with it and it paid off", "your mind is getting stronger". Buttons: Next (yellow), Practise this step (ghost).
- Streak: "3 in a row" with chained dots, from 3 right answers.
- I do quick check right (InlineYes): small green bar, small check pop, Caveat praise.
- I do quick check wrong: toast "Not that one. Try another number." Read-again highlight: "Read the top line again".
- Wrong with known mistake (LessonPlayer.tsx FeedbackBox): warm yellow sheet, drawn up-arrow, Caveat lead ("You added 2 + 2 + 2"), Step pill (lucide ListOrdered), nudge ("A power multiplies. What is 2 x 2 x 2?"), pencil + "Have another go". Retry button.
- Wrong, unknown mistake: "You wrote X. The slip: ... " + text.
- Let's fix it (FixWalk): lesson steps one at a time, slipped step highlighted, answer last.
- Round summary: "3 out of 5", "Highest level reached: Standard", step chips (check or pencil "practise"), "Steps to practise:", "How was this round?" Too easy / Just right / Too hard, Another round, Back.
- Page states (catalog/PageStates.tsx): error "We couldn't load your badges." + "Check your internet and try again." + Try again (lucide CircleAlert, RefreshCw, yellow panel). Empty: "No badges yet.", "Nothing new yet" (Sparkles), "No topics yet" (ChartNoAxesColumn). Finished: "You've finished everything for now".
- Locked: Quick round "Opens after your first lesson" + lock.
- Toasts: lucide Check / X / TriangleAlert / Info in coloured squares.
- Loading: grey pulse skeletons.
- Not present at all: offline, mastery / level up, lesson complete moment, badge earned moment, hint used, close-but-slip, welcome back, leave-lesson confirm, session expired, saving.

## Proposed state list (PROPOSED, to confirm)
A. Answer moments: right first try; right after a retry; right after help; streak; close (right method, small slip); wrong with known mistake; wrong unknown; wrong twice (Let's fix it); quick check right / wrong.
B. Progress moments: step done; round done (strong / mixed / tough); lesson complete; level up; skill mastered; badge earned; something unlocked.
C. Coming and going: first visit; welcome back; resume; leave mid-lesson.
D. System: loading; saving; could not load; could not save; offline / back online; empty; locked; all done for now; not found; plan needed; signed out.

## Board
Artifact "States and feedback": https://claude.ai/artifact/XAF3QQaJTFfKayB5hEPmBD
Source: handover/mockups/states-feedback/src.html (avatar engineer-m, rendered from frontend/src/components/avatars) -> index.html.

Section 1 shown: Right answer. A Teacher's mark (green pen tick drawn on the answer, "Yes, it's 8!" + yellow underline, Caveat line naming the thinking). B Your avatar cheers (avatar jumps out of the sheet, speech bubble says why). C Grows with the moment (slim bar for ordinary, full sheet + check pop for fixed a mistake, maths confetti + chain for 5 in a row).

## Decisions
- AGREED 2026-12-04, Right answer = A "Teacher's mark": green pen tick (stroke-draw, about 0.5s) drawn on the answer box, box turns green-edged white with the answer in deep green. Green sheet rises, centred: Baloo 2 headline naming the answer ("Yes, it's 8!"), yellow hand-drawn underline drawn on, Caveat line in soft yellow naming what the learner understood ("you multiplied 2 x 2 x 2, you didn't add"), numbers inside it in Lexend. No check disc. Next (yellow) + Practise this step (ghost). The why-line comes from the lesson step data; fallback to the effort lines only when there is none.

## Round 1 picks (2026-12-04, board v1 = handover/mockups/states-feedback/round1.html)
Right answer A (AGREED, see above) · Wrong answer A Teacher's note (AGREED base, must add a clear 'wrong' signal) · So close C Green-yellow sheet · Streak C Progress glow · Round done B Green sheet · Big wins A Green stage · Coming and going C Bottom sheet · Loading and saving: none liked · Problems A Drawn picture · Empty and all done B Drawn picture · Locked and unlocked A Ink lock badge · Quick checks B Green bar · Icon style A Refined line.
Stiano's notes: picks 3 onward are 'best of the three', not final: refine hierarchy, placement, fit for kids (12+) and for each screen. Loading/saving: be creative. Learners must clearly tell RIGHT vs WRONG vs CLOSE; do not be afraid to say wrong, they get used to it. Wording in v1 tables is the starting copy.

## Round 2 board (2026-12-04)
Same artifact, now round 2 (index.html from src2.html; round 1 kept as round1.html). Spec: handover/mockups/states-feedback/SPEC-round2.md.
New section 0 "Right, close, wrong signals": A brand only (green tick / yellow half tick / ink cross, Correct! Almost! Not right), B red for wrong (Right! Close! Wrong, red #E5484D), C status disc + label tab, tinted box. Sections 3 to 13 each refined three ways from the round 1 pick; Loading has three new ideas (number line hop, tip while you wait, pieces arrive).
Waiting on Stiano's round 2 picks.

## Round 2 picks so far
- So close: B "Yellow sheet, slip circled above", but too congested. Stiano asked: what is the essence of the icons, what is the focus (sheet or yellow circle), how do we guide the child?
- Other round 2 sections: NOT picked yet (Stiano focused on so close). Ask him to pick them on the existing round 2 board.

## Agreed direction for 'so close' (proposed by Claude, to confirm)
- The focus is the yellow circle on the learner's own answer: the slip lives there and their eyes are already there. The circle IS the icon in context; do not repeat a disc icon in the sheet.
- One job per element, in time order: circle draws on the slip (0 to 0.5 s) -> "So close!" -> one hint line -> Fix it. Fix it reopens the box with the cursor at the slip.
- Status icons (discs, round summary marks, icon set) only signal the verdict at a glance; they never sit next to the in-context mark.
- Variants to mock next (round 3, fresh thread):
  B1 Circle leads, slim sheet: circle + Caveat note with arrow beside it ("check the sign"); the sheet holds only "So close!" + Fix it.
  B2 No sheet (recommended): circle, then plain centred "So close!" (Baloo, deep yellow), hint line, Fix it at the bottom. Like the wrong answer's Teacher's note, so only RIGHT gets the big green sheet: the sheet becomes the reward, and right / close / wrong are easy to tell apart.
  B3 Sheet with hint picture only: keep the number line when a picture helps, drop the disc and repeated text.

## Round 3 board (2026-12-04, thread "Refine states board round 3")
Same artifact, version 1796409457-a5d7. Only section 3 (So close) changed, edited in place in src2.html; index.html rebuilt from it. Other sections untouched.
- So close now shows: B (round 2 pick, kept for comparison), B1 Circle leads + slim sheet (Caveat note "check the sign" with drawn arrow under the circle; slim yellow sheet holds only So close! + Fix it), B2 No sheet, recommended (circle, then centred "So close!" in deep yellow #9A7400 + one plain Lexend hint line, ink Fix it at the bottom), B3 Sheet with picture only (yellow sheet: So close!, number line, Fix it; no disc, no sentence).
- In B1 to B3 the circle is the deep yellow pen circle (#E0A800, 6.5 stroke, draws in 0.5 s) round the learner's own answer: round the whole 8 for a sign slip, round the 4 for a rounding slip. No caret, no disc, no half tick.
- Section note on the board answers Stiano's question: the focus is the circle on the answer; the circle is the icon in context; time order circle -> So close! -> hint -> Fix it; Fix it puts the cursor back on the slip.
- AGREED 2026-12-04, So close = B with the disc icon removed: the answer box gets a yellow pen circle and a small ink caret at the slip (round the gap before the 8 for a missing sign, round the 4 for rounding). Then a yellow sheet (ySoft to #FFE08A) rises: "So close!" (Baloo 2), one Lexend hint line ("Your number is right. Check the sign." / "Look at the next digit. Does it round up?"), a small number line picture, and an ink Fix it button. No disc, no half tick. Laptop: words left, number line right; phone: stacked and centred. Fix it puts the cursor back on the slip.
- Round 2/3 picks (Stiano, 2026-12-04): Signals C (status disc + label tab, tinted box) · So close B no icon (see above) · Streak B · Big wins C · Coming and going C · Loading C · Problems A · Empty C · Locks C · Quick checks C · Icons C. Round done: NOT picked; round 2 felt "overwhelming, too much and overthought". Board version 1796410420-ef41 replaces it with three simple options: D Score and one line (green panel, big yellow score, Caveat line, button, Back to lessons link), E Five marks (five Signals-C discs pop in, "3 out of 5", one line, button), F Sheet like a right answer (green sheet over the last question: short headline, score, line, button). No level ladder, no question list.
- AGREED 2026-12-04, lesson close X (player top left): no box, bold (lucide X, stroke about 3.6, about 30px, 44px tap target).
- Board pre-selects his picks (green outline) so the picks bar shows them.
- Round done D/E/F rejected ("none of them excites me"): he wants an animated break from the lesson screen like Big wins. Board now has G Marks land, then next (Big wins C layout: discs drop in and bounce, score counts up, headline; white bottom with next step + button), H Score in a star (Big wins A stage: drawn star spins in, score counts up inside, marks pop, headline, Caveat line, buttons), I Your avatar cheers (avatar tile springs up, marks pop in an arc over its head, score counts up, headline, line, buttons pinned bottom). Strong/Mixed get maths confetti; Tough stays calm (no confetti, slow rays). Score count-up uses CSS @property counter.
- AGREED 2026-12-04, Round done = H Score in a star. All picks final.
- Build brief written: handover/states-and-feedback-build-brief.md (three Sonnet chunks: answer moments, celebrations, pages and system states). Status: READY TO BUILD. Then write the Sonnet build brief.

## Next thread (handoff)
IMPORTANT (Stiano): do NOT rebuild the board from scratch. Edit the existing artifact and src2.html in place, changing only what he asked for.
Goal: round 3 of the states board: mock B1/B2/B3 for so close, collect Stiano's other round 2 picks, refine anything he flags, then write the final build brief for a Sonnet implementer.
Board: artifact https://claude.ai/artifact/XAF3QQaJTFfKayB5hEPmBD (slug f43c81cf-aa06-4532-97cf-5d07969b7ac0, last version 1796408496-0538). Source in project files handover/mockups/states-feedback/ (src2.html + index.html = round 2, round1.html, src.html, SPEC.md, SPEC-round2.md). Build: replace __AVATAR__ in src2.html with the engineer-m avatar (render with node --experimental-strip-types from frontend/src/components/avatars/careers.ts, id engineer-m), then publish index.html + round1.html with publish_files.
No app code was changed. No branch, no commits.
