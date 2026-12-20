import { getDbClient } from '../../config/supabase.js';
import { Lesson } from '../../models/Lesson.js';
import { SkillAttempt, SkillMastery } from '../../models/SkillAttempt.js';
import {
  isSupportedLessonQuestion,
  lessonAnswerIsCorrect,
  lessonLevel,
  outcomeKeysForLesson
} from './lessonChooserLogic.js';

const STATE_TABLE = 'learner_lesson_state';

export class LearnerLessonError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

const lessonOrThrow = async (lessonId) => {
  const lesson = await Lesson.findById(lessonId);
  if (!lesson || lesson.status !== 'approved') {
    throw new LearnerLessonError('LESSON_NOT_FOUND', 'Lesson not found');
  }
  return lesson;
};

const safeOption = (option) => {
  if (typeof option === 'string') return option;
  if (!option || typeof option !== 'object') return '';
  return String(option.text ?? option.label ?? '');
};

const safeItems = (items) => items.map(safeOption);

const answerModeFor = (question) => {
  if (Number.isInteger(question.correctAnswerIndex)) return 'choice-index';
  if (Array.isArray(question.correctPairs)) return 'pairs';
  if (Array.isArray(question.options) && question.options.length) return 'choice-value';
  return 'text';
};

const isPlayableLessonQuestion = (question) => {
  if (question?.id == null || !isSupportedLessonQuestion(question)) return false;
  if (Number.isInteger(question.correctAnswerIndex)) {
    return Array.isArray(question.options) &&
      question.correctAnswerIndex >= 0 &&
      question.correctAnswerIndex < question.options.length;
  }
  if (Array.isArray(question.correctPairs)) {
    return question.correctPairs.length > 0 &&
      Array.isArray(question.left) &&
      Array.isArray(question.right) &&
      question.correctPairs.every((pair) =>
        Array.isArray(pair) &&
        pair.length === 2 &&
        Number.isInteger(pair[0]) &&
        Number.isInteger(pair[1]) &&
        pair[0] >= 0 &&
        pair[0] < question.left.length &&
        pair[1] >= 0 &&
        pair[1] < question.right.length
      );
  }
  return true;
};

const safeQuestions = (lesson) =>
  (Array.isArray(lesson.quiz?.questions) ? lesson.quiz.questions : [])
    .filter(isPlayableLessonQuestion)
    .map((question) => ({
      id: String(question.id),
      question: question.question || question.questionText || '',
      type: question.type || 'multiple-choice',
      answerMode: answerModeFor(question),
      interactionType: question.interactionType || null,
      options: Array.isArray(question.options) ? safeItems(question.options) : [],
      left: Array.isArray(question.left) ? safeItems(question.left) : [],
      right: Array.isArray(question.right) ? safeItems(question.right) : [],
      skillFocus: question.skillFocus || lesson.title || 'Lesson practice',
      learningOutcomeKey: question.learningOutcomeKey || `lesson:${lesson.id}`,
      modality: question.modality || 'mixed'
    }));

const readLearnerState = async (learnerId, lessonId) => {
  const { data, error } = await getDbClient().from(STATE_TABLE)
    .select('state')
    .eq('learner_id', learnerId)
    .eq('lesson_id', lessonId)
    .maybeSingle();
  if (error) throw error;
  const state = data?.state;
  return state && typeof state === 'object' && !Array.isArray(state)
    ? state
    : { answers: {} };
};

const readProgress = async (learnerId, lessonId) => {
  const { data, error } = await getDbClient().from('lesson_progress')
    .select('progress, completed, completed_at, last_accessed')
    .eq('user_id', learnerId)
    .eq('lesson_id', lessonId)
    .maybeSingle();
  if (error) throw error;
  return data || null;
};

const saveLessonState = async (learnerId, lessonId, state) => {
  const { error } = await getDbClient().from(STATE_TABLE).upsert({
    learner_id: learnerId,
    lesson_id: lessonId,
    state,
    updated_at: new Date().toISOString()
  }, { onConflict: 'learner_id,lesson_id' });
  if (error) throw error;
};

const touchProgress = async (learnerId, lessonId, current, exists = !!current) => {
  const now = new Date().toISOString();
  const payload = {
    user_id: learnerId,
    lesson_id: lessonId,
    progress: Number(current?.progress) || 0,
    completed: current?.completed === true,
    ...(current?.completed_at ? { completed_at: current.completed_at } : {}),
    last_accessed: now,
    updated_at: now
  };
  const db = getDbClient();
  if (exists) {
    const { error } = await db.from('lesson_progress').update(payload)
      .eq('user_id', learnerId)
      .eq('lesson_id', lessonId);
    if (error) throw error;
  } else {
    const { error } = await db.from('lesson_progress').insert(payload);
    if (error) throw error;
  }
  return { ...payload, completed_at: payload.completed_at || null };
};

