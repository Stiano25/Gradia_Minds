import { getDbClient } from '../../config/supabase.js';
import { User } from '../../models/User.js';
import { summarizeSteps } from '../../admin/services/learnerReportMath.js';
import * as skillMap from '../../engine/skillMap/index.js';
import { skillDisplayName } from '../../admin/services/learnerReportMath.js';
import { listLessonCatalog } from '../../learner/services/lessonCatalogService.js';
import { listNodeCatalog } from '../../learner/services/nodeCatalogService.js';
import { isGrade7to9 } from '../../utils/complexityBands.js';
import { loadLearnerAnswers } from '../../learner/services/masteryService.js';
import { buildNodeReportRows } from '../../learner/services/nodeReportRows.js';
import { buildNodeParentReport } from './nodeParentReportLogic.js';
import { allNodes } from '../../concept-brain/index.js';
import {
  evaluateChildCreationAccess,
  getFamilyAccessSummary
} from '../../middleware/subscriptionGate.js';

const LINKS = 'parent_child_links';

const publicChild = (child) => ({
  id: child.id,
  name: child.name,
  email: child.email,
  grade: child.grade || null,
  birthMonth: child.birthMonth || null,
  birthYear: child.birthYear || null
});

/** Steps each child was moved on from (state.needsHelp), as short notes. Any failure means no notes. */
const needsHelpNotes = async (childIds) => {
  const out = new Map();
  if (!childIds.length) return out;
  try {
    const { data, error } = await getDbClient().from('learner_step_state').select('learner_id, step_id, state').in('learner_id', childIds);
    if (error) throw error;
    for (const row of data || []) {
      let state = row.state;
      if (typeof state === 'string') { try { state = JSON.parse(state); } catch { continue; } }
      if (!state || state.needsHelp !== true) continue;
      const step = skillMap.getStep(row.step_id);
      if (!step) continue;
      const list = out.get(row.learner_id) || [];
      list.push({ stepId: step.id, title: step.childTitle || step.title, waitingForGrownUp: state.waitingForParent === true });
      out.set(row.learner_id, list);
    }
  } catch (error) {
    console.error('Error loading needs-help notes:', error);
    return new Map();
  }
  return out;
};

export const listLinkedChildren = async (parentId) => {
  const { data, error } = await getDbClient()
    .from(LINKS)
    .select('child_id, linked_at')
    .eq('parent_id', parentId)
    .order('linked_at', { ascending: false });
  if (error) throw error;

  const children = await User.findByIds((data || []).map((row) => row.child_id));
  const byId = new Map(children.map((child) => [child.id, child]));
  const notes = await needsHelpNotes(children.map((child) => child.id));
  return (data || [])
    .map((row) => {
      const child = byId.get(row.child_id);
      return child ? { ...publicChild(child), linkedAt: row.linked_at, needsHelp: notes.get(child.id) || [] } : null;
    })
    .filter(Boolean);
};

export const linkChild = async (
  parentId,
  { childEmail, childCode } = {},
  { getFamilyAccessSummaryFn = getFamilyAccessSummary } = {}
) => {
  const identifier = String(childEmail || childCode || '').trim();
  if (!identifier) {
    throw Object.assign(new Error('childEmail or childCode is required'), { status: 400 });
  }

  const child = childEmail
    ? await User.findByEmail(identifier)
    : await User.findById(identifier);
  if (!child || child.role !== 'learner') {
    throw Object.assign(new Error('Learner account not found'), { status: 404 });
  }
  if (child.id === parentId) {
    throw Object.assign(new Error('A parent cannot link their own account'), { status: 400 });
  }

  const db = getDbClient();
  const { data: existingLink, error: existingLinkError } = await db
    .from(LINKS)
    .select('child_id')
    .eq('parent_id', parentId)
    .eq('child_id', child.id)
    .maybeSingle();
  if (existingLinkError) throw existingLinkError;

  if (!existingLink) {
    const [{ count: linkedCount, error: linkedCountError }, ownedCount, access] = await Promise.all([
      db.from(LINKS).select('child_id', { count: 'exact', head: true }).eq('parent_id', parentId),
      User.countChildrenByParentId(parentId),
      getFamilyAccessSummaryFn(parentId)
    ]);
    if (linkedCountError) throw linkedCountError;

    const currentCount = Math.max(linkedCount || 0, ownedCount || 0);
    const childGate = evaluateChildCreationAccess(access, currentCount);
    if (!childGate.allowed) {
      throw Object.assign(new Error(childGate.message), {
        status: childGate.status || 402,
        code: childGate.code || 'SUBSCRIPTION_REQUIRED'
      });
    }
  }

  const { data, error } = await db
    .from(LINKS)
    .upsert(
      { parent_id: parentId, child_id: child.id },
      { onConflict: 'parent_id,child_id' }
    )
    .select('child_id, linked_at')
    .single();
  if (error) throw error;
  return { ...publicChild(child), linkedAt: data.linked_at };
};

const percent = (correct, total) => (total > 0 ? Math.round((correct / total) * 100) : null);

const statusFor = (status) => status || 'unknown';

