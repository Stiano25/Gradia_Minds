# Parent page: user flows and components, plan v1 (Dec 20)

A plan for Stiano's OK. Nothing drawn, no code changed. Built on the content and order Stiano accepted (handoff-parent-flow-and-components-2026-12-20.md).

How to read it: **[R]** = researched, with the source in section 2. **[I]** = our reasoning, not tested. **[C]** = checked in our code.

---

## 1. Target (rule 56)

- **Who:** a parent of a Grade 7 to 9 child, from the best case (fluent, numerate, busy) to the worst case (low literacy, weak English, may have the child read the screen aloud).
- **Job:** leave the app able to say "my child struggles with X, probably because Y, and is (or isn't) improving", and do one thing about it.
- **Why now:** the content and its order are agreed. Without agreed flows, the next drawing round would invent its own steps, which is how rounds 1 to 3 became restyles.
- **Success:** a parent gets the sentence on the first screen with no scroll, sees the mistake in one tap, and can act in at most two more taps. Later, the action shows up as the child's own progress on that step (the loop closes).

## 2. What the research says that shapes the flows

1. **Parents rarely go looking; information has to come to them.** Only 25% of families ever logged into a school parent portal, about 8% weekly; pushing information to parents had about twice the effect of a portal (Bergman 2017, J-PAL). Kraft: opt-in portals "produce very low engagement". [R] So the WhatsApp reminder is the real front door, and the link must land on the content, not on a generic home (AppsFlyer on deep links: landing on a generic screen breaks the journey). [R]
2. **Asking "when?" makes people do it.** Plan-making prompts (write down a day and time) raised flu shots from 33% to 37%, and to 38% vs 30% where there was one clinic day; they made voting calls twice as effective; adding a plan prompt to a reminder adds nearly as much as the reminder itself (Rogers et al., Behavioral Science & Policy). [R] This backs Stiano's Together picker ("Set Saturday, 4 pm") directly.
3. **Goal, reminder, then feedback on what actually happened, doubles follow-through.** PACT: parents who set a goal, got reminders and weekly feedback on their real reading time doubled it; the most present-biased parents gained most (Mayer, Kalil et al., UChicago). [R] So Together time needs a visible result afterwards, not only a reminder.
4. **Small, concrete steps beat information.** Ready4K/Tips by Text sent one fact, one tip, one "growth" message a week; parents did more at home, and children below the median gained most. The authors' reason: parents are overwhelmed by choices; one small specific task lowers the load (Stanford). [R] So one action, never a list.
5. **Specific and actionable, in one line.** Weekly one-line teacher messages cut course failure by 41%; improvement messages beat praise (Kraft & Rogers). [R]
6. **Phones are shared and data costs money.** 62% of Kenyans aware of mobile internet can't use it because of data cost; 12% of women say a husband's presence limits their use; 15% of English-content users sometimes don't understand it (GSMA Kenya 2024). [R] So: few screens, light pages, a parent PIN on a shared phone, numbers over sentences.
7. **Bottom sheets suit short, related detail; never stack them; always a close button and the Back gesture** (NN/g, Bottom sheets). Long or complex content belongs on its own page. [R]
8. **Switching between children:** Google Family Link's redesign uses a swipe between child profiles with one tap into that child (Android Authority, 2025). [R] Ours already has the approved avatar row.
9. From the earlier report (reports/Parent reports for low literacy.md): menus with levels failed 56 of 90 low-literacy users; scrollbars 48 of 90; text-heavy screens 0% completion; numbers and the child's own work survive. [R]

## 3. The three parents we test every flow against

- **Best:** fluent, numerate, opens the link on a matatu, wants the gist in 5 seconds.
- **Middle:** tired, reads the start of lines, moderate numeracy.
- **Worst:** low literacy and weak English; may hand the phone to the child to read. The child may skip the bad part.

Each flow below ends with how it holds for all three.

---

## 4. The flows

The map, at most two levels deep (rule 71, NN/g):

```
WhatsApp reminder ─┐
App icon ──> Who's learning (door) ──> Child page ──tap──> The mistake (sheet)
                                           │  ├──tap──> Subject view (same shape) ──tap──> step (sheet)
                                           │  ├──tap──> Together time picker (sheet)
                                           │  └──avatar row──> other child's page
                                           └──J──> Settings (unchanged in this plan)
```

