// DEC-8.07 Combined operations on decimals: brackets, then x and ÷, then + and -, round only at the end.
// answer = integer arithmetic in thousandths (every value is a whole number of 10^-3);
// check = the same expression done again with exact fractions, so the two routes must agree.
// Hand-written like WHL-7.03 (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { rat, equal } from '../lib/answers.js';

const N = 'DEC-8.07';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const K = 1000;                      // one whole unit is a thousand thousandths
const pow10 = (p) => 10 ** p;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function take(answer, cands, n = 3) {
  const out = [];
  for (const c of cands) {
    if (!c) continue;
    if (same(c.value, answer)) continue;
    // Never a zero or a negative as a wrong answer - except the wrong-way-round answer (m4): a negative
    // is exactly what a learner who took the second number from the first would type.
    if (c.mistake !== M(4) && answer.n > 0 && c.value.n <= 0) continue;
    if (out.some((o) => same(o.value, c.value))) continue;
    out.push(c);
    if (out.length === n) break;
  }
  return out;
}

// thousandths -> the shortest way of writing the value: 8400 -> '8.4', 6964 -> '6.964', 50000 -> '50'
function show(v) {
  const neg = v < 0, a = Math.abs(v);
  const ip = Math.floor(a / K);
  const fp = String(a % K).padStart(3, '0').replace(/0+$/, '');
  return (neg ? '-' : '') + (fp ? `${ip}.${fp}` : `${ip}`);
}
const ratOf = (v) => rat(v, K);

// Thousandths arithmetic that refuses to be inexact: every decimal step stays whole.
function mul(x, y) {
  const v = (x * y) / K;
  if (!Number.isInteger(v)) throw new Error(`mul ${x} * ${y} is not whole thousandths`);
  return v;
}
function div(x, y) {
  const v = (x * K) / y;
  if (!Number.isInteger(v)) throw new Error(`div ${x} / ${y} is not whole thousandths`);
  return v;
}
// the same division, but null instead of an error: used when hunting for distractors
function tryDiv(x, y) {
  const v = (x * K) / y;
  return Number.isInteger(v) ? v : null;
}

// The second route: exact fractions.
const rmul = (x, y) => rat(x.n * y.n, x.d * y.d);
const rdiv = (x, y) => rat(x.n * y.d, x.d * y.n);
const radd = (x, y) => rat(x.n * y.d + y.n * x.d, x.d * y.d);
const rsub = (x, y) => radd(x, rat(-y.n, y.d));

// Rounded to sf significant figures. step is in thousandths, k is the decimal places kept.
function roundSf(v, sf) {
  const val = v / K;
  const e = Math.floor(Math.log10(Math.abs(val)));
  const k = sf - 1 - e;
  const step = pow10(3 - k);
  const r = Math.round(v / step) * step;
  // independent route: clear the tail, then decide whether to carry
  const rest = ((v % step) + step) % step;
  const r2 = v - rest + (2 * rest >= step ? step : 0);
  if (r !== r2) throw new Error(`roundSf disagreed for ${show(v)} to ${sf} s.f.`);
  return { r, k, step };
}

// ---- samplers: everything comes back as whole thousandths ----
const one = (rng, lo = 2, hi = 98) => rng.int(lo, hi) * 100;            // 0.2 .. 9.8
const two = (rng, lo = 105, hi = 989) => rng.int(lo, hi) * 10;          // 1.05 .. 9.89
const whole = (rng, lo = 2, hi = 9) => rng.int(lo, hi) * K;             // 2 .. 9
// a quotient (whole number) and a divisor (one place), so the division is exact
function divPair(rng, { lo = 3, hi = 40 } = {}) {
  const q = rng.int(lo, hi) * K;
  const d = rng.int(2, 9) * 100;
  const a = (q * d) / K;
  if (!Number.isInteger(a)) throw new Error('divPair');
  return { a, q, d };
}

function part(ansK, chk, wrong, prompt, order, why, extra = {}) {
  const answer = ratOf(ansK);
  if (!equal(answer, chk)) throw new Error(`check disagreed for "${prompt}"`);
  // A part that lists the wrong-way-round answer (m4) takes a fourth wrong answer, so an answer listed
  // before it is never lost.
  const cap = order.includes(4) && wrong[4]?.mistake === M(4) ? 4 : 3;
  return { ...extra, prompt, answer, check: chk, why, distractors: take(answer, order.map((id) => wrong[id]), cap) };
}

