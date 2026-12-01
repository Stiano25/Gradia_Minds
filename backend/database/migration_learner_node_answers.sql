-- One record per learner answer in the new tile lesson player. Linked to concept-brain node IDs,
-- never the old lessons table. Safe to run twice.
CREATE TABLE IF NOT EXISTS learner_node_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_answer_id UUID NOT NULL,
  learner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_id UUID NOT NULL,
  lesson_node_id TEXT NOT NULL,
  node_id TEXT NOT NULL,
  question_id TEXT NOT NULL,
  question_prompt TEXT NOT NULL,
  phase TEXT NOT NULL CHECK (phase IN ('i_do', 'you_do_check', 'we_do', 'practise', 'round')),
  slot TEXT NOT NULL DEFAULT 'node' CHECK (slot IN ('node', 'review', 'probe')),
  band TEXT CHECK (band IN ('easy', 'standard', 'exam')),
  is_word_question BOOLEAN,
  typed_answer TEXT NOT NULL,
  result TEXT NOT NULL CHECK (result IN ('correct', 'wrong', 'wrong_form')),
  attempt_number SMALLINT NOT NULL CHECK (attempt_number >= 1),
  hint_used BOOLEAN NOT NULL DEFAULT false,
  mistake_id TEXT,
  failing_step_id TEXT,
  time_ms INTEGER CHECK (time_ms >= 0),
  confidence_stars SMALLINT CHECK (confidence_stars BETWEEN 1 AND 3),
  tapped_line TEXT,
  round_number INTEGER,
  position_in_round SMALLINT,
  answered_at TIMESTAMPTZ NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (learner_id, client_answer_id)
);

CREATE INDEX IF NOT EXISTS idx_learner_node_answers_learner_node_answered
  ON learner_node_answers (learner_id, node_id, answered_at);

CREATE INDEX IF NOT EXISTS idx_learner_node_answers_learner_answered
  ON learner_node_answers (learner_id, answered_at);

-- Same style as learner_step_state: the server uses the service-role key, so no public policies are added.
ALTER TABLE learner_node_answers ENABLE ROW LEVEL SECURITY;