const learnerQuestion = (question) => ({
  id: String(question.id),
  question: question.question || question.questionText || '',
  type: question.type || 'multiple-choice',
  answerMode: question.answerMode || answerModeFor(question),
  interactionType: question.interactionType || null,
  options: Array.isArray(question.options) ? safeItems(question.options) : [],
  left: Array.isArray(question.left) ? safeItems(question.left) : [],
  right: Array.isArray(question.right) ? safeItems(question.right) : [],
  skillFocus: question.skillFocus || null,
  learningOutcomeKey: question.learningOutcomeKey || null,
  modality: question.modality || 'mixed'
});

const safeContentBlocks = (blocks) =>
  (Array.isArray(blocks) ? blocks : [])
    .filter((block) => block?.type === 'text' && typeof block.text === 'string')
    .map((block) => ({ type: 'text', text: block.text }));

export const getLearnerLesson = async (learnerId, lessonId) => {
  const lesson = await lessonOrThrow(lessonId);
  const [state, progress] = await Promise.all([
    readLearnerState(learnerId, lesson.id),
    readProgress(learnerId, lesson.id)
  ]);
  return {
    lesson: {
      id: lesson.id,
      title: lesson.title || 'Lesson',
      grade: String(lesson.grade || ''),
      description: lesson.description || '',
      content: lesson.content || '',
      summary: lesson.summary || '',
      keyConcepts: Array.isArray(lesson.keyConcepts) ? lesson.keyConcepts.filter((item) => typeof item === 'string') : [],
      examples: Array.isArray(lesson.examples) ? lesson.examples : [],
      contentBlocks: safeContentBlocks(lesson.contentBlocks),
      passingScore: Number(lesson.quiz?.passingScore) || 60,
      questions: safeQuestions(lesson).map(learnerQuestion)
    },
    state: {
      answers: state.answers && typeof state.answers === 'object' && !Array.isArray(state.answers)
        ? state.answers
        : {}
    },
    progress: {
      progress: Number(progress?.progress) || 0,
      completed: progress?.completed === true
    }
  };
};

export const startLearnerLesson = async (learnerId, lessonId) => {
  const lesson = await lessonOrThrow(lessonId);
  const state = await readLearnerState(learnerId, lesson.id);
  if (!state.answers || typeof state.answers !== 'object' || Array.isArray(state.answers)) {
    state.answers = {};
  }
  await saveLessonState(learnerId, lesson.id, state);
  const progress = await readProgress(learnerId, lesson.id);
  return touchProgress(learnerId, lesson.id, progress, !!progress);
};

const sameResponse = (a, b) =>
  a?.optionIndex === b?.optionIndex &&
  a?.value === b?.value &&
  JSON.stringify(a?.pairs || []) === JSON.stringify(b?.pairs || []);

const answerLabel = (question) => {
  if (Number.isInteger(question.correctAnswerIndex)) {
    const option = question.options?.[question.correctAnswerIndex];
    return typeof option === 'string' ? option : option?.text || '';
  }
  if (Array.isArray(question.correctPairs)) {
    return question.correctPairs
      .map(([leftIndex, rightIndex]) => `${safeOption(question.left?.[leftIndex]) || leftIndex}: ${safeOption(question.right?.[rightIndex]) || rightIndex}`)
      .join('; ');
  }
  return question.correctAnswer;
};

