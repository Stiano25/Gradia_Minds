# Handoff: UI redesign (feat/ui-redesign), 2026-12-04

Branch feat/ui-redesign (from fix/profiles-page). Not merged, not deployed. Build + tsc pass.

## Done (all in the new Gradia language, benchmark = learner home)
- Login + signup (green stage + white form, phone shelf band)
- Learner home + frame (shelf band, avatar top-left, free-standing menu, greeting bubble, lesson card, Sunny practice card, states). Practice question is a client-side placeholder (no quick-round endpoint). PinPad fly target moved to the real avatar spot.
- Lesson player: intro band, mint dotted stage on Show me screens, green celebration sheet for right answers, warm sheet for wrong, paper question panel, handwritten numbers in Lexend, marks kept clear of numbers.
- Parent: shell, dashboard, settings, plans (layered depth pass done).
- Learner pages: lessons catalog, badges, progress, recommendations, learning-style popup, subscription-required, 404, toasts, skeletons, app fallback.
- Screenshots: handover/ui-redesign/screens/ (capture script: handover/ui-redesign/capture.mjs, Edge over CDP, logs in with handover/test-learner.txt which is NOT committed).
- Frank file edits are logged in handover/changes-to-frank-code.md (section "UI redesign").

## Open / not verified
- Badges: backend GET /learner/path took ~89 s for the test learner, so the page shows an error with Try again after 20 s. Needs a backend fix (Frank's area), not changed.
- Not seen in a browser: answer screens (keypad, choices, rounds, feedback sheets, summary), the wrong-answer sheet, notes/arrows placement on tap screens, popup, Learn path (grades 1-6), parent modals, learner phone for badges/recs.
- Home: half-done state shows 0 pieces for grades 7-9 (no progress data). Lesson picture on the card is generic. Welcome plays on every Home visit.
- Landing page "/" and admin pages untouched. Phosphor still used in admin and a few leftovers.
- Edge leftover processes make capture login flaky: run one capture at a time with CAPTURE_PORT set.

## Update (answer screens checked)
- Dev-only preview page /dev/player-preview (DEV builds only, fake data, no API): ?s=right|right3|wrong-lead|wrong-plain|answer-typed|choices|round|summary|summary-ask|notes|show|popup. Screenshots pv-*-laptop/phone.png in handover/ui-redesign/screens/. Fixed from it: flat sheets now rounded with depth, rings clear of digits (12px), highlight covers whole digit, notes avoid text.
- Still unchecked: Learn path for grades 1-6 (needs a grade 1-6 account), the real wrong-answer flow end to end, no "selected" tile style for choices.
- Backend GET /learner/path takes ~89 s for the test learner (Frank's area, untouched). Badges shows an error with Try again after 20 s. For Stiano/Frank to look at.
