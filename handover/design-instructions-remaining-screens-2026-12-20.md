# Design instructions: remaining app screens (2026-12-20)

Stiano (2026-12-20 15:37, 15:38): no mock-ups. This thread writes how each screen is designed, the build thread builds it, and he reviews every screen on localhost. Doubts go to the coordinator. Facts below were checked in the code on main (file:line).

Read with: app-redesign-record-2026-12-18.md (round 5, finishing moments), handoff-build-agreed-items-2026-12-20.md, decisions-to-answer.md.

## 0. The system every screen uses (fixed constants, rule 76)
- Background on every static screen, learner and parent: `radial-gradient(120% 70% at 20% 0%, #2A2540 0%, #18151F 55%, #100E16 100%)`, text #F3F2F7, secondary text #B9B6C6 (app-concepts/src/c1.py:4, 8).
- Type: headings Encode Sans 600, 28px/1.15, letter-spacing -0.02em, centred (rule 40); body Lexend 16px/1.5; explainer notes Shantell Sans, anchored to their target with a small arrow that points at it (rule 41). Body text never under 14px on phones.
- Main button: one per screen, fixed at the bottom, 58px tall, fully rounded, green gradient #14D466 to #04AE4D with ink #14111F text (c1.py:10-11). The arrow chip only on forward actions. Second action: ghost text button (c1.py:14). Outline button for a third (c1.py:15).
- Colour meaning: green = main action and right; yellow #FFC81E = look here, and warnings; ink #14111F = structure. **No red anywhere**, including the expired-plan banner (today red, SubscriptionBanner.tsx:66-75) and errors: use yellow.
- No boxes inside boxes, no floating white cards for settings rows (rule 38, 25). White paper (#FFFFFF to #F7F6F2) only for things that are paper in our language: the lesson question card and the earned card.
- One PIN design everywhere: 4 dots plus a number keypad (LoginPinPad.tsx is the base). PinPad.tsx (4 boxes) is retired.
- Test at 390x844 and 360x800 first, then laptop (rule 24). Every screen: what the eye sees 1st, 2nd, 3rd matches what matters most (rule 3).

## 1. Parent login (/login/parent, LoginParent.tsx:64-83)
- Decided: passwords for now. Today: email and password form. Becomes: the same two fields on the dark stage, heading "Welcome back", fields as 56px dark fields (#221F2C, 1.5px #4a4659 line, green line on focus), main button "Sign in" fixed at the bottom, "Forgot password" as ghost text. Error text yellow, under the field it belongs to.

## 2. Who's learning (/profiles, ProfilePicker.tsx)
- Keep the approved door: big avatars with names under, the parent's initial far right (handoff-parent-home-redesign-2026-12-20.md, Facts). Today: tiles with chips. Becomes: avatars on the stage, no tiles; "Parent area" is the parent's initial, not a chip (318-322).
- Locked child (268-272): avatar dimmed, a small lock badge, and under the name the server's real wait ("Try again in 2 minutes"), not "Locked".
- Plan ended (259, 330-340): avatars dimmed, one yellow line above them "Your family plan has ended", main button "Renew plan". Tapping a child still goes to /subscription-required.
- Add a child: a dashed-outline avatar "+ Add child" in the row, not a tile.

## 3. PIN (learner PIN, parent PIN, PIN setup, add-child check)
- One component, 4 dots and keypad (see 0). Heading says whose PIN ("Amani's PIN", "Parent PIN", "Choose your PIN"); the avatar sits above the dots.
- Messages must match the server (profileService.js:18-29): 3 free tries, then a wait of 30 s that doubles up to 15 min. After a miss: "That's not it. 2 tries left." When waiting: "Wait 30 seconds, then try again", counting down. Remove PinPad.tsx:23 ("5 ... 15 minutes").
- Learner "Forgot?": "Ask your parent to reset your PIN." stays (LoginPinPad.tsx:130).

## 4. Adding a child (LearnerWizard.tsx) and first login
- Decided: the child sets their own PIN and picks their own avatar. Today the parent sets the learner PIN (lpin step, 309-315) and picks the avatar on confirm (394-405). Becomes: the parent does name, Gradia ID (optional), grade, consent; the child sets the PIN and picks the avatar on their first login (reuse the approved child-joining screens v2-13 to v2-15). Auth change: log it in a handover note.
- One thing per step, heading centred, main button at the bottom, a thin progress bar at the top (same as the lesson).

## 5. Parent settings (ParentSettings.tsx)
- Today: a left rail of 5 sections with tiles and panels (232-238). Becomes on a phone: one list page, sections as plain groups with a small grey label (Children, Parent PIN, Plan, Account), rows on the stage separated by 1px lines, no cards. Each row opens its own short screen (rule 71). WhatsApp section: hide for now (WhatsApp is parked, Stiano 2026-12-20); keep the code.
- Children rows: avatar, name, "Grade 8". Tap opens the child's screen: Edit name and grade, Reset PIN, Gradia ID with a copy button, and "Remove child" as the last row in yellow text, confirmed by the parent PIN (686-732).
- Account: Log out, Delete account (password confirm, 753-786) as the last row, yellow.

## 6. Plans and payment (/parent/plans, Plans.tsx)
- Prices come from the API (44); never hard-code. Today: cards per plan with "Best value". Becomes: plans as large selectable rows on the stage (price big in Encode 600, period under it), the chosen one with a green ring; "Best value" as a small yellow note anchored to its row. Main button "Pay KSh X with M-Pesa".
- After pay (67-108): full screen "Check your phone", the M-Pesa prompt drawn as a phone with a pulsing (once, not looping) notification, and the real outcomes: confirmed (a short celebration is allowed here), cancelled, timeout, failed (yellow, with "Try again").
- Banner (SubscriptionBanner.tsx): one thin strip at the top of parent screens, yellow for grace and expired (no red), ink for "no plan" and "renew early"; one tap target to /parent/plans.

## 7. Plan ended, learner side (/subscription-required)
- The learner's avatar, centred, heading "Your lessons are paused", one line "Ask your parent to renew the plan." No button that the child can't use; "Back" as ghost. Nothing that blames.

## 8. Shared phone (SharedPhoneGuard.tsx, NotMeSheet.tsx)
- "Still there?": the learner's avatar with the countdown as a ring around it (agreed in groups 3 to 7), main button "I'm here", ghost "Not me".
- "Not me" sits behind the learner's picture (decision 10). The sheet: dark bottom sheet, the other family avatars to pick from.

## 9. Go back a step
- Build exactly from target-go-back-a-step-2026-12-20.md, "Agreed". No mock-ups.

## 10. No next lesson, Mastered
- Reuse the approved finishing moment and forged card (handoff-build-agreed-items-2026-12-20.md, item 4).

## 11. Shared states (States.tsx, NotFound.tsx)
- Loading: the logo mark on the stage; after 3 s a line "Still loading..." (no spinner wall). Lesson loading: a skeleton of the question card and sheet in their real places.
- Errors (page didn't load, report failed, signed out): a centred line saying what happened and one main button that fixes it ("Try again", "Sign in"). Yellow, never red.
- Offline: a thin yellow strip "You're offline. Your answers are saved." and "Back online" in green for 2 s. Check that the save claim is true in the code before using it; if not, say only "You're offline."
- Empty (no progress, no tips, all done): one Shantell note anchored to where the content will appear, and the next action as the main button.
- 404: the app's 404 on the stage, not full green; the website keeps its own.

## 12. Learner My progress and Recommendations, bottom bar
- Not decided (decision 15). For now, restyle them in this system without removing them. Cards tab is dropped (Stiano 2026-12-20): ask the coordinator whether the bar becomes Home and Lessons, before changing it.

## Taken on our pick (Stiano can change on localhost)
- One PIN design (decision 16), no red anywhere, WhatsApp section hidden in settings, settings as one list with short sub-screens, Plans as rows.
