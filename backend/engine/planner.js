/**
 * Engine planning step for lesson generation.
 *
 * The AI gets a menu of what the engine can teach and returns a small plan per
 * learning outcome (method + numbers + thing + one-line story). The engine
 * validates every item and computes the answers itself; anything that doesn't
 * fit is dropped and the outcome falls back to today's AI questions.
 *
 * Scope for now: Grade 1–3 maths, Numbers strand.
 */
import { METHODS, METHOD_BY_ID, methodsForGrade } from './methods/index.js';
import { ENGINE_THINGS, getEngineThing } from './catalog.js';
import { registry } from './packs/index.js';
import {
  PLACE_VALUE_TOOL_IDS, TOOL_TASKS, TOOL_GRADES, TASK_LABELS, isValidPlaceValueItem, isTwoNumberTask, makePlaceValueItem, toolOffers
} from './packs/maths/placeValue/items.js';
import {
  NS_TOOL_IDS, NS_TOOL_TASKS, NS_TOOL_GRADES, NS_TASK_LABELS, isValidNsItem, makeNsItem, nsOffers
} from './packs/maths/numberSense/items.js';
import {
  GP_TOOL_IDS, GP_TOOL_TASKS, GP_TOOL_GRADES, GP_TASK_LABELS, isValidGpItem, makeGpItem
} from './packs/maths/groups/items.js';
import { gpOffers } from './packs/maths/groups/shared.js';
import { toolRepresentation, storyTypeForOp, storyTypeForTopic, METHOD_WORD_STEPS, WORD_ONLY_STEPS, TOPIC_WORD_STEP } from './cpaSequence.js';
import {
  FR_TOOL_IDS, FR_TOOL_TASKS, FR_TOOL_GRADES, FR_TASK_LABELS, isValidFrItem, makeFrItem
} from './packs/maths/fractions/items.js';
import { frOffers } from './packs/maths/fractions/shared.js';

export const ENGINE_PLAN_VERSION = 1;

/** Methods the engine can play (registry in ./methods/index.js). The grade check lives in each method's isValid. */
export const ENGINE_METHODS = METHODS;
export { methodsForGrade };

/** Things suitable for counting stories (no money: coin values would clash with the numbers). */
const STORY_THINGS = ENGINE_THINGS.filter((t) => !t.tags.includes('money')).map((t) => t.id);

/** Is this sub-strand in the engine's current scope? */
export const isEngineScope = (ctx) => {
  const g = Number(ctx?.gradeNumber);
  if (!(g >= 1 && g <= 3)) return false;
  const subject = String(ctx?.subject?.name || '').toLowerCase();
  const strand = String(ctx?.strand?.name || '').toLowerCase();
  return /math/.test(subject) && /number/.test(strand);
};

/** Plain-language scope check for the admin UI: { ok, reason }. */
export const engineScopeCheck = (ctx) => {
  if (isEngineScope(ctx)) return { ok: true, reason: null };
  const subject = ctx?.subject?.name || 'this subject';
  const strand = ctx?.strand?.name || 'this strand';
  const grade = ctx?.gradeNumber != null ? ` (Grade ${ctx.gradeNumber})` : '';
  return {
    ok: false,
    reason: `The teaching engine doesn't cover ${subject} · ${strand}${grade} yet, so lessons can't be generated for it. Today it covers Grade 1–3 Mathematics, Numbers.`
  };
};

export const buildEnginePlanPrompt =(ctx, { title, outcomes }) => {
  const methods = methodsForGrade(ctx.gradeNumber);
  const menu = methods
    .map((m) => `- id "${m.id}" (${m.op === 'add' ? 'addition' : m.op === 'sub' ? 'subtraction' : m.op === 'skip' ? 'skip counting' : 'counting'}, tool: ${m.tool}): ${m.teaches}\n  Numbers rule: ${m.ruleFor(ctx.gradeNumber)}\n  Example numbers: ${JSON.stringify(m.exampleFor(ctx.gradeNumber))}`)
    .join('\n');
  const outcomeList = outcomes.map((o, i) => `${i + 1}. ${o}`).join('\n');
  const wordMenu = wordProblemPrompt(ctx.gradeNumber);
  const placeMenu = placeValuePrompt(ctx.gradeNumber);
  const senseMenu = numberSensePrompt(ctx.gradeNumber);
  const groupsText = groupsPrompt(ctx.gradeNumber);
  const fractionsText = fractionsPrompt(ctx.gradeNumber);
  const curriculumText = typeof ctx.exemplarsBlock === 'string' && ctx.exemplarsBlock.trim()
    ? `\nCurriculum examples (from the teacher's materials):\n${ctx.exemplarsBlock.trim().slice(0, 1500)}\nUse these for the story setting, wording and the kind of numbers the curriculum uses. The method's numbers rule always wins.\n`
    : '';
  return `You plan interactive items for a Kenyan Grade ${ctx.grade} maths lesson.
Lesson: "${title}" (${ctx.strand?.name} → ${ctx.subStrand?.name})

Learning outcomes:
${outcomeList}

The teaching engine can play ONLY these methods:
${menu}

${wordMenu}

${placeMenu}

${senseMenu}

${groupsText}
${fractionsText}${curriculumText}
Things you may use in stories (ids): ${STORY_THINGS.join(', ')}

For EACH outcome, decide if one engine method teaches it well.
- If yes: give the method id, a thing id that fits the story, a one-line story for a Kenyan child (max 14 words, Kenyan names and places, plain English), "show" numbers for the worked example, and 2 different "try" number sets.
- For every method entry also give "practice": 6 more number sets for quiz questions, roughly 2 easy, 2 medium and 2 hard, all different from show and try and from each other, each following the method's numbers rule (same keys as show).
- If no method fits, use "method": null. Do not force a method that doesn't match the outcome.
- The JSON below only shows the format. Choose your OWN numbers, names, places and things; do not reuse 34, 8, 52, 7, 43, 6, Wanjiru or mango from it.
- Pick the method that best matches what each outcome is about (addition, subtraction, counting or skip counting). Different outcomes may use different methods.
- Numbers MUST follow the method's numbers rule. Use only the number keys the example shows (a, b, count for skip_count, and c for add_three).${Number(ctx.gradeNumber) === 1 ? '\n- Grade 1: keep every number small, within the limits in each rule.' : ''}

For topic items (place, sense, groups, fractions, word), put the object under its section key ("place", "sense", "groups", "fractions" or "word") and do NOT set "method".

Reply with JSON only:
{"items":[{"outcome":1,"method":"jump_back_to_ten","thing":"mango","story":"Wanjiru has 34 mangoes. She sells 8 at the market.","show":{"a":34,"b":8},"try":[{"a":52,"b":7},{"a":43,"b":6}],"practice":[{"a":21,"b":9},{"a":62,"b":5},{"a":75,"b":8},{"a":91,"b":4},{"a":83,"b":9},{"a":97,"b":8}]},{"outcome":2,"word":{"storyType":"taking_away","ladderLevel":3,"representation":"pictorial"}},{"outcome":3,"method":null}]}`;
};

