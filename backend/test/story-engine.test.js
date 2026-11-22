import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { registry } from '../engine/packs/index.js';
import { makeStory as serverMake, storyBand, allowedUnknowns } from '../engine/packs/maths/storyMaker.js';
import { MATHS_STORY_TYPES } from '../engine/packs/maths/storyTypes.js';
import { WORD_BANK_BY_ID } from '../engine/packs/maths/wordBank.js';
import { storyDecision } from '../engine/packs/maths/decisions.js';
import * as storyContentModule from '../engine/packs/maths/storyContent.js';
const { STORY_NAMES, STORY_SETTINGS, STORY_THINGS } = storyContentModule;
import { ENGINE_THINGS } from '../engine/catalog.js';
import { hintLevelFor } from '../engine/core/types.js';
import { isValidWordItem, planWordItem, wordProblemMenu } from '../engine/planner.js';

const here = dirname(fileURLToPath(import.meta.url));
const appRoot = join(here, '../../frontend/src/engine');

// Compile the app's TypeScript (core + maths pack + methods) so the server copy can be compared with it.
const APP_FILES = [
  'core/modes', 'core/random', 'core/types', 'core/ladder', 'core/registry',
  'core/decision', 'core/mistakes', 'core/toolLadder', 'core/contrast', 'core/pattern',
  'packs/maths/decisions', 'packs/maths/whyDecisions', 'packs/maths/toolLadders', 'packs/maths/contrast',
  'methods/jumpBackToTen', 'methods/index',
  'packs/maths/storyContent', 'packs/maths/wordBank', 'packs/maths/routine', 'packs/maths/storyTypes',
  'packs/maths/storyMaker',
  'packs/maths/placeValue/numbers', 'packs/maths/placeValue/logic', 'packs/maths/placeValue/decisions', 'packs/maths/placeValue/chart', 'packs/maths/placeValue/column', 'packs/maths/placeValue/items',
  'packs/maths/openLine',
  'packs/maths/numberSense/shared', 'packs/maths/numberSense/quickLooks', 'packs/maths/numberSense/counting', 'packs/maths/numberSense/compareSets', 'packs/maths/numberSense/bonds', 'packs/maths/numberSense/sorting', 'packs/maths/numberSense/patterns', 'packs/maths/numberSense/ordinals', 'packs/maths/numberSense/words', 'packs/maths/numberSense/guessRule', 'packs/maths/numberSense/items',
  'packs/maths/groups/shared', 'packs/maths/groups/equalGroups', 'packs/maths/groups/arrays', 'packs/maths/groups/skipLine', 'packs/maths/groups/timesTen', 'packs/maths/groups/sharePlates', 'packs/maths/groups/shareOrGroup', 'packs/maths/groups/backHops', 'packs/maths/groups/factFamily', 'packs/maths/groups/divideWays', 'packs/maths/groups/items',
  'packs/maths/fractions/shared', 'packs/maths/fractions/fairShares', 'packs/maths/fractions/isItAHalf', 'packs/maths/fractions/fractionOfGroup', 'packs/maths/fractions/strips', 'packs/maths/fractions/compare', 'packs/maths/fractions/items',
  'packs/maths/index', 'packs/index'
];
let dir;
let app = null;
let appMake = null;

before(async () => {
  let ts;
  try {
    ts = (await import(pathToFileURL(join(here, '../../frontend/node_modules/typescript/lib/typescript.js')).href)).default;
  } catch {
    return; // typescript is not installed: app-vs-server tests skip
  }
  dir = mkdtempSync(join(tmpdir(), 'story-mirror-'));
  for (const f of APP_FILES) {
    const src = readFileSync(join(appRoot, `${f}.ts`), 'utf8');
    let out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText;
    out = out.replace(/(from\s+)'(\.[^']*)'/g, "$1'$2.mjs'");
    mkdirSync(dirname(join(dir, `${f}.mjs`)), { recursive: true });
    writeFileSync(join(dir, `${f}.mjs`), out);
  }
  app = await import(pathToFileURL(join(dir, 'packs/index.mjs')).href);
  appMake = (await import(pathToFileURL(join(dir, 'packs/maths/storyMaker.mjs')).href)).makeStory;
});

after(() => {
  if (dir) rmSync(dir, { recursive: true, force: true });
});

const TYPES = MATHS_STORY_TYPES.map((t) => t.id);
const SEEDS = 300;
const GRADE_MAX = { 1: 20, 2: 100, 3: 1000 };

const wordsOf = (text) => text.split(/\s+/).filter(Boolean).length;

