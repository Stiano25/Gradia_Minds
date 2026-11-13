import test from 'node:test';
import assert from 'node:assert/strict';
import * as map from '../engine/skillMap/index.js';
import { buildStepContentPrompt, validateStepContent, KENYAN_FIRST_NAMES, LIMITS, BANNED_PHRASES, showMeStageIndexes, ROLE_HINTS, expectedNamesFor } from '../engine/content/stepContent.js';
import { createStepContentService } from '../admin/services/stepContentService.js';
import { buildActivity } from '../engine/rules/activity.js';
import { getMethod } from '../engine/methods/index.js';
import { registry } from '../engine/core/registry.js';

const wordStep = map.SKILL_STEPS.find((s) => s.stages.some((x) => x.kind === 'word') && s.why);
const methodStep = map.SKILL_STEPS.find((s) => s.stages[0]?.kind === 'method');

const ruleOf = (step) => (registry.catalog().decisions.find((d) => d.id === step.why?.decision)?.rule || '').split(/\s+/).slice(0, 18).join(' ');
const stageEntryFor = (step) => (i) => {
  const tool = step.stages[i]?.tool;
  const second = tool === 'add_three' ? 'Now we add {b} and {c} more.' : tool === 'skip_count' ? 'Now we jump {step} each time.' : 'Now we add {b} more.';
  return { stageIndex: i, intro: 'Today we learn to join two groups.', lines: ['Look, we start with {a}.', second, 'We end with {answer}.'] };
};

const stageEntry = (i) => ({ stageIndex: i, intro: 'Today we learn to join two groups.', lines: ['Look, we start with {a}.', 'Now we add {b} more.', 'We end with {answer}.'] });

const goodFor = (step) => ({
  showMe: { stages: showMeStageIndexes(step).map(stageEntryFor(step)) },
  ...(step.stages.some((s) => s.kind === 'word')
    ? {
        stories: [
          { setting: 'at the market', names: expectedNamesFor(step)[0], thing: 'mangoes', sentence: 'One child has {a} mangoes and a friend has {b} more.' },
          { setting: 'on the shamba', names: expectedNamesFor(step)[1], thing: 'maize cobs', sentence: 'One child has {a} maize cobs and a friend has {b} more.' },
          { setting: 'at school', names: expectedNamesFor(step)[2], thing: 'pencils', sentence: 'One child has {a} pencils and a friend has {b} more.' }
        ]
      }
    : {}),
  ...(step.why ? { why: { childPrompt: 'Why did we choose that?', explanation: ruleOf(step) || 'Because it fits the rule we saw.' } } : {})
});

test('prompt includes title, outcome, grade and the why question', () => {
  const p = buildStepContentPrompt(wordStep, { exemplars: 'EXEMPLAR-BLOCK' });
  assert.ok(p.includes(wordStep.title));
  assert.ok(p.includes(wordStep.outcome));
  assert.ok(p.includes(`Grade: ${wordStep.grade}`));
  assert.ok(p.includes('EXEMPLAR-BLOCK'));
  assert.ok(p.includes('"stories"') && p.includes('"why"'));
  const withText = map.SKILL_STEPS.find((s) => s.why?.text && s.stages.length);
  if (withText) assert.ok(buildStepContentPrompt(withText).includes(withText.why.text));
  const plain = map.SKILL_STEPS.find((s) => s.stages.length && !s.stages.some((x) => x.kind === 'word'));
  assert.ok(!buildStepContentPrompt(plain).includes('"stories"'));
});

test('validator accepts a good sample (also in a code fence) and strips extras', () => {
  const sample = { ...goodFor(wordStep), extra: 'x' };
  const r = validateStepContent(wordStep, '```json\n' + JSON.stringify(sample) + '\n```');
  assert.equal(r.ok, true, r.problems.join(';'));
  assert.equal(r.content.extra, undefined);
  assert.equal(r.content.stories.length, 3);
});

