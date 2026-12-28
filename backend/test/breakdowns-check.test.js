// The "Show me" checker must reject a broken breakdown. Uses the real written files.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checkBreakdown, checkFile, evaluate, fact, factsFor, wordNumbers, servedQuestions, shownText, PLAYER, OUT, letterSides } from '../question-generation/breakdowns-check.js';
import fractions from '../question-generation/templates/FRAC-8.03.js';
import fractionsRecipe from '../question-generation/breakdowns/FRAC-8.03.js';
import { stripTypingInstructions } from '../question-generation/export-player.js';
import { settle } from '../question-generation/breakdowns/settle.js';

const read = (dir, node) => JSON.parse(fs.readFileSync(path.join(dir, `${node}.json`), 'utf8'));

// The first breakdown of a lesson that has what the corruption needs.
function sample(node, has) {
  const file = read(OUT, node);
  for (const { band, question } of servedQuestions(read(PLAYER, node))) {
    const bd = file.q[`${band}|${question.id}`];
    if (bd && has(bd, question)) return { bd, facts: factsFor(question, file.steps) };
  }
  throw new Error(`${node}: no sample`);
}

const works = (bd) => bd.s.filter((s) => s.t === 'work');
const numericCheck = (bd) => bd.s.find((s) => s.t === 'check' && s.is !== undefined);
const barDraw = (bd) => bd.s.map((s) => s.draw).find((d) => d?.bars);
const landing = (bd) => bd.s.map((s) => s.draw).find((d) => d?.line?.land);
const sumLine = (bd) => works(bd).find((s) => s.draw.cap?.includes('=') || s.draw.lines?.some((l) => l.includes('=')));
const bump = (s) => s.replace(/(\d+)(?=\D*$)/, (n) => String(Number(n) + 1));

const CORRUPTIONS = {
  'a number in a worked line': [() => true, (bd) => {
    const { draw } = sumLine(bd);
    if (draw.cap) draw.cap = bump(draw.cap);
    else { const i = draw.lines.findIndex((l) => l.includes('=')); draw.lines[i] = bump(draw.lines[i]); }
  }],
  'a number in a spoken line': [(bd) => bd.s.some((s) => s.t === 'work' && /\d/.test(s.after)), (bd) => {
    const s = works(bd).find((x) => /\d/.test(x.after));
    s.after = s.after.replace(/\d+/, '987');
  }],
  'the wrong option index': [numericCheck, (bd) => { const c = numericCheck(bd); c.r = (c.r + 1) % c.o.length; }],
  'a missing tap key': [() => true, (bd) => { const i = bd.text.findIndex((x) => typeof x !== 'string' && x.k === bd.s.find((s) => s.t === 'tap').k); bd.text[i] = bd.text[i].t; }],
  'the wrong final answer': [() => true, (bd) => { bd.ans = `${bd.ans}1`; }],
  'a generic tap line': [() => true, (bd) => { bd.s.find((s) => s.t === 'tap').after = 'That is what you must find.'; }],
  'a wrong number in the short question': [(bd) => bd.short, (bd) => { bd.short.push(' 987'); }],
  'a long question with no short one': [(bd) => bd.short, (bd) => { delete bd.short; }],
  'a changed question': [() => true, (bd) => { bd.text.push(' Really?'); }],
};
const ONLY = {
  'RATIO-8.05': { 'a wrong bar count': [barDraw, (bd) => { barDraw(bd).bars[0].n += 1; }] },
  'INT-8.03': { 'a wrong landing number': [landing, (bd) => { landing(bd).line.jumps += 1; }] },
  'FRAC-8.03': {},
};

for (const [node, extra] of Object.entries(ONLY)) {
  for (const [name, [has, corrupt]] of Object.entries({ ...CORRUPTIONS, ...extra })) {
    test(`${node}: the checker rejects ${name}`, () => {
      const { bd, facts } = sample(node, has);
      assert.deepEqual(checkBreakdown(bd, facts), [], 'the untouched breakdown passes');
      const broken = structuredClone(bd);
      corrupt(broken);
      assert.notDeepEqual(checkBreakdown(broken, facts), []);
    });
  }
}