/** Independent check of the answer: find the unknown from the other two numbers. */
const expectedAnswer = (s) => {
  const n = s.numbers;
  if (s.storyType === 'joining') {
    if (s.unknown === 'result') return { op: '+', v: n.start + n.change };
    if (s.unknown === 'change') return { op: '-', v: n.result - n.start };
    return { op: '-', v: n.result - n.change };
  }
  if (s.storyType === 'taking_away') {
    if (s.unknown === 'result') return { op: '-', v: n.start - n.change };
    if (s.unknown === 'change') return { op: '-', v: n.start - n.result };
    return { op: '+', v: n.result + n.change };
  }
  if (s.storyType === 'comparing') return { op: '-', v: n.big - n.small };
  if (s.storyType === 'equal_groups') return { op: '×', v: n.groups * n.size };
  if (s.storyType === 'sharing') return { op: '÷', v: n.total / n.groups };
  if (s.unknown === 'whole') return { op: '+', v: n.part1 + n.part2 };
  return { op: '-', v: n.whole - n.part1 };
};

const allStories = function* () {
  for (const storyType of TYPES) for (const grade of [1, 2, 3]) for (let ladderLevel = 0; ladderLevel <= 6; ladderLevel++) {
    // equal groups is not for Grade 1
    if (!MATHS_STORY_TYPES.find((t) => t.id === storyType).grades.includes(grade)) continue;
    for (let seed = 1; seed <= SEEDS; seed++) yield { storyType, grade, ladderLevel, seed };
  }
};

test('catalog: the app and the server list exactly the same things', (t) => {
  if (!app) return t.skip('typescript is not installed in frontend/node_modules');
  assert.deepEqual(app.registry.catalog(), registry.catalog());
});

test('catalog: top-level shape, and every entry says which grades it fits', () => {
  const cat = registry.catalog();
  assert.deepEqual(Object.keys(cat).sort(), [
    'contrastSets', 'decisions', 'hintRules', 'ladderLevels', 'methods', 'modes', 'packs', 'patternSteps', 'representations',
    'routineSteps', 'storySettings', 'storyTypes', 'tools', 'version', 'wordBank'
  ]);
  assert.deepEqual(cat.modes.map((m) => m.id), ['show', 'try', 'alone']);
  assert.deepEqual(cat.representations.map((r) => r.id), ['concrete', 'pictorial', 'abstract']);
  assert.deepEqual(cat.ladderLevels.map((l) => l.level), [0, 1, 2, 3, 4, 5, 6]);
  assert.deepEqual(cat.routineSteps.map((r) => r.id), ['see', 'find_numbers', 'what_asked', 'which_story', 'build', 'check']);
  assert.equal(cat.methods.length, 12);
  assert.deepEqual(cat.storyTypes.map((s) => s.id), ['joining', 'taking_away', 'part_whole', 'comparing', 'equal_groups', 'sharing']);
  assert.deepEqual(cat.storyTypes.map((s) => s.pictureModel), ['join_groups', 'take_away', 'part_whole_bar', 'compare_bars', 'equal_groups', 'sharing']);
  for (const key of ['modes', 'representations', 'ladderLevels', 'routineSteps', 'methods', 'tools', 'storyTypes', 'wordBank', 'storySettings']) {
    for (const entry of cat[key]) assert.ok(Array.isArray(entry.grades) && entry.grades.length > 0, `${key} entry has grades`);
  }
  assert.ok(cat.methods.every((m) => m.pack === 'maths'));
  assert.ok(STORY_NAMES.length >= 30 && new Set(STORY_NAMES).size === STORY_NAMES.length);
  assert.ok(STORY_SETTINGS.length >= 9);
});

test('word bank: the planned words exist, with meanings, and Kiswahili where sure', () => {
  for (const w of ['altogether', 'in all', 'more', 'total', 'left', 'take away', 'gave away', 'ate', 'fewer', 'both', 'some are', 'the rest', 'how many are']) {
    const e = WORD_BANK_BY_ID.get(w.replace(/ /g, '_'));
    assert.ok(e, w);
    assert.ok(e.meaning.length > 0 && 'sw' in e && 'pictureCue' in e && 'sign' in e && 'caution' in e);
  }
  assert.deepEqual(WORD_BANK_BY_ID.get('fewer').storyTypes, ['comparing']);
  assert.equal(WORD_BANK_BY_ID.get('more').sw, 'zaidi');
});

test('story things: same ids and names as the engine thing catalog, no money', () => {
  for (const t of STORY_THINGS) {
    const e = ENGINE_THINGS.find((x) => x.id === t.id);
    assert.ok(e, `${t.id} is in the catalog`);
    assert.deepEqual([t.one, t.many], e.names.en, t.id);
    assert.ok(!e.tags.includes('money'));
  }
  for (const s of STORY_SETTINGS) for (const id of s.thingIds) assert.ok(STORY_THINGS.some((t) => t.id === id), `${s.id}: ${id}`);
  const appThings = readFileSync(join(appRoot, 'packs/maths/storyContent.ts'), 'utf8');
  for (const t of STORY_THINGS) assert.ok(appThings.includes(`T('${t.id}', '${t.one}', '${t.many}'`), t.id);
});

test('each story type has at least 4 patterns at levels 2, 3, 4 and 5', () => {
  for (const t of registry.catalog().storyTypes) for (const level of [2, 3, 4, 5]) assert.ok(t.patternCounts[level] >= 4, `${t.id} level ${level}`);
});

