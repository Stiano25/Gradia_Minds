import { SubStrand } from '../../models/SubStrand.js';
import { Unit } from '../../models/CurriculumGraph.js';
import { getDbClient } from '../../config/supabase.js';
import { unlockFlagsForSequence, overlayKnownLessons } from '../../utils/lessonUnlock.js';
import { SkillMastery } from '../../models/SkillAttempt.js';
import { sortSubStrandsByCbc, sortLessonsByCbc } from '../../utils/cbcOrdering.js';

export const loadStrandUnitUnlock = async (userId, strandId, preloadedMastery = null) => {
  const [rawSubStrands, units] = await Promise.all([
    SubStrand.findByStrand(strandId),
    strandId ? Unit.findByStrand(strandId) : Promise.resolve([])
  ]);
  const subStrands = sortSubStrandsByCbc(rawSubStrands);
  const unitsBySubStrandId = new Map(units.map((unit) => [unit.subStrandId, unit]));
  if (subStrands.length === 0) {
    return {
      subStrands,
      flagsById: new Map(),
      lessonsBySub: new Map(),
      progressByLessonId: new Map(),
      unlockProgress: new Map(),
      units,
      unitsBySubStrandId
    };
  }

  const ids = subStrands.map((ss) => ss.id);
  const db = getDbClient();
  const { data: lessonRows, error: lessonError } = await db
    .from('lessons')
    .select('id, title, sub_strand_id, subject_id, strand_id, duration, lesson_order, learning_objectives, quiz')
    .in('sub_strand_id', ids)
    .eq('status', 'approved');
  if (lessonError) throw lessonError;

  const lessonsBySub = new Map();
  for (const row of lessonRows || []) {
    if (!lessonsBySub.has(row.sub_strand_id)) lessonsBySub.set(row.sub_strand_id, []);
    lessonsBySub.get(row.sub_strand_id).push({
      id: row.id,
      title: row.title,
      lessonOrder: row.lesson_order,
      duration: row.duration,
      subjectId: row.subject_id,
      strandId: row.strand_id,
      learningObjectives: row.learning_objectives || [],
      quiz: row.quiz || null,
      subStrandId: row.sub_strand_id
    });
  }

  for (const [subId, list] of lessonsBySub.entries()) {
    lessonsBySub.set(subId, sortLessonsByCbc(list));
  }

  const allLessonIds = (lessonRows || []).map((r) => r.id);
  const progressByLessonId = new Map();
  if (userId && allLessonIds.length > 0) {
    const { data: progressData, error: progressError } = await db
      .from('lesson_progress')
      .select('lesson_id, progress, completed, session_review')
      .eq('user_id', userId)
      .in('lesson_id', allLessonIds);
    if (progressError) throw progressError;
    for (const p of progressData || []) {
      progressByLessonId.set(p.lesson_id, p);
    }
  }

  const masteryRows = preloadedMastery || (userId ? await SkillMastery.findByUser(userId) : []);
  const unlockProgress = overlayKnownLessons(lessonsBySub, progressByLessonId, masteryRows);
  const flags = unlockFlagsForSequence(subStrands, lessonsBySub, unlockProgress);
  const flagsById = new Map(subStrands.map((ss, i) => [ss.id, flags[i]]));
  return {
    subStrands,
    flagsById,
    lessonsBySub,
    progressByLessonId,
    unlockProgress,
    units,
    unitsBySubStrandId
  };
};
