import { cleanHint } from '../../utils/questionHint.js';
import { childWordCaps, CALM_FALLBACKS, textWithinWords, calmFeedback } from '../../utils/childWordCaps.js';
import { generateContent } from '../../providers/contentProvider.js';
import { planEngineItems, isEngineScope, engineScopeCheck,ENGINE_PLAN_VERSION } from '../../engine/planner.js';
import { buildEngineQuizQuestions } from '../../engine/quizItems.js';
import { buildTopicQuizQuestions } from '../../engine/topicQuiz.js';
import { splitOutcomeCoverage, applyEngineVisualPolicy } from '../../engine/coverage.js';
import { SubStrand } from '../../models/SubStrand.js';
import { Strand } from '../../models/Strand.js';
import { Subject } from '../../models/Subject.js';
import { outcomeKey, normalizeOutcomeText } from '../../utils/outcomeKey.js';
import { resolveInteractionType } from '../../utils/interactionTypes.js';
import {
  isGradeOneAdditionContext,
  normalizeAdditionTemplateQuestion
} from '../../utils/additionTemplate.js';
import {
  isCountIntoBoxQuestion,
  makeCountIntoBoxQuestion,
  objectPoolForTarget
} from '../../utils/countIntoBox.js';
import {
  isNumericEntryQuestion,
  makeNumericEntryQuestion,
  isTargetOnlyNumericQuestion
} from '../../utils/numericEntry.js';
import {
  resolveContentSource,
  laddersForOutcomes,
  seedQuestionsFromTemplates,
  templateCoverageReport
} from '../../utils/templateLadders.js';
import {
  BANK_SIZE,
  SESSION_MAIN_MAX,
  QUIZ_SOURCE_TEMPLATES,
  QUIZ_SOURCE_FIXED_POOL,
  isTemplateBackedQuiz,
  fixedPoolTargetSize
} from '../../utils/quizSessionSize.js';
import {
  DEFAULT_ADDITION_LAYOUT,
  VERTICAL_ADDITION_INSTRUCTION,
  VERTICAL_SUBTRACTION_INSTRUCTION,
  hasIntegerAddends,
  resolveAdditionLayout,
  resolveColumnOperation,
  resolveScaffoldCarry
} from '../../utils/additionLayout.js';
import { additionWorkedStepTexts } from '../../utils/additionWorkedExample.js';
import { applyQuizQualityGates, clearVerticalInstructionNoQuestionFlags } from '../../utils/quizQualityGates.js';
import { inferObjectKind, namesCountableObject } from '../../utils/objectKinds.js';
import { isMatchingPairsQuestion, normalizeMatchingPairs } from '../../utils/matchingPairs.js';
import { isOddOneOutQuestion, itemsFromOddOneOut } from '../../utils/oddOneOut.js';
import {
  coercePictureOptions,
  inferGeometryDiagramType,
  isObjectQuantityContent,
  objectQuantityParamsFromQuestion,
  shouldUseRepresentationalDiagram
} from '../../utils/representationalContent.js';
import {
  CONCRETE_DIAGRAM_MAGNITUDE_LINE,
  applyMagnitudeCaps,
  integerQuantitiesFromText,
  mergeDiagramParams,
  numbersFromText,
  prefersConcreteDiagrams,
  quantitiesExceedObjectCeiling,
  seedMagnitudeParams
} from '../../utils/magnitudeVisuals.js';
import { DIAGRAM_TYPES, coerceLabeledBoxesParams } from './diagramTemplates.js';
import { inferDiagramType } from './diagramService.js';
import {
  retrieveLessonExemplars,
  retrieveQuizExemplars,
  formatExemplarsForPrompt,
  formatQuizExemplarsForPrompt
} from './knowledgeRetrieveService.js';
import {
  tokenOverlapRatio,
  QUIZ_EXEMPLAR_NEAR_DUP_THRESHOLD
} from '../utils/textSimilarity.js';
import { getSubjectProfile } from './subjectProfiles.js';
import {
  COMPLEXITY_BANDS,
  getComplexityBand,
  countStemWords,
  countStemSentences,
  bandLimitsText,
  buildComplexityBlock,
  fallbackShellTitle,
  titleFromOutcome,
  uniqueTitleAmong,
  assignedOutcomeForLesson,
  applyAssignedShellOutcome,
  sanitizeContent,
  extractJsonText,
  parseOneLessonJson
} from './lessonGeneration/contentFormatter.js';
import {
  CHUNK_SIZE,
  GENERATION_TOKEN_LIMITS,
  QUIZ_CHUNKS,
  chunkQuestions,
  buildLessonShellPrompt,
  buildQuizChunkPrompt
} from './lessonGeneration/promptBuilder.js';

export {
  getComplexityBand,
  countStemWords,
  countStemSentences,
  fallbackShellTitle,
  titleFromOutcome,
  uniqueTitleAmong,
  assignedOutcomeForLesson,
  applyAssignedShellOutcome,
  parseOneLessonJson,
  GENERATION_TOKEN_LIMITS,
  QUIZ_CHUNKS,
  chunkQuestions,
  buildLessonShellPrompt,
  buildQuizChunkPrompt
};

const BLOOM_LEVELS = new Set(['recall', 'understand', 'apply', 'reason']);
const QUESTION_MODALITIES = new Set(['visual', 'text_steps', 'practice']);
const CANONICAL_DIFFICULTIES = new Set(['easy', 'intermediate', 'advanced']);

export { prefersConcreteDiagrams };

/** Grade 3 and below read concrete pictures far better than abstract flow boxes — unless the numbers are too large to count. */
export const prefersConcreteCountVisuals = (gradeNumber, quantities) =>
  prefersConcreteDiagrams(gradeNumber, quantities);

/**
 * Map Gemini difficulty drift onto easy | intermediate | advanced before storage.
 * Logs whenever a non-canonical value is corrected.
 */
export const normalizeDifficulty = (raw, { questionId = '', context = '' } = {}) => {
  const s = String(raw ?? '')
    .trim()
    .toLowerCase();
  if (CANONICAL_DIFFICULTIES.has(s)) return s;

  let mapped = 'intermediate';
  if (s === 'medium' || s === 'mid' || s === 'moderate' || s === 'normal') {
    mapped = 'intermediate';
  } else if (s === 'hard' || s === 'difficult' || s === 'challenging') {
    mapped = 'advanced';
  } else if (s === 'beginner' || s === 'simple' || s === 'basic' || s === 'easy') {
    mapped = 'easy';
  }

  const label = context ? ` (${context})` : '';
  const qLabel = questionId ? ` [${questionId}]` : '';
  console.warn(
    `Difficulty normalized${label}${qLabel}: "${raw === undefined || raw === null || raw === '' ? '(empty)' : raw}" → "${mapped}"`
  );
  return mapped;
};

const matchObjectiveToOutcomes = (objective, outcomes) => {
  const norm = normalizeOutcomeText(objective).toLowerCase();
  if (!norm) return -1;
  const exact = outcomes.findIndex((o) => normalizeOutcomeText(o).toLowerCase() === norm);
  if (exact >= 0) return exact;
  return outcomes.findIndex((o) => {
    const t = normalizeOutcomeText(o).toLowerCase();
    return t.includes(norm) || norm.includes(t);
  });
};

const assignDefaultModality = (qi, profile) => {
  const cycle = profile?.modalityCycle || ['visual', 'text_steps', 'practice', 'practice', 'visual', 'text_steps', 'practice', 'visual', 'text_steps', 'practice'];
  return cycle[qi % cycle.length];
};

/** Clamp a diagram type to what the subject category allows. */
const clampDiagramType = (diagramType, profile) => {
  const allowed = profile?.allowedDiagramTypes;
  if (!Array.isArray(allowed) || allowed.length === 0) return diagramType;
  if (allowed.includes(diagramType)) return diagramType;
  return profile.fallbackDiagramType || allowed[0];
};

const isTeachingBriefId = (id) => {
  const s = String(id || '');
  return /^vb-\d+$/i.test(s) || s === 'vb-1' || s === 'vb-2';
};

/** Pull numbers from stem (incl. KaTeX) to seed diagram params when AI is vague. */
const seedParamsFromStem = (diagramType, params, questionText) => {
  const p = { ...(params || {}) };
  const nums = numbersFromText(questionText);
  const frac =
    String(questionText).match(/\\frac\{(\d+)\}\{(\d+)\}/) ||
    String(questionText).match(/(\d+)\s*\/\s*(\d+)/);

  switch (diagramType) {
    case 'number_line':
    case 'object_quantity':
    case 'counting_circles':
    case 'place_value':
      return seedMagnitudeParams(diagramType, p, questionText);
    case 'fraction_bars':
      if (frac) {
        p.shaded = Number(frac[1]);
        p.parts = Number(frac[2]);
        p.label = `${p.shaded}/${p.parts}`;
      } else if (nums.length >= 2) {
        p.shaded = nums[0];
        p.parts = Math.max(nums[1], nums[0] + 1);
        p.label = `${p.shaded}/${p.parts}`;
      }
      break;
    case 'bar_model':
      if (nums.length >= 2) {
        p.segments = [
          { value: nums[0], label: String(nums[0]) },
          { value: nums[1], label: String(nums[1]) }
        ];
      } else if (nums.length === 1) {
        p.segments = [{ value: nums[0], label: String(nums[0]) }];
      }
      break;
    case 'coordinate_plane': {
      // Prefer fractions like -2/3 for slopes
      const slopes = [
        ...String(questionText).matchAll(/(-?\d+)\s*\/\s*(-?\d+)/g)
      ].map((m) => `${m[1]}/${m[2]}`);
      const lines = Array.isArray(p.lines) ? [...p.lines] : [];
      if (slopes.length > 0) {
        p.lines = slopes.slice(0, 2).map((m, i) => ({
          m,
          c: lines[i]?.c ?? lines[i]?.intercept ?? 0,
          label: lines[i]?.label || `m = ${m}`
        }));
      } else if (nums.length >= 1 && lines.length === 0) {
        p.lines = [{ m: nums[0], c: nums[1] ?? 0, label: `m = ${nums[0]}` }];
      }
      p.xMin = p.xMin ?? -5;
      p.xMax = p.xMax ?? 5;
      p.yMin = p.yMin ?? -5;
      p.yMax = p.yMax ?? 5;
      p.title = p.title || p.label || 'Lines on axes';
      break;
    }
    case 'rectangle':
      if (nums.length >= 2) {
        p.width = nums[0];
        p.height = nums[1];
      } else if (nums.length === 1) {
        p.width = nums[0];
        p.height = nums[0];
      }
      break;
    case 'cube':
      if (nums.length >= 3) {
        p.length = nums[0];
        p.width = nums[1];
        p.height = nums[2];
      } else if (nums.length >= 1) {
        p.side = nums[0];
      }
      break;
    case 'right_triangle':
      if (nums.length >= 2) {
        p.adjacent = String(nums[0]);
        p.opposite = String(nums[1]);
        if (nums[2] != null) p.hypotenuse = String(nums[2]);
      }
      break;
    case 'indices': {
      const pow = String(questionText).match(/(\d+)\s*\^\s*(\d+)/) ||
        String(questionText).match(/(\d+)\^\{(\d+)\}/);
      if (pow) {
        p.base = pow[1];
        p.exponent = pow[2];
      } else if (nums.length >= 2) {
        p.base = nums[0];
        p.exponent = nums[1];
      }
      break;
    }
    case 'matrix':
      if (nums.length >= 4) {
        p.values = [
          [nums[0], nums[1]],
          [nums[2], nums[3]]
        ];
        p.rows = 2;
        p.cols = 2;
      }
      break;
    default:
      break;
  }
  return p;
};

