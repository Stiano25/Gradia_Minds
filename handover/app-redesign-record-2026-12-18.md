# App redesign brainstorm: full record (2026-12-18)

From the thread "Design fresh app concepts for teens and parents". Read this before any app design or build work. Stiano's cloud memory is off, so this file is the memory: what we agreed, what is still open, what the designs look like, how we worked, the back and forth, and why it happened.

Status: still a brainstorm. No app code was changed. A build thread will come later, through the coordinator.

Where to look:
- Artifact (latest round only): https://claude.ai/artifact/QLgbXPh6C13x5GxeJv8AjJ
- Every round is saved in project files: app-concepts/ (round 1 and 2 index, i/), app-concepts/round3/, round4/, round5/, and the generator scripts in app-concepts/src/.
- The starting brief: handover/handoff-app-fresh-concepts-2026-12-18.md. The first plan: app-concepts/plan.md.

---

## 1. What is agreed (Stiano approved these)

**Direction**
- **Concept 1, "Cards you earn", is the app direction.** This includes its dark stage background: `radial-gradient(120% 70% at 20% 0%, #2A2540, #18151F 55%, #100E16)`, as in the approved round 5 source (app-concepts/src/c1.py:4). **The approved renders and their source are the source of truth for design values. Where this record differs from them, the approved source wins (Stiano, Dec 20).**
- **Earned cards replace badges.** Each concept a learner understands becomes a crafted card with a drawn object on it.
- **The real logo is used, not a stand-in.** The source is frontend/src/pages/landing/gradia/art/logo-light.svg. There is a white-ink variant for dark screens.

**Type**
- Lexend is the body font.
- Encode Sans 600 is used for headings and maths.
- **Shantell Sans is the explainer (handwritten note) font. It replaces Caveat in the app.** Stiano said "shantell sans is okay" after seeing six fonts side by side: Caveat, Shantell, Kalam, Patrick Hand, Gaegu and plain.

**Colour**
- Green is the main action and "right".
- Yellow means "look here", and is also used for "not yet".
- Ink is structure.
- There is never red on a learner's answer.
- Green buttons carry ink text, because white on #05BE55 is only 2.47:1.

**Lesson screen layout (round 5, Stiano: "now this is perfect")**
- The question sits on a white card at the top. The card holds the question and the maths, large: question 30px and ratio 52px, in Encode Sans.
- The answers sit in a dark bottom sheet, under the thumb.
- On answering:
  - The chosen option keeps its colour: green if right, yellow if not yet.
  - **The explainer replaces the other options.** It is centred, in Shantell Sans at 22px, coloured to match the result.
  - When right, the card itself shows the result. For example, 600 g : 2 kg becomes 600 g : **2000 g** in green. This applies Run dude's principle: your choice shows up above it.
- **If not right yet, the next step is "Try a similar one".** This holds in the quick check and in We do. On a We do item, the explainer replaces the keypad.
- Typed answers (We do) use a keypad in the sheet that includes an "and" key, because the real lesson asks "Type the numbers with and."
- Press-to-reveal steps: the rows build up on the card, and the buttons sit in the sheet. Used buttons become outlined, with a small green tick.
- One fixed main button, always in the same place at the bottom (Keiki principle). The arrow chip appears only on forward actions (Next, Try a similar one), never on Check.
- A thin segmented progress bar sits at the top, with the lesson title centred and a close X.

**Lessons**
- **Lesson content stays exactly as in the lesson files. Only the presentation changes.** Every lesson is different, so the presentation must carry any lesson's real screen types. The mock-ups use RATIO-8.01 from backend/concept-brain/lessons/ and its real screen types: tap, quick check, reveal, rule, spot the mistake, We do, You do.