const cleanStory = (s) =>
  typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, 140) : '';

const toNumbers = (n) => {
  const out = { a: Number(n?.a), b: Number(n?.b) };
  if (n?.count !== undefined) out.count = Number(n.count);
  if (n?.c !== undefined) out.c = Number(n.c);
  return out;
};
const numbersKey = (n) => `${n.a}-${n.b}-${n.count ?? ''}${n.c !== undefined ? `-${n.c}` : ''}`;

/** Small deterministic random generator, so pools are the same on every run. */
const mulberry32 = (seed) => {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
};
const seedFor = (idx, methodId) => {
  let h = (idx + 1) * 2654435761;
  for (const ch of String(methodId)) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0;
  return h >>> 0;
};

export const POOL_SIZE = 6;

/**
 * Practice number sets for one method outcome: the AI's valid, new sets first, topped up with the engine's own
 * random sets (seeded, so the same plan always gives the same pool). Sorted small to big and labelled easy / medium / hard.
 */
const buildPracticePool = (method, rawPractice, gradeNumber, idx, seen) => {
  const taken = new Set(seen);
  const sets = [];
  const add = (n) => {
    const key = numbersKey(n);
    if (taken.has(key) || !method.isValid(n, gradeNumber)) return false;
    taken.add(key);
    sets.push(n);
    return true;
  };
  (Array.isArray(rawPractice) ? rawPractice : []).forEach((p) => {
    if (sets.length < POOL_SIZE) add(toNumbers(p));
  });
  const rand = mulberry32(seedFor(idx, method.id));
  for (let tries = 0; sets.length < POOL_SIZE && tries < 50; tries++) add(method.random(Number(gradeNumber), rand));
  sets.sort((x, y) => method.answer(x) - method.answer(y) || x.a + x.b - (y.a + y.b));
  return sets.map((numbers, i) => ({ numbers, level: ['easy', 'medium', 'hard'][Math.floor((i * 3) / sets.length)] }));
};

/**
 * The AI sometimes labels a topic item as a method ("method": "fractions") instead of putting it under its section key.
 * This returns a copy of the entry in the proper section shape (section object, no "method"); anything else is returned unchanged.
 * Never mutates the input.
 */
const SECTION_ALIASES = {
  place: 'place', placevalue: 'place',
  sense: 'sense', numbersense: 'sense',
  groups: 'groups', group: 'groups',
  fractions: 'fractions', fraction: 'fractions',
  word: 'word', wordproblem: 'word', wordproblems: 'word'
};
const SECTION_BY_TOOL = new Map([
  ...PLACE_VALUE_TOOL_IDS.map((id) => [id, 'place']),
  ...NS_TOOL_IDS.map((id) => [id, 'sense']),
  ...GP_TOOL_IDS.map((id) => [id, 'groups']),
  ...FR_TOOL_IDS.map((id) => [id, 'fractions']),
  ['word_problem', 'word']
]);
const SECTION_FIELDS = { place: ['tool', 'task'], sense: ['tool', 'task'], groups: ['tool', 'task'], fractions: ['tool', 'task'], word: ['storyType'] };
const NON_SECTION_KEYS = ['outcome', 'method', 'story', 'thing', 'show', 'try', 'practice'];
const isPlainObject = (v) => v && typeof v === 'object' && !Array.isArray(v);

export const normalizePlanEntry = (entry) => {
  if (!isPlainObject(entry)) return entry;
  const methodKey = typeof entry.method === 'string' ? entry.method.toLowerCase().replace(/[^a-z]/g, '') : '';
  let section = SECTION_ALIASES[methodKey];
  if (!section && typeof entry.tool === 'string' && (entry.method === undefined || entry.method === null || entry.method === entry.tool)) {
    section = SECTION_BY_TOOL.get(entry.tool);
  }
  if (!section) return entry;
  if (isPlainObject(entry[section]) && !entry.method) return entry;
  const fields = SECTION_FIELDS[section];
  const hasFields = (o) => isPlainObject(o) && fields.some((f) => o[f] !== undefined);
  let body = null;
  if (isPlainObject(entry[section])) body = entry[section];
  else {
    const nestedKey = ['params', 'item', 'numbers', 'details'].find((k) => hasFields(entry[k]));
    if (nestedKey) body = entry[nestedKey];
  }
  const copy = { ...entry };
  delete copy.method;
  if (!body) {
    body = {};
    for (const [k, v] of Object.entries(entry)) if (!NON_SECTION_KEYS.includes(k)) body[k] = v;
  }
  copy[section] = { ...body };
  return copy;
};

/**
 * Turn the AI's raw plan into engine items the app can play.
 * Returns { items, notEngine } — notEngine lists outcomes left to today's questions.
 */
