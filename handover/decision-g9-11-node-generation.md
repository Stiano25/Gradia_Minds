# Decision: how Grade 9-11 maths outcomes become nodes (26 Nov 2026)

Agreed with Stiano in thread "/anthropic-skills:rafiki".

1. AI drafts nodes from the KICD outcome text. Each node: concept family, grade, rung (position on the family ladder), "must already be able to do" skills.
2. Concept brain: a separate store (not the knowledge bank) holding all nodes grouped by family, ordered by rung, with cross-family prerequisite links. Knowledge bank stays for source material (papers, notes).
3. Prerequisites: code searches the concept brain for matches to each "must already" skill; AI may only pick existing node IDs, marking each link hard or soft.
4. Mistake map per node: common wrong answers, each pointing to the prerequisite node it reveals (e.g. ladder problem: 8 = no Pythagoras, sqrt34 = Algebra rearranging, 16 = Numbers squares/roots).
5. Accuracy: run AI twice per outcome; agreements accepted, disagreements go to human review. Code checks: no loops, rungs rise with grade, every mistake points to a real node.
6. Depth: ladders go down to Grade 1, built backwards from ALL Grade 9-11 nodes (follow prerequisites down until root skills). Do not break down all of Grades 1-8.
7. Reuse the approved Grade 1-3 Numbers skill map (96 steps) as the lowest rungs; teen-facing content must be generated fresh.

Grades in examples were estimates, not checked against KICD.

Parked: lesson structure (questions per lesson, pool size, what "set of 5" means); whether Grades 9-11 are at the same level.

# Decision: lesson design for Grade 9-11 maths (26 Nov 2026)

## Words (use these in every thread)
- Family: one staircase for one concept (e.g. Ratio).
- Node: one step on it, one small skill (e.g. simplify a ratio).
- Level: the node's grade and order in its family (formerly "rung").
- Lesson: the teaching and practice for one node.
- Round: one sitting of about 5 practice questions.
- Band: question difficulty: easy, standard, exam-style.
- Notes: source material (textbooks, past papers) the AI reads. Learners never see notes.

## Lesson flow: I do, You do, We do, You do
1. I do: app solves 1-2 worked examples step by step.
2. You do (check): one question alone, typed answer (not multiple choice, to avoid lucky guesses). Right with no help -> skip to step 4. Wrong -> the mistake shows which step failed.
3. We do: 2-3 guided questions with steps laid out, aimed at the failed step.
4. You do: rounds of ~5 questions. Number of rounds set by BKT, not fixed.
Re-teach on failure: 2-3 alternative explanations per node (diagram, analogy, other method), chosen by the mistake map; record which works per learner.
Illustrations: simple and directly related to the maths, made from code diagram templates. No AI-generated images.
Handwritten working: worked examples shown in a neat handwriting-style font on exercise-book paper, revealed line by line (level 1). Try pen-stroke animation (level 2) on one gold lesson first. Maths symbols in handwriting style need testing. Idea: show a common mistake crossed out and corrected in I do.

## Practice and mixing
- Pool 12-15 questions per node, three bands, templates where possible (code fills numbers and computes answers).
- First round of a new node is blocked (all on that node). From round 2: 3 node + 1 review + 1 probe; later the probe slot becomes a second review.
- Probe = easy grade-level question from a family with little data; no penalty in visible score.
- Step down after ~10-12 node answers without mastery, or 3 misses in a row. Plain vs word tags decide whether the step-down goes to the topic ladder or to "words to equation".
- Level check over the first 3 sessions (<10 min each), adaptive by family ladder. No 20-question day-one test. Parent report shows confidence ("likely gap", "not enough data yet").
- Subjects never mix inside a round.

## Generation and quality
- Prompt input: node record, KICD outcome text, matching knowledge-bank chunks, gold example lesson for the family.
- Separate AI calls for explanation/examples and for questions.
- Answers checked by code; non-calculable ones solved by a second AI independently; disagreements rejected or reviewed.
- Distractors from the mistake map.
- Contexts mixed: Kenya-ambitious, world, future/imagination; context library in prompt; no repeat within a node; real-world numbers from a checked fact table or marked "imagine". Keep 30-40% exam-style plain questions.
- Plain vs word questions tagged; "words to equation" tracked as its own skill.
- Gold lesson per family: AI drafts, Stiano checks and fixes. Stiano also checks a sample of each batch; more teachers later.
- Big nodes may span 2 short lessons; tiny nodes may merge.