test('makeStory: same seed gives identical stories on the app and the server (300 seeds per type, grade and level)', (t) => {
  if (!app) return t.skip('typescript is not installed in frontend/node_modules');
  let count = 0;
  for (const input of allStories()) {
    const a = appMake(input);
    const b = serverMake(input);
    assert.deepEqual(a, b, JSON.stringify(input));
    assert.deepEqual(serverMake(input), b);
    count++;
  }
  assert.equal(count, (TYPES.length * 3 - 2) * 7 * SEEDS);
});

test('makeStory: the answer is right, the operation is right, numbers fit the grade band', () => {
  for (const input of allStories()) {
    const s = serverMake(input);
    const { op, v } = expectedAnswer(s);
    assert.equal(s.answer, v, `${s.id} answer`);
    assert.equal(s.operation, op, `${s.id} operation`);
    const { min, max } = storyBand(input.grade, input.ladderLevel);
    assert.ok(max <= GRADE_MAX[input.grade]);
    for (const [role, n] of Object.entries(s.numbers)) assert.ok(Number.isInteger(n) && n >= min && n <= max, `${s.id} ${role}=${n}`);
    if (s.distractorNumber !== undefined) assert.ok(s.distractorNumber >= 1 && s.distractorNumber <= GRADE_MAX[input.grade]);
    assert.ok(s.equation.includes('?') && !s.equationFull.includes('?'));
  }
});

test('makeStory: Grade 1 asks only for the result; change joins in Grade 2, start in Grade 3, and only from level 4', () => {
  const seen = { 1: new Set(), 2: new Set(), 3: new Set() };
  for (const input of allStories()) {
    const s = serverMake(input);
    seen[input.grade].add(s.unknown);
    if (input.ladderLevel < 4) assert.ok(['result', 'whole', 'diff', 'each'].includes(s.unknown), `${s.id} early level`);
    assert.ok(allowedUnknowns(MATHS_STORY_TYPES.find((x) => x.id === input.storyType), input.grade, input.ladderLevel).includes(s.unknown));
    if (input.grade === 1) assert.ok(['result', 'whole', 'diff'].includes(s.unknown), `${s.id} G1`);
    if (input.grade < 3) assert.notEqual(s.unknown, 'start', `${s.id}`);
  }
  assert.deepEqual([...seen[1]].sort(), ['diff', 'result', 'whole']);
  assert.deepEqual([...seen[2]].sort(), ['change', 'diff', 'each', 'part', 'result', 'whole']);
  assert.ok(seen[3].has('start'));
});

test('makeStory: level 5 in Grades 2 and 3 asks the question first, uses number words and has an extra number', () => {
  let words = 0;
  for (const input of allStories()) {
    if (input.ladderLevel !== 5) continue;
    const s = serverMake(input);
    assert.equal(s.sentences[0].text, s.question, `${s.id} question first`);
    if (input.grade >= 2) {
      assert.ok(Number.isInteger(s.distractorNumber), `${s.id} extra number`);
      assert.ok(s.sentences.some((x) => x.tokens.some((tk) => tk.ref === 'distractor')));
      assert.ok(!Object.values(s.numbers).includes(s.distractorNumber));
    } else assert.equal(s.distractorNumber, undefined);
    if (s.sentences.some((x) => x.tokens.some((tk) => tk.role === 'number' && /^[a-z]/.test(tk.text)))) words++;
  }
  assert.ok(words > 100, 'number words appear');
  // other levels keep the question last (or absent) and have no extra number
  const s4 = serverMake({ storyType: 'joining', grade: 3, ladderLevel: 4, seed: 5 });
  assert.equal(s4.sentences[s4.sentences.length - 1].text, s4.question);
  assert.equal(s4.distractorNumber, undefined);
});

test('makeStory: sentences at levels 2 to 4 are short (12 words or fewer)', () => {
  for (const input of allStories()) {
    if (input.ladderLevel < 2 || input.ladderLevel > 4) continue;
    const s = serverMake(input);
    for (const sentence of s.sentences) assert.ok(wordsOf(sentence.text) <= 12, `${s.id}: ${sentence.text}`);
    assert.ok(wordsOf(s.question) <= 12);
  }
});

test('makeStory: tokens rejoin to the sentence, roles are known, keywords are in the word bank, names do not repeat', () => {
  const roles = new Set(['number', 'keyword', 'thing', 'name', 'question', 'other']);
  for (const input of allStories()) {
    const s = serverMake(input);
    assert.notEqual(s.names[0], s.names[1], `${s.id} names`);
    for (const sentence of s.sentences) {
      assert.equal(sentence.tokens.map((tk) => tk.text).join(''), sentence.text, `${s.id} rejoin`);
      for (const tk of sentence.tokens) {
        assert.ok(roles.has(tk.role));
        if (tk.role === 'keyword') assert.ok(WORD_BANK_BY_ID.has(tk.ref), tk.ref);
        if (tk.role === 'name') assert.ok(s.names.includes(tk.text), `${s.id} name ${tk.text}`);
      }
      assert.ok(/^[A-Z0-9?]/.test(sentence.text) || sentence.text === '');
    }
    for (const chip of s.wordChips) assert.ok(WORD_BANK_BY_ID.has(chip.id));
    assert.equal(s.routineHints.length, 6);
    assert.ok(!/[^\x00-\x7F−×÷]/.test(JSON.stringify(s.sentences)), 'plain text, no emoji');
  }
});