test('validator rejects digits, missing fields, bad placeholders, overlong text', () => {
  const g = goodFor(wordStep);
  const bad = (mut) => { const c = JSON.parse(JSON.stringify(g)); mut(c); return validateStepContent(wordStep, c); };
  assert.equal(bad((c) => { c.showMe.stages[0].lines[0] = 'We have 5 here {a}'; }).ok, false);
  assert.equal(bad((c) => { delete c.showMe; }).ok, false);
  assert.equal(bad((c) => { delete c.why; }).ok, false);
  assert.equal(bad((c) => { delete c.stories; }).ok, false);
  assert.equal(bad((c) => { c.showMe.stages[0].lines[0] = 'Use {c} now'; }).ok, false);
  assert.equal(bad((c) => { c.showMe.stages[0].intro = Array(30).fill('word').join(' '); }).ok, false);
  assert.equal(bad((c) => { c.stories[0].sentence = 'Only {a} here'; }).ok, false);
  assert.equal(bad((c) => { c.stories[0].names = ['One']; }).ok, false);
  assert.equal(bad((c) => { c.why.explanation = Array(LIMITS.explanation + 1).fill('w').join(' '); }).ok, false);
  assert.equal(validateStepContent(wordStep, 'not json').ok, false);
});

const fakeStore = () => {
  const rows = [];
  let n = 0;
  return {
    rows,
    list: async (ids) => rows.filter((r) => ids.includes(r.step_id)),
    get: async (id) => rows.find((r) => r.id === id) || null,
    insert: async (row) => { const r = { id: `r${++n}`, ...row }; rows.push(r); return r; },
    update: async (id, patch) => Object.assign(rows.find((r) => r.id === id), patch)
  };
};

test('service: invalid then valid retry saves a draft; next version; approve flips previous approved', async () => {
  const store = fakeStore();
  const replies = [JSON.stringify({ showMe: { stages: [{ stageIndex: 0, intro: 'Has 5 digits', lines: ['a', 'b'] }] } }), JSON.stringify(goodFor(wordStep))];
  const prompts = [];
  const provider = { name: 'fake', generateContent: async ({ prompt }) => { prompts.push(prompt); return { text: replies.shift() }; } };
  const svc = createStepContentService({ store, getExemplars: async () => '' });
  const res = await svc.generateStepContent(wordStep.id, { provider });
  assert.equal(res.ok, true);
  assert.equal(prompts.length, 2);
  assert.ok(prompts[1].includes('digit'));
  assert.equal(store.rows[0].status, 'draft');
  assert.equal(store.rows[0].version, 1);

  const again = await svc.generateStepContent(wordStep.id, { provider: { generateContent: async () => ({ text: JSON.stringify(goodFor(wordStep)) }) } });
  assert.equal(again.row.version, 2);

  await svc.approve(store.rows[0].id, 'admin');
  await svc.approve(store.rows[1].id, 'admin');
  assert.equal(store.rows[0].status, 'rejected');
  assert.equal(store.rows[1].status, 'approved');
  const listed = await svc.listStepContent({ grade: wordStep.grade, subStrand: wordStep.subStrand });
  const mine = listed.find((x) => x.stepId === wordStep.id);
  assert.equal(mine.latest.version, 2);
  assert.equal(mine.approved.id, store.rows[1].id);
});

test('service: bad twice returns problems and saves nothing; unknown step is ENGINE_SCOPE; updateDraft revalidates', async () => {
  const store = fakeStore();
  const svc = createStepContentService({ store, getExemplars: async () => '' });
  const provider = { generateContent: async () => ({ text: '{}' }) };
  const res = await svc.generateStepContent(wordStep.id, { provider });
  assert.equal(res.ok, false);
  assert.equal(store.rows.length, 0);
  await assert.rejects(svc.generateStepContent('nope', { provider }), { code: 'ENGINE_SCOPE' });
  const ok = await svc.generateStepContent(wordStep.id, { provider: { generateContent: async () => ({ text: JSON.stringify(goodFor(wordStep)) }) } });
  await assert.rejects(svc.updateDraft(ok.row.id, { showMe: {} }), { code: 'INVALID_CONTENT' });
  const edited = goodFor(wordStep);
  edited.showMe.stages[0].intro = 'We learn to add.';
  assert.equal((await svc.updateDraft(ok.row.id, edited)).content.showMe.stages[0].intro, 'We learn to add.');
});

