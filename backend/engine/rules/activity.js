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
import { rungOf, demoSeenFor, settingFor } from './kinds.js';
import { whyPicturesFor } from '../content/whyPictures.js';
import { narrationForStage, whyForStep, explanationRepeatsRule } from '../content/engineNarration.js';

const THINGS = ENGINE_THINGS.filter((t) => !t.tags.includes('money')).map((t) => t.id);
const ITEMS_PER_ACTIVITY = 3; // a review
/** At most this many of an activity's counted questions are probes (memory questions from earlier steps) or reviews. */
export const MAX_PROBES_PER_ACTIVITY = 3;
/** One activity = 10 counted questions in 3 sections (a demo before a kind is not counted). */
export const SECTION_SIZES = [4, 4, 2];
export const QUESTIONS_PER_ACTIVITY = SECTION_SIZES.reduce((a, b) => a + b, 0);

// Why questions whose right answer never depends on the round's numbers: the player can check the pick and answer a wrong one gently.
// { correct: option id, reasons: what to say for each option }. Other why questions are not checked (their answer depends on the round).
const WHY_ANSWERS = {
  compare_how_check: {
    correct: 'match',
    reasons: {
      match: 'Yes. Put one thing with one thing. What is left over has more.',
      look: 'A row that is spread out can look big and still have fewer. Do not judge by size.',
      guess: 'A guess can be wrong. We can check by matching.'
    }
  },
  ...Object.fromEntries(WHY_DECISION_POINTS.map((p) => [p.id, { correct: p.correct, reasons: p.reasons }]))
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

// Difficulty rung (B5) to what this builder already parameterises. A rung is per step and kind (kinds.js); only these knobs move:
//  - method items: the sums get bigger. With rung r, up to r+1 fitting number sets are drawn and the one with the biggest a+b is used.
//  - stages with `levels` (word ladder, number line / ten frame tool level): the level index is max(clean rounds, rung).
//  - topic / pack items without those knobs: the rung is only recorded (the item is built as before).
// Rung 0 changes nothing, so a state with no rungs builds exactly what it did before.
const magnitude = (n) => Math.abs(Number(n.a) || 0) + Math.abs(Number(n.b) || 0);

const methodItem = (step, methodId, grade, mode, seed, seen, toolLevel, jump, rung = 0) => {
  const method = getMethod(methodId);
  if (!method) return null;
  const rand = mulberry32(seed);
  const fits = (n) => withinStepLimits(step, method, n) && method.isValid(n, grade);
  let numbers = null;
  let drawn = 0;
  for (let tries = 0; tries < 50; tries++) {
    const n = method.random(grade, rand);
    if (jump && n.b !== jump) continue; // a stage may fix the jump size (e.g. tens only for 1A7)
    if (fits(n) && !seen.has(numbersKey(n))) {
      if (!numbers || magnitude(n) > magnitude(numbers)) numbers = n;
      drawn += 1;
      if (drawn > rung) break; // rung 0: the first fit, as before
    }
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
const buildStageItems = (step, stage, stageIndex, state, grade, seed, modes, keepHoles = false, rungs = []) => {
  const seen = new Set();
  const visits = roundsAt(state, stageIndex);
  const tasks = stage.tasks?.length ? stage.tasks : stage.task ? [stage.task] : [];
  const cleanCount = visits.filter((r) => r.correct && !r.hinted).length;
  const levels = Array.isArray(stage.levels) && stage.levels.length ? [...stage.levels].sort((a, b) => a - b) : null;
  const out = [];
  modes.forEach((mode, k) => {
    const itemSeed = (seed + stageIndex * 101 + k * 7) >>> 0;
    const rung = rungs[k] || 0;
    const ahead = Math.max(cleanCount, rung);
    let item = null;
    if (stage.kind === 'method') item = methodItem(step, stage.tool, grade, mode, itemSeed, seen, undefined, stage.jump, rung);
    else if (stage.kind === 'word') {
      item = wordItem(step, stage, levels ? levels[Math.min(ahead, levels.length - 1)] : 1, grade, mode, itemSeed);
    } else if (stage.kind === 'pack') {
      if (SECTION_OF.has(stage.tool)) {
        const task = tasks.length ? tasks[(visits.length + k) % tasks.length] : undefined;
        item = topicItem(step, stage, task, grade, mode, itemSeed);
      } else if (METHOD_FOR_PACK_TOOL[stage.tool]) {
        const id = stage.tool === 'number_line' && /\bback/i.test(step.title || '') ? 'count_back' : METHOD_FOR_PACK_TOOL[stage.tool];
        const level = levels ? levels[Math.min(ahead, levels.length - 1)] : undefined;
        item = methodItem(step, id, grade, mode, itemSeed, seen, level, undefined, rung);
      }
    }
    if (item) out.push({ ...item, id: `step-${step.id}-s${stageIndex}-${mode}-${k + 1}`, mode });
    else if (keepHoles) out.push(null);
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

/** The kinds (teaching ways) one activity uses: the way chosen by chooseWay, then the least-done other way. [] when the step has no ways data. */
export const chooseWays = (step, state) => {
  const first = chooseWay(step, state);
  if (!first) return [];
  const data = waysForStep(step.id).ways;
  const clean = (k) => Number(state?.waysClean?.[k]) || 0;
  const others = ['A', 'B', 'C'].filter((k) => data[k] && k !== first.way).sort((a, b) => clean(a) - clean(b));
  return others.length ? [first, { way: others[0], template: data[others[0]].template, wayMode: data[others[0]].mode }] : [first];
};

/**
 * One activity for a step the child is learning: 10 counted questions in 3 sections of 4, 4 and 2 (SECTION_SIZES).
 * Every item carries `section` (1-3). A 'show' item is a demo: it leads its section and is not counted.
 * Kinds: a step with ways data uses 2 of its ways: section 1 the first, section 2 the other (with its own demo and 'try' = "we do"),
 * section 3 goes back to the first. Without ways data there is one kind, so section 2 carries on with new numbers and objects.
 * Modes: the first counted question is 'try' (we do), the rest 'alone' (you do); at the step's first stage section 1 is all 'try'.
 * Number rules use the step's own grade (a method may not exist for an older child's grade).
 */
export const buildActivity = (step, state, { grade, showMe = false, seed = 1, content = null, lastSetting, activityCount, probeSteps = [] } = {}) => {
  const stageIndex = Math.min(state?.stageIndex ?? 0, step.stages.length - 1);
  const stage = step.stages[stageIndex];
  const kinds = chooseWays(step, state);
  const kindOf = (section) => (kinds.length === 0 ? null : kinds[section === 2 && kinds.length > 1 ? 1 : 0]);
  const plan = []; // { mode, section }
  SECTION_SIZES.forEach((size, i) => {
    const section = i + 1;
    // A kind's demo plays once: a kind the child already did alone and right (state.kinds) goes straight to "we do" (B4).
    const seenAlready = section === 2 && kinds.length > 1 && demoSeenFor(state, kinds[1].way);
    if ((section === 1 && showMe) || (section === 2 && kinds.length > 1 && !seenAlready)) plan.push({ mode: 'show', section });
    for (let c = 0; c < size; c++) {
      const first = section === 1 ? c === 0 : section === 2 && kinds.length > 1 && c === 0;
      plan.push({ mode: first || (section === 1 && stageIndex === 0) ? 'try' : 'alone', section });
    }
  });
  // B6: one setting per activity (data only): 'blank' for the step's first activity, then baskets, drawer, shelf; never the last one again.
  const setting = settingFor(state, { activityCount, lastSetting });
  const g = gradeOf(step, grade);
  const rungs = plan.map((p) => rungOf(state, kindOf(p.section)?.way));
  let built = buildStageItems(step, stage, stageIndex, state, g, seed, plan.map((p) => p.mode), true, rungs);
  // A builder that missed leaves a hole: refill from new seeds so the activity still has 10 counted questions.
  const full = plan.map((p, k) => ({ ...p, item: built[k] }));
  for (let attempt = 0; attempt < 20 && full.some((f) => !f.item); attempt++) {
    const retry = buildStageItems(step, stage, stageIndex, state, g, (seed + 7919 * (attempt + 1)) >>> 0, plan.map((p) => p.mode), true, rungs);
    full.forEach((f, k) => { if (!f.item && retry[k]) f.item = { ...retry[k], id: `${retry[k].id}-r${attempt}` }; });
  }
  // Probes (B8): 1 or 2 memory questions from earlier finished steps replace counted 'alone' slots in sections 2 and 3 (never section 1 or a demo).
  const probes = [];
  const probeSlots = [];
  const lastOf = (section) => { for (let k = full.length - 1; k >= 0; k--) if (full[k].section === section && full[k].mode === 'alone' && full[k].item) return k; return -1; };
  const s3 = full.map((f, k) => (f.section === 3 && f.mode === 'alone' && f.item ? k : -1)).filter((k) => k >= 0);
  for (const k of [lastOf(3), lastOf(2), s3[0] ?? -1]) if (k >= 0 && !probeSlots.includes(k)) probeSlots.push(k);
  const wanted = Math.min(Math.max(0, MAX_PROBES_PER_ACTIVITY), 2, probeSteps.length, probeSlots.length);
  for (let i = 0; i < wanted; i++) {
    const ps = probeSteps[i];
    const at = ps.stages.length - 1;
    const [made] = buildStageItems(ps, ps.stages[at], at, null, gradeOf(ps, grade), (seed + 104729 * (i + 1)) >>> 0, ['alone']);
    if (made) probes.push({ slot: probeSlots[probes.length], item: { ...made, id: `probe-${ps.id}-${i + 1}`, probe: true, fromStep: ps.id } });
  }
  const probeAt = new Map(probes.map((p) => [p.slot, p.item]));
  const placed = full.map((f, k) => ({ f, k })).filter(({ f }) => f.item).map(({ f, k }) => {
    if (probeAt.has(k)) return { ...probeAt.get(k), section: f.section, setting };
    const kind = kindOf(f.section);
    return { ...f.item, section: f.section, setting, ...(kind ? { ...kind, stepId: step.id } : {}) };
  });
  const items = attachContent(step, placed, content, stageIndex).map((it, k) => (placed[k].probe ? placed[k] : it));
  const activity = { stepId: step.id, stageIndex, stage, showMe: !!showMe, sections: SECTION_SIZES, questions: QUESTIONS_PER_ACTIVITY, items };
  if (needsWhy(step, state)) {
    const w = whyForStep(step);
    // The player already shows the decision's rule after the answer, so an explanation that only repeats it is left out.
    const answers = WHY_ANSWERS[step.why?.decision];
    activity.why = w ? { ...step.why, childPrompt: w.childPrompt, ...(explanationRepeatsRule(step, w.explanation) ? {} : { explanation: w.explanation }), ...(answers || {}), ...(whyPicturesFor(step) || {}) } : step.why;
  }
  return activity;
};

/** A review: 3 'alone' items at the step's last stage. */
export const buildReviewActivity = (step, state, { grade, seed = 1, content = null } = {}) => {
  const stageIndex = step.stages.length - 1;
  const stage = step.stages[stageIndex];
  const items = attachContent(step, buildStageItems(step, stage, stageIndex, state, gradeOf(step, grade), seed, Array(ITEMS_PER_ACTIVITY).fill('alone')), content, stageIndex);
  return { stepId: step.id, stageIndex, stage, showMe: false, review: true, items };
};
