# Getting from payment back to the lessons (branch fix/after-payment-path, 23 Dec 2026)

Frontend navigation only. No payment, trial, login, backend or database code changed.
Based on feat/app-redesign-review 2d67e008 plus fix/buttons-and-overlaps e0736c53.

| File | What changed | Why |
|---|---|---|
| pages/parent/Plans.tsx (success screen only) | Hand the phone to the child, or pick a child; "Stay in parent area"; `?paid=1` keeps the screen on refresh if the server says access is active | The only button led to Settings, which has no way to a child |
| pages/parent/home/useHandPhone.ts (new) | Opens the chosen child's PIN pad | Shared by the success screen and parent home |
| pages/profiles/ProfilePicker.tsx | Ends the parent session when opened by "hand the phone" | Ending it on a parent screen loses the chosen child |
| pages/parent/ParentHome.tsx, styles/parent-home.css | "<name>'s lessons" link on the line above the main button | Parent home had no way to a child |
| pages/learner/SubscriptionRequired.tsx | Reads the status on open and on return (30 s minimum gap); shows "Back to my lessons" | The paused screen never noticed a payment |
| styles/parent-settings.css | Child picker on the success screen | |

Parents get back to their area with the parent PIN (no full sign-in).

Found, not changed: in the learner's "Not me" sheet, picking a brother or sister lands on "Who's learning?" instead of their PIN pad (same cause as above, components/layout/LearnerFrame.tsx handlePick).

Left for the payment developer: a refresh while "Check your phone" is showing forgets the payment check.
