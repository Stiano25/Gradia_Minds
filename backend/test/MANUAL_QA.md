# Manual QA checklist

Run these checks against a disposable Supabase project, frontend, and Daraja
sandbox before a pilot release. The automated test suite does not call live
Daraja or mutate a shared database.

- [ ] Parent signup → profile picker → add child → PIN entry → learner home
- [ ] Five wrong PINs lock the profile for 15 minutes
- [ ] Child profile token receives 403 from parent-only routes
- [ ] Delete child → verify their rows are gone from `skill_attempts`,
      `skill_mastery`, `lesson_progress`, `learner_model`, `session_reviews`,
      and `twin_consistency`; verify a `withdrawn` consent row exists
- [ ] Daraja sandbox STK push → callback → active subscription
- [ ] Replay the same successful callback; verify subscription expiry does not
      move a second time
- [ ] Pilot family (`is_pilot` or unexpired `pilot_until`) can open learner
      routes with `SUBSCRIPTION_GATE_ENABLED=true`
- [ ] Privacy notice is reachable from signup and the site footer
- [ ] Switch profile signs out the family account and requires login again
