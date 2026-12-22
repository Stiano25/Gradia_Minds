import { getDbClient } from '../../config/supabase.js';
import { User } from '../../models/User.js';
import * as skillMap from '../../engine/skillMap/index.js';
import { PARENT_WEEKLY_TARGET_DAYS, PARENT_WEEKLY_TARGET_ROUNDS } from '../../config/parentWeeklyReport.js';
import {
  shapeActionForParent,
  swahiliFamilyLabel
} from './parentWeeklyReportShape.js';
import {
  compareActionPractice,
  endedWithStepBack,
  nairobiDateKey,
  nairobiWeekWindow,
  parentFamilyStatus,
  summarizeAttemptAccuracy,
  isLowScore
} from './parentWeeklyReportLogic.js';
import { parseGradeNumber } from '../../utils/complexityBands.js';
import { getNodeParentReport } from './nodeParentReportService.js';

const ACTION_TABLE = 'parent_weekly_actions';
const PAGE_SIZE = 1000;

const SKILL_SWAHILI = {
  'equivalent fractions': 'sehemu sawa',
  'equivalent ratios': 'uwiano sawa',
  'place value': 'thamani ya nafasi',
  addition: 'kujumlisha',
  subtraction: 'kutoa',
  multiplication: 'kuzidisha',
  division: 'kugawanya'
};

