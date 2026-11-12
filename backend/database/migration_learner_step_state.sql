-- Per-child progress on skill-map steps (engine/rules/path.js state, stored as JSON).
CREATE TABLE IF NOT EXISTS learner_step_state (
  learner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  step_id TEXT NOT NULL,
  state JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (learner_id, step_id)
);

CREATE INDEX IF NOT EXISTS idx_learner_step_state_learner ON learner_step_state(learner_id);

-- Same style as bkt_skill_params: the server uses the service-role key, so no public policies are added.
ALTER TABLE learner_step_state ENABLE ROW LEVEL SECURITY;
