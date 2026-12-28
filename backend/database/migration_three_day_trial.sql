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
