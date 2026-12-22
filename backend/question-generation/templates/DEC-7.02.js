// DEC-7.02 Multiply a decimal by a whole number.
// answer = ignore the point, multiply the digits, then put the point back (integer arithmetic on n and f).
// check = the split method from the re-teach: multiply the value as a float, then round back to p places.
// Hand-written like WHL-7.03 (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { rat } from '../lib/answers.js';

const N = 'DEC-7.02';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const pow10 = (p) => 10 ** p;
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

// ---- a decimal is { n, p }: the value n / 10^p, written with p places after the point ----
const digitsOf = (n, p) => String(n).padStart(p + 1, '0');
const dec = (n, p) => {
  const s = digitsOf(n, p);
  return p === 0 ? s : `${s.slice(0, s.length - p)}.${s.slice(s.length - p)}`;
};
// 1410 with p = 2 is 14.10, written 14.1
const trimDec = (s) => (s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s);
const numText = (n, p) => trimDec(dec(n, p));
const placesWord = (p) => `${p} decimal place${p === 1 ? '' : 's'}`;
const NAMES = ['Chebet', 'Otieno', 'Mwende', 'Wanjiku', 'Kamau', 'Achieng', 'Kiptoo', 'Njeri', 'Amina', 'Zawadi'];

// The whole part and the part after the point, as integers: 235 with p = 2 is 2 and 35.
const splitOf = (n, p) => ({ whole: Math.floor(n / pow10(p)), frac: n % pow10(p) });
// Number-filled why lines for the four steps, worked out from the question's own numbers.
function productWhy(n, p, f) {
  const prod = n * f;
  const lo = splitOf(n, p).whole; // the decimal lies between lo and lo + 1
  return {
    [S(1)]: `Without the point: ${n} × ${f} = ${prod}.`,
    [S(2)]: `You counted ${placesWord(p)} in ${dec(n, p)}.`,
    [S(3)]: `${n} × ${f} = ${prod}. Then give it ${placesWord(p)}: ${numText(prod, p)}.`,
    [S(4)]: `${dec(n, p)} is between ${lo} and ${lo + 1}, so the answer is between ${lo} × ${f} = ${lo * f} and ${lo + 1} × ${f} = ${(lo + 1) * f}.`,
  };
}

// The product worked out digit by digit without carrying: 235 × 6 becomes 1280, not 1410.
function noCarry(n, p, f) {
  const d = digitsOf(n, p).split('').map(Number);
  let sum = 0;
  for (let i = d.length - 1; i >= 0; i--) {
    const pr = d[i] * f;
    const kept = i === 0 ? pr : pr % 10;
    sum += kept * pow10(d.length - 1 - i);
  }
  return sum;
}

// ---- the named mistakes of this node, each computed from the question's own numbers ----
function wrongProduct(n, p, f) {
  const { whole } = splitOf(n, p);
  const prod = n * f;
  return {
    1: { value: rat(whole * f * pow10(p) + splitOf(n, p).frac, pow10(p)), mistake: M(1) }, // multiplied only the whole part
    2: { value: rat(prod), mistake: M(2) },                                               // forgot to put the point back
    3: { value: rat(prod, pow10(p + 1)), mistake: M(3) },                                 // point one place too far left
    4: { value: rat(noCarry(n, p, f), pow10(p)), mistake: M(4) },                          // forgot to carry
  };
}

// A product part: the decimal times the whole number, with the named wrong values.
function prodPart(n, p, f, prompt, order, extra = {}) {
  const answer = rat(n * f, pow10(p));
  return {
    ...extra,
    prompt,
    answer,
    check: rat(Math.round(Number(dec(n, p)) * f * pow10(p)), pow10(p)),
    ...(/^Hence\b/.test(prompt) ? {} : { why: productWhy(n, p, f) }),
    distractors: take(answer, order.map((id) => wrongProduct(n, p, f)[id])),
  };
}

// A "hence work out N times your answer" part: the same mistakes are carried through.
function scalePart(n, p, f, mult, prompt, extra = {}) {
  const answer = rat(n * f * mult, pow10(p));
  const wrong = wrongProduct(n, p, f);
  const scaled = [1, 2, 3, 4].map((id) =>
    wrong[id] ? { value: rat(wrong[id].value.n * mult, wrong[id].value.d), mistake: wrong[id].mistake } : null,
  );
  const line = `You multiplied your answer to (a) by ${mult}: ${numText(n * f, p)} × ${mult} = ${numText(n * f * mult, p)}.`;
  return {
    ...extra,
    prompt,
    answer,
    why: Object.fromEntries([1, 2, 3, 4].map((i) => [S(i), line])),
    check: rat(Math.round(Number(dec(n, p)) * f * mult * pow10(p)), pow10(p)),
    distractors: take(answer, scaled),
  };
}