// ---- part builders: answer, an independent check, and number-filled why lines ----
// a + b x c  (s = 1) or a - b x c  (s = -1)
function addProdPart(a, s, b, c, prompt, order, extra = {}) {
  const prod = mul(b, c);
  const ansK = s > 0 ? a + prod : a - prod;
  const chk = s > 0
    ? radd(ratOf(a), rmul(ratOf(b), ratOf(c)))
    : rsub(ratOf(a), rmul(ratOf(b), ratOf(c)));
  const wrong = {
    1: { value: ratOf(mul(s > 0 ? a + b : a - b, c)), mistake: M(1) },          // worked left to right
    2: { value: ratOf(s > 0 ? a + prod * 10 : a - prod * 10), mistake: M(2) },  // the point lost in the product
    3: Number.isInteger(prod / 10)
      ? { value: ratOf(s > 0 ? a + prod / 10 : a - prod / 10), mistake: M(3) }  // the point one place too far left
      : null,
    4: { value: ratOf(prod - a), mistake: M(4) },                               // subtracted the wrong way round
    5: { value: ratOf(a + prod), mistake: M(5) },                               // added the product instead
  };
  const why = {
    [S(2)]: `You did the product first: ${show(b)} x ${show(c)} = ${show(prod)}.`,
    [S(3)]: `${show(b)} x ${show(c)} = ${show(prod)}, then ${show(a)} ${s > 0 ? '+' : '-'} ${show(prod)} = ${show(ansK)}.`,
    [S(4)]: `Check: the answer is ${s > 0 ? 'more' : 'less'} than ${show(a)}, as it should be.`,
  };
  return part(ansK, chk, wrong, prompt, order, why, extra);
}

// a x (b - c): the bracket has to be done first
function bracketPart(a, b, c, prompt, order, extra = {}) {
  const inner = b - c;
  const ansK = mul(a, inner);
  const chk = rmul(ratOf(a), rsub(ratOf(b), ratOf(c)));
  const wrong = {
    2: { value: ratOf(ansK * 10), mistake: M(2) },
    3: Number.isInteger(ansK / 10) ? { value: ratOf(ansK / 10), mistake: M(3) } : null,
    4: { value: ratOf(mul(a, c - b)), mistake: M(4) },                          // subtracted the wrong way round
    5: { value: ratOf(mul(a, b + c)), mistake: M(5) },                          // added inside the bracket
  };
  const why = {
    [S(1)]: `You did the bracket first: ${show(b)} - ${show(c)} = ${show(inner)}.`,
    [S(2)]: `${show(b)} - ${show(c)} = ${show(inner)}, then ${show(a)} x ${show(inner)} = ${show(ansK)}.`,
    [S(4)]: `Check: ${show(b)} - ${show(c)} = ${show(inner)}, and ${show(a)} lots of ${show(inner)} is ${show(ansK)}.`,
  };
  return part(ansK, chk, wrong, prompt, order, why, extra);
}

// (a + b) ÷ c: the bracket first, then divide by a decimal
function bracketDivPart(a, b, c, prompt, order, extra = {}) {
  const sum = a + b;
  const ansK = div(sum, c);
  const chk = rdiv(radd(ratOf(a), ratOf(b)), ratOf(c));
  const wrong = {
    1: tryDiv(b, c) !== null ? { value: ratOf(a + tryDiv(b, c)), mistake: M(1) } : null,  // divided before adding
    2: { value: ratOf(ansK * 10), mistake: M(2) },
    3: Number.isInteger(ansK / 10) ? { value: ratOf(ansK / 10), mistake: M(3) } : null,
    4: tryDiv(a - b, c) !== null ? { value: ratOf(tryDiv(a - b, c)), mistake: M(4) } : null,
    5: { value: ratOf(ansK * 100), mistake: M(2) },                                        // two points off
  };
  const why = {
    [S(1)]: `You did the bracket first: ${show(a)} + ${show(b)} = ${show(sum)}.`,
    [S(2)]: `${show(a)} + ${show(b)} = ${show(sum)}, then ${show(sum)} ÷ ${show(c)} = ${show(ansK)}.`,
    [S(4)]: `Check: ${show(ansK)} x ${show(c)} = ${show(sum)}, the same as ${show(a)} + ${show(b)}.`,
  };
  return part(ansK, chk, wrong, prompt, order, why, extra);
}

