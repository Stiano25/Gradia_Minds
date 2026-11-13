// Builds the items of one activity (one round) for a skill-map step. Pure: no clock, no database, no LLM.
// Reuses the engine's own builders (methods, planner's item planners, word problems); it adds no number rules of its own.
import { getMethod } from '../methods/index.js';
import { ENGINE_THINGS } from '../catalog.js';
import { mulberry32, pickOne } from '../core/random.js';
import {
  WORD_ITEM_TOOL, isValidWordItem, planWordItem, planPlaceValueItem, planNumberSenseItem, planGroupsItem, planFractionsItem,
  PLACE_VALUE_TOOLS, NUMBER_SENSE_TOOLS, GROUPS_TOOLS, FRACTIONS_TOOLS
} from '../planner.js';
import { columnTensPair } from '../packs/maths/placeValue/column.js';
import { toolRepresentation } from '../cpaSequence.js';
import { needsWhy } from './path.js';
import { fillPlaceholders } from '../content/stepContent.js';

const THINGS = ENGINE_THINGS.filter((t) => !t.tags.includes('money')).map((t) => t.id);
const ITEMS_PER_ACTIVITY = 3;

const SECTION_OF = new Map([
  ...PLACE_VALUE_TOOLS.map((t) => [t, 'place']),
  ...NUMBER_SENSE_TOOLS.map((t) => [t, 'sense']),
  ...GROUPS_TOOLS.map((t) => [t, 'groups']),
  ...FRACTIONS_TOOLS.map((t) => [t, 'fractions'])
]);
// Pack tools the planner has no topic builder for: they are played as a method on that tool.
const METHOD_FOR_PACK_TOOL = { number_line: 'count_on', ten_frame: 'make_ten' };
// Word ladder level to the representation the CPA sequence uses for it.
const REPRESENTATION_FOR_LEVEL = (level) => (level === 0 ? 'abstract' : level === 1 ? 'concrete' : 'pictorial');

const numbersKey = (n) => `${n.a}-${n.b}-${n.count ?? ''}${n.c !== undefined ? `-${n.c}` : ''}`;
const roundsAt = (state, stageIndex) => (state?.rounds || []).filter((r) => r.stageIndex === stageIndex);

const baseOf = (step) => ({ outcomeIndex: 0, outcome: step.outcome || step.title });

const methodItem = (step, methodId, grade, mode, seed, seen, toolLevel, jump) => {
  const method = getMethod(methodId);
  if (!method) return null;
  const rand = mulberry32(seed);
  let numbers = null;
  for (let tries = 0; tries < 50; tries++) {
    const n = method.random(grade, rand);
    if (jump && n.b !== jump) continue; // a stage may fix the jump size (e.g. tens only for 1A7)
    if (method.isValid(n, grade) && !seen.has(numbersKey(n))) { numbers = n; break; }
  }
  if (!numbers) {
    numbers = method.random(grade, rand);
    if (jump) numbers = { ...numbers, b: jump };
    if (!method.isValid(numbers, grade)) return null;
  }
  seen.add(numbersKey(numbers));
  return {
    ...baseOf(step), method: method.id, tool: method.tool, thing: pickOne(rand, THINGS), mode, numbers, cpa: toolRepresentation(method.tool),
    ...(toolLevel !== undefined ? { toolLevel } : {})
  };
};

const topicItem = (step, stage, task, grade, mode, seed) => {
  const section = SECTION_OF.get(stage.tool);
  const req = { tool: stage.tool, ...(task ? { task } : {}), grade, seed, mode };
  let made = null;
  // A column board stage with only:'tens' adds two multiples of 10, so only the tens column changes.
  if (section === 'place') made = planPlaceValueItem({ ...req, numbers: stage.only === 'tens' && task === 'column_add' ? columnTensPair(seed) : null }, grade);
  else if (section === 'sense') made = planNumberSenseItem(req, grade);
  else if (section === 'groups') made = planGroupsItem(req, grade);
  else if (section === 'fractions') made = planFractionsItem(req, grade);
  if (!made || made.tool !== stage.tool) return null;
  return { ...baseOf(step), thing: '', ...made, method: made.tool, cpa: toolRepresentation(made.tool) };
};

const wordItem = (step, stage, level, grade, mode, seed) => {
  const raw = { tool: WORD_ITEM_TOOL, storyType: stage.storyType, ladderLevel: level, grade, seed, mode, representation: REPRESENTATION_FOR_LEVEL(level) };
  const item = isValidWordItem(raw) ? raw : planWordItem(raw, grade);
  if (!item) return null;
  return { ...baseOf(step), method: WORD_ITEM_TOOL, tool: WORD_ITEM_TOOL, thing: '', numbers: { a: 0, b: 0 }, ...item, mode, seed, cpa: 'word' };
};