test('makeStory: each level looks as planned', () => {
  const base = { storyType: 'joining', grade: 2, seed: 3 };
  const l0 = serverMake({ ...base, ladderLevel: 0 });
  assert.match(l0.sentences[0].text, /^\d+ \+ \d+ = \?$/);
  assert.deepEqual(l0.wordChips, []);
  const l1 = serverMake({ ...base, ladderLevel: 1 });
  assert.equal(l1.wordChips.length, 1);
  assert.match(l1.sentences[0].text, /= \?$/);
  const l2 = serverMake({ ...base, ladderLevel: 2 });
  assert.equal(l2.sentences.length, 1);
  assert.ok(l2.question.endsWith('?'));
  assert.equal(serverMake({ ...base, ladderLevel: 3 }).sentences.length, 2);
  assert.equal(serverMake({ ...base, ladderLevel: 4, unknown: 'result' }).sentences.length, 3);
  const l6 = serverMake({ ...base, ladderLevel: 6 });
  assert.equal(l6.template.kind, 'build_story');
  assert.equal(l6.template.slots.length, 3);
  assert.match(l6.sentences[0].text, /^Make a story for /);
  const sub = serverMake({ storyType: 'taking_away', grade: 1, ladderLevel: 0, seed: 3 });
  assert.match(sub.sentences[0].text, /^\d+ − \d+ = \?$/);
});

test('makeStory: a requested thing is used, and the stories vary', () => {
  const s = serverMake({ storyType: 'joining', grade: 1, ladderLevel: 3, seed: 9, thingId: 'goat' });
  assert.equal(s.thingId, 'goat');
  assert.ok(s.question.includes('goats'));
  const texts = new Set();
  const names = new Set();
  const things = new Set();
  for (let seed = 1; seed <= SEEDS; seed++) {
    const x = serverMake({ storyType: 'joining', grade: 2, ladderLevel: 4, seed });
    texts.add(x.sentences.map((q) => q.text).join(' ').replace(/\d+/g, '#'));
    names.add(x.names[0]);
    things.add(x.thingId);
  }
  assert.ok(texts.size > 100 && names.size > 25 && things.size > 20);
  assert.throws(() => serverMake({ storyType: 'nope', grade: 1, ladderLevel: 0, seed: 1 }));
});

test('hint fading rule: full in show, pointed in try, none in alone until a miss', () => {
  assert.equal(hintLevelFor('show', false), 'full');
  assert.equal(hintLevelFor('try', false), 'point');
  assert.equal(hintLevelFor('alone', false), 'none');
  assert.equal(hintLevelFor('alone', true), 'point');
});

test('isValidWordItem accepts good items and rejects bad ones', () => {
  const good = { tool: 'word_problem', storyType: 'joining', ladderLevel: 3, grade: 1, seed: 12, mode: 'try', representation: 'pictorial' };
  assert.equal(isValidWordItem(good), true);
  assert.equal(isValidWordItem({ ...good, grade: 3, ladderLevel: 6, mode: 'alone', representation: 'abstract', storyType: 'part_whole' }), true);
  for (const bad of [
    null, 'x', {}, { ...good, tool: 'number_line' }, { ...good, storyType: 'compare' }, { ...good, storyType: 'magic' }, { ...good, ladderLevel: 7 },
    { ...good, ladderLevel: 6, grade: 1 }, { ...good, grade: 4 }, { ...good, seed: -1 }, { ...good, seed: 1.5 },
    { ...good, mode: 'idle' }, { ...good, representation: 'musical' }, { ...good, ladderLevel: '3' }
  ]) assert.equal(isValidWordItem(bad), false, JSON.stringify(bad));
});

test('planner: offers the catalog story types per grade and falls back when an item is invalid', () => {
  const menu = wordProblemMenu(1);
  assert.deepEqual(menu.storyTypes.map((s) => s.id), ['joining', 'taking_away', 'part_whole', 'comparing']);
  assert.deepEqual(wordProblemMenu(2).storyTypes.map((s) => s.id), ['joining', 'taking_away', 'part_whole', 'comparing', 'equal_groups', 'sharing']);
  assert.deepEqual(menu.storyTypes[0].unknownsByGrade, ['result']);
  assert.ok(!menu.ladderLevels.some((l) => l.level === 6));
  assert.ok(wordProblemMenu(3).ladderLevels.some((l) => l.level === 6));
  const keep = { tool: 'word_problem', storyType: 'taking_away', ladderLevel: 4, grade: 2, seed: 5, mode: 'alone', representation: 'abstract' };
  assert.deepEqual(planWordItem(keep, 2), keep);
  const fb = planWordItem({ tool: 'word_problem', storyType: 'magic', seed: 8 }, 2);
  assert.equal(isValidWordItem(fb), true);
  assert.equal(fb.seed, 8);
  assert.equal(planWordItem({}, 7), null);
  // a valid item always builds a story
  assert.ok(serverMake(fb).sentences.length > 0);
});