// a x b x c: a string of multiplications, where the points are the trap
function timesPart(a, b, c, prompt, order, extra = {}) {
  const ab = mul(a, b);
  const ansK = mul(ab, c);
  const chk = rmul(rmul(ratOf(a), ratOf(b)), ratOf(c));
  const wrong = {
    2: { value: ratOf(ansK * 10), mistake: M(2) },                               // one point lost
    3: Number.isInteger(ansK / 10) ? { value: ratOf(ansK / 10), mistake: M(3) } : null,
    5: { value: ratOf(ansK * 100), mistake: M(2) },                              // two points lost
  };
  const why = {
    [S(2)]: `You multiplied left to right: ${show(a)} x ${show(b)} = ${show(ab)}, then x ${show(c)} = ${show(ansK)}.`,
    [S(3)]: `Nothing to add or subtract: ${show(a)} x ${show(b)} x ${show(c)} = ${show(ansK)} is the answer.`,
    [S(4)]: `Check: ${show(a)} x ${show(b)} = ${show(ab)}, and ${show(ab)} x ${show(c)} = ${show(ansK)}.`,
  };
  return part(ansK, chk, wrong, prompt, order, why, extra);
}

// a ÷ b - c x d: divide and multiply before subtracting
function divPart(a, b, c, d, prompt, order, extra = {}) {
  const q = div(a, b);
  const prod = mul(c, d);
  const ansK = q - prod;
  const chk = rsub(rdiv(ratOf(a), ratOf(b)), rmul(ratOf(c), ratOf(d)));
  const wrong = {
    1: { value: ratOf(mul(q - c, d)), mistake: M(1) },                           // worked left to right
    2: { value: ratOf(q - prod * 10), mistake: M(2) },
    3: Number.isInteger(prod / 10) ? { value: ratOf(q - prod / 10), mistake: M(3) } : null,
    4: { value: ratOf(prod - q), mistake: M(4) },                                // subtracted the wrong way round
    5: { value: ratOf(q + prod), mistake: M(5) },                                // added instead of subtracting
  };
  const why = {
    [S(2)]: `You divided: ${show(a)} ÷ ${show(b)} = ${show(q)}, and multiplied: ${show(c)} x ${show(d)} = ${show(prod)}.`,
    [S(3)]: `${show(a)} ÷ ${show(b)} = ${show(q)} and ${show(c)} x ${show(d)} = ${show(prod)}. ${show(q)} - ${show(prod)} = ${show(ansK)}.`,
    [S(4)]: `Check: ${show(ansK)} + ${show(c)} x ${show(d)} gives back ${show(a)} ÷ ${show(b)}.`,
  };
  return part(ansK, chk, wrong, prompt, order, why, extra);
}

// a x b + c x d: two products, added
function sumProdPart(a, b, c, d, prompt, order, extra = {}) {
  const p1 = mul(a, b);
  const p2 = mul(c, d);
  const ansK = p1 + p2;
  const chk = radd(rmul(ratOf(a), ratOf(b)), rmul(ratOf(c), ratOf(d)));
  const wrong = {
    2: { value: ratOf(ansK * 10), mistake: M(2) },
    3: Number.isInteger(ansK / 10) ? { value: ratOf(ansK / 10), mistake: M(3) } : null,
    4: { value: ratOf(p1 - p2), mistake: M(4) },                                // subtracted the second product
    5: { value: ratOf(mul(a + c, b)), mistake: M(1) },                          // ran the numbers together
  };
  const why = {
    [S(2)]: `You did both products: ${show(a)} x ${show(b)} = ${show(p1)} and ${show(c)} x ${show(d)} = ${show(p2)}.`,
    [S(3)]: `${show(a)} x ${show(b)} = ${show(p1)}, ${show(c)} x ${show(d)} = ${show(p2)}, and ${show(p1)} + ${show(p2)} = ${show(ansK)}.`,
    [S(4)]: `Check: ${show(ansK)} is bigger than ${show(a)} x ${show(b)} alone, as adding should make it.`,
  };
  return part(ansK, chk, wrong, prompt, order, why, extra);
}