**Parent onboarding (Stiano's idea, built as he described)**
- The flow, one thing per step:
  1. The child's name.
  2. The grade.
  3. The parent chooses a subject and a real lesson.
  4. The parent **completes the whole sample lesson** in the child's place.
  5. The WhatsApp number for reports.
- The parent is told that the child sets their own PIN.
- There is a consent screen, using the real consent wording from the app.
- **Forgot ID is sent to the parent's WhatsApp**, replacing "write it in the exercise book".
- There is an avatar picker that uses the 24 real career avatars from frontend/src/components/avatars/careers.ts.

**Login advice given (Stiano asked; no decision taken yet)**
- My recommendation:
  - A WhatsApp code at sign-up and on a new phone.
  - The parent stays signed in after that.
  - A 4-digit parent PIN guards the parent area.
- The researched costs behind it:
  - A WhatsApp authentication message costs about $0.004 (KES 0.52) from 1 Oct 2026, on Meta's rate card.
  - SMS costs KES 0.40 to 0.60 (Celcom Africa).
- A password remains the alternative.

## 2. What is NOT agreed yet (open)

- **The other screens have not been reviewed in the new layout.** This covers learner home, the recommended lesson, round done, the parent report, the WhatsApp report, login, child joining, the avatar picker and the cards collection. Round 2 drew them, but Stiano's reviews since then focused on lessons. They are the next step.
- **The login method.** WhatsApp code, password or PIN is not decided. Per rule 49, nothing may promise "no password".
- **Auth changes would touch critical areas** (auth, parent-child links), so none can be built without Stiano's OK. These are:
  - the child picking their own PIN and picture (today the parent sets both; see LearnerWizard.tsx:399-403),
  - Forgot ID via WhatsApp (no flow exists today, and WhatsApp has only a DB flag with no sender), [Correction 2026-12-20: a WhatsApp sender now exists on main, PR #65 merged 18 Dec, backend/whatsapp/ via ReaWap.]
  - the parent PIN.
- **The We do feedback text does not exist.** The lesson files have no wrong-answer explainers for We do items. The screen-7 line in round 5 is a sample, and someone needs to write the real lines (DeepSeek could do the bulk work).
- **How the "similar one" is chosen** (same family, next item in weDoInstructions, or generated) is not designed.
- **The look of the earned cards in the final style.** Round 2 drew them, and Stiano liked "cards replace badges", but the card artwork style itself was not signed off.
- **The rule-25 tension.** The question card is a white card on dark. Rule 25 warns against plain floating white cards, but Stiano chose this layout directly, so his choice wins. Keep the card doing a job: holding the question and showing the result. Never add a second box inside it.

## 3. What the designs look like now (round 5, 7 screens)

All screens are 390×844 phones, with a dark stage and a white question card above a dark sheet.

1. **Tap screen.** The card reads "Write 600 g : 2 kg as a ratio in simplest form", with the tapped amount highlighted yellow. The sheet shows "Tap the two amounts in the ratio" and "1 of 2 tapped", with Next disabled.
2. **Quick check.** The card holds the question and 600 g : 2 kg in large type. The sheet says "Tap your answer" above 3 options.
3. **Right.** The option is green, and the card shows 2000 g in green. The green explainer reads "2 kg = 2000 g. Both amounts are then in grams.", followed by Next.
4. **Not yet.** The option is yellow. The yellow explainer reads "600 g and 2 kg are different units. Change 2 kg to grams first.", followed by "Try a similar one".
5. **We do.** The card shows "Simplify" over a large 8 : 20. The sheet holds the typed answer "2 and 5", a keypad with "and", and Check.
6. **Reveal.** The card shows 12 : 18, then "GCD of 12 and 18 is 6" with a green Shantell note, then 12 ÷ 6 = 2 and 18 ÷ 6 = 3. The sheet has outlined used buttons with ticks, and a white Answer button.
7. **We do, not yet.** The answer "4 and 10" turns yellow, and the explainer replaces the keypad, followed by "Try a similar one".

## 4. How we worked (methods that produced the approved result)

- **Real content only.** I checked every flow step, avatar, consent line and lesson screen in the code before drawing (via researcher helpers). Wherever data was missing, I labelled the line as a sample.
- **The two skills, kept separate:**
  - Emil Kowalski's ui-research is for finding ideas: one decision per screen, real references, and the reason taken rather than the look.
  - Leon Lin's taste-skill is the test: copy-lint.mjs, svg-quality.mjs, look.mjs and the Finish list.
- **A grading table every round.** From round 4 onward, each round has a table that tests each variation against Keiki (one stage, fixed bar and button, one question per screen), Run dude (the result shows above the choice; the arrow only marks forward travel), Emil (thumb reach), and the taste-skill (no box in a box, plus the copy lint). Stiano asked for this when the work drifted, and it is what brought round 4 and 5 back on track.
- **Reasons, not looks, taken from the inspirations.** For example, Run dude's arrow chip marks forward travel in a wizard, so it appears on Next and never on Check, because Check judges rather than travels.
- **Rendering.** Python generates HTML, Playwright screenshots each phone, and I looked at every render myself before sending. Fixes came from looking: clipped counters, awkward wraps, empty card space, a ratio breaking over two lines.
- **Many variations side by side, then a pick** with a one-line reason.

## 5. The rounds: the back and forth, and why it happened

**Round 1: 3 concepts, about 22 screens each**
- The concepts were:
  1. Cards you earn (dark).
  2. Your working (a light strip of the learner's own working).
  3. An origami fox study partner for teens.
- Stiano picked concept 1.
- **Positives:**
  - the dark stage;
  - cards as the reward object;
  - the keypad and layout of concept 2 (he asked to carry those into concept 1).
- **Problems:**
  - boxed content (for example three stacked boxes in the parent report);
  - instructions not centred;
  - free-floating Caveat notes;
  - a generic checkmark list;
  - a WhatsApp screen promising "arrives Sunday";
  - a weak resend-code control;
  - unexplained Gradia ID;
  - placeholder avatars;
  - "write it in the exercise book".
- **Why:** I reached for default patterns (cards around everything, checklists, decorative notes) and drew some details from assumption, not from the system. The report day was a guess: verified later, there is no report-day setting, and the report covers Mon to Sun (parentWeeklyReportLogic.js).

**Round 2: concept 1, 27 screens**
- Fixed all of the above:
  - real avatars and a picker;
  - a consent screen;
  - subject and lesson choice;
  - anchored notes with small arrows;
  - Forgot ID to WhatsApp;
  - cards replacing badges in the recommendation.
- **Positives:** Stiano liked cards replacing badges.
- **Problems:**
  - all lessons looked the same;
  - Caveat looked odd;
  - the parent should finish the whole lesson;
  - a tick inside the right-answer button felt archaic;
  - explanations took too much space (ID explainers, the kids' forgot-ID tip, "your first card").
- **Why:** I designed one lesson look and applied it everywhere, and I over-explained to make up for unclear flows.

**Round 3: variations only (other tabs removed, as he asked)**
- Four lesson interaction models:
  - touch the picture;
  - fill the working;
  - copy the move;
  - a full-screen reel.
- Six explainer fonts, plus parent fixes.
- **Positives:** Shantell Sans was chosen.
- **Problems:** "let's not deviate from the lessons themselves." I had invented new interaction models that changed what the lesson does. "Hold them against the skills and inspos because you have begun to deviate."
- **Why:** I read "variations" as new ways to teach, when he meant new ways to present the same real lesson. I also stopped grading against the inspirations once I started inventing.
- **Lesson:** a redesign changes presentation, never lesson content, and every variation is graded before it is shown.

**Round 4: the same real RATIO-8.01 content in 4 presentations, with a grading table**
- The four presentations:
  1. On the card.
  2. Open on the dark.
  3. Board and sheet.
  4. Building page.
- My pick was 3, the only one passing every test. Options 1 and 4 failed "no box in a box", and options 1 and 2 put the answers out of thumb reach.
- **Stiano:** he liked "on the card" and "board and sheet", and asked to mix them. The question stays on the card, the responses go at the bottom, explainers replace the other options (centred, bigger), and "try a similar one" becomes the next step after a miss, even in We do.
- **Why this worked:** the content was real, the variations were truly different, and the test table made the trade-offs visible, so he could combine the best parts himself.

**Round 5: his mix, built exactly as described**
- What I added in the parts he left open:
  - the card shows the converted result when right (the Run dude principle);
  - the explainer replaces the keypad on a We do miss;
  - "Try a similar one" uses the forward arrow.
- First render problems I fixed before sending: the card was too empty, so the type became larger; a ratio broke onto two lines; and some explainer lines wrapped awkwardly.
- **Stiano: "now this is perfect."**

**Pattern behind the back and forth.** Most corrections came from one of three things:
1. Using a default pattern instead of judging each element (boxes, checklists, ticks in buttons).
2. Guessing details instead of using the real system (report day, avatars, lessons).
3. Drifting from the agreed standard once inventing started.

What fixed them:
- building exactly what Stiano described first;
- using only real data;
- a grading table on every round;
- looking at every render before sending.

## 6. Corrections recorded as rules

These are already in the project instructions as rules 38 to 51:
- stop boxing content;
- use the real system;
- centre headings;
- anchor notes;
- no fixed report day;
- no checkmark filler lists;
- concept 1 approved;
- a redesign means presentation only;
- cut explanations that don't earn their place;
- no tick in the answer button;
- the parent finishes the whole sample lesson;
- don't promise "no password";
- grade against the skills and inspirations;
- Shantell Sans for explainers.

## 7. Next step (for the coordinator)

- Review the remaining screens in the approved round-5 language, one group at a time. Suggested order:
  1. learner home and the recommended lesson;
  2. round done and the earned card;
  3. parent report and the WhatsApp message;
  4. onboarding and login;
  5. child joining.
- Each group follows the same method: real data, variations side by side, a grading table, and the coordinator's check before Stiano sees it.
- Still brainstorming. Nothing gets built until Stiano says so, and auth items need his OK.

---

## 8. Remaining screens thread ("Redesign all remaining app screens", started 2026-12-18)

- Full inventory of every screen, with status and suggested order: handover/app-screen-inventory-2026-12-18.md.
- Stiano's correction at the start: onboarding, login, child joining and the recommended lesson are done; the work must cover everything else (parent pages, the report PDF, celebrations including the congratulations screen, the landing page and other website pages, empty, loading and error states). Lesson: build the full list from the code and the screen sheets first, never only from what Stiano names.
- Waiting for Stiano's OK on the inventory and order before any design.

### Group 1: learner home and lessons list (round G1, 2026-12-18)
- Checked: for G7-9, /learner/learn redirects to /learner/lessons (LearnPathGate.tsx:13), so group 1 = home + lessons list. Home reasons come from nodeRecommenderService.js (continue, fix_gap, refresh, next_new, none). Lessons list shows only playable lessons (G8: 25 in 5 families). Levels: Learned, Remembering, Holding, Strong, Mastered (mastery-levels-g7-9.md).
- Home: round 2 layout kept unchanged (Stiano: recommended lesson is fine). 9 states drawn; the Shantell note carries the real reason. Card drawing rule: sketch until learned, colours in when learned; level bars under small cards.
- Lessons list concepts: A shelves (lessons and cards in one tab), B route (one family at a time), C decks that open their lessons in the bottom sheet. Pick C (fixed bottom button, fewest words). The old idea C (a grouped list) was dropped after the coordinator flagged it as a restyle.
- Fix from the coordinator check: the deck grid stretched its rows and left a 230px gap (missing align-content:start). Lesson: check grid and flex gaps on every render.
- Renders: app-concepts/group1/, generator app-concepts/src/g1.py (needs /tmp/av/avatars.json from careers.ts and fonts in /tmp/gc/fonts). Review page: https://claude.ai/artifact/JMBrw68X4FUkUzgWTMdFkg
- Notes under a card used a down-pointing curl arrow; Stiano flagged it. Arrows now point up at the card (g1.py curl override). Review page changed from a sideways scroller to wrapping rows with A, B, C headings, because Stiano could not find the options.

### Group 2: the other lesson screen types (2026-12-18)
- 15 screens in the round 5 layout, with real content: lesson start (4 real steps), look, rule, spot the mistake (right state marks the slip yellow), stage done (3 real recap notes anchored to targets, sides as in the lesson data), You do and right, So close (marking.ts slips), money (KSh in field), fraction (stacked slot, a/b key), long word question (24px), build (POW-7.01), counters (INT-9.01), Leave sheet. Review page: https://claude.ai/artifact/9aAimF9CNdRkbSLCvrzUYw, files app-concepts/group2/, generator src/g2.py.
- Fixed before sending: an invented choice on spot the mistake (now the real "6 : 12 is the right answer"), recap notes overlapping (follow the lesson's own side values), arrows pointing at their targets, ratios overflowing the card.
- Found: RATIO-8.01 You do instruction says "with and" but youDoCheck prompt says "with a comma". "Let us go back a step" not drawn yet.
- Stiano's answers on group 2: keep the chosen answer solid green (as in round 5). And/comma: the marking already accepts both, so only the wording in 4 ratio templates changes (build list). After So close: today's code retries the same question (I had drawn "Try a similar one" without checking; Stiano corrected: "look for this properly in the code before coming with recommendations"). "Let us go back a step" = the stepDown pause after 3 misses, drawn with group 3.
- How a miss comes back (checked in code and specs 05/06): same question again, then the worked fix (useLessonPlayer.ts:1239-1241, 1352-1366); the next round question targets the missed step one band easier (parts.ts:101-106); hidden review questions in later rounds (roundPlan.ts); scheduled checks (a wrong check means a retry in 2 days, two wrong checks mean Needs refresh, masteryLogic.js:243); stuck gives the in-round step-back and the home fix-a-gap. Round 5's "Try a similar one" wording does not match the app. The proposal is "Try again".

### Groups 3 to 7 (thread "Redesign round done, parent and website screens", 2026-12-18)
- Review page: https://claude.ai/artifact/H7nDBy9uKFWrmnkGXHkSUm. Files: app-concepts/group3-7/ (46 renders). Generators: app-concepts/src/g3.py (round done, step back, earned card), g4.py (cards, parent report, WhatsApp, A4), g6.py (PIN, profiles, settings, plans, shared phone, system states), site.py (review page). Run g6.py; it imports the rest.
- Checked in code first (researcher helpers plus own reads): round-done copy Celebrations.tsx:103-133; step back LessonPlayer.tsx:416, 762-776 and RoundStopStage.tsx:31-79; round size 5 (useLessonPlayer.ts:104); mastery levels and check gaps mastery.js:13-48; parent report nodeParentReportLogic.js:141-160 and parentWeeklyReportService.js:172-174, 254-262 (only families, practiceDays, targetDays, action reach the UI); print = window.print (ParentDashboard.tsx:290); no WhatsApp sender; [Correction 2026-12-20: a WhatsApp sender now exists on main, PR #65 merged 18 Dec, backend/whatsapp/ via ReaWap.] settings ParentSettings.tsx; plans Plans.tsx with seed rows (sandbox prices KSh 10/3/5/1); profiles ProfilePicker.tsx; PinPad.tsx vs LoginPinPad.tsx; SharedPhoneGuard.tsx; NotMeSheet.tsx; States.tsx; NotFound.tsx.
- Decided in the open parts (coordinator: don't stop for small choices): the five round answers are dealt as small cards (green right, yellow close, outline miss, no red); "Good round" marks the missed step yellow in the lesson's own step list; parent action sits in the sheet and its reply replaces the buttons; "Still there?" count is a ring around the avatar; A4 is its own white one-page layout; one PIN design = dots plus keypad.
- Proposals waiting for Stiano (decisions-to-answer items 14 to 17): earned-card moment E1-E4; fold My progress and Recommendations into Home/Lessons/Cards (parent bar This week, Cards, Settings); one PIN design; child switcher for 2+ children.
- Build items found: per-lesson level must reach the app (catalog sends only started/inProgress/mastered); a "just reached Learned / level rose" signal for the earned-card moment; PinPad lock copy says 5 tries / 15 min but the server allows 3 free tries then a doubling wait (profileService.js:18-29); real plan prices not set.
- Website (inventory E28-E30) not drawn here: handed to a fresh thread, see handover/handoff-website-pages-2026-12-18.md.

### Groups 3 to 7, rejected and redone (2026-12-18)
- Stiano on the first pass (https://claude.ai/artifact/H7nDBy9uKFWrmnkGXHkSUm): "this is the weakest of all. nothing screams good UI and UX experience". Causes: speed over method (one version per screen, no grading), the lesson card-and-sheet layout stretched onto non-lesson screens (empty white cards), default rows and pills on parent and settings screens, static celebrations. Do not reuse that pass, except as a list of the real copy and data.
- He then asked "do we know the targets and why we are doing this?" This became rule 56: write a target first (who it's for, the job, why now, success), backed by data, and agreed before drawing. Targets agreed for round done and the parent report are on the redo page. There is no real learner or parent data yet (the pilot is paused).
- Redo: https://claude.ai/artifact/RbcZ82Wn8RQW1E9bN59kY6, files app-concepts/redo-r1/, generators src/r2.py to r4.py and site2.py.
  - Round done, pick B, "the card develops". Each of the 5 round answers is one tower of the lesson's drawing (12 : 18 = 2 + 3 towers of 6). A right answer colours its tower green, misses stay pencil, and no yellow is used in the drawing. Learned adds a green edge and level bar 1.
  - B6 is the single merged step-back stop. The code has merged the two stops since 14 Dec (useLessonPlayer.ts:1391-1392).
  - The ticket concept was dropped as too close to Run dude (rule 10).
  - Report, pick PA: a rail of the real days, "One more day meets the weekly goal of 4.", the topics as drawn cards with anchored status notes, and the action in the sheet, with the EN / SW switch kept.
- Waiting: Stiano's verdict on B and PA. After that, redo the Cards tab, the PDF and WhatsApp, settings and PIN, and states the same way (target first, 3 concepts, graded).

## 9. Finishing-moment visuals (thread "Draw the finishing moment visuals", 2026-12-19)
- Review page: https://claude.ai/artifact/EaEJwRCLRussZmr53UJxJW (source and frames: app-concepts/finishing-moments/, build with src/build.py --inline).
- 14 live phone concepts, each on Ratio (RATIO-8.01, perfect round) and Integers (INT-8.03, 4 of 5, slip on step 2): 1A thread, 1B voice note (waveform = the 5 marks), 1C 3-frame story; 2A objects take the stage (flickable bead springs, tap-to-hop line), 2B dial the learner drags, 2C answer proves itself by building back; 3A drag pieces into the card, 3B ink drops colour a sketched card, 3C Learned card forged and tiltable; 4A scrubbable best-move replay, 4B tough round slip in 3 beats with spotlight, 4C five clips; 5A level rise, 5B deck complete.
- Mapping of ideas to moments shown as a proposal, not agreed. Score/streak named only as a not-drawn proposal. New copy for 5A and 5B headings flagged as proposals.
- Coordinator check round 1: 1A opening too empty (added a large avatar at the top of the chat, bigger bubbles); objects too small on the same dark stage (beads 32 px stacked to fill the screen, light cones and floor glow, different grounds for 2B and 2C, bigger cards and clips); body text raised to 14 px minimum in the phones (deck-fan thumbnails are the one exception).
- Lesson: check that each concept's objects fill the phone and that side by side the concepts don't share one look, before sending.
- Round 2 (Stiano: "better", but he couldn't see how concepts map to lessons and rounds, and wanted every score): page regrouped by moment (Round done, Learned, Level rise, Deck complete) with a when/how often/size table; Score switch 5/5 to 0/5 on the 8 round-done concepts, using lines-v1 moments (Perfect, Strong finish, Good, Ended on a right one, Tough); a table of what changes per score. Drafted copy (low-score chat lines, 4C fix lines, 4A/4B notes) is marked as drafts. Coordinator fixes: 1C last frame shows the learner's card, 3B spacing, 4C badge.
- Stiano's verdicts on round 2 (2026-12-19, 8:35):
  - KEPT: 1A thread (perfect, but "Start round 2" must start the round, not answer with a message), 1B voice note (perfect), 1C story (perfect, move to next level), 3C forged card (proceed; improve the add-to-deck motion, which goes flat after, and the card's look; the card should reflect the round or the lesson, not one question), 5B deck complete.
  - REJECTED (never bring back): 2C answer proves itself (weakest: a round has 5 different questions, one example can't prove itself), 3A pieces you place, 4A instant replay, 4B slip slowed down, 4C round as five clips.
  - OPEN: 5A level rise (he leans against; asked whether checks exist; they do: review questions in later rounds count as checks once due, per mastery-levels-g7-9.md), 2A/2B objects (weak if built from one question), 3B ink it in (not mentioned).
  - NEW ASK: show how hard, multi-step questions are presented, using real examples from the lesson files, not only simple ones like 12 : 18. Lesson: every concept must work at round or lesson level, not from one easy example.
- 2026-12-19, 9:10 and 9:42: Stiano dropped 5A level rise. 2A/2B: he wants a template rather than a rig per topic, but rejected all three template options shown (A family card performs, B steps track, C question tiles stack into the card): "not met my expectations". Park 2A/2B and templates; don't bring A to C back. 3B: keep inking only as the way a card is displayed, not driven by question marks. The page order confused him: number concepts in page order.

### Finishing moments, round 3 (2026-12-19, thread "Build finishing moments with real rounds")
- Page trimmed to the kept concepts, renumbered in page order: 1A thread, 1B voice note, 1C story, 2A card inked and added to the deck (was 3C), 3A deck complete (was 5B). Dropped concepts and the A/B/C templates are removed; 2A/2B (objects) stay parked.
- Real rounds replace single easy questions. Ratio = RATIO-8.05 round 1 (pool q03, q06, q08, q10, q12 a+b); Fractions = FRAC-8.03 round 1 (q03, q06, q08, q09, q10 a+b). A slip = the pool's first distractor for that question and its failingStep. Lines name the round's work; 1B clusters scale by band and split for 2-part questions; 1C frame 2 lists the 5 questions and each step's count out of 5.
- "Start round 2" (1A, also 1C frame 3) lifts the chat and opens round 2 question 1 in the approved round-5 layout (RATIO-8.05 q13 (a), FRAC-8.03 q11 (a)), keypad live.
- New card design used everywhere: family and grade tag, the lesson's method as art (ratio: whole amount, equal parts, one part, shares, check; fractions: bracket 1, divide 2, mixed number with units), a line summing up the round contexts, level row, holo-foil edge. The Learned reveal is the approved "pencil until learned" rule played as an ink pen: edge, art in 3 rows, name, level. "Add to my deck" drops the card into the deck, then the Lessons tab (concept C) opens, the card lands on its deck, the count ticks up, and the deck sheet opens with the next lesson (Fractions: 3 of 3, gold).
- Source: app-concepts/finishing-moments/round3/src (build.py, shot.js). Renders: round3/*.png.
- Open: round 2 Q1 shown is the same at every score (the app adapts it); Lessons-tab counts are illustrative; Fractions card title shortened to "Combined operations on fractions with brackets"; low-score chat lines and the card's context line are drafts.

## Dec 19 — finishing moments APPROVED (coordinator note)
- Stiano approved round 3 of the finishing moments ("one of the best things we have done"): 1A avatar chat (with "Start round 2" into round 2 and the "Show me question 2 / step 3 / again" breakdown screens), 1B voice note, 1C story, 2A forged card + add-to-deck into Lessons, 3A deck complete. Review page: https://claude.ai/artifact/EaEJwRCLRussZmr53UJxJW
- Rejected and must not return: 2A/2B objects take the stage, the A/B/C template options, 2C, 3A pieces you place, 4A-4C replays, 5A level rise.
- Build handoff: handover/handoff-finishing-moments-build-2026-12-19.md.

## Dec 19 — parent experience decisions (coordinator note)
- Together time (Stiano): plan-v1's version (briefing, pass the phone, note on the child's card) was never agreed. His idea: the parent picks the day/time they're free, we remind them on WhatsApp to work with the child, then they tell us whether it happened and what got in the way; that reply is our feedback channel. He doubts "track it on the parent's phone".
- "Who's learning?" stays the first screen after parent login, but gets redesigned so the parent's way in is obvious.
- Parent bottom bar: the thread decides after research.

## Dec 19 — parent experience, round 1 (thread "Redesign the parent experience")
- Review page: https://claude.ai/artifact/Rdfn9TvGZ451YfgFJxXZQP. Files: app-concepts/parent-experience/ (BRIEF.md, FIX-1.md, FIX-2.md, src/, shots/). Plan: handover/parent-experience/plan-v2.md.
- Stiano's corrections at the start:
  - Together time is his idea, not plan-v1's. The parent picks a day and time, we remind them on WhatsApp, and afterwards they tell us whether it happened and what got in the way. That reply is our feedback.
  - Who's learning stays first after parent login, redesigned so the parent's way in is obvious.
  - Bottom bar: decide after research. Decided: no bottom bar on the parent side, because Material gives a bar 3 to 5 equal destinations and parents arrive weekly from the WhatsApp link.
  - Dec 5 note: during the session the parent watches the child study and can join in.
- Concepts: A, a page per child. B, the family week grid. C, talk with Gradia.
- Stiano's verdict: **keep A**, drop B and C.
  - Liked: the Who's learning door, the avatar row with the parent's J, "When are you free to sit…", and the button "Set Saturday, 4 pm".
  - Asked for: micro-interactions on picking the day and time, and a "why it matters" for Together time.
- His correction: the child page restyled the weekly dashboard. Assume parents who aren't tech-savvy. Handle a week, 2 weeks, a month or a term, and many subjects, without scrolling through cards. Rethink the experience the way sign-up became onboarding (rule 45).
- Next: handover/parent-experience/home-rethink-v1.md (5 conversions) for his OK before drawing.

## Dec 19, parent home prototype (thread "Draw the parent home ideas")
- Built concept A as one tappable phone on the same review page (artifact Rdfn9TvGZ451YfgFJxXZQP). B, C and the static A2 to A4 were removed; A1, A5, S1 and S2 were kept.
- Five ideas, each with an on/off switch and a "Show me": the week/month/term switch, the answer sentence, a subject line that opens into decks, before-and-now counts, and Listen in EN/SW. Month, term and the 4-subject preview use sample numbers and say so beside the phone only.
- Together time: nothing is pre-selected; picking a day plays a spring and a ripple; a gliding time pill; the button label speaks at each step; the why line is sourced (Hill and Tyson 2009, APA release).
- Coordinator corrections taken: no child pronouns (there is no gender field), "3 of 4 days" instead of "one short", "Ratio is on track" (the on_track status), the subject line carries the real card minis, Together follows the list and sticks to the bottom, and Zuri shows no invented stuck card.
- Spec: handover/parent-experience/home-prototype-spec-v1.md. Source: app-concepts/parent-experience/src (px2.js, px2.css).

## Dec 19 — parent home correction (coordinator note)
- No audio/voice features for now.
- Parent home = a real dashboard with depth, not a one-line summary: big summary area at top, detail below (bento-like). Per subject/lesson: what the child does well, what's wrong, what to work on. Two Ratio cards is not information. We are the ones guiding parents.
- The 7 day balls with ticks are rejected (weird, waste space).
- WhatsApp asks no questions (reminders only); the "did it happen / what got in the way" feedback lives in the app. S1's numbered WhatsApp replies are out.
- Coordinator miss: approved the optional voice summary and didn't flag the day balls or the thin subject view.

## Dec 19, parent dashboard (thread "Design the parent dashboard and reports")
- Plan: handover/parent-experience/dashboard-plan-v1.md. Brief: app-concepts/parent-experience/FIX-3-dashboard.md. Source px3.js/px3.css. Review page updated in place (Rdfn9TvGZ451YfgFJxXZQP).
- Research: parents ask "How is my child doing?", not weekly (Gallup/Learning Heroes 2023). Praise first is backed (HFRP 2010 tip sheet), but improvement messages move parents most (Kraft and Rogers 2015), so the help sits in the same top tile, on the first screen, with the real mistake.
- Home: summary tile (going well with cards, needs a hand with the FRAC-8.02 mistake drawn and an anchored note), Maths tile with topic meters, effort low (last practised, days this week as a 4-segment bar), month tile into Wrapped, approved Together row pinned; it now asks "Did it happen?" in the app. Removed: Listen, day balls, period switch, the five-ideas panel. S1 WhatsApp is reminder only.
- Options A (all on home) and B (subject page on tap, our pick) drawn. Wrapped: 5 story slides, lesson objects perform, share card first name only. Decisions 20 and 21 added.
- Lesson: a heading must match the evidence under it ("with brackets" over a no-brackets mistake was caught before Stiano saw it).

## Dec 19, parent home rounds 2 and 3 (thread "Design the parent dashboard and reports")
- Round 2: Stiano rejected the bento dashboard as a restyle. It kept the card fan and lists, showed counts instead of the steps where the child struggles, used long formats and had no component audit. Lessons became rules 69 to 73.
- Round 3: plan v2 (dashboard-plan-v2.md), plus three rough journeys built from new code (px4): J1 step ladder with a time-lapse, J2 Grade 8 syllabus line, J3 then and now. Real FRAC-8.02 steps and questions; Amani's sample answers. Review page Rdfn9TvGZ451YfgFJxXZQP, version 1797683769-0115.
- Stiano's verdict: 5 out of 100, given for the effort. The reason: we never agreed what to present first or what we promised parents, and the screens showed every idea at once with no hierarchy. Parents want feedback, and then to see improvement from it.
- Lesson: agree on the message and the content hierarchy (the promise, what comes first, the value) with Stiano before any journey or layout. Rough options for a message nobody has agreed on still fail.
- Next: a new discussion thread from handover/handoff-parent-report-content-2026-12-19.md.

## Dec 19, parent content discussion (thread "Decide what parents see first")
- Discussion only. Nothing drawn, no code touched.
- Agreed with Stiano: the parent should be able to say "my child struggles with X, probably because Y, and is (or isn't) improving". The order is weak area, then the exact step and mistake with the child's real answer, then progress (the same step, then and now, or "too early to tell").
- Changed: "praise first" is dropped. Stiano changed his mind on the research: good news buries bad news (Kalil et al., Hechinger). The strength now sits beside the weak area, not before it.
- Correction: nothing is live (site, app, ads). Call it draft copy in the repo.
- Still open with Stiano: no ability label like "weak in" (research: Haimovitz and Dweck 2016, Wei et al. 2020); a cap of 3 items across all subjects on the first view; the ranking rule; strands in words one tap down; each subject opening to a view with the same shape.
- Outcome (Dec 20): Stiano accepted the content and order ("it's fine"): fixed short headline, child's real work behind "See the mistake", progress against own past, one "focus now" item then one line per subject. Low-literacy deep research in parent-experience/reports/. Lesson: test every proposal against best, middle and worst-case parents; first thoughts aren't the best. Next: handover/handoff-parent-flow-and-components-2026-12-20.md.

## Dec 20, parent flow visual directions (thread "Draw parent page visual directions")
- Three directions for the whole parent flow, phone size, from flows-and-components-plan-v1.md and the rulebook: A Receipt (ruled rows, mistake-pattern headline, tear-off redo stub, 400/500, wide Encode, bottom sheet), B Step card (the lesson card's paper with the real expression and drawn order badges, 400/700, condensed Encode, card grows in place), C Tries over time (dated timeline of tries with the slip's reason, 300 display + 600, page pushed from the right). All 8 rulebook axes differ. Our pick: B.
- Coordinator round 1 sent back: A and C shared a skeleton, an empty 150px band above the button on every child page, and tallies leading instead of meaning. Fixed in round 2 (C became the timeline; A leads with the mistake pattern and a redo stub; B's card takes the space).
- Checks fixed: paper-card marks below 3:1 (darker green/yellow on paper only), arrows missing their targets, long names and 6 children at 320px, Month/Term strips overflowing, the button label wrapping ("Pick a time together").
- Files: app-concepts/parent-directions/ (SCORECARDS.md, shots/, src/, direction-A/B/C.png). Review page updated in place: https://claude.ai/artifact/Rdfn9TvGZ451YfgFJxXZQP (version 1797723055-db1f).
- Lesson: a fixed bottom button plus calm content leaves a dead band; each direction needs its own reason to fill it, and the "same skeleton" check has to look at the whole screen, not only the focus component.

## Lesson player, decks, Learned (built 21 Dec, checked 22 Dec)
- Lessons list is deck cards (C); a lesson with unmet prerequisites opens the A2 sheet (Stiano, 21 Dec).
- Learned (2A) and Deck complete (3A) fire in the Grade 7 to 9 node player; the sunburst win, level-up and badge screens are removed.
- "Try again" repeats the same question, then the worked fix. A miss is yellow, never red.
- No Cards tab; earned cards live on their decks.
- The concept's per-lesson drawings and one-line card descriptions are not in the app; the family art is used instead.
- Still differs from the approved frames: after "Add to my deck" the deck's top card drops into place; the full card does not fly in and the deck sheet does not open.

## Round done: voice note only (Dec 22)

- Stiano: the avatar's text messages are too long and tiring and they flicker. Only the voice note shows after a round for now; others may be added later.
- The text thread and the story are kept in `RoundMoments.tsx`; add `'thread'` or `'story'` to `SHOWN` to bring one back.
- The step-back choices ("Open that lesson" / "Keep practising here") now show on the voice note.
- Flicker cause, measured on the old thread: as each message arrived the big avatar was removed, the chat jumped up, then the avatar popped back and pushed it down, three times.
- Voice note: buttons stay up during "Play again", and space is held for them and the rating so nothing shifts.
- The voice note has no audio. It is a waveform with the words lighting up.
## Dec 22, shorter parent onboarding (built)
- Branch feat/shorter-parent-onboarding. Details: handoff-shorter-onboarding-2026-12-22.md.
- Lesson try is a few screens per grade (squares, sharing KSh 500, cubes). Gradia ID is made automatically and can be changed on the hand-over screen.
- Checked at 360, 390, 768, 1280 with a mocked server. Not yet run against the real backend. Waiting for Stiano's review.

## End of a round: "Show me" first (Dec 23)

- Stiano: "Show me" is the main, biggest button; it is not offered again once the correction has been seen; "How was this round?" and "Tap the step that was hardest to follow" are removed.
- Card rule kept as it was: after the correction, a lesson that has just become Learned goes to the card (the last button reads "See your card"); otherwise the next round.
- Database, routes and saved answers are unchanged. `tapped_line` is now always sent empty. Ratings already waiting in a browser are still sent.
- A place saved on the removed step question reopens on the check.
