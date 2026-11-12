import test from 'node:test';
import assert from 'node:assert/strict';
import * as map from '../engine/skillMap/index.js';
import { buildStepContentPrompt, validateStepContent } from '../engine/content/stepContent.js';
import { createStepContentService } from '../admin/services/stepContentService.js';
import { buildActivity } from '../engine/rules/activity.js';
import { getMethod } from '../engine/methods/index.js';

const wordStep = map.SKILL_STEPS.find((s) => s.stages.some((x) => x.kind === 'word') && s.why);
const methodStep = map.SKILL_STEPS.find((s) => s.stages[0]?.kind === 'method');

const goodFor = (step) => ({
  showMe: { intro: 'Today we learn to join two groups.', lines: ['Look, we start with {a}.', 'Now we add {b} more.', 'We end with {answer}.'] },
  ...(step.stages.some((s) => s.kind === 'word')
    ? {
        stories: [1, 2, 3].map((i) => ({ setting: 'at the market', names: ['Wanjiru', 'Otieno'], thing: 'mangoes', sentence: `Wanjiru has {a} mangoes and Otieno has {b}. Story ${'x'.repeat(i)}` }))
      }
    : {}),
  ...(step.why ? { why: { childPrompt: 'Why did we choose that?', explanation: 'Because it fits the rule we saw.' } } : {})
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
  assert.equal(bad((c) => { c.showMe.lines[0] = 'We have 5 here {a}'; }).ok, false);
  assert.equal(bad((c) => { delete c.showMe; }).ok, false);
  assert.equal(bad((c) => { delete c.why; }).ok, false);
  assert.equal(bad((c) => { delete c.stories; }).ok, false);
  assert.equal(bad((c) => { c.showMe.lines[0] = 'Use {c} now'; }).ok, false);
  assert.equal(bad((c) => { c.showMe.intro = Array(30).fill('word').join(' '); }).ok, false);
  assert.equal(bad((c) => { c.stories[0].sentence = 'Only {a} here'; }).ok, false);
  assert.equal(bad((c) => { c.stories[0].names = ['One']; }).ok, false);
  assert.equal(bad((c) => { c.why.explanation = Array(41).fill('w').join(' '); }).ok, false);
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
  const replies = [JSON.stringify({ showMe: { intro: 'Has 5 digits', lines: ['a', 'b'] } }), JSON.stringify(goodFor(wordStep))];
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
  edited.showMe.intro = 'We learn to add.';
  assert.equal((await svc.updateDraft(ok.row.id, edited)).content.showMe.intro, 'We learn to add.');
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