## Still to decide
Hints and BKT (hinted correct = partial credit?), time limit per round, learner progress display (per-node bar), offline/low-data plan, exam-season mode.

Parked: subject distribution and career paths; "break down a full question" section.

# Decision: scope is Grades 7-9 first, not 9-11 (27 Nov 2026)

Agreed with Stiano in thread "Check if Grades 9 to 11 Maths align" (after checking with the coordinator).

1. Build junior school maths (Grades 7, 8, 9) first. Senior school (Grades 10-12) comes later.
   Why: junior learners are mostly day scholars with evenings at home (parent's phone); senior schools are mostly boarding with no phones (Stiano's local knowledge, not checked). Grades 7-9 have one maths for everyone; KJSEA tests Grade 7-9 content.
2. Everything in the two decisions above still holds; only the scope changes from "Grade 9-11" to "Grade 7-9". Ladders still go down to Grade 1.
3. Grades are not the same level but share families (spiral): same topic returns harder each year. Plan per family across grades, not per grade. Example Indices: G7 squares and square roots, G8 squares/roots from tables -> G9 laws of indices -> G10 Core logarithms.
4. For later (senior school): add a "track" tag on senior nodes (Core, Essential, both); ladders fork at Grade 10 (Essential stops lower). Grade 9 reports can show readiness for Core vs Essential, feeding the pathway layer.
5. Exam band should mirror KJSEA format: maths 1 paper, 2 h, 100 marks, ~40 questions, multiple choice + structured. Typed answers for the "You do (check)" still hold.

## Facts checked (KICD designs / news, Nov 2026)
- Grade 9 maths: 150 lessons, 5 strands (Numbers, Algebra, Measurements, Geometry, Data & Probability). Has matrices, straight line, sector/segment area, frustum volume, elevation/depression, trig ratios, grouped data, independent events, tree diagrams. No Pythagoras, surds, quadratics, vectors.
- Grade 10 Core ("advanced", STEM): June 2024 design 180 lessons, 15 sub-strands incl. quadratics, logs, vectors, circle angles, linear motion; a 2025 version seems to have 12 (summary only). Grade 10 Essential (non-STEM): similar topic names plus Commercial Arithmetic.
- Grade 11 Core and Essential designs ("October 2025") exist on KICD site as Google Drive links (could not be fetched).
- KJSEA 2025: maths weakest subject, 32.44% of 1,130,459 met/exceeded expectations.
- Grade 9 KJSEA subjects: English, Kiswahili/KSL, Maths, Integrated Science, Agriculture & Nutrition, Social Studies, CRE/IRE, Creative Arts & Sports, Pre-Technical Studies.
- Senior school: ~40 subjects, 3 pathways (STEM, Social Sciences, Arts & Sports), learners take 7; compulsory English, Kiswahili, PE, Community Service Learning, and maths (Core or Essential) per 2025 reports (a 2024 list disagreed).

Grade 7, 8, 9 strand/outcome lists saved in curriculum/kicd-junior-maths/ (official PDFs are now view-only on KICD Google Drive, so they were read from fetched copies). Pythagoras is Grade 7 (3.1).

# Decision: how Grade 7-9 outcomes become families (27 Nov 2026)

Agreed with Stiano in thread "Build Grade 7 to 9 maths ladders".

1. Group outcomes by concept across Grades 7-9, not by KICD sub-strand. A family = one concept where each grade's work needs the grade before. A topic that only uses another concept gets a prerequisite link, not a merge (e.g. Money links to Percentages).
2. Worked example accepted: Powers and roots (G7 squares -> G8 tables/calculator -> G9 cubes, cube roots, laws of indices), ~13 nodes with hard/soft links and a mistake map. Full table in handover/draft-g7-9-families.md.
3. The 17-family list in draft-g7-9-families.md is the working proposal (not yet checked family by family).

