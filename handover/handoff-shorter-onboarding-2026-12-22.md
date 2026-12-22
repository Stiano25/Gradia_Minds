# Shorter parent onboarding (22 Dec)

Branch: feat/shorter-parent-onboarding (from fix/onboarding-single-consent). Replaces rule 48.

## Flow now
child's first name, birthday (skippable), grade ("Skip the short lesson"), short lesson, your name, email, M-Pesa number, password, consent, PIN, PIN again, hand over.

## Removed
Subject screen, lesson picker, full sample lesson, recap, lesson intro list, "I do" tag in the sample, Gradia ID step (GidStep.tsx kept, unused).

## Short lesson (SampleLesson.tsx, real lesson content, 0-based iDoScreens)
- G7 POW-7.01 [0,1,3]
- G8 RATIO-8.05 [1,2,5]
- G9 POW-9.01 [1,2,4,5]

## Files changed
- Signup.tsx, onboarding/*: new order, birthday step, birthday carried in prefill, no ID in prefill, old saved drafts mapped to the new steps.
- LessonPlayer.tsx, IDoScreens.tsx, useLessonPlayer.ts, player.css: sample mode only (opens on first screen, plain progress line, ends on last screen). Normal lessons unchanged.
- LearnerWizard.tsx (sign-up path): sends birthday, no Gradia ID (server makes one), passes child id to hand-over. Retry finds an already-made child by name and grade (was by ID).
- ProfilePicker.tsx, lib/api.ts: parent can change the ID on the hand-over screen (existing PATCH /profiles/children/:id). No backend change.

## Found, not changed
- RATIO-8.05 "Draw the parts" shows raw text "[A] [A] [B] [B] [B]" in the real lesson.
- Server ID uses the first word of the name only; a surname typed first would end up in the ID (parent sees it and can change it).