test('a part plot is left out of the full plots, and wrong copies are rejected', () => {
  const template = fractions.templates.find((t) => t.id.endsWith('t-exam-farmer'));
  const params = { total: { w: 9, n: 1, d: 2 }, u1: { w: 3, n: 3, d: 4 }, u2: { w: 1, n: 3, d: 4 }, plot: { w: 1, n: 1, d: 4 } };
  const { stem, parts } = template.build(params);
  const text = shownText(`${stem} (b) ${parts[1].prompt.replace(/^\(b\) /, '')}`);
  const part = { answer: '3', distractors: [] };
  const build = () => settle(fractionsRecipe.build({ template, params, part, index: 1, text }), part, fractionsRecipe.steps);
  const facts = { text, answer: '3' };
  assert.deepEqual(checkBreakdown(build(), facts), []);
  const wrong = [
    (bd) => { bd.s.at(-1).draw.bars[0].n = 4; },
    (bd) => { bd.s.at(-1).draw.bars[1].l = '2/5'; },
    (bd) => { bd.s.at(-2).r = bd.s.at(-2).o.indexOf('4'); },
    (bd) => { bd.ans = '4'; },
  ];
  for (const change of wrong) { const bd = build(); change(bd); assert.notDeepEqual(checkBreakdown(bd, facts), []); }
});

test('a file with fewer breakdowns than served questions fails', () => {
  const data = read(OUT, 'FRAC-8.03');
  assert.deepEqual(checkFile('FRAC-8.03.json').failures, []);
  delete data.q[Object.keys(data.q)[0]];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'breakdowns-'));
  fs.writeFileSync(path.join(dir, 'FRAC-8.03.json'), JSON.stringify(data));
  const { written, served, failures } = checkFile('FRAC-8.03.json', dir);
  assert.equal(written, served - 1);
  assert.equal(failures.length, 1);
});

