/**
 * Single next-task recommendation. Presentation-layer routing only:
 * unit unlock (Part 4) + lesson progress. Does not add diagnostic logic.
 * Mastery is attached for reporting; it does not change which lesson is picked.
 */
import { Subject } from '../../models/Subject.js';
import { Strand } from '../../models/Strand.js';
import { Lesson } from '../../models/Lesson.js';
import { SkillMastery } from '../../models/SkillAttempt.js';
import { loadStrandUnitUnlock } from './unitGatingService.js';
import { selectNextLessonCandidate } from './nextTaskSelection.js';
import { progressMeetsUnlock, lessonIsDone, unlockFlagsForSequence } from '../../utils/lessonUnlock.js';
import { complexityBandKey, usesQuestNavigation } from '../../utils/complexityBands.js';
import {
  sortSubjectsByCbc,
  sortStrandsByCbc,
  sortLessonsByCbc
} from '../../utils/cbcOrdering.js';

const sortLessons = (lessons = []) => sortLessonsByCbc(lessons);

const masteryForLesson = (lesson, masteryRows) => {
  const keys = [
    ...new Set(
      (lesson?.quiz?.questions || []).map((q) => q.learningOutcomeKey).filter(Boolean)
    )
  ];
  const byKey = new Map((masteryRows || []).map((m) => [m.learningOutcomeKey, m.status]));
  return keys.map((learningOutcomeKey) => ({
    learningOutcomeKey,
    status: byKey.get(learningOutcomeKey) || 'unknown'
  }));
};

/**
 * Continue an unfinished lesson, or return the first unlocked lesson in the
 * learner's grade catalog that has not been completed.
 */
export const resolveNextTask = async (userId, grade) => {
  const navigationMode = usesQuestNavigation(grade) ? 'quest' : 'browse';
  const complexityBand = complexityBandKey(grade);
  const emptyCatalog = {
    subjectCount: 0,
    subjectNames: [],
    crossSubjectAvailable: false,
    limitation: 'No approved lessons are seeded for this grade yet.'
  };

  if (!userId || !grade) {
    return { navigationMode, grade: grade || null, complexityBand, catalog: emptyCatalog, task: null };
  }

  const subjects = sortSubjectsByCbc(await Subject.findByGrade(grade));
  if (subjects.length === 0) {
    return { navigationMode, grade, complexityBand, catalog: emptyCatalog, task: null };
  }

  const subjectIdsWithStrands = await Strand.findSubjectIdsHavingAny(subjects.map((s) => s.id));
  const orderedSubjects = subjects.filter((s) => subjectIdsWithStrands.has(s.id));

  const masteryRows = await SkillMastery.findByUser(userId);
  const subjectNamesWithLessons = new Set();
  const candidates = [];

  const perSubject = await Promise.all(
    orderedSubjects.map(async (subject) => {
      const strands = sortStrandsByCbc(
        Strand.dedupeByNamePreserveOrder(await Strand.findBySubject(subject.id))
      );
      const loaded = await Promise.all(
        strands.map((strand) => loadStrandUnitUnlock(userId, strand.id, masteryRows))
      );
      return { subject, strands, loaded };
    })
  );

  for (const { subject, strands, loaded } of perSubject) {
    for (let k = 0; k < strands.length; k++) {
      const strand = strands[k];
      const { subStrands, lessonsBySub, progressByLessonId, unitsBySubStrandId } = loaded[k];
      const visible = subStrands.filter((ss) => (lessonsBySub.get(ss.id) || []).length > 0);
      if (visible.length > 0) subjectNamesWithLessons.add(subject.name);

      for (const unit of visible) {
        const unitIndex = subStrands.findIndex((ss) => ss.id === unit.id);
        const flags = unlockFlagsForSequence(subStrands, lessonsBySub, progressByLessonId);
        const unlocked = unitIndex < 0 ? true : flags[unitIndex] !== false;
        const lessons = sortLessons(lessonsBySub.get(unit.id) || []);
        for (let lessonIndex = 0; lessonIndex < lessons.length; lessonIndex++) {
          const row = lessons[lessonIndex];
          const lessonProgress = progressByLessonId.get(row.id) || null;
          const previousProgress = lessonIndex > 0
            ? progressByLessonId.get(lessons[lessonIndex - 1].id)
            : null;
          candidates.push({
            lessonId: row.id,
            progress: lessonProgress,
            isUnlocked: unlocked && (lessonIndex === 0 || progressMeetsUnlock(previousProgress)),
            retake: !!lessonProgress?.session_review,
            subject,
            strand,
            subStrand: unit,
            unitRow: unitsBySubStrandId.get(unit.id) || null
          });
        }
      }
    }
  }

  const picked = selectNextLessonCandidate(candidates);
  const names = [...subjectNamesWithLessons];
  const catalog = {
    subjectCount: names.length,
    subjectNames: names,
    crossSubjectAvailable: names.length > 1,
    limitation:
      names.length > 1
        ? null
        : names.length === 1
          ? `Only ${names[0]} is seeded for this grade. Cross-subject variety cannot be demonstrated yet.`
          : emptyCatalog.limitation
  };

  if (!picked) {
    return { navigationMode, grade, complexityBand, catalog, task: null };
  }

  const lesson = await Lesson.findById(picked.lessonId);
  if (!lesson || lesson.status !== 'approved') {
    return { navigationMode, grade, complexityBand, catalog, task: null };
  }

  const p = picked.progress;
  return {
    navigationMode,
    grade,
    complexityBand,
    catalog,
    task: {
      lessonId: lesson.id,
      title: lesson.title,
      progress: Number(p?.progress) || 0,
      retake: !!picked.retake,
      reason: picked.reason,
      subjectId: picked.subject.id,
      subjectName: picked.subject.name,
      strandId: picked.strand.id,
      strandName: picked.strand.name,
      subStrandId: picked.subStrand.id,
      subStrandName: picked.subStrand.name,
      unitId: picked.unitRow?.id ?? null,
      mastery: masteryForLesson(lesson, masteryRows)
    }
  };
};

