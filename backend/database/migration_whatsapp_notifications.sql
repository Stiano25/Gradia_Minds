ALTER TABLE users
  ADD COLUMN IF NOT EXISTS whatsapp_reminders_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS whatsapp_reminders_updated_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS whatsapp_reminders_source TEXT;

CREATE TABLE IF NOT EXISTS whatsapp_consent_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  enabled BOOLEAN NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('signup', 'settings', 'whatsapp_start', 'whatsapp_stop', 'provider_unsubscribed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_whatsapp_consent_parent_created
  ON whatsapp_consent_events(parent_id, created_at DESC);

CREATE TABLE IF NOT EXISTS whatsapp_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_parent_id UUID REFERENCES users(id) ON DELETE SET NULL,
  recipient_phone TEXT NOT NULL,
  message_type TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('automatic', 'admin')),
  body TEXT NOT NULL,
  dedupe_key TEXT UNIQUE,
  idempotency_key TEXT NOT NULL UNIQUE,
  provider_message_id TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'sending', 'queued', 'sent', 'delivered', 'read', 'failed')),
  attempt_count INTEGER NOT NULL DEFAULT 0,
  retryable BOOLEAN NOT NULL DEFAULT TRUE,
  next_attempt_at TIMESTAMPTZ,
  error_code TEXT,
  error_message TEXT,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sent_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  read_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_whatsapp_messages_pending
  ON whatsapp_messages(status, next_attempt_at, created_at);

CREATE INDEX IF NOT EXISTS idx_whatsapp_messages_parent_created
  ON whatsapp_messages(recipient_parent_id, created_at DESC);

CREATE TABLE IF NOT EXISTS whatsapp_webhook_events (
  event_id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE whatsapp_consent_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_webhook_events ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE whatsapp_consent_events, whatsapp_messages, whatsapp_webhook_events
  FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE whatsapp_consent_events, whatsapp_messages, whatsapp_webhook_events
  TO service_role;

CREATE OR REPLACE FUNCTION set_whatsapp_preference(
  p_parent_id UUID,
  p_enabled BOOLEAN,
  p_source TEXT
) RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
BEGIN
  IF p_source NOT IN ('signup', 'settings', 'whatsapp_start', 'whatsapp_stop', 'provider_unsubscribed') THEN
    RAISE EXCEPTION 'Invalid WhatsApp preference source';
  END IF;

  UPDATE public.users
  SET whatsapp_reminders_enabled = p_enabled,
      whatsapp_reminders_updated_at = NOW(),
      whatsapp_reminders_source = p_source,
      updated_at = NOW()
  WHERE id = p_parent_id
    AND role = 'parent';

  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;

  INSERT INTO public.whatsapp_consent_events(parent_id, enabled, source)
  VALUES (p_parent_id, p_enabled, p_source);

  RETURN TRUE;
END;
$$;

REVOKE ALL ON FUNCTION set_whatsapp_preference(UUID, BOOLEAN, TEXT)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION set_whatsapp_preference(UUID, BOOLEAN, TEXT)
  TO service_role;