// One corrupted copy per reviewer fault. `has` picks a breakdown the corruption applies to.
const checks = (bd) => bd.s.filter((s) => s.t === 'check');
const drawnLast = (bd) => works(bd).find((s) => s.ans === undefined && s.draw.lines?.at(-1).includes(`[${bd.ans}]`));
const stepped = (bd) => works(bd).find((s) => s.mine && s.step !== undefined);
const elsewhere = (bd, from) => bd.s.find((s) => s.t !== 'tap' && s.step !== undefined && s.step !== from.step);
const FAULTS = [
  ['FRAC-7.05', 'a drawing that shows the answer to its own check', (bd) => checks(bd).some((c) => c.o[c.r].includes('×') && c.full),
    (bd) => { const c = checks(bd).find((x) => x.o[x.r].includes('×')); c.draw = { lines: [c.o[c.r]] }; }, /shows the answer/],
  ['FRAC-7.05', 'the short question where it writes the sum being asked for', (bd) => checks(bd).some((c) => c.full),
    (bd) => { delete checks(bd).find((c) => c.full).full; }, /the card shows the answer/],
  ['FRAC-7.01', 'a last line that does not say who', (bd, q) => /\bWho\b/.test(q.prompt),
    (bd) => { bd.done.sub = `${bd.ans} is bigger.`; }, /does not say who/],
  ['FRAC-7.01', 'a last line without the answer', () => true,
    (bd) => { bd.done.sub = 'Well done.'; }, /does not say/],
  ['FRAC-7.01', 'the answer written twice on one screen', drawnLast,
    (bd) => { drawnLast(bd).ans = bd.ans; }, /shown twice/],
  ['FRAC-8.02', 'a reminder moved off the step that slipped', (bd) => stepped(bd) && elsewhere(bd, stepped(bd)),
    (bd) => { const from = stepped(bd); elsewhere(bd, from).mine = from.mine; delete from.mine; }, /not on the step that slipped/],
  ['FRAC-8.02', 'a take away written with a hyphen', (bd) => works(bd).some((s) => s.after.includes('+ and −')),
    (bd) => { const s = works(bd).find((x) => x.after.includes('+ and −')); s.after = `${s.after} 1 - 1 = 0`; }, /hyphen/],
  ['FRAC-7.08', 'a proper fraction of "litres"', (bd) => / of a litre/.test(bd.done.sub),
    (bd) => { bd.done.sub = bd.done.sub.replace(' of a litre', ' litres'); }, /should say "of a/],
  ['FRAC-7.05', 'a sum asked before its method is taught', (bd) => bd.s.some((s) => s.rule),
    (bd) => { bd.s = bd.s.filter((s) => !s.rule); }, /before the method is taught/],
  ['FRAC-7.05', 'the same sum three times on one card', (bd) => bd.s.some((s) => s.ins === 'What does this sum make?'),
    (bd) => { const c = bd.s.find((s) => s.ins === 'What does this sum make?'); c.ins = `What is ${c.draw.lines[0].split(' =')[0]}?`; }, /three times/],
  ['FRAC-7.10', 'an instruction tapped as what is asked', (bd) => bd.s.some((s) => s.ins === 'Tap how it wants you to work.'),
    (bd) => { bd.s.find((s) => s.ins === 'Tap how it wants you to work.').ins = 'Tap what the question asks for.'; }, /is an instruction/],
  ['FRAC-7.10', 'a number on a step shown out of order', (bd) => bd.s.some((s) => s.nonum),
    (bd) => { delete bd.s.find((s) => s.nonum).nonum; }, /number out of order/],
  ['INT-8.01', 'a number hidden on a step that is in order', (bd) => bd.s.some((s) => s.step !== undefined && !s.nonum),
    (bd) => { bd.s.find((s) => s.step !== undefined && !s.nonum).nonum = 1; }, /hides a number/],
  ['INT-9.01', 'a method asked a second time', (bd) => checks(bd).length > 0,
    (bd) => { const c = checks(bd).find((x) => !x.only) ?? checks(bd)[0]; bd.s.splice(bd.s.indexOf(c) + 1, 0, structuredClone(c)); }, /a second time/],
  ['INT-9.01', 'numbers shown where a step is skipped', (bd) => bd.s.some((s) => s.nonum),
    (bd) => { for (const s of bd.s) delete s.nonum; }, /number out of order/],
  ['INT-9.04', 'more than the number marked as the one that waits', (bd) => bd.s.some((s) => s.ins === 'Tap the number that waits.'),
    (bd) => { const k = bd.s.find((s) => s.ins === 'Tap the number that waits.').k; const x = bd.text.find((y) => y.k === k); x.t = `${x.t} +`; }, /more than the number/],
  ['INT-8.01', 'a tap line that does not say what to tap', () => true,
    (bd) => { bd.s.find((s) => s.t === 'tap').ins = 'Tap what counts upwards.'; }, /does not say what to tap/],
];
for (const [node, name, has, corrupt, says] of FAULTS) {
  test(`${node}: the checker rejects ${name}`, () => {
    const { bd, facts } = sample(node, has);
    assert.deepEqual(checkBreakdown(bd, facts), [], 'the untouched breakdown passes');
    const broken = structuredClone(bd);
    corrupt(broken);
    assert.match(checkBreakdown(broken, facts).join('; '), says);
  });
}

test('FRAC-7.12: the stored part (a) question may lead a part (b), word for word only', () => {
  const { bd, facts } = sample('FRAC-7.12', (b, q) => q.earlier && b.text.map((x) => x.t ?? x).join('').startsWith('(a) The first three terms'));
  assert.deepEqual(checkBreakdown(bd, facts), []);
  const changed = structuredClone(bd);
  const i = changed.text.findIndex((x) => typeof x === 'string' && x.includes('first three terms'));
  changed.text[i] = changed.text[i].replace('first three terms', 'first 3 terms');
  assert.match(checkBreakdown(changed, facts).join('; '), /text is not the question shown/);
  const earlier = [{ ...facts.earlier[0], prompt: facts.earlier[0].prompt.replace('sequence', 'pattern') }];
  assert.match(checkBreakdown(bd, { ...facts, earlier }).join('; '), /text is not the question shown/);
});

test('RATIO-8.07: a rounded value must be the true rounding, and an exact one must use =', () => {
  const rounding = (bd) => bd.done.draw.lines?.some((l) => l.includes('≈'));
  const { bd, facts } = sample('RATIO-8.07', rounding);
  assert.deepEqual(checkBreakdown(bd, facts), []);
  const wrong = structuredClone(bd);
  wrong.done.draw.lines = wrong.done.draw.lines.map((l) => (l.includes('≈') ? l.replace(/(\d)\]/, (_, d) => `${(Number(d) + 1) % 10}]`) : l));
  assert.match(checkBreakdown(wrong, facts).join('; '), /false rounding/);
  const exact = structuredClone(bd);
  exact.done.draw.lines = ['10 ÷ 4 ≈ 2.5'];
  assert.match(checkBreakdown(exact, facts).join('; '), /is exact/);
});

