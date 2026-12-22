// DEC-8.06 Write numbers in standard form, and back to an ordinary number.
// answer = text like "5.2 x 10^-4" (the lesson's typing rule), or a decimal for "write it as an ordinary number".
// Every wrong answer is worked out from the question's own digits, so it matches the lesson's mistake map.
// Hand-written like WHL-7.03 (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { rat, text } from '../lib/answers.js';

const N = 'DEC-8.06';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const pow10 = (p) => (p >= 0 ? 10 ** p : Number(`1e${p}`)); // 10 ** -4 is 0.00009999999999999999 on some engines
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function take(answer, cands, n = 3) {
  const out = [];
  for (const c of cands) {
    if (!c || same(c.value, answer)) continue;
    if (out.some((o) => same(o.value, c.value))) continue;
    out.push(c);
    if (out.length === n) break;
  }
  return out;
}

// ---- one value, written as { n, p }: the number n / 10^p (n has no trailing zeros when p > 0) ----
function fill(n, p) {
  let x = n, q = p;
  while (q > 0 && x % 10 === 0) { x /= 10; q -= 1; }
  return { n: x, p: q };
}
// 3200000 -> n 3200000, p 0 ; 0.00052 -> n 52, p 5 ; 2.5 -> n 25, p 1
const plain = (n, p) => {
  const s = String(n);
  if (p === 0) return s;
  return p >= s.length ? `0.${'0'.repeat(p - s.length)}${s}` : `${s.slice(0, s.length - p)}.${s.slice(s.length - p)}`;
};

// The standard-form pieces of n / 10^p: mantissa, power e, and the text "m x 10^e".
function sf(n0, p0) {
  const { n, p } = fill(n0, p0);
  const s = String(n);
  const e = s.length - 1 - p;
  const raw = s.length > 1 ? `${s[0]}.${s.slice(1)}` : s;
  const mant = raw.replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
  return { n, p, e, mant, num: plain(n, p) };
}
const sfText = (mant, e) => `${mant} x 10^${e}`;

// The value m x 10^e as a plain rational (for "write it as an ordinary number" parts).
function ordValue(mant, e) {
  const [i, f = ''] = mant.split('.');
  const digits = Number(i + f);
  const shift = e - f.length;
  return shift >= 0 ? rat(digits * pow10(shift)) : rat(digits, pow10(-shift));
}

// Moving the point in the mantissa instead of the power.
const shiftRight = (m) => {
  const [i, f = ''] = m.split('.');
  return f.length ? `${i}${f[0]}${f.length > 1 ? `.${f.slice(1)}` : ''}` : `${i}0`;
};
const shiftLeft = (m) => (m.includes('.') ? `0.${m.replace('.', '')}` : `0.${m}`);

const NAMES = ['Baraka', 'Chebet', 'Otieno', 'Mwende', 'Wanjiku', 'Achieng', 'Kiptoo', 'Njeri', 'Amina', 'Zawadi'];
const pick = (rng, list) => list[rng.int(0, list.length - 1)];

// ---- number-filled why lines ----
function whySf(mant, E, num) {
  const places = Math.abs(E);
  return {
    [S(1)]: `You put the point after the first digit that is not zero: ${mant}.`,
    [S(2)]: E === 0 ? 'The point did not need to move at all.' : `You counted ${places} place${places === 1 ? '' : 's'} to just after that digit.`,
    [S(3)]: E === 0 ? 'The number is already between 1 and 10, so the power is 0.'
      : E < 0 ? `The number ${num} is below 1, so the power is negative.`
        : `The number ${num} is 10 or more, so the power is positive.`,
    [S(4)]: `You wrote ${mant}, then x 10, then the power ${E}.`,
  };
}
function whyBack(mant, e, ansText) {
  const places = Math.abs(e);
  return {
    [S(1)]: `You started with ${mant} and moved its point.`,
    [S(2)]: e === 0 ? 'The point did not move: the power is 0.' : `You moved the point ${places} place${places === 1 ? '' : 's'} to the ${e > 0 ? 'right' : 'left'}.`,
    [S(3)]: e < 0 ? 'A negative power moves the point left, so the answer is below 1.' : 'A positive power moves the point right, so the answer is bigger.',
    [S(4)]: `You wrote the digits without the power: ${ansText}.`,
  };
}

// Text answers round-trip through their own digits, so the check is a real re-read of the answer.
function checkText(s) {
  const m = /^(\d+(?:\.\d+)?) x 10\^(-?\d+)$/.exec(s);
  if (!m) throw new Error(`bad standard form "${s}"`);
  return text(`${m[1]} x 10^${Number(m[2])}`);
}

