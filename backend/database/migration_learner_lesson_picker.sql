CREATE TABLE IF NOT EXISTS learner_lesson_state (
  learner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  state JSONB NOT NULL DEFAULT '{}'::JSONB,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (learner_id, lesson_id)
);

CREATE INDEX IF NOT EXISTS idx_learner_lesson_state_lesson
  ON learner_lesson_state(lesson_id);

CREATE TABLE IF NOT EXISTS learner_lesson_selections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  learner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  destination_lesson_id UUID REFERENCES lessons(id) ON DELETE SET NULL,
  decision TEXT NOT NULL CHECK (decision IN ('open', 'start_anyway', 'do_first')),
  selected_grade TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_learner_lesson_selections_learner
  ON learner_lesson_selections(learner_id, created_at DESC);

ALTER TABLE learner_lesson_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE learner_lesson_selections ENABLE ROW LEVEL SECURITY;
