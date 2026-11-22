import test from 'node:test';
import assert from 'node:assert/strict';
import * as map from '../engine/skillMap/index.js';
import {
  buildStepContentPrompt, validateStepContent, KENYAN_FIRST_NAMES, LIMITS, storySentenceLimit, BANNED_PHRASES, STORY_GUIDE, expectedNamesFor, expectedThingsFor, KENYAN_THINGS, sameThing, hasWordStage, storyTypesOf
} from '../engine/content/stepContent.js';
import { createStepContentService } from '../admin/services/stepContentService.js';
import { buildActivity } from '../engine/rules/activity.js';
import { narrationForStage, whyForStep } from '../engine/content/engineNarration.js';

const wordStep = map.SKILL_STEPS.find((s) => s.id === '1S3'); // taking_away, has a why question
const noWordStep = map.SKILL_STEPS.find((s) => s.stages.length && !hasWordStage(s));
const stepOfType = (t) => map.SKILL_STEPS.find((s) => storyTypesOf(s).includes(t));

// Story sentences: at most 5 words (the Grade 1 cap); {a} and {b} each count as one word.
const SENTENCE = {
  joining: () => '{a} here, {b} more come.',
  taking_away: () => '{a} here, one eats {b}.',
  part_whole: () => '{a} red and {b} other.',
  comparing: () => '{a} is more than {b}.',
  equal_groups: () => '{a} bags, {b} in each.',
  sharing: () => 'Share {a} equally among {b}.'
};
const SETTINGS = ['at the market', 'on the shamba', 'at school', 'in the matatu', 'at home'];

const goodFor = (step, count = 3) => {
  const type = storyTypesOf(step)[0];
  const names = expectedNamesFor(step);
  const things = expectedThingsFor(step);
  return { stories: Array.from({ length: count }, (_, i) => ({ setting: SETTINGS[i], names: names[i], thing: things[i], sentence: SENTENCE[type](things[i]) })) };
};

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
const fakeProvider = (replies, prompts = []) => ({ name: 'fake', generateContent: async ({ prompt }) => { prompts.push(prompt); return { text: replies.shift() ?? '{}' }; } });

test('prompt asks only for stories, with the engine names, and explains the story type', () => {
  const p = buildStepContentPrompt(wordStep);
  assert.ok(p.includes('"stories"'));
  for (const gone of ['showMe', 'intro', 'Show me', '"why"', 'childPrompt', 'explanation', 'lines']) assert.ok(!p.includes(gone), `prompt still mentions ${gone}`);
  const pairs = expectedNamesFor(wordStep);
  assert.ok(p.includes(`story 1: ${pairs[0][0]} and ${pairs[0][1]}`) && p.includes(`story 5: ${pairs[4][0]} and ${pairs[4][1]}`));
  assert.ok(/Kenyan/.test(p) && p.includes(`at most ${storySentenceLimit(wordStep)} words`) && p.includes('{a} and {b}'));
  assert.ok(/One named child does the action/.test(p));
  assert.ok(/its own thing/.test(p) && /different setting/.test(p));
});

test('the prompt explains the step\'s story type: meaning, what {a} and {b} are, and the words the sentence needs', () => {
  const seen = new Set();
  for (const s of map.SKILL_STEPS.filter(hasWordStage)) for (const t of storyTypesOf(s)) {
    const p = buildStepContentPrompt(s);
    const g = STORY_GUIDE[t];
    assert.ok(g, `no guide for ${t}`);
    assert.ok(p.includes(`Story type "${t}"`) && p.includes(g.meaning) && p.includes(`{a} is ${g.a}`) && p.includes(`{b} is ${g.b}`) && p.includes(g.words[0]), `${s.id} ${t}`);
    seen.add(t);
  }
  assert.deepEqual([...seen].sort(), ['comparing', 'equal_groups', 'joining', 'sharing', 'taking_away']);
  assert.ok(buildStepContentPrompt(stepOfType('taking_away')).includes('eats, gives away, loses'));
});

test('a step with no word stage gets no prompt and nothing to validate', () => {
  assert.ok(noWordStep);
  assert.equal(buildStepContentPrompt(noWordStep), '');
  assert.deepEqual(validateStepContent(noWordStep, '{}'), { ok: true, content: {}, problems: [] });
});

test('prompt lists settings to avoid; things are assigned, not avoided', () => {
  const p = buildStepContentPrompt(wordStep, { avoid: { names: ['Amina'], things: ['mangoes'], settings: ['at the market'] } });
  assert.ok(!p.includes('Do not reuse these names'));
  assert.ok(!p.includes('Do not reuse these things'));
  assert.ok(p.includes('Do not reuse these settings') && p.includes('at the market'));
  assert.ok(!buildStepContentPrompt(wordStep).includes('Do not reuse these settings'));
});

