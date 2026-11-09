-- Migration: link parent accounts to their children.
-- A parent only sees a child that an admin has linked here (see scripts/link-parent.js).
-- Run this in the Supabase SQL Editor.

CREATE TABLE IF NOT EXISTS parent_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  child_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (parent_id, child_id)
);

CREATE INDEX IF NOT EXISTS idx_parent_links_parent ON parent_links(parent_id);

ALTER TABLE parent_links ENABLE ROW LEVEL SECURITY;
-- No policies: only the backend (service role) reads or writes this table.
