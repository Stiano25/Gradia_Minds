-- Shadow-mode evidence for Learn path answers (POST /learner/path/round with `items`).
-- Learn path attempts belong to a skill-map step, not a lesson, so lesson_id may be empty.
-- Run after migration_attempt_evidence.sql. The code works without this file (rounds still save; items are skipped).
ALTER TABLE skill_attempts
  ALTER COLUMN lesson_id DROP NOT NULL;

ALTER TABLE skill_attempts
  ADD COLUMN IF NOT EXISTS independent BOOLEAN,
  ADD COLUMN IF NOT EXISTS hint_used BOOLEAN,
  ADD COLUMN IF NOT EXISTS evidence_day DATE;
