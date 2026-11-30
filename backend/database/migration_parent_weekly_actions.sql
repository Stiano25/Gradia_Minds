CREATE TABLE IF NOT EXISTS parent_weekly_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL,
  child_id UUID NOT NULL,
  week_start DATE NOT NULL,
  family_name TEXT NOT NULL,
  focus_kind TEXT NOT NULL CHECK (focus_kind IN ('outcome', 'step')),
  focus_key TEXT NOT NULL,
  focus_name TEXT NOT NULL,
  action_en TEXT NOT NULL,
  action_sw TEXT NOT NULL,
  baseline_correct INTEGER NOT NULL DEFAULT 0 CHECK (baseline_correct >= 0),
  baseline_total INTEGER NOT NULL DEFAULT 0 CHECK (baseline_total >= baseline_correct),
  shown_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  response TEXT CHECK (response IN ('we_did_it', 'not_yet')),
  tapped_at TIMESTAMPTZ,
  CONSTRAINT parent_weekly_actions_link_fk
    FOREIGN KEY (parent_id, child_id)
    REFERENCES parent_child_links(parent_id, child_id)
    ON DELETE CASCADE,
  CONSTRAINT parent_weekly_actions_one_per_week
    UNIQUE (parent_id, child_id, week_start)
);

CREATE INDEX IF NOT EXISTS idx_parent_weekly_actions_child_focus
  ON parent_weekly_actions(child_id, focus_kind, focus_key, tapped_at);

ALTER TABLE parent_weekly_actions ENABLE ROW LEVEL SECURITY;
