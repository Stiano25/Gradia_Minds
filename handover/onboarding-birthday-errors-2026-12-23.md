# Onboarding birthday and field errors (23 Dec)

Branch: fix/onboarding-birthday-errors (from feat/app-redesign-review 2d67e008).

- New birthday picker (month and year wheels): BirthdayWheels.tsx, birthday.css. Used in sign-up and add-learner. Separate component, easy to swap.
- Ages 10 to 18, lenient in the birthday month: frontend pages/landing/onboarding/checks.ts, backend family/services/childAge.js (called in createChildProfile).
- M-Pesa number checked on its step with the same rule as payments (07, 01, 254, +254).
- A refusal at the end (email taken, phone, password; in add-learner: Gradia ID, name, birthday) returns to that field, highlights it, and one button finishes. Consent and typed details are kept.
- Register/login code unchanged; no database change (still month and year only).
- To merge: the shared button from fix/buttons-and-overlaps (conflicts likely in LearnerWizard.tsx, Signup.tsx, ChildSteps.tsx, onboarding.css).
