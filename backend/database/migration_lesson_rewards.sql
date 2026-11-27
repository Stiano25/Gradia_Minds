-- Stars and the weekly goal. One row per finished lesson attempt.
-- Run in the Supabase SQL editor. The app keeps working without it (stars are
-- shown but not saved), so it is safe to deploy the code first.
CREATE TABLE IF NOT EXISTS lesson_rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  stars SMALLINT NOT NULL DEFAULT 0 CHECK (stars BETWEEN 0 AND 3),
  -- { finished: bool, keptTrying: bool, beatOwnBest: bool }
  star_flags JSONB NOT NULL DEFAULT '{}'::jsonb,
  -- Honest finish of a lesson that was not already done: counts toward the weekly goal.
  counts_toward_goal BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lesson_rewards_user_created ON lesson_rewards(user_id, created_at DESC);

ALTER TABLE lesson_rewards ENABLE ROW LEVEL SECURITY;