test('no sentence starts with a digit from level 3 up', () => {
  for (const input of allStories()) {
    if (input.ladderLevel < 3) continue;
    const s = serverMake(input);
    for (const sentence of s.sentences) assert.ok(!/^\d/.test(sentence.text), `${s.id}: ${sentence.text}`);
  }
});

test('stories tell what happened: start, action, now, then the question (an action sentence whenever the result is not asked)', () => {
  for (const input of allStories()) {
    if (input.ladderLevel < 4 || input.ladderLevel > 5 || input.storyType === 'part_whole' || input.storyType === 'comparing' || input.storyType === 'equal_groups' || input.storyType === 'sharing') continue;
    const s = serverMake(input);
    const q = s.sentences.findIndex((x) => x.text === s.question);
    assert.equal(q, input.ladderLevel === 5 ? 0 : s.sentences.length - 1, `${s.id} question place`);
    const story = s.sentences.filter((x, i) => i !== q && !x.tokens.some((tk) => tk.ref === 'distractor'));
    assert.equal(story.length, s.unknown === 'result' ? 2 : 3, `${s.id} story sentences: ${story.map((x) => x.text).join(' | ')}`);
    // the action sentence sits between the start and the now sentence, and "some" stands in for a hidden number
    if (s.unknown !== 'result') assert.ok(story.some((x) => /\bsome\b/.test(x.text)), `${s.id} hidden number says some`);
    // numbers shown follow time order: start before change before result
    const refs = story.flatMap((x) => x.tokens.filter((tk) => tk.role === 'number' && tk.ref !== 'distractor').map((tk) => tk.ref));
    const order = ['start', 'change', 'result'].filter((r) => refs.includes(r));
    assert.deepEqual(refs, order, `${s.id} order`);
    if (input.ladderLevel === 5 && input.grade >= 2) {
      const at = s.sentences.findIndex((x) => x.tokens.some((tk) => tk.ref === 'distractor'));
      assert.ok(at > 1 && at < s.sentences.length - 1, `${s.id} extra number in the middle`);
    }
  }
});

test('pronouns: a name is said once, then he or she; never a different pronoun for the same name', () => {
  const girls = new Set(['she', 'her']);
  for (const input of allStories()) {
    if (input.ladderLevel < 4 || input.ladderLevel > 5) continue;
    const s = serverMake(input);
    const words = s.sentences.flatMap((x) => x.tokens.filter((tk) => tk.role === 'other').map((tk) => tk.text.trim().toLowerCase()));
    const f = ['she', 'her'].some((w) => words.includes(w));
    const m = ['he', 'him'].some((w) => words.includes(w));
    assert.ok(!(f && m), `${s.id} mixes pronouns`);
    if (f) assert.ok(!words.some((w) => !girls.has(w) && (w === 'he' || w === 'him')));
  }
});

test('questions come from the approved list', () => {
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const toRegex = (tpl) =>
    new RegExp('^' + tpl.split(/(\{[^}]+\}|\[[^\]]+\])/).map((p) => (p === '{thing}' ? '.+' : p[0] === '{' ? '\\w+' : p[0] === '[' ? esc(p.slice(1, -1)) : esc(p))).join('') + '$', 'i');
  const approved = new Map();
  for (const t of MATHS_STORY_TYPES) {
    const list = [...Object.values(t.questions).flat(), ...t.questions2, ...t.templates[4].flatMap((f) => Object.entries(f).filter(([k]) => k.startsWith('q_')).map(([, v]) => v))];
    approved.set(t.id, list.map(toRegex));
  }
  for (const input of allStories()) {
    const s = serverMake(input);
    if (s.ladderLevel <= 1) { assert.equal(s.question, ''); continue; }
    if (s.ladderLevel === 6) { assert.equal(s.question, 'Tell a story that fits.'); continue; }
    assert.ok(approved.get(s.storyType).some((re) => re.test(s.question)), `${s.id}: ${s.question}`);
    assert.ok(!/total number/.test(s.question));
    assert.ok(s.question.startsWith('How many') || s.question.startsWith('How many'.toLowerCase()) || /^How many/i.test(s.question));
  }
});

test('the generated server files are up to date with the app TypeScript', async (t) => {
  let build;
  try {
    ({ buildMirror: build } = await import('../scripts/gen-engine-mirror.js'));
    var files = await build();
  } catch {
    return t.skip('typescript is not installed in frontend/node_modules');
  }
  for (const { file, text } of files) assert.equal(readFileSync(file, 'utf8'), text, `${file} is out of date: run npm run gen:engine`);
});

