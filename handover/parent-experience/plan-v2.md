# Parent experience: plan v2 before drawing (2026-12-19)

Changes from target-v1, after Stiano's answers (Dec 19, 11:48):
- **Together time is Stiano's idea, not plan-v1's.** The parent picks the day and time they're free. We remind them on WhatsApp to sit and work with the child. Afterwards the parent tells us: did it happen, and what got in the way. That answer is our feedback channel. Plan-v1's briefing, passing the phone and the note on the child's card are not agreed. What happens during the session is on a card waiting for Stiano.
- **Who's learning stays first** after parent login. It gets redesigned so the parent's way in is obvious. Today it's a small grey word "Parent" in the corner (v2-16).
- **Bottom bar: none on the parent side** (my call after research, as Stiano asked).
  - Material says a bottom bar is for 3 to 5 destinations of similar importance, used from anywhere. Below 3, don't use one, and settings don't belong in it (m1.material.io/components/bottom-navigation; Smashing, "Golden rules of bottom navigation"). RESEARCH.
  - The parent side has one real place (a child's week). Together time belongs to that child, and settings are rare. CHECKED: the weekly WhatsApp message links straight to /parent (schedulerService.js:126-135), so most visits start from a link, not a tab. Parents usually arrive once a week to one page. INFERRED.
  - So: one child page, the child row on top to switch, Together time inside it, and settings behind the parent's own picture.

## What WhatsApp can do today (CHECKED, backend/whatsapp/)
- Exists: a ReaWap plain-text sender, opt-in (default off), a daily 08:00 job that sends a Monday report link and plan reminders, and an inbound webhook that only reads STOP/START.
- Missing for Together time (build items):
  - a day and time the parent chooses;
  - a reminder message at that time (the job runs once a day at 08:00, so the slot needs its own schedule);
  - storing what the parent replies (today replies are ignored);
  - a privacy line for storing those replies.
- To verify before building: whether WhatsApp's rules allow a business to send free text outside the 24-hour reply window through ReaWap, or need an approved template.

## Three whole-experience concepts (genuinely different structures, rule 66)
Each covers: Who's learning (parent entry), the parent home and child page, switching children, the subject layer, Together time (set the slot, the WhatsApp reminder, the "how did it go" reply), and settings. Phone first.

- **A "Your corner"** (a dashboard per child)
  - Who's learning: children big. The parent gets their own door at the bottom, with a lock and "Your corner", clearly not a child.
  - Inside: the child row on top, then that child's week (days, the one stuck lesson by name, cards earned), and their Together slot.
- **B "The family week"** (centred on time)
  - Who's learning: the children, plus the week strip as the parent's way in.
  - Inside: one shared Mon to Sun for the whole family. Each child's practice days sit on it, and the parent places Together time on a real day by tapping it. Tap a child to open them.
  - The calendar is the product: it answers "when are we free".
- **C "Talk with Gradia"** (centred on conversation)
  - The parent side reads like one chat with Gradia, mirroring WhatsApp. The week arrives as short messages with the real cards. Setting the slot and "How did Together time go?" are quick replies in the same thread.
  - The app and WhatsApp become one experience, and feedback is natural.
  - It reuses the approved avatar chat from round 3.
  - Who's learning: the parent door shows "1 new from Gradia".

## Objections and risks to settle before drawing
1. Who's learning is seen by every child. Showing practice rings or progress there exposes siblings to each other. I'd keep progress off that screen and show it only behind the parent door. GUESS on how families feel; no data.
2. Concept C risks boxing everything as bubbles (rule 38). It must keep the cards and week as real objects, not text bubbles.
3. Stored parent replies are new personal data: consent wording. That's critical-adjacent, so design only.

## Pending
- Stiano's card: what parent and child do in the session (sit beside the lesson, the child teaches, or the parent chooses).