export const submitLearnerLessonAnswer = async (learnerId, lessonId, questionId, response = {}) => {
  const lesson = await lessonOrThrow(lessonId);
  if (!questionId || !response || typeof response !== 'object' || Array.isArray(response)) {
    throw new LearnerLessonError('INVALID_RESPONSE', 'Invalid answer');
  }
  const allowedKeys = new Set(['optionIndex', 'value', 'pairs']);
  if (Object.keys(response).some((key) => !allowedKeys.has(key))) {
    throw new LearnerLessonError('INVALID_RESPONSE', 'Invalid answer');
  }
  if (
    response.optionIndex !== undefined &&
    (!Number.isInteger(response.optionIndex) || response.optionIndex < 0 || response.optionIndex > 100)
  ) {
    throw new LearnerLessonError('INVALID_RESPONSE', 'Invalid answer');
  }
  if (
    response.value !== undefined &&
    (!['string', 'number', 'boolean'].includes(typeof response.value) ||
      (typeof response.value === 'number' && !Number.isFinite(response.value)))
  ) {
    throw new LearnerLessonError('INVALID_RESPONSE', 'Invalid answer');
  }
  if (
    response.pairs !== undefined &&
    (!Array.isArray(response.pairs) ||
      response.pairs.length > 100 ||
      response.pairs.some((pair) =>
        !Array.isArray(pair) ||
        pair.length !== 2 ||
        pair.some((index) => !Number.isInteger(index) || index < 0 || index > 100)
      ))
  ) {
    throw new LearnerLessonError('INVALID_RESPONSE', 'Invalid answer');
  }
  const question = (lesson.quiz?.questions || []).find(
    (item) => String(item.id) === String(questionId) && isPlayableLessonQuestion(item)
  );
  if (!question || !safeQuestions(lesson).some((item) => item.id === String(questionId))) {
    throw new LearnerLessonError('QUESTION_NOT_FOUND', 'Question not found');
  }
  if (
    (response.optionIndex !== undefined && response.optionIndex >= question.options?.length) ||
    (typeof response.value === 'string' && response.value.length > 500) ||
    (response.pairs !== undefined &&
      response.pairs.some(([leftIndex, rightIndex]) =>
        leftIndex >= (question.left?.length || 0) || rightIndex >= (question.right?.length || 0)
      ))
  ) {
    throw new LearnerLessonError('INVALID_RESPONSE', 'Invalid answer');
  }

  const answers = await readLearnerState(learnerId, lesson.id);
  if (!answers.answers || typeof answers.answers !== 'object' || Array.isArray(answers.answers)) {
    answers.answers = {};
  }
  const previous = answers.answers[questionId];
  if (previous && sameResponse(previous.response, response)) {
    const progress = await readProgress(learnerId, lesson.id);
    return {
      correct: previous.correct === true,
      explanation: question.explanation || '',
      correctAnswer: answerLabel(question),
      completed: progress?.completed === true,
      justLearned: false,
      levelRose: false,
      progress: Number(progress?.progress) || 0,
      duplicate: true
    };
  }

  // Read-only signal for the finishing moments: mastery before this answer (null if it cannot be read).
  const masteryMap = (rows) => new Map(rows.map((row) => [row.learningOutcomeKey, row]));
  const outcomeKeys = outcomeKeysForLesson(lesson);
  let masteryBefore = null;
  try {
    masteryBefore = masteryMap(await SkillMastery.findByUser(learnerId));
  } catch {
    masteryBefore = null;
  }

  const correct = lessonAnswerIsCorrect(question, response);
  const learningOutcomeKey = question.learningOutcomeKey || `lesson:${lesson.id}`;
  const gradeLevel = String(lesson.grade || '');
  if (!previous) {
    await SkillAttempt.create({
      userId: learnerId,
      lessonId: lesson.id,
      questionId: String(question.id),
      learningOutcomeKey,
      skillFocus: question.skillFocus || lesson.title,
      gradeLevel,
      correct,
      selectedOptionIndex: Number.isInteger(response.optionIndex) ? response.optionIndex : null,
      responseValue: response.value ?? response.pairs ?? null,
      modalityShown: question.modality || 'mixed',
      phase: 'main',
      interactionType: question.interactionType || question.type || 'multiple_choice',
      optionCount: Array.isArray(question.options) ? question.options.length : null
    });
    const consecutiveFails = correct
      ? 0
      : await SkillAttempt.countRecentFails(learnerId, learningOutcomeKey, gradeLevel);
    await SkillMastery.upsertFromAttempt({
      userId: learnerId,
      learningOutcomeKey,
      skillFocus: question.skillFocus || lesson.title,
      gradeLevel,
      correct,
      consecutiveFails,
      modalityShown: question.modality || 'mixed'
    });
  }

  answers.answers[questionId] = {
    response,
    correct,
    answeredAt: new Date().toISOString()
  };
  const questionIds = safeQuestions(lesson).map((item) => String(item.id));
  const savedAnswers = questionIds
    .map((id) => answers.answers[id])
    .filter(Boolean);
  const correctCount = savedAnswers.filter((item) => item.correct === true).length;
  const score = questionIds.length
    ? Math.round((correctCount / questionIds.length) * 100)
    : 0;
  const previousProgress = await readProgress(learnerId, lesson.id);
  const completed =
    previousProgress?.completed === true ||
    (questionIds.length > 0 &&
      savedAnswers.length === questionIds.length &&
      score >= (Number(lesson.quiz?.passingScore) || 60));
  const nextProgress = {
    progress: completed
      ? 100
      : Math.max(Number(previousProgress?.progress) || 0, Math.round((savedAnswers.length / Math.max(questionIds.length, 1)) * 100)),
    completed,
    completed_at: completed
      ? previousProgress?.completed_at || new Date().toISOString()
      : previousProgress?.completed_at || null
  };
  await saveLessonState(learnerId, lesson.id, answers);
  await touchProgress(learnerId, lesson.id, nextProgress, !!previousProgress);

  let masteryAfter = null;
  try {
    masteryAfter = masteryMap(await SkillMastery.findByUser(learnerId));
  } catch {
    masteryAfter = null;
  }
  const wasCompleted = previousProgress?.completed === true;
  const levelBefore = masteryBefore ? lessonLevel(wasCompleted, outcomeKeys, masteryBefore) : null;
  const levelAfter = masteryAfter ? lessonLevel(completed, outcomeKeys, masteryAfter) : null;

  return {
    correct,
    explanation: question.explanation || '',
    correctAnswer: answerLabel(question),
    justLearned: completed && !wasCompleted,
    levelBefore,
    levelAfter,
    levelRose: levelBefore !== null && levelAfter !== null && levelAfter > levelBefore,
    score,
    answeredCount: savedAnswers.length,
    totalQuestions: questionIds.length,
    completed,
    progress: nextProgress.progress
  };
};

