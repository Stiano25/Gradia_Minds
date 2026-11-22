-- Slice 7: answers given with a grown-up helping are saved but are not evidence.
-- Not run yet. The app works without it (the marker is only written when the column exists).
ALTER TABLE skill_attempts ADD COLUMN IF NOT EXISTS assisted boolean DEFAULT false;