test('activity: content fills narration with the item numbers and adds a story context', () => {
  const content = validateStepContent(methodStep, goodFor(methodStep));
  assert.equal(content.ok, true, content.problems.join(';'));
  const a = buildActivity(methodStep, null, { grade: methodStep.grade, showMe: true, seed: 3, content: content.content });
  const show = a.items.find((i) => i.mode === 'show');
  const method = getMethod(show.method);
  assert.ok(show.narration.lines.includes(`We end with ${method.answer(show.numbers)}.`));
  assert.ok(show.narration.lines.includes(`Look, we start with ${show.numbers.a}.`));
  assert.ok(a.items.filter((i) => i.mode !== 'show').every((i) => !i.narration));

  const wc = validateStepContent(wordStep, goodFor(wordStep)).content;
  const wi = wordStep.stages.findIndex((s) => s.kind === 'word');
  const w = buildActivity(wordStep, { stageIndex: wi, rounds: [] }, { grade: wordStep.grade, seed: 5, content: wc });
  assert.ok(w.items.length && w.items.every((i) => i.storyContext && i.storyContext.names.length === 2));
  if (w.why) assert.equal(w.why.childPrompt, 'Why did we choose that?');
});

test('activity: without content is unchanged', () => {
  const a = buildActivity(methodStep, null, { grade: methodStep.grade, showMe: true, seed: 3 });
  const b = buildActivity(methodStep, null, { grade: methodStep.grade, showMe: true, seed: 3, content: null });
  assert.deepEqual(a, b);
  assert.ok(a.items.every((i) => !i.narration && !i.storyContext));
});

const multiStep = map.SKILL_STEPS.find((s) => s.id === '1A4');
const wordOnly = map.SKILL_STEPS.find((s) => s.stages.length && s.stages.every((x) => x.kind === 'word'));

test('showMe is per stage: prompt names each stage, validator wants one entry per non-word stage', () => {
  assert.deepEqual(showMeStageIndexes(multiStep), [0, 1]);
  const p = buildStepContentPrompt(multiStep);
  assert.ok(p.includes('stageIndex 0') && p.includes('stageIndex 1'));
  assert.ok(/Count them all/.test(p) && /Count on/.test(p));
  assert.ok(/never mention another way/i.test(p));
  const good = goodFor(multiStep);
  assert.equal(good.showMe.stages.length, 2);
  const r = validateStepContent(multiStep, good);
  assert.equal(r.ok, true, r.problems.join(';'));
  const missing = JSON.parse(JSON.stringify(good));
  missing.showMe.stages.pop();
  assert.equal(validateStepContent(multiStep, missing).ok, false);
  const dup = JSON.parse(JSON.stringify(good));
  dup.showMe.stages[1].stageIndex = 0;
  assert.equal(validateStepContent(multiStep, dup).ok, false);
  const wordIdx = multiStep.stages.findIndex((x) => x.kind === 'word');
  const extra = JSON.parse(JSON.stringify(good));
  extra.showMe.stages.push(stageEntry(wordIdx));
  assert.equal(validateStepContent(multiStep, extra).ok, false);
  assert.deepEqual(showMeStageIndexes(wordOnly), [0]);
});

