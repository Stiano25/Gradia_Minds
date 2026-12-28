// "Show me" for POW-9.02: cube roots by prime factors. Split into primes, share each power by 3, multiply what is left.
import { num, mark, asks, key, check, work, mineFor, tid, given, used, build, find, times, named, drawBox } from './pow-lib.js';
import { indexForm } from './pow-root.js';

const mul = (a, b, end = false) => (a === 10 || b === 10 ? [`${num(a)} × ${num(b)} = ${end ? `[${num(a * b)}]` : num(a * b)}`] : times(a, b, end));
const slips = {
  1: 'Do not just divide the big number by three.', 2: 'Use the small numbers. Share each into three.', 3: 'Share into three equal parts, not halves.',
  4: 'Multiply every prime that is left.', 5: 'Count each prime again. Then share.',
};
const show = (p, k) => (k === 1 ? `${p}` : `${p}^${k}`);
const formOf = (gs) => gs.map(([p, k]) => show(p, k)).join(' × ');
const groupsOf = (n) => { const g = []; for (let p = 2, m = n; m > 1; p++) { let k = 0; while (m % p === 0) { m /= p; k++; } if (k) g.push([p, k]); } return g; };

const MEANING = (under) => [
  work('What the cube root sign asks.', { lines: ['∛ undoes cubing', 'Find one number, used three times'] }, 'The same number multiplies itself.', { step: 0 }),
  check(`What does ∛${under} ask?`, [`Which number cubed makes ${under}?`, `Which number squared makes ${under}?`, `What is a third of ${under}?`], `Which number cubed makes ${under}?`,
    'Yes. It goes backwards from a cube.', 'The small 3 on the sign means cube.', { step: 0 }),
];
const EDGE = (n, what) => [
  work('How a cube is filled.', drawBox('?', `${num(n)} m³`), `Go backwards to find one ${what}.`, { step: 0 }),
  check(`Which one finds the ${what} from the volume?`, [`∛${n}`, `${n} ÷ 3`, `√${n}`], `∛${n}`, 'Yes. A cube root undoes cubing.', 'Which undoes three equal edges?', { step: 0 }),
];

// Each power is shared into three, then what is left is multiplied.
function share(gs, part, { under, notes = slips, final = true } = {}) {
  const third = gs.map(([p, k]) => [p, k / 3]);
  const r = third.reduce((v, [p, k]) => v * p ** k, 1);
  const said = mineFor(part, notes);
  const ans = final ? { ans: part.answer } : {};
  const values = third.filter(([, k]) => k > 1).map(([p, k]) => `${p}^${k} = ${p ** k}`);
  const left = third.map(([p, k]) => p ** k);
  const last = left.length === 1 ? (third[0][1] > 1 ? [`${show(...third[0])} = [${r}]`] : [`∛(${formOf(gs)}) = [${r}]`])
    : [...values, ...(left.length === 2 && Math.max(...left) <= 25 && Math.min(...left) <= 5 ? [`${left[0]} × ${left[1]} = [${r}]`] : mul(left[0], left[1], left.length === 2)), ...(left.length > 2 ? mul(left[0] * left[1], left[2], true) : [])];
  return [
    work('A cube root takes a third.', { lines: gs.map(([p, k]) => `${p}^${k}: ${k} ÷ 3 = ${k / 3}`) }, 'Three equal shares, and you keep one.', { step: 1, ...said }),
    check('What happens to each small number?', ['Divide it by 3', 'Halve it', 'Take 3 away'], 'Divide it by 3', 'Yes. One share of three.', 'A cube has three equal parts.', { step: 1 }),
    work('Write the new powers and multiply.', { lines: [`∛(${under ?? formOf(gs)}) = ${formOf(third)}`, ...last] }, 'Each small number is now a third.', { step: 2, ...ans, ...said }),
  ];
}
// From a number: divide into primes, then share.
function fromNumber(n, part, opts = {}) {
  const { s } = indexForm(n, part, { answer: formOf(groupsOf(n)), notes: slips, step: 0 });
  delete s[s.length - 1].ans;
  return [...s.filter((x) => x.t !== 'check'), ...share(groupsOf(n), part, opts)];
}

