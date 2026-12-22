// DEC-R.01 Multiply and divide by 10, 100 and 1000 (Grade 6 refresher).
// answer = integer arithmetic in millionths (every value is a whole number of 10^-6);
// check = sliding the point in the written number and reading it back, the way the lesson does it.
// Hand-written like WHL-7.03 (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { rat, parseRat, equal } from '../lib/answers.js';

const N = 'DEC-R.01';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const U = 1e6;                       // one whole unit is a million millionths
const pow10 = (p) => 10 ** p;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function take(answer, cands, n = 3) {
  const out = [];
  for (const c of cands) {
    if (!c) continue;
    if (same(c.value, answer)) continue;
    if (out.some((o) => same(o.value, c.value))) continue;
    out.push(c);
    if (out.length === n) break;
  }
  return out;
}

// millionths -> the shortest way of writing the value: 6700000 -> '6.7', 93000000 -> '93'
function show(v) {
  const neg = v < 0, a = Math.abs(v);
  const ip = Math.floor(a / U);
  const fp = String(a % U).padStart(6, '0').replace(/0+$/, '');
  return (neg ? '-' : '') + (fp ? `${ip}.${fp}` : `${ip}`);
}
const value = (v) => rat(v, U);

// A value with 1 or 2 decimal places: 0.82, 4.07, 6.7, 93.
function sampleVal(rng, { lo = 1, hi = 99, dp = 2, whole = false } = {}) {
  const ip = rng.int(lo, hi);
  if (whole) return ip * U;
  const d = rng.int(1, pow10(dp) - 1);          // never ends in 0, so the point really moves
  return ip * U + d * (U / pow10(dp));
}

// Slide the point in the written number: 6.7 x 100 -> '670', 6.7 / 100 -> '0.067'.
function slide(s, k, dir) {
  const [ip, fp = ''] = s.split('.');
  const digits = ip + fp;
  const at = ip.length + (dir > 0 ? k : -k);
  if (at >= digits.length) return digits + '0'.repeat(at - digits.length);
  if (at <= 0) return `0.${'0'.repeat(-at)}${digits}`;
  return `${digits.slice(0, at)}.${digits.slice(at)}`;
}

// Number-filled why lines. s2 and s3 both say which way this question moved the point.
function shiftWhy(v, k, dir, ans) {
  const places = `${k} place${k === 1 ? '' : 's'}`;
  const gaps = k > (show(v).split('.')[1] ?? '').length; // only then are zeros written when moving right
  const moved = dir > 0
    ? `You moved the point ${places} to the right${gaps ? ', filling the gaps with zeros' : ''}.`
    : `You moved the point ${places} to the left, so the number shrank.`;
  return {
    [S(1)]: `You counted ${k} zero${k === 1 ? '' : 's'} in ${pow10(k)}.`,
    // both move steps get the line: a wrong answer may name either one
    [S(2)]: moved,
    [S(3)]: moved,
    [S(4)]: dir > 0
      ? `You checked it grew: ${show(v)} x ${pow10(k)} is ${show(ans)}, which is bigger.`
      : `You checked it shrank: ${show(v)} ÷ ${pow10(k)} is ${show(ans)}, which is smaller.`,
  };
}

// One part: a value moved k zeros in the direction dir (1 = multiply, -1 = divide).
function shiftPart(v, k, dir, prompt, order, extra = {}) {
  const ansV = dir > 0 ? v * pow10(k) : v / pow10(k);
  const answer = value(ansV);
  const one = dir > 0 ? v * pow10(k - 1) : v / pow10(k - 1);          // one zero too few
  const more = dir > 0 ? v * pow10(k + 1) : v / pow10(k + 1);         // one zero too many
  const back = dir > 0 ? v / pow10(k) : v * pow10(k);                 // the point went the wrong way
  const wrong = {
    1: k === 1 ? null : { value: value(one), mistake: M(1) },         // moved the point one place (with one zero, that is no move: m3)
    2: Number.isInteger(more) ? { value: value(more), mistake: M(2) } : null, // moved it one place too many
    3: { value: value(v), mistake: M(3) },                            // added zeros after the point: no change
    4: Number.isInteger(back) ? { value: value(back), mistake: M(4) } : null, // the wrong way
  };
  // Independent check: write the number, slide the point, read it back as a number.
  const back2 = parseRat(slide(show(v), k, dir));
  if (!back2 || !equal(back2, answer)) throw new Error(`slide check failed for ${show(v)} x 10^${k * dir}`);
  return {
    ...extra,
    prompt,
    answer,
    check: back2,
    why: shiftWhy(v, k, dir, ansV),
    distractors: take(answer, order.map((id) => wrong[id])),
  };
}