test('planner: the prompt offers word problems, and the validator turns a word entry into a show and two tries', async () => {
  const { buildEnginePlanPrompt, validateEnginePlan } = await import('../engine/planner.js');
  const ctx = (g) => ({ gradeNumber: g, grade: `Grade ${g}`, strand: { name: 'Numbers' }, subStrand: { name: 'Addition' } });
  const prompt = buildEnginePlanPrompt(ctx(2), { title: 'Story sums', outcomes: ['Solve word problems'] });
  assert.match(prompt, /WORD PROBLEMS/);
  assert.match(prompt, /"taking_away"/);
  assert.doesNotMatch(prompt, /count_all/); // Grade 1 only method still not offered in Grade 2
  const good = validateEnginePlan({ items: [{ outcome: 1, story: 'Wanjiru has mangoes.', word: { storyType: 'joining', ladderLevel: 4, representation: 'concrete' } }] }, { outcomes: ['Solve word problems'], gradeNumber: 2 });
  // a word-only outcome goes concrete -> pictorial -> abstract -> grade-level story (the AI's level and representation are replaced)
  assert.equal(good.items.length, 4);
  assert.deepEqual(good.items.map((i) => i.mode), ['show', 'try', 'alone', 'alone']);
  assert.deepEqual(good.items.map((i) => [i.representation, i.ladderLevel]), [['concrete', 1], ['pictorial', 2], ['abstract', 0], ['pictorial', 4]]);
  assert.deepEqual(good.items.map((i) => i.id), ['eng-1-show', 'eng-1-try-1', 'eng-1-alone-1', 'eng-1-alone-2']);
  assert.ok(good.items.every((i) => i.tool === 'word_problem' && i.storyType === 'joining' && i.grade === 2 && i.cpa === 'word'));
  assert.equal(new Set(good.items.map((i) => i.seed)).size, 4);
  assert.ok(good.items.every((i) => isValidWordItem({ ...i, tool: 'word_problem' })));
  assert.equal(good.notEngine.length, 0);
  // an invalid entry falls back to a safe item instead of reaching a child
  const bad = validateEnginePlan({ items: [{ outcome: 1, word: { storyType: 'magic', ladderLevel: 99, representation: 'x' } }] }, { outcomes: ['Solve word problems'], gradeNumber: 1 });
  assert.equal(bad.items.length, 4);
  assert.ok(bad.items.every((i) => isValidWordItem({ ...i, tool: 'word_problem' }) && i.grade === 1));
  // grade 4 has no word items: the outcome is left to the usual questions
  const none = validateEnginePlan({ items: [{ outcome: 1, word: { storyType: 'joining', ladderLevel: 3, representation: 'pictorial' } }] }, { outcomes: ['x'], gradeNumber: 4 });
  assert.equal(none.items.length, 0);
  assert.equal(none.notEngine.length, 1);
});

test('amounts are believable: every number is at most what the thing comes in, in that setting', () => {
  const { maxFor } = storyContentModule;
  let big = 0;
  for (const input of allStories()) {
    const s = serverMake(input);
    const thing = STORY_THINGS.find((t) => t.id === s.thingId);
    const cap = maxFor(thing, s.settingId);
    for (const [role, n] of Object.entries(s.numbers)) assert.ok(n <= cap, `${s.id} ${role}=${n} of ${s.thingId} at ${s.settingId} (max ${cap})`);
    if (Math.max(...Object.values(s.numbers)) > 200) {
      big++;
      assert.ok(['bead', 'bottle_top', 'bean', 'stick', 'stone', 'shell', 'egg', 'book', 'pencil', 'crayon', 'ruler', 'eraser', 'chalk', 'mango', 'orange'].includes(s.thingId), `${s.id} ${s.thingId} in hundreds`);
    }
  }
  assert.ok(big > 500);
  assert.ok(STORY_THINGS.find((t) => t.id === 'cat').max <= 10 && STORY_THINGS.find((t) => t.id === 'cow').max <= 60);
  // a requested thing that cannot fit the number is not forced
  const s = serverMake({ storyType: 'joining', grade: 3, ladderLevel: 5, seed: 4, thingId: 'cat' });
  assert.notEqual(s.thingId, 'cat');
});

test('animals only come, are bought, are sold, run away or go home; parts are told by kind', () => {
  const animals = new Set(STORY_THINGS.filter((t) => t.tags.includes('animal')).map((t) => t.id));
  let seenAnimal = 0;
  for (const input of allStories()) {
    if (input.ladderLevel < 2 || input.ladderLevel > 5) continue;
    const s = serverMake(input);
    const text = s.sentences.map((x) => x.text).join(' ');
    if (animals.has(s.thingId)) {
      seenAnimal++;
      assert.ok(!/\b(gave|give|added|add|got|get|brought|bring|found|picked|lent|lend|lost|eat|ate)\b/i.test(text), `${s.id}: ${text}`);
    }
    if (s.storyType === 'part_whole' && s.ladderLevel >= 3) assert.ok(!/over there|Here are|table|mat\b/.test(text) || s.ladderLevel === 2, `${s.id}: ${text}`);
  }
  assert.ok(seenAnimal > 100);
  const pw = serverMake({ storyType: 'part_whole', grade: 2, ladderLevel: 3, seed: 3 });
  assert.match(pw.sentences[0].text, /\b(big|red)\b.*\b(small|blue)\b/);
});

