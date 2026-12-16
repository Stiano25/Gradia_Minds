ALTER TABLE users
  ADD COLUMN IF NOT EXISTS whatsapp_reminders_enabled BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE users
  ALTER COLUMN whatsapp_reminders_enabled SET DEFAULT FALSE;

UPDATE users
SET whatsapp_reminders_enabled = FALSE
WHERE whatsapp_reminders_enabled IS NULL;

ALTER TABLE users
  ALTER COLUMN whatsapp_reminders_enabled SET NOT NULL;

-- Reminder tracking columns on subscriptions to prevent duplicate notifications
ALTER TABLE subscriptions
  ADD COLUMN IF NOT EXISTS expiry_reminder_sent_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS grace_reminder_sent_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS expired_reminder_sent_at TIMESTAMPTZ;

-- Index for fast lookup of active subscriptions approaching or past ends_at
CREATE INDEX IF NOT EXISTS idx_subscriptions_active_ends_at
  ON subscriptions (ends_at)
  WHERE status = 'active';

-- Transition elapsed subscriptions from 'active' to 'expired' after the 1-hour grace period.
CREATE OR REPLACE FUNCTION expire_elapsed_subscriptions(
  p_grace_interval INTERVAL DEFAULT INTERVAL '1 hour'
) RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE
  v_updated_count INT := 0;
BEGIN
  UPDATE subscriptions
  SET status = 'expired',
      updated_at = NOW()
  WHERE status = 'active'
    AND ends_at + p_grace_interval <= NOW();

  GET DIAGNOSTICS v_updated_count = ROW_COUNT;
  RETURN v_updated_count;
END;
$$;

REVOKE ALL ON FUNCTION expire_elapsed_subscriptions(INTERVAL) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION expire_elapsed_subscriptions(INTERVAL) TO service_role;