### F1. Getting in

Steps: reminder arrives → parent taps the link → (PIN if set) → child page, already on the focus item.

| Component | Today | Becomes | Because |
|---|---|---|---|
| WhatsApp message | Daily 08:00 job, Monday report link to the generic home [C: handoff Dec 19] | One message when there is something new for a child: the child's name, the step in a few words, one link. Plus the Together reminder. No questions (Stiano). | Information has to come to the parent [R 1]; one item, not a digest [R 4]. |
| Link target | /parent, all children stacked | That child's page, scrolled to nothing: the focus item is already on top. | Landing on the content keeps the journey [R 1]. |
| Who's learning door | First screen after login (approved, keep) | Unchanged when the parent opens the app icon. **Open question:** does a reminder link skip the door and go straight to the child? Our pick: yes, when already signed in, with the PIN if set. | The door is a choice screen; the link has already made the choice. Touches an approved element, so Stiano decides. |
| Parent PIN | Exists in Settings [C] | Asked only on entry to the parent area if the parent turned it on (decision 5). | Shared phones [R 6]. |

Best: two taps. Middle: same. Worst: the link carries the child's name and avatar, so the right child is obvious without reading [I].

### F2. Knowing (the child page, first screen, no scroll)

What the eye sees: 1st the focus line, 2nd the progress mark beside it, 3rd the one action. Then one line per subject.

