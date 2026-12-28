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

-- Preserve the selected plan and child count when a payment is initiated so
-- settlement remains correct if an administrator later edits the plan.
ALTER TABLE payments
  ADD COLUMN IF NOT EXISTS plan_id UUID REFERENCES plans(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS children_count INT,
  ADD COLUMN IF NOT EXISTS period_days INT,
  ADD COLUMN IF NOT EXISTS status_check_started_at TIMESTAMPTZ;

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

-- Atomically record a Daraja result and grant/extend the subscription once.
CREATE OR REPLACE FUNCTION process_mpesa_callback(
  p_checkout_request_id TEXT,
  p_amount NUMERIC,
  p_receipt TEXT,
  p_result_code INT,
  p_result_desc TEXT,
  p_raw_callback JSONB
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_payment payments%ROWTYPE;
  v_subscription subscriptions%ROWTYPE;
  v_subscription_id UUID;
  v_status TEXT;
BEGIN
  SELECT * INTO v_payment
  FROM payments
  WHERE checkout_request_id = p_checkout_request_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('status', 'not_found');
  END IF;

  IF v_payment.status <> 'pending' THEN
    RETURN jsonb_build_object('id', v_payment.id, 'status', v_payment.status);
  END IF;

  IF p_result_code = 0 AND p_amount IS NOT NULL AND p_amount <> v_payment.amount_kes THEN
    UPDATE payments
    SET status = 'failed',
        result_code = p_result_code,
        result_desc = format('Amount mismatch: expected %s, received %s', v_payment.amount_kes, p_amount),
        mpesa_receipt = p_receipt,
        raw_callback = p_raw_callback,
        updated_at = NOW()
    WHERE id = v_payment.id;
    RETURN jsonb_build_object('id', v_payment.id, 'status', 'failed', 'reason', 'amount_mismatch');
  END IF;

  IF p_result_code = 0 THEN
    IF v_payment.period_days IS NULL OR v_payment.period_days < 1 THEN
      UPDATE payments
      SET status = 'failed',
          result_code = p_result_code,
          result_desc = 'Payment plan period is missing or invalid',
          mpesa_receipt = p_receipt,
          raw_callback = p_raw_callback,
          updated_at = NOW()
      WHERE id = v_payment.id;
      RETURN jsonb_build_object('id', v_payment.id, 'status', 'failed', 'reason', 'invalid_plan_period');
    END IF;

    PERFORM pg_advisory_xact_lock(hashtext(v_payment.parent_id::TEXT));
    SELECT * INTO v_subscription
    FROM subscriptions
    WHERE parent_id = v_payment.parent_id
      AND status = 'active'
      AND ends_at > NOW()
    ORDER BY ends_at DESC
    LIMIT 1
    FOR UPDATE;

    IF FOUND THEN
      UPDATE subscriptions
      SET plan_id = v_payment.plan_id,
          children_count = COALESCE(v_payment.children_count, 1),
          ends_at = GREATEST(NOW(), v_subscription.ends_at) + make_interval(days => v_payment.period_days),
          updated_at = NOW()
      WHERE id = v_subscription.id
      RETURNING id INTO v_subscription_id;
    ELSE
      INSERT INTO subscriptions (
        parent_id, plan_id, children_count, status, starts_at, ends_at, is_trial
      ) VALUES (
        v_payment.parent_id,
        v_payment.plan_id,
        COALESCE(v_payment.children_count, 1),
        'active',
        NOW(),
        NOW() + make_interval(days => v_payment.period_days),
        FALSE
      )
      RETURNING id INTO v_subscription_id;
    END IF;

    v_status := 'success';
  ELSE
    v_status := CASE
      WHEN p_result_code = 1032 THEN 'cancelled'
      WHEN p_result_code = 1037 THEN 'timeout'
      ELSE 'failed'
    END;
  END IF;

  UPDATE payments
  SET subscription_id = v_subscription_id,
      status = v_status,
      result_code = p_result_code,
      result_desc = p_result_desc,
      mpesa_receipt = p_receipt,
      raw_callback = p_raw_callback,
      updated_at = NOW()
  WHERE id = v_payment.id;

  RETURN jsonb_build_object('id', v_payment.id, 'status', v_status);
END;
$$;

REVOKE ALL ON FUNCTION process_mpesa_callback(TEXT, NUMERIC, TEXT, INT, TEXT, JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION process_mpesa_callback(TEXT, NUMERIC, TEXT, INT, TEXT, JSONB) TO service_role;

-- Free trials are explicitly activated, one per parent, and are independent of
-- pilot access. The row lock prevents simultaneous activations from both winning.
CREATE OR REPLACE FUNCTION activate_family_free_trial(p_parent_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_parent users%ROWTYPE;
  v_children_count INT;
  v_subscription_id UUID;
BEGIN
  SELECT * INTO v_parent
  FROM users
  WHERE id = p_parent_id AND role = 'parent'
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', FALSE, 'status', 404, 'message', 'Parent account not found');
  END IF;

  IF COALESCE(v_parent.has_used_trial, FALSE) THEN
    RETURN jsonb_build_object('success', FALSE, 'status', 409, 'message', 'Free trial has already been used');
  END IF;

  SELECT COUNT(*) INTO v_children_count
  FROM users
  WHERE parent_id = p_parent_id AND role = 'learner';

  UPDATE users SET has_used_trial = TRUE, updated_at = NOW() WHERE id = p_parent_id;
  INSERT INTO subscriptions (
    parent_id, children_count, status, starts_at, ends_at, is_trial
  ) VALUES (
    p_parent_id, v_children_count, 'active', NOW(), NOW() + INTERVAL '3 days', TRUE
  )
  RETURNING id INTO v_subscription_id;

  RETURN jsonb_build_object(
    'success', TRUE,
    'subscription_id', v_subscription_id,
    'ends_at', NOW() + INTERVAL '3 days'
  );
END;
$$;

REVOKE ALL ON FUNCTION activate_family_free_trial(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION activate_family_free_trial(UUID) TO service_role;
