// "Show me" for FRAC-8.01 (reciprocals): the partner that makes 1. One fraction, flip, check by
// multiplying; to divide by a number, multiply by that partner.
import { check, work, mineFor, arrange, mixedTxt, reduce } from './lib.js';
import { operand, whole, spot, tapping } from './FRAC-7.04.js';
import { item, about, flip, frac, value, convert, cancelling, times, finish, closing, whole1, divShort } from './FRAC-7.08.js';

const MINE_R = {
  1: 'Make it one fraction first. Then flip the whole thing.',
  2: 'That is the same number. Swap the top and the bottom.',
  3: 'Whole number times the bottom, then add the top.',
  4: 'Whole number times the bottom, then add the top.',
  5: 'A reciprocal keeps the sign. Flip it instead.',
};
const MINE_D = {
  1: 'Make it one fraction first. Then flip the whole thing.',
  6: 'That is times. Flip the number you divide by first.',
  7: 'Flip only the number you divide by.',
};

// Right option first, then slips that differ from it and each other in value.
const options = (right, slips) => {
  const val = (t) => { const [n, d = 1] = t.split('/').map(Number); return n / d; };
  const seen = [val(right)];
  return [right, ...slips.filter((o) => { if (seen.some((v) => Math.abs(v - val(o)) < 1e-9)) return false; seen.push(val(o)); return true; }).slice(0, 2)];
};

const oneFraction = (x) => (x.whole ? [work(`Write ${x.t} as a fraction.`, { lines: [`${x.t} = ${x.n}/1`] }, 'A whole number goes over 1.', { step: 0 })] : convert([x], 0));

// The reciprocal of x. `sum`: 'divided' or 'story' when the question really divides 1 by x.
function reciprocal(x, part, tapped, { asked, sum, sub }) {
  const over = `${x.n}/${x.d}`;
  const turned = flip(x);
  const flipped = `${turned.n}/${turned.d}`;
  const all = x.n * x.d;
  const final = part.answer;
  if (mixedTxt(turned) !== final) throw new Error(`worked out ${mixedTxt(turned)}, the answer is ${final}`);
  const s = [];
  if (sum === 'story') {
    s.push(check('Which sum finds it?', [`1 ÷ ${x.t}`, `1 × ${x.t}`], `1 ÷ ${x.t}`, `1 ÷ ${x.t}. 1 page, at ${x.t} pages a second.`,
      'Time is the pages divided by the pages each second.', { step: 3 }));
  }
  if (asked === 'inverse') {
    s.push(check('Which word means the same as multiplicative inverse?', ['Reciprocal', 'Opposite'], 'Reciprocal',
      'Yes. Both mean the partner that makes 1.', 'The opposite changes the sign. That is different.', { draw: { lines: [x.t] } }));
  }
  s.push(check('A number times its reciprocal makes what?', ['0', '1'], '1', 'Yes, 1. The two numbers are partners.',
    'Reciprocals always multiply to make exactly 1.', { step: 2, is: '1', draw: { lines: [`${x.t} and ?`] } }));
  s.push(...oneFraction(x));
  s.push(check(`Flip ${over}. What do you get?`, options(flipped, [over, `1/${x.n}`, `${x.d + 1}/${x.n}`, `${x.d}/${x.n + 1}`]), flipped,
    `${flipped}. Top and bottom have swapped places.`, 'The top goes down and the bottom goes up.',
    { step: 1, only: 1, is: `1 ÷ ${over}`, draw: { lines: [`${over} → ?`] } }));
  s.push(work('Swap the top and the bottom.', { lines: [`${over} → ${flipped}`] }, `${flipped} is the partner of ${x.t}.`, { step: 1 }));
  s.push(check(`What is ${over} × ${flipped}?`, ['1', `${all + 1}/${all}`], '1', '1. The top and bottom are the same.',
    'Multiply the tops, then the bottoms.', { step: 2, only: 1, is: `${over} × ${flipped}`, draw: { lines: [`${over} × ${flipped} = ?`] } }));
  s.push(work('Check: multiply the two numbers.', { lines: [`${over} × ${flipped} = ${all}/${all} = 1`] }, `A number times its reciprocal makes 1, so ${flipped} is right.`, { step: 2 }));
  if (sum) {
    s.push(work('Dividing 1 is the same as flipping.', { lines: [`1 ÷ ${over} = 1 × ${flipped}`] }, 'To divide, multiply by the reciprocal.', { step: 3 }));
  }
  const low = reduce(turned);
  const chain = [...new Set([flipped, frac(low), final])];
  chain[chain.length - 1] = `[${final}]`;
  // Where the flipped number is the answer, the last screen already stands: no line that only repeats it.
  if (flipped === final) Object.assign(s.at(-1), { ans: final, ...mineFor(part, MINE_R) });
  else {
    const why = low.d === 1 ? 'A bottom of 1 means a whole number.' : final === frac(low) ? 'Same amount, smaller numbers.' : 'Take the whole ones out of the top.';
    s.push(work(low.d === 1 ? 'Write it as a whole number.' : 'Write it as simply as possible.', { lines: [chain.join(' = ')] }, why, { step: 1, ans: final, ...mineFor(part, MINE_R) }));
  }
  const done = { draw: { lines: [`${over} × ${flipped} = 1`, flipped === final ? `[${final}]` : `${flipped} = [${final}]`] }, sub };
  return whole1(tapped, [{ k: 'x', t: x.t, m: 'g' }, ' × ? = 1'], s, done, final);
}

