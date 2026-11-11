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
import * as jumpBackToTen from './methods/jumpBackToTen.js';
import { ENGINE_THINGS, getEngineThing } from './catalog.js';

export const ENGINE_PLAN_VERSION = 1;

/** Methods the engine can play, with what the AI needs to choose and fill them. */
export const ENGINE_METHODS = [
  {
    id: jumpBackToTen.METHOD_ID,
    tool: 'number_line',
    grades: [1, 2, 3],
    teaches: 'Subtracting a single-digit number that crosses a ten, by jumping back to the ten first on a number line (e.g. 34 − 8: back 4 to 30, then 4 more to 26).',
    numbersRule: 'a is a 2-digit number not ending in 0; b is a single digit (2–9) bigger than the ones digit of a.',
    example: { a: 34, b: 8 },
    validate: jumpBackToTen.isValid
  }
];

const METHOD_BY_ID = new Map(ENGINE_METHODS.map((m) => [m.id, m]));

/** Largest starting number per grade (Grade 1 works within 20). */
const GRADE_MAX = { 1: 20, 2: 99, 3: 99 };
export const fitsGrade = (n, gradeNumber) => n.a <= (GRADE_MAX[Number(gradeNumber)] ?? 99);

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

export const methodsForGrade = (gradeNumber) => ENGINE_METHODS.filter((m) => m.grades.includes(Number(gradeNumber)));

export const buildEnginePlanPrompt = (ctx, { title, outcomes }) => {
  const methods = methodsForGrade(ctx.gradeNumber);
  const menu = methods
    .map((m) => `- id "${m.id}" (tool: ${m.tool}): ${m.teaches}\n  Numbers rule: ${m.numbersRule}\n  Example numbers: ${JSON.stringify(m.example)}`)
    .join('\n');
  const outcomeList = outcomes.map((o, i) => `${i + 1}. ${o}`).join('\n');
  return `You plan interactive items for a Kenyan CBC Grade ${ctx.grade} maths lesson.
Lesson: "${title}" (${ctx.strand?.name} → ${ctx.subStrand?.name})

Learning outcomes:
${outcomeList}

The teaching engine can play ONLY these methods:
${menu}

Things you may use in stories (ids): ${STORY_THINGS.join(', ')}

For EACH outcome, decide if one engine method teaches it well.
- If yes: give the method id, a thing id that fits the story, a one-line story for a Kenyan child (max 14 words, Kenyan names and places, plain English), "show" numbers for the worked example, and 2 different "try" number sets.
- If no method fits, use "method": null. Do not force a method that doesn't match the outcome.
- The JSON below only shows the format. Choose your OWN numbers, names, places and things; do not reuse 34, 8, 52, 7, 43, 6, Wanjiru or mango from it.
- Numbers MUST follow the method's numbers rule.${Number(ctx.gradeNumber) === 1 ? '\n- Grade 1: keep every number at 20 or below.' : ''}

Reply with JSON only:
{"items":[{"outcome":1,"method":"jump_back_to_ten","thing":"mango","story":"Wanjiru has 34 mangoes. She sells 8 at the market.","show":{"a":34,"b":8},"try":[{"a":52,"b":7},{"a":43,"b":6}]},{"outcome":2,"method":null}]}`;
};

const cleanStory = (s) =>
  typeof s === 'string' ? s.replace(/\s+/g, ' ').trim().slice(0, 140) : '';

const toNumbers = (n) => ({ a: Number(n?.a), b: Number(n?.b) });

/**
 * Turn the AI's raw plan into engine items the app can play.
 * Returns { items, notEngine } — notEngine lists outcomes left to today's questions.
 */
export const validateEnginePlan = (raw, { outcomes, gradeNumber }) => {
  const allowed = new Set(methodsForGrade(gradeNumber).map((m) => m.id));
  const items = [];
  const covered = new Set();
  const rejected = [];
  const list = Array.isArray(raw?.items) ? raw.items : [];
  for (const entry of list) {
    const idx = Number(entry?.outcome) - 1;
    if (!(idx >= 0 && idx < outcomes.length) || covered.has(idx)) continue;
    if (!entry?.method) continue;
    const method = METHOD_BY_ID.get(entry.method);
    if (!method || !allowed.has(method.id)) {
      rejected.push({ outcome: idx + 1, reason: `unknown method ${entry.method}` });
      continue;
    }
    const thing = getEngineThing(entry.thing) && STORY_THINGS.includes(entry.thing) ? entry.thing : 'mango';
    const show = toNumbers(entry.show);
    if (!method.validate(show) || !fitsGrade(show, gradeNumber)) {
      rejected.push({ outcome: idx + 1, reason: `show numbers ${show.a} − ${show.b} don't fit` });
      continue;
    }
    const base = { outcomeIndex: idx, outcome: outcomes[idx], method: method.id, tool: method.tool, thing };
    items.push({ ...base, id: `eng-${idx + 1}-show`, mode: 'show', numbers: show, story: cleanStory(entry.story) });
    const seen = new Set([`${show.a}-${show.b}`]);
    (Array.isArray(entry.try) ? entry.try : []).forEach((t, k) => {
      const n = toNumbers(t);
      const key = `${n.a}-${n.b}`;
      if (!method.validate(n) || !fitsGrade(n, gradeNumber) || seen.has(key) || k > 2) return;
      seen.add(key);
      items.push({ ...base, id: `eng-${idx + 1}-try-${k + 1}`, mode: 'try', numbers: n });
    });
    covered.add(idx);
  }
  const notEngine = outcomes.map((o, i) => ({ outcomeIndex: i, outcome: o })).filter((o) => !covered.has(o.outcomeIndex));
  return { items, notEngine, rejected };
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
      maxTokens: 900,
      label
    });
    const raw = JSON.parse(extractJsonText(text));
    const { items, notEngine, rejected } = validateEnginePlan(raw, { outcomes, gradeNumber: ctx.gradeNumber });
    if (rejected.length) console.warn(`[engine] ${label}: rejected`, rejected);
    return { version: ENGINE_PLAN_VERSION, items, notEngine, plannedAt: new Date().toISOString() };
  } catch (err) {
    console.warn(`[engine] ${label} skipped:`, err?.message || err);
    return null;
  }
};