// a x b - c, then rounded to sf significant figures at the very end
function roundPart(a, b, c, sf, prompt, order, extra = {}) {
  const prod = mul(a, b);
  const exactK = prod - c;
  const chk = rsub(rmul(ratOf(a), ratOf(b)), ratOf(c));
  if (!equal(chk, ratOf(exactK))) throw new Error(`round part check disagreed for "${prompt}"`);
  const { r, k, step } = roundSf(exactK, sf);
  if (r === exactK) throw new Error(`rounding changed nothing for ${show(exactK)}`);
  const early = roundSf(prod, sf).r - c;                                        // rounded before subtracting
  const fewer = roundSf(exactK, sf - 1).r;                                      // one figure short
  const wrong = {
    1: early !== r ? { value: ratOf(early), mistake: M(3) } : null,
    2: Number.isInteger(r / 10) && r !== 0 ? { value: ratOf(r / 10), mistake: M(3) } : null,
    3: { value: ratOf(r * 10), mistake: M(2) },                                  // the point in the wrong place
    4: { value: ratOf(c - prod), mistake: M(4) },                                // subtracted the wrong way round
    5: { value: ratOf(prod + c), mistake: M(5) },                                // added the last number
    6: fewer !== r ? { value: ratOf(fewer), mistake: M(3) } : null,
  };
  const why = {
    [S(2)]: `You multiplied first: ${show(a)} x ${show(b)} = ${show(prod)}.`,
    [S(3)]: `${show(a)} x ${show(b)} = ${show(prod)}, then ${show(prod)} - ${show(c)} = ${show(exactK)}.`,
    [S(4)]: `${show(a)} x ${show(b)} - ${show(c)} = ${show(exactK)}. Round only at the end: ${show(r)}.`,
  };
  return part(r, ratOf(r), wrong, prompt, order, why, {
    round: { nearest: step / K },
    ...(k >= 0 ? { dp: k } : {}),
    exact: show(exactK),
    ...extra,
  });
}

// a x b - c: multiplied first, then subtracted (no rounding yet)
function prodSubPart(a, b, c, prompt, order, extra = {}) {
  const prod = mul(a, b);
  const ansK = prod - c;
  const chk = rsub(rmul(ratOf(a), ratOf(b)), ratOf(c));
  const wrong = {
    1: { value: ratOf(mul(a - c, b)), mistake: M(1) },                            // worked left to right
    2: { value: ratOf(prod - c * 10), mistake: M(2) },
    3: Number.isInteger(prod / 10) ? { value: ratOf(prod / 10 - c), mistake: M(3) } : null,
    4: { value: ratOf(c - prod), mistake: M(4) },                                 // subtracted the wrong way round
    5: { value: ratOf(prod + c), mistake: M(5) },                                 // added instead of subtracting
  };
  const why = {
    [S(2)]: `You multiplied first: ${show(a)} x ${show(b)} = ${show(prod)}.`,
    [S(3)]: `${show(a)} x ${show(b)} = ${show(prod)}, then ${show(prod)} - ${show(c)} = ${show(ansK)}.`,
    [S(4)]: `Check: ${show(ansK)} + ${show(c)} gives back ${show(a)} x ${show(b)}.`,
  };
  return part(ansK, chk, wrong, prompt, order, why, extra);
}

// Round a value that a previous part already produced (no fresh arithmetic here).
function roundToPart(v, sf, prompt, order, extra = {}) {
  const { r, k, step } = roundSf(v, sf);
  if (r === v) throw new Error(`rounding changed nothing for ${show(v)}`);
  const up = roundSf(v, sf + 1).r;                       // kept one figure too many
  const down = sf > 1 ? roundSf(v, sf - 1).r : null;     // kept one figure too few
  const wrong = {
    1: up !== r ? { value: ratOf(up), mistake: M(3) } : null,
    2: down !== null && down !== r ? { value: ratOf(down), mistake: M(3) } : null,
    3: { value: ratOf(r * 10), mistake: M(2) },          // the point in the wrong place
    4: r !== 0 && Number.isInteger(r / 10) ? { value: ratOf(r / 10), mistake: M(3) } : null,
  };
  const why = {
    [S(4)]: `You rounded ${show(v)} to ${sf} significant figure${sf === 1 ? '' : 's'}: ${show(r)}.`,
  };
  return part(r, ratOf(r), wrong, prompt, order, why, {
    round: { nearest: step / K },
    ...(k >= 0 ? { dp: k } : {}),
    exact: show(v),
    ...extra,
  });
}


