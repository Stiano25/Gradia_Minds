# Decisions for Stiano to answer

One shared list for the whole project. Every thread adds the decisions it needs from Stiano here, under its own heading, instead of starting a new file. Stiano will answer them all at once before building starts.

How to add an entry: give the question, the options with a one-line consequence each, the thread's recommendation with its reason, and a link to the related record. When Stiano answers, write the answer and the date under the question, and leave the entry in place.

---

## App redesign (thread "Design fresh app concepts for teens and parents", 2026-12-18)
Record: handover/app-redesign-record-2026-12-18.md

1. **How does a parent log in?**
   - Option A: a WhatsApp code at sign-up and on a new phone, then the parent stays signed in, with a 4-digit parent PIN for the parent area.
     - The code costs about KES 0.52 each, from 1 Oct 2026.
   - Option B: a password.
   - Option C: an SMS code.
     - The code costs KES 0.40 to 0.60 each.
   - Recommended: A. Most parents already use WhatsApp, the code is cheap, and the parent PIN keeps a teen out of the parent area.
     - **Still open** (checked 2026-12-20: no later note decides it).
     - **Answer (Stiano, 2026-12-20): passwords for now (option B).** Parent PIN for the parent area still applies (item 5). WhatsApp code can come later with the WhatsApp changes.

2. **Does the child set their own PIN, instead of the parent?**
   - Today the parent sets it (LearnerWizard.tsx:399-403).
   - This touches auth, so it needs your OK.
   - Recommended: yes, because the child owns the login and the parent can still reset it.
     - **Still open.** Drawn (v2-13 to v2-15) but not approved; auth, so needs your OK.
     - **Answer (Stiano, 2026-12-20): yes, the child sets their own PIN.** Auth change: build thread must report what it touches.

3. **Does the child pick their own avatar, instead of the parent?**
   - Today the parent picks it.
   - Recommended: the child picks it on first login, because it is theirs.
     - **Still open.** Same as item 2.
     - **Answer (Stiano, 2026-12-20): yes, the child picks their avatar.**