test('square and cube roots are worked only when exact', () => {
  assert.deepEqual(evaluate('√(4/9)'), evaluate('2/3'));
  assert.deepEqual(evaluate('√0.04'), evaluate('0.2'));
  assert.deepEqual(evaluate('∛(2^6 × 7^3)'), evaluate('28'));
  assert.throws(() => evaluate('√5'), /no exact root/);
  const rooted = (x) => works(x).some((s) => s.draw.lines?.some((l) => /^√.*=/.test(l)));
  const { bd, facts } = sample('POW-7.05', rooted);
  assert.deepEqual(checkBreakdown(bd, facts), []);
  const s = works(bd).find((x) => x.draw.lines?.some((l) => /^√.*=/.test(l)));
  s.draw.lines = s.draw.lines.map((l) => l.replace(/(\d)(\D*)$/, (_, d, rest) => `${(Number(d) + 1) % 10}${rest}`));
  assert.ok(checkBreakdown(bd, facts).some((e) => e.startsWith('false sum')));
});

test('a rounded square or root must be the true rounding, to its places or to four figures', () => {
  const on = (line) => checkBreakdown({ text: ['x'], s: [{ t: 'work', ins: 'Read it.', draw: { lines: [line] }, after: 'ok' }], done: { draw: { lines: [] }, sub: '' }, ans: '' }, { answer: '' })
    .filter((e) => /rounding|exact/.test(e));
  assert.deepEqual(on('√5.44 ≈ 2.332'), []);
  assert.deepEqual(on('299^2 ≈ 89,400'), []);
  assert.deepEqual(on('5.39^2 ≈ 29.05'), []);
  assert.match(on('√5.44 ≈ 2.333')[0], /false rounding/);
  assert.match(on('299^2 ≈ 89,500')[0], /false rounding/);
  assert.match(on('1.5^2 ≈ 2.25')[0], /is exact/);
  assert.match(on('√0.25 ≈ 0.5')[0], /is exact/);
});

test('the checker rejects a result found twice', () => {
  // A check that only the slipped learner gets, handed to everyone although a screen works out the same result.
  const { bd, facts } = sample('FRAC-8.02', (b) => b.s.some((s) => s.t === 'check' && s.only && s.ins.startsWith('What is') && b.s.some((w) => w.t === 'work' && !w.only && w.draw.lines?.some((l) => l.includes(`${s.is} =`)))));
  assert.deepEqual(checkBreakdown(bd, facts), [], 'the untouched breakdown passes');
  const twice = structuredClone(bd);
  delete twice.s.find((s) => s.t === 'check' && s.only && s.ins.startsWith('What is') && twice.s.some((w) => w.t === 'work' && !w.only && w.draw.lines?.some((l) => l.includes(`${s.is} =`)))).only;
  assert.ok(checkBreakdown(twice, facts).some((e) => e.includes('works out')));
  const again = structuredClone(bd);
  const at = again.s.findIndex((w) => w.t === 'work' && !w.only && w.draw.lines?.some((l) => /[+−×÷][^=]*=/.test(l)));
  again.s.splice(at + 1, 0, structuredClone(again.s[at]));
  assert.ok(checkBreakdown(again, facts).some((e) => e.includes('same sum again')));
});

test('recurring decimals in a sum are worked exactly', () => {
  assert.deepEqual(evaluate('3 ÷ 11'), evaluate('0.(27)'));
  assert.deepEqual(evaluate('5 ÷ 6'), evaluate('0.8(3)'));
  const { bd, facts } = sample('DEC-8.02', (x) => works(x).some((s) => s.draw.lines?.some((l) => l.includes('÷') && l.includes('('))));
  assert.deepEqual(checkBreakdown(bd, facts), []);
  const s = works(bd).find((x) => x.draw.lines?.some((l) => l.includes('÷') && l.includes('(')));
  const i = s.draw.lines.findIndex((l) => l.includes('÷') && l.includes('('));
  s.draw.lines[i] = s.draw.lines[i].replace(/\((\d+)\)/, (_, d) => `(${d}1)`);
  assert.ok(checkBreakdown(bd, facts).some((e) => e.startsWith('false sum')));
});

