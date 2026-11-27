-- Migration: Family Accounts & Profiles
-- Version: 2026-11-27
-- Description: Adds family profile support, PIN hashes, age metadata, and nullable email for child profiles.

-- 1. Add family profile columns to users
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

-- 2. Allow email to be null for child profiles (learners)
ALTER TABLE users ALTER COLUMN email DROP NOT NULL;

-- 3. Ensure email uniqueness only when email is provided
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_unique_non_null
  ON users (LOWER(email))
  WHERE email IS NOT NULL;

-- 4. Create index for fast parent-to-children lookups
CREATE INDEX IF NOT EXISTS idx_users_parent_id
  ON users (parent_id);

-- 5. Create index for fast phone lookup (M-Pesa payment association)
CREATE INDEX IF NOT EXISTS idx_users_phone
  ON users (phone)
  WHERE phone IS NOT NULL;
