// "Show me" for FRAC-7.07 (reciprocal): the partner that makes 1. Flip, check by multiplying, then write it simply.
import { check, work, mineFor, arrange, key, shorten, means, phrases, mixedTxt, fracTxt, reduce } from './lib.js';
import { spot } from './FRAC-7.04.js';

// The number as written: whole, or a fraction (which may be top-heavy).
const given = (o) => {
  const n = (o.w || 0) * o.d + o.n;
  if (o.n === 0 || o.d === 1) return { n: o.n === 0 ? o.w : n, d: 1, t: `${o.n === 0 ? o.w : n}`, whole: true };
  return { n, d: o.d, t: `${n}/${o.d}`, whole: false };
};

function screens(text, a, phrase, part, { product } = {}) {
  const inv = { n: a.d, d: a.n };
  const flipped = `${inv.n}/${inv.d}`;
  const top = a.n * inv.n;
  const over = `${a.n}/${a.d}`;
  const times = `${a.t} × ${flipped}`;
  const chain = [...new Set([times, `${top}/${top}`, '1'])].join(' = ');
  const [asked, meaning] = phrase;
  const { seg, taps } = phrases(text, [
    { k: 'x', t: a.t, m: 'g', after: text.slice(0, spot(text, a.t, true)), ins: 'Tap the number to work with.',
      say: a.whole ? `${a.t} is a whole number.` : means(a) },
    { k: 'asked', t: asked, m: 'u', ins: 'Tap what the question asks for.', say: meaning },
  ]);
  const s = [...taps];
  s.push(check('A number times its reciprocal makes what?', ['0', '1'], '1',
    'Yes, 1. The two numbers are partners.', 'Reciprocals always multiply to make exactly 1.',
    { step: 2, is: '1', draw: { lines: [`${a.t} and ?`] } }));
  if (a.whole) {
    s.push(work('Write the whole number over 1.', { lines: [`${a.t} = ${over}`] }, 'Now it has a top and a bottom to swap.', { step: 1 }));
  }
  // Slips: did not flip; put 1 over the top; added one to the bottom.
  const slips = [over, `1/${a.n}`, `${a.d}/${a.n + 1}`, `${a.d + 1}/${a.n}`];
  const seen = [a.d / a.n];
  const options = [flipped, ...slips.filter((o) => {
    const [p, q] = o.split('/').map(Number);
    if (seen.some((v) => Math.abs(v - p / q) < 1e-9)) return false;
    seen.push(p / q);
    return true;
  }).slice(0, 2)];
  s.push(check(`Flip ${over}. What do you get?`, options, flipped,
    `${flipped}. Top and bottom have swapped places.`, 'The top goes down and the bottom goes up.',
    { step: 0, only: 1, is: `1 ÷ ${over}`, draw: { lines: [`${over} → ?`] } }));
  s.push(work('Swap the top and the bottom.', { lines: [`${over} → ${flipped}`] },
    `${flipped} is the partner of ${a.t}.`, { step: 0 }));
  s.push(check(`What is ${times}?`, ['1', `${top + 1}/${top}`], '1', '1. The top and bottom are the same.', 'Multiply the tops, then the bottoms.',
    { step: 2, only: 1, is: times, draw: { lines: [`${times} = ?`] } }));

  if (product) {
    s.push(work('Multiply them to check.', { lines: [`${times} = ${top}/${top} = [1]`] },
      `${top} out of ${top} pieces is 1 whole.`, { step: 2, ans: part.answer, ...mineFor(part, { 1: 'That is the number times itself. Flip one first.' }) }));
    return { text: seg, ...shorten(seg, [key('x', a.t, 'g'), ' × its reciprocal = ?']), s, done: { draw: { lines: [`${times} = [1]`] }, sub: 'A number times its reciprocal is always 1.' }, ans: part.answer };
  }

  const low = reduce(inv);
  const final = mixedTxt(inv);
  if (final !== part.answer) throw new Error(`worked out ${final}, the answer is ${part.answer}`);
  const mine = mineFor(part, {
    1: 'That is the same number. Swap the top and the bottom.',
    2: 'A reciprocal keeps the sign. Flip it instead.',
    3: 'That is what is left of 1. Flip the fraction instead.',
    4: 'Both numbers move: top goes down, bottom goes up.',
  });
  const plain = flipped === final;
  s.push(work('Check: multiply the two numbers.', { lines: [chain] }, `They make 1, so ${flipped} is right.`, { step: 2 }));
  if (plain) {
    s.push(work('So the reciprocal is the flipped one.', { lines: [`[${final}]`] }, `The answer is ${final}.`, { step: 0, ans: final, ...mine }));
  } else {
    const steps = [...new Set([flipped, fracTxt(low), final])];
    steps[steps.length - 1] = `[${final}]`;
    const why = low.d === 1 ? 'A bottom of 1 means a whole number.' : final === fracTxt(low) ? 'Same amount, smaller numbers.' : 'Take the whole ones out of the top.';
    s.push(work(low.d === 1 ? 'Write it as a whole number.' : 'Write it as simply as possible.', { lines: [steps.join(' = ')] }, why, { step: 3, ans: final, ...mine }));
  }
  return {
    text: seg, ...shorten(seg, ['Partner of ', key('x', a.t, 'g'), ' that makes 1 = ?']), s,
    done: { draw: { lines: [`${times} = 1`, plain ? `[${final}]` : `${flipped} = [${final}]`] }, sub: `The reciprocal of ${a.t} is ${final}.` }, ans: part.answer,
  };
}

const RECIP = ['reciprocal', 'Reciprocal means the number that makes 1 with it.'];
const PRODUCT = ['Type the product', 'Product means the answer when you multiply.'];

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/')[1];
  const a = given(params.a);
  if (id === 't-easy-jug-word') return screens(text, a, ['how many jugs fill 1 litre', 'Jugfuls in 1 litre: the number that makes 1.'], part);
  if (id === 't-std-missing-factor') return screens(text, a, ['to get exactly 1', 'You want the partner that makes 1.'], part);
  if (id === 't-std-reverse') return screens(text, a, ['What is that fraction', 'Flip 4 back: reciprocals work both ways.'.replace('4', a.t)], part);
  if (id === 't-exam-jug-word') {
    if (!index) return screens(text, a, ['How many jugfuls make exactly 1 litre', 'You want the number that makes 1.'], part);
    const b = given(params.b);
    return screens(text, { n: 1, d: b.n, t: `1/${b.n}`, whole: false }, ['What is the number', 'Flip it back: reciprocals work both ways.'], part);
  }
  const product = (id === 't-exam-tank-word' && index === 1) || (id === 't-exam-rope-word' && index === 1) || (id === 't-exam-cloth-word' && index === 0);
  if (product) {
    // "Type the product" is a typing instruction, so the question itself names "times".
    return screens(text, a, ['times its reciprocal', 'Multiply the number by its partner.'], part, { product: true });
  }
  return screens(text, a, RECIP, part);
}

function build(args) {
  const bd = recipe(args);
  return bd ? arrange(bd, args.part.id) : null;
}

const example = arrange(screens('Find the reciprocal of 2/3.', given({ n: 2, d: 3 }), RECIP, { answer: '1 1/2', distractors: [] }), 'FRAC-7.07 example');

export default {
  nodeId: 'FRAC-7.07',
  steps: ['Swap the top and the bottom', 'Write a whole number over 1', 'Check they multiply to 1', 'Write it simply'],
  example,
  build,
};
