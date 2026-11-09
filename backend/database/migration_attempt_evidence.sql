ALTER TABLE skill_attempts
  ADD COLUMN IF NOT EXISTS phase TEXT,
  ADD COLUMN IF NOT EXISTS interaction_type TEXT,
  ADD COLUMN IF NOT EXISTS option_count INTEGER,
  ADD COLUMN IF NOT EXISTS response_value JSONB;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'skill_attempts_phase_check'
  ) THEN
    ALTER TABLE skill_attempts
      ADD CONSTRAINT skill_attempts_phase_check
      CHECK (phase IS NULL OR phase IN ('main', 'retry', 'twin', 'guided', 'placement'));
  END IF;
END $$;

-- New defaults. Code defaults live in backend/utils/bkt.js (BKT_DEFAULTS).
ALTER TABLE bkt_skill_params
  ALTER COLUMN p_l0 SET DEFAULT 0.15,
  ALTER COLUMN p_t SET DEFAULT 0.1;

-- Rows auto-created with the old defaults were never fitted. Remove them so
-- the new code defaults apply. Hand-tuned rows (any other values) are kept.
DELETE FROM bkt_skill_params
WHERE p_l0 = 0.3 AND p_t = 0.3 AND p_s = 0.1 AND p_g = 0.2;