export { selectNextLessonCandidate };

/**
 * Approved lessons for the learner's grade, with unlock flags.
 * Quest UI uses this as a picker; locked items stay visible but not tappable.
 */
export const listLessonChoices = async (userId, grade) => {
  if (!userId || !grade) {
    return { grade: grade || null, choices: [] };
  }

  const subjects = sortSubjectsByCbc(await Subject.findByGrade(grade));
  if (subjects.length === 0) {
    return { grade, choices: [] };
  }

  const subjectIdsWithStrands = await Strand.findSubjectIdsHavingAny(subjects.map((s) => s.id));
  const orderedSubjects = subjects.filter((s) => subjectIdsWithStrands.has(s.id));

  const choices = [];
  for (const subject of orderedSubjects) {
    const strands = sortStrandsByCbc(
      Strand.dedupeByNamePreserveOrder(await Strand.findBySubject(subject.id))
    );
    for (const strand of strands) {
      const { subStrands, lessonsBySub, progressByLessonId, unlockProgress, unitsBySubStrandId } =
        await loadStrandUnitUnlock(userId, strand.id);
      const flags = unlockFlagsForSequence(subStrands, lessonsBySub, unlockProgress);
      const visible = (subStrands || []).filter(
        (ss) => (lessonsBySub.get(ss.id) || []).length > 0
      );

      for (const unit of visible) {
        const unitIndex = subStrands.findIndex((ss) => ss.id === unit.id);
        const unitUnlocked = unitIndex < 0 ? true : flags[unitIndex] !== false;
        const lessons = sortLessons(lessonsBySub.get(unit.id) || []);
        for (let i = 0; i < lessons.length; i++) {
          const row = lessons[i];
          const prev = i > 0 ? unlockProgress.get(lessons[i - 1].id) : null;
          const p = progressByLessonId.get(row.id);
          choices.push({
            lessonId: row.id,
            title: row.title || 'Lesson',
            subjectName: subject.name,
            strandName: strand.name,
            subStrandName: unit.name,
            isUnlocked: unitUnlocked && (i === 0 || progressMeetsUnlock(prev)),
            isCompleted: lessonIsDone(p),
            progress: Number(p?.progress) || 0,
            unitId: unitsBySubStrandId.get(unit.id)?.id ?? null
          });
        }
      }
    }
  }

  return { grade, choices: disambiguateDuplicateTitles(choices) };
};

/** Same title on two approved lessons in a list is a data bug; still show distinct labels. */
export const disambiguateDuplicateTitles = (choices = []) => {
  const counts = new Map();
  for (const choice of choices) {
    const key = String(choice.title || '').trim().toLowerCase();
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  const seen = new Map();
  return choices.map((choice) => {
    const key = String(choice.title || '').trim().toLowerCase();
    if ((counts.get(key) || 0) < 2) return choice;
    const n = (seen.get(key) || 0) + 1;
    seen.set(key, n);
    return { ...choice, title: `${choice.title} (${n})` };
  });
};