// a x b: one product, with the point the only trap
function mulPairPart(a, b, prompt, order, extra = {}) {
  const ansK = mul(a, b);
  const chk = rmul(ratOf(a), ratOf(b));
  const wrong = {
    2: { value: ratOf(ansK * 10), mistake: M(2) },                               // one point lost
    3: Number.isInteger(ansK / 10) ? { value: ratOf(ansK / 10), mistake: M(3) } : null,
    4: { value: ratOf(ansK * 100), mistake: M(2) },                              // both points lost
  };
  const why = {
    [S(2)]: `You multiplied: ${show(a)} x ${show(b)} = ${show(ansK)}.`,
    [S(4)]: b % K === 0
      ? `Check: ${show(ansK)} ÷ ${show(b)} gives back ${show(a)}.`
      : `Check: ${show(b)} is about ${Math.round(b / K)}, and ${show(a)} x ${Math.round(b / K)} = ${show(a * Math.round(b / K))}, close to ${show(ansK)}.`,
  };
  return part(ansK, chk, wrong, prompt, order, why, extra);
}

// x - y: a subtraction, checked by adding the answer back
function subPart(x, y, prompt, order, extra = {}) {
  const ansK = x - y;
  const chk = rsub(ratOf(x), ratOf(y));
  const wrong = {
    1: { value: ratOf(Math.abs(y - x)), mistake: M(4) },                          // took them the wrong way round
    2: { value: ratOf(ansK * 10), mistake: M(2) },
    3: Number.isInteger(ansK / 10) ? { value: ratOf(ansK / 10), mistake: M(3) } : null,
    5: { value: ratOf(x + y), mistake: M(5) },                                    // added instead of subtracting
  };
  const why = {
    [S(3)]: `You subtracted: ${show(x)} - ${show(y)} = ${show(ansK)}.`,
    [S(4)]: `Check: ${show(ansK)} + ${show(y)} = ${show(x)}, so the subtraction is right.`,
  };
  return { ...part(ansK, chk, wrong, prompt, order, why, extra), answer: ratOf(ansK), check: chk };
}

