# Screens not yet redesigned, and the decisions still open (2026-12-20)

Read only. Sources: app-screen-inventory-2026-12-18.md, app-redesign-record-2026-12-18.md, the parent handoffs of 19 and 20 Dec, decisions-to-answer.md (now marked item by item). Nothing designed.

## Already covered (so not on the list)
Onboarding, child joining, login (v2-01 to v2-19); lesson layout and the other lesson screen types (groups 1 and 2); learner home and Lessons list as decks, bottom bar Home / Lessons / Cards; round done, the earned card and deck complete (finishing moments, approved 19 Dec); parent home, child switcher (avatar row), the stuck-lesson walk-through, and the downloadable per-subject report (design B).

## Left to redesign, in a suggested order
Each group needs a written target (who, job, why now, success) agreed with Stiano before any drawing (rule 56).

1. ~~**Cards tab**~~ DROPPED for now (Stiano, 2026-12-20): cards live on their decks in Lessons. (inventory 12) The card itself is approved; the collection screen, empty state and what a tap on a card does are not drawn since the rejected pass.
2. **Rest of the learner finish moments** (B11). Stiano, 2026-12-20: unit complete = the approved deck complete; No next lesson and Mastered REUSE the approved finishing moment and forged card (Mastered = the card's level row reaching the top); only "go back a step" gets its own target (target-go-back-a-step-2026-12-20.md). Original note:: unit or section complete, mastered, no next lesson. Level rise was dropped. Also the "Let us go back a step" stop (drawn once in group 3, not reviewed).
3. PARKED (Stiano, 2026-12-20): all WhatsApp work comes later. **Parent WhatsApp messages** (C19 plus the entry message): the weekly message and the reminder for Together time, reminders only and no questions (Stiano, 19 Dec). The message a parent taps to arrive in the app is the entry point to the walk-through. Correction 2026-12-20: a sender exists on main (PR #65, backend/whatsapp/); see target-whatsapp-messages-2026-12-20.md.
4. **Parent side that is not the home** (C20 to C23): settings, plans and payment, who's learning and adding a second child, and the one PIN design. The "Who's learning" door was approved in concept, but profiles, parent PIN and add-child were not redrawn after the rejected pass.
5. **Shared phone and subscription** (B15, B16): "Still there?", "Not me" behind the learner's picture, and the plan-ended screen.
6. **Shared states** (D24 to D27): loading, errors and offline, empty states. Drawn once, reused.
7. **Learner My progress and Recommendations** (B13, B14): only if decision 15 says they stay separate; otherwise they fold into Home, Lessons and Cards and need no screen.
8. **Website pages** (E28 to E30): a separate track under rule 13, handed to its own thread (handoff-website-pages-2026-12-18.md). Status not checked here.
9. **Parked**: Wrapped (in-app story) and per-topic custom cards.

## Decisions still open, grouped (our pick in brackets)
**A. Login and child accounts (touches auth, needs Stiano's OK)**
- Parent login: WhatsApp code with a parent PIN (A), password, or SMS code. [A]
- Does the child set their own PIN and pick their own avatar? [yes to both]
- Is a parent PIN used on a shared phone? [yes]
- Build "Forgot ID" to the parent's WhatsApp? [yes, after the sender]

**B. WhatsApp sender (one decision behind five items)** (correction 2026-12-20: the sender exists on main since PR #65; the decision is which new messages to add on it)
- Build the sender with consent: Forgot ID, Together-time reminders, the weekly message, the PDF to WhatsApp. Check first whether ReaWap allows sends outside the 24-hour window. [yes, opt-in]

**C. Learner screens**
- Fold My progress and Recommendations into Home, Lessons and Cards? [yes]
- One PIN design (dots plus keypad) for every PIN screen, and fix the lock message to the server's 3 tries then a growing wait? [yes]

**D. Parent**
- Which step leads as "focus now": the one blocking the next lesson, or stuck longest? [blocking]
- How the first report is explained: guided first report in the app, with a call where possible. [guided]
- Minimum for "getting better": 4+ answers before and after on the same step, else "too early to tell". [yes]
- Reminder link skips "Who's learning" when already signed in. [yes, PIN if set]
- Remove the separate parent Progress and Tips pages. [yes]
- Where the 2 weeks / month / term choice lives: in the subject view. [subject view]
- Confirm the paper step card (B) as the visual direction. [B]
- Subject view lesson strip past about 60 lessons: one tick per lesson, then group by topic. [as written]
- Parent-side "how the redo went" after a stuck lesson: build it, or change the line until it exists. [build]
- Wrapped share card contents. Parked.