export const validateEnginePlan = (raw, { outcomes, gradeNumber }) => {
  const allowed = new Set(methodsForGrade(gradeNumber).map((m) => m.id));
  const items = [];
  const covered = new Set();
  const rejected = [];
  const pools = {};
  const list = Array.isArray(raw?.items) ? raw.items : [];
  for (const rawEntry of list) {
    const entry = normalizePlanEntry(rawEntry);
    const idx = Number(entry?.outcome) - 1;
    if (!(idx >= 0 && idx < outcomes.length) || covered.has(idx)) continue;
    if (entry?.place && typeof entry.place === 'object' && !entry.method) {
      const place = placeValueItemsFor(entry.place, gradeNumber, idx);
      if (place.length) {
        const base = { outcomeIndex: idx, outcome: outcomes[idx], thing: '' };
        place.forEach((p, k) => items.push({ ...base, ...p, method: p.tool, id: `eng-${idx + 1}-${k === 0 ? 'show' : 'try-' + k}`, story: k === 0 ? cleanStory(entry.story) : undefined }));
        covered.add(idx);
      } else rejected.push({ outcome: idx + 1, reason: 'no place value item fits this grade' });
      continue;
    }
    if (entry?.sense && typeof entry.sense === 'object' && !entry.method) {
      const sense = numberSenseItemsFor(entry.sense, gradeNumber, idx);
      if (sense.length) {
        const base = { outcomeIndex: idx, outcome: outcomes[idx], thing: '' };
        sense.forEach((p, k) => items.push({ ...base, ...p, method: p.tool, id: `eng-${idx + 1}-${k === 0 ? 'show' : 'try-' + k}`, story: k === 0 ? cleanStory(entry.story) : undefined }));
        covered.add(idx);
      } else rejected.push({ outcome: idx + 1, reason: 'no number concept item fits this grade' });
      continue;
    }
    if (entry?.groups && typeof entry.groups === 'object' && !entry.method) {
      const groups = groupsItemsFor(entry.groups, gradeNumber, idx);
      if (groups.length) {
        const base = { outcomeIndex: idx, outcome: outcomes[idx], thing: '' };
        groups.forEach((p, k) => items.push({ ...base, ...p, method: p.tool, id: `eng-${idx + 1}-${k === 0 ? 'show' : 'try-' + k}`, story: k === 0 ? cleanStory(entry.story) : undefined }));
        covered.add(idx);
      } else rejected.push({ outcome: idx + 1, reason: 'no groups item fits this grade' });
      continue;
    }
    if (entry?.fractions && typeof entry.fractions === 'object' && !entry.method) {
      const fractions = fractionsItemsFor(entry.fractions, gradeNumber, idx, outcomes[idx]);
      if (fractions.length) {
        const base = { outcomeIndex: idx, outcome: outcomes[idx], thing: '' };
        fractions.forEach((p, k) => items.push({ ...base, ...p, method: p.tool, id: `eng-${idx + 1}-${k === 0 ? 'show' : 'try-' + k}`, story: k === 0 ? cleanStory(entry.story) : undefined }));
        covered.add(idx);
      } else rejected.push({ outcome: idx + 1, reason: 'no fractions item fits this grade' });
      continue;
    }
    if (entry?.word && typeof entry.word === 'object' && !entry.method) {
      const word = wordItemsFor(entry.word, gradeNumber, idx);
      if (word.length) {
        const base = { outcomeIndex: idx, outcome: outcomes[idx], method: WORD_ITEM_TOOL, tool: WORD_ITEM_TOOL, thing: '', numbers: { a: 0, b: 0 } };
        word.forEach((w, k) => items.push({ ...base, ...w, id: `eng-${idx + 1}-${k === 0 ? 'show' : 'try-' + k}`, story: k === 0 ? cleanStory(entry.story) : undefined }));
        covered.add(idx);
      } else rejected.push({ outcome: idx + 1, reason: 'no word item fits this grade' });
      continue;
    }
    if (!entry?.method) continue;
    const method = METHOD_BY_ID.get(entry.method);
    if (!method || !allowed.has(method.id)) {
      rejected.push({ outcome: idx + 1, reason: `unknown method ${entry.method}` });
      continue;
    }
    const thing = getEngineThing(entry.thing) && STORY_THINGS.includes(entry.thing) ? entry.thing : 'mango';
    const show = toNumbers(entry.show);
    if (!method.isValid(show, gradeNumber)) {
      rejected.push({ outcome: idx + 1, reason: `show numbers ${JSON.stringify(show)} don't fit ${method.id}` });
      continue;
    }
    const base = { outcomeIndex: idx, outcome: outcomes[idx], method: method.id, tool: method.tool, thing };
    items.push({ ...base, id: `eng-${idx + 1}-show`, mode: 'show', numbers: show, story: cleanStory(entry.story) });
    const seen = new Set([numbersKey(show)]);
    (Array.isArray(entry.try) ? entry.try : []).forEach((t, k) => {
      const n = toNumbers(t);
      const key = numbersKey(n);
      if (!method.isValid(n, gradeNumber) || seen.has(key) || k > 2) return;
      seen.add(key);
      items.push({ ...base, id: `eng-${idx + 1}-try-${k + 1}`, mode: 'try', numbers: n });
    });
    const sets = buildPracticePool(method, entry.practice, gradeNumber, idx, seen);
    if (sets.length) pools[String(idx)] = { outcomeIndex: idx, outcome: outcomes[idx], method: method.id, tool: method.tool, thing, sets };
    covered.add(idx);
  }
  const notEngine = outcomes.map((o, i) => ({ outcomeIndex: i, outcome: o })).filter((o) => !covered.has(o.outcomeIndex));
  return { items: extendWithCpa(items, gradeNumber), notEngine, rejected, pools };
};

/** One word item for a CPA step, or null when the engine cannot build it for this grade. */
const cpaWordItem = (first, step, storyType, grade, seed) => {
  const raw = { tool: WORD_ITEM_TOOL, storyType, ladderLevel: step.ladderLevel, grade, seed, mode: step.mode, representation: step.representation };
  if (!isValidWordItem(raw)) return null;
  return {
    outcomeIndex: first.outcomeIndex, outcome: first.outcome, method: WORD_ITEM_TOOL, tool: WORD_ITEM_TOOL, thing: '', numbers: { a: 0, b: 0 },
    ...raw, cpa: 'word'
  };
};

/** A fresh "On my own" item on the same tool and task as `last` (new seed, numbers chosen by the engine). Null when nothing fits. */
const topicAloneItem = (last, grade, seed) => {
  const section = SECTION_BY_TOOL.get(last.tool);
  const req = { tool: last.tool, task: last.task, grade, seed, mode: 'alone', ...(last.level !== undefined ? { level: last.level } : {}) };
  let made = null;
  if (section === 'place') made = planPlaceValueItem({ ...req, numbers: null }, grade);
  else if (section === 'sense') made = planNumberSenseItem(req, grade);
  else if (section === 'groups') made = planGroupsItem(req, grade);
  else if (section === 'fractions') made = planFractionsItem(req, grade);
  if (!made || made.tool !== last.tool) return null;
  return { outcomeIndex: last.outcomeIndex, outcome: last.outcome, thing: '', ...made, method: made.tool };
};

/**
 * Number the finished steps of one outcome: ids eng-<o>-show, eng-<o>-try-<k>, eng-<o>-alone-<k> (k from 1),
 * and a cpa field (concrete | pictorial | abstract | word) on each.
 */