/** Items for one stage: `modes` is one mode per item. `state` decides the word level and which task a pack stage uses. */
const buildStageItems = (step, stage, stageIndex, state, grade, seed, modes) => {
  const seen = new Set();
  const visits = roundsAt(state, stageIndex);
  const tasks = stage.tasks?.length ? stage.tasks : stage.task ? [stage.task] : [];
  const cleanCount = visits.filter((r) => r.correct && !r.hinted).length;
  const levels = Array.isArray(stage.levels) && stage.levels.length ? [...stage.levels].sort((a, b) => a - b) : null;
  const out = [];
  modes.forEach((mode, k) => {
    const itemSeed = (seed + stageIndex * 101 + k * 7) >>> 0;
    let item = null;
    if (stage.kind === 'method') item = methodItem(step, stage.tool, grade, mode, itemSeed, seen, undefined, stage.jump);
    else if (stage.kind === 'word') {
      item = wordItem(step, stage, levels ? levels[Math.min(cleanCount, levels.length - 1)] : 1, grade, mode, itemSeed);
    } else if (stage.kind === 'pack') {
      if (SECTION_OF.has(stage.tool)) {
        const task = tasks.length ? tasks[(visits.length + k) % tasks.length] : undefined;
        item = topicItem(step, stage, task, grade, mode, itemSeed);
      } else if (METHOD_FOR_PACK_TOOL[stage.tool]) {
        const id = stage.tool === 'number_line' && /\bback/i.test(step.title || '') ? 'count_back' : METHOD_FOR_PACK_TOOL[stage.tool];
        const level = levels ? levels[Math.min(cleanCount, levels.length - 1)] : undefined;
        item = methodItem(step, id, grade, mode, itemSeed, seen, level);
      }
    }
    if (item) out.push({ ...item, id: `step-${step.id}-s${stageIndex}-${mode}-${k + 1}`, mode });
  });
  return out;
};

/** Spoken lines for a 'show' item, with {a}, {b}, {c}, {big}, {small}, {step}, {answer} filled from that item's own numbers. Lines whose numbers are unknown are left out. */
const narrationFor = (showMe, item, stageIndex) => {
  const entry = Array.isArray(showMe.stages) ? showMe.stages.find((e) => e.stageIndex === stageIndex) : stageIndex === 0 ? showMe : null; // old shape { intro, lines } = stage 0 only
  if (!entry) return null;
  showMe = entry;
  const method = getMethod(item.method);
  const n = item.numbers || {};
  const two = Number.isFinite(n.a) && Number.isFinite(n.b);
  const values = {
    a: n.a, b: n.b, c: n.c,
    big: two ? Math.max(n.a, n.b) : undefined, small: two ? Math.min(n.a, n.b) : undefined, // count_on: a and b can be either way round
    step: item.method === 'skip_count' ? n.b : undefined, // skip_count: b is the jump size
    answer: method && item.cpa !== 'word' && Number.isFinite(n.a) ? method.answer(n) : undefined
  };
  const intro = fillPlaceholders(showMe.intro, values);
  return { intro: intro ?? '', lines: showMe.lines.map((l) => fillPlaceholders(l, values)).filter((l) => l !== null) };
};

/**
 * Adds approved words to items (the numbers stay the engine's own). Word items do not take a setting or names, so the chosen
 * story is attached as item.storyContext { setting, names, thing, sentence } (sentence keeps {a} and {b}).
 */
const attachContent = (items, content, stageIndex) => {
  if (!content) return items;
  return items.map((item) => {
    const out = { ...item };
    if (item.mode === 'show' && content.showMe) {
      const narration = narrationFor(content.showMe, item, stageIndex);
      if (narration) out.narration = narration;
    }
    if (item.cpa === 'word' && content.stories?.length) {
      const story = pickOne(mulberry32(Number.isInteger(item.seed) ? item.seed : 1), content.stories);
      out.storyContext = { setting: story.setting, names: [...story.names], thing: story.thing, sentence: story.sentence };
    }
    return out;
  });
};

const gradeOf = (step, grade) => Number(step.grade) || Number(grade);

/**
 * One activity for a step the child is learning.
 * showMe: one 'show' item then 2 'try' items at the current stage. Otherwise 3 items: 'try' at the first stage, 'alone' after it.
 * Number rules use the step's own grade (a method may not exist for an older child's grade).
 */
export const buildActivity = (step, state, { grade, showMe = false, seed = 1, content = null } = {}) => {
  const stageIndex = Math.min(state?.stageIndex ?? 0, step.stages.length - 1);
  const stage = step.stages[stageIndex];
  const modes = showMe ? ['show', 'try', 'try'] : Array(ITEMS_PER_ACTIVITY).fill(stageIndex === 0 ? 'try' : 'alone');
  const items = attachContent(buildStageItems(step, stage, stageIndex, state, gradeOf(step, grade), seed, modes), content, stageIndex);
  const activity = { stepId: step.id, stageIndex, stage, showMe: !!showMe, items };
  if (needsWhy(step, state)) {
    activity.why = content?.why ? { ...step.why, childPrompt: content.why.childPrompt, explanation: content.why.explanation } : step.why;
  }
  return activity;
};

/** A review: 3 'alone' items at the step's last stage. */
export const buildReviewActivity = (step, state, { grade, seed = 1, content = null } = {}) => {
  const stageIndex = step.stages.length - 1;
  const stage = step.stages[stageIndex];
  const items = attachContent(buildStageItems(step, stage, stageIndex, state, gradeOf(step, grade), seed, Array(ITEMS_PER_ACTIVITY).fill('alone')), content, stageIndex);
  return { stepId: step.id, stageIndex, stage, showMe: false, review: true, items };
};