test('equal groups: groups x size, deterministic per seed, numbers fit the grade, never in Grade 1', () => {
  const eg = MATHS_STORY_TYPES.find((t) => t.id === 'equal_groups');
  assert.deepEqual(eg.grades, [2, 3]);
  assert.deepEqual(eg.unknownsByGrade, { 2: ['result'], 3: ['result'] });
  assert.ok(!wordProblemMenu(1).storyTypes.some((t) => t.id === 'equal_groups'));
  assert.equal(isValidWordItem({ tool: 'word_problem', storyType: 'equal_groups', ladderLevel: 3, grade: 1, seed: 1, mode: 'try', representation: 'pictorial' }), false);
  assert.equal(isValidWordItem({ tool: 'word_problem', storyType: 'equal_groups', ladderLevel: 3, grade: 2, seed: 1, mode: 'try', representation: 'pictorial' }), true);
  // asked for in Grade 1 anyway, the maker tells it at Grade 2 (the lowest it fits), never at Grade 1
  assert.equal(serverMake({ storyType: 'equal_groups', grade: 1, ladderLevel: 3, seed: 4 }).grade, 2);
  for (const grade of [2, 3]) for (let ladderLevel = 0; ladderLevel <= 6; ladderLevel++) {
    const seen = new Set();
    for (let seed = 1; seed <= 300; seed++) {
      const input = { storyType: 'equal_groups', grade, ladderLevel, seed };
      const s = serverMake(input);
      assert.deepEqual(serverMake(input), s, `${s.id} same seed`);
      assert.equal(s.answer, s.numbers.groups * s.numbers.size, `${s.id} answer`);
      assert.equal(s.numbers.result, s.answer);
      assert.equal(s.operation, '×');
      assert.equal(s.unknown, 'result');
      assert.equal(s.pictureModel, 'equal_groups');
      assert.equal(s.equationFull, `${s.numbers.groups} × ${s.numbers.size} = ${s.answer}`);
      assert.ok(s.equation.includes('?'));
      const { max } = storyBand(grade, ladderLevel);
      const lim = grade === 2 ? 5 : 10;
      assert.ok(s.numbers.groups >= 2 && s.numbers.groups <= lim, `${s.id} groups`);
      assert.ok(s.numbers.size >= 2 && (s.numbers.size <= lim || (grade === 2 && s.numbers.size === 10)), `${s.id} size`);
      assert.ok(s.answer <= max, `${s.id} total ${s.answer} within ${max}`);
      seen.add(s.numbers.size);
      for (const x of s.sentences) {
        assert.ok((ladderLevel <= 1 || !/ [.?!,]/.test(x.text)) && !/undefined|NaN|\{|\}|\[|\]/.test(x.text), `${s.id}: ${x.text}`);
        assert.ok(!/\b(then was|was given)\b/i.test(x.text), `${s.id}: ${x.text}`);
      }
      if (ladderLevel >= 2 && ladderLevel <= 5) {
        const text = s.sentences.map((x) => x.text).join(' ');
        assert.match(text, /\b(groups|baskets?|bags?|bunch(es)?|boxe?s?|sacks?|trays?|plates?|pens?|sheds?|packets?|piles?|bundles?|strings?|bowls?)\b/, `${s.id}: ${text}`);
        assert.ok(s.question.startsWith('How many'), `${s.id}: ${s.question}`);
      }
    }
    if (grade === 2) assert.ok(seen.has(10) && seen.has(2) && seen.has(5), `grade 2 sizes seen ${[...seen]}`);
  }
});

test('equal groups: the decision names equal groups, and the story is told in time order (groups, then each)', () => {
  const d = storyDecision('equal_groups');
  assert.equal(d.correct, 'equal_groups');
  assert.ok(d.options.some((o) => o.id === 'equal_groups' && o.picture === 'equal_groups'));
  assert.match(d.reasons.equal_groups, /equal groups/i);
  assert.match(d.reasons.joining, /./);
  assert.match(d.rule, /What happens to the group/);
  for (let seed = 1; seed <= 100; seed++) {
    const s = serverMake({ storyType: 'equal_groups', grade: 3, ladderLevel: 4, seed });
    assert.equal(s.sentences.length, 3, `${s.id}`);
    const refs = s.sentences.flatMap((x) => x.tokens.filter((t) => t.role === 'number').map((t) => t.ref));
    assert.deepEqual(refs, ['groups', 'size'], `${s.id} order`);
    assert.ok(s.wordChips.every((c) => WORD_BANK_BY_ID.get(c.id).storyTypes.includes('equal_groups')));
  }
});

test('equal groups: sticks sit in bundles only when each group has ten', () => {
  let seen = 0;
  for (let seed = 1; seed <= 200; seed++) for (const grade of [2, 3]) for (const ladderLevel of [3, 4]) {
    const s = serverMake({ storyType: 'equal_groups', grade, ladderLevel, seed, thingId: 'stick' });
    if (s.thingId !== 'stick') continue;
    seen += 1;
    const text = s.sentences.map((x) => x.text).join(' ');
    if (s.numbers.size !== 10) assert.doesNotMatch(text, /bundle/, `size ${s.numbers.size}: ${text}`);
  }
  assert.ok(seen > 0, 'sticks came up');
});

