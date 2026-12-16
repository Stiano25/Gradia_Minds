-- The unit chip the learner had picked when they pressed Check: the right chip, a wrong chip
-- (a wrong_form nudge) or NULL when no chip was picked or the question has no unit.
-- Kept separate from `result` so mastery never treats a unit slip as a maths mistake. Safe to run twice.
ALTER TABLE learner_node_answers ADD COLUMN IF NOT EXISTS unit_pick TEXT;
ALTER TABLE learner_node_answers DROP CONSTRAINT IF EXISTS learner_node_answers_unit_pick_check;
ALTER TABLE learner_node_answers
  ADD CONSTRAINT learner_node_answers_unit_pick_check
  CHECK (unit_pick IS NULL OR char_length(unit_pick) BETWEEN 1 AND 60);