const numberSteps = (steps, idx) => {
  let tries = 0;
  let alones = 0;
  return steps.map((it) => {
    const id = it.mode === 'show' ? `eng-${idx + 1}-show` : it.mode === 'alone' ? `eng-${idx + 1}-alone-${++alones}` : `eng-${idx + 1}-try-${++tries}`;
    const cpa = it.tool === WORD_ITEM_TOOL ? 'word' : toolRepresentation(it.tool);
    return { ...it, id, cpa };
  });
};

/**
 * Stretch each outcome's validated items into a CPA-Word sequence (see cpaSequence.js):
 * method outcomes get Show me, Let me try (tool), Let me try (word, concrete then pictorial), On my own (word, abstract, then a harder story);
 * topic outcomes keep their steps and add an On my own with the same tool plus one story when a story type fits;
 * word-only outcomes go concrete, pictorial, abstract, grade-level story. A step the engine cannot build is skipped.
 */
const extendWithCpa = (items, gradeNumber) => {
  const grade = Number(gradeNumber);
  const order = [];
  for (const it of items) if (!order.includes(it.outcomeIndex)) order.push(it.outcomeIndex);
  const out = [];
  for (const idx of order) {
    const mine = items.filter((it) => it.outcomeIndex === idx);
    const first = mine[0];
    const seed0 = 100 * (idx + 1) + 23;
    let steps = mine;
    if (first.tool === WORD_ITEM_TOOL) {
      const storyType = first.storyType;
      const built = WORD_ONLY_STEPS(grade).map((step, k) => ({ step, item: cpaWordItem(first, step, storyType, grade, first.seed + 10 + k) }));
      if (built[0].item) {
        steps = built.filter((b) => b.item).map((b) => b.item);
        steps[0] = { ...steps[0], story: first.story };
      }
    } else if (SECTION_BY_TOOL.has(first.tool)) {
      const last = mine[mine.length - 1];
      const alone = topicAloneItem(last, grade, (last.seed ?? seed0) + 10);
      steps = alone ? [...mine, alone] : [...mine];
      const storyType = storyTypeForTopic(last.tool, last.task);
      if (storyType) {
        const word = cpaWordItem(first, TOPIC_WORD_STEP(grade), storyType, grade, seed0 + 5);
        if (word) steps.push(word);
      }
    } else {
      const method = METHOD_BY_ID.get(first.method);
      const storyType = method ? storyTypeForOp(method.op) : null;
      const tools = mine.filter((it) => it.mode === 'show' || it.mode === 'try');
      const words = storyType ? METHOD_WORD_STEPS(grade).map((step, k) => cpaWordItem(first, step, storyType, grade, seed0 + k)).filter(Boolean) : [];
      if (words.length) steps = [tools.find((it) => it.mode === 'show'), tools.find((it) => it.mode === 'try'), ...words].filter(Boolean);
    }
    out.push(...numberSteps(steps, idx));
  }
  return out;
};

/**
 * Run the planning step for one lesson. Never throws: on any failure the lesson
 * is generated exactly as before (engine: null).
 */
export const planEngineItems = async (ctx, { title, outcomes }, { generateContent, extractJsonText, label = 'engine plan' }) => {
  if (!isEngineScope(ctx) || !outcomes?.length || methodsForGrade(ctx.gradeNumber).length === 0) return null;
  try {
    const { text } = await generateContent({
      prompt: buildEnginePlanPrompt(ctx, { title, outcomes }),
      maxTokens: 2000,
      label
    });
    const raw = JSON.parse(extractJsonText(text));
    const { items, notEngine, rejected, pools } = validateEnginePlan(raw, { outcomes, gradeNumber: ctx.gradeNumber });
    if (rejected.length) console.warn(`[engine] ${label}: rejected`, rejected);
    return { version: ENGINE_PLAN_VERSION, items, notEngine, pools, plannedAt: new Date().toISOString() };
  } catch (err) {
    console.warn(`[engine] ${label} skipped:`, err?.message || err);
    return null;
  }
};

/**
 * Word items: story problems the engine builds itself (engine/packs/maths/storyMaker.js).
 * The planner may ask for one as { tool: 'word_problem', storyType, ladderLevel, grade, seed, mode, representation }.
 * The catalog says which story types, ladder levels, modes and representations exist for each grade.
 */
export const WORD_ITEM_TOOL = 'word_problem';

/** What the planner can offer for word items in this grade, read from the catalog. */
export const wordProblemMenu = (gradeNumber) => {
  const g = Number(gradeNumber);
  const cat = registry.catalog();
  const fits = (x) => x.grades.includes(g);
  return {
    storyTypes: cat.storyTypes.filter(fits).map((t) => ({ id: t.id, label: t.label, unknownsByGrade: t.unknownsByGrade[g] })),
    ladderLevels: cat.ladderLevels.filter(fits).map((l) => ({ level: l.level, label: l.label })),
    modes: cat.modes.filter(fits).map((m) => m.id),
    representations: cat.representations.filter(fits).map((r) => r.id)
  };
};

/** Is this a word item the engine can build? Checks every field against the catalog. */
export const isValidWordItem = (item) => {
  if (!item || typeof item !== 'object' || item.tool !== WORD_ITEM_TOOL) return false;
  const g = item.grade;
  if (!Number.isInteger(g) || !Number.isInteger(item.ladderLevel) || !Number.isInteger(item.seed) || item.seed < 0) return false;
  const cat = registry.catalog();
  const type = cat.storyTypes.find((t) => t.id === item.storyType);
  const level = cat.ladderLevels.find((l) => l.level === item.ladderLevel);
  return Boolean(
    type && type.grades.includes(g) &&
    level && level.grades.includes(g) &&
    cat.modes.some((m) => m.id === item.mode && m.grades.includes(g)) &&
    cat.representations.some((r) => r.id === item.representation && r.grades.includes(g))
  );
};

/** Keep a valid word item as it is; otherwise fall back to a safe first-rung item for the grade (never throws). */
export const planWordItem = (raw, gradeNumber) => {
  const grade = Number(gradeNumber);
  if (isValidWordItem(raw)) return { ...raw };
  const first = registry.catalog().storyTypes.find((t) => t.grades.includes(grade));
  if (!first) return null;
  const seed = Number.isInteger(raw?.seed) && raw.seed >= 0 ? raw.seed : 1;
  return { tool: WORD_ITEM_TOOL, storyType: first.id, ladderLevel: 3, grade, seed, mode: 'show', representation: 'pictorial' };
};

