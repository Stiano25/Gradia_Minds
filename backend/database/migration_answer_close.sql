-- A "close" answer is a wrong answer one small slip from right (wrong sign, rounding slip).
-- It is stored as its own result so tests, reports and data analysis can see it.
-- `slip` says which kind: 'sign', 'rounding' or 'places'. Safe to run twice.
ALTER TABLE learner_node_answers DROP CONSTRAINT IF EXISTS learner_node_answers_result_check;
ALTER TABLE learner_node_answers
  ADD CONSTRAINT learner_node_answers_result_check
  CHECK (result IN ('correct', 'wrong', 'wrong_form', 'close'));

ALTER TABLE learner_node_answers ADD COLUMN IF NOT EXISTS slip TEXT;
ALTER TABLE learner_node_answers DROP CONSTRAINT IF EXISTS learner_node_answers_slip_check;
ALTER TABLE learner_node_answers
  ADD CONSTRAINT learner_node_answers_slip_check
  CHECK ((result = 'close' AND slip IN ('sign', 'rounding', 'places')) OR (result <> 'close' AND slip IS NULL));
