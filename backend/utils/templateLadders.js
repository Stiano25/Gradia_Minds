/**
 * Reviewed template ladders for templatable Grade 1 skills.
 * Generation confirms these exist; sessions instantiate live twists from them.
 * Do not JSON-store outcomeMatch — strip it before persisting on a lesson.
 */
import { randomUUID } from 'node:crypto';
import { isGradeOneAdditionContext, enumerateAdditionPairs } from './additionTemplate.js';
import {
  makeCountIntoBoxQuestion,
  objectPoolForTarget,
  enumerateCountTargets
} from './countIntoBox.js';
import {
  makeNumericEntryQuestion,
  makeHowManyNumericQuestion
} from './numericEntry.js';
import {
  VERTICAL_ADDITION_INSTRUCTION,
  VERTICAL_SUBTRACTION_INSTRUCTION,
  resolveColumnOperation
} from './additionLayout.js';
import { DEFAULT_OBJECT_KIND } from './objectKinds.js';
import { outcomeKey } from './outcomeKey.js';
import { QUIZ_SOURCE_TEMPLATES, QUIZ_SOURCE_FIXED_POOL } from './quizSessionSize.js';

export { isGradeOneAdditionContext };

const stripSequencePrefix = (name = '') =>
  String(name || '')
    .toLowerCase()
    .replace(/^\d+(\.\d+)?\s*/, '')
    .trim();

export const isGradeOneNumberConceptContext = (ctx = {}) => {
  const subject = String(ctx.subject?.name || ctx.subjectName || '').toLowerCase();
  const subStrand = stripSequencePrefix(ctx.subStrand?.name || ctx.subStrandName || '');
  return String(ctx.grade) === '1' && subject === 'mathematics' && subStrand === 'number concept';
};
import { ADDITION_LADDER, GRADE3_ADDITION_LADDER } from './ladders/additionLadder.js';
import { SUBTRACTION_LADDER, GRADE2_TWO_DIGIT_MINUS_TWO_DIGIT } from './ladders/subtractionLadder.js';
import { NUMBER_CONCEPT_LADDER } from './ladders/numberConceptLadder.js';

export {
  ADDITION_LADDER,
  GRADE3_ADDITION_LADDER,
  SUBTRACTION_LADDER,
  GRADE2_TWO_DIGIT_MINUS_TWO_DIGIT,
  NUMBER_CONCEPT_LADDER
};

/**
 * Ladders keyed by `${grade}:${family}`. Family is the sub-strand slug
 * (e.g. "1.4 Subtraction" → subtraction). Adding Multiplication later is
 * registerLadder(2, 'multiplication', defs) — no new routing branches.
 */
const TEMPLATE_LADDERS = Object.create(null);

const registerLadder = (grade, family, defs) => {
  TEMPLATE_LADDERS[`${String(grade)}:${family}`] = defs;
};

registerLadder(1, 'addition', ADDITION_LADDER);
registerLadder(1, 'subtraction', SUBTRACTION_LADDER);
registerLadder(1, 'number_concept', NUMBER_CONCEPT_LADDER);
registerLadder(2, 'subtraction', [...SUBTRACTION_LADDER, GRADE2_TWO_DIGIT_MINUS_TWO_DIGIT]);
registerLadder(3, 'addition', GRADE3_ADDITION_LADDER);

export const familySlugFromSubStrand = (name = '') =>
  stripSequencePrefix(name)
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');

/** Family comes only from the sub-strand name/code — never from outcome prose. */
export const familyFromContext = (ctx = {}) => {
  const family = familySlugFromSubStrand(ctx.subStrand?.name || ctx.subStrandName || '');
  if (!family) return null;
  const defs = TEMPLATE_LADDERS[`${String(ctx.grade)}:${family}`];
  if (!Array.isArray(defs) || defs.length === 0) return null;
  return family;
};

export const isGradeOneSubtractionContext = (ctx = {}) => familyFromContext(ctx) === 'subtraction';

/**
 * Difficulty rungs within one operation family, easiest → hardest.
 * `family` is the operation (`addition` | `subtraction` | …).
 * `rung` is the difficulty tier inside that family.
 */