/** Prompt text that offers word problems, read from the catalog for this grade. */
const wordProblemPrompt = (gradeNumber) => {
  const m = wordProblemMenu(gradeNumber);
  if (!m.storyTypes.length) return '';
  const types = m.storyTypes.map((t) => `"${t.id}" (${t.label}; asks for: ${t.unknownsByGrade.join(', ')})`).join('; ');
  const levels = m.ladderLevels.map((l) => `${l.level} = ${l.label}`).join('; ');
  return `The engine can also write WORD PROBLEMS (story sums) by itself, with the numbers, names and answers. Use one when an outcome is about solving a story or word problem. Instead of "method", give "word": {"storyType", "ladderLevel", "representation"} and no numbers.
- storyType: ${types}
- ladderLevel (how much reading): ${levels}. Start low for new ideas: Grade 1 levels 2 to 3, Grade 2 levels 3 to 4, Grade 3 levels 3 to 5.
- representation: ${m.representations.join(', ')}.`;
};

/**
 * A word entry from the AI plan becomes a worked example plus two tries (different seeds).
 * A bad entry falls back to a safe item for the grade (planWordItem). Returns [] if the grade has no word items.
 */
const wordItemsFor = (word, gradeNumber, idx) => {
  const grade = Number(gradeNumber);
  const baseSeed = 100 * (idx + 1) + 7;
  const make = (mode, k) =>
    planWordItem(
      { tool: WORD_ITEM_TOOL, storyType: word.storyType, ladderLevel: word.ladderLevel, grade, seed: baseSeed + k, mode, representation: word.representation },
      grade
    );
  const first = make('show', 0);
  if (!first) return [];
  // the tries keep what the first item settled on (after any fallback)
  const tries = [1, 2].map((k) => ({ ...first, mode: 'try', seed: baseSeed + k }));
  return [first, ...tries];
};

/**
 * Place value items: the engine builds the number tasks itself (engine/packs/maths/placeValue).
 * The planner may ask for one as { tool: 'bundles' | 'base_ten' | 'place_value_chart' | 'hundred_chart' | 'column_board', task, numbers: { a, b? }, grade, mode }.
 * a is the number to build, read, trade, write in expanded form, find or start from; for the tasks that take two numbers
 * (compare, chart_add, chart_subtract, column_add, column_subtract) a and b are the two numbers.
 * The catalog says which tools and tasks exist for each grade.
 */
export const PLACE_VALUE_TOOLS = PLACE_VALUE_TOOL_IDS;

/** What the planner can offer for place value in this grade, read from the catalog. */
export const placeValueMenu = (gradeNumber) => {
  const g = Number(gradeNumber);
  const cat = registry.catalog();
  return {
    tools: cat.tools
      .filter((t) => PLACE_VALUE_TOOL_IDS.includes(t.id) && t.grades.includes(g))
      .map((t) => ({ id: t.id, label: t.label, tasks: (t.tasks || []).filter((k) => k.grades.includes(g)).map((k) => k.id), levels: (t.ladder || []).map((l) => l.level) })),
    modes: cat.modes.filter((m) => m.grades.includes(g)).map((m) => m.id)
  };
};

/** Normal shape of a place value item: numbers always { a, b } (b is 0 unless the task takes two numbers). */
const normalizePlaceValue = (raw) => ({
  tool: raw.tool,
  task: raw.task,
  numbers: { a: raw.numbers.a, b: isTwoNumberTask(raw.task) ? raw.numbers.b : 0 },
  grade: raw.grade,
  mode: raw.mode,
  seed: Number.isInteger(raw.seed) && raw.seed >= 0 ? raw.seed : 1
});

/**
 * Keep a valid place value item as it is; otherwise fall back to a safe item for the grade: the tool asked for
 * (or the first tool, when the grade does not have it) with its first task, and numbers made for the grade. Never throws; null for grades with none.
 */
export const planPlaceValueItem = (raw, gradeNumber) => {
  const grade = Number(gradeNumber);
  const seed = Number.isInteger(raw?.seed) && raw.seed >= 0 ? raw.seed : 1;
  if (isValidPlaceValueItem({ ...raw, grade, seed })) return normalizePlaceValue({ ...raw, grade, seed });
  const tool = PLACE_VALUE_TOOL_IDS.includes(raw?.tool) && TOOL_GRADES[raw.tool].includes(grade) ? raw.tool : PLACE_VALUE_TOOL_IDS[0];
  const task = toolOffers(tool, raw?.task, grade) ? raw.task : TOOL_TASKS[tool][0];
  const mode = ['show', 'try', 'alone'].includes(raw?.mode) ? raw.mode : 'show';
  const made = makePlaceValueItem({ tool, task, grade, seed, mode });
  return made ? normalizePlaceValue(made) : null;
};

/** A place value entry from the AI plan becomes a worked example plus two tries (different seeds and numbers). */
const placeValueItemsFor = (place, gradeNumber, idx) => {
  const grade = Number(gradeNumber);
  const baseSeed = 100 * (idx + 1) + 11;
  const first = planPlaceValueItem({ tool: place.tool, task: place.task, numbers: place.numbers, grade, seed: baseSeed, mode: 'show' }, grade);
  if (!first) return [];
  const tries = [1, 2].map((k) => planPlaceValueItem({ tool: first.tool, task: first.task, grade, seed: baseSeed + k, mode: 'try', numbers: null }, grade));
  return [first, ...tries.filter(Boolean)];
};

/** Prompt text that offers the place value tools, read from the catalog for this grade. */
const placeValuePrompt = (gradeNumber) => {
  const m = placeValueMenu(gradeNumber);
  if (!m.tools.length) return '';
  const tools = m.tools.map((t) => `"${t.id}" (${t.label}; tasks: ${t.tasks.map((k) => `${k} = ${TASK_LABELS[k].label.toLowerCase()}`).join(', ')})`).join('; ');
  return `The engine can also teach PLACE VALUE with its own tools. Use one when an outcome is about tens and ones, hundreds, reading or building numbers, trading, comparing numbers, finding and moving on the hundred chart, or adding and taking away in columns (carrying and untying). Instead of "method", give "place": {"tool", "task"} and optionally "numbers": {"a", "b"} (b only for the tasks that take two numbers: compare, chart_add, chart_subtract, column_add, column_subtract). Leave the numbers out to let the engine choose numbers that fit the grade.
- tool and task: ${tools}.`;
};

/**
 * Number concept items (number sense): the engine builds these itself (engine/packs/maths/numberSense).
 * The planner may ask for one as { tool, task, n?, b?, flip? } under "sense"; the engine fills in grade, mode and seed.
 * n is the main number (dots or things, whole of a bond, first set, line length, number a word says, step of a pattern),
 * b is the second set (compare tasks) or the position asked for (ordinals). Leave them out to let the engine choose.
 */