// x written as an improper fraction.
function improper(x, part, tapped) {
  const { w, n, d } = x.o;
  const wd = w * d;
  const over = `${x.n}/${d}`;
  if (over !== part.answer) throw new Error(`worked out ${over}, the answer is ${part.answer}`);
  const s = [
    check('How many pieces is each whole cut into?', [`${d}`, `${n}`, `${w}`], `${d}`, `${d}. The bottom number tells you.`,
      'Look at the bottom number of the fraction.', { step: 0, is: `${d}`, draw: { lines: [x.t] } }),
    work(`Count the pieces in the ${w} wholes.`, { lines: [`${w} × ${d} = ${wd}`] }, `${w} wholes, with ${d} pieces in each.`, { step: 0 }),
    check(`How many pieces with the other ${n}?`, [...new Set([`${x.n}`, `${w + n}`, `${wd}`])], `${x.n}`, `${x.n}. ${wd} and ${n} more.`,
      `Add the ${n} pieces to the ${wd}.`, { step: 0, only: 1, is: `${wd} + ${n}`, draw: { lines: [`${wd} + ${n} = ?`] } }),
    work('Add the top pieces.', { lines: [`${wd} + ${n} = ${x.n}`] }, `${x.n} pieces altogether, each 1 of ${d}.`, { step: 0 }),
    work('Put the pieces over the bottom.', { lines: [`${x.t} = [${over}]`] }, 'The bottom stays: the pieces are the same size.', { step: 0, ans: over, ...mineFor(part, MINE_R) }),
  ];
  return whole1(tapped, [{ k: 'x', t: x.t, m: 'g' }, ' = ?'], s, { draw: { lines: [`${x.t} = [${over}]`] }, sub: `${x.t} is ${over}.` }, over);
}

// a ÷ x. `story` when the question is in words.
function divide(a, x, part, tapped, { story, sub }) {
  const sum = `${a.t} ÷ ${x.t}`;
  const turned = flip(x);
  const af = `${a.n}/${a.d}`, xf = `${x.n}/${x.d}`, tf = `${turned.n}/${turned.d}`;
  const s = [
    story
      ? check('Which sum finds it?', [sum, `${a.t} × ${x.t}`], sum, `${sum}. How many lots of ${x.t} are in ${a.t}.`,
        `Ask how many lots of ${x.t} fit in ${a.t}.`, { step: 3 })
      : check(`What does ${sum} ask?`, [`How many ${x.t} fit in ${a.t}`, `How much is ${x.t} of ${a.t}`], `How many ${x.t} fit in ${a.t}`,
        `Yes. How many lots of ${x.t} fit in ${a.t}.`, '"Of" means multiply. Divide asks how many fit.', { step: 3, draw: { lines: [sum] } }),
    ...oneFraction(x),
    ...(a.whole ? oneFraction(a) : []),
    check(`What is the reciprocal of ${xf}?`, options(tf, [xf, `${turned.n + 1}/${turned.d}`, `1/${x.n}`]), tf,
      `${tf}. Top and bottom have swapped places.`, 'Swap the top and the bottom.', { step: 1, only: 1, is: `1 ÷ ${xf}`, draw: { lines: [`${xf} → ?`] } }),
    work('Multiply by the reciprocal instead.', { lines: [`${af} ÷ ${xf} = ${af} × ${tf}`] }, 'Flip only the number you divide by.', { step: 3 }),
  ];
  const cut = cancelling(a, turned, 3);
  const product = times(cut.x, cut.y, 3);
  s.push(...cut.s, ...finish(product, part.answer, 3, mineFor(part, MINE_D)));
  return whole1(tapped, divShort(a, x), s, closing(`${af} × ${tf} = ${frac(product.raw)}`, part.answer, sub), part.answer);
}