test('activity: narration uses the entry for the activity stage; old shape counts as stage 0 only', () => {
  const content = validateStepContent(multiStep, {
    ...goodFor(multiStep),
    showMe: { stages: [{ ...stageEntry(0), intro: 'Stage zero intro' }, { ...stageEntry(1), intro: 'Stage one intro' }] }
  }).content;
  const at = (stageIndex, c) => buildActivity(multiStep, { stageIndex, rounds: [] }, { grade: multiStep.grade, showMe: true, seed: 3, content: c }).items.find((i) => i.mode === 'show');
  assert.equal(at(0, content).narration.intro, 'Stage zero intro');
  assert.equal(at(1, content).narration.intro, 'Stage one intro');
  const old = { showMe: { intro: 'Old intro', lines: ['Look, we start with {a}.', 'We end with {answer}.'] } };
  assert.equal(at(0, old).narration.intro, 'Old intro');
  assert.equal(at(1, old).narration, undefined);
  const oldValid = validateStepContent(multiStep, { ...goodFor(multiStep), showMe: old.showMe });
  assert.equal(oldValid.ok, true, oldValid.problems.join(';'));
});

test('why explanation must say what the engine rule says', () => {
  const step = map.SKILL_STEPS.find((s) => s.why?.decision === 'count_on_start');
  assert.ok(step);
  const p = buildStepContentPrompt(step);
  assert.ok(p.includes('Start at the bigger number, then count on the smaller one.'));
  const withWhy = (explanation) => validateStepContent(step, { ...goodFor(step), why: { childPrompt: 'Where do we start?', explanation } });
  assert.equal(withWhy('We start at the bigger number and count on the smaller one.').ok, true);
  assert.equal(withWhy('Start with the bigger one and count on, it is quicker.').ok, true);
  const wrong = withWhy('We start with the first number and then we add.');
  assert.equal(wrong.ok, false);
  assert.ok(wrong.problems.some((x) => x.includes('why.explanation')));
  assert.equal(withWhy('Because it is fun and the sun is out.').ok, false);
});

test('story names must come from the Kenyan name list', () => {
  assert.ok(KENYAN_FIRST_NAMES.includes('Amina') && KENYAN_FIRST_NAMES.includes('Nekesa'));
  const g = goodFor(wordStep);
  g.stories[0].names = ['amina', 'JUMA'];
  assert.equal(validateStepContent(wordStep, g).ok, true); // no expectedNames given: any two names on the list
  g.stories[0].names = ['Amina', 'Bob'];
  const r = validateStepContent(wordStep, g);
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((x) => x.includes('Bob')));
});

test('wording limits: short, plain, no praise or filler', () => {
  assert.deepEqual([LIMITS.intro, LIMITS.line, LIMITS.sentence, LIMITS.childPrompt, LIMITS.explanation], [10, 12, 15, 10, 20]);
  assert.ok(BANNED_PHRASES.includes('well done'));
  const p = buildStepContentPrompt(wordStep);
  assert.ok(/knows nothing/i.test(p) && /what it means/i.test(p));
  const g = goodFor(wordStep);
  const bad = (mut) => { const c = JSON.parse(JSON.stringify(g)); mut(c); return validateStepContent(wordStep, c); };
  assert.equal(validateStepContent(wordStep, g).ok, true);
  assert.equal(bad((c) => { c.showMe.stages[0].intro = Array(11).fill('w').join(' '); }).ok, false);
  assert.equal(bad((c) => { c.showMe.stages[0].lines[0] = Array(13).fill('w').join(' '); }).ok, false);
  assert.equal(bad((c) => { c.showMe.stages[0].lines.push('One more.'); }).ok, false);
  assert.equal(bad((c) => { c.showMe.stages[0].lines = ['Only one.']; }).ok, false);
  assert.equal(bad((c) => { c.stories[0].sentence = 'Amina has {a} eggs. Juma has {b} eggs.'; }).ok, false);
  assert.equal(bad((c) => { c.stories[0].sentence = Array(16).fill('w').join(' ') + ' {a} {b}'; }).ok, false);
  assert.equal(bad((c) => { c.why.childPrompt = Array(11).fill('w').join(' '); }).ok, false);
  assert.equal(bad((c) => { c.why.explanation = ruleOf(wordStep) + ' It is true. It is so.'; }).ok, false);
  for (const phrase of ['Let us look at {a}.', 'Great job with {b}.', 'We look at {a}!']) {
    assert.equal(bad((c) => { c.showMe.stages[0].lines[0] = phrase; }).ok, false, phrase);
  }
});

