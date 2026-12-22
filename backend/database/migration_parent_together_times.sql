CREATE TABLE IF NOT EXISTS parent_together_times (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL,
  child_id UUID NOT NULL,
  weekday SMALLINT NOT NULL CHECK (weekday BETWEEN 0 AND 6),      -- 0 = Monday
  local_time TIME NOT NULL,                                        -- Africa/Nairobi, multiples of 15 min
  next_session_at TIMESTAMPTZ NOT NULL,
  reminded_at TIMESTAMPTZ,
  outcome TEXT CHECK (outcome IN ('happened','did_not_happen')),
  obstacle TEXT CHECK (obstacle IN ('no_time','child_tired','forgot','no_phone_or_data','other')),
  answered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT parent_together_link_fk FOREIGN KEY (parent_id, child_id)
    REFERENCES parent_child_links(parent_id, child_id) ON DELETE CASCADE,
  CONSTRAINT parent_together_one_open UNIQUE (parent_id, child_id)   -- one current slot per child; the answer is kept on the same row until a new slot replaces it
);
ALTER TABLE parent_together_times ENABLE ROW LEVEL SECURITY;
