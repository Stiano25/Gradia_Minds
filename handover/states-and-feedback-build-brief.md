# Build brief: states and feedback (Grades 7 to 9)

For: Sonnet implementer threads. Every design choice below is AGREED by Stiano (2026-12-04). Do not redesign. Where this brief and the board disagree, the board wins; ask before guessing.

Read first:
- PROJECT_NOTES.md, handover/decision-g9-11-node-generation.md, handover/player-test/understand-first-storyboard.md
- handover/states-and-feedback.md (decisions log, wording, history)
- The board: https://claude.ai/artifact/XAF3QQaJTFfKayB5hEPmBD. Source with exact CSS, timings and SVG paths: handover/mockups/states-feedback/src2.html (round 2 and 3) and round1.html (round 1; the agreed right answer A "Teacher's mark" and wrong answer A "Teacher's note" are shown there). Picked options are outlined in green on the board. Copy sizes, colours, delays and paths from src2.html instead of inventing them.

Code: frontend only, branch off feat/ui-redesign (last checked b1ae2d1). Known files: FeedbackSheet.tsx (CorrectSheet), LessonPlayer.tsx (FeedbackBox, FixWalk), catalog/PageStates.tsx, avatars in frontend/src/components/avatars. Locate the rest yourself.

## Rules (all chunks)
- No half tick anywhere. The close mark is a yellow pen circle (#E0A800 stroke) on the answer, or a yellow disc with a white pen circle in disc UI.
- Fonts: Baloo 2 headings, Lexend body and all numbers, Caveat for handwritten notes. Icons: lucide line icons, no emojis.
- Do not change Frank's backend code, auth, payments, database schema or migrations, parent-child links, production data or deployment config. If a state needs data the frontend does not have (for example the why-line, where the slip is, the streak count, level info), use the stated fallback and list the gap in your report for Stiano.
- prefers-reduced-motion: keep the end state, drop the motion.
- Git: name branches by the item (e.g. feat/answer-states), commit messages say what changed, never use the word "claude", no co-author or session trailers. Open a PR to feat/ui-redesign; do not merge.
- Commands on Stiano's PC run through Remote Control in E:\EduVibe Ke (backend :3000, frontend :5173). Never ask him to type commands. Only click through the app when he asks.

## Chunk 1: answer moments (one thread)
1. Signals = C, status disc + label tab. No pen marks on the answer box. A coloured disc (40px, white lucide icon) sits at the left inside the answer box, a small pill label sits on the box's top edge (Correct / Close / Wrong), and the box is tinted: right mint #E7F9EE with green #05BE55 border, close soft yellow #FFF4CF with #C99A06 border, wrong soft red #FDECEC with red #E5484D border. Disc colours: green, #BD8F00 (white pen circle icon), red (lucide X). Sounds: ding / hmm / thud.
2. Right answer = A Teacher's mark, see the decision in states-and-feedback.md: green sheet rises, "Yes, it's 8!" naming the answer, yellow drawn underline, Caveat why-line from the step data (fallback to the effort lines), Next (yellow) + Practise this step (ghost). With Signals C, the disc and tab replace the pen tick on the box.
3. So close = B with no disc icon: yellow pen circle drawn (0.5 s) round the slip in the learner's answer plus a small ink caret under it. Then a yellow sheet (gradient #FFF4CF to #FFE08A): "So close!" (Baloo 2), one Lexend hint line, a small number line picture, ink Fix it button. Laptop: words left, picture right; phone: stacked and centred. Fix it reopens the box with the cursor at the slip. Wording: "Your number is right. Check the sign." / "Look at the next digit. Does it round up?". Fallback when the slip position is unknown: circle the whole answer.
4. Wrong = A Teacher's note (round1.html), with the Signals C red tinted box, disc and Wrong tab: drawn up-arrow, Caveat lead ("You added 2 + 2 + 2"), Step pill, nudge line, green "Have another go" button at the bottom. No sheet.
5. Streak = B: a yellow counter chip at the right end of the progress row. It bumps with a spring on each right answer; at 3, 5 and 10 it widens to "5 in a row!" for 2 s, then shrinks back to the number.
6. Quick checks = C slim bar: one slim bar with mark, word and Next; the Caveat line sits above it, centred under the chips. Right green, wrong red (follows Signals). No close state here.
7. Lesson close X (player top left): no box, bold lucide X (stroke about 3.6, about 30px), 44px tap target.

## Chunk 2: celebrations (one thread)
1. Round done = H Score in a star: leaves the lesson for the green stage (same stage as Big wins: laptop centred 720x620 panel over the dimmed lesson, phone full screen). Rays spin slowly, maths symbols fall for strong and mixed rounds only. A big drawn yellow star springs in and spins once (0.3 s to 1.2 s), the score counts up inside it (Lexend, from 1.5 s), the five answer discs (Signals C style) pop in under it, then the headline, a Caveat line and the buttons (yellow primary, ghost "Back to lessons"). Tough round: no confetti, slower and fainter rays. Headlines: Strong round! / Good round! / Let's look again. Lines and buttons: WRD table in src2.html ("Step 2 needs one more go." + "Practise step 2", etc.).
2. Big wins = C Earned, then next: top 60% green stage with rays, falling maths symbols, the drawn object (avatar tile for lesson complete, ladder for level up, rosette for mastered, badge for badge earned), headline and Caveat line; bottom 40% white with "Next up", a lesson row and a green Start button. Wording: WW table.
3. Locks = C unlock celebration: no toast. The padlock pops off the row towards the centre with a small burst, the row fills with colour and the Try it button pulses once. Locked state and "This needs a plan" card follow the board.

## Chunk 3: pages and system states (one thread)
1. Loading = C pieces arrive: the real screen builds itself (band, cards, buttons drop in one by one with a soft spring). If slow, the last piece wobbles and "Getting your lesson ready…" appears after about 3 s. Saving: a green line runs once round the answer box, then a tick inside it.
2. Problems = A big picture, two ways out: 160px drawing in a soft mint circle, headline, one line, ink primary button, plain Go home link. Couldn't load also counts down "Trying again in 5…". On the player, saving and offline problems are a slim ink strip at the top so the learner can keep working. Wording: WP table.
3. Empty = C how close you are: drawing, headline, a small progress row saying how far the learner is from the first reward (e.g. "0 of 1 lesson to your first badge"), then the button. Wording: WE table.
4. Coming and going = C: resume lives inside the home lesson card ("You stopped at Step 2", progress segments, Carry on, small Start again link). Greetings stay a speech bubble from the avatar, bigger and centred on a phone. Leaving mid-lesson keeps the A bottom sheet ("Leave this lesson?", "Your answers so far are saved.", Keep going / Leave).
5. Icons = C tiles only for status: normal icons plain ink (white on green); only status icons (right, wrong, locked, offline, saved) sit in a coloured tile.

## Done means
- Each picked state renders as on the board at 1280x800 and 390x844, with the board's timings.
- Existing tests and type check pass; no backend files changed.
- Report: branch, PR link, last commit, files changed, screenshots of each state (laptop + phone), data gaps found, anything left waiting for Stiano.