/**
 * Build a dedicated brief per visual question (never reuse teaching vb-1/vb-2).
 * Returns { questions, questionBriefs, title, passingScore, timeLimit }.
 */
export const normalizeQuiz = (
  quiz,
  outcomes,
  profile,
  {
    additionTemplates = false,
    gradeNumber = null,
    skipCoverageRemap = false,
    defaultNumericLayout = null
  } = {}
) => {
  if (!quiz || !Array.isArray(quiz.questions)) {
    return {
      title: 'Quiz Challenge',
      questions: [],
      passingScore: 65,
      timeLimit: 12,
      questionBriefs: []
    };
  }

  const questionBriefs = [];
  const downgradedVisuals = [];

  const questions = quiz.questions.map((rawQuestion, qi) => {
    let q = rawQuestion || {};
    let incomingInteraction = resolveInteractionType(q.interactionType || q.type);
    const stemPreview = `${q.question || ''} ${q.questionText || ''}`;
    const showThisMany =
      /show this many|draw enough|put them in|count into|place .* in (the )?box/i.test(stemPreview);

    if (
      additionTemplates &&
      q.template === true &&
      incomingInteraction !== 'drag_to_target' &&
      !showThisMany
    ) {
      q = { ...q, interactionType: 'numeric_entry', type: 'numeric-entry' };
      incomingInteraction = 'numeric_entry';
    }

    if (additionTemplates && q.template === true && incomingInteraction !== 'drag_to_target') {
      const normalizedTemplate = normalizeAdditionTemplateQuestion(q);
      if (normalizedTemplate.valid) {
        q = normalizedTemplate.question;
        if (normalizedTemplate.repairedDistractors) {
          console.warn(`Addition template ${q.id || qi + 1}: repaired invalid distractor formulas`);
        }
      } else {
        console.warn(
          `Addition template ${q.id || qi + 1}: disabled (${normalizedTemplate.reason || 'invalid'})`
        );
        q = { ...q, template: false };
      }
    }
    incomingInteraction = resolveInteractionType(q.interactionType || q.type);

    if (incomingInteraction === 'matching_pairs' || isMatchingPairsQuestion(q)) {
      const matched = normalizeMatchingPairs(q);
      if (matched.ok) {
        q = {
          ...q,
          interactionType: 'matching_pairs',
          left: matched.left,
          right: matched.right,
          correctPairs: matched.correctPairs,
          options: []
        };
        incomingInteraction = 'matching_pairs';
      } else {
        console.warn(`Question ${q.id || qi + 1}: matching_pairs invalid (${matched.reason}) — kept as MCQ`);
        incomingInteraction = 'multiple_choice';
        q = { ...q, interactionType: 'multiple_choice' };
      }
    } else if (incomingInteraction === 'odd_one_out' || isOddOneOutQuestion(q)) {
      const items = itemsFromOddOneOut(q);
      if (items.length >= 3) {
        q = {
          ...q,
          interactionType: 'odd_one_out',
          options: items,
          type: 'multiple-choice'
        };
        incomingInteraction = 'odd_one_out';
        if (items.length < 4 || items.length > 5) {
          console.warn(
            `Question ${q.id || qi + 1}: odd_one_out has ${items.length} items (prefer 4–5)`
          );
        }
      } else {
        console.warn(
          `Question ${q.id || qi + 1}: odd_one_out needs 4–5 items — kept as MCQ`
        );
        incomingInteraction = 'multiple_choice';
        q = { ...q, interactionType: 'multiple_choice' };
      }
    }

    if (incomingInteraction === 'drag_to_target' || isCountIntoBoxQuestion(q)) {
      const seed = makeCountIntoBoxQuestion({
        a: q.params?.a,
        b: q.params?.b,
        target: q.params?.target,
        questionText: q.questionText || q.question || 'How many is {a} plus {b}?',
        skillFocus: q.skillFocus,
        bloomLevel: q.bloomLevel,
        learningOutcomeIndex: q.learningOutcomeIndex,
        objectKind: q.params?.objectKind,
        constraints: q.constraints,
        difficulty: q.difficulty,
        answerFormula: q.answerFormula
      });
      const params = { ...seed.params, ...(q.params && typeof q.params === 'object' ? q.params : {}) };
      if (params.target == null && Number.isInteger(Number(params.a)) && Number.isInteger(Number(params.b))) {
        params.target = Number(params.a) + Number(params.b);
      }
      if (params.target != null) {
        params.objectPool = objectPoolForTarget(params.target);
      }
      if (!params.objectKind) {
        params.objectKind = inferObjectKind(stemPreview) || seed.params.objectKind;
      }
      q = {
        ...seed,
        ...q,
        type: 'drag-to-target',
        interactionType: 'drag_to_target',
        activity: q.activity || 'count_into_box',
        params,
        answerFormula: q.answerFormula || seed.answerFormula,
        options: Array.isArray(q.options) ? q.options : [],
        question: q.question || seed.question
      };
    } else if (incomingInteraction === 'numeric_entry' || isNumericEntryQuestion(q)) {
      const targetOnly =
        isTargetOnlyNumericQuestion(q) ||
        String(q.answerFormula || '') === 'target' ||
        (q.params?.target != null && q.params?.a == null);
      if (targetOnly) {
        const target = Number(q.params?.target);
        q = {
          ...q,
          type: 'numeric-entry',
          interactionType: 'numeric_entry',
          activity: 'numeric_entry',
          template: true,
          params: { target },
          answerFormula: 'target',
          options: [],
          question: q.question || q.questionText || 'How many?'
        };
      } else {
      const seed = makeNumericEntryQuestion({
        a: q.params?.a,
        b: q.params?.b,
        questionText: q.questionText || q.question || 'What is {a} + {b}?',
        skillFocus: q.skillFocus,
        bloomLevel: q.bloomLevel,
        learningOutcomeIndex: q.learningOutcomeIndex,
        objectKind: q.params?.objectKind || inferObjectKind(stemPreview),
        layout:
          q.params?.layout ||
          defaultNumericLayout ||
          (additionTemplates ? 'vertical' : 'horizontal'),
        operation: q.params?.operation
      });
      const params = { ...seed.params, ...(q.params && typeof q.params === 'object' ? q.params : {}) };
      params.layout = resolveAdditionLayout(params.layout, {
        defaultLayout:
          defaultNumericLayout ||
          (additionTemplates ? DEFAULT_ADDITION_LAYOUT : 'horizontal')
      });
      params.scaffoldCarry = resolveScaffoldCarry(params.scaffoldCarry, { layout: params.layout });
      q = {
        ...seed,
        ...q,
        type: 'numeric-entry',
        interactionType: 'numeric_entry',
        activity: 'numeric_entry',
        params,
        answerFormula: q.answerFormula || seed.answerFormula,
        options: [],
        question:
          params.layout === 'vertical'
            ? resolveColumnOperation(params.operation) === 'subtract'
              ? VERTICAL_SUBTRACTION_INSTRUCTION
              : VERTICAL_ADDITION_INSTRUCTION
            : q.question || seed.question
      };
      }
    }

    const stem = String(q.question || q.questionText || '');
    const options =
      incomingInteraction === 'numeric_entry' ||
      incomingInteraction === 'drag_to_target' ||
      incomingInteraction === 'matching_pairs'
        ? []
        : coercePictureOptions(Array.isArray(q.options) ? q.options : [], stem);
    let outcomeIndex = Number(q.learningOutcomeIndex);
    if (!Number.isFinite(outcomeIndex) || outcomeIndex < 1 || outcomeIndex > outcomes.length) {
      outcomeIndex = (qi % Math.max(outcomes.length, 1)) + 1;
    }
    const outcomeText = outcomes[outcomeIndex - 1] || outcomes[0] || '';
    const correctAnswerIndex = Math.min(
      Math.max(Number(q.correctAnswerIndex) || 0, 0),
      Math.max(options.length - 1, 0)
    );

    // Learner-facing strings keep to the per-grade word caps (5 in Grade 1, 8 in Grades 2-3). Longer text is
    // dropped and a short calm fallback is used. With no grade known, nothing is dropped (old behaviour).
    const caps = childWordCaps(gradeNumber);
    const withinCap = (text, max) => (caps.enforced ? textWithinWords(text, max) : String(text ?? '').trim());
    const distractors = options
      .map((_, optIndex) => {
        if (optIndex === correctAnswerIndex) return null;
        const fromAi = (q.distractors || []).find((d) => Number(d.optionIndex) === optIndex);
        return {
          optionIndex: optIndex,
          misconception:
            withinCap(fromAi?.misconception, caps.misconception) ||
            withinCap(q.optionExplanations?.[optIndex], caps.misconception) ||
            CALM_FALLBACKS.misconception
        };
      })
      .filter(Boolean);
    const suppliedOptionExplanations = Array.isArray(q.optionExplanations)
      ? q.optionExplanations
      : [];
    const optionExplanations = options.map((_, optIndex) => {
      const supplied = withinCap(suppliedOptionExplanations[optIndex], caps.explanation);
      if (supplied) return supplied;
      if (optIndex === correctAnswerIndex) {
        return withinCap(q.explanation, caps.explanation) || CALM_FALLBACKS.explanation;
      }
      return (
        distractors.find((d) => d.optionIndex === optIndex)?.misconception ||
        CALM_FALLBACKS.wrongOption
      );
    });

    // Admin-review-only detail, one entry per option. Deliberately separate from
    // optionExplanations/misconception, which stay terse because learners see them.
    const suppliedRationales = Array.isArray(q.reviewRationale) ? q.reviewRationale : [];
    const reviewRationale = options.map((_, optIndex) => {
      const entry = suppliedRationales.find((r) => Number(r?.optionIndex) === optIndex);
      return String(entry?.text || entry?.rationale || '').trim();
    });
    const hasReviewRationale = reviewRationale.some(Boolean);

    const qid = q.id || `q-${qi + 1}`;
    const difficulty = normalizeDifficulty(q.difficulty, {
      questionId: qid,
      context: 'normalizeQuiz'
    });

    const bloom = BLOOM_LEVELS.has(q.bloomLevel)
      ? q.bloomLevel
      : difficulty === 'advanced'
        ? 'reason'
        : difficulty === 'intermediate'
          ? 'apply'
          : 'recall';

    let modality = String(q.modality || '').trim();
    if (!QUESTION_MODALITIES.has(modality)) {
      modality = assignDefaultModality(qi, profile);
    }

    const interactionType = resolveInteractionType(q.interactionType || q.type);
    const isDrag = interactionType === 'drag_to_target';
    const isNumeric = interactionType === 'numeric_entry';
    const isMatching = interactionType === 'matching_pairs';
    const isOddOneOut = interactionType === 'odd_one_out';

    let diagramBriefId = null;
    let persistedDiagram = null;
    const embeddedDiagram = q.diagram && typeof q.diagram === 'object' ? q.diagram : null;
    const authoredBrief = normalizeOutcomeText(embeddedDiagram?.brief || q.diagramBrief || '');
    const figureQuantities = integerQuantitiesFromText(
      `${q.question || ''} ${authoredBrief} ${JSON.stringify(q.params || {})} ${JSON.stringify(embeddedDiagram?.params || {})}`
    );
    const wantsObjectFigure =
      (!isDrag && !isMatching && shouldUseRepresentationalDiagram(`${q.question || ''} ${authoredBrief}`)) ||
      (isNumeric &&
        namesCountableObject(q.question || '') &&
        prefersConcreteDiagrams(gradeNumber, figureQuantities));

    if (modality === 'visual' && !authoredBrief && !isDrag && !isMatching && !wantsObjectFigure) {
      // The model claimed a visual but never designed one. Shipping the old
      // `Figure for: <stem>` placeholder made the question overclaim a figure it
      // does not have, so demote it to a plain practice question instead.
      // drag_to_target is itself the figure (object pool + box), so it stays.
      console.warn(`Question ${qid}: tagged visual with no diagram brief — downgraded to practice`);
      modality = 'practice';
      downgradedVisuals.push(qid);
    }

    if ((modality === 'visual' || wantsObjectFigure) && !isDrag && !isMatching) {
      if (wantsObjectFigure) modality = 'visual';
      const embedded = embeddedDiagram;
      const skillFocus = (q.skillFocus || outcomeText || 'core skill').slice(0, 120);
      const figureStem = String(q.question || '');
      const figureText = `${embedded?.brief || ''} ${figureStem} ${skillFocus}`;
      let diagramType = String(
        embedded?.diagramType || q.diagramType || ''
      ).trim();
      if (!DIAGRAM_TYPES.has(diagramType)) {
        diagramType = inferDiagramType(figureText, skillFocus, {
          youngGrade: prefersConcreteDiagrams(gradeNumber, figureQuantities)
        });
      }
      const geo = inferGeometryDiagramType(figureText);
      if (geo) diagramType = geo;
      const namedObject = namesCountableObject(figureText);
      const smallEnoughToCount = !quantitiesExceedObjectCeiling(figureQuantities);
      if (
        smallEnoughToCount &&
        (isObjectQuantityContent(figureText) ||
          namedObject ||
          (diagramType === 'labeled_boxes' && namedObject))
      ) {
        diagramType = 'object_quantity';
      }
      if (
        diagramType === 'comparison' &&
        /gradient|slope|perpendicular|parallel|coordinate|y\s*=|linear/.test(figureText.toLowerCase())
      ) {
        diagramType = 'coordinate_plane';
      }
      diagramType = clampDiagramType(diagramType, profile);
      if (diagramType === 'labeled_boxes' && namedObject && smallEnoughToCount) {
        diagramType = 'object_quantity';
      }
      let params =
        (embedded?.params && typeof embedded.params === 'object' && embedded.params) ||
        (q.diagramParams && typeof q.diagramParams === 'object' && q.diagramParams) ||
        null;
      if (diagramType === 'object_quantity') {
        params = {
          ...objectQuantityParamsFromQuestion(q),
          ...(params && typeof params === 'object' ? params : {})
        };
      }
      params = seedParamsFromStem(
        diagramType,
        params ? mergeDiagramParams(diagramType, params, defaultParamsHint(diagramType)) : defaultParamsHint(diagramType),
        figureStem
      );
      if (diagramType === 'labeled_boxes') {
        params = coerceLabeledBoxesParams(params);
      }

      const capped = applyMagnitudeCaps({
        diagramType,
        params,
        text: figureText,
        interactionType,
        questionParams: q.params,
        preferPlaceValue: false
      });
      if (capped.dropVisual) {
        modality = 'practice';
        diagramBriefId = null;
        persistedDiagram = null;
      } else {
        diagramType = capped.diagramType || diagramType;
        params = capped.params || params;
        if (diagramType === 'labeled_boxes') {
          params = coerceLabeledBoxesParams(params);
        }

        const requestedId = String(q.diagramBriefId || embedded?.id || '').trim();
        const briefId =
          requestedId && !isTeachingBriefId(requestedId)
            ? requestedId.startsWith('qvb-')
              ? requestedId
              : `qvb-${requestedId}`
            : `qvb-${qid}`;

        questionBriefs.push({
          id: briefId,
          skillFocus,
          outcomeKey: outcomeKey(skillFocus),
          brief: authoredBrief || `${diagramType} for ${skillFocus}`,
          diagramType,
          params,
          scope: 'question',
          questionId: qid
        });
        diagramBriefId = briefId;
        persistedDiagram = {
          id: briefId,
          diagramType,
          params,
          brief: authoredBrief || `${diagramType} for ${skillFocus}`
        };
      }
    }

    let steps = Array.isArray(q.steps)
      ? q.steps.map(String).filter(Boolean).slice(0, 6)
      : modality === 'text_steps'
        ? []
        : undefined;

    if (
      isNumeric &&
      hasIntegerAddends(q.params) &&
      resolveAdditionLayout(q.params.layout) === 'vertical' &&
      modality === 'text_steps'
    ) {
      steps = additionWorkedStepTexts(Number(q.params.a), Number(q.params.b));
    }

    return {
      id: qid,
      question: q.question || `Question ${qi + 1}`,
      type: isDrag
        ? 'drag-to-target'
        : isNumeric
          ? 'numeric-entry'
          : isMatching
            ? 'matching-pairs'
            : 'multiple-choice',
      interactionType,
      ...(isDrag
        ? {
            activity: q.activity || 'count_into_box',
            params: q.params,
            answerFormula: q.answerFormula || 'a + b'
          }
        : {}),
      ...(isNumeric
        ? {
            activity: 'numeric_entry',
            params: q.params,
            answerFormula: q.answerFormula || 'a + b'
          }
        : {}),
      ...(isMatching
        ? {
            left: q.left,
            right: q.right,
            correctPairs: q.correctPairs
          }
        : {}),
      ...(isOddOneOut ? { activity: 'odd_one_out' } : {}),
      options,
      correctAnswerIndex,
      explanation: withinCap(q.explanation, caps.explanation),
      ...(cleanHint(q.hint, { options, correctAnswerIndex }, gradeNumber) ? { hint: cleanHint(q.hint, { options, correctAnswerIndex }, gradeNumber) } : {}),
      // The model now emits one compact distractor reason per wrong option.
      // Expand it locally into the display-space array instead of paying for
      // both distractors[] and optionExplanations[] in every generated item.
      optionExplanations,
      feedbackCorrect: calmFeedback(withinCap(q.feedbackCorrect, caps.explanation)) || CALM_FALLBACKS.feedbackCorrect,
      feedbackIncorrect: calmFeedback(withinCap(q.feedbackIncorrect, caps.explanation)) || CALM_FALLBACKS.feedbackIncorrect,
      difficulty,
      points: Number(q.points) || 15,
      learningOutcomeIndex: outcomeIndex,
      learningOutcomeKey: outcomeKey(outcomeText),
      skillFocus: (q.skillFocus || outcomeText || 'core skill').slice(0, 120),
      bloomLevel: bloom,
      distractors,
      ...(hasReviewRationale ? { reviewRationale } : {}),
      modality,
      diagramBriefId: modality === 'visual' && !isDrag ? diagramBriefId : null,
      ...(persistedDiagram ? { diagram: persistedDiagram } : {}),
      steps: modality === 'text_steps' ? steps || [] : undefined,
      ...(q.template === true
        ? {
            template: true,
            templateVersion: Number(q.templateVersion) || 1,
            templateId: q.templateId || undefined,
            questionText: q.questionText,
            params: q.params,
            constraints: q.constraints,
            answerFormula: q.answerFormula,
            distractorFormulas: q.distractorFormulas
          }
        : {}),
      ...(q.flagged_near_duplicate ? { flagged_near_duplicate: true } : {}),
      ...(q.coverage_remapped ? { coverage_remapped: true } : {}),
      ...(q.qa_flagged ? { qa_flagged: true, qa_issue: q.qa_issue || null } : {}),
      ...(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        String(q.bankEntryId || '')
      )
        ? { bankEntryId: String(q.bankEntryId) }
        : {})
    };
  });

  if (!skipCoverageRemap && outcomes.length > 0 && questions.length > 0) {
    const covered = new Set(questions.map((q) => q.learningOutcomeIndex));
    outcomes.forEach((_, i) => {
      const idx = i + 1;
      if (!covered.has(idx)) {
        const slot = questions[i % questions.length];
        slot.learningOutcomeIndex = idx;
        slot.learningOutcomeKey = outcomeKey(outcomes[i]);
        slot.skillFocus = outcomes[i].slice(0, 120);
        slot.coverage_remapped = true;
        covered.add(idx);
      }
    });
  }

  if (downgradedVisuals.length > 0) {
    console.warn(
      `normalizeQuiz: ${downgradedVisuals.length} question(s) downgraded visual→practice for missing diagram data [${downgradedVisuals.join(', ')}]`
    );
  }

  return {
    title: quiz.title || 'Quiz Challenge',
    questions,
    passingScore: Number(quiz.passingScore) || 65,
    timeLimit: Number(quiz.timeLimit) || 12,
    questionBriefs,
    downgradedVisuals
  };
};

