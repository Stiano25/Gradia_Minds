// "Show me" for INT-9.01: clear double signs, then join two numbers at a time: same signs add the sizes,
// different signs take the smaller from the bigger; the bigger size gives the sign.
import { num, br, size, tap, check, work, mineFor, arrange, key, shorten, phrases } from './lib.js';

const SIGN_WORD = (v) => (v < 0 ? 'minus' : 'plus');
// The sum as the question writes it: [start, [op, n], ...].
const written = (n0, ops) => ops.reduce((s, [op, n]) => `${s} ${op === '+' ? '+' : '−'} ${br(n)}`, num(n0));
// The same sum with every double sign cleared: each term is what it adds.
const cleared = (n0, adds) => adds.reduce((s, d) => `${s} ${d < 0 ? '−' : '+'} ${size(d)}`, num(n0));
const gainOf = ([op, n]) => (op === '+' ? n : -n);
const stored = (n) => String(n);

// Step 1, for every sign written twice.
function clear(n0, ops, served) {
  const s = [];
  const takeNeg = ops.find(([op, n]) => op === '-' && n < 0);
  const addNeg = ops.find(([op, n]) => op === '+' && n < 0);
  if (!takeNeg && !addNeg) return s;
  const adds = ops.map(gainOf);
  const after = cleared(n0, adds);
  if (takeNeg) {
    const n = size(takeNeg[1]);
    s.push(
      work('Two signs side by side become one.', { lines: ['Minus a minus becomes plus', 'Taking away a debt leaves you richer'] },
        'Taking away a minus makes the number go up.', { step: 0 }),
      check(`What does − (−${n}) turn into?`, [`+ ${n}`, `− ${n}`], `+ ${n}`, `+ ${n}. Minus a minus becomes plus.`,
        'Taking away a minus makes it go up. Which sign goes up?', { step: 0, only: 1 }),
    );
  } else {
    s.push(work('Plus a minus number takes away.', { lines: ['Plus a minus becomes minus'] }, 'Adding a minus number makes it go down.', { step: 0 }));
  }
  s.push(work('Write the sum with one sign each.', { lines: [`${written(n0, ops)} = ${after}`] }, 'The value stays the same.',
    { step: 0, ...mineFor(served, { 1: 'Taking away a minus number goes up, not down.' }) }));
  return s;
}

// r + d, where d < 0 is a take away. `final` puts the answer on the last screen.
function join(r, d, served, final, first) {
  const ans = r + d;
  const [a, b] = [size(r), size(d)];
  const expr = cleared(r, [d]);
  const line = `${expr} = [${num(ans)}]`;
  const same = (r < 0) === (d < 0);
  const end = final ? { ans: num(ans) } : {};
  const pair = { lines: [`${num(r)} and ${d < 0 ? '−' : '+'}${b}`] };
  const s = [];
  if (first) s.push(work('First, look at the two signs.', { lines: ['Same signs: add the sizes', 'Different signs: take one size from the other'] },
    'The size is the number without its sign.'));
  s.push(check('Do the two numbers have the same sign?', ['Yes', 'No'], same ? 'Yes' : 'No',
    same ? `Yes. Both are ${SIGN_WORD(r)}.` : `No. One is plus and one is minus.`, 'Look for a minus in front of each number.',
    { step: same ? 1 : 2, draw: pair }));
  if (same) {
    const sum = a + b;
    s.push(
      check('What do the two sizes add up to?', [...new Set([sum, size(a - b), sum + 1])].map(String), String(sum), `${a} + ${b} = ${sum}.`,
        'Put the two sizes together.', { step: 1, only: 1, is: `${a} + ${b}`, draw: { lines: [`${a} + ${b} = ?`] } }),
      work('Same signs: add the sizes.', { lines: [`${a} + ${b} = ${sum}`] }, 'Both pull the same way, so they build up.', { step: 1, ...mineFor(served, { 2: 'Check the signs before you add.', 3: 'These two pull the same way. Add their sizes.' }) }),
      work('Keep the sign they share.', { lines: [line] }, `Both were ${SIGN_WORD(r)}, so the answer is ${SIGN_WORD(ans)}.`, { step: 1, ...end }),
    );
    return s;
  }
  if (ans === 0) {
    s.push(work('Equal sizes cancel each other.', { lines: [line] }, 'One goes up as far as the other goes down.', { step: 2, ...end }));
    return s;
  }
  const [big, small] = a > b ? [a, b] : [b, a];
  const sign = ans < 0 ? 'Minus' : 'Plus';
  s.push(
    check('Which size is bigger?', [String(a), String(b)], String(big), `${big} is the bigger size.`, 'Look at the numbers without their signs.',
      { step: 2, only: 1, is: String(big), draw: pair }),
    work('Take the smaller size from the bigger.', { lines: [`${big} − ${small} = ${big - small}`] }, 'They pull opposite ways, so they cancel.',
      { step: 2, ...mineFor(served, { 2: 'These two pull opposite ways. Do not add them.' }) }),
    check('Which sign does the answer take?', ['Plus', 'Minus'], sign, `${sign}. The bigger size was ${sign.toLowerCase()}.`,
      `Which sign did ${big} have?`, { step: 3, draw: pair }),
    work('Give it the sign of the bigger.', { lines: [line] }, ans < 0 ? 'The minus goes in front.' : 'A plus answer is written with no sign.',
      { step: 3, ...end, ...mineFor(served, { 3: 'Look again at the sign of the bigger size.', 4: 'Look again at the sign of the bigger size.' }) }),
  );
  return s;
}