export const NUMBER_SENSE_TOOLS = NS_TOOL_IDS;

/** What the planner can offer for number concept items in this grade, read from the catalog. */
export const numberSenseMenu = (gradeNumber) => {
  const g = Number(gradeNumber);
  const cat = registry.catalog();
  return {
    tools: cat.tools
      .filter((t) => NS_TOOL_IDS.includes(t.id) && t.grades.includes(g))
      .map((t) => ({ id: t.id, label: t.label, tasks: (t.tasks || []).filter((k) => k.grades.includes(g)).map((k) => k.id), levels: (t.ladder || []).map((l) => l.level) })),
    modes: cat.modes.filter((m) => m.grades.includes(g)).map((m) => m.id)
  };
};

/** Normal shape of a number concept item: only the fields the engine uses. */
const normalizeNs = (raw) => ({
  tool: raw.tool,
  task: raw.task,
  grade: raw.grade,
  mode: raw.mode,
  seed: raw.seed,
  ...(raw.level !== undefined ? { level: raw.level } : {}),
  ...(raw.n !== undefined ? { n: raw.n } : {}),
  ...(raw.b !== undefined ? { b: raw.b } : {}),
  ...(raw.flip !== undefined ? { flip: raw.flip } : {})
});

/**
 * Keep a valid number concept item as it is; otherwise fall back to a safe item for the grade: the tool asked for
 * (or the first tool) with its first task unless the asked task is offered, and numbers the engine chooses for the grade.
 * Never throws; null when nothing fits.
 */
export const planNumberSenseItem = (raw, gradeNumber) => {
  const grade = Number(gradeNumber);
  const seed = Number.isInteger(raw?.seed) && raw.seed >= 0 ? raw.seed : 1;
  const mode = ['show', 'try', 'alone'].includes(raw?.mode) ? raw.mode : 'show';
  const candidate = { ...raw, grade, seed, mode };
  if (isValidNsItem(candidate)) return normalizeNs(candidate);
  const tool = NS_TOOL_IDS.includes(raw?.tool) && NS_TOOL_GRADES[raw.tool].includes(grade) ? raw.tool : NS_TOOL_IDS.find((id) => NS_TOOL_GRADES[id].includes(grade));
  if (!tool) return null;
  const task = nsOffers(tool, raw?.task, grade) ? raw.task : NS_TOOL_TASKS[tool][0];
  const made = makeNsItem({ tool, task, grade, seed, mode });
  return made ? normalizeNs(made) : null;
};

/** A number concept entry from the AI plan becomes a worked example plus two tries (different seeds and numbers). */
const numberSenseItemsFor = (sense, gradeNumber, idx) => {
  const grade = Number(gradeNumber);
  const baseSeed = 100 * (idx + 1) + 13;
  const first = planNumberSenseItem({ tool: sense.tool, task: sense.task, n: sense.n ?? sense.numbers?.n, b: sense.b ?? sense.numbers?.b, flip: sense.flip, grade, seed: baseSeed, mode: 'show' }, grade);
  if (!first) return [];
  const tries = [1, 2].map((k) => planNumberSenseItem({ tool: first.tool, task: first.task, grade, seed: baseSeed + k, mode: 'try' }, grade));
  return [first, ...tries.filter(Boolean)];
};

/** Prompt text that offers the number concept tools, read from the catalog for this grade. */
const numberSensePrompt = (gradeNumber) => {
  const m = numberSenseMenu(gradeNumber);
  if (!m.tools.length) return '';
  const tools = m.tools.map((t) => `"${t.id}" (${t.label}; tasks: ${t.tasks.map((k) => `${k} = ${NS_TASK_LABELS[k].label.toLowerCase()}`).join(', ')})`).join('; ');
  return `The engine can also teach NUMBER CONCEPTS with its own tools. Use one when an outcome is about seeing how many, counting, comparing sets, number bonds, sorting, patterns, positions or number words. Instead of "method", give "sense": {"tool", "task"} and leave the numbers out so the engine chooses numbers that fit the grade.
- quick_looks: seeing how many at a glance (subitising) without counting, with dice patterns, a ten frame or scattered dots.
- counting: touching each thing once, and "the last number tells how many".
- compare_sets: more, fewer or the same, by matching up or counting.
- number_bonds: parts that make a whole, bonds of 5 and 10 (and to 20 at the end of Grade 1), missing parts and all the ways.
- sorting: sorting things by a rule and naming the rule, finding the odd one out.
- patterns: AB, ABB and ABC patterns, growing patterns and number patterns (counting by 2, 5, 10).
- ordinals: first, second, third and so on up to 20th, with who is where in a line.
- number_words: reading and matching number words with numerals and things (fourteen = four + teen).
- tool and task: ${tools}.`;
};

/**
 * Groups items (equal groups and early multiplication): the engine builds these itself (engine/packs/maths/groups).
 * The planner may ask for one as { tool, task, n?, b? } under "groups"; the engine fills in grade, mode and seed.
 * n is the number of groups, rows, hops or bundles of ten; b is how many in each group or row, or the size of a hop.
 * Leave them out to let the engine choose. Grade 1 has no multiplication or division (only equal or not, making groups equal and skip counting).
 * Division tools (sharing_plates, share_or_group, repeated_subtraction, fact_family, divide_ways) start in Grade 2 and only divide exactly.
 */
export const GROUPS_TOOLS = GP_TOOL_IDS;

/** What the planner can offer for groups items in this grade, read from the catalog. */
export const groupsMenu = (gradeNumber) => {
  const g = Number(gradeNumber);
  const cat = registry.catalog();
  return {
    tools: cat.tools
      .filter((t) => GP_TOOL_IDS.includes(t.id) && t.grades.includes(g))
      .map((t) => ({ id: t.id, label: t.label, tasks: (t.tasks || []).filter((k) => k.grades.includes(g)).map((k) => k.id), levels: (t.ladder || []).map((l) => l.level) })),
    modes: cat.modes.filter((m) => m.grades.includes(g)).map((m) => m.id)
  };
};

/** Normal shape of a groups item: only the fields the engine uses. */
const normalizeGp = (raw) => ({
  tool: raw.tool,
  task: raw.task,
  grade: raw.grade,
  mode: raw.mode,
  seed: raw.seed,
  ...(raw.level !== undefined ? { level: raw.level } : {}),
  ...(raw.n !== undefined ? { n: raw.n } : {}),
  ...(raw.b !== undefined ? { b: raw.b } : {})
});

