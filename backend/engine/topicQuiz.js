/**
 * Topic quiz questions: numeric_entry questions for the topic tools (place value, number concepts, groups, fractions).
 * Pure (no database, no AI). Each question is built from a fresh pack item (same tool and task as the outcome's items, a new seed),
 * and the answer is computed here from numbers the pack builder gave, then stored as params.target (answerFormula 'target').
 *
 * Only tasks whose single numeric answer is plain are supported (see BUILDERS); everything else is skipped, so an outcome whose
 * tasks are all unsupported gets no topic questions (and then counts as "old way" in the coverage split).
 */
import { numericEntryQuestion } from './quizItems.js';
import { mulberry32, hashString, pickInt } from './core/random.js';
import { PLACE_VALUE_TOOL_IDS, PLACE_VALUE_LADDERS, taskForLevel, makePlaceValueItem, isValidPlaceValueItem } from './packs/maths/placeValue/items.js';
import { NS_TOOL_IDS, NS_LADDERS, nsTaskForLevel, makeNsItem, isValidNsItem } from './packs/maths/numberSense/items.js';
import { numberCap } from './packs/maths/numberSense/patterns.js';
import { GP_TOOL_IDS, GP_LADDERS, gpTaskForLevel, makeGpItem, isValidGpItem } from './packs/maths/groups/items.js';
import { FR_TOOL_IDS, FR_LADDERS, frTaskForLevel, makeFrItem, isValidFrItem } from './packs/maths/fractions/items.js';
import { frOne } from './packs/maths/fractions/shared.js';

export const TOPIC_QUESTIONS_PER_OUTCOME = 6;

const KIND_BY_TOOL = new Map([
  ...PLACE_VALUE_TOOL_IDS.map((id) => [id, 'place']),
  ...NS_TOOL_IDS.map((id) => [id, 'sense']),
  ...GP_TOOL_IDS.map((id) => [id, 'groups']),
  ...FR_TOOL_IDS.map((id) => [id, 'fractions'])
]);

const KINDS = {
  place: { make: makePlaceValueItem, valid: isValidPlaceValueItem, ladders: PLACE_VALUE_LADDERS, taskForLevel },
  sense: { make: makeNsItem, valid: isValidNsItem, ladders: NS_LADDERS, taskForLevel: nsTaskForLevel },
  groups: { make: makeGpItem, valid: isValidGpItem, ladders: GP_LADDERS, taskForLevel: gpTaskForLevel },
  fractions: { make: makeFrItem, valid: isValidFrItem, ladders: FR_LADDERS, taskForLevel: frTaskForLevel }
};

/** Is this a topic tool (place value, number concepts, groups, fractions)? */
export const isTopicTool = (tool) => KIND_BY_TOOL.has(tool);

const THINGS = ['mangoes', 'oranges', 'eggs', 'bananas', 'sweets'];
const ones = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** "3 hundreds, 4 tens and 5 ones" for a number below 1000. */
const placesText = (a) => {
  const parts = [];
  if (a >= 100) parts.push(ones(Math.floor(a / 100), 'hundred'));
  if (a >= 10) parts.push(ones(Math.floor((a % 100) / 10), 'ten'));
  parts.push(ones(a % 10, 'one'));
  return parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
};

/** "700 + 50 + 2" for a number below 1000 (zero parts left out). */
const expandedText = (a) => {
  const parts = [Math.floor(a / 100) * 100, Math.floor((a % 100) / 10) * 10, a % 10].filter((v) => v > 0);
  return parts.join(' + ');
};

const total = (item) => item.n * item.b;
const rowsOf = (n) => `${n} ${n === 1 ? 'row' : 'rows'}`;

/**
 * One builder per supported task: (item, rand, grade) => { stem, answer, params, explanation } or null.
 * Every answer here was checked against the pack code (the scene's own total or answer).
 */