test('the real DeepSeek 1A4 reply fails validation', () => {
  const reply = {
    ...goodFor(multiStep),
    showMe: {
      stages: [
        { stageIndex: 0, intro: 'Today we will learn to add two small numbers to make ten or less.', lines: ['Look at {a} and {b}.', 'So {a} and {b} together make {answer}. Well done!'] },
        stageEntry(1)
      ]
    }
  };
  const r = validateStepContent(multiStep, reply);
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((x) => x.includes('today we will')));
  assert.ok(r.problems.some((x) => x.includes('well done')));
  assert.ok(r.problems.some((x) => x.includes('words (maximum')));
});

const methodIds = [...new Set(map.SKILL_STEPS.flatMap((s) => s.stages.filter((x) => x.kind === 'method').map((x) => x.tool)))];

test('ROLE_HINTS covers every method used in the skill map and the prompt states the roles per stage', () => {
  for (const id of methodIds) assert.ok(ROLE_HINTS[id], `missing ROLE_HINTS for ${id}`);
  const p = buildStepContentPrompt(multiStep);
  assert.ok(p.includes('{big} is the bigger of the two numbers: the number you start on'));
  assert.ok(p.includes('{small} is the smaller of the two numbers'));
  assert.ok(p.includes('{answer} is the number where you land'));
  assert.ok(/Never use \{answer\} as a number of hops/.test(p));
  const pack = map.SKILL_STEPS.find((s) => s.stages.length && s.stages.every((x) => x.kind === 'pack'));
  assert.ok(buildStepContentPrompt(pack).includes('Placeholders for this stage: none'));
});

test('validator rejects wrong maths wording: {answer} or {a} as a count of hops', () => {
  const countOnIdx = multiStep.stages.findIndex((x) => x.kind === 'method' && x.tool === 'count_on');
  assert.ok(countOnIdx >= 0);
  const withLine = (line) => {
    const c = goodFor(multiStep);
    c.showMe.stages.find((e) => e.stageIndex === countOnIdx).lines[0] = line;
    return validateStepContent(multiStep, c);
  };
  assert.equal(withLine('Look at {big}, then hop {small} times to land on {answer}.').ok, true);
  for (const line of ['Hop {answer} times and stop.', 'Make {answer} hops now.', 'Hop {answer} on the line.', 'Jump {answer} along it.', 'Hop {a} times on it.', 'Jump {a} on the line.', 'Take {a} hops on it.', 'Hop {b} times on it.', 'Hop {big} times on it.']) {
    const r = withLine(line);
    assert.equal(r.ok, false, line);
    assert.ok(r.problems.some((x) => x.includes('wrong maths wording')), line);
  }
  // count_up_missing: {answer} really is the number of hops
  const miss = map.SKILL_STEPS.find((s) => s.stages.some((x) => x.tool === 'count_up_missing'));
  const mi = miss.stages.findIndex((x) => x.tool === 'count_up_missing');
  const c = goodFor(miss);
  c.showMe.stages.find((e) => e.stageIndex === mi).lines[0] = 'Look, hop {answer} times to reach {b}.';
  assert.equal(validateStepContent(miss, c).ok, true);
});

test('validator rejects duplicate name pairs and duplicate things within one step', () => {
  const g = goodFor(wordStep);
  const bad = (mut) => { const c = JSON.parse(JSON.stringify(g)); mut(c); return validateStepContent(wordStep, c); };
  const names = bad((c) => { c.stories[1].names = [c.stories[0].names[1].toLowerCase(), c.stories[0].names[0].toUpperCase()]; });
  assert.equal(names.ok, false);
  assert.ok(names.problems.some((x) => x.includes('name pair')));
  const things = bad((c) => { c.stories[2].thing = 'Mangoes'; });
  assert.equal(things.ok, false);
  assert.ok(things.problems.some((x) => x.includes('thing')));
});

