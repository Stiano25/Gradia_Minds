-- One record per learner answer to the end-of-round "How was this round?" check-in.
-- Linked to concept-brain node IDs, never the old lessons table. Safe to run twice.
CREATE TABLE IF NOT EXISTS learner_round_checkins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_checkin_id UUID NOT NULL,
  learner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_id UUID NOT NULL,
  lesson_node_id TEXT NOT NULL,
  round_number INTEGER NOT NULL CHECK (round_number >= 1),
  rating TEXT NOT NULL CHECK (rating IN ('too_easy', 'just_right', 'too_hard')),
  answered_at TIMESTAMPTZ NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (learner_id, client_checkin_id)
);

CREATE INDEX IF NOT EXISTS idx_learner_round_checkins_learner_answered
  ON learner_round_checkins (learner_id, answered_at);

-- Same style as learner_node_answers: the server uses the service-role key, so no public policies are added.
ALTER TABLE learner_round_checkins ENABLE ROW LEVEL SECURITY;