test('powers in a sum are worked exactly', () => {
  assert.deepEqual(evaluate('6.4 × 10^−6'), evaluate('0.0000064'));
  assert.deepEqual(evaluate('10^3'), evaluate('1000'));
  const has = (s) => s.draw.lines?.some((l) => l.includes('^') && l.includes('='));
  const { bd, facts } = sample('DEC-8.06', (x) => works(x).some(has));
  assert.deepEqual(checkBreakdown(bd, facts), []);
  const s = works(bd).find(has);
  const i = s.draw.lines.findIndex((l) => l.includes('^') && l.includes('='));
  s.draw.lines[i] = s.draw.lines[i].replace(/\^(−?)(\d+)/, (_, m, d) => `^${m}${Number(d) + 1}`);
  assert.ok(checkBreakdown(bd, facts).some((e) => e.startsWith('false sum')));
});

test('numbers in words are read, and a false digit or times-table fact is rejected', () => {
  assert.deepEqual(wordNumbers('sixty nine million, sixty six thousand and ninety four'), [69, 66, 69066094, 94]);
  assert.equal(fact('Digits of 4,395: 4, 3, 9, 5').ok, true);
  assert.equal(fact('Digits of 4,395: 4, 3, 9, 6').ok, false);
  assert.equal(fact('6 times table: 6, 12, 18').ok, true);
  assert.equal(fact('6 times table: 6, 12, 19').ok, false);
  assert.equal(fact('Primes: 2, 3, 9').ok, false);
  assert.equal(fact('Even ends: 0, 2, 5').ok, false);
  assert.equal(fact('Last two digits of 4,659: 59').ok, true);
  assert.equal(fact('Last two digits of 4,659: 65').ok, false);
  assert.equal(fact('Groups of 4,066,017: 4, 066, 017').ok, true);
  assert.equal(fact('Groups of 4,066,017: 40, 66, 017').ok, false);
  assert.equal(fact('Odd numbers between 44 and 52: 45, 47, 49, 51').ok, true);
  assert.equal(fact('Odd numbers between 44 and 52: 45, 47, 51').ok, false);
  const boxed = '3■6: 306, 316, 326, 336, 346, 356, 366, 376, 386, 396';
  assert.equal(fact(boxed).ok, true);
  assert.equal(fact(boxed.replace('316', '317')).ok, false);
  assert.equal(fact('3■6: 306, 316').ok, false, 'every digit from 0 to 9 is listed');
  assert.equal(fact('Digits of 1■48: 1, 4, 8').ok, true);
  assert.equal(fact('Digits of 1■48: 1, 4, 9').ok, false);
  assert.equal(fact('Primes in 2 × 2 × 3: 3').ok, true);
  assert.equal(fact('Primes in 2 × 2 × 3: 4').ok, false);
  assert.equal(fact('Primes in 2 × 6: 2').ok, false);
});

test('a later part that does not show what an earlier part asked is rejected', () => {
  // Part (c) asks about part (b): the cost of 3 kg.
  const { bd, facts } = sample('DEC-8.04', (x, q) => q.templateId.endsWith('exam-rice') && q.earlier?.length === 2);
  assert.deepEqual(checkBreakdown(bd, facts), []);
  const broken = structuredClone(bd);
  broken.text = [facts.text];
  assert.ok(checkBreakdown(broken, facts).some((e) => e.includes('part (b), which is not shown')));
});

test('two screens in a row that say the same line are rejected', () => {
  const { bd, facts } = sample('DEC-R.01', (x) => x.s.length > 3);
  assert.deepEqual(checkBreakdown(bd, facts), []);
  const broken = structuredClone(bd);
  const i = broken.s.findIndex((s, n) => s.t === 'work' && broken.s[n - 1]?.t === 'tap');
  broken.s[i].after = broken.s[i - 1].after;
  assert.ok(checkBreakdown(broken, facts).some((e) => e.startsWith('two screens in a row')));
});

test('a place value chart whose digits are not the number is rejected', () => {
  const { bd, facts } = sample('DEC-R.01', (x) => x.s.some((s) => s.draw?.chart));
  assert.deepEqual(checkBreakdown(bd, facts), []);
  const corrupt = (change) => {
    const broken = structuredClone(bd);
    change(broken.s.find((s) => s.draw?.chart).draw.chart);
    return checkBreakdown(broken, facts);
  };
  const bumped = (row) => (c) => { const i = c.rows[row].d.findIndex((x) => x && x !== '0'); c.rows[row].d[i] = String((Number(c.rows[row].d[i]) % 9) + 1); };
  assert.ok(corrupt(bumped(0)).some((e) => e.includes('the digits read')));
  assert.ok(corrupt(bumped(1)).some((e) => e.includes('the digits read')));
  assert.ok(corrupt((c) => { c.cols[0] -= 1; }).some((e) => e.includes('skip a place')));
});

