-- Parent-child account links.
CREATE TABLE IF NOT EXISTS parent_child_links (
  parent_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  child_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  linked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (parent_id, child_id),
  CONSTRAINT parent_child_links_distinct_users CHECK (parent_id <> child_id)
);

CREATE INDEX IF NOT EXISTS idx_parent_child_links_parent
  ON parent_child_links(parent_id);

CREATE INDEX IF NOT EXISTS idx_parent_child_links_child
  ON parent_child_links(child_id);