const defaultParamsHint = (diagramType) => {
  switch (diagramType) {
    case 'number_line':
      return { min: 0, max: 10, step: 1, highlight: 5, label: 'Number line' };
    case 'fraction_bars':
      return { parts: 4, shaded: 1, label: '1/4' };
    case 'bar_model':
      return { label: 'Bar model', segments: [{ value: 2, label: 'A' }, { value: 3, label: 'B' }] };
    case 'place_value':
      return { headers: ['H', 'T', 'O'], label: 'Place value' };
    case 'process_flow':
      return { title: 'Process', steps: ['Step 1', 'Step 2', 'Step 3'] };
    case 'comparison':
      return { title: 'Compare', leftLabel: 'A', rightLabel: 'B', leftItems: ['…'], rightItems: ['…'] };
    case 'coordinate_plane':
      return {
        title: 'Coordinate plane',
        xMin: -5,
        xMax: 5,
        yMin: -5,
        yMax: 5,
        lines: [
          { m: 2, c: 0, label: 'm = 2' },
          { m: '-1/2', c: 0, label: 'm = -1/2' }
        ]
      };
    case 'matrix':
      return { title: 'Matrix', rows: 2, cols: 2, values: [[1, 2], [3, 4]] };
    case 'counting_circles':
      return { title: 'Count', count: 6, columns: 5 };
    case 'object_quantity':
      return { objectKind: 'bead', count: 5 };
    case 'rectangle':
      return { width: 8, height: 5, unit: 'cm' };
    case 'cube':
      return { side: 4, unit: 'cm' };
    case 'indices':
      return { title: 'Indices', base: 2, exponent: 3 };
    case 'right_triangle':
      return {
        title: 'Right triangle',
        angleDeg: 35,
        opposite: 'opp',
        adjacent: 'adj',
        hypotenuse: 'hyp'
      };
    default:
      return { title: 'Key ideas', items: [{ label: 'Idea', text: '' }] };
  }
};

