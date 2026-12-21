# Every screen: inventory for the redesign (2026-12-18)

Sources checked: frontend/src/App.tsx routes (main, 49ced79), the screen sheets from the thread "Find why designs are inconsistent" (screen-sheet/, review page https://claude.ai/artifact/P7mEf32EZS4yd2z1AfpTks), app-concepts/ rounds 1 to 5, and the redesign record.

Status: DONE = drawn and agreed. TO DO = not yet designed in the concept 1 direction. "Drawn r2" = drawn in round 2 but not reviewed in the round 5 style.

## A. Done
1. Parent onboarding: child's name, grade, subject, lesson pick, sample lesson the parent finishes, what you just saw, WhatsApp number, code, Gradia ID, consent, handover (app-concepts/i/v2-01 to v2-12). Replaces today's /signup steps 1 to 5.
2. Child joining: avatar picker, child picks PIN, first card (v2-13 to v2-15).
3. Login: who's learning, PIN, login doors, forgot ID (v2-16 to v2-19).
4. Lesson layout, round 5: tap, quick check, right, not yet, We do, reveal, We do miss.
5. Recommended lesson (Stiano: fine).

## B. Learner app, TO DO
6. Learner home (/learner): greeting, resume a lesson, next lesson, loading. Drawn r2 (v2-20).
7. Learn path (/learner/learn): the map of lessons, locked and unlocked rows, plan-locked row.
8. Lessons list (/learner/lessons and /learner/lessons/:id).
9. Lesson screen types not in round 5: lesson intro, teaching "Show me" and notes, rule, spot the mistake, You do, "So close", long word problem, fraction and money answers, "Leave this lesson?" sheet.
10. Round done: strong, mixed, tough. Drawn r2 (v2-25).
11. Celebrations: lesson done ("You did it" congratulations), level up, mastered, unit or section complete, no next lesson. Earned card moment replaces the badge win.
12. Cards collection (replaces /learner/badges). Drawn r2 (v2-21). Card artwork style still open.
13. My progress (/learner/progress).
14. Recommendations page (/learner/recommendations), if it stays separate from home.
15. Shared phone: "Done / Still there?" warning and the "Not me" sheet.
16. Subscription required (/subscription-required), what the learner sees when the plan ends.

## C. Parent app, TO DO
17. Weekly report in the app (/parent): on track, likely gap, not enough data, two children, no children. Drawn r2 (v2-26).
18. The report as PDF. Today it is the browser print of the weekly report (ParentDashboard.tsx:290, window.print). Needs its own A4 layout.
19. The WhatsApp weekly message. Drawn r2 (v2-27). No WhatsApp sender exists yet, so design only.
20. Parent settings (/parent/settings).
21. Plans and payment (/parent/plans) and the subscription banner.
22. Profiles page (/profiles), parent side: add a child, locked child, plan ended, parent PIN. Today two different PIN designs exist (PinPad.tsx and LoginPinPad.tsx); the redesign uses one.
23. Adding a second child later (LearnerWizard): reuse the onboarding steps.

## D. Shared states, TO DO
24. Loading (slow load, lesson loading).
25. Problems: page didn't load, not found, signed out, report failed.
26. Saving, offline, back online strip.
27. Empty: no cards yet, no progress, no tips, all done.

## E. Website, TO DO (rule 13: brand files in E:\Gradia Minds, not the app style)
28. Landing home (/).
29. About, Blog list, Blog post, Privacy.
30. Website 404 (today the 404 is full green and shared with the app).

## F. Not included unless Stiano asks
31. Admin pages (/admin, 14 pages): internal tool for the team.
32. /dev/player-preview: developer page.

## Suggested order
1. Learner home, learn path, lessons list (B6 to B8): the screens a learner opens every day.
2. Remaining lesson screen types (B9): so every real lesson fits the round 5 layout.
3. Round done, celebrations, cards collection, progress (B10 to B14).
4. Parent report in the app, the PDF and the WhatsApp message (C17 to C19).
5. Parent settings, plans, profiles, one PIN, second child, shared phone, subscription (C20 to C23, B15, B16).
6. Shared states (D24 to D27), drawn once and reused; each group above also shows its own empty and error state.
7. Website (E28 to E30), on the brand files.