/**
 * Keep a valid groups item as it is; otherwise fall back to a safe item for the grade: the tool asked for (or the first
 * tool the grade has) with the task asked for if the grade offers it, else the tool's first task the grade offers, and
 * numbers the engine chooses for the grade. Never throws; null when nothing fits.
 */
export const planGroupsItem = (raw, gradeNumber) => {
  const grade = Number(gradeNumber);
  const seed = Number.isInteger(raw?.seed) && raw.seed >= 0 ? raw.seed : 1;
  const mode = ['show', 'try', 'alone'].includes(raw?.mode) ? raw.mode : 'show';
  const candidate = { ...raw, grade, seed, mode };
  if (isValidGpItem(candidate)) return normalizeGp(candidate);
  const tool = GP_TOOL_IDS.includes(raw?.tool) && GP_TOOL_GRADES[raw.tool].includes(grade) ? raw.tool : GP_TOOL_IDS.find((id) => GP_TOOL_GRADES[id].includes(grade));
  if (!tool) return null;
  const task = gpOffers(tool, raw?.task, grade) ? raw.task : GP_TOOL_TASKS[tool].find((k) => gpOffers(tool, k, grade));
  if (!task) return null;
  const made = makeGpItem({ tool, task, grade, seed, mode });
  return made ? normalizeGp(made) : null;
};

/** A groups entry from the AI plan becomes a worked example plus two tries (different seeds and numbers). */
const groupsItemsFor = (groups, gradeNumber, idx) => {
  const grade = Number(gradeNumber);
  const baseSeed = 100 * (idx + 1) + 17;
  const first = planGroupsItem({ tool: groups.tool, task: groups.task, n: groups.n ?? groups.numbers?.n, b: groups.b ?? groups.numbers?.b, grade, seed: baseSeed, mode: 'show' }, grade);
  if (!first) return [];
  const tries = [1, 2].map((k) => planGroupsItem({ tool: first.tool, task: first.task, grade, seed: baseSeed + k, mode: 'try' }, grade));
  return [first, ...tries.filter(Boolean)];
};

/** Prompt text that offers the groups tools, read from the catalog for this grade. */
const groupsPrompt = (gradeNumber) => {
  const m = groupsMenu(gradeNumber);
  if (!m.tools.length) return '';
  const tools = m.tools.map((t) => `"${t.id}" (${t.label}; tasks: ${t.tasks.map((k) => `${k} = ${GP_TASK_LABELS[k].label.toLowerCase()}`).join(', ')})`).join('; ');
  const times = Number(gradeNumber) === 1 ? ' Grade 1 has no multiplication and no division: only whether groups are equal, making groups equal and skip counting by 2, 5 and 10.' : '';
  return `The engine can also teach EQUAL GROUPS, early multiplication and early division with its own tools. Use one when an outcome is about equal groups, groups of, arrays, repeated addition, skip counting, times ten, sharing equally, grouping, repeated subtraction or the link between multiplication and division. Instead of "method", give "groups": {"tool", "task"} and leave the numbers out so the engine chooses numbers that fit the grade.${times}
- equal_groups: are the groups equal, making groups equal by moving things, and groups of (3 groups of 4, altogether).
- arrays: rows and columns, reading 3 rows of 5, and turning an array (3 x 5 = 5 x 3).
- skip_line: hops of the same size on a number line: skip counting, repeated addition and times.
- times_ten: bundles of ten sticks, n tens is n x 10.
- sharing_plates: share things onto plates (12 shared among 3 is 4 each), one at a time or by groups; written 12 ÷ 3 = 4 (Grades 2 and 3; exact, no remainders).
- share_or_group: read a story and decide sharing (we know how many groups) or grouping (we know how many in each group), then model it with plates or bags.
- repeated_subtraction: hops back on a number line, 12 - 3 - 3 - 3 - 3 = 0, four hops, so 12 ÷ 3 = 4.
- fact_family: one array or set of equal groups gives 3 x 4, 4 x 3, 12 ÷ 3 and 12 ÷ 4.
- divide_ways: one collection shared into equal groups, shown three ways: say it, write it with number tiles (12 ÷ 3 = 4) and a bar model.
- tool and task: ${tools}.`;
};
/**
 * Fractions items (halves, quarters and eighths): the engine builds these itself (engine/packs/maths/fractions).
 * The planner may ask for one as { tool, task, n?, b? } under "fractions"; the engine fills in grade, mode and seed.
 * Fair shares: n is the number of equal parts (2, 4 or 8). Fraction of a group: b is how many in each group. Compare: n and b are the two parts counts.
 * Leave them out to let the engine choose. Grade 1 has no fractions in the seed, so no fractions item is offered there.
 * Grade 2: halves and quarters of a whole. Grade 3: halves, quarters and eighths of a whole and of a group, and comparing unit fractions.
 */
export const FRACTIONS_TOOLS = FR_TOOL_IDS;

/** What the planner can offer for fractions items in this grade, read from the catalog. */
export const fractionsMenu = (gradeNumber) => {
  const g = Number(gradeNumber);
  const cat = registry.catalog();
  return {
    tools: cat.tools
      .filter((t) => FR_TOOL_IDS.includes(t.id) && t.grades.includes(g))
      .map((t) => ({ id: t.id, label: t.label, tasks: (t.tasks || []).filter((k) => k.grades.includes(g)).map((k) => k.id), levels: (t.ladder || []).map((l) => l.level) })),
    modes: cat.modes.filter((m) => m.grades.includes(g)).map((m) => m.id)
  };
};

/** Normal shape of a fractions item: only the fields the engine uses. */
const normalizeFr = (raw) => ({
  tool: raw.tool,
  task: raw.task,
  grade: raw.grade,
  mode: raw.mode,
  seed: raw.seed,
  ...(raw.level !== undefined ? { level: raw.level } : {}),
  ...(raw.n !== undefined ? { n: raw.n } : {}),
  ...(raw.b !== undefined ? { b: raw.b } : {})
});

/**
 * Keep a valid fractions item as it is; otherwise fall back to a safe item for the grade: the tool asked for (or the first
 * tool the grade has) with the task asked for if the grade offers it, else the tool's first task the grade offers, and
 * numbers the engine chooses for the grade. Never throws; null when nothing fits (Grade 1 has no fractions).
 */
