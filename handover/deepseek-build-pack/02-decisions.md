# 02 Decisions: what is agreed, which design version is the real one, and what is still open

Stiano's rule for this pack: **use only the LATEST approved redesigns (the Dec 18 to Dec 21 rounds). Never use older designs.** Section A names the one final version per screen group and lists the older files you must NOT use. Section B is every agreed decision. Section C is what is still open: **do not invent answers there** (see the rule at its top).

Where records disagree, section D says which wins.

---

## A. The approved version of each screen group (and what NOT to use)

All paths are inside the repo. "Approval recorded" points to a file you can open.

| Screen group | Approved file(s) and round | Superseded: do NOT use | Approval recorded in |
|---|---|---|---|
| **Parent onboarding** (steps 1 to 7, 8 to 10 of the flow) | `app-concepts/i/v2-01-name.jpg` to `v2-12-handover.jpg` (round 2 "concept 1") | `app-concepts/i/c1-*`, `c2-*`, `c3-*` (round 1); the Dec 14 sign-up design; v2-08 and v2-09 (WhatsApp number, code) and the line "No password to remember" are NOT approved (see D1) | `handover/app-screen-inventory-2026-12-18.md` section A1; `handover/app-redesign-record-2026-12-18.md` section 1 |
| **Child first login** (picture v2-13, PIN v2-14, first card v2-15) | `app-concepts/i/v2-13-avatar.jpg`, `v2-14-pickpin.jpg`, `v2-15-first.jpg` | `c*-10-pickpin`, `c*-11-*` | inventory A2; `handover/build-log-agreed-redesign-2026-12-20.md` ("Auth: child PIN and avatar") |
| **Login** (who's learning, PIN, doors) | `app-concepts/i/v2-16-who.jpg`, `v2-17-pin.jpg`, `v2-18-login.jpg` (v2-19 "forgot ID" is parked) | `c*-12..14` | inventory A3; `handover/screens-left-and-open-decisions-2026-12-20.md` |
| **Lesson player layout** (tap, quick check, right, not yet, We do, reveal, We do miss) | `app-concepts/round5/index.html` and `round5/i/v5-a.jpg` to `v5-g.jpg` (round 5, generator `app-concepts/src/v5.py`) | `app-concepts/src/c1.py` and `c1v2.py` (round 1, Caveat); rounds 3 and 4 (`v3.py`, `v4.py`); `app-concepts/redo-r1` and `group3-7` (rejected passes) | Stiano "now this is perfect": record section 5, round 5 |
| **Other lesson screens** (start, look, rule, spot the mistake, stage done, You do, So close, money, fraction, long word question, build, counters, Leave sheet) | `app-concepts/group2/index.html` and `group2/i/l1.jpg` to `l15.jpg` (`app-concepts/src/g2.py`) | round 5 images do not cover these; do not stretch round 5 onto them | record section 8, "Group 2"; `handover/screens-left-and-open-decisions-2026-12-20.md` ("Already covered") |
| **Learner home** ("Up next for you") | `app-concepts/group1/index.html` and `group1/i/h1.jpg` to `h9.jpg` (nine real states) | `app-concepts/i/v2-20-home.jpg` (round 2 layout, older note style) | record section 8, "Group 1"; already built on main (commit 740a0a0) |
| **Lessons list = decks** | Deck cards: `app-concepts/group1/i/c1.jpg`. Deck sheet: `group1/i/c2.jpg`. "A lesson that may help first" sheet: `group1/i/a2.jpg`. Copies with Stiano's verdict: `app-concepts/verdict-2026-12-21/deck-c1.jpg`, `deck-c2.jpg`, `deck-a2.jpg` | Concept A (`a1.jpg`, shelves) and B (`b1.jpg`, `b2.jpg`, route). Do not build them | Stiano's verdict 21 Dec (coordinator relay): "lessons list uses C's deck cards, the sheet when a lesson is picked uses A2". Recorded in `handover/handoff-lesson-player-decks-2026-12-21.md` section 0 |
| **Round done** (1A chat, 1B voice note, 1C story) | `app-concepts/finishing-moments/round3/index.html`, `round-done.png`, `showme-*.png` (round 3) | Round 1 and 2 concepts: 2A/2B objects take the stage, the A/B/C templates, 2C, 3A "pieces you place", 4A to 4C replays, 5A level rise, and the star "Round done" of redo-r1 | `handover/app-redesign-record-2026-12-18.md`, section "Dec 19 finishing moments APPROVED" ("one of the best things we have done"); `handover/handoff-finishing-moments-build-2026-12-19.md` |
| **Learned card (2A)** and **Deck complete (3A)** | `app-concepts/finishing-moments/round3/learned-card.png`, `deck-complete.png`, same `index.html` | Round 2 numbering: "3C forged card" and "5B deck complete" are the same screens under old names; the old sunburst "Lesson done / Level up / New badge" is removed, not redesigned | same as above; Stiano's yes of 21 Dec in `handover/handoff-lesson-player-decks-2026-12-21.md` section 0 |
| **Go back a step** | No mock-up (Stiano). Spec: `handover/target-go-back-a-step-2026-12-20.md`, section "Agreed" | The drawing in group 3 (never reviewed) | same file (Stiano 20 Dec 15:34 "go with your recommendations") |
| **No next lesson, Mastered** | Reuse the approved finishing moment and forged card (Mastered = the card's level row reaching the top) | any new design | `handover/handoff-build-agreed-items-2026-12-20.md` item 4 |
| **Parent home (sentence first)** | `app-concepts/parent-home-sentence-v2/index.html` (+ `tpl.html`, `home0-390.png`, `home1-390.png`, `all-390.png`, `zuri-390.png`, `pace-390.png`, `m*-390.png`) | `app-concepts/parent-home-variations` (V1 to V3), `parent-home-overview` (paper-vs-dark), `parent-experience` (px2 to px4 bento dashboard, J1 to J3 journeys), `parent-directions` A/B/C (except the paper step card, which is kept inside the walk-through) | `handover/handoff-parent-home-redesign-2026-12-20.md`; `handover/verification-table-2026-12-21.md` ("rebuilt to the Dec 20 sentence-first prototype") |
| **Parent "All subjects" and pace** | `parent-home-sentence-v2/all-390.png`, `pace-390.png` | none | verification table |
| **Stuck-lesson walk-through** | `app-concepts/parent-home-sentence-v2/walk-v1/index.html` (+ `tpl.html`, `walkthrough-390-sheet.png`, `shots/`) | the old stuck-lesson text card ("We did it / Not yet") | `handover/handoff-parent-stuck-walkthrough-2026-12-20.md` (Stiano OK 20 Dec 9:50); plan `handover/parent-experience/stuck-lesson-walkthrough-plan-v1.md` |
| **Together time** | `app-concepts/parent-home-sentence-v2/tog-390.png` and the `/* together */` and `/* wheel */` blocks of `tpl.html` | plan-v1's "briefing, pass the phone, note on the child's card" (never agreed) | record, "Dec 19 parent experience decisions"; `handover/deepseek-together-time-prompt-2026-12-21.md` |
| **Downloadable subject report** (design B, white A4) | `app-concepts/parent-download-report/v2/index.html` and `m1.jpg` to `m10.jpg` | `parent-download-report/renders` and concepts A and C (`a.py`, `c.py`); the browser print of the old weekly report | `handover/handoff-parent-download-report-v2-2026-12-20.md` (Stiano: design B "perfect") |
| **Parent settings, plans, profiles, parent PIN, shared phone, plan ended, states** | No mock-ups (Stiano 20 Dec). Spec: `handover/design-instructions-remaining-screens-2026-12-20.md` sections 0 to 8, 11 | `app-concepts/group3-7` first pass (rejected as "the weakest of all") | same file; build log |
| **Subject screen** (needs help / on its way / mastered, guided) | **No approved prototype exists.** Approved intent only: `handover/handoff-parent-home-overview-2026-12-20.md` ("Agreed in the thread") | `app-concepts/parent-home-overview` drawings | see open item O2 |

**One example is not a template.** Round 5 is the lesson card-and-sheet layout. It is **not** a template for non-lesson screens (round done, celebrations, reports, settings): those each have their own approved design above.

---

## B. Agreed decisions (Stiano answered; build to these)

### Accounts and login
- Parent login = **email and password for now** (20 Dec). WhatsApp login is parked. Never promise "no password".
- A **parent PIN** guards the parent area on a shared phone. Built.
- The **child sets their own PIN and picks their own avatar** on first login. Built (`/login/learner/setup`, `frontend/src/pages/landing/LoginLearnerSetup.tsx`). Do not rebuild.
- **One PIN design** (4 dots + keypad); server rules: 3 free tries, then a wait of 30 s that doubles up to 15 min; copy "That's not it. 2 tries left." and "Wait 30 seconds, then try again". Built.
- "Not me" sits behind the learner's picture. Built.
- "Forgot ID" by WhatsApp: yes, but **later**, with the WhatsApp changes (parked).

### Learner app
- Bottom bar: **Home and Lessons** only. No Cards tab/route.
- Lessons list = deck cards (C); the sheet when a lesson has unmet prerequisites = A2 (Stiano, 21 Dec).
- Chosen answer stays **solid green** when right (round 5 as approved), a miss is **yellow**; never red on an answer.
- After a miss or "So close": the button says **"Try again"** and the learner gets the **same question**; after a second miss the worked fix shows. Do not build a "similar one" mechanism. (The word "similar" in `v5-d.jpg` and `v5-e.jpg` is the old label: do not copy it.)
- Wording in four ratio templates is "with and": done.
- "Fix a gap" home note names the stuck lesson (`toResponse`): done.
- Round done: 1A/1B/1C rotate by round number; lines name the round's real work; "Start round 2" must really start round 2; "Show me question N / step k / again" breakdown screens exist (see the finishing-moments handoff). Score lines (5/5 down to 0/5) are in `frontend/src/components/learner/celebrations/RoundMoments.tsx` (`LINES`); the low-score lines and the earned-card context line are drafts, flagged for Stiano.
- Learned (2A) then Deck complete (3A) must fire in the Grade 7 to 9 node player. The old sunburst "Lesson done", "Level up" and "New badge" screens and `UnitCompleteCelebration` are removed, not redesigned. Level rise (5A) was rejected.
- "Go back a step": mid-round it is a short pause inside the lesson, lead action "Open that lesson" when the earlier lesson exists, otherwise "Keep practising here"; shows the step that tripped them when the last miss matched a listed mistake; end-of-round form folds into the round-done moment as one extra choice; fix the three copy problems in the target file.
- Learner "My progress" and "Recommendations" pages stay for now; only restyled onto the dark stage. Do not remove them.

### Parent app
- Parent home = **sentence first** (Dec 20): avatar row (big ringed current child, other child beside, names under, the parent's initial at the far right), one sentence in "moments" (Away, Back, Unstuck, Mastered, Stuck, Quiet, Good; most specific wins; heading plus a small line; lines in `handover/parent-experience/parent-home-lines-v1.md`), one raised subjects tray (2 to 3 needing attention, plus "All N subjects"), mastery pips, one green button that names the lesson ("Sit with X on Y"). **Removed from the home:** pace track, rounds, the 7 day balls, period switch, the card fan, Listen/audio.
- Slow pace is said as plain pace; the "nearly 3 school years" projection sits behind a tap (Stiano 20 Dec).
- One page per child with an avatar row switcher (decision 17). No parent bottom bar (19 Dec).
- Subject view is where the parent is guided: most urgent lesson first, grouped mistakes ("added first ×6"), one action, Next, then topics going well. Never a flat list of mistakes.
- Walk-through = 5 steps then "With <child>" then "<child> redoes it in the next lesson". "Do it now" = the parent asks aloud; the redo shows in the child's next lesson.
- Report = one PDF per subject, from the subject's screen, white A4, design B; teacher page uses plain words (Gets it right on own / Still right weeks later / Working on it now / Revising).
- Content order for a parent (accepted 20 Dec): weak area, then the exact step and mistake with the child's real answer, then progress against own past (or "too early to tell"); one "focus now" item then one line per subject. "Praise first" is dropped; the strength sits beside the weak area.
- Parent settings: one list page, groups Children / Parent PIN / Plan / Account, rows on 1px lines, no cards, each row opens a short screen; WhatsApp section hidden (`SHOW_WHATSAPP = false`); "Remove child" and "Delete account" last, yellow text.
- Plans: large selectable rows, green ring on the chosen one, small yellow "Best value" note on its row, button "Pay KSh X with M-Pesa", prices from the API (never hard-coded); "Check your phone" screen after pay.
- Subscription banner: one thin tappable strip, yellow for grace and ended, ink for no plan and renew early.
- Together time: parent picks a weekday and any time in 15-minute steps; a WhatsApp reminder at that time (reminder only, **no questions** in WhatsApp); after the time, the app asks "Did it happen?" with "We did it" / "Not this time" and, if not, five plain obstacle choices. No child pronouns anywhere (there is no gender field).

### Content and data
- We do wrong-answer lines were written by DeepSeek and reviewed: `handover/wedo-lines-out/` (10 files, DEC-7.01 to DEC-8.06). Not yet wired into the app (step 04).
- Missing worked steps were fixed in 8 templates (done).
- Real lessons only in the sample lesson: no mock.

---

## C. Still OPEN: do not invent answers

**Rule:** for anything below, do not decide it yourself. Either (a) build nothing for it, or (b) where a step needs a default, use the pick written here, mark the place with a comment `// OPEN <id>: using our pick, Stiano to confirm`, and list it in your report under "Assumed picks".

| Id | Open question | Our pick (use only if a step needs a default) |
|---|---|---|
| O1 | Error colour: red `#FF6B73` (build log, Stiano override) vs yellow (design-instructions, onboarding prompt) | red for errors, yellow for warnings |
| O2 | Parent **subject screen** has no approved prototype | build to the "Agreed in the thread" list of `handover/handoff-parent-home-overview-2026-12-20.md`; report it as "approved intent, prototype unclear" |
| O3 | Together time needs a **new table** (`parent_together_times`): a schema change, needs Stiano's OK | write the migration file only; **do not run it**; Stiano applies it |
| O4 | Does WhatsApp (ReaWap) allow free-text reminders outside 24 hours? | read the code, report plainly; "cannot be verified from code" if it cannot be settled |
| O5 | Parent bottom bar / laptop top nav: no parent bottom bar was decided on 19 Dec, but Settings and Plans on a laptop still show the old four tabs (Dashboard / Child performance / Recommendations) | remove the four old tabs on parent routes; keep logo, child avatars, Settings reachable from the parent's initial |
| O6 | Fold learner My progress and Recommendations into Home / Lessons (decision 15) | keep both, restyled only |
| O7 | Which step leads as "focus now"; minimum for "getting better"; how the first report is explained; where the 2 weeks / month / term choice lives; lesson strip past about 60 lessons; parent-side "how the redo went" | blocking step first; 4+ answers before and after on the same step, else "too early to tell"; guided first report; in the subject view; one tick per lesson then group by topic; build as read-only report addition only if no schema change |
| O8 | Reminder link skips "Who's learning" when already signed in | yes, straight to that child (PIN if set); **report only, login routing is critical: do not build** |
| O9 | Confirm paper step card (B) as the parent visual direction | B |
| O10 | v2-15 "Your first card" screen mentions "Forgot ID goes to your parent's WhatsApp" (parked) and the Cards tab is dropped | build the screen without the WhatsApp sentence; card shown as a sketch; the button goes to the learner home. Report it |
| O11 | First-login security gap: anyone who knows an unset Gradia ID can claim the first PIN (15-minute setup token) | **report only**; fix needs a one-time code or parent confirmation (auth: Stiano decides) |
| O12 | Parked, do not build: Wrapped (in-app story), per-topic custom drawn cards, WhatsApp weekly message, "Forgot ID" by WhatsApp, PDF sent to WhatsApp, real plan prices, "My progress" fold | none |
| O13 | Website pages (landing, about, blog, privacy, 404 of the site) are a separate track under the brand files in `E:\Gradia Minds` | out of scope |
| O14 | Wrong-answer lines for We do exist as data only; copy for score lines at low scores and the earned-card context line are drafts | use as written, list them as "draft copy" |

---

## D. Where the records disagree: which one wins

1. **Onboarding v2-08, v2-09, "No password to remember"** (drawn 18 Dec) vs **password login** (decided 20 Dec): the 20 Dec decision wins. Place the account fields (name, email, M-Pesa phone, password and confirm, 18+ tick, privacy tick, WhatsApp opt-in tick) where v2-08/v2-09 sit, one thing per step.
2. **Errors yellow** (design-instructions 20 Dec, onboarding prompt 21 Dec) vs **errors red** (build log, Stiano override; coordinator's constants): red wins (O1).
3. **"Try a similar one"** (round 5 images) vs **"Try again"** (decided 18 Dec): "Try again" wins.
4. **Bottom bar Home / Lessons / Cards** (decision 10, 18 Dec) vs **Cards tab dropped** (20 Dec): Home and Lessons only.
5. **Caveat** (older records) vs **Shantell Sans** (record rule 51): Shantell Sans.
6. **`c1.py`** (named in the record for the dark background) vs **`v5.py`**: use `v5.py`; the colour values are identical, the record says the approved source wins.
7. **Parent bottom bar** (decision 15 "This week / Cards / Settings") vs **no parent bottom bar** (19 Dec): none.
8. **"WhatsApp parked"** vs the **Together time prompt** that sends a WhatsApp reminder: Stiano asked for the Together prompt on 21 Dec, so step 06 is built; everything else WhatsApp stays parked.

---

## E. DeepSeek's 18 parent-audit questions, answered (21 Dec)

"Decided" = answered in a record (cited). "Pick" = not decided; the pick is used and appears in the Stiano-confirms list in `00-README.md`.

| # | Question | Answer |
|---|---|---|
| 1 | Pace track on the home: removed or kept? | **Conflict, pick: keep as drawn.** Two older notes say removed (`handoff-parent-stuck-walkthrough-2026-12-20.md`, decisions-to-answer "Parent home overview"); the latest prototype `parent-home-sentence-v2/home0-390.png`, `pace-390.png` and the 21 Dec build (`verification-table-2026-12-21.md`) have it |
| 2 | Tray: keep on-track subjects, show "Nothing needs help this week."? | Decided: the tray shows the 2 to 3 subjects that need attention, plus "All N subjects" (`handoff-parent-home-redesign-2026-12-20.md`, answer 2). Show "Nothing needs help this week." when none |
| 3 | "All N subjects" always, or only above 3? | Decided: always (same answer 2; prototype `index.html` ~467) |
| 4 | On-pace sentence wording; rounds count allowed? | Pick: prototype wording ("About 8 rounds a week keeps Grade 7 Maths on time."). Records conflict: pace said plainly is decided (`handoff-parent-home-redesign-2026-12-20.md` answer 8); "don't talk about rounds" is in `parent-experience/parent-home-lines-v1.md` |
| 5 | Rounding at 7 rounds ("nearly 1 school years")? | Pick: `ceil(8 / rounds)`, "year" singular for 1. The prototype text is a sample bug |
| 6 | Pace screen ending: "Pick a time together"? "12 days without practice"? | Together button: yes, after step 07 (prototype `index.html` ~484). Idle sentence needs a last-practice signal that no endpoint sends: not built (report only) |
| 7 | Together time in scope? | Decided: yes, Stiano 21 Dec ("write it now"); table needs his OK (O3) |
| 8 | Walk-through and report data: show dashed STUB boxes or hide? | Pick: hide sections with no real data (rule: no placeholder in a shipped screen). Real data endpoint: report only |
| 9 | Subject view: topic rows or guided mistakes? | Decided intent: guided flow, most urgent lesson first, grouped mistakes, one action, Next (`handoff-parent-home-overview-2026-12-20.md`); no prototype (O2) |
| 10 | Report: real question per lesson, wins by date? | Decided in scope (`handoff-parent-download-report-v2-2026-12-20.md`); the data is not in any endpoint: sections omitted until it is |
| 11 | Entry: land on `/parent` after login? | Decided: "Who's learning?" stays the first screen after parent login, redesigned (record, "Dec 19 parent experience decisions"). Reminder-link skip: open (O8), report only |
| 12 | Who's learning / PIN / add child: redraw or restyle only? | Decided: spec in `design-instructions-remaining-screens-2026-12-20.md` sections 2 to 4 (avatars not tiles, one PIN design); fix to spec (step 06 F10, F11) |
| 13 | Add child wizard steps? | Decided: parent does name, Gradia ID (optional), grade, consent; the child sets PIN and avatar on first login (decisions-to-answer items 2 and 3; design-instructions section 4). No subject step (only Maths exists) |
| 14 | Settings, Plans, banner, Progress, Recommendations, Badges, `/subscription-required`: design? | Settings, Plans, banner, plan-ended: specs exist (sections 5, 6, 7). Progress and Recommendations: restyle only (O6). Badges: redirect, no Cards (Stiano 20 Dec) |
| 15 | Old four tabs on new pages? | Decided: no parent bottom bar (record, 19 Dec); remove the four tabs (O5) |
| 16 | "billing" in the PIN line; "does not compare with a class"? | Keep the PIN line. The class line is **removed**: it sets Gradia against school (project rule 18) |
| 17 | What replaces "one step at a time"? | Rule 17 bans the phrase. Use: "Ask {name} to say out loud how they work out a {lesson} question." |
| 18 | Grade default 7? | Pick: show nothing and require a choice; never a made-up number |
