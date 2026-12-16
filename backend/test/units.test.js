// Unit metadata: detection, the export gate, chip order, the exported bundles, and the player's verdict.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { detectUnit, orderChoices, specFor, unitAnswerOk, unitErrors, unitInPrompt } from '../question-generation/lib/units.js';
import { unitReminder, unitVerdict } from '../../frontend/src/pages/learner/player/marking.ts';

const DIR = new URL('../../frontend/public/player-data/', import.meta.url);
const bundles = fs.readdirSync(DIR)
  .filter((f) => f.endsWith('.json') && f !== 'index.json')
  .map((f) => [f, JSON.parse(fs.readFileSync(new URL(f, DIR), 'utf8'))]);
const itemsOf = (b) => [b.youDoCheck, ...b.weDo, ...Object.values(b.bands).flat(), ...Object.values(b.partners ?? {}).flat()];

test('units: rates, percentages, money and units said outright are read from the question', () => {
  assert.equal(detectUnit({ prompt: 'What is the price of 1 kg? Type the number only.', stem: 'Imagine 2 kg of maize flour cost KSh 180.' })?.want, 'KSh per kg');
  assert.equal(detectUnit({ prompt: 'How many km does it travel per litre? Type the number only.', stem: 'A boda boda travels 45 km on 5 litres of petrol.' })?.want, 'km per litre');
  assert.equal(detectUnit({ prompt: 'How many litres per minute does tap A give? Type the number only.' })?.want, 'litres per minute');
  assert.equal(detectUnit({ prompt: 'Find the percentage increase. Type the number only, without the % sign.', stem: 'A price goes from KSh 40 to KSh 50.' })?.want, '%');
  assert.equal(detectUnit({ prompt: 'How much do 8 kg cost?', stem: 'Imagine 5 kg of sugar costs KSh 600.' })?.want, 'KSh');
  assert.equal(detectUnit({ prompt: 'How long is each piece, in metres?' })?.want, 'm');
  assert.equal(detectUnit({ prompt: 'Find its area in m^2.', stem: 'A square plot has sides of 2 m.' })?.want, 'm²');
  assert.equal(detectUnit({ prompt: 'What number shows the morning temperature?', stem: 'The temperature falls to 4 °C.' })?.want, '°C');
});

test('units: a real count noun is its own unit; arithmetic counts, ratios and logarithms get none', () => {
  const cups = detectUnit({ prompt: 'How many cups can be filled from the jerrycan?', stem: 'A jerrycan holds 4 litres.' });
  assert.equal(cups?.want, 'cups');
  assert.ok(cups.choices.includes('cups') && cups.choices.includes('litres'));
  assert.equal(detectUnit({ prompt: 'How many bags does it fill?', stem: 'It packs 81,000 kg into bags of 90 kg.' })?.want, 'bags');
  assert.equal(detectUnit({ prompt: 'How many battery packs can be made?', stem: 'Each battery pack uses 1/5 of a unit.' })?.want, 'battery packs');
  assert.equal(detectUnit({ prompt: 'How many full shifts can the rover work?' })?.want, 'shifts');
  assert.equal(detectUnit({ prompt: 'How many sheep does he have left?' })?.want, 'sheep');
  for (const prompt of [
    'How many halves fit into 3 wholes? Type the answer.',
    'How many times does 5/8 go into 5? Type the answer.',
    'How many primes are in the prime factorisation of 78? Count repeats too.',
    'How many steps are there on the number line from -9 to 3?',
    'How many units does it use in one session?',
    'How many groups of 50 people are there?',
    'How many 0.9 are in 17.1?',
  ]) assert.equal(detectUnit({ prompt }), null, prompt);
  assert.equal(detectUnit({ prompt: 'Write the ratio 2 kg : 10 kg in its simplest form.' }), null);
  assert.equal(detectUnit({ prompt: 'Find the common logarithm of that width in metres.', stem: 'A chip is 0.00001 m wide.' }), null);
  assert.equal(detectUnit({ prompt: 'How much does she save in week 4?', stem: 'She saves KSh 60 a week.' })?.want, 'KSh');
});

test('units: a hand-written unit (a count noun or rate) still gets 2 to 4 chips', () => {
  const spec = detectUnit({ prompt: 'How many bags does one acre give?', stem: 'A farmer harvests 120 bags of maize from 5 acres.', unit: 'bags' });
  assert.equal(spec.want, 'bags');
  assert.ok(spec.choices.length >= 2 && spec.choices.length <= 4);
  assert.ok(spec.choices.includes('bags'));
  assert.deepEqual(unitErrors(spec, 'How many bags does one acre give?'), []);
});

test('units: the export gate wants 2 to 4 distinct chips, the right one among them, and named in the question', () => {
  assert.deepEqual(unitErrors(specFor('kg'), 'A bag holds 5 kg of maize.'), []);
  assert.ok(unitErrors({ want: 'kg', choices: ['kg'] }, 'A bag holds 5 kg.').some((e) => /2 to 4/.test(e)));
  assert.ok(unitErrors({ want: 'kg', choices: ['kg', 'KSh', 'litres', 'hours', 'days'] }, 'A bag holds 5 kg.').some((e) => /2 to 4/.test(e)));
  assert.ok(unitErrors({ want: 'kg', choices: ['kg', 'KSh', 'KSh'] }, 'A bag holds 5 kg.').some((e) => /repeats/.test(e)));
  assert.ok(unitErrors({ want: 'kg', choices: ['g', 'KSh', 'KSh'] }, 'A bag holds 5 kg.').some((e) => /include the right unit/.test(e)));
  assert.ok(unitErrors({ want: 'kg', choices: ['kg', 'KSh'] }, 'A bag holds 5 litres.').some((e) => /does not appear/.test(e)));
  assert.equal(unitInPrompt({ want: 'KSh per kg' }, 'Two kilograms cost KSh 130.'), true);
  assert.equal(unitInPrompt({ want: 'km per litre' }, 'It travels 100 km on 8 litres.'), true);
  assert.equal(unitAnswerOk('12.5'), true);
  assert.equal(unitAnswerOk('4 hours'), false);
});

