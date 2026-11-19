import { parseGradeNumber } from '../../utils/complexityBands.js';
import { buildMap, sectionTitle } from '../../learner/services/stepPathService.js';
import { getStep, stepsForSubStrand } from '../../engine/skillMap/index.js';
import { computeStepState } from '../../engine/rules/bktState.js';
import { beforeAfterForStep } from '../../parent/services/beforeAfter.js';

export const MAX_REPORT_LEARNERS = 50;

/** A step still in Building counts as a weakness once it has this many independent answers and accuracy at or below the percent. */
export const BUILDING_WEAK_MIN_ANSWERS = 3;
export const BUILDING_WEAK_MAX_PERCENT = 50;
/** Answers saved within this many ms of each other, for the same step, belong to one activity. */
export const ACTIVITY_GAP_MS = 10 * 1000;
export const RECENT_ACTIVITY_LIMIT = 10;

const STRONG_STATES = ['Mastered', 'Secure'];

/** Readable name for a skill key: `step:<id>` shows the step summary (or outcome), `step:<id>:why` shows "Knows why: ...". Other keys keep the fallback. */
export const skillDisplayName = (key, fallback) => {
  const m = /^step:(.+?)(:why)?$/.exec(String(key || ''));
  const step = m ? getStep(m[1]) : null;
  const text = step && (step.summary || step.outcome);
  if (!text) return fallback;
  return m[2] ? `Knows why: ${text}` : text;
};

export const mapSkill = (row) => ({
  skillFocus: skillDisplayName(row.learningOutcomeKey, row.skillFocus || row.learningOutcomeKey || 'Skill'),
  learningOutcomeKey: row.learningOutcomeKey,
  status: row.status || 'unknown',
  bktPKnow: row.bktPKnow == null ? null : Number(row.bktPKnow),
  bktNObservations: row.bktNObservations == null ? null : Number(row.bktNObservations),
  preferredModality: row.preferredModalityObserved || null,
  consecutiveFailsAtLevel: row.consecutiveFailsAtLevel ?? 0,
  updatedAt: row.updatedAt || null
});

/** Finished steps for a learner from learner_step_state rows ({ stepId: state }), counted like the journey map. Missing/odd grade gives zeros. */
export const summarizeSteps = (stepStates = {}, grade = null, now = Date.now()) => {
  const empty = { finished: 0, total: 0, sections: [] };
  const g = parseGradeNumber(typeof grade === 'string' ? grade.replace(/^\s*grade\s*/i, '') : grade);
  if (!Number.isFinite(g)) return empty;
  try {
    const map = buildMap(stepStates || {}, g, now);
    const sections = map.sections.map(({ key, title, done, total }) => ({ key, title, done, total }));
    return {
      finished: sections.reduce((n, x) => n + x.done, 0),
      total: sections.reduce((n, x) => n + x.total, 0),
      sections
    };
  } catch {
    return empty;
  }
};

const pct = (correct, total) => (total > 0 ? Math.round((correct / total) * 100) : null);
const ms = (row) => Date.parse(row.createdAt) || 0;
const stepName = (step) => step.childTitle || step.title || step.summary || step.id;

const noteFor = (state, correct, answers) => {
  if (state === 'Secure') return 'Gets this right, on different days and in different ways.';
  if (state === 'Mastered') return 'Gets this right nearly every time.';
  if (state === 'Almost') return 'Nearly there. A little more practice will lock it in.';
  if (state === 'Struggling') return 'Gets most answers wrong, even after several tries.';
  if (state === 'Stuck') return 'Still finding this hard after trying on more than one day.';
  return `Still learning this: ${correct} of ${answers} right so far.`;
};

/**
 * Per-step view of one learner from skill_attempts (keys `step:<id>`) and skill_mastery (the BKT p(Know)).
 * State labels and accuracy are not stored: they are computed here with the same computeStepState the Learn path uses.
 */
