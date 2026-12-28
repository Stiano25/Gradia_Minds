-- ============================================================================
-- Gradia Minds: Reset Development/Test Data Before Go-Live
-- ============================================================================
-- Run this in Supabase SQL Editor ONLY after taking a backup first
-- (Supabase Dashboard -> Database -> Backups, or `npm run backup`).
--
-- KEPT (curriculum, lessons & platform config):
--   curriculum_designs, subjects, strands, sub_strands, lessons, notes,
--   quizzes, curriculum_outcomes, units, prerequisite_edges,
--   knowledge_documents, knowledge_chunks, question_bank_entries,
--   step_content, bkt_skill_params, plans
--
-- WIPED (test users, families, learning activity, billing, WhatsApp logs):
--   whatsapp_webhook_events, whatsapp_messages, whatsapp_consent_events,
--   payments, subscriptions, parent_weekly_actions, consent_records,
--   parent_child_links, adaptive_modality_signal_log,
--   prerequisite_remediation_events, prerequisite_edge_jobs,
--   question_bank_serves, lesson_rewards, learner_round_checkins,
--   learner_node_answers, learner_step_state, learner_lesson_selections,
--   learner_lesson_state, skill_attempts, skill_mastery, lesson_progress,
--   learner_profiles, users
--
-- Safety: Does NOT use TRUNCATE ... CASCADE. Clears `lessons.approved_by`
-- (preserving every lesson row), then deletes rows in explicit FK order inside
-- a single transaction so nothing unexpected can be cascaded or dropped.
--
-- After running this script, recreate your admin accounts with:
--   cd backend
--   npm run create-admin -- sebastian.admin@gradiaminds.com "<strong-password>" "Sebastian Admin"
--   npm run create-admin -- nzemia.admin@gradiaminds.com "<strong-password>" "Nzemia Admin"
-- ============================================================================

BEGIN;

-- 1. Detach reviewer FK on lessons so deleting `users` succeeds without touching lessons.
UPDATE lessons
SET approved_by = NULL
WHERE approved_by IS NOT NULL;

-- 2. Wipe dev/test tables if they exist (child tables before parent tables).
DO $$
DECLARE
  v_table TEXT;
  v_tables TEXT[] := ARRAY[
    'whatsapp_webhook_events',
    'whatsapp_messages',
    'whatsapp_consent_events',
    'payments',
    'subscriptions',
    'parent_weekly_actions',
    'consent_records',
    'parent_child_links',
    'adaptive_modality_signal_log',
    'prerequisite_remediation_events',
    'prerequisite_edge_jobs',
    'question_bank_serves',
    'lesson_rewards',
    'learner_round_checkins',
    'learner_node_answers',
    'learner_step_state',
    'learner_lesson_selections',
    'learner_lesson_state',
    'skill_attempts',
    'skill_mastery',
    'lesson_progress',
    'learner_profiles',
    'users'
  ];
BEGIN
  FOREACH v_table IN ARRAY v_tables LOOP
    IF to_regclass('public.' || v_table) IS NOT NULL THEN
      EXECUTE format('DELETE FROM public.%I', v_table);
      RAISE NOTICE 'Cleared table: %', v_table;
    ELSE
      RAISE NOTICE 'Skipped missing table: %', v_table;
    END IF;
  END LOOP;
END;
$$;

COMMIT;

-- 3. Verification counts (content preserved, dev users/activity cleared).
SELECT 'lessons' AS table_name, COUNT(*) AS row_count FROM lessons
UNION ALL SELECT 'subjects', COUNT(*) FROM subjects
UNION ALL SELECT 'strands', COUNT(*) FROM strands
UNION ALL SELECT 'sub_strands', COUNT(*) FROM sub_strands
UNION ALL SELECT 'quizzes', COUNT(*) FROM quizzes
UNION ALL SELECT 'notes', COUNT(*) FROM notesall good.
UNION ALL SELECT 'plans', COUNT(*) FROM plans
UNION ALL SELECT 'users', COUNT(*) FROM users
UNION ALL SELECT 'subscriptions', COUNT(*) FROM subscriptions
UNION ALL SELECT 'payments', COUNT(*) FROM payments;