export default {
  nodeId: N,
  displayStyle: 'decimal',
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'moved the point one place, as if the power of ten had one zero',
      step: S(1),
      reveals: ['ROOT-place-value-of-4-6-digit-numbers'],
      feedback: 'Count the zeros in the power of ten first, then move the point that many places.',
    },
    [M(2)]: {
      id: M(2),
      did: 'moved the point one place too many',
      step: S(1),
      reveals: ['ROOT-place-value-of-4-6-digit-numbers'],
      feedback: 'Count the zeros again in the number you multiply or divide by. Move one place for each zero.',
    },
    [M(3)]: {
      id: M(3),
      did: 'kept the same number, so the point did not move',
      step: S(2),
      reveals: [N],
      feedback: 'That is the same value. Multiplying must make a number bigger, and dividing must make it smaller.',
    },
    [M(4)]: {
      id: M(4),
      did: 'moved the point the wrong way',
      step: S(2),
      reveals: ['ROOT-decimals-to-hundredths'],
      feedback: 'Multiplying makes the number bigger and dividing makes it smaller. Which way does the point go?',
    },
  },
  templates: [
    {
      id: `${N}/e-times10`, band: 'easy', kind: 'plain', wording: 'Multiply by 10',
      sample: (rng) => ({ v: sampleVal(rng, { dp: 1, lo: 1, hi: 99 }) }),
      build({ v }) {
        return { wording: 'Multiply by 10', parts: [shiftPart(v, 1, 1, `Work out ${show(v)} x 10.`, [1, 3, 4, 2])] };
      },
    },
    {
      id: `${N}/e-times100`, band: 'easy', kind: 'plain', wording: 'Multiply by 100',
      sample: (rng) => ({ v: sampleVal(rng, { dp: 1, lo: 1, hi: 9 }) }),
      build({ v }) {
        return { wording: 'Multiply by 100', parts: [shiftPart(v, 2, 1, `Multiply ${show(v)} by 100.`, [2, 1, 3, 4])] };
      },
    },
    {
      id: `${N}/e-divide10`, band: 'easy', kind: 'plain', wording: 'Divide by 10',
      sample: (rng) => ({ v: sampleVal(rng, { dp: 0, lo: 11, hi: 99 }) }),
      build({ v }) {
        return { wording: 'Divide by 10', parts: [shiftPart(v, 1, -1, `Work out ${show(v)} ÷ 10.`, [3, 4, 1, 2])] };
      },
    },
    {
      id: `${N}/e-gram`, band: 'easy', kind: 'word', wording: 'Change grams to kilograms', context: 'spice',
      sample: (rng) => ({ v: sampleVal(rng, { dp: 0, lo: 11, hi: 99 }) }),
      build({ v }) {
        return {
          wording: 'Change grams to kilograms', context: 'spice',
          stem: `Imagine Achieng has ${show(v)} g of spice.`,
          parts: [shiftPart(v, 3, -1, 'Write the mass in kilograms. (1 kg = 1000 g)', [1, 4, 3, 2])],
        };
      },
    },
    {
      id: `${N}/s-times1000`, band: 'standard', kind: 'plain', wording: 'Multiply by 1000',
      sample: (rng) => ({ v: sampleVal(rng, { dp: 2, lo: 1, hi: 9 }) }),
      build({ v }) {
        return { wording: 'Multiply by 1000', parts: [shiftPart(v, 3, 1, `Find the value of ${show(v)} x 1000.`, [1, 2, 4, 3])] };
      },
    },
    {
      id: `${N}/s-divide100`, band: 'standard', kind: 'plain', wording: 'Divide by 100',
      sample: (rng) => ({ v: sampleVal(rng, { dp: 0, lo: 11, hi: 99 }) }),
      build({ v }) {
        return { wording: 'Divide by 100', parts: [shiftPart(v, 2, -1, `Divide ${show(v)} by 100.`, [2, 3, 4, 1])] };
      },
    },
    {
      id: `${N}/s-divide1000`, band: 'standard', kind: 'plain', wording: 'Divide by 1000',
      sample: (rng) => ({ v: sampleVal(rng, { dp: 0, lo: 21, hi: 99 }) }),
      build({ v }) {
        return { wording: 'Divide by 1000', parts: [shiftPart(v, 3, -1, `Work out ${show(v)} ÷ 1000.`, [4, 1, 2, 3])] };
      },
    },
    {
      id: `${N}/s-cm`, band: 'standard', kind: 'word', wording: 'Change metres to centimetres', context: 'tape',
      sample: (rng) => ({ v: sampleVal(rng, { dp: 2, lo: 1, hi: 9 }) }),
      build({ v }) {
        return {
          wording: 'Change metres to centimetres', context: 'tape',
          stem: `Imagine a tailor's tape shows a length of ${show(v)} m.`,
          parts: [shiftPart(v, 2, 1, 'Write the length in centimetres. (1 m = 100 cm)', [3, 1, 4, 2])],
        };
      },
    },
    {
      id: `${N}/s-km`, band: 'standard', kind: 'word', wording: 'Change kilometres to metres', context: 'road',
      sample: (rng) => ({ v: sampleVal(rng, { dp: 1, lo: 1, hi: 9 }) }),
      build({ v }) {
        return {
          wording: 'Change kilometres to metres', context: 'road',
          stem: `Imagine a new road is ${show(v)} km long.`,
          parts: [shiftPart(v, 3, 1, 'Write the length in metres. (1 km = 1000 m)', [2, 4, 1, 3])],
        };
      },
    },
    {
      id: `${N}/x-pencil`, band: 'exam', kind: 'word', wording: 'Change metres to centimetres', context: 'pencil',
      sample: (rng) => ({ v: sampleVal(rng, { dp: 2, lo: 0, hi: 0 }) }),
      build({ v }) {
        const cm = v * 100;                        // the length of one pencil, in cm (millionths)
        const line = cm * 100;                     // 100 pencils laid end to end
        return {
          wording: 'Change metres to centimetres', context: 'pencil',
          stem: `Imagine one pencil is ${show(v)} m long.`,
          parts: [
            shiftPart(v, 2, 1, '(a) Write the length of one pencil in cm. (1 m = 100 cm)', [1, 3, 4, 2], { label: '(a)', marks: 1 }),
            shiftPart(cm, 2, 1, '(b) A class lays 100 of these pencils end to end. How long is the line in cm?', [2, 1, 4, 3], { label: '(b)', marks: 1 }),
            shiftPart(line, 2, -1, '(c) Hence write the length of the line in metres.', [3, 4, 1, 2], { label: '(c)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/x-flour`, band: 'exam', kind: 'word', wording: 'Change kilograms to grams', context: 'flour',
      sample: (rng) => ({ v: sampleVal(rng, { dp: 1, lo: 1, hi: 9 }) }),
      build({ v }) {
        return {
          wording: 'Change kilograms to grams', context: 'flour',
          stem: `Imagine a bag of maize flour has a mass of ${show(v)} kg.`,
          parts: [
            shiftPart(v, 3, 1, '(a) Write the mass of one bag in grams. (1 kg = 1000 g)', [1, 2, 4, 3], { label: '(a)', marks: 1 }),
            shiftPart(v, 2, 1, '(b) Hence write the mass of 100 bags in kilograms.', [2, 3, 1, 4], { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/x-robot`, band: 'exam', kind: 'word', wording: 'Change metres to centimetres', context: 'robot',
      sample: (rng) => ({ v: sampleVal(rng, { dp: 2, lo: 0, hi: 0 }) }),
      build({ v }) {
        return {
          wording: 'Change metres to centimetres', context: 'robot',
          stem: `Imagine a robot arm moves ${show(v)} m in each step.`,
          parts: [
            shiftPart(v, 2, 1, '(a) Write the distance of one step in cm.', [4, 1, 3, 2], { label: '(a)', marks: 1 }),
            shiftPart(v, 2, 1, '(b) How far does the arm move in 100 steps? Give your answer in metres.', [2, 4, 1, 3], { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
  ],
};