const analyseSteps = (attempts, masteryRows) => {
  const pKnowByKey = new Map();
  for (const row of masteryRows || []) pKnowByKey.set(row.learningOutcomeKey, row.bktPKnow);
  const byStep = new Map();
  const whyByStep = new Map();
  for (const a of attempts || []) {
    const m = /^step:(.+?)(:why)?$/.exec(String(a.learningOutcomeKey || ''));
    if (!m || !getStep(m[1])) continue;
    const bucket = m[2] ? whyByStep : byStep;
    if (!bucket.has(m[1])) bucket.set(m[1], []);
    bucket.get(m[1]).push(a);
  }
  const items = [];
  for (const [stepId, rows] of byStep) {
    rows.sort((a, b) => ms(a) - ms(b));
    const step = getStep(stepId);
    const result = computeStepState({
      pKnow: pKnowByKey.get(`step:${stepId}`),
      attempts: rows.map((r) => ({ correct: r.correct === true, independent: r.independent, evidenceDay: r.evidenceDay, interactionType: r.interactionType }))
    });
    const independent = rows.filter((r) => r.independent === true);
    const correct = independent.filter((r) => r.correct === true).length;
    const state = result.available ? result.state : null;
    items.push({
      stepId,
      name: stepName(step),
      strandKey: step.subStrand,
      strand: sectionTitle(step.subStrand),
      state,
      accuracyPercent: pct(correct, independent.length),
      answers: independent.length,
      correct,
      lastSeen: rows[rows.length - 1].createdAt || null,
      note: state ? noteFor(state, correct, independent.length) : null
    });
  }
  return { items, whyByStep, byStep };
};

const isWeak = (item) =>
  item.state === 'Struggling' || item.state === 'Stuck' ||
  (item.state === 'Building' && item.answers >= BUILDING_WEAK_MIN_ANSWERS && item.accuracyPercent <= BUILDING_WEAK_MAX_PERCENT);

const weakRank = { Stuck: 0, Struggling: 1, Building: 2 };

/** One activity = one step's answers saved close together (a round saves all its items at once). */
const recentActivities = (byStep) => {
  const sessions = [];
  for (const [stepId, rows] of byStep) {
    const step = getStep(stepId);
    let current = null;
    for (const r of rows) {
      if (current && current.total < 10 && ms(r) - current.lastMs <= ACTIVITY_GAP_MS) {
        current.total += 1; if (r.correct === true) current.correct += 1; current.lastMs = ms(r); current.at = r.createdAt;
      } else {
        current = { stepId, name: stepName(step), strand: sectionTitle(step.subStrand), at: r.createdAt, lastMs: ms(r), correct: r.correct === true ? 1 : 0, total: 1 };
        sessions.push(current);
      }
    }
  }
  return sessions.sort((a, b) => b.lastMs - a.lastMs).slice(0, RECENT_ACTIVITY_LIMIT).map(({ lastMs, ...rest }) => rest);
};