test('each story is assigned a thing: distinct per story, neighbouring steps share none, story 1 differs between steps', () => {
  assert.equal(new Set(KENYAN_THINGS).size, KENYAN_THINGS.length);
  assert.ok(KENYAN_THINGS.length >= 30);
  const steps = map.SKILL_STEPS;
  for (let i = 0; i + 1 < steps.length; i++) {
    const x = expectedThingsFor(steps[i]);
    const y = expectedThingsFor(steps[i + 1]);
    assert.equal(new Set(x).size, x.length, steps[i].id);
    assert.ok(!y.some((t) => x.includes(t)), `${steps[i].id} and ${steps[i + 1].id} share a thing`);
  }
  // the first stories of the 8 Grade 1 subtraction steps are all different
  const firsts = map.SKILL_STEPS.filter((s) => /^1S/.test(s.id) && hasWordStage(s)).map((s) => expectedThingsFor(s)[0]);
  assert.ok(firsts.length >= 3);
  assert.equal(new Set(firsts).size, firsts.length);
  const first30 = steps.slice(0, 30).map((s) => expectedThingsFor(s)[0]);
  assert.equal(new Set(first30).size, 30);
  const p = buildStepContentPrompt(wordStep);
  const t = expectedThingsFor(wordStep);
  assert.ok(p.includes(`story 1 thing: ${t[0]}`) && p.includes(`story 5 thing: ${t[4]}`));
});

test('validator rejects a story whose thing is not the assigned one (singular or plural is fine)', () => {
  const want = expectedThingsFor(wordStep);
  const expectedThings = want;
  assert.equal(validateStepContent(wordStep, goodFor(wordStep), { expectedThings }).ok, true);
  const c = goodFor(wordStep);
  c.stories[1].thing = want[1] === 'eggs' ? 'books' : 'eggs';
  const r = validateStepContent(wordStep, c, { expectedThings });
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((x) => x.includes('stories[1].thing must be')));
  const single = goodFor(wordStep);
  single.stories[0].thing = 'Mango';
  assert.equal(validateStepContent(wordStep, single, { expectedThings: ['mangoes', ...want.slice(1)] }).ok, true);
  assert.ok(sameThing('mango', 'mangoes') && sameThing('shoe', 'shoes') && sameThing('leaf', 'leaves') && sameThing('maize cob', 'maize cobs') && sameThing('the eggs', 'eggs'));
  assert.ok(!sameThing('mango', 'oranges') && !sameThing('bottle tops', 'tops'));
});

test('validator accepts a good reply (also in a code fence) and keeps only the stories', () => {
  const good = goodFor(wordStep);
  const r = validateStepContent(wordStep, good);
  assert.equal(r.ok, true, r.problems.join(';'));
  assert.deepEqual(Object.keys(r.content), ['stories']);
  const fenced = validateStepContent(wordStep, '```json\n' + JSON.stringify({ ...good, extra: 1 }) + '\n```');
  assert.equal(fenced.ok, true);
  assert.deepEqual(Object.keys(fenced.content), ['stories']);
  assert.equal(fenced.content.stories.length, 3);
});

test('validator rejects bad stories', () => {
  const bad = (mutate) => { const c = goodFor(wordStep); mutate(c); return validateStepContent(wordStep, c); };
  assert.equal(bad((c) => { delete c.stories; }).ok, false);
  assert.equal(bad((c) => { c.stories = c.stories.slice(0, 2); }).ok, false);
  assert.equal(bad((c) => { c.stories[0].sentence = 'Only {a} here and one child eats some.'; }).ok, false);
  assert.equal(bad((c) => { c.stories[0].sentence = 'One child has 5 mangoes and eats {b} of {a}.'; }).ok, false);
  assert.equal(bad((c) => { c.stories[0].sentence = 'A child has {a} mangoes and eats {b}, then {answer} remain.'; }).ok, false);
  assert.equal(bad((c) => { c.stories[0].sentence = 'A child has {a} {c} mangoes and eats {b} of them.'; }).ok, false);
  assert.equal(bad((c) => { c.stories[0].sentence = `A child eats ${Array(LIMITS.sentence).fill('{a}').join(' ')} and {b} mangoes.`; }).ok, false);
  assert.equal(bad((c) => { c.stories[0].names = ['One']; }).ok, false);
  assert.equal(bad((c) => { c.stories[1].sentence = 'Well done, a child eats {b} of {a} mangoes!'; }).ok, false);
  assert.equal(validateStepContent(wordStep, 'not json').ok, false);
});

