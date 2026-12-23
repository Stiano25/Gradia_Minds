# Buttons made identical (22 Dec 2026)

Why: the parent PIN screen had a centred "Next" with a small arrow in a small circle, unlike the approved onboarding button. Buttons that do the same job now come from one component and one stylesheet.

## The shared pieces
- `frontend/src/components/ui/MainButton.tsx`: `MainButton`, `GhostButton`, `BackButton`.
- `frontend/src/components/ui/main-button.css`: the only place their look is set. Screen stylesheets keep layout only (margins, grid place). Old class names stay on the elements because layout rules and keyboard handlers use them.

## Files changed and what changed
| File | Change |
|---|---|
| landing/onboarding/OnbFrame.tsx, onboarding.css | Shared main, ghost, back |
| parent/home/parentParts.tsx, parent-home.css | Dock and BackLink use the shared buttons (40px chip is now 42px, label left) |
| ParentSubject, ParentSubjectReport, ParentTogether, ParentStuckWalkthrough, ParentPace, ParentSettings, Plans (+ parent-settings.css) | Ghost and back buttons shared; "Activate free trial" is the shared outline button; payment "Try again" has no arrow |
| Login, LoginLearnerId, LoginParent, LoginLearnerSetup, LoginParts, LoginLearnerFirstCard, AuthFrame, LearnerWizard (+ auth-ui.css, stage.css, login-flow.css, first-card.css) | Shared buttons; "Back" is the chevron on the left. Looks only: no handler, type, disabled rule or wording changed |
| NotFound, ProfilePicker, SubscriptionRequired, LessonPlayerPage, NotMeSheet, SharedPhoneGuard | Shared main and ghost |
| QuestNextCard, LessonCatalog, PageStates, ModalityPreferencePrompt, States, FocusShell, EngineLessonBlock (+ learner-home, learner-pages, lesson-decks, states css) | Shared buttons; the yellow learner buttons are now green |
| LessonPlayer, IDoScreens, ShowMeBreakdown, FeedbackSheet, AnswerInput, PlayerPreview (+ player.css, tile.css) | Shared buttons; old look rules removed |

## Rules now
- Forward actions (Next, Start, Continue, Sign in, Fix it, Keep going, Go home): arrow circle. Start on a lesson opening: play triangle.
- Same button without the circle, centred: Check, Done, Delete, Remove, Save, Log out, Pay, Back to ..., error-screen Try again, leaving or signing out.
- Disabled or busy: grey, centred, no circle.
- Yellow: removing things for good. Outline: a second choice of equal size ("I'm a parent", "Activate free trial"). Small: the Next inside the quick-check bar.

## Not changed
Round-done and celebration screens, end-of-round feedback questions, keypad, answer and chip buttons, admin, marketing sections, inline text links, "Sign out" and "Cancel" in the add-learner header, the in-lesson Back pill, the "Done" pill in the learner header, the old DatabaseLessonPlayer, hidden pages (Progress, Recommendations), journey board states.

## Check
`npm run build` passes. Screenshots before and after at 360, 390, 768, 1280 in the project handover folder, `buttons-overlaps-renders/buttons/`.
Not rendered: add-learner name and later steps, Not me sheet, shared-phone idle warning, Show me breakdown, quick-check small Next, Grade 1 to 3 learn path, delete/save/reset sheets in settings.
The lesson preview page draws the light player; for the pictures the dark class was added to match the real one.

## Merge of the app redesign review branch (23 Dec 2026)
Rule used: the review branch's flow, wording and removed things win; this branch's shared buttons and layout fixes are kept.

| File | Conflict | Resolved |
|---|---|---|
| lessonplayer/IDoScreens.tsx (stage) | our `tl-has-notes` class against their `plain` (no "I do" tag in the sign-up sample) | Both kept |
| lessonplayer/IDoScreens.tsx (last button) | our `MainButton` against their `lastLabel` on the old button | `MainButton` with `lastLabel` |
| lessonplayer/LessonPlayer.tsx (icons) | `Star` (ours) against `Play` (theirs) | Neither: the question that used `Star` is removed, and the shared button draws the play triangle |
| auth-ui/LearnerWizard.tsx | our `MainButton` with the Gradia ID check against their button without it | `MainButton`, disabled when busy or not consented (Gradia ID step is gone) |
| onboarding/onboarding.css | their old `.ob-btn` and `.ob-ghost` looks against our shared stylesheet | Old looks left out; `.ob-link` added to the focus outline rule |

After the merge: Save and Cancel for changing the Gradia ID at handover now use the shared buttons (Save small, no arrow), and the small main button without an arrow got even side padding (`main-button.css`).

Renders: project handover folder, `buttons-overlaps-renders/onboarding-merged/` (whole parent flow at 360, 390, 768, 1280; grade 7 and 9 short lessons at 360 and 390; player buttons at 360 and 390).

Found, not changed: on the single "You do" check the answer locks after one go, so "Fix it" on a near miss only closes the sheet and leaves "Work through it together". The review branch does the same.
