// (wayMode is the template mode of the chosen way; item.mode stays try/alone/show.)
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
import { placeValueNumberK, TOOL_TASKS } from '../packs/maths/placeValue/items.js';
import { toolRepresentation } from '../cpaSequence.js';
import { needsWhy } from './path.js';
import { WHY_DECISION_POINTS } from '../packs/maths/whyDecisions.js';
import { withinStepLimits } from '../skillMap/limits.js';
import { waysForStep } from '../skillMap/index.js';
import { narrationForStage, whyForStep, explanationRepeatsRule } from '../content/engineNarration.js';

const THINGS = ENGINE_THINGS.filter((t) => !t.tags.includes('money')).map((t) => t.id);
const ITEMS_PER_ACTIVITY = 3;

// Why questions whose right answer never depends on the round's numbers: the player can check the pick and answer a wrong one gently.
// { correct: option id, reasons: what to say for each option }. Other why questions are not checked (their answer depends on the round).
// Every reason is at most 8 words (22 Nov rule). The decision points come from a generated file whose reasons may be longer, so
// short ones are kept here by decision id and option id and used only where the generated reason is over 8 words.
const SHORT_REASONS = {
  count_same_moved: { same: 'Yes. Nothing was added or taken away.', more: 'They only look more. Nothing was added.', fewer: 'Nothing was taken away. They only moved.' },
  ones_only_change: { ones_only: 'Yes. We only add ones.', all_change: 'The tens have nothing added.', tens_change: 'We are not adding any tens.' },
  tens_only_change: { tens_only: 'Yes. Multiples of 10 have 0 ones.', ones_too: 'The ones are 0 and 0.', both: 'Only the tens have something to add.' },
  stop_at_ten: { easy_place: 'Yes. A ten is easy to count from.', anywhere: 'We could, but a ten is easier.', far: 'It is the nearest ten, a short hop.' },
  add_finds_takeaway: { undo: 'Yes. Adding undoes taking away.', same_thing: 'Not the same, but they undo each other.', sometimes: 'It works every time.' },
  tens_with_tens: { same_worth: 'Yes. Tens are all worth the same.', any_digits: 'A ten is worth more than a one.', tens_ones: 'Tens go with tens, ones with ones.' },
  add_checks_takeaway: { back_to_start: 'Yes. Adding back should reach the start.', bigger: 'A take-away answer is smaller.', cannot: 'It can. Adding undoes taking away.' },
  times_swap_same: { turn: 'Yes. Turning keeps the same counters.', more: 'Both have the same counters.', different: 'Turning shows they hold the same number.' },
  hundreds_with_hundreds: { same_worth: 'Yes. Hundreds are worth the same.', any_column: 'Each column has its own worth.', ones_first: 'Hundreds are worth much more than ones.' },
  add_finds_gap: { count_up: 'Yes. Counting up measures the gap.', smaller: 'The gap is between the numbers.', cannot: 'It can. Count up to find it.' },
  array_turn_answer: { same_counters: 'Yes. Turning only moves the counters.', adds: 'Nothing is added when we turn.', removes: 'Nothing is taken away when we turn.' }
};

