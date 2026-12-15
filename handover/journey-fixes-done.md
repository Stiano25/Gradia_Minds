# Journey findings: what changed (15 Dec 2026)

Branch fix/journey-findings. Source: journey-test-findings-2026-12-15.pdf. Type check and vite build pass. Not tested in a browser or on a real phone.

Done: all 19 items in code.
1 Parent dialogs rendered into document.body above the bottom bar (ParentModal.tsx, parent.css). Delete wording changed.
2, 4 Leave/X/Back go to the Learn tab; old 82-lesson list removed; /learner/player redirects. Failed list loads say offline + Try again (States.tsx).
3 ChunkErrorBoundary around lazy pages: offline message + Try again.
5 "Started on another phone" note; home card no longer promises a step when no local place.
6 Answer queue starts app-wide (App.tsx AnswerQueueRoot); Leave box says saved on this phone.
7 Expired login asks for PIN (SessionPinSheet), then sends queued answers. Unverified: enterProfile fallback; server's exact "expired" text.
8 Gradia ID checked on its step (LearnerWizard.tsx).
9 Backend: a topic whose latest lesson ended with a step back is a gap, not On track (parentWeeklyReportLogic.js/Service.js). Backend changed, one test added. Tips list not changed.
10 Log out asks once (Shell.tsx).
11 Kiswahili: bottom bar, headings, "na". Topic and skill names stay English (no Swahili data).
12 Print header with logo, parent name, week; buttons hidden. Home only.
13 One child order; PIN asked twice. Prices NOT changed: they come from the plans endpoint (amount_kes). Stiano to check before launch.
14 to 16 firstMissLead.ts, hint.ts (softenNote), useLessonPlayer.ts. Try-it fallback shows the first listed mistake for the step.
17 to 19 Text at least 12px, darker greys/greens, ink text on green buttons, bigger tap areas, avatar names "Engineer, girl/boy".

Known: backend npm test has 10 failing files (auth, consent, payments) that also fail without these changes.
