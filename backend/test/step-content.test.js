import test from 'node:test';
import assert from 'node:assert/strict';
import * as map from '../engine/skillMap/index.js';
import { buildStepContentPrompt, validateStepContent, KENYAN_FIRST_NAMES, LIMITS, BANNED_PHRASES, showMeStageIndexes } from '../engine/content/stepContent.js';
import { createStepContentService } from '../admin/services/stepContentService.js';
import { buildActivity } from '../engine/rules/activity.js';
import { getMethod } from '../engine/methods/index.js';
import { registry } from '../engine/core/registry.js';

const wordStep = map.SKILL_STEPS.find((s) => s.stages.some((x) => x.kind === 'word') && s.why);
const methodStep = map.SKILL_STEPS.find((s) => s.stages[0]?.kind === 'method');

const ruleOf = (step) => (registry.catalog().decisions.find((d) => d.id === step.why?.decision)?.rule || '').split(/\s+/).slice(0, 18).join(' ');
const stageEntry = (i) => ({ stageIndex: i, intro: 'Today we learn to join two groups.', lines: ['Look, we start with {a}.', 'Now we add {b} more.', 'We end with {answer}.'] });

const goodFor = (step) => ({
  showMe: { stages: showMeStageIndexes(step).map(stageEntry) },
  ...(step.stages.some((s) => s.kind === 'word')
    ? {
        stories: [1, 2, 3].map((i) => ({ setting: 'at the market', names: ['Wanjiru', 'Otieno'], thing: 'mangoes', sentence: `Wanjiru has {a} mangoes and Otieno has {b} ${'more '.repeat(i).trim()}.` }))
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
  assert.ok(buildStepContentPrompt(wordStep).includes(KENYAN_FIRST_NAMES.join(', ')));
  const g = goodFor(wordStep);
  g.stories[0].names = ['amina', 'JUMA'];
  assert.equal(validateStepContent(wordStep, g).ok, true);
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