function root(n, part, text, { phrase, say }) {
  return build({
    part, shown: text,
    marks: [given('n', phrase, 'Tap what you must work out.', say)],
    s: [...MEANING(num(n)), ...fromNumber(n, part)],
    lines: [`∛${n} = [${part.answer}]`], sub: `The cube root is ${part.answer}.`,
  });
}

// A question that hands over the factors.
function handed(n, gs, part, text, { marks, start = [], under }) {
  return build({
    part, shown: text, marks,
    s: [...start, ...share(gs, part, { under })],
    lines: [`∛(${under ?? formOf(gs)}) = [${part.answer}]`], sub: `The cube root is ${part.answer}.`,
  });
}

function edge(n, part, text, { asked, what, vol }) {
  return build({
    part, shown: text,
    marks: [given('n', vol, 'Tap the volume of the cube.', `The space inside is ${n}.`), asks(asked, 'How long one edge is.')],
    short: ['Volume ', key('n', vol, 'g'), '. Find the ', key('asked', asked, 'u'), '.'],
    s: [...EDGE(n, what), ...fromNumber(n, part)],
    lines: [`∛${n} = [${part.answer}]`], sub: `One ${what} is ${part.answer} metres.`,
  });
}

// ---- exam parts ----
// (b) the number has an extra cube factor, so the root gains its cube root.
function extra(a, f, c, part, text, { marks, short, first }) {
  const r = a * c;
  const said = mineFor(part, { 8: `Use the cube root of ${num(f)}, not ${num(f)}.`, 9: 'The roots multiply. Do not add.' });
  return build({
    part, shown: text, marks, short,
    s: [
      work('(a) found the first root.', { lines: [first] }, 'You can use it again.', { step: 2 }),
      work(`Find the cube root of ${num(f)}.`, { lines: [`${c} × ${c} × ${c} = ${num(f)}`] }, `So the cube root of ${num(f)} is ${c}.`, { step: 2, ...said }),
      check('Which sum gives the new root?', [`${a} × ${c}`, `${a} × ${num(f)}`, `${a} + ${c}`], `${a} × ${c}`, 'Yes. Multiply the two roots.', `Each factor gives its own cube root.`, { step: 2 }),
      work('Multiply the two roots.', { lines: mul(a, c, true) }, 'That is the new cube root.', { step: 2, ans: part.answer, ...said }),
    ],
    lines: [`${a} × ${c} = [${r}]`], sub: `The cube root is ${r}.`,
  });
}