const normalizeVisualBriefs = (briefs, outcomes, profile) => {
  if (!Array.isArray(briefs)) return [];
  return briefs
    .filter((b) => {
      const id = String(b?.id || '');
      // Question-scoped briefs are built in normalizeQuiz — skip here
      if (id.startsWith('qvb-') || b?.scope === 'question') return false;
      return true;
    })
    .slice(0, 2)
    .map((b, i) => {
      const brief = normalizeOutcomeText(b.brief || b.description || '');
      if (/happy kids|classroom photo|decorative|stock photo/i.test(brief)) return null;
      const skillFocus = (b.skillFocus || outcomes[i] || outcomes[0] || 'concept').slice(0, 120);
      let diagramType = String(b.diagramType || '').trim();
      if (!DIAGRAM_TYPES.has(diagramType)) {
        diagramType = inferDiagramType(brief || skillFocus, skillFocus);
      }
      if (
        diagramType === 'comparison' &&
        /gradient|slope|perpendicular|parallel|coordinate|y\s*=|linear/.test(
          `${brief} ${skillFocus}`.toLowerCase()
        )
      ) {
        diagramType = 'coordinate_plane';
      }
      diagramType = clampDiagramType(diagramType, profile);
      let params = mergeDiagramParams(
        diagramType,
        b.params && typeof b.params === 'object' ? b.params : {},
        defaultParamsHint(diagramType)
      );
      params = seedParamsFromStem(diagramType, params, `${brief} ${skillFocus}`);
      if (diagramType === 'labeled_boxes') {
        params = coerceLabeledBoxesParams(params);
      }
      const capped = applyMagnitudeCaps({
        diagramType,
        params,
        text: `${brief} ${skillFocus}`,
        preferPlaceValue: true
      });
      if (capped.dropVisual) return null;
      diagramType = capped.diagramType || diagramType;
      params = capped.params || params;
      if (diagramType === 'labeled_boxes') {
        params = coerceLabeledBoxesParams(params);
      }

      return {
        id: isTeachingBriefId(b.id) ? b.id : `vb-${i + 1}`,
        skillFocus,
        outcomeKey: outcomeKey(b.outcomeKey ? b.outcomeKey : skillFocus),
        brief: brief || `${diagramType} for ${skillFocus}`,
        diagramType,
        params,
        scope: 'teaching'
      };
    })
    .filter(Boolean);
};

const normalizeContentBlocks = (blocks, visualBriefs, fallbackContent) => {
  if (Array.isArray(blocks) && blocks.length > 0) {
    return blocks
      .map((b, i) => {
        if (b.type === 'diagram') {
          const briefId = b.briefId || b.visualBriefId || visualBriefs[0]?.id;
          if (!briefId) return null;
          return { id: b.id || `cb-${i + 1}`, type: 'diagram', briefId };
        }
        const text = normalizeOutcomeText(b.text || b.content || '');
        if (!text) return null;
        return { id: b.id || `cb-${i + 1}`, type: 'text', text };
      })
      .filter(Boolean);
  }

  const synthesized = [];
  const paragraphs = String(fallbackContent || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (paragraphs.length === 0 && fallbackContent) {
    paragraphs.push(String(fallbackContent).trim());
  }

  let briefIdx = 0;
  paragraphs.forEach((text, i) => {
    synthesized.push({ id: `cb-t-${i + 1}`, type: 'text', text });
    if (briefIdx < visualBriefs.length && (i % 2 === 0 || i === paragraphs.length - 1)) {
      synthesized.push({
        id: `cb-d-${briefIdx + 1}`,
        type: 'diagram',
        briefId: visualBriefs[briefIdx].id
      });
      briefIdx++;
    }
  });

  while (briefIdx < visualBriefs.length) {
    synthesized.push({
      id: `cb-d-${briefIdx + 1}`,
      type: 'diagram',
      briefId: visualBriefs[briefIdx].id
    });
    briefIdx++;
  }

  return synthesized;
};

const contentFromBlocks = (blocks) =>
  (blocks || [])
    .filter((b) => b.type === 'text' && b.text)
    .map((b) => b.text)
    .join('\n\n');


/**
 * Adaptive bank target for unconverted (fixed-pool) lessons only.
 * Template-backed lessons use a reviewed ladder and live twists instead.
 * BANK_SIZE is imported from quizSessionSize.js.
 */
const MIN_CHUNK_QUESTIONS = 6;

const normalizeStemKey = (stem = '') =>
  String(stem).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 120);

/** Small gap between successive AI calls to stay under free-tier RPM limits. */
const AI_CALL_GAP_MS = 1200;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Bank composition summary stored on quiz.bankStats — lets admins see at a
 * glance whether the outcome × bloom × modality matrix was actually satisfied.
 */
export const computeBankStats = (questions = [], templates = []) => {
  const stats = { total: questions.length, byBloom: {}, byModality: {}, byOutcome: {} };
  for (const q of questions) {
    const bloom = q.bloomLevel || 'unknown';
    const mod = q.modality || 'unknown';
    const oc = String(q.learningOutcomeIndex || 0);
    stats.byBloom[bloom] = (stats.byBloom[bloom] || 0) + 1;
    stats.byModality[mod] = (stats.byModality[mod] || 0) + 1;
    if (!stats.byOutcome[oc]) {
      stats.byOutcome[oc] = { total: 0, visual: 0, text_steps: 0, practice: 0 };
    }
    stats.byOutcome[oc].total += 1;
    if (stats.byOutcome[oc][mod] !== undefined) stats.byOutcome[oc][mod] += 1;
  }
  if (Array.isArray(templates) && templates.length > 0) {
    const tiers = {};
    for (const t of templates) {
      const d = t.difficulty || 'unknown';
      tiers[d] = (tiers[d] || 0) + 1;
    }
    stats.templates = {
      total: templates.length,
      byTier: tiers,
      byOutcome: templates.reduce((acc, t) => {
        const oc = String(t.learningOutcomeIndex || 0);
        acc[oc] = (acc[oc] || 0) + 1;
        return acc;
      }, {})
    };
  }
  return stats;
};



const reportProgress = (onProgress, percent, message) => {
  if (typeof onProgress === 'function') {
    onProgress({
      percent: Math.max(0, Math.min(100, Math.round(percent))),
      message: message || 'Working...'
    });
  }
};



const mergeShellAndQuiz = (shell, quizPayload) => {
  const quiz =
    quizPayload?.quiz && typeof quizPayload.quiz === 'object'
      ? quizPayload.quiz
      : quizPayload?.questions
        ? { title: 'Quiz Challenge', questions: quizPayload.questions, passingScore: 65, timeLimit: 12 }
        : { title: 'Quiz Challenge', questions: [], passingScore: 65, timeLimit: 12 };
  return {
    ...shell,
    quiz: {
      title: quiz.title || 'Quiz Challenge',
      passingScore: Number(quiz.passingScore) || 65,
      timeLimit: Number(quiz.timeLimit) || 12,
      questions: Array.isArray(quiz.questions) ? quiz.questions : [],
      ...(quiz.source ? { source: quiz.source } : {}),
      ...(Array.isArray(quiz.templates) && quiz.templates.length
        ? { templates: quiz.templates }
        : {})
    }
  };
};

export const loadGenerationContext = async (subStrandId) => {
  const subStrand = await SubStrand.findById(subStrandId);
  if (!subStrand) throw new Error('Sub-strand not found');

  const strand = await Strand.findById(subStrand.strandId);
  if (!strand) throw new Error('Strand not found');

  const subject = await Subject.findById(subStrand.subjectId);
  if (!subject) throw new Error('Subject not found');

  const outcomes = (subStrand.learningOutcomes || [])
    .map(normalizeOutcomeText)
    .filter(Boolean);

  const grade = subject.grade;
  const gradeNumber = grade === 'K' ? 0 : parseInt(grade, 10);
  const complexityBand = getComplexityBand(gradeNumber);
  const ageGroup = complexityBand.ageGroup;

  const outcomesBlock =
    outcomes.length > 0
      ? outcomes.map((o, i) => `${i + 1}. ${o}`).join('\n')
      : '1. Understand the core ideas of this sub-strand';

  const queryText = [subject.name, strand.name, subStrand.name, ...outcomes.slice(0, 4)].join(' ');

  const exemplarChunks = await retrieveLessonExemplars({
    grade,
    subjectName: subject.name,
    topic: subStrand.name,
    queryText,
    topK: 3
  });
  const exemplarsBlock = formatExemplarsForPrompt(exemplarChunks);

  const profile = getSubjectProfile(subject.name);
  console.log(`Subject profile: ${profile.key} (${subject.name})`);

  return {
    subStrand,
    strand,
    subject,
    outcomes,
    grade,
    gradeNumber,
    ageGroup,
    complexityBand,
    outcomesBlock,
    exemplarsBlock,
    queryText,
    profile,
    sourceOutcomes:
      outcomes.length > 0 ? outcomes : ['Understand the core ideas of this sub-strand']
  };
};