/**
 * Grade 7-9 lessons to practise, named by the same rule as parent Home (a stuck
 * lesson points to the earlier lesson behind it), over all saved answers.
 */
export const nodeGapWeaknesses = (rows, { now = new Date() } = {}) => {
  const { families } = buildNodeParentReport(rows, { now, weekStart: new Date(0) });
  const idByName = new Map(allNodes().map((node) => [node.name, node.id]));
  return [...new Set(families.flatMap((family) => family.gapSkills))]
    .map((name) => ({ learningOutcomeKey: idByName.get(name), skillFocus: name, status: 'struggling' }));
};

/** Grade 7-9: the same response as below, built from the new lesson player's answers. */
const nodeChildProgress = async (child, steps) => {
  const answers = await loadLearnerAnswers(child.id);
  const { progressRows, masteryRows, titleById } = buildNodeReportRows(answers);
  const scored = progressRows.filter((row) => row.session_review);
  const average = (rows) => (rows.length
    ? Math.round(rows.reduce((sum, row) => sum + row.session_review.score.percentage, 0) / rows.length)
    : null);

  const groups = new Map();
  for (const row of progressRows) {
    if (!groups.has(row.familyId)) groups.set(row.familyId, { name: row.familyName, rows: [] });
    groups.get(row.familyId).rows.push(row);
  }
  const mastery = masteryRows.map((row) => ({ ...row, bktPKnow: null }));
  const strong = mastery.filter((row) => row.status === 'mastered' || row.status === 'developing');

  return {
    child: publicChild(child),
    summary: {
      stepsFinished: steps.finished,
      stepsTotal: steps.total,
      lessonsCompleted: progressRows.filter((row) => row.completed).length,
      lessonsStarted: progressRows.length,
      averageScore: average(scored),
      timeSpentMinutes: 0,
      masteryRate: percent(strong.length, mastery.length)
    },
    strands: [...groups.values()].map((group) => ({
      subject: 'Mathematics',
      strand: group.name,
      subStrand: group.name,
      completedLessons: group.rows.filter((row) => row.completed).length,
      lessons: group.rows.length,
      averageScore: average(group.rows.filter((row) => row.session_review))
    })),
    recentScores: scored.slice(0, 10).map((row) => ({
      lessonId: row.lesson_id,
      title: titleById.get(row.lesson_id),
      score: row.session_review.score.percentage,
      completedAt: row.updated_at
    })),
    strengths: strong.slice(0, 8),
    weaknesses: nodeGapWeaknesses(answers).slice(0, 8)
  };
};