function litres(a, index, part, text) {
  const n = a ** 3, gs = groupsOf(n), r = String(a);
  if (index === 0) {
    const { s } = indexForm(n, part, { answer: part.answer, notes: { 2: 'Keep the small numbers. Count each prime.', 5: 'Count the lines again for each prime.' }, step: 0 });
    return build({
      part, shown: text,
      marks: [given('n', `Express ${n}`, 'Tap the number you must split.', `You work with ${n}.`), asks('product of prime factors, in index form', 'Primes multiplied, with small numbers.')],
      short: [key('n', `Express ${n}`, 'g'), ' as a ', key('asked', 'product of prime factors, in index form', 'u'), '.'],
      s: [work('What prime factors are.', { lines: ['Primes: 2, 3, 5, 7, 11'] }, 'Divide by them until 1 is left.', { step: 0 }), ...s],
      lines: [`${n} = [${part.answer}]`], sub: `The answer is ${part.answer}.`,
    });
  }
  if (index === 1) {
    return build({
      part, shown: text,
      marks: [used('h', 'Hence', 'Tap the word that says reuse.', 'It means use your answer to (a).'), given('n', `cube root of ${n}`, 'Tap what you must work out.', `A number cubed makes ${n}.`)],
      short: [key('h', 'Hence', 'y'), ' find the ', key('n', `cube root of ${n}`, 'g'), '.'],
      s: [work('(a) wrote it in primes.', { lines: [`${n} = ${formOf(gs)}`] }, 'Start from these powers.', { step: 0 }), ...share(gs, part)],
      lines: [`∛${n} = [${part.answer}]`], sub: `The cube root is ${part.answer}.`,
    });
  }
  const big = n * 1000, cm = 10 * a;
  const said = mineFor(part, { 6: 'Change the litres into cubic centimetres first.', 7: 'That is the volume. Take its cube root.' });
  return build({
    part, shown: text,
    marks: [given('l', `${n} litres`, 'Tap how much the tank holds.', `It is ${n} litres.`), used('c', 'One litre is 1000 cm^3', 'Tap the unit fact.', 'This changes litres into cubic centimetres.'), asks('length of one edge', 'How long one side is, in cm.')],
    short: ['Holds ', key('l', `${n} litres`, 'g'), '. Find the ', key('asked', 'length of one edge', 'u'), ' in cm.'],
    s: [
      work('(b) found a cube root.', { lines: [`∛${n} = ${r}`] }, 'You can use it here.', { step: 2 }),
      work('Change litres to cubic centimetres.', { lines: [`${n} × 1000 = ${num(big)}`] }, 'Each litre is 1000 of them.', { step: 2, ...said }),
      work('Split the cube root in two.', { lines: [`10 × 10 × 10 = 1000`, `${a} × 10 = ${cm}`] }, 'The cube root of 1000 is 10.', { step: 2, ...said }),
      check('Which is the edge in cm?', [`${cm}`, `${r}`, `${num(big)}`], `${cm}`, `Yes. ${a} lots of 10.`, 'You need the cube root of the whole volume.', { step: 2, is: `${a} × 10` }),
      work('Write the edge.', { lines: [`∛${big} = [${cm}]`] }, 'The answer is in centimetres.', { step: 2, ans: part.answer, ...said }),
    ],
    lines: [`${a} × 10 = [${cm}]`], sub: `One edge is ${cm} centimetres.`,
  });
}

function longer(a, part, text) {
  const b = a + 1, v = b ** 3;
  const said = mineFor(part, { 10: 'Add 1 m to the edge, not the volume.', 11: 'Cube the edge. Do not times by three.', 12: 'Volume needs three edges, not two.' });
  return build({
    part, shown: text,
    marks: [used('a', 'edges 1 m longer', 'Tap how the edges change.', 'Each edge grows by 1 m.'), used('h', 'your answer to (a)', 'Tap what you must use.', `The first edge is ${a} m.`), asks('find its volume', 'The space inside the new one.')],
    short: ['Second cube: ', key('a', 'edges 1 m longer', 'y'), '. Use ', key('h', 'your answer to (a)', 'y'), '. ', key('asked', 'find its volume', 'u'), '.'],
    s: [
      work('Make the edge longer first.', { lines: [`${a} + 1 = ${b}`] }, `The new edge is ${b} metres.`, { step: 2, ...said }),
      check('Which sum gives the new volume?', [`${b} × ${b} × ${b}`, `${b} × 3`, `${b} × ${b}`], `${b} × ${b} × ${b}`, 'Yes. Three equal edges.', 'A cube has three directions.', { step: 2 }),
      work('Multiply two edges first.', { lines: mul(b, b) }, 'That covers one flat face.', { step: 2, ...said }),
      work('Multiply by the third edge.', { lines: mul(b * b, b, true) }, 'The answer is in cubic metres.', { step: 2, ans: part.answer, ...said }),
    ],
    lines: [`${b} × ${b} × ${b} = [${num(v)}]`], sub: `The new volume is ${num(v)} cubic metres.`,
  });
}