export const planFractionsItem = (raw, gradeNumber) => {
  const grade = Number(gradeNumber);
  const seed = Number.isInteger(raw?.seed) && raw.seed >= 0 ? raw.seed : 1;
  const mode = ['show', 'try', 'alone'].includes(raw?.mode) ? raw.mode : 'show';
  const candidate = { ...raw, grade, seed, mode };
  if (isValidFrItem(candidate)) return normalizeFr(candidate);
  const tool = FR_TOOL_IDS.includes(raw?.tool) && FR_TOOL_GRADES[raw.tool].includes(grade) ? raw.tool : FR_TOOL_IDS.find((id) => FR_TOOL_GRADES[id].includes(grade));
  if (!tool) return null;
  const task = frOffers(tool, raw?.task, grade) ? raw.task : FR_TOOL_TASKS[tool].find((k) => frOffers(tool, k, grade));
  if (!task) return null;
  const made = makeFrItem({ tool, task, grade, seed, mode });
  return made ? normalizeFr(made) : null;
};

/** Which unit fractions the outcome text names, lowest denominator first: [2, 4, 8] for halves, quarters, eighths. */
export const fractionsNamedInOutcome = (text) => {
  const t = String(text || '').toLowerCase();
  const out = [];
  if (/\b(half|halves)\b|(^|[^\d/])1\s*\/\s*2(?!\d)/.test(t)) out.push(2);
  if (/\b(quarters?|fourths?)\b|(^|[^\d/])1\s*\/\s*4(?!\d)/.test(t)) out.push(4);
  if (/\b(eighths?)\b|(^|[^\d/])1\s*\/\s*8(?!\d)/.test(t)) out.push(8);
  return out;
};

const GROUP_TASK_BY_PARTS = { 2: 'group_half', 4: 'group_quarter', 8: 'group_eighth' };
const FAIR_LEVEL_BY_PARTS = { 2: 0, 4: 1, 8: 2 };

/**
 * When the outcome names two or more of half / quarter / eighth and the plan uses fraction_of_group or fair_shares,
 * the items cover them: the worked example is the first named fraction, then one try for each remaining named fraction,
 * then one more try of the last when that makes fewer than two tries. Returns null when this does not apply (keep the usual items).
 */
export const fractionsLadderItems = (tool, outcomeText, grade, baseSeed, firstTask) => {
  if (tool !== 'fraction_of_group' && tool !== 'fair_shares') return null;
  const named = fractionsNamedInOutcome(outcomeText).filter((d) => (tool === 'fraction_of_group' ? frOffers(tool, GROUP_TASK_BY_PARTS[d], grade) : d !== 8 || grade >= 3));
  if (named.length < 2) return null;
  const order = [named[0], ...named.slice(1)];
  if (order.length < 3) order.push(order[order.length - 1]);
  const items = [];
  for (let k = 0; k < order.length; k++) {
    const d = order[k];
    const request = tool === 'fraction_of_group'
      ? { tool, task: GROUP_TASK_BY_PARTS[d], grade, seed: baseSeed + k, mode: k === 0 ? 'show' : 'try' }
      : { tool, task: firstTask, level: FAIR_LEVEL_BY_PARTS[d], grade, seed: baseSeed + k, mode: k === 0 ? 'show' : 'try' };
    const made = makeFrItem(request);
    if (!made || !isValidFrItem(made)) return null;
    items.push(normalizeFr(made));
  }
  return items;
};

/** A fractions entry from the AI plan becomes a worked example plus two tries (different seeds and numbers). */
const fractionsItemsFor = (fractions, gradeNumber, idx, outcomeText) => {
  const grade = Number(gradeNumber);
  const baseSeed = 100 * (idx + 1) + 19;
  const first = planFractionsItem({ tool: fractions.tool, task: fractions.task, n: fractions.n ?? fractions.numbers?.n, b: fractions.b ?? fractions.numbers?.b, grade, seed: baseSeed, mode: 'show' }, grade);
  if (!first) return [];
  const ladder = fractionsLadderItems(first.tool, outcomeText, grade, baseSeed, first.task);
  if (ladder) return ladder;
  const tries = [1, 2].map((k) => planFractionsItem({ tool: first.tool, task: first.task, grade, seed: baseSeed + k, mode: 'try' }, grade));
  return [first, ...tries.filter(Boolean)];
};

/** Prompt text that offers the fractions tools, read from the catalog for this grade (nothing in Grade 1). */
const fractionsPrompt = (gradeNumber) => {
  const m = fractionsMenu(gradeNumber);
  if (!m.tools.length) return '';
  const tools = m.tools.map((t) => `"${t.id}" (${t.label}; tasks: ${t.tasks.map((k) => `${k} = ${FR_TASK_LABELS[k].label.toLowerCase()}`).join(', ')})`).join('; ');
  const band = Number(gradeNumber) === 2 ? ' Grade 2 has halves and quarters of a whole only.' : ' Grade 3 has halves, quarters and eighths of a whole and of a group, and comparing unit fractions.';
  const g2 = Number(gradeNumber) === 2;
  const LINES = {
    fair_shares: g2 ? '- fair_shares: cut a chapati, orange or bar into equal parts, shade one part, name it (one half, one quarter) and write it (1/2, 1/4).' : '- fair_shares: cut a chapati, orange or bar into equal parts, shade one part, name it (one half, one quarter, one eighth) and write it (1/2, 1/4, 1/8).',
    is_it_a_half: '- is_it_a_half: two cuts side by side, decide which has equal parts and why the other one is not a half or a quarter (the parts are not the same size).',
    fraction_of_group: '- fraction_of_group: half of 8 mangoes, a quarter of 12 sweets: share the group into equal groups; one group is the answer (Grade 3).',
    fraction_strips: g2 ? '- fraction_strips: strips of halves and quarters lined up: 2 quarters are as long as 1 half.' : '- fraction_strips: strips of halves, quarters and eighths lined up: 2 quarters are as long as 1 half.',
    compare_fractions: '- compare_fractions: which is more, one half or one quarter of the same whole: more parts means smaller parts (Grade 3).'
  };
  const lines = m.tools.map((t) => LINES[t.id]).join('\n');
  return `The engine can also teach FRACTIONS (unit fractions) with its own tools. Use one when an outcome is about ${g2 ? 'halves or quarters' : 'halves, quarters or eighths'}, equal parts, a fraction of a whole or of a group, fraction strips or comparing fractions. Instead of "method", give "fractions": {"tool", "task"} and leave the numbers out so the engine chooses numbers that fit the grade.${band}
${lines}
- tool and task: ${tools}.`;
};