// ---- sampling ----
// A decimal with p places (first and last digit after the point not 0) and a whole number f.
function sampleProd(rng, pLo, pHi, fLo, fHi) {
  const p = rng.int(pLo, pHi);
  const whole = rng.int(1, 9);
  const frac = [rng.int(1, 9)];
  for (let j = 1; j < p; j++) frac.push(rng.int(0, 9));
  if (frac[p - 1] === 0) frac[p - 1] = rng.int(1, 9);
  return { n: Number(`${whole}${frac.join('')}`), p, f: rng.int(fLo, fHi) };
}

const pick = (rng, list) => list[rng.int(0, list.length - 1)];

export default {
  displayStyle: 'decimal',
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'multiplied the whole part only and kept the rest', step: S(1), reveals: ['DEC-7.01'], feedback: 'The part after the point is multiplied too. Count it as well as the whole part.' },
    [M(2)]: { id: M(2), did: 'forgot to put the point back', step: S(3), reveals: ['DEC-7.01'], feedback: 'A decimal times a whole number keeps the same number of places. Put the point back.' },
    [M(3)]: { id: M(3), did: 'put the point one place too far left', step: S(2), reveals: ['DEC-7.01'], feedback: 'Count the places in the number you are multiplying. The answer needs the same number.' },
    [M(4)]: { id: M(4), did: 'forgot to carry', step: S(1), reveals: ['WHL-7.04'], feedback: 'Recheck the digit multiplication and carry the tens into the next column.' },
  },
  templates: [
    // ---------------- easy ----------------
    {
      id: `${N}/t-easy-work-out`,
      band: 'easy',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => sampleProd(rng, 1, 1, 2, 6),
      build({ n, p, f }) {
        return {
          wording: 'Work out',
          parts: [prodPart(n, p, f, `Work out ${dec(n, p)} × ${f}.`, [2, 3, 1, 4])],
        };
      },
    },
    {
      id: `${N}/t-easy-calculate`,
      band: 'easy',
      kind: 'plain',
      wording: 'Calculate',
      sample: (rng) => ({ ...sampleProd(rng, 1, 1, 2, 9), f: rng.int(3, 9) }),
      build({ n, p, f }) {
        return {
          wording: 'Calculate',
          parts: [prodPart(n, p, f, `Calculate ${f} × ${dec(n, p)}.`, [3, 1, 2, 4])],
        };
      },
    },
    {
      id: `${N}/t-easy-product-of`,
      band: 'easy',
      kind: 'plain',
      wording: 'Find the product',
      sample: (rng) => sampleProd(rng, 1, 2, 2, 5),
      build({ n, p, f }) {
        return {
          wording: 'Find the product',
          parts: [prodPart(n, p, f, `Find the product of ${dec(n, p)} and ${f}.`, [1, 3, 2, 4])],
        };
      },
    },
    {
      id: `${N}/t-easy-litres`,
      band: 'easy',
      kind: 'word',
      wording: 'How many litres altogether',
      sample: (rng) => ({ ...sampleProd(rng, 2, 2, 2, 8), who: pick(rng, NAMES) }),
      build({ n, p, f, who }) {
        return {
          wording: 'How many litres altogether',
          context: 'bottle',
          stem: `Imagine a bottle holds ${dec(n, p)} litres. ${who} buys ${f} bottles.`,
          parts: [prodPart(n, p, f, 'How many litres are in the bottles altogether?', [1, 2, 3, 4])],
        };
      },
    },
    // ---------------- standard ----------------
    {
      id: `${N}/t-std-two-places`,
      band: 'standard',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => sampleProd(rng, 2, 2, 3, 9),
      build({ n, p, f }) {
        return {
          wording: 'Work out',
          parts: [prodPart(n, p, f, `Work out ${dec(n, p)} × ${f}.`, [2, 4, 1, 3])],
        };
      },
    },
    {
      id: `${N}/t-std-evaluate`,
      band: 'standard',
      kind: 'plain',
      wording: 'Evaluate',
      sample: (rng) => sampleProd(rng, 2, 3, 4, 9),
      build({ n, p, f }) {
        return {
          wording: 'Evaluate',
          parts: [prodPart(n, p, f, `Evaluate ${f} lots of ${dec(n, p)}.`, [3, 2, 4, 1])],
        };
      },
    },
    {
      id: `${N}/t-std-car`,
      band: 'standard',
      kind: 'word',
      wording: 'Fuel used over several trips',
      sample: (rng) => sampleProd(rng, 1, 2, 3, 8),
      build({ n, p, f }) {
        return {
          wording: 'Fuel used over several trips',
          context: 'car',
          stem: `Imagine a car uses ${dec(n, p)} litres of fuel for every 100 km.`,
          parts: [prodPart(n, p, f, `How many litres does it use in ${f} trips of 100 km?`, [1, 3, 2, 4])],
        };
      },
    },
    {
      id: `${N}/t-std-maize`,
      band: 'standard',
      kind: 'word',
      wording: 'Mass of several bags',
      sample: (rng) => sampleProd(rng, 2, 2, 3, 7),
      build({ n, p, f }) {
        return {
          wording: 'Mass of several bags',
          context: 'maize',
          stem: `Imagine one bag of maize weighs ${dec(n, p)} kg.`,
          parts: [prodPart(n, p, f, `What is the total mass of ${f} such bags, in kg?`, [2, 1, 3, 4])],
        };
      },
    },
    {
      id: `${N}/t-std-drone`,
      band: 'standard',
      kind: 'word',
      wording: 'Range gained by a drone',
      sample: (rng) => sampleProd(rng, 2, 2, 3, 6),
      build({ n, p, f }) {
        return {
          wording: 'Range gained by a drone',
          context: 'drone',
          stem: `Imagine a solar drone gains ${dec(n, p)} km of range for each hour of charge.`,
          parts: [prodPart(n, p, f, `How much range does it gain in ${f} hours?`, [3, 4, 1, 2])],
        };
      },
    },
    // ---------------- exam ----------------
    {
      id: `${N}/t-exam-ribbon`,
      band: 'exam',
      kind: 'word',
      wording: 'Lengths of ribbon',
      sample: (rng) => ({ ...sampleProd(rng, 2, 2, 3, 8), who: pick(rng, NAMES) }),
      build({ n, p, f, who }) {
        return {
          wording: 'Lengths of ribbon',
          context: 'ribbon',
          stem: `Imagine a ribbon is ${dec(n, p)} m long. ${who} has ${f} such ribbons.`,
          parts: [
            prodPart(n, p, f, 'Work out the total length of the ribbons, in metres.', [1, 2, 4, 3], { label: '(a)', marks: 2 }),
            scalePart(n, p, f, 10, 'Hence, find the total length of 10 times as many ribbons.', { label: '(b)', marks: 1 }),
            scalePart(n, p, f, 2, 'Hence, find the total length of twice as many ribbons as in (a).', { label: '(c)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-ten-times`,
      band: 'exam',
      kind: 'plain',
      wording: 'A product, then ten times it',
      sample: (rng) => sampleProd(rng, 2, 2, 3, 9),
      build({ n, p, f }) {
        return {
          wording: 'A product, then ten times it',
          stem: `The decimal is ${dec(n, p)}.`,
          parts: [
            prodPart(n, p, f, `Work out ${dec(n, p)} × ${f}.`, [2, 1, 3, 4], { label: '(a)', marks: 2 }),
            scalePart(n, p, f, 10, 'Hence, work out 10 × your answer to (a).', { label: '(b)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-hundred-times`,
      band: 'exam',
      kind: 'plain',
      wording: 'A product, then one hundred times it',
      sample: (rng) => sampleProd(rng, 1, 2, 2, 7),
      build({ n, p, f }) {
        return {
          wording: 'A product, then one hundred times it',
          stem: `The decimal is ${dec(n, p)}.`,
          parts: [
            prodPart(n, p, f, `Find the product of ${f} and ${dec(n, p)}.`, [3, 4, 1, 2], { label: '(a)', marks: 2 }),
            scalePart(n, p, f, 100, 'Hence, work out 100 × your answer to (a).', { label: '(b)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-cows`,
      band: 'exam',
      kind: 'word',
      wording: 'Milk from a herd',
      sample: (rng) => sampleProd(rng, 1, 2, 3, 9),
      build({ n, p, f }) {
        return {
          wording: 'Milk from a herd',
          context: 'cow',
          stem: `Imagine one cow gives ${dec(n, p)} litres of milk in a day. A farmer has ${f} cows.`,
          parts: [
            prodPart(n, p, f, 'Work out the litres of milk from the herd in one day.', [1, 2, 3, 4], { label: '(a)', marks: 2 }),
            scalePart(n, p, f, 10, 'Hence, find the litres from 10 times as many cows.', { label: '(b)', marks: 1 }),
          ],
        };
      },
    },
  ],
};