/** Empty fixed-pool quizzes stay pending so admin can review the shell.
 *  Approve is blocked separately until approved bank items exist. */
export const emptyFixedPoolDraftStatus = ({ source } = {}) => {
  void source;
  return 'pending';
};

export const warnDraftEmptyQuizzes = (savedLessons = [], generatedLessons = []) => {
  savedLessons.forEach((saved, i) => {
    const questions = saved?.quiz?.questions || [];
    if (saved?.quiz?.source === QUIZ_SOURCE_TEMPLATES) return;
    if (questions.length > 0) return;
    const pending = generatedLessons[i]?._pendingBankCount ?? 0;
    console.warn(
      `Lesson ${saved.id} held in draft: 0 approved questions found, ${pending} pending in queue.`
    );
  });
};





/** Flag generated questions that are near-verbatim copies of injected exemplars. */
export const flagNearDuplicateQuestions = (questions, exemplars, contextLabel = '') => {
  if (!Array.isArray(questions) || questions.length === 0) return questions || [];
  if (!Array.isArray(exemplars) || exemplars.length === 0) return questions;

  const exemplarTexts = exemplars.map((e) => String(e.question_text || e.content || ''));
  return questions.map((q) => {
    const stem = String(q?.question || '');
    let maxRatio = 0;
    for (const ex of exemplarTexts) {
      const ratio = tokenOverlapRatio(stem, ex);
      if (ratio > maxRatio) maxRatio = ratio;
    }
    if (maxRatio >= QUIZ_EXEMPLAR_NEAR_DUP_THRESHOLD) {
      console.warn(
        `Near-duplicate quiz stem flagged${contextLabel ? ` (${contextLabel})` : ''}: ratio=${maxRatio.toFixed(3)} — "${stem.slice(0, 80)}"`
      );
      return { ...q, flagged_near_duplicate: true };
    }
    return q;
  });
};



/** 1-based learningOutcomeIndex coverage against target outcome list. */
export const checkOutcomeCoverage = (questions, targetOutcomes = []) => {
  const coveredOutcomeIndices = new Set(
    (questions || [])
      .map((q) => Number(q.learningOutcomeIndex))
      .filter((idx) => Number.isFinite(idx) && idx >= 1)
  );
  const uncovered = (targetOutcomes || [])
    .map((_, i) => i + 1)
    .filter((idx) => !coveredOutcomeIndices.has(idx));
  return { coveredOutcomeIndices, uncovered };
};

const resolveTargetOutcomes = (shell, ctx) => {
  let target = Array.isArray(shell?.learningObjectives)
    ? shell.learningObjectives
        .map((obj) => {
          const idx = matchObjectiveToOutcomes(obj, ctx.sourceOutcomes);
          return idx >= 0 ? ctx.sourceOutcomes[idx] : null;
        })
        .filter(Boolean)
    : [];
  if (target.length === 0) {
    target = ctx.sourceOutcomes.slice(0, Math.min(2, ctx.sourceOutcomes.length));
  }
  return target;
};

const buildCoverageGapPrompt = (ctx, shell, targetOutcomes, uncoveredIndices, avoidStems = []) => {
  const title = shell?.title || 'Lesson';
  const uncoveredBlock = uncoveredIndices
    .map((idx) => `${idx}. ${targetOutcomes[idx - 1] || ''}`)
    .filter((line) => line.length > 3)
    .join('\n');
  const allOutcomes = targetOutcomes.map((o, i) => `${i + 1}. ${o}`).join('\n');
  const avoidBlock =
    avoidStems.length > 0
      ? `\nDo NOT repeat or lightly reword any of these existing questions:\n${avoidStems
          .slice(0, 30)
          .map((s) => `- ${String(s).slice(0, 80)}`)
          .join('\n')}\n`
      : '';
  const count = Math.min(3, Math.max(2, uncoveredIndices.length));
  const band = ctx.complexityBand || getComplexityBand(ctx.gradeNumber);
  const ageGroup = ctx.ageGroup || band.ageGroup;
  return `Create ${count} multiple-choice quiz questions for Kenyan CBC lesson "${title}" (Grade ${ctx.grade}, for ${ageGroup}).

These learning outcomes currently have NO questions — you MUST cover them (use the exact learningOutcomeIndex shown):
${uncoveredBlock}

All lesson outcomes (for index reference):
${allOutcomes}
Topic: ${ctx.subject.name} · ${ctx.strand.name} · ${ctx.subStrand.name}

${buildComplexityBlock(ctx.grade, band, ageGroup)}
${avoidBlock}
Use bloomLevel "understand" or "apply" (mix). Use the same COMPACT shape as the main bank:
interactionType (multiple_choice, numeric_entry, or drag_to_target), question, options(3-4) and correctAnswerIndex for multiple_choice (options may be {diagramType,params} picture options), or params{a,b,layout:"vertical"}+answerFormula and question "Add." for numeric_entry, or params{a,b,target,objectPool,objectKind}+answerFormula for drag_to_target, explanation (max ${childWordCaps(ctx.gradeNumber ?? ctx.grade).explanation} words), hint (max ${childWordCaps(ctx.gradeNumber ?? ctx.grade).hint} words: a nudge about what to notice or try, never the answer, never a number from the options, never the question reworded), distractors[{optionIndex,misconception max ${childWordCaps(ctx.gradeNumber ?? ctx.grade).misconception} words}] for MCQ, reviewRationale[{optionIndex,text}] for EVERY MCQ option, learningOutcomeIndex (from the uncovered list), bloomLevel, modality (visual|text_steps|practice), difficulty (easy|intermediate|advanced).
reviewRationale is admin-review-only: 1-2 sentences, 20-30 words per option, saying precisely why that option is right or exactly what mistake produces it. Keep "explanation" and "misconception" as short as stated — they are learner-facing.
Only tag a question visual when its content is genuinely visual, and then include a real "diagram" object with specific params. Otherwise use practice or text_steps.
Do NOT include id, type, points, skillFocus, optionExplanations or feedback fields; the server adds them.
Return ONLY one JSON object:
{ "quiz": { "questions": [ /* exactly ${count} items */ ] } }
No markdown fences.`;
};

/** Make room so coverage questions are not sliced off when bank is already at BANK_SIZE. */
const makeRoomForCoverageQuestions = (bankQuestions, addCount) => {
  const need = Math.max(0, bankQuestions.length + addCount - BANK_SIZE);
  if (need <= 0) return;
  let removed = 0;
  while (removed < need && bankQuestions.length > 0) {
    const redundantIdx = bankQuestions.findIndex((q) => {
      const oi = Number(q.learningOutcomeIndex);
      if (!Number.isFinite(oi)) return true;
      return bankQuestions.filter((x) => Number(x.learningOutcomeIndex) === oi).length > 1;
    });
    const dropAt = redundantIdx >= 0 ? redundantIdx : 0;
    bankQuestions.splice(dropAt, 1);
    removed++;
  }
};

export const buildCoverageReport = (questions = [], outcomes = [], { templates = null } = {}) => {
  if (Array.isArray(templates) && templates.length > 0) {
    return templateCoverageReport(templates, outcomes);
  }
  const realCovered = [];
  const remapped = [];
  const stillMissing = [];
  for (let i = 0; i < outcomes.length; i++) {
    const idx = i + 1;
    const forOutcome = questions.filter((q) => Number(q.learningOutcomeIndex) === idx);
    if (forOutcome.length === 0) {
      stillMissing.push(idx);
    } else if (forOutcome.some((q) => !q.coverage_remapped)) {
      realCovered.push(idx);
    } else {
      remapped.push(idx);
    }
  }
  return {
    realCovered,
    remapped,
    stillMissing,
    outcomes: [...outcomes]
  };
};

/**
 * Batched QA over the full bank. Env-gated via QUIZ_QA_ENABLED (default on).
 * Fail soft: returns questions unchanged on error / unparseable JSON.
 */
export const isQuizQaEnabled = () =>
  process.env.QUIZ_QA_ENABLED !== 'false' && process.env.QUIZ_QA_ENABLED !== '0';

