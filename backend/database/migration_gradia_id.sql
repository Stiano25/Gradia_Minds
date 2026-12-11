-- Gradia ID: short username for learner (child) login with a 4-digit PIN.
-- Idempotent. Stored lowercase by the application; the index is case-insensitive as a safeguard.
ALTER TABLE users ADD COLUMN IF NOT EXISTS gradia_id text;

CREATE UNIQUE INDEX IF NOT EXISTS users_gradia_id_lower_unique
  ON users (lower(gradia_id))
  WHERE gradia_id IS NOT NULL;