test('prompt asks for variety, lists things and settings to avoid, and fixes the names per story', () => {
  const p = buildStepContentPrompt(wordStep, { avoid: { names: ['Amina', 'Juma'], things: ['mangoes'], settings: ['at the market'] } });
  assert.ok(!p.includes('Do not reuse these names'));
  assert.ok(p.includes('Do not reuse these things') && p.includes('mangoes'));
  assert.ok(p.includes('Do not reuse these settings') && p.includes('at the market'));
  assert.ok(/different thing and a different setting/.test(p));
  assert.ok(!buildStepContentPrompt(wordStep).includes('Do not reuse these things'));
  const pairs = expectedNamesFor(wordStep);
  assert.ok(p.includes('Use exactly these names') && p.includes(`story 1: ${pairs[0][0]} and ${pairs[0][1]}`) && p.includes(`story 5: ${pairs[4][0]} and ${pairs[4][1]}`));
});

test('service: sub-strand run passes earlier names, things and settings to later steps', async () => {
  const steps = map.SKILL_STEPS.filter((s) => s.stages.some((x) => x.kind === 'word'));
  const group = steps.filter((s) => s.grade === steps[0].grade && s.subStrand === steps[0].subStrand);
  assert.ok(group.length >= 2);
  const store = fakeStore();
  const prompts = [];
  const provider = { name: 'fake', generateContent: async ({ prompt }) => { prompts.push(prompt); const id = prompt.match(/Skill: (.*)/)[1]; return { text: JSON.stringify(goodFor(map.SKILL_STEPS.find((s) => s.title === id && s.grade === group[0].grade))) }; } };
  const svc = createStepContentService({ store, getExemplars: async () => '' });
  const results = await svc.generateSubStrand(group[0].grade, group[0].subStrand, { provider });
  assert.ok(results.filter((r) => r.ok).length >= 2, JSON.stringify(results.map((r) => r.problems)));
  assert.ok(!prompts[0].includes('Do not reuse these things'));
  const later = prompts.find((p, i) => i > 0 && p.includes('Do not reuse these things'));
  assert.ok(later, 'a later prompt lists things to avoid');
  assert.ok(later.includes('mangoes') && later.includes('at the market'));
  assert.ok(prompts.every((p) => !p.includes('Do not reuse these names') && p.includes('"stories"') === p.includes('Use exactly these names')));
});

test('service: up to 2 retries (3 attempts), each sends the specific problems back', async () => {
  const run = async (replies) => {
    const store = fakeStore();
    const prompts = [];
    const provider = { name: 'fake', generateContent: async ({ prompt }) => { prompts.push(prompt); return { text: replies.shift() ?? '{}' }; } };
    const svc = createStepContentService({ store, getExemplars: async () => '' });
    const res = await svc.generateStepContent(wordStep.id, { provider });
    return { res, prompts, store };
  };
  const badReply = JSON.stringify({ showMe: { stages: [{ stageIndex: 0, intro: 'Has 5 digits', lines: ['a', 'b'] }] } });
  const ok = await run([badReply, badReply, JSON.stringify(goodFor(wordStep))]);
  assert.equal(ok.res.ok, true);
  assert.equal(ok.prompts.length, 3);
  assert.ok(ok.prompts[2].includes('rejected for these problems') && ok.prompts[2].includes('digit'));
  const fail = await run([badReply, badReply, badReply, JSON.stringify(goodFor(wordStep))]);
  assert.equal(fail.res.ok, false);
  assert.equal(fail.prompts.length, 3);
  assert.equal(fail.store.rows.length, 0);
});

// ---- second DeepSeek run fixes -------------------------------------------------------------------------------------

const only = (step, tool) => step.stages.findIndex((x) => x.kind === 'method' && x.tool === tool);
const withLines = (step, idx, lines) => {
  const c = goodFor(step);
  c.showMe.stages.find((e) => e.stageIndex === idx).lines = lines;
  if (c.why) c.why.explanation = c.why.explanation.replace(/\d+/g, 'ten'); // the rule text of some decisions holds digits
  return validateStepContent(step, c);
};

