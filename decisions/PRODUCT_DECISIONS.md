# EduVibe decisions (draft, 9 Nov 2026, updated 15 Nov)

Every thread should read this before starting. It replaces re-asking Stiano.

## Current goal
Revamp the learner UI (login pages + learner dashboard) to follow the brand guidelines, same features and data as today. Done looks like: "a clean looking UI first so that we can build from there."

## What EduVibe is
- Adaptive learning platform for all subjects, Grades 1 to 10 (not only maths, not only Grades 1-3).
- Pilot: maths first, at home on parents' phones, ~30 children in cohorts, Stiano reviews content.
- Team: Stiano (founder/PM) + one backend dev + one frontend/UI dev.

## Brand (locked 8 Nov)
- Source of truth: /mnt/project-files/brand/EduVibe-brand-guidelines-v1.0.pdf
- Logo: A1 (three roads and a sun), purple reversed version is the main logo; files in /mnt/project-files/brand-logo/
- Fonts: Outfit (headings, logo), Lexend (reading), Caveat (hints)
- Colours: Purple #5B3FA8, Sun #F5A524, Ink #1E1B2E, White, accents Sky / Mint / Berry / Coral

## Agreed
- 8 Nov: BKT retune + subtraction twin fix (PR #2, merged); recompute applied on test data.
- 9 Nov: retake, twin scoring, stop after 3 wrong, plain-words parent progress, --write flag (PR #3).
- 9 Nov: merged main with Mualuko Frank's side winning conflicts.
- 9 Nov (accounts, decided with Stiano):
  - Build for parents at home first; schools later.
  - Parent is the account: phone number + 4-digit PIN (no email). SMS code only at sign-up and PIN reset.
  - Children are profiles the parent creates, so no email-based linking.
  - Kids pick their picture on "Who's learning?". No child code by default; parent can turn one on (Grade 1 kids may forget codes).
  - Phones stay signed in after the parent logs in once; parent can see and remove signed-in phones.
  - Family members (mother, father, uncle, aunt) can be invited by phone (SMS) to share a child. The adult who signs up is the owner (consent + payment).
  - Max one co-owner for now; widen roles later based on requests.
  - Day one: child plays a ~5 min placement game (picture questions moving up/down a grade), then goes straight into their first lesson. The parent does not see the placement result.
  - When a child is stuck, use a help ladder one step at a time: (1) hint in the question, (2) same skill taught a different way, (3) go back to the missing earlier skill then return, (4) involve the parent. Child never sees "failed" or a lower grade label; parent is told honestly.
  - Parent updates live inside the app and are announced by PWA push notifications only, sent around 3-4pm (when most parents are finishing work, per Stiano). SMS reminders come later. Known trade-off: push needs data on and permission granted.
  - Stuck nudge goes the day after the child got stuck. Parents also get positive messages (real wins from the data), never bad news only. Weekly summary on Friday (Claude's reading; confirm).
  - Fix the Grade 1 question format first, so wrong answers can be trusted and the "go back to an earlier skill" step can be switched on for Grade 1.
  - Roles: owner; one co-owner who can see the parent summary in the app only (no SMS); helpers (uncle, aunt) who can only let the child learn on their phone.
  - SMS stays for the sign-up code and PIN reset; it is only progress updates that use push notifications without SMS for now.
  - Rewards: weekly goal instead of a daily streak (a child should not lose out because the parent's phone was away, and should not log in just to keep a streak). Stars per lesson, a distinct badge per unit, no XP or levels.
  - Sessions: children can learn as much as they want, with forced breaks between blocks (Stiano's starting guess: 30 min, 15 min break, 30 min, 20 min break). Numbers are guesses, must differ by age (Grades 1-3 vs 9-10) and be settings, not hard-coded. Also pause when the child is idle.
  - Context from Stiano: a lesson is 5-10 minutes; children are on holiday; many have a phone (often a maid's) all day and spend hours on TikTok/YouTube. EduVibe aims to take some of that time. Target 10-20 lessons a week per child.
  - Subjects are mixed week by week, never "finish one subject then start the next". A child who masters their grade's skills gets harder practice, including from the next grade.
  - No break feature for the pilot: watch real session lengths and ask parents first (they may want to control it). Revisit after pilot data.
  - Child's weekly goal: 10 lessons done properly (defined below).
  - Moving on to the next lesson is based on the skill being known (mastery), not the 60% quiz score. Stiano rejected 60% on 8 Nov ("the go to next session after 60% won't help the kid"). The code still uses 60% today; that is the old rule, not the plan.
  - Keep the idle pause (lesson pauses when nobody taps for a few minutes).
  - In idea discussions, talk about how the product should work. Mention the current code only in a short "Today:" note when it changes a decision.
  - Definitions (follow the CBC): Skill = one thing a child should be able to do (a CBC specific learning outcome); mastery is measured on skills. Lesson = one 5-10 minute sitting on one skill (short teaching part, then practice); a skill can have several lessons that teach it different ways. Unit = a group of related skills (CBC sub-strand); mastering all its skills earns the badge. Chapter = a group of units (CBC strand).
  - Weekly goal counts honest effort: lesson finished, every question answered, no rushing. Detour lessons from the help ladder count; repeats count only when needed.
  - Stars reward effort and self-improvement, not raw score: one for finishing honestly, one for not giving up (used the hint and tried again), one for beating their own last try or getting everything right. Mastery is shown separately (unit filling up, badge).
  - The app plans the day like a school timetable, weak subject first. The child picks the order and earns one free-choice lesson after the plan. Grades 1-3 get no menu, just "next".
  - Every lesson has five parts: hook (something that makes the child curious, not always a story), show, try together (with hints), on your own (3-5 questions; taps, drags, matching or plain sums, not only word problems), finish (stars).
  - Each skill is taught in genuinely different ways (not the same explanation with new pictures): Way A = things you can see and move, Way B = a drawing that shows the structure. Way C = the skill in a story or real-life use. The help ladder's step 2 switches way. Three ways per skill is the design; build A and B for every skill first, then C. For older grades the same rule widens: A = a concrete case you can see happen, B = the structure or rule, C = use it or explain it.
  - Stiano will maximise lesson checking each week (he is not developing) and can use Claude in Chrome to help check.
  - Which way a child gets is invisible in Grades 1-5. From Grade 6, a "Show me another way" button appears after a wrong answer.
  - On-screen objects (mangoes, sticks, number lines): the current ones fail on all counts for Stiano (look, match to the question, not playable). EduVibe will have its own objects, on brand and consistent. Stiano owns object design himself and will design them in a new thread once the ideas discussion is done.
  - How lessons are made (decided from zero, not from the current code): people design how a skill is taught (the teaching idea), and the AI multiplies it into many versions (numbers, objects, stories, practice questions). Not "people write every lesson", not "AI makes everything".
  - Stiano's concerns with "AI picks from a fixed set of blocks": too limited, boring, and worst of all the wrong choice (example: 30 + 12 shown on a number line). Any design must prevent the AI from choosing a visual that does not suit the numbers.
  - Teaching idea cards: each card says which skills it is for, which object it uses, the number range where it works, what the child does, and what a wrong answer usually means. The AI never chooses the object; it only fills numbers and stories inside the card's limits, and anything outside is rejected automatically. A skill with no card gets no lesson and shows as a gap on Stiano's list. The card set keeps growing; variety comes from changing object pictures, hooks, the three ways, and extra cards later.
  - The AI drafts cards to cut Stiano's workload; Stiano accepts, changes or rejects them.
  - Improving cards over time: the AI drafts, the children's data ranks cards and flags failing ones, Stiano approves. Weekly short list of the cards where children got stuck most, each with a suggested fix. Pilot data (about 30 children) gives hints only; "still knows it a week later" is the real test, not "got it right quickly".
  - Stiano has teaching experience and also knows a lower-primary teacher who can look at the cards.
  - First audience is families in urban areas, on a mix of home Wi-Fi and data bundles. So: make lessons light first (objects as shape-based drawings, not photos or video; a lesson never loses progress when the signal drops; a per-lesson size limit set by testing on a cheap phone). Full offline comes later.
  - Parent screen: answers three questions in plain words (Is my child using it? What can they do now that they could not before? Where are they stuck and what can I do?), with child pictures at the top to switch. Detail is available underneath for parents who want it. Settings (add child, family, phones, payment) sit one level down.
  - Parent-facing levels use EduVibe's own words, chosen to respect parents' feelings, instead of the CBC labels (Exceeding / Meeting / Approaching / Below Expectations). The five words describe where the skill is, not what the child is: Just starting, Building, Almost there, Got it, Going further. Each has a short description under it. They are not linked to the CBC school levels anywhere. The sentence around the word must stay truthful (for example, saying when it is an earlier skill).
  - Known bug to fix: today any parent can link any learner by email/ID with no approval, and an email starting with "parent" makes a parent account.
- 9 Nov: children get no notification bell and no discussion.
- 15 Nov: Grade 1 lesson fixes (test feedback, decisions, fix list) are tracked in decisions/GRADE1-FIXES.md.
- 9 Nov: children get no notification bell and no discussion.
- 15 Nov (Grade 1 lesson audit, with Stiano):
  - Vibe asks every question and gives hints in speech bubbles. No audio yet.
  - Mastery bar: only unhelped answers count as proof; at least 2 hard items right unhelped + BKT p(know) >= 0.95 (BKT slip already handles slips, so it does not need everything right). A short check a few days later = "secure". 95% is the target from day one.
  - Hard = same skill, more demanding (closer choices, more steps, less support), never a different skill.
  - Stretch kids beyond comfort but make it easy to climb: after a miss add support (hint, fewer choices) instead of dropping a level; fade support; step back only after 3 misses.
  - Difficulty ladders are per-step settings; the engine generates items (not hand-written).
  - 2-choice questions need more right answers as proof.
  - No production code until Stiano approves a plan.
  - Show me (I do) and We do only for a new concept, or after the child fails. Never replayed after a success.
  - The engine decides "is the step done?" before anything celebrates. No praise, stars, splash or wipe before that.
  - Grades 1-3 follow one guided path (restated; see "no menu, just next" above). Don't ask again.
  - What Stiano found when testing (14 Nov), to be fixed in every Grade 1 step, not only colour sort:
    - Every step uses a fixed 3 near-identical items with no rising difficulty, so the child replays the same game.
    - Answers can be found by tapping: wrong choices are always answer +/-1 or +/-2, or the middle option; after 2 misses the tool answers for the child.
    - I do / We do replay after a success.
    - The game celebrates first (Well done, 4 fixed stars, splash and brand wipe), then the server says the step isn't done, so the child sees the same question again.
    - "What was my rule?" is page text; Vibe never speaks or asks.
    - Some wording is too harsh or too adult for 6-7 year olds (about 40 "not X, it is Y" lines; words like array, rule, checkpoint).
  - Rejected by Stiano (14 Nov), don't raise again: "hard should become a different skill", tap slips as a drawback (BKT slip covers it), requiring everything right, "it will feel like a test", "no threshold until we have data".
  - Plan doc: "Grade 1 lessons: fix plan" (https://claude.ai/artifact/LKRn8bBt7gQkdhH43YBWA1). Its ladder rule "2 misses moves down a level" is out of date: the decision is add support after a miss, step back only after 3 misses.
  - Open: the 15 Nov handoff proposed new star meanings (finished / no help / secure later). That conflicts with the 9 Nov star rule above (effort, not score). The 9 Nov rule stands unless Stiano changes it.

## How Stiano works (rules for every thread)
- Answer only what was asked. Extra ideas go to Parked below, not into the reply.
- Short replies. No re-debating a decision once made.
- Save files only inside E:\EduVibe Ke on the PC, never the Desktop.
- Don't raise read-aloud unless Stiano brings it up.
- No Kiswahili terms mixed into brand or UI copy. No Nairobi / Jacaranda framing.
- Before research, say what will be researched and where.
- First pass must be the deep version (a design audit covers fonts, colour, icons, uniqueness, product decisions; option boards show genuinely different options).
- Claude in Chrome only works through a session on Stiano's PC, not from a cloud thread. Start that directly.

## Rejected
- Jacaranda palette and Kiswahili colour names (brand-2026-11-08 folder on the PC is stale; ignore it)
- Njia name, rounded fonts, first mascot drafts, drawn (non-photo) mockups
- XP and levels as rewards (proposed to drop; confirm)

## Parked
- Mascot "Edu", child avatars
- One dashboard adapting by age vs two
- Reward loop (stars, streak, badges) on the server
- Session shape (placement, mastery-based unlocking and mixed subjects are now decided above)
- Onboarding (see /mnt/project-files/notes/onboarding-video-breakdown.md)
- Read-aloud / Kiswahili audio (only when Stiano raises it)
- Funding story vs urban-first audience (impact funders ask about underserved children)
- Payment: what is free, what is paid, per family or per child

## 15 Nov (teaching ways, Grades 1-3, decided with Stiano)
- Mastery needs unhelped right answers in two different ways (A/B/C), on top of 2 hard items and BKT p(know) >= 0.95.
- Miss order: first miss add support, second miss the same skill taught the other way, third miss step back to the earlier skill.
- Same depth of design for Grades 1, 2 and 3: per step, Way A / B / C, harder ladder (same skill), step-back skill, what wrong answers mean.
- Matching step under 1C1/1C2/1C5 (a "1C0"): parked until all three grades are flagged. Not decided.
- Docs: Grade 1 https://claude.ai/artifact/PsSr3dLfsZYdQyMVJqqdoQ, Grade 2 https://claude.ai/artifact/3QdYMdqY2dGd87fCwbSXLp, Grade 3 https://claude.ai/artifact/655CEZ4e3THQU5j54FGmxi