export const WHY_ANSWERS = {
  compare_how_check: {
    correct: 'match',
    reasons: {
      match: 'Yes. Match them. Left over has more.',
      look: 'Spread out rows can look bigger.',
      guess: 'A guess can be wrong. Match instead.'
    }
  },
  ...Object.fromEntries(WHY_DECISION_POINTS.map((p) => [p.id, {
    correct: p.correct,
    // a generated reason that already fits is kept; a longer one is replaced by the short reason kept above
    reasons: Object.fromEntries(Object.entries(p.reasons).map(([option, reason]) => [option, String(reason).trim().split(/\s+/).length <= 8 ? reason : (SHORT_REASONS[p.id]?.[option] ?? reason)]))
  }]))
};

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
  const fits = (n) => withinStepLimits(step, method, n) && method.isValid(n, grade);
  let numbers = null;
  for (let tries = 0; tries < 50; tries++) {
    const n = method.random(grade, rand);
    if (jump && n.b !== jump) continue; // a stage may fix the jump size (e.g. tens only for 1A7)
    if (fits(n) && !seen.has(numbersKey(n))) { numbers = n; break; }
  }
  // Every number set already used (or the draws above all missed the step's limits): accept a repeat, but never break a limit.
  for (let tries = 0; !numbers && tries < 200; tries++) {
    const n = method.random(grade, rand);
    if (jump && n.b !== jump) continue;
    if (fits(n)) numbers = n;
  }
  if (!numbers) {
    numbers = method.random(grade, rand);
    if (jump) numbers = { ...numbers, b: jump };
    if (!fits(numbers)) return null;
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
  // A stage with thousands:true builds numbers from 1,000 up with the thousand cube / thousands column (Grade 3, base ten and the chart).
  const thousands = section === 'place' && stage.thousands === true;
  const placeTask = thousands ? task || TOOL_TASKS[stage.tool][0] : task;
  if (section === 'place') {
    const numbers = thousands ? { a: placeValueNumberK(placeTask, seed) } : stage.only === 'tens' && task === 'column_add' ? columnTensPair(seed) : null;
    made = planPlaceValueItem({ ...req, ...(placeTask ? { task: placeTask } : {}), numbers }, grade);
  }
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

/**
 * Adds words to items (the numbers stay the engine's own). Every 'show' item gets its narration from the engine itself
 * (engineNarration.js): no saved content is needed. Word items do not take a setting or names, so an approved story is
 * attached as item.storyContext { setting, names, thing, sentence } (sentence keeps {a} and {b}). Old saved content may still
 * carry showMe and why; they are ignored.
 */
const attachContent = (step, items, content, stageIndex) => items.map((item) => {
  const out = { ...item };
  if (item.mode === 'show') out.narration = narrationForStage(step, stageIndex, item);
  if (item.cpa === 'word' && content?.stories?.length) {
    const story = pickOne(mulberry32(Number.isInteger(item.seed) ? item.seed : 1), content.stories);
    out.storyContext = { setting: story.setting, names: [...story.names], thing: story.thing, sentence: story.sentence };
  }
  return out;
});

/**
 * The teaching way for this activity: A first, then the first way the child has not yet done cleanly, else the one done least
 * (A on a tie). Returns { way, template, wayMode } from the ways data, or null when the step has no ways data.
 */
export const chooseWay = (step, state) => {
  const data = waysForStep(step?.id)?.ways;
  if (!data) return null;
  const keys = ['A', 'B', 'C'].filter((k) => data[k]);
  if (!keys.length) return null;
  const clean = (k) => Number(state?.waysClean?.[k]) || 0;
  const way = keys.find((k) => clean(k) === 0) || keys.reduce((best, k) => (clean(k) < clean(best) ? k : best), keys[0]);
  return { way, template: data[way].template, wayMode: data[way].mode };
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
  const chosen = chooseWay(step, state);
  const items = attachContent(step, buildStageItems(step, stage, stageIndex, state, gradeOf(step, grade), seed, modes), content, stageIndex).map((i) => (chosen ? { ...i, ...chosen, stepId: step.id } : i));
  const activity = { stepId: step.id, stageIndex, stage, showMe: !!showMe, items };
  if (needsWhy(step, state)) {
    const w = whyForStep(step);
    // The player already shows the decision's rule after the answer, so an explanation that only repeats it is left out.
    const answers = WHY_ANSWERS[step.why?.decision];
    activity.why = w ? { ...step.why, childPrompt: w.childPrompt, ...(explanationRepeatsRule(step, w.explanation) ? {} : { explanation: w.explanation }), ...(answers || {}) } : step.why;
  }
  return activity;
};

/** A review: 3 'alone' items at the step's last stage. */
export const buildReviewActivity = (step, state, { grade, seed = 1, content = null } = {}) => {
  const stageIndex = step.stages.length - 1;
  const stage = step.stages[stageIndex];
  // a step taught through ways needs the same way spec on its review items, or the legacy tool (which may no longer draw it) is used
  const chosen = chooseWay(step, state);
  const items = attachContent(step, buildStageItems(step, stage, stageIndex, state, gradeOf(step, grade), seed, Array(ITEMS_PER_ACTIVITY).fill('alone')), content, stageIndex).map((i) => (chosen ? { ...i, ...chosen, stepId: step.id } : i));
  return { stepId: step.id, stageIndex, stage, showMe: false, review: true, items };
};