export default {
  nodeId: N,
  displayStyle: 'decimal',
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1), did: 'worked left to right instead of multiplying first', step: S(2), reveals: [N],
      feedback: 'Multiply comes before adding or subtracting. Do the product on its own first.',
    },
    [M(2)]: {
      id: M(2), did: 'forgot the point in the product', step: S(2), reveals: ['DEC-7.03'],
      feedback: 'Count the decimal places in both numbers, then put that many back in the product.',
    },
    [M(3)]: {
      id: M(3), did: 'counted too few decimal places in the product', step: S(2), reveals: ['DEC-7.03'],
      feedback: 'Add the decimal places of the two numbers you multiplied. Every place has to come back.',
    },
    [M(4)]: {
      id: M(4), did: 'subtracted the wrong way round', step: S(3), reveals: [N],
      feedback: 'Start with the first number and take the second one away. Which is which?',
    },
    [M(5)]: {
      id: M(5), did: 'added the product instead of subtracting it', step: S(3), reveals: [N],
      feedback: 'Read the sign in front of the product. Is it + or -?',
    },
  },
  templates: [
    {
      id: `${N}/e-plus-times`, band: 'easy', kind: 'plain', wording: 'Work out two operations',
      sample: (rng) => ({ a: one(rng, 12, 96), b: one(rng, 2, 40), c: whole(rng, 2, 5) }),
      build({ a, b, c }) {
        return {
          wording: 'Work out two operations',
          parts: [addProdPart(a, 1, b, c, `Work out ${show(a)} + ${show(b)} x ${show(c)}.`, [3, 2, 1])],
        };
      },
    },
    {
      id: `${N}/e-minus-times`, band: 'easy', kind: 'plain', wording: 'Subtract a product',
      sample: (rng) => {
        const b = one(rng, 2, 40), c = whole(rng, 2, 4), gap = one(rng, 5, 90);
        return { a: mul(b, c) + gap, b, c };
      },
      build({ a, b, c }) {
        return {
          wording: 'Subtract a product',
          parts: [addProdPart(a, -1, b, c, `Work out ${show(a)} - ${show(b)} x ${show(c)}.`, [1, 5, 3, 2, 4])],
        };
      },
    },
    {
      id: `${N}/e-bracket`, band: 'easy', kind: 'plain', wording: 'Brackets first',
      sample: (rng) => {
        const a = one(rng, 12, 98), c = one(rng, 5, 40), gap = one(rng, 5, 90);
        return { a, b: c + gap, c };
      },
      build({ a, b, c }) {
        return {
          wording: 'Brackets first',
          parts: [bracketPart(a, b, c, `Work out ${show(a)} x (${show(b)} - ${show(c)}).`, [5, 3, 2, 4])],
        };
      },
    },
    {
      id: `${N}/e-change-note`, band: 'easy', kind: 'word', wording: 'Change from a note', context: 'pencil',
      sample: (rng) => {
        const b = rng.int(11, 19) * K, c = rng.int(2, 5) * K;
        const prod = mul(b, c);
        const notes = [50, 100, 200].filter((x) => x * K > prod + 5 * K);
        return { a: notes[rng.int(0, notes.length - 1)] * K, b, c };
      },
      build({ a, b, c }) {
        return {
          wording: 'Change from a note', context: 'pencil',
          stem: `Imagine a pencil costs KSh ${show(b)} and Amina buys ${show(c)} pencils.`,
          parts: [addProdPart(a, -1, b, c, `She pays with a KSh ${show(a)} note. How much change does she get?`, [5, 2, 3, 4])],
        };
      },
    },
    {
      id: `${N}/s-div-product`, band: 'standard', kind: 'plain', wording: 'Divide, then take a product away',
      sample: (rng) => {
        const q = rng.int(12, 40) * K;                 // the quotient is a whole number
        const b = rng.int(2, 9) * 100;                 // dividing by 0.2 .. 0.9
        return { a: (q * b) / K, b, c: one(rng, 2, 20), e: whole(rng, 2, 3) };
      },
      build({ a, b, c, e }) {
        return {
          wording: 'Divide, then take a product away',
          parts: [divPart(a, b, c, e, `Work out ${show(a)} ÷ ${show(b)} - ${show(c)} x ${show(e)}.`, [1, 5, 3, 4, 2])],
        };
      },
    },
    {
      id: `${N}/s-bracket-div`, band: 'standard', kind: 'plain', wording: 'Brackets, then divide',
      sample: (rng) => {
        const q = rng.int(4, 20) * K;
        const c = rng.int(2, 9) * 100;
        const sum = (q * c) / K;
        const a = rng.int(1, sum / 100 - 1) * 100;
        return { a, b: sum - a, c };
      },
      build({ a, b, c }) {
        return {
          wording: 'Brackets, then divide',
          parts: [bracketDivPart(a, b, c, `Work out (${show(a)} + ${show(b)}) ÷ ${show(c)}.`, [1, 2, 3, 4])],
        };
      },
    },
    {
      id: `${N}/s-times-string`, band: 'standard', kind: 'plain', wording: 'Three multiplications',
      sample: (rng) => ({ a: one(rng, 2, 60), b: one(rng, 2, 50), c: whole(rng, 2, 8) }),
      build({ a, b, c }) {
        return {
          wording: 'Three multiplications',
          parts: [timesPart(a, b, c, `Work out ${show(a)} x ${show(b)} x ${show(c)}.`, [2, 3, 5])],
        };
      },
    },
    {
      id: `${N}/s-market`, band: 'standard', kind: 'word', wording: 'Cost of a shopping list', context: 'market',
      sample: (rng) => ({
        p1: rng.int(11, 29) * K, n1: rng.int(2, 5) * K,
        p2: rng.int(5, 13) * K, n2: rng.int(2, 6) * K,
      }),
      build({ p1, n1, p2, n2 }) {
        return {
          wording: 'Cost of a shopping list', context: 'market',
          stem: `Imagine a mango costs KSh ${show(p1)} and an orange costs KSh ${show(p2)}. Zawadi buys ${show(n1)} mangoes and ${show(n2)} oranges.`,
          parts: [sumProdPart(p1, n1, p2, n2, 'Work out how much she spends altogether.', [5, 2, 3, 4])],
        };
      },
    },
    {
      id: `${N}/s-round-sf`, band: 'standard', kind: 'plain', wording: 'Round to 3 significant figures',
      sample: (rng) => {
        const a = two(rng, 105, 985), b = one(rng, 15, 95);
        const prod = mul(a, b);
        const hi = Math.floor((prod - K) / 100);       // keep the answer at least 1
        return { a, b, c: rng.int(5, Math.max(5, hi)) * 100 };
      },
      build({ a, b, c }) {
        return {
          wording: 'Round to 3 significant figures',
          parts: [roundPart(a, b, c, 3, `Work out ${show(a)} x ${show(b)} - ${show(c)}. Give your answer correct to 3 significant figures.`, [1, 6, 4, 5, 2, 3])],
        };
      },
    },
    {
      id: `${N}/x-rice`, band: 'exam', kind: 'word', wording: 'Rice: cost, change, one figure', context: 'rice',
      sample: (rng) => ({ m: one(rng, 15, 45), p: one(rng, 110, 200) }),
      build({ m, p }) {
        const cost = mul(m, p);
        const note = 100 * K;
        return {
          wording: 'Rice: cost, change, one figure', context: 'rice',
          stem: `Imagine rice costs KSh ${show(p)} per kilogram. Amani buys ${show(m)} kg of rice.`,
          parts: [
            mulPairPart(m, p, '(a) Work out the cost of the rice.', [2, 3, 4], { label: '(a)', marks: 1 }),
            subPart(note, cost, '(b) She pays with a KSh 100 note. Use your answer to (a) to find her change.', [5, 2, 3, 1], { label: '(b)', marks: 2 }),
            roundToPart(note - cost, 1, '(c) Write her change correct to 1 significant figure.', [1, 2, 3, 4], { label: '(c)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/x-tap`, band: 'exam', kind: 'word', wording: 'A dripping tap', context: 'tap',
      sample: (rng) => ({ v: rng.int(25, 95) }),                      // 0.025 .. 0.095 litres a minute
      build({ v }) {
        const hour = mul(v, 60 * K);
        return {
          wording: 'A dripping tap', context: 'tap',
          stem: `Imagine a tap drips ${show(v)} litres of water every minute.`,
          parts: [
            mulPairPart(v, 60 * K, '(a) How much water drips away in one hour? Give your answer in litres.', [2, 3, 4], { label: '(a)', marks: 2 }),
            mulPairPart(hour, 24 * K, '(b) Hence work out how much water drips away in one day.', [2, 3, 4], { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/x-market`, band: 'exam', kind: 'word', wording: 'Shopping, then change', context: 'market-exam',
      sample: (rng) => ({
        p1: rng.int(12, 26) * K, n1: rng.int(2, 5) * K,
        p2: rng.int(6, 15) * K, n2: rng.int(2, 6) * K,
      }),
      build({ p1, n1, p2, n2 }) {
        const total = mul(p1, n1) + mul(p2, n2);
        const note = 500 * K;
        return {
          wording: 'Shopping, then change', context: 'market-exam',
          stem: `Imagine tomatoes cost KSh ${show(p1)} each and onions KSh ${show(p2)} each. Otieno buys ${show(n1)} tomatoes and ${show(n2)} onions.`,
          parts: [
            sumProdPart(p1, n1, p2, n2, '(a) Work out the total cost.', [5, 2, 3, 4], { label: '(a)', marks: 2 }),
            subPart(note, total, '(b) He pays with a KSh 500 note. How much change does he get?', [5, 2, 3, 1], { label: '(b)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/x-round`, band: 'exam', kind: 'plain', wording: 'Work out, then round',
      sample: (rng) => {
        const a = two(rng, 105, 985), b = one(rng, 15, 95);
        const prod = mul(a, b);
        const hi = Math.floor((prod - K) / 100);
        return { a, b, c: rng.int(5, Math.max(5, hi)) * 100 };
      },
      build({ a, b, c }) {
        const exactK = mul(a, b) - c;
        return {
          wording: 'Work out, then round',
          parts: [
            prodSubPart(a, b, c, `(a) Work out ${show(a)} x ${show(b)} - ${show(c)}.`, [5, 3, 2, 1], { label: '(a)', marks: 2 }),
            roundToPart(exactK, 3, '(b) Write your answer to part (a) correct to 3 significant figures.', [1, 2, 3, 4], { label: '(b)', marks: 1 }),
          ],
        };
      },
    },
  ],
};