export const runQuizQAPass = async (
  questions,
  { label = '', generateContentFn = null, ctx = null } = {}
) => {
  if (!Array.isArray(questions) || questions.length === 0) return questions;

  const mechanical = applyQuizQualityGates(questions);
  if (mechanical.answerInStem || mechanical.conceptRepetition) {
    console.log(
      `Quiz quality gates${label ? ` (${label})` : ''}: answer-in-stem=${mechanical.answerInStem} concept-repetition=${mechanical.conceptRepetition}`
    );
  }

  if (!isQuizQaEnabled()) return questions;

  const band = ctx?.complexityBand || getComplexityBand(ctx?.gradeNumber);
  const grade = ctx?.grade ?? 'unspecified';
  const ageGroup = ctx?.ageGroup || band.ageGroup;
  const subjectName = ctx?.subject?.name || 'unspecified';

  const complexityCheck = band.constrained
    ? `5. Is the question too complex for Grade ${grade}? At this grade the ceiling is:
${band.rules.map((rule) => `   - ${rule}`).join('\n')}
   Each question below carries "w" (word count of the stem) and "s" (sentence count), already counted for you.
   A stem with w > ${band.maxWords}, or s > ${band.maxSentences}, or one of the clause structures listed above, EXCEEDS the ceiling.
6. Has the stem been over-compressed? Flag it as "does not ask a question" if it is a bare statement or a comma splice that never actually asks anything, e.g. "A girl has 61 shillings, finds 7 more." Do NOT flag numeric_entry items whose stem is the instruction "Add." or "Subtract." with params.layout="vertical" and params a,b — that is a complete column-arithmetic item; the digits are the figure.`
    : `5. Is the question text unnecessarily wordy or convoluted for ${ageGroup}? Each question carries "w" (stem word count) and "s" (sentence count).`;

  const complexityInstruction = band.constrained
    ? `DO fail a question that is too complex for Grade ${grade}: over ${band.maxWords} words, over ${band.maxSentences} sentence${band.maxSentences === 1 ? '' : 's'}, a forbidden clause structure, a multi-part scenario, two cases to compare, or vocabulary above the grade. Start the issue text with "too complex for grade" and then give the specific reason, e.g. "too complex for grade: 26 words, 3 sentences".`
    : `DO fail a question that is genuinely too wordy or convoluted for ${ageGroup}. Start the issue text with "too complex for grade" and give the specific reason.`;

  const qaPrompt = `
You are QA-checking quiz questions for a children's CBC learning app (multiple_choice, numeric_entry, drag_to_target, matching_pairs, or odd_one_out).

GRADE: ${grade} (${ageGroup}). SUBJECT: ${subjectName}.

For each question below, check:
1. multiple_choice / odd_one_out: exactly ONE unambiguously correct answer given the options. numeric_entry / drag_to_target / matching_pairs: options may be [] — check params/answerFormula or left/right/correctPairs instead, do not fail for missing options.
2. Are the distractors (wrong options) plausible but clearly incorrect — not accidentally also defensible as correct? Skip this check when options is empty. For matching_pairs, check that each pairing is factually true and a bijection. For odd_one_out, the marked item must be the only one that does not belong.
3. Is the question text clear and age-appropriate for Grade ${grade}, with no ambiguous wording?
4. Is there any factual error in the question or the marked correct answer?
${complexityCheck}
7. Does the correct answer already appear as a number or phrase in the stem (e.g. "A tray has 5 spoons and 4 forks. How many spoons are there?" → 5)? That is a defect — start the issue with "answer appears in stem".

Return ONLY a compact JSON array, one entry per question in the same order:
{"i":number,"ok":boolean} for a passing question.
{"i":number,"ok":false,"issue":"max 18 words"} for a genuine problem.

Only set passes_qa to false for genuine problems (ambiguity, multiple valid answers, factual error, unclear wording, over-complexity for the grade, answer already in the stem).
Do not fail a question just for being easy or simple — that's expected for some Bloom levels.
Do not fail numeric_entry with stem "Add." or "Subtract." when layout is vertical and a,b are present. Those are valid column items, not missing questions.
${complexityInstruction}
Judge complexity against the stated grade only, never against what would suit an older learner.

QUESTIONS:
${JSON.stringify(
  questions.map((q, i) => ({
    i,
    q: q.question,
    t: q.interactionType || q.type || null,
    layout: q.params?.layout || null,
    pa: q.params?.a ?? null,
    pb: q.params?.b ?? null,
    op: q.params?.operation || null,
    o: q.options,
    a: q.correctAnswerIndex,
    left: q.left || null,
    right: q.right || null,
    pairs: q.correctPairs || null,
    b: q.bloomLevel || null,
    w: countStemWords(q.question),
    s: countStemSentences(q.question)
  }))
)}
`;

  const runGenerate = generateContentFn || generateContent;

  try {
    await sleep(AI_CALL_GAP_MS);
    const { text } = await runGenerate({
      prompt: qaPrompt,
      maxTokens: GENERATION_TOKEN_LIMITS.quizQa,
      label: label ? `${label} quiz QA` : 'quiz QA'
    });
    const jsonText = extractJsonText(text);
    const parsed = JSON.parse(jsonText);
    if (!Array.isArray(parsed)) {
      console.warn('Quiz QA pass: expected JSON array — skipping flags');
      return questions;
    }
    for (const entry of parsed) {
      const idx = Number(entry?.i ?? entry?.question_index ?? entry?.index);
      if (!Number.isFinite(idx) || idx < 0 || idx >= questions.length) continue;
      const passes = entry?.ok ?? entry?.passes_qa;
      if (passes === false) {
        const issue = String(entry.issue || 'Flagged by automated QA').slice(0, 280);
        if (questions[idx].qa_flagged) {
          const prev = String(questions[idx].qa_issue || '').trim();
          if (prev && !prev.includes(issue)) {
            questions[idx].qa_issue = `${prev}; ${issue}`.slice(0, 280);
          }
        } else {
          questions[idx].qa_flagged = true;
          questions[idx].qa_issue = issue;
        }
      }
    }
    const flaggedCount = questions.filter((q) => q.qa_flagged).length;
    console.log(
      `Quiz QA pass${label ? ` (${label})` : ''}: ${flaggedCount}/${questions.length} flagged`
    );
  } catch (err) {
    console.warn(
      `Quiz QA pass failed${label ? ` (${label})` : ''} — continuing without flags:`,
      err?.message || err
    );
  }
  const cleared = clearVerticalInstructionNoQuestionFlags(questions);
  if (cleared) {
    console.log(
      `Quiz QA pass${label ? ` (${label})` : ''}: cleared ${cleared} false-positive "no question" flag(s) on vertical Add./Subtract. items`
    );
  }
  return questions;
};

const mapGeneratedLesson = (lesson, index, ctx, options = {}) => {
  const { subStrand, subject, sourceOutcomes } = ctx;

  let learningObjectives = Array.isArray(lesson.learningObjectives)
    ? lesson.learningObjectives
        .map((obj) => {
          const idx = matchObjectiveToOutcomes(obj, sourceOutcomes);
          return idx >= 0 ? sourceOutcomes[idx] : null;
        })
        .filter(Boolean)
    : [];

  if (learningObjectives.length === 0) {
    learningObjectives = sourceOutcomes.slice(0, Math.min(2, sourceOutcomes.length));
  }

  const teachingBriefs = normalizeVisualBriefs(lesson.visualBriefs, learningObjectives, ctx.profile);
  const quizTemplates = Array.isArray(lesson.quiz?.templates) ? lesson.quiz.templates : [];
  const quizSource = lesson.quiz?.source || null;
  const templateBacked = quizSource === QUIZ_SOURCE_TEMPLATES && quizTemplates.length > 0;
  const quizResult = normalizeQuiz(
    lesson.quiz,
    learningObjectives.length ? learningObjectives : sourceOutcomes,
    ctx.profile,
    {
      additionTemplates: isGradeOneAdditionContext(ctx),
      gradeNumber: ctx.gradeNumber,
      skipCoverageRemap: templateBacked
    }
  );
  const outcomesForQuiz = learningObjectives.length ? learningObjectives : sourceOutcomes;
  const { questionBriefs, downgradedVisuals: _downgraded, ...quizNormalized } = quizResult;
  const visualBriefs = [...teachingBriefs, ...questionBriefs];
  const contentBlocks = normalizeContentBlocks(
    lesson.contentBlocks,
    teachingBriefs,
    sanitizeContent(lesson.content || '')
  );
  const content = contentFromBlocks(contentBlocks) || sanitizeContent(lesson.content || '');
  const coverageReport = buildCoverageReport(quizNormalized.questions, outcomesForQuiz, {
    templates: templateBacked ? quizTemplates : null
  });

  return {
    title: lesson.title || `Lesson ${index + 1}: ${subStrand.name}`,
    description: lesson.description || '',
    strandId: subStrand.strandId,
    subStrandId: subStrand.id,
    subjectId: subStrand.subjectId,
    grade: subject.grade,
    contentType: lesson.contentType || 'interactive',
    difficulty: lesson.difficulty || 'beginner',
    tags: lesson.tags || [],
    duration: lesson.duration || 10,
    content,
    learningObjectives,
    keyConcepts: lesson.keyConcepts || [],
    examples: lesson.examples || [],
    summary: lesson.summary || '',
    isAIGenerated: true,
    status: options.status || 'pending',
    lessonOrder: options.lessonOrder ?? lesson.lessonOrder ?? index + 1,
    quiz: {
      ...quizNormalized,
      ...(quizSource ? { source: quizSource } : {}),
      ...(quizTemplates.length ? { templates: quizTemplates } : {}),
      bankStats: computeBankStats(quizNormalized.questions, quizTemplates),
      coverageReport,
      visualBriefs,
      contentBlocks,
      visualAssets: []
    },
    visualBriefs,
    contentBlocks
  };
};

/**
 * Generate lessons one-at-a-time.
 * Shell (content+visuals) and quiz are SEPARATE Gemini calls so the quiz is not truncated.
 * onProgress?: ({ percent, message }) => void
 */
