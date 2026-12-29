# Free trial starts at the child's first answer

Agreed with Stiano (29 Dec). Applies only when SUBSCRIPTION_GATE_ENABLED=true.

## Behaviour
- A family with no plan of any kind and an unused trial is `trial_pending`: it can set up children and open lessons.
- The first answer calls the existing `activate_family_free_trial` database function (once per family). No new migration.
- When access has ended, a parent's phone goes straight to the Parent PIN, then /parent/plans. A child's own device keeps "Log in as parent", which also ends on the plans.

## Files changed
- backend/middleware/subscriptionGate.js: trial_pending access.
- backend/learner/middleware/startTrialOnFirstAnswer.js (new) and backend/learner/routes/index.js: start the trial on answer routes.
- backend/payments/controllers/paymentController.js: trial_pending is not treated as an active plan.
- backend/test/trial-first-answer.test.js (new).
- frontend/src: Handover, Plans, SubscriptionBanner, SubscriptionRequired, ProfilePicker, LoginParent (copy and routing).

## Not checked
- Not run against the real database. The function in backend/database/migration_three_day_trial.sql must exist there, otherwise the trial never starts and only an error is logged.
