/**
 * One-shot recompute of skill_mastery: status and p(Know) from a full BKT
 * replay (retries skipped, guess rate by format). Run after
 * migration_attempt_evidence.sql and after any BKT parameter change.
 *
 * Usage:
 *   node scripts/recompute-skill-mastery.js           # dry-run (default)
 *   node scripts/recompute-skill-mastery.js --apply   # write updates
 *
 * Not an automatic migration — run only after confirming no real end-users
 * (or accepting that existing "mastered" badges may change).
 */
import 'dotenv/config';
import { pathToFileURL } from 'node:url';
import { getDbClient } from '../config/supabase.js';
import { SkillAttempt, SkillMastery, BktSkillParams } from '../models/SkillAttempt.js';
import { BKT_DEFAULTS, replayBkt, statusFromBkt } from '../utils/bkt.js';

const APPLY = process.argv.includes('--apply');
// --emails=a@x.com,b@x.com limits the recompute to those accounts.
const EMAILS = (process.argv.find((a) => a.startsWith('--emails=')) || '').slice(9).split(',').map((e) => e.trim().toLowerCase()).filter(Boolean);

/**
 * Final status after replaying the full history: BKT p(Know) (retries skipped,
 * guess by format), with the 2-fail scaffolding alarm from the main-question
 * streak. Same rule as SkillMastery.applyAttemptAndBkt.
 */
export const statusFromAttempts = (attemptsOldestFirst, params = BKT_DEFAULTS) => {
  let consecutiveFails = 0;
  let lastSuccessGrade = null;
  let preferredModalityObserved = null;
  let skillFocus = null;
  let currentGradeLevel = null;
  let lastMain = null;

  for (const a of attemptsOldestFirst) {
    skillFocus = a.skillFocus || skillFocus;
    currentGradeLevel = a.gradeLevel || currentGradeLevel;
    if (a.twinRole === 'twist') continue;
    lastMain = a;
    if (a.correct) {
      consecutiveFails = 0;
      lastSuccessGrade = a.gradeLevel || lastSuccessGrade;
      if (a.modalityShown && a.modalityShown !== 'mixed') {
        preferredModalityObserved = a.modalityShown;
      }
    } else {
      consecutiveFails += 1;
    }
  }

  const { pKnow, observations } = replayBkt(attemptsOldestFirst, params);
  const status = lastMain
    ? statusFromBkt({ correct: !!lastMain.correct, consecutiveFails, pKnow, observations })
    : 'unknown';

  return {
    status,
    pKnow,
    observations,
    consecutiveFailsAtLevel: consecutiveFails,
    lastSuccessGrade,
    preferredModalityObserved,
    skillFocus,
    currentGradeLevel
  };
};

async function preflight() {
  const db = getDbClient();
  const { data: masteryUsers, error: e1 } = await db
    .from('skill_mastery')
    .select('user_id');
  if (e1) throw e1;
  const { data: attemptUsers, error: e2 } = await db
    .from('skill_attempts')
    .select('user_id');
  if (e2) throw e2;

  const masteryDistinct = new Set((masteryUsers || []).map((r) => r.user_id));
  const attemptDistinct = new Set((attemptUsers || []).map((r) => r.user_id));
  console.log('Preflight:');
  console.log(`  skill_mastery rows: ${(masteryUsers || []).length}, distinct users: ${masteryDistinct.size}`);
  console.log(`  skill_attempts rows: ${(attemptUsers || []).length}, distinct users: ${attemptDistinct.size}`);
  console.log(
    '  Confirm these are test/dev accounts only before --apply (mastered badges may change).'
  );
  return { masteryDistinct, attemptDistinct };
}

async function recomputeAll() {
  const db = getDbClient();
  const { data: pairs, error } = await db
    .from('skill_attempts')
    .select('user_id, learning_outcome_key');
  if (error) throw error;

  const keySet = new Set();
  for (const row of pairs || []) {
    if (row.user_id && row.learning_outcome_key) {
      keySet.add(`${row.user_id}::${row.learning_outcome_key}`);
    }
  }

  // Also include mastery rows with no attempts (leave as-is / demote unknown)
  const { data: masteryRows, error: mErr } = await db.from('skill_mastery').select('*');
  if (mErr) throw mErr;
  for (const row of masteryRows || []) {
    keySet.add(`${row.user_id}::${row.learning_outcome_key}`);
  }

  let allowed = null;
  if (EMAILS.length) {
    const { data: us, error: uErr } = await db.from('users').select('id, email');
    if (uErr) throw uErr;
    allowed = new Set((us || []).filter((u) => EMAILS.includes(String(u.email).toLowerCase())).map((u) => u.id));
    console.log(`Limited to ${allowed.size} account(s) by --emails`);
  }

  let changed = 0;
  let unchanged = 0;

  for (const compound of keySet) {
    const [userId, learningOutcomeKey] = compound.split('::');
    if (allowed && !allowed.has(userId)) continue;
    const oldestFirst = await SkillAttempt.listByUserOutcomeAll(userId, learningOutcomeKey, {
      limit: 500
    });
    const params = await BktSkillParams.getOrCreate(learningOutcomeKey);
    const derived = statusFromAttempts(oldestFirst, params);
    const existing = await SkillMastery.findByUserAndOutcome(userId, learningOutcomeKey);

    if (!oldestFirst.length) {
      // No attempts — leave row alone
      unchanged += 1;
      continue;
    }

    const nextStatus = derived.status;
    const pKnowChanged =
      existing?.bktPKnow == null || Math.abs(existing.bktPKnow - derived.pKnow) > 1e-6;
    if (existing?.status === nextStatus && !pKnowChanged) {
      unchanged += 1;
      continue;
    }

    console.log(
      `${APPLY ? 'UPDATE' : 'WOULD'} ${userId.slice(0, 8)}… / ${learningOutcomeKey.slice(0, 12)}… ` +
        `${existing?.status || 'none'} → ${nextStatus} ` +
        `(p(Know) ${existing?.bktPKnow?.toFixed?.(2) ?? '–'} → ${derived.pKnow.toFixed(2)}, n=${derived.observations})`
    );
    changed += 1;

    if (APPLY) {
      await db.from('skill_mastery').upsert(
        {
          user_id: userId,
          learning_outcome_key: learningOutcomeKey,
          skill_focus: derived.skillFocus || existing?.skillFocus || null,
          status: nextStatus,
          consecutive_fails_at_level: derived.consecutiveFailsAtLevel,
          current_grade_level: derived.currentGradeLevel || existing?.currentGradeLevel || null,
          last_success_grade: derived.lastSuccessGrade || existing?.lastSuccessGrade || null,
          preferred_modality_observed:
            derived.preferredModalityObserved || existing?.preferredModalityObserved || null,
          updated_at: new Date().toISOString(),
          bkt_p_know: derived.pKnow,
          bkt_n_observations: derived.observations,
          bkt_updated_at: new Date().toISOString()
        },
        { onConflict: 'user_id,learning_outcome_key' }
      );
    }
  }

  console.log(`Done. changed=${changed} unchanged=${unchanged} apply=${APPLY}`);
}

async function main() {
  await preflight();
  await recomputeAll();
}

// pathToFileURL handles Windows drive letters and backslashes.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
