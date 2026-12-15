# Child profile deletion fix (privacy page work)

- File: backend/family/services/profileService.js (deleteChildProfile), test: backend/test/consent.test.js
- Before: purged `learner_model`, `session_reviews`, `twin_consistency`. No migration creates those tables (session review and twin consistency are columns on lesson_progress and skill_attempts), so on a database without them the delete would error before the child row was removed.
- Now: purges skill_attempts, skill_mastery, lesson_progress, learner_step_state, question_bank_serves, prerequisite_edge_jobs, prerequisite_remediation_events (by user_id or learner_id), then the parent link and the user. learner_profiles cascades from users. A table that does not exist in a database is skipped.
- Why: the privacy page now promises deletion of the child's quiz answers, skill levels and progress; the code must do it.
- Not verified: the live database. Worth a quick manual delete of a test child after deploy.
