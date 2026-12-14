import { getDbClient } from '../../config/supabase.js';
import { SkillMastery } from '../../models/SkillAttempt.js';
import { Lesson } from '../../models/Lesson.js';
import { resolveNextTask } from './nextTaskService.js';
import { outcomeKeysForLesson, lessonIsMastered, sortPublishedGrades } from './lessonChooserLogic.js';
import {
  sortSubjectsByCbc,
  sortStrandsByCbc,
  sortSubStrandsByCbc,
  sortLessonsByCbc
} from '../../utils/cbcOrdering.js';

const PAGE_SIZE = 1000;

const readAllPages = async (query) => {
  const rows = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await query.range(from, from + PAGE_SIZE - 1);
    if (error) throw error;
    rows.push(...(data || []));
    if (!data || data.length < PAGE_SIZE) return rows;
  }
};

const asLesson = (row) => ({
  ...row,
  grade: String(row.grade || ''),
  lessonOrder: row.lesson_order,
  subStrandId: row.sub_strand_id,
  subjectId: row.subject_id,
  strandId: row.strand_id,
  learningObjectives: Array.isArray(row.learning_objectives) ? row.learning_objectives : [],
  quiz: row.quiz && typeof row.quiz === 'object' ? row.quiz : null
});

export const listLessonCatalog = async (learnerId, ownGrade) => {
  const db = getDbClient();
  const lessonRows = await readAllPages(
    db.from('lessons')
      .select('id, title, grade, subject_id, strand_id, sub_strand_id, lesson_order, duration, learning_objectives, quiz')
      .eq('status', 'approved')
      .order('grade', { ascending: true })
      .order('lesson_order', { ascending: true })
  );
  const lessons = lessonRows.map(asLesson).filter((lesson) => lesson.grade);
  const grades = sortPublishedGrades(lessons.map((lesson) => lesson.grade));
  if (!lessons.length) {
    return { ownGrade: ownGrade || null, grades, lessons: [], recommendedLessonId: null };
  }

  const subjectIds = [...new Set(lessons.map((lesson) => lesson.subjectId).filter(Boolean))];
  const strandIds = [...new Set(lessons.map((lesson) => lesson.strandId).filter(Boolean))];
  const subStrandIds = [...new Set(lessons.map((lesson) => lesson.subStrandId).filter(Boolean))];
  const [
    { data: subjectRows, error: subjectsError },
    { data: strandRows, error: strandsError },
    { data: subStrandRows, error: subStrandsError },
    progressRows
  ] = await Promise.all([
    subjectIds.length
      ? db.from('subjects').select('id, name, grade').in('id', subjectIds)
      : Promise.resolve({ data: [], error: null }),
    strandIds.length
      ? db.from('strands').select('id, name, subject_id').in('id', strandIds)
      : Promise.resolve({ data: [], error: null }),
    subStrandIds.length
      ? db.from('sub_strands').select('id, name, subject_id, strand_id, sequence_number').in('id', subStrandIds)
      : Promise.resolve({ data: [], error: null }),
    learnerId
      ? readAllPages(db.from('lesson_progress')
        .select('lesson_id, progress, completed, last_accessed')
        .eq('user_id', learnerId)
        .in('lesson_id', lessons.map((lesson) => lesson.id)))
      : Promise.resolve([])
  ]);
  if (subjectsError) throw subjectsError;
  if (strandsError) throw strandsError;
  if (subStrandsError) throw subStrandsError;
  const subjects = (subjectRows || []).map((row) => ({ ...row, name: row.name || '' }));
  const strands = (strandRows || []).map((row) => ({ ...row, name: row.name || '' }));
  const subStrands = (subStrandRows || []).map((row) => ({
    ...row,
    name: row.name || '',
    sequenceNumber: row.sequence_number
  }));
  const progressByLessonId = new Map((progressRows || []).map((row) => [row.lesson_id, row]));

  const outcomeKeysByLesson = new Map(
    lessons.map((lesson) => [lesson.id, outcomeKeysForLesson(lesson)])
  );
  const outcomesBySubStrand = new Map();
  const outcomeById = new Map();
  if (subStrandIds.length) {
    const { data: outcomes, error } = await db.from('curriculum_outcomes')
      .select('id, sub_strand_id, grade, outcome_key')
      .in('sub_strand_id', subStrandIds);
    if (error) throw error;
    for (const outcome of outcomes || []) {
      outcomeById.set(outcome.id, outcome);
      if (!outcomesBySubStrand.has(outcome.sub_strand_id)) outcomesBySubStrand.set(outcome.sub_strand_id, []);
      outcomesBySubStrand.get(outcome.sub_strand_id).push(outcome);
    }
  }

  const edgesByOutcome = new Map();
  if (outcomeById.size) {
    const { data: edges, error } = await db.from('prerequisite_edges')
      .select('outcome_id, prerequisite_outcome_id')
      .eq('status', 'active')
      .in('outcome_id', [...outcomeById.keys()])
      .limit(20000);
    if (error) throw error;
    for (const edge of edges || []) {
      if (!edgesByOutcome.has(edge.outcome_id)) edgesByOutcome.set(edge.outcome_id, []);
      edgesByOutcome.get(edge.outcome_id).push(edge);
    }
  }

  const masteryRows = learnerId ? await SkillMastery.findByUser(learnerId) : [];
  const masteryByKey = new Map();
  for (const row of masteryRows) {
    if (!masteryByKey.has(row.learningOutcomeKey)) masteryByKey.set(row.learningOutcomeKey, row);
  }

  const lessonsBySubStrand = new Map();
  for (const lesson of lessons) {
    if (!lessonsBySubStrand.has(lesson.subStrandId)) lessonsBySubStrand.set(lesson.subStrandId, []);
    lessonsBySubStrand.get(lesson.subStrandId).push(lesson);
  }
  for (const [id, familyLessons] of lessonsBySubStrand) {
    lessonsBySubStrand.set(id, sortLessonsByCbc(familyLessons));
  }

  const choices = [];
  for (const grade of grades) {
    const gradeSubjects = sortSubjectsByCbc(subjects.filter((subject) => String(subject.grade) === grade));
    for (const subject of gradeSubjects) {
      const subjectStrands = sortStrandsByCbc(strands.filter((strand) => strand.subject_id === subject.id));
      for (const strand of subjectStrands) {
        const familyRows = sortSubStrandsByCbc(
          subStrands.filter((family) => family.strand_id === strand.id)
        );
        for (const family of familyRows) {
          const familyLessons = lessonsBySubStrand.get(family.id) || [];
          for (let index = 0; index < familyLessons.length; index += 1) {
            const lesson = familyLessons[index];
            const progress = progressByLessonId.get(lesson.id) || null;
            const prerequisites = new Map();
            const previousLesson = index > 0 ? familyLessons[index - 1] : null;
            if (previousLesson) prerequisites.set(previousLesson.id, previousLesson);

            const lessonKeys = outcomeKeysByLesson.get(lesson.id) || [];
            const matchingOutcomes = (outcomesBySubStrand.get(family.id) || [])
              .filter((outcome) => lessonKeys.includes(outcome.outcome_key));
            for (const outcome of matchingOutcomes) {
              for (const edge of edgesByOutcome.get(outcome.id) || []) {
                const prerequisiteOutcome = outcomeById.get(edge.prerequisite_outcome_id);
                if (!prerequisiteOutcome) continue;
                const prerequisiteFamily = lessonsBySubStrand.get(prerequisiteOutcome.sub_strand_id) || [];
                const prerequisiteLesson = prerequisiteFamily.find((candidate) =>
                  (outcomeKeysByLesson.get(candidate.id) || []).includes(prerequisiteOutcome.outcome_key)
                );
                if (prerequisiteLesson && prerequisiteLesson.id !== lesson.id) {
                  prerequisites.set(prerequisiteLesson.id, prerequisiteLesson);
                }
              }
            }

            choices.push({
              lessonId: lesson.id,
              title: lesson.title || 'Lesson',
              grade,
              subjectName: subject.name || 'Subject',
              strandName: strand.name || 'Topic',
              familyId: family.id,
              familyName: family.name || 'Family',
              lessonOrder: Number(lesson.lessonOrder) || 0,
              duration: Number(lesson.duration) || null,
              progress: Number(progress?.progress) || 0,
              completed: progress?.completed === true,
              inProgress: !!progress && progress.completed !== true,
              started: !!progress,
              mastered: lessonIsMastered(lessonKeys, masteryByKey),
              outcomeKeys: lessonKeys,
              prerequisites: [...prerequisites.values()].map((prerequisite) => ({
                lessonId: prerequisite.id,
                title: prerequisite.title || 'Lesson',
                completed: progressByLessonId.get(prerequisite.id)?.completed === true
              }))
            });
          }
        }
      }
    }
  }

  const nextTask = ownGrade ? await resolveNextTask(learnerId, ownGrade) : null;
  return {
    ownGrade: ownGrade || null,
    grades,
    lessons: choices.map((choice) => ({
      ...choice,
      isRecommended: choice.lessonId === nextTask?.task?.lessonId
    })),
    recommendedLessonId: nextTask?.task?.lessonId || null
  };
};

