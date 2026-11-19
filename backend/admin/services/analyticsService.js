// Admin analytics, built on skill-map steps (not the old lessons table): step content, learner progress and BKT evidence.
import { getDbClient } from '../../config/supabase.js';
import { User } from '../../models/User.js';
import { SkillAttempt, SkillMastery } from '../../models/SkillAttempt.js';
import { SKILL_STEPS } from '../../engine/skillMap/index.js';
import { computeStepState, STEP_STATES } from '../../engine/rules/bktState.js';

const STEP_KEY = /^step:([^:]+)$/;

const emptyStates = () => Object.fromEntries(STEP_STATES.map((s) => [s, 0]));

export const getAnalytics = async () => {
  const db = getDbClient();
  const users = await User.findAll();
  const learners = users.filter((u) => u.role === 'learner');
  const learnerIds = learners.map((u) => u.id);

  const [contentRes, stepStateRes, masteryRows, attempts] = await Promise.all([
    db.from('step_content').select('step_id, status'),
    db.from('learner_step_state').select('learner_id, step_id, state'),
    SkillMastery.findByUserIds(learnerIds),
    SkillAttempt.listByUserIds(learnerIds, { limitPerUser: 5000 })
  ]);
  if (contentRes.error) throw contentRes.error;
  if (stepStateRes.error) throw stepStateRes.error;

  const gradeOf = new Map(SKILL_STEPS.map((s) => [s.id, s.grade]));
  const byGrade = {};
  for (const s of SKILL_STEPS) {
    byGrade[s.grade] ??= { steps: 0, approved: 0 };
    byGrade[s.grade].steps += 1;
  }

  const content = { approved: 0, draft: 0, rejected: 0 };
  const approvedSteps = new Set();
  for (const row of contentRes.data || []) {
    if (row.status in content) content[row.status] += 1;
    if (row.status === 'approved' && !approvedSteps.has(row.step_id)) {
      approvedSteps.add(row.step_id);
      const g = gradeOf.get(row.step_id);
      if (g !== undefined) byGrade[g].approved += 1;
    }
  }

  // Learner progress from the stored step states.
  const progress = { stepsStarted: 0, stepsFinished: 0, stepsParked: 0, needsHelp: 0 };
  for (const row of stepStateRes.data || []) {
    let st = row.state;
    if (typeof st === 'string') { try { st = JSON.parse(st); } catch { continue; } }
    if (!st || typeof st !== 'object') continue;
    progress.stepsStarted += 1;
    if (st.status === 'finished') progress.stepsFinished += 1;
    if (st.needsHelp) progress.needsHelp += 1;
    if (Number(st.parkedUntil) > Date.now()) progress.stepsParked += 1;
  }

  // BKT per learner and step: same rules the path uses.
  const pKnowByKey = new Map(masteryRows.map((m) => [`${m.userId}|${m.learningOutcomeKey}`, m.bktPKnow]));
  const attemptsByKey = new Map();
  for (const a of attempts) {
    if (!STEP_KEY.test(a.learningOutcomeKey || '')) continue;
    const k = `${a.userId}|${a.learningOutcomeKey}`;
    if (!attemptsByKey.has(k)) attemptsByKey.set(k, []);
    attemptsByKey.get(k).push(a);
  }
  const byState = emptyStates();
  let pSum = 0;
  let pCount = 0;
  let answers = 0;
  const learnersWithEvidence = new Set();
  for (const [key, list] of attemptsByKey) {
    list.sort((x, y) => String(x.createdAt).localeCompare(String(y.createdAt)));
    const pKnow = pKnowByKey.get(key);
    answers += list.filter((a) => a.independent === true).length;
    learnersWithEvidence.add(key.split('|')[0]);
    const res = computeStepState({ pKnow, attempts: list });
    if (res.available && res.state) byState[res.state] += 1;
    if (Number.isFinite(pKnow)) { pSum += pKnow; pCount += 1; }
  }

  return {
    users: { total: users.length, learners: learners.length, admins: users.filter((u) => u.role === 'admin').length },
    steps: {
      total: SKILL_STEPS.length,
      withApprovedContent: approvedSteps.size,
      byGrade
    },
    content,
    learning: {
      learnersWithEvidence: learnersWithEvidence.size,
      stepsTracked: attemptsByKey.size,
      independentAnswers: answers,
      averagePKnow: pCount ? Number((pSum / pCount).toFixed(2)) : null,
      byState,
      ...progress
    }
  };
};

import { buildInsights, buildDemoInputs } from './analyticsInsights.js';

/** Rich analytics. demo=true swaps in generated, clearly-labelled sample data (nothing is written to the database). */
export const getInsights = async ({ grade, days, demo } = {}) => {
  const steps = SKILL_STEPS.map((s) => ({ id: s.id, grade: s.grade, subStrand: s.subStrand, title: s.title, childTitle: s.childTitle }));
  let input;
  if (demo) {
    input = buildDemoInputs({ steps });
  } else {
    const users = await User.findAll();
    const learners = users.filter((u) => u.role === 'learner').map((u) => ({ id: u.id, grade: u.grade }));
    const ids = learners.map((l) => l.id);
    const [mastery, attempts] = await Promise.all([
      SkillMastery.findByUserIds(ids),
      SkillAttempt.listByUserIds(ids, { limitPerUser: 5000 })
    ]);
    input = { learners, attempts, mastery };
  }
  const out = buildInsights({ ...input, steps, filters: { grade, days } });
  return { ...out, demo: Boolean(demo) };
};