const parseJson = (value) => {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

const allRows = async (query) => {
  const rows = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await query.range(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    rows.push(...(data || []));
    if (!data || data.length < PAGE_SIZE) return rows;
  }
};

const stepIdFromOutcome = (outcomeKey = '') => {
  if (!String(outcomeKey).startsWith('step:')) return null;
  return String(outcomeKey).split(':')[1] || null;
};

const stepFamilyLabel = (subStrand = '') => {
  if (subStrand === 'concept') return 'Number ideas';
  return String(subStrand || 'Numbers').replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const swahiliSkillLabel = (skillName = '') => {
  const key = String(skillName).trim().toLowerCase();
  return SKILL_SWAHILI[key] || skillName;
};

const weekRangeAttempts = async (db, learnerId, weekStart) =>
  allRows(db.from('skill_attempts')
    .select('lesson_id, learning_outcome_key, skill_focus, correct, created_at, phase, twin_role')
    .eq('user_id', learnerId)
    .gte('created_at', weekStart)
    .order('created_at', { ascending: true }));

const readOutcomeAttempts = async (db, learnerId, outcomeKey, { before, after } = {}) => {
  let query = db.from('skill_attempts')
    .select('correct, created_at, phase, twin_role')
    .eq('user_id', learnerId)
    .eq('learning_outcome_key', outcomeKey)
    .order('created_at', { ascending: false })
    .limit(40);
  if (before) query = query.lt('created_at', before);
  if (after) query = query.gt('created_at', after);
  const { data, error } = await query;
  if (error) throw error;
  return summarizeAttemptAccuracy(data || []);
};

const parseRoundTime = (at) => {
  if (typeof at === 'number') return new Date(at);
  return new Date(at);
};

/** The linked-child check. `db` and `findUser` can be injected by tests. */
export const linkedChild = async (parentId, childId, {
  db = getDbClient(),
  findUser = (id) => User.findById(id)
} = {}) => {
  const { data: link, error: linkError } = await db.from('parent_child_links')
    .select('child_id')
    .eq('parent_id', parentId)
    .eq('child_id', childId)
    .maybeSingle();
  if (linkError) throw linkError;
  if (!link) throw Object.assign(new Error('Child is not linked to this parent'), { status: 404 });

  const child = await findUser(childId);
  if (!child || child.role !== 'learner') {
    throw Object.assign(new Error('Learner account not found'), { status: 404 });
  }
  return { db, child };
};

const addFamily = (families, familyId, familyName, at) => {
  if (!families.has(familyId)) {
    families.set(familyId, {
      familyId,
      familyName,
      familyNameSw: swahiliFamilyLabel(familyId, familyName),
      activityKeys: new Set(),
      gapSkills: new Set(),
      candidates: [],
      latestActivityAt: 0,
      hasOnTrackEvidence: false
    });
  }
  const family = families.get(familyId);
  const activityAt = new Date(at).getTime();
  if (Number.isFinite(activityAt)) family.latestActivityAt = Math.max(family.latestActivityAt, activityAt);
  return family;
};

const getOrCreateWeeklyAction = async ({
  db,
  parentId,
  child,
  weekStartDate,
  family,
  focus,
  stepStates
}) => {
  const { data: existing, error: readError } = await db.from(ACTION_TABLE)
    .select('*')
    .eq('parent_id', parentId)
    .eq('child_id', child.id)
    .eq('week_start', weekStartDate)
    .maybeSingle();
  if (readError) throw readError;
  if (existing) return existing;

  const now = new Date().toISOString();
  let baseline = { correct: 0, total: 0 };
  if (focus.kind === 'step') {
    const stepId = stepIdFromOutcome(focus.key);
    const state = parseJson(stepStates.get(stepId)?.state);
    const previousRounds = (state?.rounds || [])
      .filter((round) => Number.isFinite(round.at) && round.at < new Date(now).getTime())
      .slice(-4);
    if (previousRounds.length) {
      baseline = {
        correct: previousRounds.filter((round) => round.correct === true).length,
        total: previousRounds.length
      };
    } else {
      baseline = await readOutcomeAttempts(db, child.id, focus.key, { before: now });
    }
  } else {
    baseline = await readOutcomeAttempts(db, child.id, focus.key, { before: now });
  }

  const familyName = family.familyName;
  const focusName = focus.name || familyName;
  const isGap = focus.isGap;
  const actionEn = isGap
    ? `Ask ${child.name} to talk you through one question from this lesson: ${focusName}`
    : `Ask ${child.name} to explain one answer from ${familyName}.`;
  const actionSw = isGap
    ? `Mwombe ${child.name} aeleze alivyopata jibu moja la ${swahiliSkillLabel(focusName)}.`
    : `Muulize ${child.name} aeleze jibu moja kutoka ${family.familyNameSw}.`;
  const payload = {
    parent_id: parentId,
    child_id: child.id,
    week_start: weekStartDate,
    family_name: familyName,
    focus_kind: focus.kind,
    focus_key: focus.key,
    focus_name: focusName,
    action_en: actionEn,
    action_sw: actionSw,
    baseline_correct: baseline.correct,
    baseline_total: baseline.total
  };
  const { data, error } = await db.from(ACTION_TABLE).insert(payload).select('*').single();
  if (!error) return data;
  if (error.code !== '23505') throw error;
  const { data: raced, error: raceError } = await db.from(ACTION_TABLE)
    .select('*')
    .eq('parent_id', parentId)
    .eq('child_id', child.id)
    .eq('week_start', weekStartDate)
    .single();
  if (raceError) throw raceError;
  return raced;
};

const actionEffect = async (db, learnerId, action, stepStates) => {
  if (action.response !== 'we_did_it' || !action.tapped_at) return null;
  let followUp = await readOutcomeAttempts(db, learnerId, action.focus_key, { after: action.tapped_at });
  if (!followUp.total && action.focus_kind === 'step') {
    const stepId = stepIdFromOutcome(action.focus_key);
    const state = parseJson(stepStates.get(stepId)?.state);
    const rounds = (state?.rounds || []).filter((round) => {
      const time = parseRoundTime(round.at).getTime();
      return Number.isFinite(time) && time > new Date(action.tapped_at).getTime();
    });
    followUp = {
      correct: rounds.filter((round) => round.correct === true).length,
      total: rounds.length
    };
  }
  return {
    status: compareActionPractice(
      { correct: action.baseline_correct, total: action.baseline_total },
      followUp
    ),
    before: { correct: action.baseline_correct, total: action.baseline_total },
    after: followUp
  };
};

export const getChildWeeklyReport = async (parentId, childId) => {
  const { db, child } = await linkedChild(parentId, childId);
  const week = nairobiWeekWindow();
  const gradeNumber = parseGradeNumber(child.grade);
  if (Number.isFinite(gradeNumber) && gradeNumber >= 7 && gradeNumber <= 9) {
    const nodeReport = await getNodeParentReport(childId);
    let action = null;
    if (nodeReport.focus) {
      const focus = nodeReport.focus;
      const family = {
        familyId: focus.familyId,
        familyName: focus.familyName,
        familyNameSw: swahiliFamilyLabel(focus.familyId, focus.familyName)
      };
      const actionRow = await getOrCreateWeeklyAction({
        db,
        parentId,
        child,
        weekStartDate: week.weekStartDate,
        family,
        focus,
        stepStates: new Map()
      });
      action = shapeActionForParent(actionRow);
    }
    return {
      child: { id: child.id, name: child.name, grade: child.grade || null },
      weekStart: week.weekStartDate,
      weekEnd: week.weekEndDate,
      practiceDays: nodeReport.practiceDays,
      targetDays: PARENT_WEEKLY_TARGET_DAYS,
      roundsThisWeek: nodeReport.roundsThisWeek ?? 0,
      targetRounds: PARENT_WEEKLY_TARGET_ROUNDS,
      families: nodeReport.families,
      action
    };
  }
  const [stepRows, attempts, masteryRows] = await Promise.all([
    allRows(db.from('learner_step_state')
      .select('step_id, state')
      .eq('learner_id', childId)),
    weekRangeAttempts(db, childId, week.weekStart.toISOString()),
    allRows(db.from('skill_mastery')
      .select('learning_outcome_key, skill_focus, status')
      .eq('user_id', childId))
  ]);
  const stepStates = new Map(stepRows.map((row) => [row.step_id, row]));
  const masteryByOutcome = new Map(masteryRows.map((row) => [
    row.learning_outcome_key,
    { status: row.status || 'unknown', skillFocus: row.skill_focus || row.learning_outcome_key }
  ]));
  const lessonIds = [...new Set(attempts.map((row) => row.lesson_id).filter(Boolean))];
  const { data: lessons, error: lessonsError } = lessonIds.length
    ? await db.from('lessons')
      .select('id, subject_id, strand_id, sub_strand_id')
      .in('id', lessonIds)
    : { data: [], error: null };
  if (lessonsError) throw lessonsError;
  const lessonById = new Map((lessons || []).map((lesson) => [lesson.id, lesson]));
  const taxonomyIds = [...new Set((lessons || []).flatMap((lesson) => [
    lesson.subject_id, lesson.strand_id, lesson.sub_strand_id
  ]).filter(Boolean))];
  const { data: subStrands, error: subStrandsError } = taxonomyIds.length
    ? await db.from('sub_strands').select('id, name').in('id', taxonomyIds)
    : { data: [], error: null };
  if (subStrandsError) throw subStrandsError;
  const { data: strands, error: strandsError } = taxonomyIds.length
    ? await db.from('strands').select('id, name').in('id', taxonomyIds)
    : { data: [], error: null };
  if (strandsError) throw strandsError;
  const { data: subjects, error: subjectsError } = taxonomyIds.length
    ? await db.from('subjects').select('id, name').in('id', taxonomyIds)
    : { data: [], error: null };
  if (subjectsError) throw subjectsError;
  const taxonomyName = new Map([
    ...(subjects || []).map((row) => [row.id, row.name]),
    ...(strands || []).map((row) => [row.id, row.name]),
    ...(subStrands || []).map((row) => [row.id, row.name])
  ]);

  const families = new Map();
  const practiceDays = new Set();
  const activityCandidates = [];
  const relevantAttempts = attempts.filter((attempt) => attempt.twin_role !== 'twist');
  const attemptsByOutcome = new Map();
  for (const attempt of relevantAttempts) {
    const list = attemptsByOutcome.get(attempt.learning_outcome_key) || [];
    list.push(attempt);
    attemptsByOutcome.set(attempt.learning_outcome_key, list);
  }
  for (const attempt of relevantAttempts) {
    const at = attempt.created_at;
    if (at) practiceDays.add(nairobiDateKey(at));
    let familyId;
    let familyName;
    let focusKind = 'outcome';
    const stepId = stepIdFromOutcome(attempt.learning_outcome_key);
    if (stepId) {
      const step = skillMap.getStep(stepId);
      if (!step) continue;
      familyId = `step:${step.subStrand}`;
      familyName = stepFamilyLabel(step.subStrand);
      focusKind = 'step';
    } else {
      const lesson = lessonById.get(attempt.lesson_id);
      if (!lesson) continue;
      familyId = lesson.sub_strand_id || lesson.strand_id || lesson.subject_id;
      familyName = taxonomyName.get(lesson.sub_strand_id) ||
        taxonomyName.get(lesson.strand_id) ||
        taxonomyName.get(lesson.subject_id) ||
        'Other learning';
    }
    if (!familyId) continue;
    const family = addFamily(families, String(familyId), familyName, at);
    const mastery = masteryByOutcome.get(attempt.learning_outcome_key);
    // A lesson that looks on track but scored below 60% is shown as needing practice instead.
    const lowScore = isLowScore(summarizeAttemptAccuracy(attemptsByOutcome.get(attempt.learning_outcome_key)));
    const isOnTrackStatus = ['mastered', 'developing'].includes(mastery?.status);
    const isGap = ['struggling', 'scaffolding'].includes(mastery?.status) || (isOnTrackStatus && lowScore);
    const isOnTrack = isOnTrackStatus && !lowScore;
    if (isGap) family.gapSkills.add(mastery.skillFocus || attempt.skill_focus || familyName);
    if (isOnTrack) family.hasOnTrackEvidence = true;
    family.activityKeys.add(attempt.learning_outcome_key);
    const focus = {
      kind: focusKind,
      key: attempt.learning_outcome_key,
      name: mastery?.skillFocus || attempt.skill_focus || familyName,
      isGap,
      at: new Date(at).getTime()
    };
    family.candidates.push(focus);
    activityCandidates.push({ ...focus, familyId: String(familyId), familyName });
  }

  for (const [stepId, row] of stepStates) {
    const step = skillMap.getStep(stepId);
    if (!step) continue;
    const state = parseJson(row.state);
    if (!state || typeof state !== 'object') continue;
    const roundsThisWeek = (state.rounds || []).filter((round) => {
      const at = parseRoundTime(round.at);
      return Number.isFinite(at.getTime()) && at >= week.weekStart;
    });
    for (const round of roundsThisWeek) {
      practiceDays.add(nairobiDateKey(parseRoundTime(round.at)));
      const familyId = `step:${step.subStrand}`;
      const familyName = stepFamilyLabel(step.subStrand);
      const family = addFamily(families, familyId, familyName, parseRoundTime(round.at));
      const outcomeKey = `step:${stepId}`;
      const mastery = masteryByOutcome.get(outcomeKey);
      const steppedBack = endedWithStepBack(state);
      const isGap = state.needsHelp === true || steppedBack || ['struggling', 'scaffolding'].includes(mastery?.status);
      const isOnTrack = state.status === 'finished' || ['mastered', 'developing'].includes(mastery?.status);
      if (isGap) {
        family.gapSkills.add(state.needsHelp || steppedBack ? (step.childTitle || step.title) : mastery.skillFocus);
      }
      if (isOnTrack) family.hasOnTrackEvidence = true;
      family.activityKeys.add(outcomeKey);
      const focus = {
        kind: 'step',
        key: outcomeKey,
        name: state.needsHelp || steppedBack ? (step.childTitle || step.title) : mastery?.skillFocus || step.summary || step.title,
        isGap,
        at: parseRoundTime(round.at).getTime()
      };
      family.candidates.push(focus);
      activityCandidates.push({ ...focus, familyId, familyName });
    }
  }

  const familyList = [...families.values()].map((family) => {
    const hasGap = family.gapSkills.size > 0;
    return {
      familyId: family.familyId,
      familyName: family.familyName,
      familyNameSw: family.familyNameSw,
      status: parentFamilyStatus({ hasGap, hasOnTrackEvidence: family.hasOnTrackEvidence }),
      gapSkills: [...family.gapSkills],
      latestActivityAt: new Date(family.latestActivityAt).toISOString()
    };
  }).sort((a, b) => b.latestActivityAt.localeCompare(a.latestActivityAt));

  let action = null;
  const activity = [...activityCandidates].sort((a, b) => b.at - a.at);
  const gapFocus = activity.find((candidate) => candidate.isGap);
  const focus = gapFocus || activity[0];
  if (focus) {
    const family = families.get(focus.familyId);
    const actionRow = await getOrCreateWeeklyAction({
      db,
      parentId,
      child,
      weekStartDate: week.weekStartDate,
      family,
      focus,
      stepStates
    });
    // The before/after effect is still calculated and stored server-side, but
    // it is never sent to the parent (parents must not see raw counts).
    await actionEffect(db, childId, actionRow, stepStates);
    action = shapeActionForParent(actionRow);
  }

  return {
    child: { id: child.id, name: child.name, grade: child.grade || null },
    weekStart: week.weekStartDate,
    weekEnd: week.weekEndDate,
    practiceDays: practiceDays.size,
    targetDays: PARENT_WEEKLY_TARGET_DAYS,
    families: familyList,
    action
  };
};

export const recordParentWeeklyActionResponse = async (parentId, childId, response) => {
  if (!['we_did_it', 'not_yet'].includes(response)) {
    throw Object.assign(new Error('Choose “We did it” or “Not yet”'), { status: 400 });
  }
  const { db } = await linkedChild(parentId, childId);
  const { weekStartDate } = nairobiWeekWindow();
  const { data: action, error: readError } = await db.from(ACTION_TABLE)
    .select('id, response')
    .eq('parent_id', parentId)
    .eq('child_id', childId)
    .eq('week_start', weekStartDate)
    .maybeSingle();
  if (readError) throw readError;
  if (!action) throw Object.assign(new Error('No action is available this week'), { status: 404 });
  if (action.response) {
    if (action.response === response) return { recorded: true, alreadyRecorded: true };
    throw Object.assign(new Error('This week’s action has already been answered'), { status: 409 });
  }

  const { data, error } = await db.from(ACTION_TABLE)
    .update({ response, tapped_at: new Date().toISOString() })
    .eq('id', action.id)
    .is('response', null)
    .select('id')
    .maybeSingle();
  if (error) throw error;
  if (data) return { recorded: true, alreadyRecorded: false };

  const { data: current, error: currentError } = await db.from(ACTION_TABLE)
    .select('response')
    .eq('id', action.id)
    .single();
  if (currentError) throw currentError;
  if (current.response === response) return { recorded: true, alreadyRecorded: true };
  throw Object.assign(new Error('This week’s action has already been answered'), { status: 409 });
};