4. **Do we build "Forgot ID", sending the Gradia ID to the parent's WhatsApp?**
   - No forgot-ID flow exists today.
   - WhatsApp has only a database flag and no sender, so this needs a WhatsApp sender to be built first. **Correction (2026-12-20): a WhatsApp sender now exists on main** (PR #65, merged 18 Dec, backend/whatsapp/: ReaWap client, queue, Monday weekly-report message, subscription reminders, admin messages, START/STOP opt-out, 90-day redaction). Not built on it: Forgot ID, Together-time reminders, sending the PDF.
     - **Still open.** Depends on the WhatsApp sender (see the last item).
     - **Answer (Stiano, 2026-12-20): yes, build it, but later, with the WhatsApp changes.** Depends on the WhatsApp sender

5. **Is a parent PIN used to guard the parent area on a shared phone?** (Yes or no.)
   - **Still open.** Tied to item 1.
   - **Answer (Stiano, 2026-12-20): yes, a parent PIN guards the parent area.**

6. **Who writes the We do wrong-answer explainers?**
   - The lesson files have none yet.
   - Option A: DeepSeek, using a prompt file the thread writes, with the thread reviewing the result.
   - Option B: written by hand.
   - Recommended: A, for bulk work.
     - **Settled (Stiano, 2026-12-19): A, DeepSeek.** He wants the prompt file during the finishing-moments build, not before. Source: app-redesign-record-2026-12-19-parked.md, handoff-finishing-moments-build-2026-12-19.md.

7. **How is "Try a similar one" chosen after a miss?**
   - Option A: the next item in the lesson's We do list.
   - Option B: a generated item from the same family.
   - Option C: the same item with new numbers.
   - Recommended: A first, because it uses content that already exists; B later.
     - **Settled by item 13 (2026-12-18):** a miss retries the same question, button "Try again". No "similar one" mechanism.
     - **Stiano asked for more clarification (2026-12-20); explained in the thread.** Settled by item 13 (2026-12-18):

8. **The earned card artwork style.**
   - "Cards replace badges" is agreed.
   - The drawing style of the cards is not signed off yet.
   - Decide after the cards screens are reviewed.
     - **Settled (Stiano, 2026-12-19): the finishing-moments card design is approved** ("one of the best things we have done"): family and grade tag, the method drawn as art, level row, holo edge. Source: record, "finishing moments APPROVED". Not yet drawn: the Cards tab itself. **Cards tab dropped for now (Stiano, 2026-12-20):** new cards live on their decks in the Lessons tab. Open: the bottom bar becomes Home and Lessons only.
     - **Stiano answered "IDK" (2026-12-20); explained in the thread that it is already approved.** Settled (2026-12-19): the finishing-moments card design is approved**

## App redesign: remaining screens (thread "Redesign all remaining app screens", 2026-12-18)
Record: handover/app-redesign-record-2026-12-18.md (group 1 section). Renders: https://claude.ai/artifact/JMBrw68X4FUkUzgWTMdFkg

9. **Which lessons list: A shelves, B route or C decks?**
   - Recommended: C. The first screen has the fewest words, and Start sits in the same bottom spot as in a lesson.
   - **Answer (Stiano, 2026-12-18): C, decks.**
10. **What goes in the bottom bar?**
    - Option A: Home, Lessons, Cards. This fits lessons list B or C.
    - Option B: Home, plus one "Lessons and cards" tab. This fits lessons list A.
    - In both options, "Not me" moves behind the learner's picture.
    - Recommended: A, together with C.
    - **Answer (Stiano, 2026-12-18): Home, Lessons, Cards, with "Not me" behind the picture ("a brilliant decision").**
11. **Should home say which lesson a "fix a gap" lesson helps?**
    - This needs one new field from the recommender, the stuck lesson's title. That is a small backend change in nodeRecommenderService.js toResponse.
    - Recommended: yes, because without it the note can't give a real reason.
    - **Answer (Stiano, 2026-12-18): yes, add it. Build thread: return the stuck lesson title from toResponse for fix_gap.**
12. **Should the chosen answer stay solid green, or become an outline or tint?**
    - In round 5 the chosen answer and Next are both solid green bars, so the eye may read two main actions.
    - Option A: keep it solid. This is how round 5 was approved.
    - Option B: a green outline with a light tint, leaving Next as the only solid green.
    - Recommended: B. Keep A if Stiano prefers what he approved.
    - **Answer (Stiano, 2026-12-18): keep as is (A).**
13. **After a miss or So close, what does the button say?** **Answer (Stiano, 2026-12-18): "Try again", as long as nothing breaks.** (Stiano: don't change how the app works.)
    - Today, after any first miss, the learner gets the same question again. After a second miss, the worked fix shows. A decimal-point slip gets one extra try (useLessonPlayer.ts:861-870, 1239-1241, 1352-1366).
    - The app retries the same question first. Round 5's "Try a similar one" was wording, not a real mechanism. This also settles item 7.
    - Recommended: label it "Try again" on So close and on every miss, and keep the flow exactly as it is. **Answer (Stiano, 2026-12-18): yes, "Try again", as long as nothing breaks.**
- **Build list (agreed with Stiano, 2026-12-18):** change the "with a comma between them" wording to "with and" in backend/question-generation/templates/RATIO-8.01, 8.02, 8.03 and 8.05.js, then regenerate the pools and player-data. The marking already accepts both.

## App redesign: groups 3 to 7 (thread "Redesign round done, parent and website screens", 2026-12-18)
Record: handover/app-redesign-record-2026-12-18.md (groups 3 to 7 section). Renders: https://claude.ai/artifact/H7nDBy9uKFWrmnkGXHkSUm

14. **Add the earned-card moment (E1 to E4: card colours in, level rises, whole deck learned)?**
    - New screens after round done; the lesson flow does not change. Needs a server signal (build).
    - Recommended: yes, because cards replace badges and nothing marks the moment today.
      - **Settled (Stiano, 2026-12-19): yes.** Approved as the forged card + add to deck and the deck-complete moment; level rise was dropped. Source: record, finishing moments. Build: handoff-finishing-moments-build-2026-12-19.md.
15. **Fold the learner's My progress and Recommendations pages into Home, Lessons and Cards?**
    - Parent bottom bar becomes This week, Cards, Settings (today: Home, Child performance, Recommendations, Settings).
    - Recommended: yes, every element is already covered by Home, the decks and Cards.
      - **Part settled:** the parent bottom bar is gone, there is no bottom bar on the parent side (2026-12-19, record, parent experience round 1). **Still open:** folding the learner's My progress and Recommendations into Home, Lessons and Cards.
16. **One PIN design (dots plus keypad) for learner PIN, parent PIN, PIN setup and the add-child check?**
    - Recommended: yes. Build list: fix the lock message to match the server (3 free tries, then a growing wait).
      - **Still open.** Not redrawn since the rejected pass.
17. **Two or more children on the parent report: switcher at the top, or keep stacking?**
    - Recommended: switcher, so each child's report keeps its full first screen.
      - **Settled (2026-12-19/20): switcher.** The approved parent home has the avatar row (big ringed current child, other child beside it, names under, the parent's J at the far right). Source: handoff-parent-home-redesign-2026-12-20.md, Facts.

## Parent experience (thread "Redesign the parent experience", 2026-12-19)
Record: handover/parent-experience/plan-v2.md. Renders: https://claude.ai/artifact/Rdfn9TvGZ451YfgFJxXZQP

18. **Which parent structure: A (a page per child), B (the family week) or C (talk with Gradia)?**
    - Recommended: A.
    - It is the quickest from opening to one child, and the easiest to grow into subjects. B suits families with 3 or more children. C mirrors WhatsApp but buries the week in a scrolling thread.
      - **Settled (Stiano, 2026-12-19): A, a page per child.** B and C dropped. Source: record, parent experience round 1.
19. **Build Together time on WhatsApp?**
    - What it needs:
      - a parent-chosen day and time;
      - a reminder sent at that time;
      - storing the parent's reply;
      - a consent line for storing replies.
    - Before building, check whether WhatsApp allows free-text sends through ReaWap outside the 24-hour window.
    - Recommended: yes, design first, then the build after the check.
      - **Part settled (Stiano, 2026-12-19):** WhatsApp sends reminders only and asks no questions; "did it happen / what got in the way" lives in the app. **Still open:** the reminder send (needs the WhatsApp sender) and the 24-hour window check. Source: record, parent home correction.

## Parent dashboard and Wrapped (thread "Design the parent dashboard and reports", 2026-12-19)
20. **Detail on the parent home: A or B?** A puts every topic and lesson on the home (one long scroll). B keeps the home to a summary and opens a subject page on tap. Our pick: B, because it answers "is my child okay" in one screen and grows to many subjects.
   - **Settled: B (2026-12-20).** The approved home is a summary with subjects behind a tap; the full report is per subject. Source: coordinator note 2026-12-20, handoff-parent-home-redesign-2026-12-20.md.
21. **What the Wrapped share card shows.** Default proposed: first name and the career avatar only; no surname, school, photo or weak spots. Should the parent be able to add more? Our pick: no, keep it to the default (children's data, Kenya Data Protection Act needs the parent's consent, and less is safer to share publicly).
   - **Still open, parked with Wrapped** (Stiano, 2026-12-20: Wrapped stays the in-app story, parked).

## Parent content (thread "Decide what parents see first", 2026-12-19)
- Which step leads as "focus now" when there are several? Options: the step that blocks the next lesson, or the step stuck longest. Our pick: the step that blocks the next lesson, because it tells the parent why it matters now.
- How is the first report explained to a parent? Options: one short call, or a guided first report in the app, one piece at a time. Our pick: the guided first report, with a call where possible. WhatsApp stays reminders only.
- What is the minimum before we say "getting better"? Our pick: 4 or more answers before and 4 or more after on the same step; otherwise "too early to tell".
  - Status: Stiano accepted the content and order ("it's fine", 2026-12-20). **These three are still open.** Source: record, parent content discussion.

## Parent flows and components (thread "Map parent page components and flows", 2026-12-20)
Plan: handover/parent-experience/flows-and-components-plan-v1.md
- Does a WhatsApp reminder link skip the Who's learning door when the parent is already signed in? Our pick: yes, straight to that child (PIN if set), because the link already chose the child. The door stays first when the app icon is opened.
  - **Still open.**
- How does the parent act: A) action, then Together time, then the child's redo shows as proof; B) advice only, "did it happen" with no evidence; C) no action on the child page. Our pick: A, because feedback on what really happened doubles follow-through (PACT).
  - **Settled in practice (Stiano OK'd the walk-through plan, 2026-12-20 9:50):** "Do it now" = the parent asks aloud, the redo shows in the child's next lesson. Source: handoff-parent-stuck-walkthrough-2026-12-20.md.
- Remove the separate parent Progress and Tips pages? Our pick: yes, the focus step and the one action do their job.
  - **Still open.**
- Where does the 2 weeks / month / term choice live? Our pick: in the subject view, not on the child page, so the first screen has no control to learn. Alternative: on the child page too.
  - **Still open.** The pace track and period switch were removed from the home (2026-12-20) and the download is per subject.

## Parent visual direction (thread "Draw parent page visual directions", 2026-12-20)
- Which direction for the parent flow: A Receipt, B Step card or C Tries over time (review page Rdfn9TvGZ451YfgFJxXZQP)? Our pick: B, because it shows the step itself on the app's own card, not a tally.
  - **Still open as asked.** Later work builds on the paper step card (walk-through, report design B), so please confirm B.

## Parked (not now, decide later)
- Custom-drawn cards for each topic or lesson (Stiano, 2026-12-20): every topic or lesson gets its own drawn card, instead of generic details. Not a priority; pick up after the parent work.

## Parent home overview (thread "Design the parent home overview", 2026-12-20)
Renders: app-concepts/parent-home-overview/ (overview.png, home-paper-vs-dark.png)
- Stuck lesson on the home: white paper card or dark card? Our pick: dark, so the subjects overview is what the eye sees first (Stiano asked for the level first); paper stays inside the subject walk.
  - **Superseded:** the stuck card became the walk-through and the subjects sit in one raised tray (handoff-parent-stuck-walkthrough-2026-12-20.md).
- Lesson strip when a subject passes about 60 lessons a year: keep one tick per lesson, or group by topic? Our pick: one tick per lesson until it gets thin on small phones, then group by topic.
  - **Still open**, for the subject view only (the pace track left the home).
- Add "rounds this week" to the parent report? Answers already store round_number, so this is a read-only backend addition. Not built yet. Our pick: yes, needed for the pace line.
  - **Superseded:** the pace line and rounds were removed from the home (2026-12-20). Rounds and the last-practice gap are still needed as signals for the walk-through's Back and Unstuck moments, so the backend addition stays on the build list.

## Parent stuck-lesson walk-through (thread "Build the stuck-lesson walk-through", 2026-12-20)
Renders: app-concepts/parent-home-sentence-v2/walk-v1/
- The end screen says "Amani redoes it in the next lesson. You'll see how it went here." Showing the redo result on the parent side isn't built (the parent report has no "redo of a stuck question" signal yet). Build it, or change the line until it exists? Our pick: build it (read-only report addition from the stored answers), and keep the line.
  - **Still open.** Stiano OK'd the redo showing in the child's next lesson; the parent-side "how it went" is not confirmed.

## Parent downloadable report (thread "Design the downloadable parent report", 2026-12-20)
Review page: https://claude.ai/artifact/G4qPCCczEZojS1G8JgQ1g9 (Stiano picked B; one PDF per subject, from the subject's screen)
- Send the PDF to the parent's WhatsApp? Stiano wants it. Needs the WhatsApp Business API and the parent's consent (the report holds the child's data; Kenya Data Protection Act). Today WhatsApp sends reminders only. Our pick: yes, as an opt-in "Send to my WhatsApp" next to Download, once the WhatsApp sender is built.
  - **Still open.** Same thread settled: one PDF per subject, from the subject's screen (the earlier "whole report for all subjects" question is answered).