export const buildReportPayload = ({
  learner,
  masteryRows = [],
  attempts = [],
  stepStates = {},
  generatedAt = new Date().toISOString()
}) => {
  const stepProgress = summarizeSteps(stepStates, learner?.grade);
  const { items, whyByStep, byStep } = analyseSteps(attempts, masteryRows);

  const strengths = items.filter((i) => STRONG_STATES.includes(i.state))
    .sort((a, b) => (a.state === b.state ? (b.accuracyPercent ?? 0) - (a.accuracyPercent ?? 0) : a.state === 'Secure' ? -1 : 1));
  const weaknesses = items.filter(isWeak)
    .sort((a, b) => (weakRank[a.state] - weakRank[b.state]) || ((a.accuracyPercent ?? 0) - (b.accuracyPercent ?? 0)));
  const steady = items.filter((i) => i.state && !STRONG_STATES.includes(i.state) && !isWeak(i));

  // Strand breakdown: the learner's grade sections first (so untouched strands show 0), then strands only reached through other grades' steps.
  const strands = new Map();
  for (const s of stepProgress.sections) strands.set(s.key, { key: s.key, title: s.title, stepsFinished: s.done, stepsTotal: s.total, stepsStarted: 0, correct: 0, answers: 0, states: {}, whyRight: 0 });
  const strandFor = (step) => {
    if (!strands.has(step.subStrand)) {
      strands.set(step.subStrand, { key: step.subStrand, title: sectionTitle(step.subStrand), stepsFinished: 0, stepsTotal: stepsForSubStrand(step.grade, step.subStrand).length, stepsStarted: 0, correct: 0, answers: 0, states: {}, whyRight: 0 });
    }
    return strands.get(step.subStrand);
  };
  const startedIds = new Set([...Object.keys(stepStates || {}).filter((id) => getStep(id)), ...byStep.keys()]);
  const inGrade = new Set(stepProgress.sections.map((s) => s.key));
  for (const id of startedIds) {
    const step = getStep(id);
    const strand = strandFor(step);
    strand.stepsStarted += 1;
    if (!inGrade.has(step.subStrand) && stepStates[id]?.status === 'finished') strand.stepsFinished += 1;
  }
  for (const item of items) {
    const strand = strandFor(getStep(item.stepId));
    strand.answers += item.answers;
    strand.correct += item.correct;
    if (item.state) strand.states[item.state] = (strand.states[item.state] || 0) + 1;
  }

  // "Knows why": the picture why-card saves only right answers (two rows each), so this is a count of right answers, not an accuracy.
  const whySteps = [];
  let whyRightTotal = 0;
  for (const [stepId, rows] of whyByStep) {
    const ids = new Set(rows.map((r) => String(r.questionId || '').replace(/:1$/, '')).filter(Boolean));
    const rightCount = ids.size || Math.ceil(rows.length / 2);
    const step = getStep(stepId);
    whyRightTotal += rightCount;
    strandFor(step).whyRight += rightCount;
    whySteps.push({ stepId, name: stepName(step), strand: sectionTitle(step.subStrand), rightCount });
  }
  whySteps.sort((a, b) => b.rightCount - a.rightCount);
  const whyAskedIds = new Set([...Object.entries(stepStates || {}).filter(([id, st]) => getStep(id) && st?.whyAsked).map(([id]) => id), ...whyByStep.keys()]);

  const attemptsByStep = new Map();
  for (const [stepId, rows] of byStep) attemptsByStep.set(stepId, rows.map((r) => ({ at: ms(r), correct: r.correct === true, independent: r.independent === true })));
  const parentHelp = Object.entries(stepStates || {})
    .filter(([id, st]) => getStep(id) && st?.needsHelp === true && Number.isFinite(st.flaggedAt))
    .map(([id, st]) => {
      const step = getStep(id);
      const result = beforeAfterForStep({ stepId: id, label: stepName(step), state: st, attempts: attemptsByStep.get(id) || [] });
      return result ? { ...result, strand: sectionTitle(step.subStrand) } : null;
    })
    .filter(Boolean);

  const independentAll = items.reduce((n, i) => n + i.answers, 0);
  const correctAll = items.reduce((n, i) => n + i.correct, 0);

  return {
    learner,
    generatedAt,
    summary: {
      stepsFinished: stepProgress.finished,
      stepsTotal: stepProgress.total,
      stepsStarted: startedIds.size,
      strengthsCount: strengths.length,
      weaknessesCount: weaknesses.length,
      attemptCount: independentAll,
      accuracyPercent: pct(correctAll, independentAll)
    },
    stepProgress,
    strengths,
    weaknesses,
    steady,
    strandBreakdown: [...strands.values()].map((s) => ({ ...s, accuracyPercent: pct(s.correct, s.answers) })),
    recentActivities: recentActivities(byStep),
    knowsWhy: { rightCount: whyRightTotal, stepsAsked: whyAskedIds.size, steps: whySteps.slice(0, 10) },
    parentHelp
  };
};

const tallySteps = (reports, side) => {
  const map = new Map();
  for (const report of reports) {
    const name = report.learner?.name || 'Learner';
    for (const item of report[side] || []) {
      if (!map.has(item.stepId)) map.set(item.stepId, { stepId: item.stepId, name: item.name, strand: item.strand, learnerCount: 0, learnerNames: [] });
      const row = map.get(item.stepId);
      row.learnerCount += 1;
      if (row.learnerNames.length < 8) row.learnerNames.push(name);
    }
  }
  return [...map.values()].sort((a, b) => b.learnerCount - a.learnerCount).slice(0, 10);
};

export const buildClassInsights = (reports = []) => {
  const needsAttention = reports
    .filter((report) => {
      const weak = report.summary?.weaknessesCount || 0;
      const strong = report.summary?.strengthsCount || 0;
      return weak >= 3 || weak > strong;
    })
    .map((report) => ({
      id: report.learner?.id,
      name: report.learner?.name,
      grade: report.learner?.grade || null,
      weaknessesCount: report.summary?.weaknessesCount || 0,
      strengthsCount: report.summary?.strengthsCount || 0,
      accuracyPercent: report.summary?.accuracyPercent ?? null
    }))
    .sort((a, b) => b.weaknessesCount - a.weaknessesCount);

  return {
    learnerCount: reports.length,
    commonWeaknesses: tallySteps(reports, 'weaknesses'),
    commonStrengths: tallySteps(reports, 'strengths'),
    needsAttention
  };
};