// A second join in the same question: the method was asked for the first, so show it on one screen.
function joinAgain(r, d, served, final) {
  const ans = r + d;
  const [a, b] = [size(r), size(d)];
  const [big, small] = a > b ? [a, b] : [b, a];
  const same = (r < 0) === (d < 0);
  const line = `${cleared(r, [d])} = [${num(ans)}]`;
  let lines = [`${a} + ${b} = ${a + b}`, line];
  let after = `Same signs: add the sizes. Both are ${SIGN_WORD(r)}.`;
  if (!same) {
    lines = ans === 0 ? [line] : [`${big} − ${small} = ${big - small}`, line];
    after = ans === 0 ? 'Equal sizes cancel each other.' : `Different signs. The bigger size is ${big}, so it is ${SIGN_WORD(ans)}.`;
  }
  const notes = same ? { 2: 'Check the signs before you add.', 3: 'These two pull the same way. Add their sizes.' }
    : { 2: 'These two pull opposite ways. Do not add them.', 3: 'Look again at the sign of the bigger size.', 4: 'Look again at the sign of the bigger size.' };
  return work('Join the next number the same way.', { lines }, after, { step: same ? 1 : 2, ...(final ? { ans: num(ans) } : {}), ...mineFor(served, notes) });
}

function solve(n0, ops, served) {
  let r = n0;
  const s = clear(n0, ops, served);
  ops.forEach((op, i) => {
    const final = i === ops.length - 1;
    s.push(...(i === 0 ? join(r, gainOf(op), served, final, true) : [joinAgain(r, gainOf(op), served, final)]));
    r += gainOf(op);
  });
  return { s, ans: r, last: `${cleared(r - gainOf(ops.at(-1)), [gainOf(ops.at(-1))])} = [${num(r)}]` };
}

