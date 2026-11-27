-- Words for each skill-map step, written by AI and approved by an admin (engine/content/stepContent.js).
-- The engine owns all numbers; this table only holds text.
CREATE TABLE IF NOT EXISTS step_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  step_id TEXT NOT NULL,
  version INT NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'rejected')),
  content JSONB NOT NULL,
  provider TEXT,
  created_by UUID NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  approved_at TIMESTAMPTZ NULL
);

CREATE INDEX IF NOT EXISTS idx_step_content_step ON step_content(step_id, version DESC);

-- At most one approved row per step.
CREATE UNIQUE INDEX IF NOT EXISTS uq_step_content_one_approved ON step_content(step_id) WHERE status = 'approved';

-- Same style as learner_step_state: the server uses the service-role key, so no public policies are added.
ALTER TABLE step_content ENABLE ROW LEVEL SECURITY;