const BUILDERS = {
  place: {
    chart_add: (it) => sumLike(it, '+'),
    column_add: (it) => sumLike(it, '+'),
    chart_subtract: (it) => sumLike(it, '−'),
    column_subtract: (it) => sumLike(it, '−'),
    compare: (it) => {
      const { a, b } = it.numbers;
      if (!Number.isInteger(a) || !Number.isInteger(b) || a === b) return null;
      const answer = Math.max(a, b);
      return { stem: `Which number is bigger, ${a} or ${b}?`, answer, params: { target: answer, a, b }, explanation: `${answer} is bigger than ${Math.min(a, b)}.` };
    },
    read: (it) => numberFromPlaces(it),
    build: (it) => numberFromPlaces(it),
    expanded: (it) => {
      const a = it.numbers.a;
      if (!Number.isInteger(a) || a < 10 || a >= 1000) return null;
      return { stem: `${expandedText(a)} = ?`, answer: a, params: { target: a, a }, explanation: `${expandedText(a)} = ${a}.` };
    }
  },
  sense: {
    bond_missing: (it, rand) => {
      const whole = it.n;
      if (!Number.isInteger(whole) || whole < 3) return null;
      const part = pickInt(rand, 1, whole - 1);
      const answer = whole - part;
      return { stem: `${part} and what make ${whole}?`, answer, params: { target: answer, a: part, b: whole }, explanation: `${part} and ${answer} make ${whole}.` };
    },
    bond_whole: (it, rand) => {
      const whole = it.n;
      if (!Number.isInteger(whole) || whole < 3) return null;
      const part = pickInt(rand, 1, whole - 1);
      return { stem: `${part} and ${whole - part} make what number?`, answer: whole, params: { target: whole, a: part, b: whole - part }, explanation: `${part} + ${whole - part} = ${whole}.` };
    },
    pattern_number: (it, rand, grade) => {
      const step = it.n;
      if (!Number.isInteger(step) || step < 2) return null;
      const maxK = Math.min(3, Math.floor(numberCap(grade, step) / step) - 3);
      if (maxK < 1) return null;
      const start = step * pickInt(rand, 1, maxK);
      const seq = [start, start + step, start + 2 * step];
      const answer = start + 3 * step;
      return { stem: `${seq.join(', ')}, ?  What number comes next?`, answer, params: { target: answer, a: start, b: step }, explanation: `The numbers go up by ${step} each time: ${seq.join(', ')}, ${answer}.` };
    }
  },
  groups: {
    groups_count: (it) => groupsTotal(it, `How many are there in ${it.n} groups of ${it.b}?`, `${it.n} groups of ${it.b} is ${total(it)}.`),
    array_read: (it) => groupsTotal(it, `There are ${rowsOf(it.n)} with ${it.b} in each row. How many are there altogether?`, `${it.n} × ${it.b} = ${total(it)}.`),
    array_turn: (it) => groupsTotal(it, `${rowsOf(it.n)} of ${it.b} make ${total(it)}. How many are there in ${rowsOf(it.b)} of ${it.n}?`, `Turning the array keeps the total: ${it.b} × ${it.n} = ${total(it)}.`),
    skip_count: (it) => groupsTotal(it, `Start at 0. Hop ${it.b} each time, ${it.n} times. Where do you land?`, `${it.n} hops of ${it.b} land on ${total(it)}.`),
    skip_times: (it) => groupsTotal(it, `Start at 0. Hop ${it.b} each time, ${it.n} times. Where do you land?`, `${it.n} hops of ${it.b} land on ${total(it)}.`),
    ten_bundles: (it) => {
      if (!Number.isInteger(it.n) || it.n < 1) return null;
      const answer = it.n * 10;
      return { stem: `${ones(it.n, 'bundle')} of ten sticks. How many sticks are there altogether?`, answer, params: { target: answer, a: it.n, b: 10 }, explanation: `${it.n} × 10 = ${answer}.` };
    },
    share_one: (it, rand) => shareQuestion(it, rand),
    share_groups: (it, rand) => shareQuestion(it, rand)
  },
  fractions: {
    group_half: (it) => fractionOfGroup(it),
    group_quarter: (it) => fractionOfGroup(it),
    group_eighth: (it) => fractionOfGroup(it)
  }
};

const sumLike = (it, sign) => {
  const { a, b } = it.numbers || {};
  if (!Number.isInteger(a) || !Number.isInteger(b)) return null;
  const answer = sign === '+' ? a + b : a - b;
  if (answer < 0 || answer > 1000) return null;
  return { stem: `${a} ${sign} ${b} = ?`, answer, params: { target: answer, a, b }, explanation: `${a} ${sign} ${b} = ${answer}.` };
};

const numberFromPlaces = (it) => {
  const a = it.numbers?.a;
  if (!Number.isInteger(a) || a < 10 || a >= 1000) return null;
  return { stem: `Write the number: ${placesText(a)}.`, answer: a, params: { target: a, a }, explanation: `${placesText(a)} make ${a}.` };
};

const groupsTotal = (it, stem, explanation) => {
  if (!Number.isInteger(it.n) || !Number.isInteger(it.b) || it.n < 1 || it.b < 1) return null;
  const answer = total(it);
  return { stem, answer, params: { target: answer, a: it.n, b: it.b }, explanation };
};

const shareQuestion = (it, rand) => {
  if (!Number.isInteger(it.n) || !Number.isInteger(it.b) || it.n < 2 || it.b < 1) return null;
  const all = total(it);
  const thing = THINGS[Math.floor(rand() * THINGS.length)];
  const where = it.n === 2 ? 'between 2 plates' : `among ${it.n} plates`;
  return { stem: `Share ${all} ${thing} ${where}. How many on each plate?`, answer: it.b, params: { target: it.b, a: all, b: it.n }, explanation: `${all} ÷ ${it.n} = ${it.b}.` };
};