function recipe({ template, params, part, index, text }) {
  const id = tid(template);
  const { a, p, q, i, j, e, k } = params;
  if (id === 'easy-find-root' || id === 'std-find-root') return root(a ** 3, part, text, { phrase: find(text, /cube root of [\d,]+/), say: `A number cubed makes ${a ** 3}.` });
  if (id === 'easy-evaluate') return root(a ** 3, part, text, { phrase: `∛${a ** 3}`, say: `The ∛ sign sits over ${a ** 3}.` });
  if (id === 'easy-store-word' || id === 'std-habitat-word') return edge(a ** 3, part, text, { asked: 'length of one edge', what: 'edge', vol: `volume of ${a ** 3} m^3` });
  if (id === 'std-tank-word') return edge(a ** 3, part, text, { asked: 'How long is one side', what: 'side', vol: `${a ** 3} m^3` });
  if (id === 'easy-given-primes' || id === 'easy-prime-power') {
    const gs = e ? [[p, 3 * e]] : [[p, 3], [q, 3]].sort((x, y) => x[0] - y[0]);
    const n = gs.reduce((v, [x, m]) => v * x ** m, 1);
    const written = find(text, new RegExp(`${n} = [\\d^ ×]+\\d`));
    return handed(n, gs, part, text, { marks: [given('f', written, 'Tap the fact you are given.', `${n} is already split into primes.`), asks(`∛${n}`, 'The cube root of that number.')] });
  }
  if (id === 'std-prime-form' || id === 'std-prime-power') {
    const gs = k ? [[p, k]] : [[p, i], [q, j]];
    const written = find(text, /∛\([^)]*\)/);
    return handed(null, gs, part, text, { marks: [given('n', written, 'Tap the root you must work out.', 'The ∛ sign covers the whole bracket.')], start: MEANING(written.slice(1)), under: written.slice(2, -1) });
  }
  if (id === 'exam-times-1000') {
    if (!index) return root(a ** 3, part, text, { phrase: `cube root of ${a ** 3}`, say: `A number cubed makes ${a ** 3}.` });
    const n = a ** 3;
    return extra(a, 1000, 10, part, text, {
      marks: [used('h', 'your answer to (a)', 'Tap what you must use.', `The first root was ${a}.`), given('n', `${n} × 1000`, 'Tap the new number.', `It is ${n}, times 1000.`)],
      short: ['Use ', key('h', 'your answer to (a)', 'y'), ': cube root of ', key('n', `${n} × 1000`, 'g'), '.'],
      first: `∛${n} = ${a}`,
    });
  }
  if (id === 'exam-given-primes') {
    const gs = [[p, 6], [q, 3]], n = p ** 6 * q ** 3, r = p * p * q;
    if (!index) {
      return handed(n, gs, part, text, {
        marks: [given('f', find(text, /N = [\d^ ×]+\d/), 'Tap the fact you are given.', 'N is already split into primes.'), asks('∛N', 'The cube root of N.')],
      });
    }
    return extra(r, 8, 2, part, text, {
      marks: [used('h', 'your answer to (a)', 'Tap what you must use.', `The cube root of N was ${r}.`), given('n', '∛(8N)', 'Tap the new root.', 'It is 8 lots of N.')],
      short: ['Use ', key('h', 'your answer to (a)', 'y'), ': find ', key('n', '∛(8N)', 'g'), '.'],
      first: `∛${n} = ${r}`,
    });
  }
  if (id === 'exam-litres-word') return litres(a, index, part, text);
  if (id === 'exam-container-word') return index ? longer(a, part, text) : edge(a ** 3, part, text, { asked: 'length of one edge', what: 'edge', vol: `volume of ${a ** 3} m^3` });
  return null;
}

export default {
  nodeId: 'POW-9.02',
  steps: ['Split into primes', 'Share the powers', 'Multiply what is left'],
  example: root(216, { answer: '6', distractors: [] }, 'Find the cube root of 216.', { phrase: 'cube root of 216', say: 'A number cubed makes 216.' }),
  build: named(recipe, { 'exam-times-1000.1': 'root', 'exam-given-primes.1': 'root', 'exam-litres-word.2': 'edge', 'exam-container-word.1': 'bigger' }),
};