// Per question: the start number, the operations, and the phrases to tap with what each means.
const T = (k, t, say, extra = {}) => ({ k, t, m: k === 'start' ? 'g' : 'y', say, ins: k === 'start' ? 'Tap the number you start from.' : 'Tap the next number.', ...extra });
const Q = (t, say) => ({ k: 'asked', t, m: 'u', say, ins: 'Tap what the question asks for.' });
const bare = (n0, ops, lead) => {
  const marks = [];
  const before = lead ? [lead] : [];
  marks.push(T('start', num(n0), `Start at ${num(n0)}.`, before.length ? { after: [...before] } : {}));
  before.push(num(n0));
  ops.forEach(([op, n], i) => {
    marks.push(T(`n${i + 1}`, br(n), `Then you ${op === '+' ? 'add' : 'take away'} ${num(n)}.`, { after: [...before] }));
    before.push(br(n));
  });
  return { n0, ops, marks };
};
const DEG = (v) => `${num(v)} °C`;
const PLANS = {
  't-easy-different-signs': ({ big, small, negFirst }) => (negFirst ? bare(-big, [['+', small]], 'Work out') : bare(small, [['+', -big]], 'Work out')),
  't-easy-both-negative': ({ a, b }) => bare(-a, [['-', b]], 'value of'),
  't-easy-minus-negative': ({ a, b }) => bare(-a, [['-', -b]], 'Evaluate'),
  't-easy-take-away-bigger': ({ a, b }) => bare(a, [['-', -b]], 'Calculate'),
  't-std-three-numbers': ({ a, b, c }) => bare(a, [['-', b], ['-', -c]], 'Work out'),
  't-std-plus-minus': ({ a, b, c }) => bare(-a, [['+', b], ['-', c]], 'Simplify'),
  't-std-subtract-from': ({ m, n }) => ({
    n0: -n, ops: [['-', -m]],
    marks: [
      { k: 'n1', t: num(-m), m: 'y', ins: 'Tap the number you take away.', say: `You take away ${num(-m)}.` },
      T('start', num(-n), `Start at ${num(-n)}.`, { after: 'from' }),
    ],
  }),
  't-std-lift': ({ f, down, up }) => ({
    n0: f, ops: [['-', down], ['+', up]],
    marks: [T('start', `floor ${f}`, `Start at ${f}.`), T('n1', `down ${down} floors`, `Down ${down} means − ${down}.`, { ins: 'Tap the first move.' }),
      T('n2', `up ${up} ${up === 1 ? 'floor' : 'floors'}`, `Up ${up} means + ${up}.`, { ins: 'Tap the next move.' }), Q('Find the floor it ends on', 'Where the lift stops.')],
    say: (v) => `The lift ends on floor ${num(v)}.`,
  }),
  't-std-cancelled-debt': ({ name, a, b, c }) => ({
    ...bare(-a, [['-', -b], ['-', c]], 'Work out'),
    marks: [...bare(-a, [['-', -b], ['-', c]], 'Work out').marks, Q('to find her balance', 'What is left in her account.')],
    say: (v) => `${name}'s balance is ${num(v)}.`,
  }),
  't-exam-temperature': ({ m, f, r }, i) => [
    { n0: -m, ops: [['-', f]], marks: [T('start', `−${m} °C`, `Start at −${m}.`), T('n1', `fallen by ${f} °C`, `A fall of ${f} means − ${f}.`, { ins: 'Tap what changes it.' }), Q('Find the temperature at 6 a.m', 'The temperature at 6 a.m.')], say: (v) => `It is ${DEG(v)} at 6 a.m.` },
    { n0: -m - f, ops: [['+', r]], earlier: true, marks: [T('n1', `risen by ${r} °C`, `A rise of ${r} means + ${r}.`, { ins: 'Tap what changes it.' }), Q('Find the temperature at noon', 'The temperature at noon.')], say: (v) => `It is ${DEG(v)} at noon.` },
    { gap: { noon: -m - f + r, midnight: -m } },
  ][i],
  't-exam-robot': ({ d, u, s }, i) => (i === 0
    ? { n0: -d, ops: [['+', u]], marks: [T('start', `−${d} m`, `Start at −${d}.`), T('n1', `rises ${u} m`, `Rising ${u} means + ${u}.`, { ins: 'Tap what changes it.' }), Q('Find its new depth', 'Where the robot is after rising.')], say: (v) => `The new depth is ${num(v)} m.` }
    : { n0: -d + u, ops: [['-', -s]], earlier: true, marks: [{ k: 'n1', t: `−${s} m`, m: 'y', ins: 'Tap the sea bed.', say: `The sea bed is at −${s}.` }, Q('how far the robot is above the sea bed', 'The gap: robot take away sea bed.')], say: (v) => `The robot is ${num(v)} m above the sea bed.` }),
  't-exam-chain': ({ a, b, c, k }, i) => (i === 0
    ? bare(a, [['-', b], ['-', -c]], 'Work out')
    : { n0: a - b + c, ops: [['-', k]], earlier: true, marks: [T('n1', `${k}`, `Now take away ${k}.`, { after: ['work out', `(${num(-c)})`], ins: 'Tap the new number to take away.' })] }),
  't-exam-two-steps': ({ a, b, c }, i) => (i === 0
    ? bare(-a, [['+', b]], 'value of')
    : { n0: -a + b, ops: [['-', -c]], earlier: true, marks: [T('n1', br(-c), `Now take away ${num(-c)}.`, { after: ['value of', `${b}`], ins: 'Tap the new number to take away.' })] }),
};