const fractionOfGroup = (it) => {
  if (![2, 4, 8].includes(it.n) || !Number.isInteger(it.b) || it.b < 1) return null;
  const all = it.n * it.b;
  return { stem: `What is ${frOne(it.n)} of ${all}?`, answer: it.b, params: { target: it.b, a: all, b: it.n }, explanation: `${all} shared into ${it.n} equal groups is ${it.b} in each. ${frOne(it.n)} of ${all} is ${it.b}.` };
};

/** Does the pack have a builder for this tool and task? */
export const topicTaskSupported = (tool, task) => {
  const kind = KIND_BY_TOOL.get(tool);
  return !!kind && typeof BUILDERS[kind][task] === 'function';
};

/** Tasks to practise for one outcome: the supported tasks of its items, else the supported tasks on the tool's ladder for this grade. */
const tasksFor = (outcomeItems, grade) => {
  const out = [];
  const add = (tool, task) => {
    if (topicTaskSupported(tool, task) && !out.some((t) => t.tool === tool && t.task === task)) out.push({ tool, task });
  };
  for (const it of outcomeItems) add(it.tool, it.task);
  if (out.length) return out;
  for (const tool of new Set(outcomeItems.map((i) => i.tool))) {
    const kind = KINDS[KIND_BY_TOOL.get(tool)];
    if (!kind) continue;
    for (const l of kind.ladders[tool] || []) add(tool, kind.taskForLevel(tool, l.level));
  }
  return out.filter((t) => {
    const kind = KINDS[KIND_BY_TOOL.get(t.tool)];
    return !!kind.make({ tool: t.tool, task: t.task, grade, seed: 1, mode: 'alone' });
  });
};

const LABELS = ['easy', 'intermediate', 'advanced'];

/** One question from one fresh item, or null. Never throws. */
export const buildTopicQuestion = ({ tool, task, gradeNumber, seed, outcomeIndex, outcome, id }) => {
  try {
    const kindName = KIND_BY_TOOL.get(tool);
    const builder = kindName && BUILDERS[kindName][task];
    if (!builder) return null;
    const grade = Math.trunc(Number(gradeNumber));
    const kind = KINDS[kindName];
    const item = kind.make({ tool, task, grade, seed, mode: 'alone' });
    if (!item || !kind.valid(item)) return null;
    const rand = mulberry32((seed >>> 0) ^ hashString(`topic|${tool}|${task}`));
    const built = builder(item, rand, grade);
    if (!built || !Number.isInteger(built.answer) || built.answer < 0 || !built.stem) return null;
    return numericEntryQuestion({
      id, stem: built.stem, params: built.params, outcomeIndex, outcome, difficulty: 'intermediate', explanation: built.explanation,
      extra: { engineTool: tool, engineTask: task }
    });
  } catch {
    return null;
  }
};

/**
 * Up to 6 numeric_entry questions for each outcome that has topic items. Deterministic: seeds come from the outcome index.
 * Difficulty is set from the size of the answer (smallest third easy, middle intermediate, biggest advanced), like the method pools.
 * Never throws.
 */
export const buildTopicQuizQuestions = (engine, { gradeNumber } = {}) => {
  const out = [];
  try {
    const items = Array.isArray(engine?.items) ? engine.items.filter((i) => i && isTopicTool(i.tool)) : [];
    const byOutcome = new Map();
    for (const it of items) {
      if (!byOutcome.has(it.outcomeIndex)) byOutcome.set(it.outcomeIndex, []);
      byOutcome.get(it.outcomeIndex).push(it);
    }
    for (const [outcomeIndex, outcomeItems] of byOutcome) {
      const tasks = tasksFor(outcomeItems, Math.trunc(Number(gradeNumber)));
      if (!tasks.length) continue;
      const outcome = outcomeItems[0].outcome;
      const made = [];
      const seen = new Set();
      for (let attempt = 0; made.length < TOPIC_QUESTIONS_PER_OUTCOME && attempt < 40; attempt++) {
        const { tool, task } = tasks[attempt % tasks.length];
        const seed = 5000 * (outcomeIndex + 1) + 37 * attempt + 3;
        const q = buildTopicQuestion({ tool, task, gradeNumber, seed, outcomeIndex, outcome, id: '' });
        if (!q || seen.has(q.question)) continue;
        seen.add(q.question);
        made.push(q);
      }
      made.sort((x, y) => x.params.target - y.params.target);
      made.forEach((q, i) => {
        q.difficulty = LABELS[Math.floor((i * 3) / made.length)];
        q.id = `engine-topic-${outcomeIndex + 1}-${i + 1}`;
        out.push(q);
      });
    }
  } catch {
    /* topic questions are optional */
  }
  return out;
};