4. Data and Probability are two families (18 in total). Why: probability needs fractions, decimals and percentages, not graphs or averages, so a step-down from probability must not land on pie charts.
5. Powers and roots top nodes (G9 1.3): zero, negative, fractional indices, powers of 10 and common logs; no log tables or index equations in G9. Source: Innodems open CBC G9 textbook, not checked against the KICD design.

Open: Length and area is big (5 sub-strands).
6. On Stiano's request, Claude applied the split rule to all families: 29 families (list in draft-g7-9-families.md). All 29 node ladders drafted (~315 nodes) in handover/g7-9-ladders.md, with review flags at the top. Not yet reviewed by Stiano.

# Decision: break down a word question (27 Nov 2026)

Agreed with Stiano in thread "Design the break-down-a-question section".

Why: many learners can solve 3x + 5 = 20 but cannot pull the information out of the words. Do not assume they can.

1. Method (same for every word question, every topic): circle what is asked (the unknown); underline each fact in its own colour; grey out words that are not useful (names, distractor facts); write a "What I know" list keeping the colours; form the equation with each term in the colour of its words.
   Example: "Akinyi pays 20 shillings for 3 books and a 5-shilling pen. Find the price of one book." -> one book = x (asked), books = 3, pen = 5, total = 20 -> 3x + 5 = 20.
2. Where: inside I do and We do of every lesson that has word questions, not a separate section.
3. I do: app shows the full breakdown in handwriting style, one mark at a time.
4. We do: learners do the underlining themselves (with prompts at first), so we can see whether they understood.
5. Fits the learner: struggling = full show + guided marking; improving = marks alone, app checks; strong = straight to the equation, breakdown returns after a wrong word question.
6. Colours always mean the same thing in every question, so children are not confused.

7. Marking on a phone: pick a colour, then tap a word; the whole phrase is marked (option B). App checks each phrase got the right role.
8. Colour roles: decided later. The nodes/ladders thread lists the roles facts play across question types; Claude then checks and organises one fixed colour (plus a line style, for colour-blind learners) per role. Coordinator to remind Stiano.
9. Working is always taught and checked, whatever KJSEA marks. Stiano's aim: learners understand how things work, not only exam scores.

10. Showing working on a phone: learners type one line per step in boxes the app gives (3x + 500 = 4,100 -> 3x = 3,600 -> x = 1,200). Code checks each line, so the app sees which step failed. Must accept correct steps written differently.
11. Structured (KJSEA-style) questions: mark shared facts once at the top; circle what each part (a)(b)(c) asks when you reach it; new facts in a later part are marked there; exam band shows marks per part. Teaches that each part builds on the last.

Still to decide: the colour roles (with the ladders thread).
Ideas raised but not agreed: plain "twin" for each word question to tell a words gap from a topic gap; a short "words to equation" ladder (find unknown, numbers, phrases to symbols, build, solve, check).

# Decision: Grade 7-9 ladder review flags (27 Nov 2026)
1. Grade 9 area of a regular pentagon and of a segment: the question gives the height, so trig is not needed. Their link to Right triangles (trig) becomes soft. Hexagon keeps its hard Pythagoras link (Pythagoras is Grade 7).
2. Grade 8 elimination uses positive multipliers only (negative x negative is Grade 9). No new node.
3. Cumulative frequency (Data 9.5): keep, it is a step inside grouped median. W = mg (Mass 9.3): drop from maths (science formula). Density unit change (Mass 9.6): fix-up node only, shown when a learner mixes units, not on the main path.
4. Basic percentages and powers of 10: one short refresher node each at the bottom of the ladder. Real Grade 4-6 content comes later.
Rule (Stiano): we do not follow the curriculum bit by bit. Add a node that is not in the KICD lists when it helps learners understand properly.
5. G9 Matrices, Straight line and Inequalities drafted from the Innodems Grade 9 textbook (not KICD-checked) into g7-9-ladders.md. Logarithms need no new nodes (common logs already in Powers and roots 9.10).
Inequality regions: teach both "shade the wanted" and "shade the unwanted" region, mixed across questions.
Rule (Stiano): exams can trick learners, so in every family the question bank varies how instructions are worded (e.g. wanted vs unwanted region, "nearest 10" vs "1 decimal place", "at least" vs "more than"), so learners learn to read what is asked. Links to "break down a word question" (circle what is asked).
6. Measuring and experiments (ruler, thermometer, balance, stopwatch, coins, dice) are done on screen. Drawing with instruments (constructions, scale drawing, bearings drawing, drawing enlargements) is suspended for later, in-app and paper versions both. Do not build it all at once.