export const RUNG_ORDER = {
  addition: [
    'singles_to_10',
    'two_digit_one_digit',
    'multiples_of_ten',
    'three_plus_two_no_regroup',
    'three_plus_two_single_regroup',
    'three_plus_three_no_regroup',
    'three_plus_three_single_regroup'
  ],
  number_concept: ['one_count', 'represent_numbers'],
  subtraction: [
    'single_digit_minus_single_digit',
    'two_digit_minus_one_digit_no_borrow',
    'multiples_of_ten_minus_multiples_of_ten',
    'two_digit_minus_two_digit_no_borrow'
  ]
};

export const detectTemplatableSkill = (ctx = {}) => familyFromContext(ctx);

const ladderForSkill = (skill, grade = '1') =>
  TEMPLATE_LADDERS[`${String(grade)}:${skill}`] || [];

/** Rung id on a template. Accepts legacy `outcomeFamily` on stored lessons. */
export const rungOf = (template = {}) =>
  String(template.rung || template.outcomeFamily || '').trim();

export const homeRungs = (family, outcomes = [], storedTemplates = [], grade = '1') => {
  const homes = new Set();
  const defs = ladderForSkill(family, grade);
  for (const text of outcomes || []) {
    for (const def of defs) {
      if (def.outcomeMatch.test(String(text || ''))) homes.add(rungOf(def));
    }
  }
  if (!homes.size) {
    // Live session of a lesson that already stored templates. Never invent a
    // default rung for an unmatched outcome — that served the wrong skill.
    for (const t of storedTemplates || []) {
      const rung = rungOf(t);
      if (rung) homes.add(rung);
    }
  }
  return homes;
};

/** Rungs this lesson may serve: easiest through home (inclusive). Never harder than home. */
export const attachedRungs = (family, homes) => {
  const order = RUNG_ORDER[family] || [];
  if (!order.length) return new Set();
  const homeIdxes = [...(homes || [])].map((r) => order.indexOf(r)).filter((i) => i >= 0);
  if (!homeIdxes.length) return new Set();
  const cap = Math.max(...homeIdxes);
  return new Set(order.slice(0, cap + 1));
};

/**
 * BKT may step one rung down (struggle) or up (mastery), but never past
 * this lesson's home rung — harder rungs belong to later lessons.
 */
export const targetRung = ({
  family,
  homeRungs: homes,
  mastery = null,
  failStreak = 0
} = {}) => {
  const order = RUNG_ORDER[family] || [];
  const allowed = attachedRungs(family, homes);
  const attachedOrder = order.filter((r) => allowed.has(r));
  if (!attachedOrder.length) return null;
  const homeIdxes = [...(homes || [])]
    .map((r) => attachedOrder.indexOf(r))
    .filter((i) => i >= 0);
  const homeIdx = homeIdxes.length ? Math.max(...homeIdxes) : 0;
  const pKnow = Number(mastery?.bktPKnow);
  const status = mastery?.status;
  const drop =
    failStreak >= 2 ||
    status === 'scaffolding' ||
    status === 'struggling' ||
    (Number.isFinite(pKnow) && pKnow < 0.4);
  const escalate = status === 'mastered' || (Number.isFinite(pKnow) && pKnow >= 0.7);
  let idx = homeIdx;
  if (drop) idx = Math.max(0, homeIdx - 1);
  else if (escalate) idx = Math.min(attachedOrder.length - 1, homeIdx + 1);
  return attachedOrder[idx];
};

const toStoredTemplate = (def, { learningOutcomeIndex, learningOutcomeKey, skillFocus }) => {
  const { outcomeMatch: _match, seed, outcomeFamily: _legacy, ...rest } = def;
  return {
    ...rest,
    rung: rungOf(def),
    seed: seed || null,
    learningOutcomeIndex,
    learningOutcomeKey,
    skillFocus: skillFocus || def.skillFocus
  };
};

const bindDef = (def, outcomes = []) => {
  const texts = outcomes.length ? outcomes : [''];
  let idx = 1;
  let text = texts[0];
  for (let i = 0; i < texts.length; i += 1) {
    if (def.outcomeMatch.test(String(texts[i] || ''))) {
      idx = i + 1;
      text = texts[i];
      break;
    }
  }
  return toStoredTemplate(def, {
    learningOutcomeIndex: idx,
    learningOutcomeKey: outcomeKey(text || def.skillFocus || def.id),
    skillFocus: def.skillFocus || String(text || '').slice(0, 120)
  });
};