// (c) How many degrees warmer noon is than midnight: noon take away midnight.
function warmer({ noon, midnight }, part, text) {
  const gap = noon - midnight;
  const first = part.earlier[0].answer;
  const value = num(Number(first));
  const { seg, taps } = phrases(`${text} The answer to (a) is ${value}.`, [
    { k: 'start', t: `${num(midnight)} °C`, m: 'g', ins: 'Tap the midnight temperature.', say: `Midnight is ${num(midnight)}.` },
    { k: 'asked', t: 'how many degrees warmer', m: 'u', ins: 'Tap what the question asks for.', say: 'The gap from midnight up to noon.' },
  ]);
  const right = `${br(noon)} − ${br(midnight)}`;
  const body = solve(noon, [['-', midnight]], part);
  const said = `Noon is ${num(gap)} degrees warmer than midnight.`;
  return {
    seg,
    short: ['Noon is how many degrees warmer than ', key('start', num(midnight), 'g'), '?'],
    s: [
      ...taps,
      work('(b) asked the temperature at noon.', { lines: [`Noon was ${num(noon)} °C`] }, 'That is the warmer temperature.'),
      check('Which sum finds how much warmer?', [right, `${br(midnight)} − ${br(noon)}`, `${br(noon)} + ${br(midnight)}`], right,
        'Noon take away midnight.', 'Warmer by how much: the later one take away the earlier.'),
      ...body.s,
    ],
    done: { draw: { lines: [body.last] }, sub: said },
  };
}

function build({ template, params, part, index, text }) {
  const plan = PLANS[template.id.split('/')[1]]?.(params, index);
  if (!plan) return null;
  if (plan.gap) {
    const body = warmer(plan.gap, part, text);
    return arrange({ text: body.seg, short: body.short, s: body.s, done: body.done, ans: part.answer }, part.id);
  }
  const { n0, ops, earlier } = plan;
  let shown = text;
  let marks = plan.marks;
  if (earlier) {
    const value = num(n0);
    shown = `${text} The answer to (a) is ${value}.`;
    marks = [...marks, { k: 'start', t: value, m: 'g', after: 'The answer to (a) is ', ins: 'Tap the answer to (a).', say: `Start at ${value}.` }];
  }
  const { seg, taps } = phrases(shown, marks);
  const body = solve(n0, ops, part);
  const said = plan.say?.(body.ans) ?? `The answer is ${num(body.ans)}.`;
  const sum = written(n0, ops);
  return arrange({
    text: seg,
    ...shorten(seg, [key('start', num(n0), 'g'), ...ops.flatMap(([op, n], i) => [op === '+' ? ' + ' : ' − ', key(`n${i + 1}`, br(n), 'y')])]),
    s: [...taps, ...(shown.includes(sum) ? [] : [work('Write it as one sum.', { lines: [sum] }, 'Start number first, then each change in order.')]), ...body.s],
    done: { draw: { lines: [body.last] }, sub: said },
    ans: part.answer,
  }, part.id);
}

// An example that meets all four steps: −3 − 4 − (−9).
const ex = solve(-3, [['-', 4], ['-', -9]], { distractors: [] });
for (const sc of ex.s) if (sc.t === 'check') Object.assign(sc, { only: 1, step: sc.step ?? 0 });
const opening = phrases('Work out −3 − 4 − (−9).', bare(-3, [['-', 4], ['-', -9]], 'Work out').marks);
const example = arrange({
  text: opening.seg,
  s: [...opening.taps, ...ex.s],
  done: { draw: { lines: [ex.last] }, sub: `The answer is ${num(ex.ans)}.` },
  ans: stored(ex.ans),
}, 'INT-9.01 example');

export default {
  nodeId: 'INT-9.01',
  steps: ['Clear double signs', 'Same signs', 'Different signs', 'Give the sign'],
  example,
  build,
};