test('count_on: {big} and {small} are filled per item, whichever way round a and b are', () => {
  const idx = only(multiStep, 'count_on');
  const content = validateStepContent(multiStep, (() => { const c = goodFor(multiStep); c.showMe.stages.find((e) => e.stageIndex === idx).lines = ['Look at the bigger number {big}.', 'Hop on {small} times.']; return c; })());
  assert.equal(content.ok, true, content.problems.join(';'));
  // several seeds, so items with a < b and a > b both occur
  const orders = new Set();
  for (let seed = 1; seed <= 40; seed++) {
    const act = buildActivity(multiStep, { stageIndex: idx, rounds: [] }, { grade: 1, showMe: true, seed, content: content.content });
    const show = act.items[0];
    const n = show.numbers;
    orders.add(n.a < n.b ? 'a<b' : 'a>=b');
    assert.equal(show.narration.lines[0], `Look at the bigger number ${Math.max(n.a, n.b)}.`);
    assert.equal(show.narration.lines[1], `Hop on ${Math.min(n.a, n.b)} times.`);
  }
  assert.ok(orders.size >= 1);
  assert.ok(buildStepContentPrompt(multiStep).includes('Whenever you say bigger or smaller, use {big} and {small}'));
});

test('validator rejects bigger or smaller next to {a} or {b}', () => {
  const idx = only(multiStep, 'count_on');
  for (const line of ['Look at the bigger number {a}.', 'Look at {b}, the smaller one.', 'Look at the biggest of {a}.', 'See the smallest number {b}.']) {
    const r = withLines(multiStep, idx, [line, 'Hop on from {big}.']);
    assert.equal(r.ok, false, line);
    assert.ok(r.problems.some((x) => x.includes('bigger or smaller')), line);
  }
  assert.equal(withLines(multiStep, idx, ['Look at the bigger number {big}.', 'Hop on {small} times.']).ok, true);
});

test('add_three: {c} is filled from the item and {a}, {b}, {c} must all appear', () => {
  const step = map.getStep('1A5');
  assert.ok(!step.stages.some((x) => x.kind === 'word'));
  assert.equal(step.gap, 'Word problems with three numbers not built yet');
  const p = buildStepContentPrompt(step);
  assert.ok(p.includes('{c} is the third number'));
  assert.ok(!p.includes('Each story'));
  assert.ok(!p.includes('"stories"'));
  const idx = only(step, 'add_three');
  const bad = withLines(step, idx, ['Look at {a} and {b}.', 'Add them to make {answer}.']);
  assert.equal(bad.ok, false);
  assert.ok(bad.problems.some((x) => x.includes('{c}')));
  const good = withLines(step, idx, ['Look at {a}, {b} and {c}.', 'Add them to make {answer}.']);
  assert.equal(good.ok, true, good.problems.join(';'));
  const a = buildActivity(step, null, { grade: 1, showMe: true, seed: 2, content: good.content });
  const show = a.items.find((i) => i.mode === 'show');
  const n = show.numbers;
  assert.equal(show.narration.lines[0], `Look at ${n.a}, ${n.b} and ${n.c}.`);
  // {c} is refused in methods that have only two numbers
  assert.equal(withLines(multiStep, only(multiStep, 'count_on'), ['Look at {c}.', 'Hop on from {big}.']).ok, false);
  for (const id of ['1A5', '2A4', '3A3']) assert.equal(hasWordStageOf(map.getStep(id)), false, id);
});
const hasWordStageOf = (step) => step.stages.some((x) => x.kind === 'word');

