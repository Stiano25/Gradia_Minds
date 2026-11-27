-- Migration: Consent Records (Kenya Data Protection Act 2019)
-- Version: 2026-11-27
-- Description: Records parental consent, child profile data processing agreement, and consent withdrawals.

CREATE TABLE IF NOT EXISTS consent_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  child_id UUID REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('parent_terms', 'child_data', 'withdrawn')),
  notice_version TEXT NOT NULL,
  accepted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ip TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for audit trail and fast compliance checks
CREATE INDEX IF NOT EXISTS idx_consent_parent ON consent_records(parent_id);
CREATE INDEX IF NOT EXISTS idx_consent_child ON consent_records(child_id);
CREATE INDEX IF NOT EXISTS idx_consent_type ON consent_records(type);
CREATE INDEX IF NOT EXISTS idx_consent_accepted_at ON consent_records(accepted_at DESC);
