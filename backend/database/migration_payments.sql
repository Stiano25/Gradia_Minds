-- Migration: M-Pesa Payments & Subscriptions
-- Version: 2026-11-27
-- Description: Creates plans, family subscriptions, and M-Pesa transaction records.

-- 1. Plans table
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

-- 2. Subscriptions table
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

-- 3. Payments table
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

-- 4. Seed initial plans with sandbox test amounts (KSh 1 - 10)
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

-- 5. Indexes
CREATE INDEX IF NOT EXISTS idx_subscriptions_parent ON subscriptions(parent_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_subscriptions_ends_at ON subscriptions(ends_at);
CREATE INDEX IF NOT EXISTS idx_payments_checkout ON payments(checkout_request_id);
CREATE INDEX IF NOT EXISTS idx_payments_parent ON payments(parent_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_created_at ON payments(created_at DESC);