test('skip_count: {step} is the jump size filled from the item; {b} each time is refused', () => {
  const step = map.getStep('1A7');
  const idx = only(step, 'skip_count');
  assert.deepEqual(ROLE_HINTS.skip_count.extra && Object.keys(ROLE_HINTS.skip_count.extra), ['step']);
  const p = buildStepContentPrompt(step);
  assert.ok(p.includes('{step} is the jump size'));
  assert.ok(p.includes('Never use {b} in this stage'));
  for (const line of ['Look at the line. Jump {b} each time.', 'Make jumps of {b} on the line.']) {
    const r = withLines(step, idx, ['Look at {a} on the line.', line]);
    assert.equal(r.ok, false, line);
    assert.ok(r.problems.some((x) => x.includes('{step}')), line);
  }
  const good = withLines(step, idx, ['Look at {a} on the line.', 'Jump forward {step} each time.']);
  assert.equal(good.ok, true, good.problems.join(';'));
  const a = buildActivity(step, { stageIndex: idx, rounds: [] }, { grade: 1, showMe: true, seed: 3, content: good.content });
  const show = a.items.find((i) => i.mode === 'show');
  assert.equal(show.method, 'skip_count');
  assert.equal(show.narration.lines[1], `Jump forward ${show.numbers.b} each time.`);
});

test('line 1 of every Show me stage must start with Look or See', () => {
  const idx = showMeStageIndexes(multiStep)[0];
  for (const first of ['look at the dots.', 'See the dots.', ' LOOK at {a}.']) assert.equal(withLines(multiStep, idx, [first, 'Add {b} more.']).ok, true, first);
  for (const first of ['Add {b} more.', 'Now look at {a}.', 'Seeing {a} dots.']) {
    const r = withLines(multiStep, idx, [first, 'Look at {a}.']);
    assert.equal(r.ok, false, first);
    assert.ok(r.problems.some((x) => x.includes('"Look" or "See"')), first);
  }
  assert.ok(buildStepContentPrompt(multiStep).includes('line 1 tells the child what to look at and starts with "Look" or "See"'));
});

test('pack stages: the prompt carries the tool task text and asks for concrete actions', () => {
  const step = map.getStep('1A7');
  const p = buildStepContentPrompt(step);
  const hc = p.split('\n').find((l) => l.includes('Hundred chart'));
  assert.ok(hc);
  assert.ok(p.includes('Move on the chart (+10 goes down, -10 up, +1 right, -1 left)'));
  assert.ok(p.includes('Put your finger on'));
  assert.ok(p.includes('Never write vague lines like "count on by the pattern shown"'));
  const col = map.getStep('1A6');
  assert.ok(buildStepContentPrompt(col).includes('Add by moving (Add a 2-digit number: move the tens, then the ones)'));
  assert.ok(buildStepContentPrompt(step).includes('Only the tens column changes'));
  // method stages do not get the pack hint
  assert.ok(!buildStepContentPrompt(map.getStep('1A5')).includes('Put your finger on'));
});

test('names: distinct pairs per story, neighbouring steps never share a name, validator enforces them', () => {
  const steps = map.SKILL_STEPS;
  for (let i = 0; i + 1 < steps.length; i++) {
    const x = expectedNamesFor(steps[i]);
    const y = expectedNamesFor(steps[i + 1]);
    assert.equal(x.length, 5);
    assert.equal(new Set(x.map((p) => [...p].sort().join('|'))).size, 5, steps[i].id);
    const xs = new Set(x.flat());
    assert.ok(!y.flat().some((n) => xs.has(n)), `${steps[i].id} and ${steps[i + 1].id} share a name`);
    for (const pair of x) assert.ok(pair[0] !== pair[1] && pair.every((n) => KENYAN_FIRST_NAMES.includes(n)));
  }
  const want = expectedNamesFor(wordStep);
  const g = goodFor(wordStep);
  assert.equal(validateStepContent(wordStep, g, { expectedNames: want }).ok, true);
  g.stories[1].names = [want[1][1], want[1][0]]; // order does not matter
  assert.equal(validateStepContent(wordStep, g, { expectedNames: want }).ok, true);
  g.stories[2].names = ['Amina', 'Juma'];
  const r = validateStepContent(wordStep, g, { expectedNames: want });
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((x) => x.includes(`must be exactly ${want[2][0]} and ${want[2][1]}`)));
});