export const generateLessonsFromSubStrand = async (
  subStrandId,
  numberOfLessons = 2,
  onProgress = null
) => {
  try {
    if (numberOfLessons > 5) {
      throw new Error('Maximum 5 lessons can be generated at a time');
    }

    const total = Math.max(1, Number(numberOfLessons) || 2);
    reportProgress(onProgress, 4, 'Loading curriculum…');
    const ctx = await loadGenerationContext(subStrandId);

    const scope = engineScopeCheck(ctx);
    if (!scope.ok) {
      const scopeErr = new Error(scope.reason);
      scopeErr.code = 'ENGINE_SCOPE';
      throw scopeErr;
    }

    reportProgress(onProgress, 12, 'Retrieving exam exemplars…');

    const { Lesson } = await import('../../models/Lesson.js');
    const existingLessons = await Lesson.findBySubStrand(subStrandId);
    const usedTitles = existingLessons.map((l) => l.title).filter(Boolean);
    const occupiedOrders = new Set(
      existingLessons.map((l) => Number(l.lessonOrder) || 0).filter((n) => n > 0)
    );
    const maxOrder = existingLessons.reduce(
      (m, l) => Math.max(m, Number(l.lessonOrder) || 0),
      0
    );
    const totalLessons = Math.max(ctx.sourceOutcomes.length, maxOrder + total);

    const lessons = [];

    for (let i = 0; i < total; i++) {
      const span = 78 / total;
      const start = 14 + i * span;
      let lessonOrder = maxOrder + i + 1;
      while (occupiedOrders.has(lessonOrder)) lessonOrder += 1;
      occupiedOrders.add(lessonOrder);

      // ——— Phase 1: lesson shell (no quiz) ———
      reportProgress(
        onProgress,
        start,
        `Lesson ${i + 1}/${total}: writing content…`
      );
      const { text: shellText } = await generateContent({
        prompt: buildLessonShellPrompt(ctx, lessonOrder, totalLessons, { existingTitles: usedTitles }),
        maxTokens: GENERATION_TOKEN_LIMITS.lessonShell,
        label: `lesson ${i + 1} shell`,
        onWait: (msg) => reportProgress(onProgress, start, msg)
      });
      let { data: shell, parseFailed: shellFailed } = parseOneLessonJson(shellText, ctx, i);
      if (shellFailed) {
        console.warn(`Lesson ${i + 1}: shell parse failed — retrying shell…`);
        reportProgress(onProgress, start + span * 0.2, `Lesson ${i + 1}: retrying content…`);
        await sleep(AI_CALL_GAP_MS);
        const { text: retryText } = await generateContent({
          prompt: buildLessonShellPrompt(ctx, lessonOrder, totalLessons, { existingTitles: usedTitles }),
          maxTokens: GENERATION_TOKEN_LIMITS.lessonShell,
          label: `lesson ${i + 1} shell retry`
        });
        const retryParsed = parseOneLessonJson(retryText, ctx, i);
        if (!retryParsed.parseFailed) shell = retryParsed.data;
      }

      shell = applyAssignedShellOutcome(shell, ctx, lessonOrder, usedTitles);
      if (shell.title) usedTitles.push(shell.title);

      const targetOutcomes = resolveTargetOutcomes(shell, ctx);

      // ——— Engine first (Grade 1–3 Numbers): the engine replaces the old way for every outcome it covers. ———
      // Never blocks generation: planning never throws, and the topic/method question builders are wrapped.
      const engineScope = isEngineScope(ctx);
      let engine = null;
      let engineQs = [];
      let coverage = null;
      if (engineScope) {
        reportProgress(onProgress, start + span * 0.45, `Lesson ${i + 1}: planning interactive items…`);
        engine = await planEngineItems(
          ctx,
          { title: shell?.title || '', outcomes: targetOutcomes },
          { generateContent, extractJsonText, label: `lesson ${i + 1} engine plan` }
        );
        if (engine) {
          try {
            const all = [
              ...buildEngineQuizQuestions(engine, { gradeNumber: ctx.gradeNumber }),
              ...buildTopicQuizQuestions(engine, { gradeNumber: ctx.gradeNumber })
            ];
            coverage = splitOutcomeCoverage(engine, all, targetOutcomes);
            const coveredSet = new Set(coverage.engineOutcomes.map((idx) => idx + 1));
            engineQs = all.filter((q) => coveredSet.has(Number(q.learningOutcomeIndex)));
          } catch (qErr) {
            console.warn(`Lesson ${i + 1} engine quiz skipped:`, qErr?.message || qErr);
            engineQs = [];
            coverage = splitOutcomeCoverage(engine, [], targetOutcomes);
          }
        } else {
          console.warn(
            `Lesson ${i + 1}: ENGINE PLANNING FAILED for an engine-scope lesson — falling back to the old way (templates / bank / AI diagrams) for every outcome`
          );
        }
      }
      const coveredIdx1 = new Set((coverage?.engineOutcomes || []).map((idx) => idx + 1));
      const engineOnly = !!coverage && targetOutcomes.length > 0 && coverage.oldWayOutcomes.length === 0;

      // ——— Phase 2: quiz — old way only for outcomes the engine does not cover ———
      const bankQuestions = [];
      const seenStems = new Set();
      const originalSource = resolveContentSource(ctx, targetOutcomes);
      let contentSource = originalSource;
      let quizTemplates = [];

      const appendChunkQuestions = (rawQuestions, chunkIdx) => {
        let added = 0;
        for (const q of rawQuestions) {
          const stemKey = normalizeStemKey(q?.question);
          if (!stemKey || seenStems.has(stemKey)) continue;
          seenStems.add(stemKey);
          const { id: _id, diagramBriefId: _dbid, ...rest } = q || {};
          bankQuestions.push({ ...rest, _chunk: chunkIdx });
          added++;
        }
        return added;
      };

      // Templates for outcomes the engine covers are dropped.
      const gapTemplates =
        !engineOnly && originalSource === QUIZ_SOURCE_TEMPLATES
          ? laddersForOutcomes(ctx, targetOutcomes).filter(
              (t) => !coveredIdx1.has(Number(t.learningOutcomeIndex))
            )
          : [];

      if (engineOnly) {
        // Every outcome is engine-covered: no templates, no bank pull, no AI bank batch, no QA call.
        contentSource = QUIZ_SOURCE_FIXED_POOL;
        console.log(`Lesson ${i + 1}: engine-only quiz (${engineQs.length} engine questions); old quiz phase skipped`);
      } else if (gapTemplates.length > 0) {
        reportProgress(
          onProgress,
          start + span * 0.55,
          `Lesson ${i + 1}/${total}: attaching reviewed templates…`
        );
        quizTemplates = gapTemplates;
        const seeds = seedQuestionsFromTemplates(quizTemplates);
        for (const q of seeds) {
          bankQuestions.push({ ...q, _chunk: 'template' });
        }
        if (coveredIdx1.size > 0) {
          // Mixed lesson: a template-backed quiz only serves templates, so engine questions would never be asked.
          // Use the questions path: engine questions plus the remaining templates as fixed seed questions.
          contentSource = QUIZ_SOURCE_FIXED_POOL;
          quizTemplates = [];
        }
        console.log(
          `Lesson ${i + 1}: template-backed (${gapTemplates.length} templates, ${seeds.length} seeds${coveredIdx1.size > 0 ? '; mixed with engine, questions path' : ''})`
        );
      } else {
        if (originalSource === QUIZ_SOURCE_TEMPLATES) contentSource = QUIZ_SOURCE_FIXED_POOL;
        const pullCount = fixedPoolTargetSize(targetOutcomes.length);
        try {
          const { pullApprovedBankQuestions, generateQuestionBankBatch } = await import(
            './questionBankService.js'
          );
          const pulled = await pullApprovedBankQuestions({
            subStrandId: ctx.subStrand.id,
            grade: ctx.grade,
            count: pullCount
          });
          const coveredKeys = new Set(
            [...coveredIdx1].map((n) => outcomeKey(targetOutcomes[n - 1]))
          );
          const forGaps = pulled.filter(
            (q) =>
              !coveredIdx1.has(Number(q?.learningOutcomeIndex)) &&
              !(q?.learningOutcomeKey && coveredKeys.has(q.learningOutcomeKey))
          );
          const added = appendChunkQuestions(forGaps, 'bank');
          console.log(
            `Lesson ${i + 1}: pulled ${added} approved question-bank entries (${pulled.length} candidates)`
          );
          const { uncovered: uncoveredAll } = checkOutcomeCoverage(bankQuestions, targetOutcomes);
          const uncovered = uncoveredAll.filter((n) => !coveredIdx1.has(n));
          const gap = Math.max(
            0,
            SESSION_MAIN_MAX - engineQs.length - bankQuestions.length,
            uncovered.length
          );
          if (gap > 0) {
            reportProgress(
              onProgress,
              start + span * 0.7,
              `Lesson ${i + 1}: enqueueing ${gap} pending bank item(s) for review…`
            );
            try {
              const batch = await generateQuestionBankBatch(ctx.subStrand.id, { count: gap });
              console.log(
                `Lesson ${i + 1}: gap batch pending=${batch.pending} created=${batch.created} (not served live)`
              );
            } catch (gapErr) {
              console.warn(
                `Lesson ${i + 1}: pending gap batch skipped:`,
                gapErr.message || gapErr
              );
            }
          }
        } catch (bankErr) {
          console.warn(
            `Lesson ${i + 1}: question-bank pull skipped:`,
            bankErr.message || bankErr
          );
        }

        if (bankQuestions.length + engineQs.length < SESSION_MAIN_MAX) {
          console.warn(
            `Lesson ${i + 1}: approved bank has ${bankQuestions.length}/${SESSION_MAIN_MAX} items — session will be limited until pending review lands`
          );
        }
      }

      let pendingBankCount = 0;
      if (contentSource !== QUIZ_SOURCE_TEMPLATES && !engineOnly) {
        try {
          const { QuestionBankEntry } = await import('../../models/QuestionBankEntry.js');
          const pendingRows = await QuestionBankEntry.list({
            status: 'pending',
            subStrandId: ctx.subStrand.id,
            limit: 200
          });
          pendingBankCount = pendingRows.length;
        } catch (countErr) {
          console.warn(
            `Lesson ${i + 1}: pending bank count skipped:`,
            countErr.message || countErr
          );
        }
      }

      const merged = mergeShellAndQuiz(shell, {
        quiz: {
          title: 'Quiz Challenge',
          passingScore: 65,
          timeLimit: 12,
          source: contentSource,
          ...(quizTemplates.length ? { templates: quizTemplates } : {}),
          questions:
            contentSource === QUIZ_SOURCE_TEMPLATES
              ? bankQuestions
              : bankQuestions.slice(0, BANK_SIZE)
        }
      });

      const lessonStatus = emptyFixedPoolDraftStatus({
        source: contentSource,
        approvedCount: bankQuestions.length,
        pendingCount: pendingBankCount
      });
      const mapped = mapGeneratedLesson(merged, i, ctx, {
        status: lessonStatus,
        lessonOrder
      });
      mapped._pendingBankCount = pendingBankCount;
      const report = mapped.quiz?.coverageReport;
      if (report) {
        console.log(
          `Lesson ${i + 1} coverage: real=[${report.realCovered.join(',')}] remapped=[${report.remapped.join(',')}] missing=[${report.stillMissing.join(',')}]`
        );
      }
      if ((mapped.quiz?.questions || []).length === 0 && contentSource !== QUIZ_SOURCE_TEMPLATES && !engineOnly) {
        console.warn(
          `Lesson ${i + 1}: 0 approved questions, ${pendingBankCount} pending in queue — reviewable, not approvable until bank review`
        );
      } else {
        console.log(
          `Lesson ${i + 1} ready: source=${mapped.quiz?.source || 'fixed_pool'} questions=${(mapped.quiz?.questions || []).length} templates=${(mapped.quiz?.templates || []).length}`
        );
      }

      // Quiz QA runs only on old-way questions (engine questions are added after, and are not AI-written).
      if (!engineOnly && contentSource !== QUIZ_SOURCE_TEMPLATES && (mapped.quiz?.questions || []).length > 0) {
        if (isQuizQaEnabled()) {
          reportProgress(onProgress, start + span * 0.93, `Lesson ${i + 1}: running quiz QA…`);
          await runQuizQAPass(mapped.quiz.questions, { label: `lesson ${i + 1}`, ctx });
        } else {
          applyQuizQualityGates(mapped.quiz.questions);
        }
      }

      // Save the engine plan and what it covers. Never blocks generation.
      if (engine) {
        try {
          const engineWithCoverage = {
            ...engine,
            coverage,
            engineOnly
          };
          mapped.quiz = { ...(mapped.quiz || {}), engine: engineWithCoverage };
          if (engineQs.length) {
            // Old questions for covered outcomes are dropped; the cap applies only to old questions.
            const oldQuestions = (mapped.quiz.questions || [])
              .filter((q) => !coveredIdx1.has(Number(q.learningOutcomeIndex)))
              .slice(0, BANK_SIZE);
            const policy = applyEngineVisualPolicy(
              {
                visualBriefs: mapped.visualBriefs,
                contentBlocks: mapped.contentBlocks,
                questions: [...engineQs, ...oldQuestions]
              },
              { engineOnly, coveredIndices: coverage.engineOutcomes }
            );
            const outcomesForReport = mapped.learningObjectives?.length ? mapped.learningObjectives : targetOutcomes;
            mapped.quiz = {
              ...mapped.quiz,
              questions: policy.questions,
              bankStats: computeBankStats(policy.questions, mapped.quiz.templates || []),
              coverageReport: buildCoverageReport(policy.questions, outcomesForReport, {
                templates: mapped.quiz.templates?.length ? mapped.quiz.templates : null
              }),
              visualBriefs: policy.visualBriefs,
              contentBlocks: policy.contentBlocks
            };
            mapped.visualBriefs = policy.visualBriefs;
            mapped.contentBlocks = policy.contentBlocks;
            console.log(
              `Lesson ${i + 1} engine quiz: ${engineQs.length} engine question(s) for outcome(s) [${coverage.engineOutcomes.map((n) => n + 1).join(',')}]; old way for [${coverage.oldWayOutcomes.map((o) => o.outcomeIndex + 1).join(',')}]`
            );
          }
          console.log(
            `Lesson ${i + 1} engine: ${engine.items.length} item(s); not engine: ${engine.notEngine.length} outcome(s); engineOnly=${engineOnly}`
          );
        } catch (eErr) {
          console.warn(`Lesson ${i + 1} engine post-processing skipped:`, eErr?.message || eErr);
        }
      } else if (engineScope) {
        // Engine planning failed: the lesson stays the full old way, and the review page can say so.
        mapped.quiz = {
          ...(mapped.quiz || {}),
          engine: {
            version: ENGINE_PLAN_VERSION,
            items: [],
            pools: {},
            notEngine: targetOutcomes.map((outcome, outcomeIndex) => ({ outcomeIndex, outcome })),
            failed: true,
            coverage: {
              engineOutcomes: [],
              oldWayOutcomes: targetOutcomes.map((outcome, outcomeIndex) => ({ outcomeIndex, outcome, reason: 'Engine planning failed' }))
            },
            engineOnly: false,
            plannedAt: new Date().toISOString()
          }
        };
      }

      lessons.push(mapped);

      reportProgress(onProgress, start + span * 0.95, `Lesson ${i + 1} of ${total} ready`);
    }

    reportProgress(onProgress, 94, 'Preparing to save…');
    return lessons;
  } catch (error) {
    console.error('Error generating lessons from sub-strand:', error);
    throw error;
  }
};