| Component | Today | Becomes | Because |
|---|---|---|---|
| Header | Title band, EN/SW toggle, Print [C] | The approved avatar row (children + parent's J). The selected child is larger. No title, no Print. | The avatar already says whose page it is (rule 19 spirit). Print is a desktop habit; PDF reports are parked with Wrapped. |
| Effort | 7 day dots, "Practised X of Y days" [C] (day balls rejected) | One small line under the avatar: "Last practised Tuesday". | Effort matters, but the dots were rejected; a date needs no counting [I]. |
| **Focus now** | Up to 3 family status rows, "likely gap" [C] | One fixed-shape line: subject · topic · the step · count now · count before · label. Example shape: "Maths · Fractions · order of steps · 3 of 5 right · last week 1 of 5 · Getting better". | Agreed content. Fixed shape works like an M-Pesa receipt, readable by pattern [R 9]. |
| Progress mark | none | Two small rows of 5 marks (before / now) beside the counts, filled = right. With the word label always beside it, never colour alone. | Numbers survive low literacy; colour alone fails 2 to 3% [R 9]. |
| Three honest states | likely_gap / on_track / not_enough_data per family [C] | Per step: Getting better / Still stuck (with "re-teach next") / Too early to tell (under the minimum, see decisions). | Agreed. |
| "See the mistake" | none | One button on the focus line, opens F3. | Agreed: real work one tap down. |
| Strength | Topic rows "on track" | One line beside the progress, not above: the step the child does well now. | Agreed: beside, not before (good news buries bad). |
| **One action** | "We did it / Not yet" action card [C] | One line any parent can do, e.g. "Ask them to redo this in front of you", with a button that opens Together time (F5). | One small concrete task [R 4, 5]; any parent can witness [low-literacy report]. |
| Subject lines | none (Maths hardcoded) [C] | One line per subject below the focus, same shape. Subjects with no issue fold into one "on track" line. Only Maths exists, so only Maths shows. | Grows to many subjects without cards (Stiano); no "coming soon" promise (rule 21). |

Best: reads the line, done in 5 s. Middle: reads "Fractions · Getting better" and the marks. Worst: the marks and the counts get through even if the child reads aloud selectively [I].

### F3. Seeing the mistake (one tap down, a sheet)

| Component | Today | Becomes | Because |
|---|---|---|---|
| Mistake sheet | none | A bottom sheet over the child page: the real question as the child saw it, the child's answer, the correct working beside it with the step that went wrong marked, and the mistake in one plain line. Close X and Back both work. | Short, related detail that keeps the page behind it [R 7]. |
| What "the child's real work" can be | — | The stored question text and the child's typed answer [C: learner_node_answers has question_prompt, typed_answer, mistake_id, failing_step_id, and the player sends both ids, useLessonPlayer.ts:734-735]. We do **not** store the child's working lines, so the marked line is drawn from the diagnosed mistake, not from the child's handwriting. | Honest about the data. Stiano should know "their work" means their answer plus our diagnosis. |
| Before / now | — | Under the work: "First time: 7/8" and "Latest: 1 1/24" when both exist. | Shows improvement on the same step [agreed]. |

No second sheet from here (never stack sheets [R 7]).

### F4. Other subjects and topics (one tap down, a page)

| Component | Today | Becomes | Because |
|---|---|---|---|
| Subject view | Progress page: 3 stats, topic cards, "worth practising", score chart (shared with learners) [C] | A page with the **same shape** as the child page: focus step for this subject, then one line per strand in words (topic names checked against KICD). Tapping a strand line opens that strand's step in a sheet like F3. | Same shape = learned once [R 9]; strands one tap down (agreed); counts and charts removed (rule 70). |
| "Worth practising" and Tips pages | Separate pages in the nav [C] | Removed; their job is done by the one action and the focus step. | Every element earns its place (rule 1). |

### F5. Acting: Together time, closing the loop

This is where the action and Stiano's Together time become one flow.

1. Parent taps the action ("Ask them to redo this in front of you").
2. Sheet: "When are you free to sit with Amani this week?" Day, then time, then "Set Saturday, 4 pm" (all approved, keep the micro-interactions).
3. WhatsApp at that time: the reminder and a short look at the step (no questions).
4. The child redoes the step **on the child's own login**, with the parent watching (Dec 5 note). Nothing is tracked on the parent's phone (Stiano's doubt about that is respected).
5. Next time the parent opens the page: a result card on top, once.
   - If the child answered that step in the slot window: "Saturday 4:12 pm: 2 of 3 right on order of steps", then the single question "Were you there?" Yes / Not this time.
   - If nothing was answered: "Did Saturday happen?" Yes / No; on No, four picture chips for what got in the way (no typing), and "Pick another time".
6. The focus line updates its counts from those answers.

| Component | Today | Becomes | Because |
|---|---|---|---|
| Action card | "We did it / Not yet" buttons, per week [C] | The action line plus the Together button (above). | One task with a plan prompt [R 2]. |
| Together picker | Approved design | Kept exactly; opened from the action, so the time is tied to a step. | Plan-making with a reason [R 2]. |
| Result card | none | Steps 5 above. Shown once, then gone. | Feedback on what actually happened doubles follow-through [R 3]; the reply is our feedback channel (Stiano). |

Best: sees proof the session worked. Middle: one tap. Worst: no typing anywhere; the child's redo is the evidence, and a child cannot fake redoing the step [I].

**Data check [C/I]:** answered_at and failing_step_id are stored per answer, so "answers on that step in the slot window" is possible. Counting "3 of 5 right on a step" needs each question mapped to the steps it tests, because a right answer stores no step. That mapping is to be verified in the build.

### F6. Switching children

| Component | Today | Becomes | Because |
|---|---|---|---|
| Switcher | Home stacks all children; Progress and Tips use a picker [C] | Tap an avatar in the row, or swipe the page sideways; each child's page has the same first screen. A small yellow ring on an avatar means "something new here". | Family Link's pattern [R 8]; yellow = look here (rule 8); each child keeps a full first screen (decision 17). |

### F7. Over time (2 weeks, a month, a term)

Stiano asked for reports over 2 weeks, a month or a term (rule 68). This plan keeps that, but moves the choice off the first screen.

| Component | Today | Becomes | Because |
|---|---|---|---|
| Report period | Fixed Monday to Sunday week only [C] | **Child page: no switch.** Each step compares the child with their own earlier tries on that step, with plain dates ("in November", "this week"). | The first screen answers "is my child okay" without a control to learn [R 9]; a fixed week hides a step not practised this week [I]. |
| Period choice | none | **Subject view: three plain choices, "2 weeks · Month · Term".** Choosing one changes the "before" in every line: e.g. "Term: Fractions · order of steps · start of term 1 of 5 · now 4 of 5 · Getting better", plus which steps moved from stuck to getting better in that period. | Gives the month and term view Stiano asked for, one tap down, in the same fixed line shape [I]. |
| Step history | none | Inside a step's sheet, each try in order with month labels, so a parent sees one step across the whole term. | Depth over time, not counts (rule 70). |
| Wrapped | Parked | Stays parked; the views above do not depend on it. | |

### F8. Special states

- **New child, no answers yet:** the child page shows "Too early to tell" and one action: "Let them finish their first lesson". No empty charts.
- **Everything on track:** the focus line becomes the strongest recent step, labelled as such; Together still offered.
- **Not practising:** "Last practised 9 days ago" moves into the focus spot, with Together as the action.
- **First report (open decision):** if the guided option is chosen, the same page shows its three parts one at a time with an anchored explainer note (the app's note font, arrow pointing at the part). No separate tour screens.

### Kept as they are (not part of this plan)

Settings, Plans and payments, add a child, consent. The top nav "Home, Progress, Tips, Settings" goes, since there is no parent bottom bar (agreed); Settings is behind J.

---

## 5. Approaches (brainstorming skill: pick one before drawing)

The structure is mostly settled. The real choice left is how the parent acts:

- **A. Act and check (our pick):** action → Together time → child's redo shows up as proof (F5). Closes the loop on the parent's own feedback. Needs the step-window query.
- **B. Advice only:** action line plus Together as a separate entry; "did it happen" asked with no evidence. Simpler to build, but gives the parent nothing to see afterwards [R 3].
- **C. Report first, act later:** no action on the child page; Together lives in its own place. Fewest elements, but breaks the agreed order ("one action any parent can do").

## 6. Build needs this creates (nothing built)

- Parent report endpoint returns steps, mistakes and counts (today only families, practiceDays, action: parentWeeklyReportService.js:254-262).
- Question-to-step mapping for counts on a step.
- WhatsApp: per-child "something new" message, timed Together reminder (24-hour window check with ReaWap still open).
- Deep link from WhatsApp to a child page.

## 7. New decisions for Stiano (to add to decisions-to-answer.md)

1. Does a reminder link skip the Who's learning door when the parent is signed in? Our pick: yes.
2. Approach A, B or C for acting (section 5)? Our pick: A.
3. Remove the separate Progress and Tips pages for parents? Our pick: yes.
4. Where the 2 weeks, month and term choice lives. This differs from your ask for those periods on the report: our pick keeps them, but in the subject view, not on the child page, because the first screen should answer "is my child okay" with no control to learn. On the child page each step compares with the child's own past. Alternative: the switch on the child page too.

## Sources

- Bergman 2017, Nudging technology use: https://www.povertyactionlab.org/sites/default/files/publications/Nudging-Technology-Use_Bergman_2017.pdf
- Kraft 2017, Engaging parents: https://scholar.harvard.edu/sites/scholar.harvard.edu/files/mkraft/files/kraft_2017_engaging_parents_through_better_communication_systems_el.pdf
- Rogers et al., Beyond good intentions: https://behavioralpolicy.org/wp-content/uploads/2017/05/BSP_vol1is2_-Rogers.pdf
- PACT (Mayer, Kalil et al.): https://news.uchicago.edu/story/texts-and-tablets-more-double-time-parents-spend-reading-kids
- Tips by Text / Ready4K: https://tipsbytext.stanford.edu/sites/g/files/sbiybj27996/files/media/file/tbt_one_step_at_time.pdf
- GSMA, Smartphone adoption in Kenya 2024: https://www.gsma.com/about-us/regions/sub-saharan-africa/wp-content/uploads/2024/10/SmartphoneAdoption_Kenya_v2.pdf
- NN/g, Bottom sheets: https://www.nngroup.com/articles/bottom-sheet/
- Family Link redesign: https://www.androidauthority.com/google-family-link-redesign-new-features-3525439/
- AppsFlyer, WhatsApp deep links: https://www.appsflyer.com/blog/deep-linking/whatsapp-deep-link/
- IXL Analytics guide for parents (Trouble Spots shows the exact missed questions): https://uk.ixl.com/materials/Analytics_Guide_for_Parents.pdf
- Earlier low-literacy report: handover/parent-experience/reports/Parent reports for low literacy.md