const RECIP = ['reciprocal', 'Reciprocal means the number you multiply by to get 1.'];
// id -> words asked for, what they mean, and the kind of reciprocal question
const ASKED = {
  't-easy-mixed-form': ['as a mixed number', 'Write the answer as whole ones and a fraction.'],
  't-easy-whole': RECIP,
  't-easy-fraction': RECIP,
  't-easy-product': ['gives 1', 'You want the partner that makes 1.'],
  't-std-mixed': RECIP,
  't-std-inverse': ['multiplicative inverse', 'Another name for the reciprocal.', 'inverse'],
  't-std-product': ['gives 1', 'You want the partner that makes 1.'],
  't-std-one-divided': ['1 divided by', 'Share 1 by this number.', 'divided'],
};

const tapX = (text, x, say = about(x)) => item(text, 'x', x.t, 'Tap the number to work with.', say);

function reciprocalOf(text, x, part, asked, say, kind, sub) {
  const tapped = tapping(text, [tapX(text, x)], [asked, say]);
  return reciprocal(x, part, tapped, { asked: kind === 'inverse' ? 'inverse' : null, sum: kind === 'divided' || kind === 'story' ? kind : null,
    sub: sub ?? `The reciprocal of ${x.t} is ${part.answer}.` });
}

function division(text, a, x, part, asked, say, { story, sub, last } = {}) {
  const tapped = tapping(text, [
    item(text, 'x', a.t, 'Tap the number being divided.', about(a), { last }),
    item(text, 'y', x.t, 'Tap the number you divide by.', about(x), { last: !story }),
  ], [asked, say]);
  return divide(a, x, part, tapped, { story, sub: sub ?? `${a.t} ÷ ${x.t} is ${part.answer}.` });
}

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/')[1];
  if (ASKED[id]) {
    const [asked, say, kind] = ASKED[id];
    const x = id === 't-easy-whole' ? whole(params.k) : operand(params.x);
    return reciprocalOf(text, x, part, asked, say, kind);
  }
  const x = operand(params.x);
  if (id === 't-std-divide-whole') return division(text, whole(params.k), x, part, 'Work out', 'You want the answer to a dividing sum.');
  if (id === 't-exam-hence-divide') {
    if (!index) return reciprocalOf(text, x, part, ...RECIP);
    return division(text, whole(params.k), x, part, 'work out', 'You want the answer to a dividing sum.');
  }
  if (id === 't-exam-three-parts') {
    if (index === 0) return improper(x, part, tapping(text, [tapX(text, x)], ['as an improper fraction', 'One fraction, with no whole number in front.']));
    if (index === 1) return reciprocalOf(text, x, part, ...RECIP);
    return division(text, operand(params.y), x, part, 'work out', 'You want the answer to a dividing sum.');
  }
  if (id === 't-exam-cloth-word') {
    if (!index) return reciprocalOf(text, x, part, ...RECIP);
    return division(text, whole(params.k), x, part, 'how many dresses', 'Count the dresses.', { story: true, sub: `The number of dresses is ${part.answer}.` });
  }
  if (id === 't-exam-printer-word') {
    if (!index) return reciprocalOf(text, x, part, 'How many seconds', 'You want the time for 1 page.', 'story', `1 page takes ${part.answer} of a second.`);
    return division(text, whole(params.k), x, part, 'how many seconds', 'You want the time for all the pages.', { story: true, last: true, sub: `The pages take ${part.answer} seconds.` });
  }
  return null;
}

function build(args) {
  const bd = recipe(args);
  return bd ? arrange(bd, args.part.id) : null;
}

const example = arrange(reciprocalOf('Find the reciprocal of 1 1/2.', operand({ w: 1, n: 1, d: 2 }), { answer: '2/3', distractors: [] }, ...RECIP), 'FRAC-8.01 example');

export default {
  nodeId: 'FRAC-8.01',
  steps: ['Write it as one fraction', 'Flip it', 'Check by multiplying them', 'To divide, multiply by the reciprocal'],
  example,
  build,
};