# Decision: word-question roles and colours (27 Nov 2026)
Agreed roles (same in every family). Each role has its own colour AND its own mark shape, so it still works for colour-blind learners and in black and white. Colours from the Okabe-Ito colour-blind-safe set.
| Role | Meaning | Example | Colour | Mark |
|---|---|---|---|---|
| Asked | the thing to find | "find the price of one book" | vermillion #D55E00 | circle |
| Given amount | a number with what it counts (units stay with it) | "3 books", "2.5 m" | blue #0072B2 | solid underline |
| Rate | an amount for each one | "20 shillings each", "60 km per hour" | bluish green #009E73 | double underline |
| Total or whole | everything together | "500 shillings altogether" | orange #E69F00 | box |
| Connecting words | what happens or how things compare | "shared equally", "15% off", "twice as many", "ratio 2:3" | reddish purple #CC79A7 | wavy underline |
| Condition | a rule the answer must follow | "at least 5", "to 2 d.p.", "shade the unwanted region" | sky blue #56B4E9 | dashed underline |
| Not useful | names, distractor facts | "Akinyi", an extra fact | grey #9E9E9E | text greyed, no line |
Not yet checked: contrast of orange and sky blue on the app background (use thick lines); fit with the app's current colour tokens.

# Decision: pilot scope and work split (27 Nov 2026)
Agreed with Stiano in thread "Plan the build and backend dev tasks".
1. Pilot starts Monday 30 Nov with about 10 real families, Grades 7-9 Maths. Free for 1-7 Dec; paid and more families from the next week.
2. Content: first 6 concept families (Whole numbers and factors, Fractions, Decimals, Integers, Powers and roots, Ratio/percentages).
3. Accounts like Netflix: parent account, profile picker, required 4-digit PIN per child profile (teens learn to manage PINs). No child email or password.
4. Live by Monday (fixes during the week allowed): security fixes, accounts and profiles, consent and age, M-Pesa payments (monthly or weekly, per family or per child), parent report.
5. Split: Stiano keeps lesson generation, concept brain, engine and learner UI. Backend dev (uses Copilot, not Claude) takes auth, profiles, consent, payments, parent report. Brief: handover/frank-backend-brief-v2-2026-11-27.md (Frank is the backend developer).
Production hosting is already sorted; do not plan it.
6. Landing page is for the whole company (all grades and subjects), not only Grades 7-9.
7. Teen lesson player for Monday: simple and fast version first; extras (handwriting reveal polish, colour marking) later.
8. On Monday a new child starts at the first node of the grade they join in January 2027 (finished G6 -> G7 nodes). So pilot children are those joining Grades 7, 8 or 9. Why: test as the system will be used next year and find problems early. Level check comes later.

# Decision: teach for understanding, "understand first" I do (28 Nov 2026)
Agreed with Stiano in thread "Make the lesson player fun and guided". Applies to ALL concepts, topics, subjects and generated content, not only Maths or POW-9.04.
1. Assume the learner does not know the concept. Start from zero. Do not just teach how to calculate: no cramming, learners must understand why.
2. Break the question down first: name and mark its parts (e.g. circle the bases), ask why things are the same or different, let the learner find the rule before it is stated. Calculation comes last.
3. Slow pace: one idea per screen, learner presses Next. A quick check (choices from the mistake map) after each step; Next works only once it is answered, wrong choice shows why, then retry.
4. Every task screen has a plain instruction line (e.g. "Simplify. Write your answer as one power of p.").
5. Also show when the rule does NOT apply, and a spot-the-mistake check.
Model storyboard: handover/player-test/understand-first-storyboard.md. Gold lessons, generator prompts and the lesson player must all follow this. Replaces the "watch-only I do" in the lesson flow above.
