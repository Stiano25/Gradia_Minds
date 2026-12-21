**PARKED (Stiano, 2026-12-20 15:36): stop all WhatsApp designs and info; it comes later.** Pick up from here when WhatsApp work starts.

# Target: WhatsApp messages to parents (2026-12-20, draft)

## What exists today (checked on main, backend/whatsapp/, PR #65 merged 18 Dec)
- Sender: ReaWap client with a queue, retries, a parent opt-in flag, START/STOP replies to opt in or out, and content redacted after 90 days.
- Messages sent automatically (schedulerService.js):
  - Every Monday: "Your weekly Gradia Minds family learning report and suggested practice are ready. Sign in to view them securely: <link>/parent".
  - Subscription: ends in 3 days, ends tomorrow, ended (each links to /parent/plans).
- Admin can send a one-off message (admin WhatsApp page).
- Not built: Together-time reminder, Forgot ID, sending the PDF, any message tied to what the child actually did.
- All messages are plain text. Checked in ReaWap's docs (reawap.com/docs, 2026-12-20): ReaWap is not the official WhatsApp Business API. It links an ordinary WhatsApp number as a linked device (QR scan) and sends from it at human pacing. So there is no 24-hour window and no templates: plain text can go at any time. It can also send documents (a public https mediaUrl).
- Risk: because it runs on an ordinary number, the number can be restricted by WhatsApp (ReaWap's own docs list a "banned" status). Sending to many parents at once raises that risk. Worth a decision before scaling up: stay on ReaWap for the pilot, or move to the official API later.

## Target
- Who: a busy parent, often not tech-savvy, reading on WhatsApp between other messages.
- Job: get the parent to open the app at the right moment, already knowing why (one fact about their child), and land them straight on that child. Reminders only; WhatsApp asks no questions (Stiano, 19 Dec).
- Why now: WhatsApp is the parent's way in; today's weekly message gives no reason to tap and says "weekly", though parents don't think weekly (19 Dec research).
- Success: the parent taps and reaches the child's page; on Together-time days the parent sits with the child at the time they picked. No real data yet (pilot paused).

## Messages in scope
1. Entry message: the message that brings the parent in (replaces today's Monday weekly line).
2. Together-time reminder at the time the parent picked.
3. Forgot ID (decided: build later, with the WhatsApp changes).
5. The PDF to WhatsApp: possible as a document, but it needs a public link to a file holding the child's data; needs a private, short-lived link and the parent's consent.
4. Subscription reminders: already exist; copy check only.

## Open for Stiano
- When does the entry message go: on a fixed day, or when something worth telling happens (child stuck, child improved, no practice for N days)? Our pick: when something happens, with at most one a week, because a line with a real reason gets tapped.
- Does the message name the child and the one fact (e.g. the stuck lesson)? Our pick: first name and the lesson title only, no score or weak-spot wording, because WhatsApp previews show on a lock screen.
- Does the link skip "Who's learning" when signed in? Our pick: yes, straight to that child (already in decisions-to-answer.md).