export const getChildProgress = async (parentId, childId) => {
  const { data: link, error: linkError } = await getDbClient()
    .from(LINKS)
    .select('child_id')
    .eq('parent_id', parentId)
    .eq('child_id', childId)
    .maybeSingle();
  if (linkError) throw linkError;
  if (!link) throw Object.assign(new Error('Child is not linked to this parent'), { status: 404 });

  const child = await User.findById(childId);
  if (!child || child.role !== 'learner') {
    throw Object.assign(new Error('Learner account not found'), { status: 404 });
  }

  const stepStates = {};
  try {
    const { data: stepRows, error: stepError } = await getDbClient().from('learner_step_state').select('step_id, state').eq('learner_id', childId);
    if (stepError) throw stepError;
    for (const row of stepRows || []) {
      let state = row.state;
      if (typeof state === 'string') { try { state = JSON.parse(state); } catch { continue; } }
      if (state && typeof state === 'object') stepStates[row.step_id] = state;
    }
  } catch (error) {
    console.error('Error loading step progress:', error);
  }
  const steps = summarizeSteps(stepStates, child.grade);

  if (isGrade7to9(child.grade)) {
    return nodeChildProgress(child, steps);
  }

  const db = getDbClient();
  const [progressRes, masteryRes, attemptsRes] = await Promise.all([
    db
      .from('lesson_progress')
      .select('lesson_id, progress, completed, session_review, updated_at')
      .eq('user_id', childId)
      .order('updated_at', { ascending: false }),
    db.from('skill_mastery').select('*').eq('user_id', childId),
    db
      .from('skill_attempts')
      .select('lesson_id, learning_outcome_key, skill_focus, correct, response_time_ms, created_at, twin_role')
      .eq('user_id', childId)
      .order('created_at', { ascending: false })
      .limit(2000)
  ]);
  if (progressRes.error) throw progressRes.error;
  if (masteryRes.error) throw masteryRes.error;
  if (attemptsRes.error) throw attemptsRes.error;

  const progressRows = progressRes.data || [];
  const attempts = (attemptsRes.data || []).filter((row) => row.twin_role !== 'twist');
  const lessonIds = [...new Set([
    ...progressRows.map((row) => row.lesson_id),
    ...attempts.map((row) => row.lesson_id)
  ].filter(Boolean))];
  const { data: lessons, error: lessonsError } = lessonIds.length
    ? await db
        .from('lessons')
        .select('id, title, subject_id, strand_id, sub_strand_id')
        .in('id', lessonIds)
    : { data: [], error: null };
  if (lessonsError) throw lessonsError;

  const lessonById = new Map((lessons || []).map((row) => [row.id, row]));
  const taxonomyIds = [...new Set((lessons || []).flatMap((row) => [
    row.subject_id, row.strand_id, row.sub_strand_id
  ]).filter(Boolean))];
  const [subjectsRes, strandsRes, subStrandsRes] = await Promise.all([
    db.from('subjects').select('id, name').in('id', taxonomyIds),
    db.from('strands').select('id, name').in('id', taxonomyIds),
    db.from('sub_strands').select('id, name').in('id', taxonomyIds)
  ]);
  if (subjectsRes.error) throw subjectsRes.error;
  if (strandsRes.error) throw strandsRes.error;
  if (subStrandsRes.error) throw subStrandsRes.error;
  const names = new Map([
    ...(subjectsRes.data || []).map((row) => [row.id, row.name]),
    ...(strandsRes.data || []).map((row) => [row.id, row.name]),
    ...(subStrandsRes.data || []).map((row) => [row.id, row.name])
  ]);

  const masteryByKey = new Map((masteryRes.data || []).map((row) => [
    row.learning_outcome_key,
    {
      learningOutcomeKey: row.learning_outcome_key,
      skillFocus: skillDisplayName(row.learning_outcome_key, row.skill_focus || row.learning_outcome_key),
      status: statusFor(row.status),
      bktPKnow: row.bkt_p_know == null ? null : Number(row.bkt_p_know),
      updatedAt: row.updated_at
    }
  ]));
  const lessonAttemptStats = new Map();
  for (const attempt of attempts) {
    const stats = lessonAttemptStats.get(attempt.lesson_id) || { correct: 0, total: 0, minutes: 0 };
    stats.total += 1;
    if (attempt.correct) stats.correct += 1;
    stats.minutes += Math.max(0, Number(attempt.response_time_ms) || 0) / 60000;
    lessonAttemptStats.set(attempt.lesson_id, stats);
  }

  const groups = new Map();
  for (const row of progressRows) {
    const lesson = lessonById.get(row.lesson_id);
    if (!lesson) continue;
    const key = lesson.sub_strand_id || lesson.strand_id || lesson.subject_id;
    const group = groups.get(key) || {
      subject: names.get(lesson.subject_id) || 'Subject',
      strand: names.get(lesson.strand_id) || 'Strand',
      subStrand: names.get(lesson.sub_strand_id) || 'Sub-strand',
      completedLessons: 0,
      lessons: 0,
      scoreTotal: 0,
      scoreCount: 0
    };
    group.lessons += 1;
    if (row.completed) group.completedLessons += 1;
    if (row.progress != null) {
      group.scoreTotal += Number(row.progress) || 0;
      group.scoreCount += 1;
    }
    groups.set(key, group);
  }

  const recentScores = progressRows
    .filter((row) => row.session_review?.score?.percentage != null)
    .slice(0, 10)
    .map((row) => ({
      lessonId: row.lesson_id,
      title: lessonById.get(row.lesson_id)?.title || 'Quiz',
      score: Number(row.session_review.score.percentage),
      completedAt: row.session_review.completedAt || row.updated_at
    }));
  const strengthStatuses = new Set(['mastered', 'developing']);
  const weaknessStatuses = new Set(['struggling', 'scaffolding']);
  const mastery = [...masteryByKey.values()];
  const totalMinutes = [...lessonAttemptStats.values()]
    .reduce((sum, stats) => sum + stats.minutes, 0);

  return {
    child: publicChild(child),
    summary: {
      stepsFinished: steps.finished,
      stepsTotal: steps.total,
      lessonsCompleted: progressRows.filter((row) => row.completed).length,
      lessonsStarted: progressRows.length,
      averageScore: percent(
        progressRows.reduce((sum, row) => sum + (Number(row.progress) || 0), 0),
        progressRows.length
      ),
      timeSpentMinutes: Math.round(totalMinutes),
      masteryRate: percent(
        mastery.filter((row) => strengthStatuses.has(row.status)).length,
        mastery.length
      )
    },
    strands: [...groups.values()].map((group) => ({
      ...group,
      averageScore: percent(group.scoreTotal, group.scoreCount)
    })),
    recentScores,
    strengths: mastery.filter((row) => strengthStatuses.has(row.status)).slice(0, 8),
    weaknesses: mastery.filter((row) => weaknessStatuses.has(row.status)).slice(0, 8)
  };
};

/** The same lesson catalog the child sees, for a parent who is linked to that child. */
export const getChildLessonCatalog = async (parentId, childId) => {
  const { data: link, error: linkError } = await getDbClient()
    .from(LINKS)
    .select('child_id')
    .eq('parent_id', parentId)
    .eq('child_id', childId)
    .maybeSingle();
  if (linkError) throw linkError;
  if (!link) throw Object.assign(new Error('Child is not linked to this parent'), { status: 404 });

  const child = await User.findById(childId);
  if (!child || child.role !== 'learner') {
    throw Object.assign(new Error('Learner account not found'), { status: 404 });
  }
  const grade = child.grade ? String(child.grade) : null;
  return isGrade7to9(grade) ? listNodeCatalog(childId, grade) : listLessonCatalog(childId, grade);
};