/**
 * Pull more approved bank items into a fixed-pool lesson. Template-backed
 * lessons are a no-op. Does not pad to BANK_SIZE with unreviewed AI stems.
 *
 * Pass enqueueIfShort: false when attaching after a bank approval — generating
 * another pending batch as a side-effect of Approve is surprising.
 */
export const topUpLessonQuizBank = async (lessonId, { enqueueIfShort = true } = {}) => {
  const { Lesson } = await import('../../models/Lesson.js');
  const lesson = await Lesson.findById(lessonId);
  if (!lesson) throw new Error('Lesson not found');
  if (!lesson.subStrandId) throw new Error('Lesson has no sub-strand');

  const existing = lesson.quiz?.questions || [];
  const existingTemplates = lesson.quiz?.templates || [];

  if (isTemplateBackedQuiz(lesson.quiz)) {
    return {
      lesson,
      added: 0,
      bankSize: existing.length,
      bankStats: computeBankStats(existing, existingTemplates),
      reason: 'template-backed — top-up does not apply'
    };
  }

  const ctx = await loadGenerationContext(lesson.subStrandId);
  const outcomes =
    lesson.learningObjectives?.length > 0 ? lesson.learningObjectives : ctx.sourceOutcomes;
  const sessionNeed = fixedPoolTargetSize(outcomes.length);
  const { uncovered } = checkOutcomeCoverage(existing, outcomes);

  if (existing.length >= sessionNeed && uncovered.length === 0) {
    return {
      lesson,
      added: 0,
      bankSize: existing.length,
      bankStats: computeBankStats(existing),
      reason: 'approved coverage is enough for a session'
    };
  }

  const seenStems = new Set(existing.map((q) => normalizeStemKey(q.question)));
  const existingIds = new Set(existing.map((q) => q.id).filter(Boolean));
  const existingBankIds = existing.map((q) => q.bankEntryId).filter(Boolean);
  const newRaw = [];
  const needed = Math.max(0, sessionNeed - existing.length, uncovered.length);
  let pendingEnqueued = 0;

  try {
    const { pullApprovedBankQuestions, generateQuestionBankBatch } = await import(
      './questionBankService.js'
    );
    const pulled = await pullApprovedBankQuestions({
      subStrandId: ctx.subStrand.id,
      grade: ctx.grade,
      count: needed,
      excludeBankEntryIds: existingBankIds
    });
    for (const q of pulled) {
      const stemKey = normalizeStemKey(q?.question);
      if (!stemKey || seenStems.has(stemKey)) continue;
      seenStems.add(stemKey);
      newRaw.push(q);
    }
    console.log(`Top-up: pulled ${newRaw.length} approved question-bank entries`);

    const stillShort = Math.max(0, needed - newRaw.length);
    if (stillShort > 0 && enqueueIfShort && !isGradeOneAdditionContext(ctx)) {
      try {
        const batch = await generateQuestionBankBatch(ctx.subStrand.id, { count: stillShort });
        pendingEnqueued = batch.pending || 0;
        console.log(`Top-up: enqueued ${pendingEnqueued} pending bank item(s)`);
      } catch (gapErr) {
        console.warn('Top-up: pending gap batch skipped:', gapErr.message || gapErr);
      }
    }
  } catch (bankErr) {
    console.warn('Top-up: question-bank pull skipped:', bankErr.message || bankErr);
  }

  if (newRaw.length === 0) {
    return {
      lesson,
      added: 0,
      bankSize: existing.length,
      bankStats: computeBankStats(existing),
      pendingEnqueued,
      reason: pendingEnqueued
        ? `enqueued ${pendingEnqueued} pending bank item(s) — they will not serve until approved`
        : 'no additional approved bank items'
    };
  }

  let idCounter = existing.length;
  const rawWithIds = newRaw.slice(0, needed).map((q) => {
    do {
      idCounter += 1;
    } while (existingIds.has(`q-${idCounter}`));
    return { ...q, id: `q-${idCounter}` };
  });

  const normalized = normalizeQuiz({ questions: rawWithIds }, outcomes, ctx.profile, {
    additionTemplates: isGradeOneAdditionContext(ctx),
    gradeNumber: ctx.gradeNumber
  });

  if (normalized.questions.length > 0) {
    if (isQuizQaEnabled()) {
      await runQuizQAPass(normalized.questions, {
        label: `top-up ${lessonId.slice(0, 8)}`,
        ctx
      });
    } else {
      applyQuizQualityGates(normalized.questions);
    }
  }

  const mergedQuestions = [...existing, ...normalized.questions].map((q) => ({
    ...q,
    difficulty: normalizeDifficulty(q.difficulty, {
      questionId: q.id,
      context: 'top-up-save'
    })
  }));
  const mergedBriefs = [
    ...(lesson.quiz?.visualBriefs || []),
    ...normalized.questionBriefs
  ];
  const coverageReport = buildCoverageReport(mergedQuestions, outcomes);

  const quiz = {
    ...(lesson.quiz || {}),
    source: lesson.quiz?.source || 'fixed_pool',
    questions: mergedQuestions,
    visualBriefs: mergedBriefs,
    bankStats: computeBankStats(mergedQuestions),
    coverageReport
  };

  const patch = { quiz };
  if (lesson.status === 'draft' && mergedQuestions.length > 0) {
    patch.status = 'pending';
  }
  let updated = await Lesson.update(lessonId, patch);

  if (lesson.status === 'approved' && normalized.questionBriefs.length > 0) {
    try {
      const { attachEducationalVisuals } = await import('./lessonMediaService.js');
      updated = await attachEducationalVisuals(lessonId, { force: true });
    } catch (mediaError) {
      console.error('Top-up saved but visuals failed:', mediaError.message || mediaError);
    }
  }

  console.log(
    `Top-up: lesson ${lessonId} bank ${existing.length} → ${mergedQuestions.length} questions`
  );

  try {
    const { recordLessonBankServes } = await import('./questionBankService.js');
    await recordLessonBankServes([updated]);
  } catch (serveErr) {
    console.warn('Top-up bank-serve log skipped:', serveErr.message || serveErr);
  }

  return {
    lesson: updated,
    added: normalized.questions.length,
    bankSize: mergedQuestions.length,
    bankStats: quiz.bankStats,
    pendingEnqueued
  };
};

const isWaitingOnBank = (lesson, bankEntry) => {
  if (!lesson) return false;
  if (lesson.status !== 'pending' && lesson.status !== 'draft') return false;
  if (isTemplateBackedQuiz(lesson.quiz)) return false;
  if (bankEntry?.grade && lesson.grade && String(lesson.grade) !== String(bankEntry.grade)) {
    return false;
  }
  const existing = lesson.quiz?.questions || [];
  const outcomes = lesson.learningObjectives || [];
  const sessionNeed = fixedPoolTargetSize(outcomes.length);
  const { uncovered } = checkOutcomeCoverage(existing, outcomes);
  return existing.length < sessionNeed || uncovered.length > 0;
};

/**
 * After a bank item is approved, attach eligible approved items to pending/draft
 * lessons on the same sub-strand that are still short of a session. Does not
 * enqueue a new pending batch.
 */
export const attachApprovedBankToWaitingLessons = async (bankEntry) => {
  if (!bankEntry?.subStrandId) return { attached: 0, lessons: [] };
  const { Lesson } = await import('../../models/Lesson.js');
  const siblings = await Lesson.findBySubStrand(bankEntry.subStrandId);
  const waiting = siblings.filter((lesson) => isWaitingOnBank(lesson, bankEntry));
  const results = [];
  for (const lesson of waiting) {
    try {
      const result = await topUpLessonQuizBank(lesson.id, { enqueueIfShort: false });
      if (result.added > 0) {
        results.push({ lessonId: lesson.id, added: result.added });
      }
    } catch (err) {
      console.warn(
        `Approve pickup skipped for lesson ${lesson.id}:`,
        err.message || err
      );
    }
  }
  if (results.length) {
    console.log(
      `Approve pickup: attached approved items to ${results.length} waiting lesson(s) on ${bankEntry.subStrandId}`
    );
  }
  return { attached: results.length, lessons: results };
};