test('units: the right chip is shuffled the same way every time and is never invented or lost', () => {
  const spec = specFor('KSh per kg');
  const a = orderChoices(spec, 'RATIO-8.04|t-easy-flour|0');
  const b = orderChoices(spec, 'RATIO-8.04|t-easy-flour|0');
  assert.deepEqual(a, b);
  assert.deepEqual([...a.choices].sort(), [...spec.choices].sort());
  assert.ok(a.choices.includes(a.want));
  // Not always first: over the real exports the right chip sits in every position.
  const positions = new Set();
  for (const [, bnd] of bundles) for (const q of itemsOf(bnd)) if (q.unit) positions.add(q.unit.choices.indexOf(q.unit.want));
  assert.deepEqual([...positions].sort(), [0, 1, 2, 3]);
});

test('units: every exported unit is valid for its own question and sits only on a plain-number answer', () => {
  const failures = [];
  for (const [file, bnd] of bundles) {
    for (const q of itemsOf(bnd)) {
      if (!q.unit) continue;
      if (!unitAnswerOk(q.answer)) failures.push(`${file}: unit "${q.unit.want}" on "${q.answer}"`);
      for (const e of unitErrors(q.unit, q.prompt)) failures.push(`${file}: ${q.unit.want}: ${e}`);
    }
  }
  assert.deepEqual(failures, []);
});

test('units: all six families carry unit chips, with the expected unit on the anchor questions', () => {
  const byFamily = {};
  for (const [file, bnd] of bundles) {
    const fam = file.split('-')[0];
    byFamily[fam] = (byFamily[fam] ?? 0) + itemsOf(bnd).filter((q) => q.unit).length;
  }
  for (const fam of ['RATIO', 'DEC', 'FRAC', 'WHL', 'POW', 'INT']) {
    assert.ok((byFamily[fam] ?? 0) > 50, `${fam} has only ${byFamily[fam] ?? 0} unit questions`);
  }

  const get = (f) => bundles.find(([file]) => file === f)?.[1];
  assert.equal(get('RATIO-8.04.json').youDoCheck.unit.want, 'km per litre');
  assert.equal(get('RATIO-8.07.json').youDoCheck.unit.want, '%');
  assert.equal(get('RATIO-8.08.json').youDoCheck.unit.want, 'KSh');
  assert.equal(get('INT-8.01.json').youDoCheck.unit.want, 'KSh');
  assert.ok(get('DEC-7.02.json').bands.easy.some((q) => q.unit?.want === 'litres'));
  assert.ok(get('FRAC-7.04.json').bands.easy.some((q) => q.unit?.want === 'litres'));
  assert.ok(get('POW-7.02.json').bands.easy.some((q) => q.unit?.want === 'm²'));
  assert.ok(get('WHL-7.05.json').bands.exam.some((q) => q.unit?.want === '%'));
});

test('units: real-world count questions across families get their count noun as the chip; arithmetic counts stay plain', () => {
  const wants = (f) => new Set(itemsOf(bundles.find(([file]) => file === f)[1]).map((q) => q.unit?.want).filter(Boolean));
  const anchors = {
    'DEC-7.05.json': ['packets', 'bottles', 'cups'],
    'FRAC-7.09.json': ['battery packs'],
    'FRAC-7.10.json': ['bags'],
    'FRAC-7.11.json': ['shifts', 'trips'],
    'FRAC-8.01.json': ['dresses'],
    'FRAC-8.03.json': ['tools', 'plots'],
    'RATIO-8.06.json': ['bags', 'learners'],
    'WHL-7.04.json': ['bags', 'cartons'],
    'WHL-7.14.json': ['baskets', 'tomatoes'],
    'POW-7.01.json': ['dots', 'panels'],
    'INT-8.04.json': ['floors'],
  };
  for (const [file, nouns] of Object.entries(anchors)) {
    const got = wants(file);
    for (const noun of nouns) assert.ok(got.has(noun), `${file} has no "${noun}" unit chip`);
  }

  const all = bundles.flatMap(([file, bnd]) => itemsOf(bnd).map((q) => ({ file, q })));
  const unitless = (re, why) => {
    const hits = all.filter(({ q }) => re.test(q.prompt) && q.unit);
    assert.deepEqual(hits.map(({ file, q }) => `${file}: ${q.unit.want} on ${q.prompt}`), [], why);
  };
  unitless(/\bhow many (halves|times|primes|steps|units|groups)\b/i, 'an arithmetic count must not get a unit chip');
  // Two-part list answers ("12 and 8") and We do lines whose answer already says the noun get no chip.
  assert.ok(all.filter(({ q }) => /how many plants\b/i.test(q.prompt)).every(({ q }) => !q.unit));
});

test('units: the player verdict treats a missed chip as a reminder, a wrong chip as a nudge, never a mark', () => {
  const unit = { want: 'km per litre' };
  assert.equal(unitVerdict('km per litre', unit), 'right');
  assert.equal(unitVerdict('KM PER LITRE', unit), 'right');
  assert.equal(unitVerdict('litres per km', unit), 'wrong');
  assert.equal(unitVerdict(null, unit), 'missed');
  assert.equal(unitVerdict('', unit), 'missed');
  assert.equal(unitVerdict(null, undefined), 'none');
  assert.equal(unitReminder(unit), 'Remember the unit: km per litre.');
});