export const recordLessonSelection = async ({
  learnerId,
  lessonId,
  destinationLessonId,
  decision,
  selectedGrade
}) => {
  const allowedDecisions = new Set(['open', 'start_anyway', 'do_first']);
  if (!learnerId || !lessonId || !allowedDecisions.has(decision)) {
    throw new TypeError('Invalid lesson selection');
  }

  const selectedLesson = await Lesson.findById(lessonId);
  if (!selectedLesson || selectedLesson.status !== 'approved') {
    throw Object.assign(new Error('Lesson not found'), { code: 'LESSON_NOT_FOUND' });
  }
  const destination = destinationLessonId
    ? await Lesson.findById(destinationLessonId)
    : selectedLesson;
  if (!destination || destination.status !== 'approved') {
    throw Object.assign(new Error('Destination lesson not found'), { code: 'LESSON_NOT_FOUND' });
  }
  if (decision === 'do_first' && !destinationLessonId) {
    throw new TypeError('A prerequisite lesson is required for do_first');
  }

  const { error } = await getDbClient().from('learner_lesson_selections').insert({
    learner_id: learnerId,
    lesson_id: selectedLesson.id,
    destination_lesson_id: destination.id,
    decision,
    selected_grade: selectedGrade ? String(selectedGrade).slice(0, 8) : null
  });
  if (error) throw error;
  return { recorded: true };
};

export const getLessonByIdForLearner = async (lessonId) => {
  const lesson = await Lesson.findById(lessonId);
  if (!lesson || lesson.status !== 'approved') return null;
  return lesson;
};

export const getFamilyCertificate = async (learnerId, grade, familyId) => {
  const catalog = await listLessonCatalog(learnerId, grade);
  const lessons = catalog.lessons.filter(
    (lesson) => lesson.grade === String(grade) && lesson.familyId === familyId
  );
  if (!lessons.length) {
    throw Object.assign(new Error('Family not found'), { code: 'FAMILY_NOT_FOUND' });
  }
  if (!lessons.every((lesson) => lesson.mastered)) {
    throw Object.assign(new Error('Family is not mastered yet'), { code: 'FAMILY_NOT_MASTERED' });
  }
  return {
    familyName: lessons[0].familyName,
    grade: String(grade),
    learnerName: null,
    issuedAt: new Date().toISOString()
  };
};
