-- Let a "close" answer be saved with three more slip names: 'point' (decimal point moved), 'sum' (a sum slightly
-- out) and 'order' (digits swapped). Keeps 'sign', 'rounding' and 'places'. Changes the rule only: no saved answer
-- is touched. All or nothing: if anything is not as expected, it stops and changes nothing. Safe to run twice.
-- Approved by Stiano, 23 Dec 2026. Run after migration_answer_close.sql.
BEGIN;

DO $$
DECLARE
  def TEXT;
  unexpected TEXT;
BEGIN
  SELECT pg_get_constraintdef(oid) INTO def FROM pg_constraint
    WHERE conrelid = 'learner_node_answers'::regclass AND conname = 'learner_node_answers_slip_check';
  IF def IS NULL THEN
    RAISE EXCEPTION 'learner_node_answers_slip_check was not found. Nothing changed.';
  END IF;

  -- The current rule must not allow a value the new one would drop.
  SELECT string_agg(m[1], ', ') INTO unexpected FROM regexp_matches(def, '''([^'']*)''', 'g') AS m
    WHERE m[1] NOT IN ('close', 'sign', 'rounding', 'places', 'point', 'sum', 'order');
  IF unexpected IS NOT NULL THEN
    RAISE EXCEPTION 'The current rule also allows: %. Nothing changed.', unexpected;
  END IF;

  -- No second rule under another name may still limit the slip column.
  SELECT string_agg(conname, ', ') INTO unexpected FROM pg_constraint
    WHERE conrelid = 'learner_node_answers'::regclass AND contype = 'c'
      AND conname <> 'learner_node_answers_slip_check' AND pg_get_constraintdef(oid) ~ '\mslip\M';
  IF unexpected IS NOT NULL THEN
    RAISE EXCEPTION 'Another rule also checks slip: %. Nothing changed.', unexpected;
  END IF;
END $$;

ALTER TABLE learner_node_answers DROP CONSTRAINT learner_node_answers_slip_check;
ALTER TABLE learner_node_answers
  ADD CONSTRAINT learner_node_answers_slip_check
  CHECK ((result = 'close' AND slip IN ('sign', 'rounding', 'places', 'point', 'sum', 'order')) OR (result <> 'close' AND slip IS NULL));

COMMIT;

-- Shows the rule as it is now.
SELECT pg_get_constraintdef(oid) AS slip_rule FROM pg_constraint
  WHERE conrelid = 'learner_node_answers'::regclass AND conname = 'learner_node_answers_slip_check';
