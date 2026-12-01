-- Grade 7-9 Learn area: record a learner's lesson-picker choice by concept-brain
-- node id instead of an old `lessons` id. Safe to run more than once. It only
-- adds columns/constraints/indexes; it does not change or delete existing rows.

ALTER TABLE learner_lesson_selections
  ADD COLUMN IF NOT EXISTS node_id TEXT,
  ADD COLUMN IF NOT EXISTS destination_node_id TEXT;

-- Grade 7-9 rows leave lesson_id null, so the old NOT NULL must go.
-- (destination_lesson_id is already nullable.)
ALTER TABLE learner_lesson_selections
  ALTER COLUMN lesson_id DROP NOT NULL;

-- Exactly one of the old lesson id or the new node id must be set.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'learner_lesson_selections_exactly_one_id'
  ) THEN
    ALTER TABLE learner_lesson_selections
      ADD CONSTRAINT learner_lesson_selections_exactly_one_id
      CHECK (
        (lesson_id IS NOT NULL AND node_id IS NULL)
        OR (lesson_id IS NULL AND node_id IS NOT NULL)
      );
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_learner_lesson_selections_learner_node
  ON learner_lesson_selections(learner_id, node_id);