test('"a zero goes in front" is rejected where no zero is added', () => {
  const { bd, facts } = sample('POW-7.03', (x) => x.s.some((s) => s.after?.includes('write zeros in front')));
  assert.deepEqual(checkBreakdown(bd, facts), []);
  const broken = structuredClone(bd);
  const other = broken.s.find((s) => s.t === 'work' && s.draw.lines?.some((l) => l.includes('=')) && !s.draw.lines.some((l) => /= \[?0\.0/.test(l)) && !/^\[?0\.0/.test(String(s.ans ?? '')));
  other.after = 'Too few digits, so write zeros in front.';
  assert.ok(checkBreakdown(broken, facts).some((e) => e.includes('no zero is put in front')));
});

test('a drawing whose numbers are not the question\'s is rejected', () => {
  for (const [node, kind, change] of [
    ['POW-7.04', 'grid', (d) => { d.grid.side += 1; d.cap = 'Count them.'; }],
    ['POW-7.03', 'square', (d) => { d.square.side = '7.77'; }],
    ['POW-9.01', 'cube', (d) => { d.cube.side += 1; }],
    ['POW-9.03', 'copies', (d) => { d.copies.top[0].n += 7; }],
    ['POW-9.04', 'copies', (d) => { d.copies.top[0].t = '7'; }],
    ['POW-9.02', 'box', (d) => { d.box.inside = '999,999'; }],
    ['POW-8.02', 'ladder', (d) => { d.ladder.long += 1; }],
    ['POW-8.02', 'tri', (d) => { d.tri.a += 1; }],
  ]) {
    const has = (x) => x.s.some((s) => s.draw?.[kind]);
    const { bd, facts } = sample(node, has);
    assert.deepEqual(checkBreakdown(bd, facts), [], node);
    const broken = structuredClone(bd);
    change(broken.s.find((s) => s.draw?.[kind]).draw);
    assert.ok(checkBreakdown(broken, facts).some((e) => e.includes('does not match the question')), `${node} ${kind}`);
  }
});

test('a length, area or volume drawn without its unit is rejected', () => {
  for (const [node, kind, strip] of [
    ['POW-7.03', 'square', (d) => { d.square.side = '1.3'; }],
    ['POW-9.02', 'box', (d) => { d.box.inside = '1,000'; }],
    ['POW-9.01', 'cube', (d) => { delete d.cube.unit; }],
  ]) {
    const { bd, facts } = sample(node, (x) => x.s.some((s) => s.draw?.[kind]));
    const broken = structuredClone(bd);
    strip(broken.s.find((s) => s.draw?.[kind]).draw);
    assert.ok(checkBreakdown(broken, facts).some((e) => e.includes('has no unit')), `${node} ${kind}`);
  }
});

test('an equality with letters is verified, and a wrong index is rejected', () => {
  const has = (x) => (x.done.draw.lines ?? []).some((l) => /^a\^\d+ × a\^\d+ = \[a\^\d+\]$/.test(l));
  const { bd, facts } = sample('POW-9.04', has);
  assert.deepEqual(checkBreakdown(bd, facts), []);
  const broken = structuredClone(bd);
  broken.done.draw.lines = broken.done.draw.lines.map((l) => l.replace(/(\d+)\]$/, (_, n) => `${Number(n) + 1}]`));
  assert.ok(checkBreakdown(broken, facts).some((e) => e.includes('false sum')));
});

test('a unit after a number is not read as a letter', () => {
  assert.equal(letterSides('4 × 10 = 40 mm'), null);
  assert.equal(letterSides('3 × 4 = 12 m^2'), null);
  assert.deepEqual(letterSides('a^7 × a^2 = [a^9]'), ['a^7 × a^2', 'a^9']);
});

test('a log written with = is checked against the power of 10', () => {
  const { bd, facts } = sample('POW-9.10', (x) => (x.done.draw.lines ?? []).some((l) => /^log 1,?000 = \[3\]$/.test(l)));
  assert.deepEqual(checkBreakdown(bd, facts), []);
  const broken = structuredClone(bd);
  broken.done.draw.lines = broken.done.draw.lines.map((l) => l.replace(/= \[3\]$/, '= [4]'));
  assert.ok(checkBreakdown(broken, facts).some((e) => e.includes('false sum')));
});

test('a check whose chart names the place it asks for is rejected', () => {
  const asks = (s) => s.t === 'check' && s.ins.startsWith('Which place ') && s.draw?.chart;
  const { bd, facts } = sample('DEC-7.01', (x) => x.s.some(asks));
  assert.deepEqual(checkBreakdown(bd, facts), []);
  const broken = structuredClone(bd);
  delete broken.s.find(asks).draw.chart.hide;
  assert.ok(checkBreakdown(broken, facts).some((e) => e.includes('names the places')));
});

// Every kind of fact line: a corrupted copy of a real one must be refused.
const factLine = (re) => (x) => works(x).some((s) => s.draw.lines?.some((l) => re.test(l)));
const listEnd = (l) => l.replace(/(\d+)(?=\D*$)/, (n) => String(Number(n) + 1));
const FACT_KINDS = [
  ['WHL-7.11', 'a list of digits', /^Digits of /, listEnd],
  ['WHL-7.02', 'groups of three', /^Groups of /, listEnd],
  ['WHL-7.06', 'even endings', /^Even ends: /, listEnd],
  ['WHL-7.06', 'odd endings', /^Odd ends: /, listEnd],
  ['WHL-7.07', 'a list of primes', /^Primes: /, (l) => `${l}, 15`],
  ['WHL-7.09', 'a times table', /^\d+ times table: /, listEnd],
  ['WHL-7.07', 'the odd numbers in a range', /^Odd numbers between /, listEnd],
  ['WHL-7.10', 'a filled digit', /^\d*■\d*: /, (l) => `${l}, 999`],
  ['WHL-7.06', 'a last digit', /^Last digit of /, listEnd],
  ['WHL-7.13', 'a count of primes', /^Primes in /, listEnd],
];
for (const [node, what, re, change] of FACT_KINDS) {
  test(`${node}: the checker rejects ${what} that is false`, () => {
    const { bd, facts } = sample(node, factLine(re));
    assert.deepEqual(checkBreakdown(bd, facts), []);
    const s = works(bd).find((x) => x.draw.lines?.some((l) => re.test(l)));
    const i = s.draw.lines.findIndex((l) => re.test(l));
    s.draw.lines[i] = change(s.draw.lines[i]);
    assert.ok(checkBreakdown(bd, facts).some((e) => e.startsWith('false fact')));
  });
}

test('WHL-7.15: "Hence" marked as what is asked is rejected', () => {
  const { bd, facts } = sample('WHL-7.15', (x) => x.text.some((y) => typeof y === 'string' && y.includes('Hence, ')));
  assert.deepEqual(checkBreakdown(bd, facts), []);
  const at = bd.text.findIndex((y) => typeof y === 'string' && y.includes('Hence, '));
  const [before, after] = bd.text[at].split('Hence');
  bd.text.splice(at, 1, before, { k: 'h', t: 'Hence', m: 'u' }, after);
  bd.s.unshift({ t: 'tap', k: 'h', ins: 'Tap what the question asks for.', after: 'Use your answer to (a).' });
  assert.ok(checkBreakdown(bd, facts).some((e) => e.includes('"Hence" is marked')));
});

test('WHL-7.02: a figure that the number words do not say is rejected', () => {
  const named = /^thousands: \d{3}$/;
  const { bd, facts } = sample('WHL-7.02', (x, q) => /thousand and|thousand,/.test(q.prompt) && factLine(named)(x));
  assert.deepEqual(checkBreakdown(bd, facts), []);
  const s = works(bd).find((x) => x.draw.lines?.some((l) => named.test(l)));
  s.draw.lines = s.draw.lines.map((l) => (named.test(l) ? 'thousands: 987' : l));
  assert.ok(checkBreakdown(bd, facts).some((e) => e.startsWith('number 987 comes from nowhere')));
});

test('a later part reads story, earlier part with its stored answer, then the question', () => {
  const { bd, facts } = sample('WHL-7.03', (x, q) => q.templateId.endsWith('exam-million') && q.earlier);
  assert.deepEqual(checkBreakdown(bd, facts), []);
  const joined = bd.text.map((x) => x.t ?? x).join('');
  const [a] = facts.earlier;
  assert.ok(joined.indexOf(a.prompt.slice(4)) > joined.indexOf('The number is'), 'the story comes first');
  assert.ok(joined.indexOf('The answer to (a) is') < joined.indexOf('(b)'), 'the question comes last');
  const rejected = (change, extra = facts) => {
    const broken = structuredClone(bd);
    change(broken);
    assert.match(checkBreakdown(broken, extra).join('; '), /text is not the question shown/);
  };
  // The old order: the earlier part in front of the story.
  const block = joined.slice(joined.indexOf('(a) '), joined.indexOf('(b) '));
  rejected((x) => { x.text = [block + joined.replace(block, '')]; });
  rejected(() => {}, { ...facts, earlier: [{ ...a, answer: String(Number(a.answer) + 100000) }] });
  rejected(() => {}, { ...facts, earlier: [{ ...a, prompt: a.prompt.replace('Round', 'Cut') }] });
});

test('a slip note on a check, on two screens, or on a screen it does not fit is rejected', () => {
  const noted = (x) => x.s.some((s) => s.t === 'work' && s.mine) && x.s.some((s) => s.t === 'check');
  const { bd, facts } = sample('WHL-7.07', noted);
  assert.deepEqual(checkBreakdown(bd, facts), []);
  const corrupt = (change, says) => {
    const broken = structuredClone(bd);
    change(broken, broken.s.find((s) => s.t === 'work' && s.mine));
    assert.match(checkBreakdown(broken, facts).join('; '), says);
  };
  corrupt((x, from) => { x.s.find((s) => s.t === 'check').mine = from.mine; }, /answered about that option/);
  corrupt((x, from) => { x.s.push({ ...structuredClone(from), ins: 'Again.' }); }, /said twice/);
  corrupt((x, from) => { from.mine = Object.fromEntries(Object.keys(from.mine).map((k) => [k, 'Zebras sleep standing.'])); }, /does not fit/);
});

test('WHL-7.16: "which do you keep" without the rows of primes is rejected', () => {
  const keeps = (s) => s.t === 'check' && s.ins.startsWith('The counts differ.');
  const { bd, facts } = sample('WHL-7.16', (x) => x.s.some(keeps));
  assert.deepEqual(checkBreakdown(bd, facts), []);
  delete bd.s.find(keeps).draw;
  assert.ok(checkBreakdown(bd, facts).some((e) => e.includes('does not show what it asks about')));
});

test('a chart that has already shown the place asked for, or a group named over it, is rejected', () => {
  const which = (s) => s.t === 'check' && s.ins.startsWith('Which place ') && s.draw?.chart;
  const { bd, facts } = sample('WHL-7.01', (x) => x.s.some(which));
  assert.deepEqual(checkBreakdown(bd, facts), []);
  const shown = structuredClone(bd);
  delete shown.s.find((s) => s.t === 'work' && s.draw.chart?.hide === 'digits').draw.chart.hide;
  assert.ok(checkBreakdown(shown, facts).some((e) => e.includes('already shows it')));
  const named = structuredClone(bd);
  delete named.s.find(which).draw.chart.hide;
  assert.ok(checkBreakdown(named, facts).some((e) => e.includes('names the places')));
});

test('an unlabelled later part also reads story first', () => {
  const { bd, facts } = sample('POW-8.02', (x, q) => q.templateId.endsWith('exam-plot-fence') && q.earlier?.length === 1);
  const [a] = facts.earlier;
  const join = (segs) => segs.map((x) => x.t ?? x).join('');
  const joined = join(bd.text);
  assert.ok(joined.startsWith('A square plot'), 'the story comes first');
  assert.deepStrictEqual(checkBreakdown(bd, facts), []);
  // The old order: the earlier part in front of the story.
  const block = `${a.prompt} The answer to (a) is ${a.answer}. `;
  assert.ok(joined.includes(block));
  const at = joined.indexOf(block);
  let seen = 0;
  const cut = bd.text.map((x) => {
    const t = x.t ?? x;
    const from = seen;
    seen += t.length;
    if (typeof x !== 'string') return x;
    const [lo, hi] = [Math.max(at - from, 0), Math.min(at + block.length - from, t.length)];
    return lo < hi ? t.slice(0, lo) + t.slice(hi) : t;
  });
  assert.match(checkBreakdown({ ...bd, text: [block, ...cut] }, facts).join('; '), /text is not the question shown/);
});