test('story names must come from the Kenyan name list; names are enforced per story and never repeated', () => {
  assert.ok(KENYAN_FIRST_NAMES.includes('Amina') && KENYAN_FIRST_NAMES.includes('Nekesa'));
  const g = goodFor(wordStep);
  g.stories[0].names = ['Amina', 'Bob'];
  const r = validateStepContent(wordStep, g);
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((x) => x.includes('Bob')));

  const steps = map.SKILL_STEPS;
  for (let i = 0; i + 1 < steps.length; i++) {
    const x = expectedNamesFor(steps[i]);
    const y = expectedNamesFor(steps[i + 1]);
    assert.equal(new Set(x.map((p) => [...p].sort().join('|'))).size, 5, steps[i].id);
    const xs = new Set(x.flat());
    assert.ok(!y.flat().some((n) => xs.has(n)), `${steps[i].id} and ${steps[i + 1].id} share a name`);
  }
  const want = expectedNamesFor(wordStep);
  const h = goodFor(wordStep);
  assert.equal(validateStepContent(wordStep, h, { expectedNames: want }).ok, true);
  h.stories[1].names = [want[1][1], want[1][0]];
  assert.equal(validateStepContent(wordStep, h, { expectedNames: want }).ok, true);
  h.stories[2].names = ['Amina', 'Juma'];
  const bad = validateStepContent(wordStep, h, { expectedNames: want });
  assert.equal(bad.ok, false);
  assert.ok(bad.problems.some((x) => x.includes(`must be exactly ${want[2][0]} and ${want[2][1]}`)));
  const dup = goodFor(wordStep);
  dup.stories[1].names = dup.stories[0].names;
  dup.stories[1].thing = dup.stories[0].thing;
  const d = validateStepContent(wordStep, dup);
  assert.ok(d.problems.some((x) => x.includes('repeats the name pair')) && d.problems.some((x) => x.includes('repeats an earlier story')));
});

test('stories must show the story type: an action, not just who has what', () => {
  const check = (step, sentence) => {
    const c = goodFor(step);
    c.stories[0].sentence = sentence;
    return validateStepContent(step, c);
  };
  const take = stepOfType('taking_away');
  const r = check(take, '{a} here, a friend {b}.');
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((x) => x.includes('does not show the story')));
  assert.equal(check(take, '{a} here, one gives {b}.').ok, true);
  assert.equal(check(take, 'Amina eats {b} of {a}.').ok, true);
  assert.equal(check(stepOfType('joining'), '{a} here, a friend {b}.').ok, false);
  assert.equal(check(stepOfType('joining'), '{a} here, {b} more come.').ok, true);
  assert.equal(check(stepOfType('comparing'), '{a} eggs, a friend {b}.').ok, false);
  { const r2 = check(stepOfType('comparing'), '{a} eggs, fewer {b}.'); assert.equal(r2.ok, true, r2.problems.join(';')); }
  assert.equal(check(stepOfType('equal_groups'), '{a} bags and {b} mangoes.').ok, false);
  assert.equal(check(stepOfType('sharing'), '{a} mangoes, {b} children.').ok, false);
  // every story type's own example sentence passes
  for (const t of Object.keys(SENTENCE)) {
    const s = stepOfType(t);
    if (s) assert.equal(validateStepContent(s, goodFor(s)).ok, true, t);
  }
});

test('awkward "A and B ... take away" wording is refused: one named child does the action', () => {
  const take = stepOfType('taking_away');
  const c = goodFor(take);
  const [x, y] = c.stories[0].names;
  c.stories[0].sentence = `${x} and ${y} take {a} {b}.`;
  const r = validateStepContent(take, c);
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((p) => p.includes('both children the subject')));
  c.stories[0].sentence = `${x} gives ${y} {b} {a}.`;
  assert.equal(validateStepContent(take, c).ok, true);
});