/**
 * Operation family comes from the sub-strand. Within that family, a lesson
 * attaches easiest→home rungs so BKT can drop, but never harder rungs that
 * belong to a later lesson. Number Concept matches rungs exactly (represent
 * vs one-count are different objectives, not a difficulty ladder).
 */
export const laddersForOutcomes = (ctx, outcomes = []) => {
  const family = familyFromContext(ctx);
  if (!family) return [];
  const defs = ladderForSkill(family, ctx.grade);
  if (!defs.length) return [];

  if (family === 'number_concept') {
    if (!outcomes.length) return [];
    const matched = new Set();
    for (const text of outcomes) {
      for (const def of defs) {
        if (def.outcomeMatch.test(String(text || ''))) matched.add(rungOf(def));
      }
    }
    if (!matched.size) return [];
    return defs.filter((def) => matched.has(rungOf(def))).map((def) => bindDef(def, outcomes));
  }

  const homes = homeRungs(family, outcomes, [], ctx.grade);
  if (!homes.size) return [];
  const allowed = attachedRungs(family, homes);
  return defs.filter((def) => allowed.has(rungOf(def))).map((def) => bindDef(def, outcomes));
};

export const resolveContentSource = (ctx, outcomes = []) => {
  const rows = laddersForOutcomes(ctx, outcomes);
  return rows.length > 0 ? QUIZ_SOURCE_TEMPLATES : QUIZ_SOURCE_FIXED_POOL;
};

/**
 * Outcomes on this sub-strand that have no matching template rung.
 * Bank generation must use this list — never `detectTemplatableSkill`, which
 * is family-level and would refuse unmatched outcomes along with matched ones.
 */
export const outcomesNeedingBank = (ctx, outcomes = []) =>
  (outcomes || []).filter((text) => resolveContentSource(ctx, [text]) === QUIZ_SOURCE_FIXED_POOL);

const baseTemplateId = (id) => String(id || '').replace(/__\d+$/, '');

/**
 * Session pool is this lesson's attached rungs only.
 * Easier rungs may be filled in for drop; harder stored rungs are stripped.
 * Never merges another lesson's content.
 */
export const templatesForSession = (lesson) => {
  const stored = Array.isArray(lesson?.quiz?.templates) ? lesson.quiz.templates : [];
  if (!stored.length) return stored;
  const family = String(stored[0]?.family || '').trim();
  if (!family || !ladderForSkill(family, lesson.grade).length) return stored;

  const ctx = {
    grade: String(lesson.grade || '1'),
    subject: { name: 'Mathematics' },
    subStrand: { name: lesson.subStrand?.name || lesson.subStrandName || family }
  };
  const attached = laddersForOutcomes(ctx, lesson.learningObjectives || []);
  if (!attached.length) return stored;

  const allowedIds = new Set(attached.map((t) => baseTemplateId(t.id)));
  const allowedRungSet = new Set(attached.map((t) => rungOf(t)));
  const byId = new Map();
  for (const t of stored) {
    const id = baseTemplateId(t.id);
    if (allowedIds.has(id) || allowedRungSet.has(rungOf(t))) byId.set(id, t);
  }
  for (const t of attached) {
    const id = baseTemplateId(t.id);
    if (!byId.has(id)) byId.set(id, t);
  }
  return [...byId.values()];
};

export const skillFromTemplates = (templates = []) => {
  const family = String(templates[0]?.family || '').trim();
  return family || null;
};

const paramKeyOf = (template, params = {}) => {
  if (params.target != null && params.a == null) return `${template.id}:t${params.target}`;
  return `${template.id}:${params.a},${params.b}`;
};

const pickUnusedPair = (template, excludeKeys = new Set(), random = Math.random) => {
  const pairs = enumerateAdditionPairs(template.constraints || {});
  const candidates = pairs.filter((pair) => !excludeKeys.has(paramKeyOf(template, pair)));
  const pool = candidates.length ? candidates : pairs;
  if (!pool.length) return null;
  const index = Math.min(pool.length - 1, Math.floor(random() * pool.length));
  return pool[index];
};

const pickUnusedTarget = (template, excludeKeys = new Set(), random = Math.random) => {
  const targets = enumerateCountTargets(template.constraints || {});
  const candidates = targets.filter((row) => !excludeKeys.has(paramKeyOf(template, row)));
  const pool = candidates.length ? candidates : targets;
  if (!pool.length) return null;
  const index = Math.min(pool.length - 1, Math.floor(random() * pool.length));
  return pool[index];
};

