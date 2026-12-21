# Handoff: build the agreed items (2026-12-20)

Stiano (2026-12-20 15:36): start a Sonnet thread to implement what is agreed, while the rest is still being discussed, and provide the DeepSeek prompt.

## Agreed in thread "Clear open decisions and missing screens" (sources in decisions-to-answer.md)
1. Parent login: passwords for now (item 1). Parent PIN guards the parent area (item 5).
2. The child sets their own PIN (item 2) and picks their own avatar on first login (item 3). Auth change: Stiano's answers are the OK; log every change in a handover note.
3. "Go back a step": build from target-go-back-a-step-2026-12-20.md ("Agreed" section). No mock-ups (Stiano).
4. No next lesson and Mastered reuse the approved finishing moment and forged card; Mastered = the card's level row reaching the top. Depends on the finishing-moments build (handoff-finishing-moments-build-2026-12-19.md).
5. Cards tab dropped for now. Open: the bottom bar becomes Home and Lessons only; ask Stiano before changing the bar.
6. Earlier answered items still on the build list: "Try again" after a miss (13), the "with and" wording in RATIO-8.01/8.02/8.03/8.05 templates, the stuck lesson title from toResponse for fix_gap (11), PinPad lock message to match the server (3 tries, then a growing wait).

## DeepSeek prompts to provide (item 6: DeepSeek)
- We do wrong-answer explainers (none exist in the lesson files yet).
- The missing per-step worked lines (~610 partial + ~84 empty question parts), checked against stored answers (app-redesign-record-2026-12-19-parked.md).
Write each as a prompt file in handover/ with a tight file scope; Stiano runs it; the thread reviews the result before committing.

## Not agreed yet (don't build)
Forgot ID (later, with the WhatsApp changes), WhatsApp messages (target-whatsapp-messages-2026-12-20.md), one PIN design (16), folding My progress and Recommendations (15), the parent items in screens-left-and-open-decisions-2026-12-20.md.