test('service: invalid then valid retry saves a draft; next version; approve flips previous approved', async () => {
  const store = fakeStore();
  const prompts = [];
  const provider = fakeProvider([JSON.stringify({ stories: [] }), JSON.stringify(goodFor(wordStep))], prompts);
  const svc = createStepContentService({ store, getExemplars: async () => '' });
  const res = await svc.generateStepContent(wordStep.id, { provider });
  assert.equal(res.ok, true);
  assert.equal(prompts.length, 2);
  assert.ok(prompts[1].includes('rejected for these problems') && prompts[1].includes('stories must have'));
  assert.equal(store.rows[0].status, 'draft');
  assert.equal(store.rows[0].version, 1);
  assert.deepEqual(Object.keys(store.rows[0].content), ['stories']);

  const again = await svc.generateStepContent(wordStep.id, { provider: fakeProvider([JSON.stringify(goodFor(wordStep))]) });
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

test('service: up to 2 retries (3 attempts); bad every time saves nothing; unknown step is ENGINE_SCOPE', async () => {
  const run = async (replies) => {
    const store = fakeStore();
    const prompts = [];
    const svc = createStepContentService({ store, getExemplars: async () => '' });
    const res = await svc.generateStepContent(wordStep.id, { provider: fakeProvider(replies, prompts) });
    return { res, prompts, store };
  };
  const badReply = JSON.stringify({ stories: [] });
  const ok = await run([badReply, badReply, JSON.stringify(goodFor(wordStep))]);
  assert.equal(ok.res.ok, true);
  assert.equal(ok.prompts.length, 3);
  const fail = await run([badReply, badReply, badReply, JSON.stringify(goodFor(wordStep))]);
  assert.equal(fail.res.ok, false);
  assert.equal(fail.prompts.length, 3);
  assert.equal(fail.store.rows.length, 0);
  const svc = createStepContentService({ store: fakeStore(), getExemplars: async () => '' });
  await assert.rejects(svc.generateStepContent('nope', { provider: fakeProvider([]) }), { code: 'ENGINE_SCOPE' });
});

test('service: a step with no word stage is "no stories needed": no AI call, nothing saved', async () => {
  const store = fakeStore();
  const prompts = [];
  const svc = createStepContentService({ store, getExemplars: async () => '' });
  const res = await svc.generateStepContent(noWordStep.id, { provider: fakeProvider([], prompts) });
  assert.equal(res.ok, true);
  assert.equal(res.skipped, true);
  assert.match(res.message, /No stories needed/);
  assert.equal(prompts.length, 0);
  assert.equal(store.rows.length, 0);
});

test('service: a sub-strand run asks only for steps with a word stage and passes earlier settings on', async () => {
  const group = map.SKILL_STEPS.filter((s) => s.grade === 1 && s.subStrand === 'addition' && s.stages.length);
  const withWords = group.filter(hasWordStage);
  assert.ok(withWords.length >= 2 && withWords.length < group.length, 'the group mixes word and non-word steps');
  const store = fakeStore();
  const prompts = [];
  const provider = { name: 'fake', generateContent: async ({ prompt }) => { prompts.push(prompt); const t = prompt.match(/Skill: (.*)/)[1]; return { text: JSON.stringify(goodFor(group.find((s) => s.title === t))) }; } };
  const svc = createStepContentService({ store, getExemplars: async () => '' });
  const results = await svc.generateSubStrand(1, 'addition', { provider });
  assert.equal(prompts.length, withWords.length);
  assert.equal(results.filter((r) => r.skipped).length, group.length - withWords.length);
  assert.ok(results.filter((r) => r.ok && !r.skipped).length >= 2, JSON.stringify(results.map((r) => r.problems)));
  assert.equal(store.rows.length, withWords.length);
  assert.ok(!prompts[0].includes('Do not reuse these settings'));
  const later = prompts.find((p, i) => i > 0 && p.includes('Do not reuse these settings'));
  assert.ok(later && later.includes('at the market') && !later.includes('Do not reuse these things'));
});

test('service: updateDraft keeps only stories; an old draft with showMe and why is still accepted', async () => {
  const store = fakeStore();
  const svc = createStepContentService({ store, getExemplars: async () => '' });
  const ok = await svc.generateStepContent(wordStep.id, { provider: fakeProvider([JSON.stringify(goodFor(wordStep))]) });
  await assert.rejects(svc.updateDraft(ok.row.id, { stories: [] }), { code: 'INVALID_CONTENT' });
  const old = { ...goodFor(wordStep), showMe: { stages: [{ stageIndex: 0, intro: 'Old words', lines: ['Look at it.', 'Do it.'] }] }, why: { childPrompt: 'Old?', explanation: 'Old.' } };
  const saved = await svc.updateDraft(ok.row.id, old);
  assert.deepEqual(Object.keys(saved.content), ['stories']);
});

test('activity: show items always get the engine narration; saved content only adds stories', () => {
  const step = map.getStep('1A4');
  const a = buildActivity(step, null, { grade: step.grade, showMe: true, seed: 3 });
  const show = a.items.find((i) => i.mode === 'show');
  assert.deepEqual(show.narration, narrationForStage(step, a.stageIndex, show));
  assert.ok(show.narration.lines.length >= 2 && a.items.filter((i) => i.mode !== 'show').every((i) => !i.narration));

  const wi = wordStep.stages.findIndex((s) => s.kind === 'word');
  const content = validateStepContent(wordStep, goodFor(wordStep)).content;
  const w = buildActivity(wordStep, { stageIndex: wi, rounds: [] }, { grade: wordStep.grade, seed: 5, content });
  assert.ok(w.items.length && w.items.every((i) => i.storyContext && i.storyContext.names.length === 2));
  const without = buildActivity(wordStep, { stageIndex: wi, rounds: [] }, { grade: wordStep.grade, seed: 5 });
  assert.ok(without.items.every((i) => !i.storyContext));
  const showWord = buildActivity(wordStep, { stageIndex: wi, rounds: [] }, { grade: wordStep.grade, showMe: true, seed: 5 }).items[0];
  assert.ok(showWord.narration.lines.length >= 2, 'a word stage show item has engine narration without any saved content');
});

test('activity: old saved content (showMe and why inside) still works; its showMe and why are ignored', () => {
  const step = wordStep;
  const wi = step.stages.findIndex((s) => s.kind === 'word');
  const oldContent = {
    ...goodFor(step),
    showMe: { intro: 'OLD INTRO', lines: ['OLD LINE ONE', 'OLD LINE TWO'] },
    why: { childPrompt: 'OLD PROMPT', explanation: 'OLD EXPLANATION' }
  };
  const st = { stageIndex: wi, rounds: [] };
  const a = buildActivity(step, st, { grade: step.grade, showMe: true, seed: 5, content: oldContent });
  assert.ok(a.items.every((i) => i.storyContext));
  assert.ok(!JSON.stringify(a).includes('OLD '));
  const lastNonWord = step.stages.reduce((m, s, i) => (s.kind !== 'word' ? i : m), -1);
  const learning = { stageIndex: lastNonWord, rounds: [{ stageIndex: lastNonWord, correct: true, hinted: false }] };
  const b = buildActivity(step, learning, { grade: step.grade, seed: 5, content: oldContent });
  assert.ok(b.why && b.why.childPrompt !== 'OLD PROMPT' && b.why.explanation !== 'OLD EXPLANATION');
  assert.equal(b.why.childPrompt, whyForStep(step).childPrompt);
});

test('1S3 and 2W7 no longer use decisions that do not fit their stages', () => {
  assert.equal(map.getStep('1S3').why.decision, 'back_next');
  assert.equal(map.getStep('2W7').why.decision, 'skip_next');
});

test('story sentences have a cap per grade: 5 words in Grade 1, 8 in Grades 2 and 3, and the prompt and the validator agree', () => {
  assert.deepEqual(LIMITS.sentenceByGrade, { 1: 5, 2: 8, 3: 8 });
  const g1 = map.SKILL_STEPS.find((s) => s.grade === 1 && hasWordStage(s));
  const g2 = map.SKILL_STEPS.find((s) => s.grade === 2 && hasWordStage(s));
  const g3 = map.SKILL_STEPS.find((s) => s.grade === 3 && hasWordStage(s));
  for (const [step, cap] of [[g1, 5], [g2, 8], [g3, 8]]) {
    assert.ok(step);
    assert.equal(storySentenceLimit(step), cap);
    assert.ok(buildStepContentPrompt(step).includes(`at most ${cap} words`), `grade ${step.grade} prompt`);
    const type = storyTypesOf(step)[0];
    const make = (words) => {
      const c = goodFor(step);
      c.stories[0].sentence = `${SENTENCE[type]()} ${Array(words).fill('x').join(' ')}`.trim().replace(/\.\s/, ' ').replace(/ x/g, ' x');
      return validateStepContent(step, c);
    };
    const base = SENTENCE[type]().replace(/\.$/, '').split(/\s+/).length;
    assert.equal(make(cap - base).ok, true, `grade ${step.grade}: exactly ${cap} words is fine`);
    const over = make(cap - base + 1);
    assert.equal(over.ok, false, `grade ${step.grade}: ${cap + 1} words is refused`);
    assert.ok(over.problems.some((x) => x.includes(`maximum ${cap}`)), over.problems.join(';'));
  }
});

test('the story prompt and validator refuse the praise and prompt phrases for children', () => {
  for (const phrase of ['well done', 'your turn', 'now you try', 'next one', 'do it on your own']) assert.ok(BANNED_PHRASES.includes(phrase), phrase);
  const c = goodFor(wordStep);
  c.stories[0].setting = 'your turn at school';
  assert.equal(validateStepContent(wordStep, c).ok, false);
});
