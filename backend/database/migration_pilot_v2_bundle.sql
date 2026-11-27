-- ============================================================================
-- EduVibe Pilot v2 Consolidated Migration Bundle
-- Date: 2026-11-27
-- Includes:
--   1. Family Accounts & Profiles (users table changes)
--   2. Consent Records (Kenya Data Protection Act 2019 compliance)
--   3. M-Pesa Payments & Subscriptions (plans, subscriptions, payments)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Family Accounts & Profiles
-- ----------------------------------------------------------------------------
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS parent_id UUID REFERENCES users(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS pin_hash TEXT,
  ADD COLUMN IF NOT EXISTS birth_month INT CHECK (birth_month IS NULL OR (birth_month BETWEEN 1 AND 12)),
  ADD COLUMN IF NOT EXISTS birth_year INT CHECK (birth_year IS NULL OR (birth_year BETWEEN 1990 AND 2030)),
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS grade_year INT DEFAULT 2027,
  ADD COLUMN IF NOT EXISTS profile_failed_pins INT DEFAULT 0,
  ADD COLUMN IF NOT EXISTS profile_locked_until TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS is_pilot BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS pilot_until TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS has_used_trial BOOLEAN DEFAULT FALSE;

-- Allow email to be null for child profiles (learners)
ALTER TABLE users ALTER COLUMN email DROP NOT NULL;

-- Ensure email uniqueness only when email is provided
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_unique_non_null
  ON users (LOWER(email))
  WHERE email IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_users_parent_id
  ON users (parent_id);

CREATE INDEX IF NOT EXISTS idx_users_phone
  ON users (phone)
  WHERE phone IS NOT NULL;

-- ----------------------------------------------------------------------------
-- 2. Consent Records
-- ----------------------------------------------------------------------------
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

CREATE INDEX IF NOT EXISTS idx_consent_parent ON consent_records(parent_id);
CREATE INDEX IF NOT EXISTS idx_consent_child ON consent_records(child_id);
CREATE INDEX IF NOT EXISTS idx_consent_type ON consent_records(type);
CREATE INDEX IF NOT EXISTS idx_consent_accepted_at ON consent_records(accepted_at DESC);

-- ----------------------------------------------------------------------------
-- 3. M-Pesa Payments & Subscriptions
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  period_days INT NOT NULL,
  per_child BOOLEAN DEFAULT FALSE,
  amount_kes INT NOT NULL,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_id UUID REFERENCES plans(id) ON DELETE SET NULL,
  children_count INT DEFAULT 1,
  status TEXT NOT NULL CHECK (status IN ('pending', 'active', 'expired', 'cancelled')) DEFAULT 'pending',
  starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ends_at TIMESTAMPTZ NOT NULL,
  is_trial BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subscription_id UUID REFERENCES subscriptions(id) ON DELETE SET NULL,
  phone TEXT NOT NULL,
  amount_kes INT NOT NULL,
  checkout_request_id TEXT UNIQUE,
  merchant_request_id TEXT,
  mpesa_receipt TEXT,
  status TEXT NOT NULL CHECK (status IN ('pending', 'success', 'failed', 'cancelled', 'timeout')) DEFAULT 'pending',
  result_code INT,
  result_desc TEXT,
  raw_callback JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed initial plans with sandbox test amounts (KSh 1 - 10)
INSERT INTO plans (code, name, period_days, per_child, amount_kes, active)
VALUES
  ('family_monthly', 'Family Monthly', 30, FALSE, 10, TRUE),
  ('child_monthly', 'Child Monthly', 30, TRUE, 5, TRUE),
  ('family_weekly', 'Family Weekly (Lipa Mdogo Mdogo)', 7, FALSE, 3, TRUE),
  ('child_weekly', 'Child Weekly', 7, TRUE, 1, TRUE)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  period_days = EXCLUDED.period_days,
  per_child = EXCLUDED.per_child,
  amount_kes = EXCLUDED.amount_kes,
  active = EXCLUDED.active,
  updated_at = NOW();

CREATE INDEX IF NOT EXISTS idx_subscriptions_parent ON subscriptions(parent_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_subscriptions_ends_at ON subscriptions(ends_at);
CREATE INDEX IF NOT EXISTS idx_payments_checkout ON payments(checkout_request_id);
CREATE INDEX IF NOT EXISTS idx_payments_parent ON payments(parent_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON payments(created_at DESC);