test('sharing: total divided by groups, exact, deterministic per seed, numbers fit the grade, never in Grade 1', () => {
  const sh = MATHS_STORY_TYPES.find((t) => t.id === 'sharing');
  assert.deepEqual(sh.grades, [2, 3]);
  assert.deepEqual(sh.unknownsByGrade, { 2: ['each'], 3: ['each'] });
  assert.ok(!wordProblemMenu(1).storyTypes.some((t) => t.id === 'sharing'));
  assert.ok(wordProblemMenu(2).storyTypes.some((t) => t.id === 'sharing'));
  assert.equal(isValidWordItem({ tool: 'word_problem', storyType: 'sharing', ladderLevel: 3, grade: 1, seed: 1, mode: 'try', representation: 'pictorial' }), false);
  assert.equal(isValidWordItem({ tool: 'word_problem', storyType: 'sharing', ladderLevel: 3, grade: 3, seed: 1, mode: 'try', representation: 'pictorial' }), true);
  // asked for in Grade 1 anyway, the maker tells it at Grade 2 (the lowest it fits)
  assert.equal(serverMake({ storyType: 'sharing', grade: 1, ladderLevel: 3, seed: 4 }).grade, 2);
  for (const grade of [2, 3]) for (let ladderLevel = 0; ladderLevel <= 6; ladderLevel++) {
    for (let seed = 1; seed <= 300; seed++) {
      const input = { storyType: 'sharing', grade, ladderLevel, seed };
      const s = serverMake(input);
      assert.deepEqual(serverMake(input), s, `${s.id} same seed`);
      assert.equal(s.numbers.total % s.numbers.groups, 0, `${s.id} exact`);
      assert.equal(s.answer, s.numbers.total / s.numbers.groups, `${s.id} answer`);
      assert.equal(s.numbers.each, s.answer);
      assert.equal(s.operation, '÷');
      assert.equal(s.unknown, 'each');
      assert.equal(s.pictureModel, 'sharing');
      assert.equal(s.equationFull, `${s.numbers.total} ÷ ${s.numbers.groups} = ${s.answer}`);
      assert.ok(s.equation.includes('?'));
      const lim = grade === 2 ? 5 : 10;
      assert.ok(s.numbers.groups >= 2 && s.numbers.groups <= lim, `${s.id} groups`);
      assert.ok(s.answer >= 2 && s.answer <= lim, `${s.id} each`);
      if (grade === 2) assert.ok(s.numbers.total <= 25, `${s.id} total ${s.numbers.total} within 25`);
      assert.ok(s.numbers.total <= storyBand(grade, ladderLevel).max, `${s.id} total within the band`);
      for (const x of s.sentences) {
        assert.ok((ladderLevel <= 1 || !/ [.?!,]/.test(x.text)) && !/undefined|NaN|\{|\}|\[|\]/.test(x.text), `${s.id}: ${x.text}`);
      }
      if (ladderLevel >= 2 && ladderLevel <= 5) {
        const text = s.sentences.map((x) => x.text).join(' ');
        assert.match(text, /\b(share|shares|shared|divides|fair)\b/i, `${s.id}: ${text}`);
        assert.match(s.question, /^How many .*\beach\b/, `${s.id}: ${s.question}`);
        if (ladderLevel >= 3) assert.match(s.question, /\b(friend|cousin|classmate|child|neighbour)\b/, `${s.id}: ${s.question}`);
        assert.ok(s.wordChips.every((c) => WORD_BANK_BY_ID.get(c.id).storyTypes.includes('sharing')), `${s.id} chips`);
      }
      if (ladderLevel === 1) assert.ok(s.wordChips.every((c) => WORD_BANK_BY_ID.get(c.id).storyTypes.includes('sharing')));
    }
  }
});

test('sharing: the decision reason mentions sharing, Grade 1 is not offered it, and the story is told total first, then who shares', () => {
  const d = storyDecision('sharing', 2);
  assert.equal(d.correct, 'sharing');
  assert.ok(d.options.some((o) => o.id === 'sharing' && o.picture === 'sharing'));
  assert.match(d.reasons.sharing, /sharing/i);
  assert.match(d.reasons.joining, /shared out equally/i);
  assert.match(d.rule, /What happens to the group/);
  assert.ok(storyDecision('joining', 1).options.every((o) => o.id !== 'sharing' && o.id !== 'equal_groups'));
  for (const g of [2, 3]) assert.ok(storyDecision('joining', g).options.some((o) => o.id === 'sharing'));
  for (let seed = 1; seed <= 100; seed++) {
    const s = serverMake({ storyType: 'sharing', grade: 3, ladderLevel: 4, seed });
    assert.equal(s.sentences.length, 3, `${s.id}`);
    const refs = s.sentences.flatMap((x) => x.tokens.filter((t) => t.role === 'number').map((t) => t.ref));
    assert.deepEqual(refs, ['total', 'groups'], `${s.id} order`);
  }
});