export const instantiateTemplate = (
  template = {},
  { excludeParamKeys = new Set(), random = Math.random, asSeed = false } = {}
) => {
  if (!template?.id) return { ok: false, reason: 'missing template' };
  const targetOnly = String(template.answerFormula || '') === 'target';
  let params;
  if (targetOnly) {
    params = asSeed && template.seed?.target != null
      ? { target: template.seed.target }
      : pickUnusedTarget(template, excludeParamKeys, random);
  } else {
    params = asSeed && template.seed?.a != null
      ? { a: template.seed.a, b: template.seed.b }
      : pickUnusedPair(template, excludeParamKeys, random);
  }
  if (!params) return { ok: false, reason: 'no parameter values' };

  const shared = {
    skillFocus: template.skillFocus,
    bloomLevel: template.bloomLevel || 'apply',
    learningOutcomeIndex: template.learningOutcomeIndex || 1,
    difficulty: template.difficulty || 'easy',
    constraints: template.constraints
  };

  let question;
  if (template.interactionType === 'drag_to_target') {
    question = makeCountIntoBoxQuestion({
      ...shared,
      ...params,
      questionText: template.questionText,
      answerFormula: template.answerFormula,
      objectKind: DEFAULT_OBJECT_KIND
    });
    if (question.params?.target != null) {
      const pool = objectPoolForTarget(question.params.target);
      if (pool < question.params.target) {
        return { ok: false, reason: 'drag target exceeds object pool cap' };
      }
    }
  } else if (targetOnly) {
    question = makeHowManyNumericQuestion({
      ...shared,
      target: params.target,
      questionText: template.questionText || 'How many?'
    });
  } else {
    const columnOp = resolveColumnOperation(
      template.params?.operation || template.constraints?.operation
    );
    const instruction =
      columnOp === 'subtract' ? VERTICAL_SUBTRACTION_INSTRUCTION : VERTICAL_ADDITION_INSTRUCTION;
    question = makeNumericEntryQuestion({
      ...shared,
      a: params.a,
      b: params.b,
      layout: 'vertical',
      operation: columnOp,
      questionText: instruction,
      answerFormula: template.answerFormula || (columnOp === 'subtract' ? 'a - b' : 'a + b')
    });
    question.question = template.question || instruction;
    question.questionText = columnOp === 'subtract' ? '{a} - {b}' : '{a} + {b}';
  }

  const instanceId = asSeed ? `seed-${template.id}` : `tpl-${template.id}-${randomUUID().slice(0, 8)}`;
  return {
    ok: true,
    paramKey: paramKeyOf(template, question.params || params),
    question: {
      ...question,
      id: instanceId,
      templateId: template.id,
      template: true,
      learningOutcomeKey: template.learningOutcomeKey,
      modality: template.modality || question.modality,
      isSessionInstance: !asSeed
    }
  };
};

export const seedQuestionsFromTemplates = (templates = []) =>
  (templates || [])
    .map((template) => instantiateTemplate(template, { asSeed: true }))
    .filter((result) => result.ok)
    .map((result) => result.question);

export const difficultyTierFromMastery = (mastery) => {
  const pKnow = Number(mastery?.bktPKnow);
  if (Number.isFinite(pKnow)) {
    if (pKnow < 0.4) return 'easy';
    if (pKnow < 0.7) return 'intermediate';
    return 'advanced';
  }
  const status = mastery?.status;
  if (status === 'scaffolding' || status === 'struggling') return 'easy';
  if (status === 'mastered') return 'advanced';
  return 'intermediate';
};

export const templateCoverageReport = (templates = [], outcomes = []) => {
  const realCovered = [];
  const remapped = [];
  const stillMissing = [];
  const tiers = new Set();
  for (let i = 0; i < outcomes.length; i++) {
    const idx = i + 1;
    const forOutcome = (templates || []).filter((t) => Number(t.learningOutcomeIndex) === idx);
    if (forOutcome.length === 0) stillMissing.push(idx);
    else realCovered.push(idx);
  }
  for (const t of templates || []) {
    if (t.difficulty) tiers.add(t.difficulty);
  }
  return {
    realCovered,
    remapped,
    stillMissing,
    outcomes: [...outcomes],
    templateCount: (templates || []).length,
    templateTiers: [...tiers]
  };
};
