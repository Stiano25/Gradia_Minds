import test from 'node:test';
import assert from 'node:assert/strict';
import { SKILL_STEPS, getStep } from '../engine/skillMap/index.js';
import { buildActivity } from '../engine/rules/activity.js';
import { getMethod, METHODS } from '../engine/methods/index.js';
import '../engine/packs/index.js';
import { registry } from '../engine/core/registry.js';
import { narrationForStage, narrationProblems, whyForStep, WHY_TABLE, NARRATION_LIMITS, FALLBACK_LINES, capFor } from '../engine/content/engineNarration.js';
import { WHY_ANSWERS } from '../engine/rules/activity.js';

const SEEDS = [1, 2, 7, 13, 99];
const showItem = (step, stageIndex, seed) => buildActivity(step, { stageIndex, rounds: [] }, { grade: step.grade, showMe: true, seed }).items.find((i) => i.mode === 'show');
const allStages = function* () {
  for (const step of SKILL_STEPS) for (let i = 0; i < step.stages.length; i++) for (const seed of SEEDS) {
    const item = showItem(step, i, seed);
    if (item) yield { step, i, seed, item, nar: narrationForStage(step, i, item) };
  }
};
const text = (nar) => [nar.intro, ...nar.lines].join(' ');

test('every skill-map stage gets narration: no unfilled placeholders, within limits, Look at first, no repeats', () => {
  let n = 0;
  for (const { step, i, seed, nar } of allStages()) {
    n++;
    assert.deepEqual(narrationProblems(nar, step), [], `${step.id} stage ${i} seed ${seed}: ${JSON.stringify(nar)}`);
    assert.ok(nar.lines.length >= NARRATION_LIMITS.minLines && nar.lines.length <= NARRATION_LIMITS.maxLines);
    assert.ok(nar.intro && nar.intro !== nar.lines[0], `${step.id} stage ${i}: intro is empty or repeats line 1`);
    assert.ok(!/\b(well done|great job|let us|let's)\b/i.test(text(nar)));
  }
  assert.ok(n >= SKILL_STEPS.reduce((m, s) => m + s.stages.length, 0), 'every stage was checked');
});

test('every stage has an item to show, and every tool used in the skill map has its own template', () => {
  for (const step of SKILL_STEPS) step.stages.forEach((st, i) => {
    const item = showItem(step, i, 1);
    assert.ok(item, `${step.id} stage ${i} has no show item`);
    const nar = narrationForStage(step, i, item);
    assert.notDeepEqual(nar.lines, FALLBACK_LINES, `${step.id} stage ${i} (${st.tool || st.storyType}) fell back to the generic text`);
  });
});

test('all 12 methods have a template that uses the item numbers', () => {
  assert.equal(METHODS.length, 12);
  for (const m of METHODS) {
    const numbers = { ...m.exampleFor(m.grades[m.grades.length - 1]), ...(m.id === 'skip_count' ? {} : {}) };
    const step = { id: 'x', title: 'method check', grade: m.grades[0], stages: [{ kind: 'method', tool: m.id }] };
    const nar = narrationForStage(step, 0, { method: m.id, tool: m.tool, mode: 'show', numbers, cpa: 'pictorial' });
    assert.deepEqual(narrationProblems(nar), [], m.id);
    assert.ok(text(nar).includes(String(m.answer(numbers))), `${m.id} says its answer ${m.answer(numbers)}: ${text(nar)}`);
  }
});

test('count_on: start on the bigger number, hop the smaller number, land on the answer, whichever way round a and b are', () => {
  const step = getStep('1A4');
  const method = getMethod('count_on');
  for (const [a, b] of [[13, 3], [3, 13], [6, 3], [3, 6], [47, 5], [5, 47], [246, 7], [7, 246]]) {
    const nar = narrationForStage(step, 1, { method: 'count_on', tool: 'number_line', mode: 'show', numbers: { a, b }, cpa: 'pictorial' });
    const t = nar.lines.join(' ');
    assert.ok(t.includes(`Start on ${Math.max(a, b)}.`), t);
    assert.ok(t.includes(`Hop on ${Math.min(a, b)}`) || t.includes(`Count on ${Math.min(a, b)}.`) || /Say \d/.test(t), t); // Grade 1 has at most 5 words a line
    assert.ok(t.includes(`= ${method.answer({ a, b })}.`), t);
    assert.ok(!/take away|taking away/i.test(t));
  }
  const nums = (m) => m.numbers;
  for (const seed of SEEDS) { const it = showItem(step, 1, seed); assert.ok(method.isValid(nums(it), 1)); }
});

test('addition steps never mention taking away; subtraction steps never say add', () => {
  for (const { step, i, nar } of allStages()) {
    const t = text(nar);
    if (/^\dA/.test(step.id)) assert.ok(!/take away|taking away|subtract|minus|−/i.test(t.replace(/Taking away/g, (m) => (step.stages[i].kind === 'word' ? '' : m))) || step.stages[i].kind === 'word' && false, `${step.id} stage ${i}: ${t}`);
  }
  for (const { step, nar } of allStages()) {
    if (/^\dA/.test(step.id)) assert.ok(!/take away|taking away|subtract|−/i.test(text(nar)), `${step.id}: ${text(nar)}`);
  }
});

test('hundred chart words follow the step: tens only where the step adds a 2-digit number or multiples of 10; missing steps are about the pattern', () => {
  for (const { step, i, nar } of allStages()) {
    if (step.stages[i].tool !== 'hundred_chart') continue;
    const t = text(nar);
    if (/missing/i.test(step.title)) {
      assert.ok(/empty square/.test(t) && /missing|fits in the empty/.test(nar.lines[nar.lines.length - 1] + t), `${step.id}: ${t}`);
      assert.ok(!/move down|rows?\b/i.test(t), `${step.id} missing step talks about rows: ${t}`);
    }
    if (/^\dA/.test(step.id) && !/multiples of 10|2-digit/.test(step.title)) assert.ok(!/move down/i.test(t), `${step.id}: ${t}`);
  }
  const add1 = getStep('1A6');
  const chart = narrationForStage(add1, 1, { method: 'hundred_chart', tool: 'hundred_chart', task: 'chart_add', numbers: { a: 24, b: 5 }, mode: 'show', cpa: 'pictorial' });
  assert.ok(!/down|row/i.test(text(chart)), 'adding a 1-digit number moves right only: ' + text(chart));
  assert.ok(/move right 5/.test(text(chart)) && /24 \+ 5 = 29/.test(text(chart)));
  const tens = narrationForStage(getStep('1A7'), 1, { method: 'hundred_chart', tool: 'hundred_chart', task: 'find', numbers: { a: 17, b: 0 }, mode: 'show', cpa: 'pictorial' });
  assert.ok(/down one row/i.test(text(tens)) && /27/.test(text(tens)));
});

test('column board with only tens says only the tens change', () => {
  const step = getStep('1A7');
  const idx = step.stages.findIndex((s) => s.tool === 'column_board');
  assert.equal(step.stages[idx].only, 'tens');
  for (const seed of SEEDS) {
    const nar = narrationForStage(step, idx, showItem(step, idx, seed));
    assert.ok(/Only the tens change/.test(text(nar)), text(nar));
  }
  const normal = narrationForStage(getStep('2A2'), 1, { tool: 'column_board', task: 'column_add', numbers: { a: 17, b: 36 }, mode: 'show', cpa: 'concrete' });
  assert.ok(!/Only the tens change/.test(text(normal)) && /17 \+ 36 = 53/.test(text(normal)));
});

test('comparing steps reach "how many more"; pattern and missing steps end by finding the missing number', () => {
  const cmp = getStep('1S6');
  const nar = narrationForStage(cmp, 0, showItem(cmp, 0, 1));
  assert.ok(/how many more/i.test(text(nar)));
  for (const step of SKILL_STEPS.filter((s) => /missing/i.test(s.title))) {
    step.stages.forEach((st, i) => {
      if (!['hundred_chart', 'skip_count', 'count_up_missing'].includes(st.tool)) return;
      const nar2 = narrationForStage(step, i, showItem(step, i, 1));
      assert.ok(/missing/i.test(nar2.lines[nar2.lines.length - 1]) || /hops add up/.test(nar2.lines[nar2.lines.length - 1]), `${step.id} stage ${i} ends: ${nar2.lines[nar2.lines.length - 1]}`);
    });
  }
});

test('narration is numbers-correct: take_away, count_back, make_ten, add_three and the line methods say the right answer', () => {
  const say = (id, numbers) => text(narrationForStage({ id: 'x', title: 't', grade: 2, stages: [{ kind: 'method', tool: id }] }, 0, { method: id, tool: getMethod(id).tool, mode: 'show', numbers, cpa: 'pictorial' }));
  assert.match(say('take_away', { a: 8, b: 3 }), /8 − 3 = 5/);
  assert.match(say('count_back', { a: 12, b: 3 }), /Start on 12[\s\S]*Hop back 3: say 11, 10, 9[\s\S]*Land on 9: 12 − 3 = 9/);
  assert.match(say('make_ten', { a: 8, b: 5 }), /needs 2 more[\s\S]*Move 2 from the 5 over\.[\s\S]*Ten and 3 more is 13/);
  assert.match(say('add_three', { a: 6, b: 7, c: 4 }), /6 and 4 make ten|7 and 4|6 and 7/);
  assert.match(say('add_three', { a: 6, b: 7, c: 4 }), /= 17/);
  assert.match(say('jump_forward_to_ten', { a: 27, b: 5 }), /Hop on to the next ten: 30[\s\S]*31, 32[\s\S]*Land on 32: 27 \+ 5 = 32/);
  assert.match(say('jump_back_to_ten', { a: 34, b: 8 }), /Hop back to the ten: 30[\s\S]*26/);
  assert.match(say('count_up_missing', { a: 26, b: 40 }), /Look at 26 and 40[\s\S]*add up to 14\./);
  assert.match(say('skip_count', { a: 10, b: 5, count: 4 }), /Count by 5s: 15, 20, 25, 30[\s\S]*4 jumps of 5\. We land on 30/);
  assert.match(say('add_tens_ones', { a: 34, b: 25 }), /25: 2 tens and 5 ones[\s\S]*Start at 34\. Hop on 2 tens: 54[\s\S]*59/);
  assert.match(say('sub_tens_ones', { a: 76, b: 41 }), /41: 4 tens and 1 one[\s\S]*35/);
});

test('the same show wording children already see on screen is reused (number line hops, ten frame moves, tens and ones)', () => {
  const t = (id, numbers) => text(narrationForStage({ id: 'x', title: 't', grade: 2, stages: [{ kind: 'method', tool: id }] }, 0, { method: id, tool: getMethod(id).tool, mode: 'show', numbers, cpa: 'pictorial' }));
  assert.ok(t('jump_forward_to_ten', { a: 27, b: 5 }).includes('Hop on to the next ten'));
  assert.ok(t('jump_back_to_ten', { a: 34, b: 8 }).includes('Hop back to the ten'));
  assert.ok(t('make_ten', { a: 8, b: 5 }).includes('Move 2 from'));
  assert.ok(t('add_tens_ones', { a: 34, b: 25 }).includes('25: 2 tens and 5 ones.'));
});

// ---- why -----------------------------------------------------------------------------------------------------------

const decisionIdsUsed = () => {
  const ids = new Set();
  for (const s of SKILL_STEPS) {
    if (s.why?.decision) ids.add(s.why.decision);
    for (const d of s.why?.alsoDecisions || []) ids.add(d);
  }
  return [...ids];
};
const words = (s) => String(s).trim().split(/\s+/).filter(Boolean).length;

test('every decision id used in steps.js has a short child version', () => {
  const catalog = registry.catalog().decisions;
  for (const id of decisionIdsUsed()) {
    const d = catalog.find((x) => x.id === id);
    assert.ok(d, `${id} is not in the catalog`);
    const w = WHY_TABLE[id];
    assert.ok(w, `${id} has no entry in WHY_TABLE`);
    assert.ok(w.p && words(w.p) <= NARRATION_LIMITS.childPrompt, `${id} childPrompt: ${w.p}`);
    assert.ok(w.e && words(w.e) <= NARRATION_LIMITS.explanation, `${id} explanation: ${w.e}`);
    assert.deepEqual(w.p.match(/\d+/g) || [], d.prompt.match(/\d+/g) || [], `${id} childPrompt keeps the decision's numbers`);
    assert.ok(!/!/.test(w.p + w.e));
    // the question has at most 5 words wherever a Grade 1 step uses it (8 otherwise); explanations have at most 8 everywhere
    for (const step of SKILL_STEPS.filter((s) => s.why?.decision === id || s.why?.alsoDecisions?.includes(id))) {
      assert.ok(words(w.p) <= capFor(step), `${id} childPrompt over the cap for ${step.id}: ${w.p}`);
    }
    assert.ok(words(w.e) <= NARRATION_LIMITS.explanation, `${id} explanation: ${w.e}`);
  }
});

test('why answers: every reason is at most 8 words', () => {
  for (const [id, a] of Object.entries(WHY_ANSWERS)) {
    for (const [option, reason] of Object.entries(a.reasons)) assert.ok(words(reason) <= NARRATION_LIMITS.explanation, `${id}.${option}: ${reason}`);
  }
});

test('the child version of a rule still says what the rule says (shares its key words)', () => {
  const catalog = registry.catalog().decisions;
  const stems = (t) => new Set((String(t).toLowerCase().match(/[a-z]+/g) || []).filter((x) => x.length > 3).map((x) => x.replace(/s$/, '')));
  for (const id of decisionIdsUsed()) {
    const rule = stems(catalog.find((x) => x.id === id).rule);
    const said = stems(WHY_TABLE[id].e);
    const shared = [...rule].filter((x) => said.has(x));
    assert.ok(shared.length >= Math.min(2, rule.size), `${id}: "${WHY_TABLE[id].e}" vs rule`);
  }
});

test('whyForStep gives the child prompt and explanation, and null when the step has no why', () => {
  const s = getStep('1S4');
  assert.deepEqual(whyForStep(s), { childPrompt: WHY_TABLE.stop_at_ten.p, explanation: WHY_TABLE.stop_at_ten.e });
  assert.equal(whyForStep(getStep('1A2')), null);
  for (const step of SKILL_STEPS.filter((x) => x.why)) {
    const w = whyForStep(step);
    assert.ok(w.childPrompt && w.explanation, step.id);
  }
});

test('each step\'s why decision fits its stages (reviewed list)', () => {
  // The decision's tool or topic must be one the step actually teaches.
  const fits = {
    '1S3': 'back_next', '2W7': 'skip_next'
  };
  for (const [id, d] of Object.entries(fits)) assert.equal(getStep(id).why.decision, d);
  const catalog = registry.catalog().decisions;
  for (const step of SKILL_STEPS.filter((x) => x.why?.decision)) {
    const d = catalog.find((x) => x.id === step.why.decision);
    const tools = new Set(step.stages.map((s) => s.tool).filter(Boolean));
    const methodTools = new Set(step.stages.filter((s) => s.kind === 'method').map((s) => getMethod(s.tool)?.tool));
    const generic = !d.tool || ['word_problem'].includes(d.tool);
    const sameTopic = { skip_line: 'skip_count', is_it_a_half: 'fair_shares', fraction_strips: 'fair_shares' }; // the skip line decision is about skip counting, which a number line stage also does
    const ok = generic || tools.has(d.tool) || methodTools.has(d.tool) || (d.methods || []).some((m) => tools.has(m)) || tools.has(sameTopic[d.tool]);
    // decisions for the story type or place value live on tools the step may reach only through a word stage; allow those
    const viaWord = step.stages.some((s) => s.kind === 'word');
    assert.ok(ok || viaWord, `${step.id}: decision ${d.id} (tool ${d.tool}) does not belong to its stages ${[...tools].join(', ')}`);
  }
});

test('word-stage narration finds the unknown the item asks for (joining: how many altogether, not how many come)', () => {
  const find = (type, grade, level, seed) => narrationForStage({ stages: [{ kind: 'word', storyType: type }] }, 0, { cpa: 'word', storyType: type, grade, ladderLevel: level, seed });
  const textOf = (n) => text(n).toLowerCase();
  for (let seed = 1; seed <= 30; seed++) {
    const j = textOf(find('joining', 1, 1, seed));
    assert.ok(/altogether/.test(j) && !/find how many come/.test(j), j);
    const t = textOf(find('taking_away', 1, 1, seed));
    assert.ok(/what is left/.test(t) && !/find how many go/.test(t), t);
    assert.ok(/how many more/.test(textOf(find('comparing', 1, 1, seed))));
    assert.ok(/find the two parts/.test(textOf(find('part_whole', 1, 1, seed))) && /find the whole|to find the whole/.test(textOf(find('part_whole', 1, 1, seed))));
    assert.ok(/altogether/.test(textOf(find('equal_groups', 2, 1, seed))));
    const s = textOf(find('sharing', 2, 1, seed));
    assert.ok(/each one gets/.test(s) && !/find how many get a share/.test(s), s);
    for (const [type, g] of [['joining', 3], ['taking_away', 3], ['part_whole', 2], ['part_whole', 3]]) {
      for (const level of [1, 4, 5]) assert.deepEqual(narrationProblems(find(type, g, level, seed)), [], `${type} g${g} l${level}`);
    }
  }
  // higher grades can ask for the change, the start or the missing part: the words follow
  const seen = { change: false, start: false, part: false };
  for (let seed = 1; seed <= 60; seed++) {
    if (/how many came to make/.test(textOf(find('joining', 3, 5, seed)))) seen.change = true;
    if (/at the start\.$/.test(textOf(find('joining', 3, 5, seed)))) seen.start = true;
    if (/other part/.test(textOf(find('part_whole', 3, 5, seed)))) seen.part = true;
  }
  assert.deepEqual(seen, { change: true, start: true, part: true });
});