// ---- parts ----
// k shifts the power (0 for a plain conversion, 3 for "x 1000", ...).
function sfPart(n0, p0, k, prompt, order, extra = {}) {
  const { e, mant, num } = sf(n0, p0);
  const E = e + k;
  const s = sfText(mant, E);
  const answer = text(s);
  const wrong = {};
  if (E !== 0) wrong[1] = { value: text(sfText(mant, -E)), mistake: M(1) };        // wrong sign on the power
  wrong[2] = { value: text(sfText(mant, E + 1)), mistake: M(2) };                    // one place too many (counted the zeros)
  wrong[3] = { value: text(sfText(mant, E - 1)), mistake: M(3) };                    // one place too few (counted every digit)
  wrong[4] = { value: text(sfText(shiftRight(mant), E - 1)), mistake: M(4) };        // first number 10 or more
  wrong[5] = { value: text(sfText(shiftLeft(mant), E + 1)), mistake: M(5) };         // first number below 1
  return {
    ...extra,
    prompt,
    answer,
    check: checkText(s),
    ...(/^\(/.test(prompt) ? {} : { why: whySf(mant, E, num) }),
    distractors: take(answer, order.map((id) => wrong[id])),
  };
}

// "Write 5.2 x 10^-4 as an ordinary number."
function backPart(mant, e, prompt, order, extra = {}) {
  const answer = ordValue(mant, e);
  const wrong = {};
  if (e !== 0) wrong[1] = { value: ordValue(mant, -e), mistake: M(1) };
  wrong[2] = { value: ordValue(mant, e + 1), mistake: M(2) };
  wrong[3] = { value: ordValue(mant, e - 1), mistake: M(3) };
  // the check lays the mantissa's digits out from scratch with whole numbers, a different route from ordValue
  const [i, f = ''] = mant.split('.');
  const digits = BigInt(i + f);
  const shift = e - f.length;
  const check = shift >= 0 ? rat(Number(digits * 10n ** BigInt(shift))) : rat(Number(digits), pow10(-shift));
  return {
    ...extra,
    prompt,
    answer,
    check,
    ...(/^\(/.test(prompt) ? {} : { why: whyBack(mant, e, Number((Number(mant) * pow10(e)).toPrecision(12)).toFixed(12).replace(/\.?0+$/, '')) }),
    distractors: take(answer, order.map((id) => wrong[id])),
  };
}

// "Write the amount in millions": divide by 10^6 and keep a decimal (47500000 -> 47.5).
function millionsPart(n0, p0, prompt, order, extra = {}) {
  const { n, p } = fill(n0, p0);
  const answer = rat(n, pow10(p + 6));
  // Only the point-placing mistakes fit a "millions" question; the others are about powers and zeros.
  const wrong = {
    4: { value: rat(n, pow10(p + 5)), mistake: M(4) },    // point one place too far right
    5: { value: rat(n, pow10(p + 7)), mistake: M(5) },    // point one place too far left
  };
  const shown = Number((n / pow10(p + 6)).toFixed(6));
  return {
    ...extra,
    prompt,
    answer,
    check: rat(Math.round(shown * 1e6), 1e6),
    why: {
      [S(1)]: 'You need millions, not standard form. A million is 1 followed by 6 zeros.',
      [S(2)]: 'A million is 10^6, so the point moves 6 places to the left.',
      [S(3)]: 'You divided by a million, so the number of millions is smaller than the amount.',
      [S(4)]: `You moved the point 6 places to the left: ${shown} million.`,
    },
    distractors: take(answer, order.map((id) => wrong[id])),
  };
}

// ---- sampling ----
// A number whose standard form is head x 10^e, with a head of `digits` digits that does not end in 0.
// Small numbers come out like 0.000931 (e negative), big ones like 560000 (e positive).
function numAt(rng, { lo, hi, digits = 2 }) {
  for (let i = 0; i < 400; i++) {
    const head = rng.int(10 ** (digits - 1), 10 ** digits - 1);
    if (head % 10 === 0) continue;
    const e = rng.int(lo, hi);
    const shift = e - (digits - 1);
    return shift >= 0 ? { n: head * pow10(shift), p: 0 } : { n: head, p: -shift };
  }
  throw new Error('numAt: no number found');
}
// A small number with leading zeros: 0.0000093 up to 0.0049.
const sampleSmall = (rng) => numAt(rng, { lo: -6, hi: -3, digits: rng.int(0, 1) ? 2 : 3 });
// A big number: 1100 up to 909000000.
const sampleBig = (rng, lo = 3, hi = 8) => numAt(rng, { lo, hi, digits: rng.int(0, 1) ? 2 : 3 });

export default {
  displayStyle: 'decimal',
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'kept the first number but used the wrong sign on the power', step: S(3), reveals: [N], feedback: 'Check the sign of the power. Numbers below one need a negative power. Big numbers need a positive power.' },
    [M(2)]: { id: M(2), did: 'counted the zeros after the point instead of the places the point moves', step: S(2), reveals: ['DEC-R.01'], feedback: 'Count the places the point moves to get just after the first digit that is not zero, not the zeros.' },
    [M(3)]: { id: M(3), did: 'counted every digit after the point', step: S(2), reveals: ['DEC-R.01'], feedback: 'Count from the point to just after the first digit that is not zero. The digits after it do not count.' },
    [M(4)]: { id: M(4), did: 'put the point too far to the right', step: S(1), reveals: [N], feedback: 'Check where the point goes. In standard form the first number is at least 1 and less than 10. For millions, move 6 places.' },
    [M(5)]: { id: M(5), did: 'put the point too far to the left', step: S(1), reveals: ['DEC-8.05'], feedback: 'Check where the point goes. In standard form the first number cannot be less than 1. For millions, move 6 places.' },
  },
  templates: [
    {
      id: 'e-small-sf', band: 'easy', kind: 'plain', context: 'thin-gap',
      wording: 'Write ... in standard form',
      sample(rng) { return sampleSmall(rng); },
      build(p) {
        return { parts: [sfPart(p.n, p.p, 0, `Write ${sf(p.n, p.p).num} in standard form.`, [1, 4, 5, 2, 3])] };
      },
    },
    {
      id: 'e-big-sf', band: 'easy', kind: 'plain', context: 'big-count',
      wording: 'Write ... in standard form',
      sample(rng) { return sampleBig(rng); },
      build(p) {
        return { parts: [sfPart(p.n, p.p, 0, `Write ${sf(p.n, p.p).num} in standard form.`, [4, 1, 5, 2, 3])] };
      },
    },
    {
      id: 'e-ord-big', band: 'easy', kind: 'plain', context: 'back-to-big',
      wording: 'Write ... as an ordinary number',
      sample(rng) { return sampleBig(rng); },
      build(p) {
        const s = sf(p.n, p.p);
        return { parts: [backPart(s.mant, s.e, `Write ${sfText(s.mant, s.e)} as an ordinary number.`, [3, 1, 2])] };
      },
    },
    {
      id: 'e-word-thin', band: 'easy', kind: 'word', context: 'paper',
      wording: 'Write a thickness in standard form',
      sample(rng) { return sampleSmall(rng); },
      build(p) {
        const s = sf(p.n, p.p);
        return {
          stem: `Imagine one sheet of paper is ${s.num} m thick.`,
          parts: [sfPart(p.n, p.p, 0, 'Write the thickness of one sheet in standard form.', [1, 4, 2, 5, 3])],
        };
      },
    },
    {
      id: 's-express-small', band: 'standard', kind: 'plain', context: 'express',
      wording: 'Express as a number in standard form',
      sample(rng) { return sampleSmall(rng); },
      build(p) {
        return { parts: [sfPart(p.n, p.p, 0, `Express ${sf(p.n, p.p).num} as a number in standard form.`, [5, 1, 4, 2, 3])] };
      },
    },
    {
      id: 's-form-an', band: 'standard', kind: 'plain', context: 'form-a',
      wording: 'Give ... in the form a x 10^n',
      sample(rng) { return sampleBig(rng); },
      build(p) {
        return { parts: [sfPart(p.n, p.p, 0, `Give ${sf(p.n, p.p).num} in the form a x 10^n.`, [4, 5, 1, 3, 2])] };
      },
    },
    {
      id: 's-ord-small', band: 'standard', kind: 'plain', context: 'back-to-small',
      wording: 'Write ... as an ordinary number',
      sample(rng) { return sampleSmall(rng); },
      build(p) {
        const s = sf(p.n, p.p);
        return { parts: [backPart(s.mant, s.e, `Write ${sfText(s.mant, s.e)} as an ordinary number.`, [3, 1, 2])] };
      },
    },
    {
      id: 's-word-cell', band: 'standard', kind: 'word', context: 'blood-cell',
      wording: 'Write a width in standard form',
      sample(rng) { const s = numAt(rng, { lo: -6, hi: -5 }); return { n: s.n, p: s.p, who: pick(rng, NAMES) }; },
      build(p) {
        const s = sf(p.n, p.p);
        return {
          stem: `Imagine ${p.who} reads that a red blood cell is about ${s.num} m across.`,
          parts: [sfPart(p.n, p.p, 0, 'Write this width in standard form.', [1, 4, 5, 2, 3])],
        };
      },
    },
    {
      id: 's-fix', band: 'standard', kind: 'plain', context: 'fix-student',
      wording: 'Rewrite a wrong standard form',
      sample(rng) { const s = sampleSmall(rng); return { n: s.n, p: s.p, who: pick(rng, NAMES) }; },
      build(p) {
        const s = sf(p.n, p.p);
        return {
          stem: `Imagine ${p.who} wrote ${shiftRight(s.mant)} x 10^${s.e - 1}.`,
          parts: [sfPart(p.n, p.p, 0, 'Rewrite the same number in correct standard form.', [4, 1, 5, 2, 3])],
        };
      },
    },
    {
      id: 'x-paper-stack', band: 'exam', kind: 'word', context: 'paper-stack',
      wording: 'Standard form through a paper stack',
      sample(rng) {
        for (let i = 0; i < 400; i++) {
          const thin = numAt(rng, { lo: -5, hi: -4 });
          const head = rng.int(11, 99);
          const cn = head * pow10(rng.int(2, 3));
          const a = sf(thin.n, thin.p), b = sf(cn, 0);
          // keep the product away from a power of 0, which schools never write
          if (sf(a.n * b.n, a.p + b.p).e === 0) continue;
          return { tn: thin.n, tp: thin.p, cn, cp: 0 };
        }
        throw new Error('paper stack: no numbers found');
      },
      build(p) {
        const a = sf(p.tn, p.tp);
        const b = sf(p.cn, p.cp);
        const prod = { n: a.n * b.n, p: a.p + b.p };
        // the two mantissas multiplied together, handed over so the work left is the powers of ten
        const mProd = Number((Number(a.mant) * Number(b.mant)).toFixed(4));
        return {
          stem: `Imagine one sheet of paper is ${a.num} m thick. A stack is made from ${b.num} sheets.`,
          parts: [
            sfPart(p.tn, p.tp, 0, '(a) Write the thickness of one sheet in standard form.', [1, 4, 5, 2, 3], { marks: 1 }),
            sfPart(p.cn, p.cp, 0, '(b) Write the number of sheets in standard form.', [4, 1, 5, 2, 3], { marks: 1 }),
            sfPart(prod.n, prod.p, 0, `(c) Work out the height of the stack in metres, in standard form. (You may use ${a.mant} x ${b.mant} = ${mProd}.)`, [1, 2, 4, 5, 3], { marks: 2 }),
          ],
        };
      },
    },
    {
      id: 'x-times-1000', band: 'exam', kind: 'plain', context: 'times-1000',
      wording: 'Standard form, then x 1000',
      sample(rng) { return sampleSmall(rng); },
      build(p) {
        const s = sf(p.n, p.p);
        return {
          parts: [
            sfPart(p.n, p.p, 0, `(a) Write ${s.num} in standard form.`, [1, 4, 5, 2, 3], { marks: 1 }),
            sfPart(p.n, p.p, 3, `(b) Hence, write ${s.num} x 1000 in standard form.`, [2, 3, 4, 5, 1], { marks: 1 }),
          ],
        };
      },
    },
    {
      id: 'x-fund', band: 'exam', kind: 'word', context: 'school-fund',
      wording: 'Standard form and millions',
      sample(rng) { const s = sampleBig(rng, 6, 8); return { n: s.n, p: s.p, who: pick(rng, NAMES) }; },
      build(p) {
        const s = sf(p.n, p.p);
        return {
          stem: `Imagine ${p.who} reads that a school fund raised ${s.num} shillings.`,
          parts: [
            sfPart(p.n, p.p, 0, '(a) Write the amount in standard form.', [1, 4, 5, 2, 3], { marks: 1 }),
            millionsPart(s.n, s.p, '(b) Write the amount in millions of shillings.', [4, 5, 2, 1, 3], { marks: 1, unit: { want: 'millions of shillings', choices: ['shillings', 'millions of shillings', 'thousands of shillings'] } }),
          ],
        };
      },
    },
    {
      id: 'x-chip', band: 'exam', kind: 'word', context: 'micro-chip',
      wording: 'Standard form of a tiny width',
      sample(rng) {
        const mant = pick(rng, ['2', '4', '5', '8']);
        const e = -(rng.int(4, 9));
        return { n: Number(mant), p: -e, e };
      },
      build(p) {
        const s = sf(p.n, p.p);
        const E = s.e + 3;
        return {
          stem: 'Imagine one switch inside a phone chip is a rectangle.',
          parts: [
            sfPart(p.n, p.p, 0, `(a) The width of one switch is ${s.num} m. Write this width in standard form.`, [1, 4, 5, 2, 3], { marks: 1 }),
            sfPart(p.n, p.p, 3, '(b) Hence, work out the width of 1000 of these switches placed side by side. Give your answer in standard form.', [2, 3, 1, 4, 5], { marks: 1 }),
            backPart(s.mant, E, '(c) Write your answer to part (b) as an ordinary number.', [3, 1, 2], { marks: 1 }),
          ],
        };
      },
    },
  ],
};

