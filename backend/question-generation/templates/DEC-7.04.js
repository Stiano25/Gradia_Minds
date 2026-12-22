// DEC-7.04 Divide a decimal by a whole number.
// answer = the quotient, chosen first and multiplied by the divisor, so every division here is exact
//          (the point goes straight above the point in the dividend).
// check = the value written as a float and divided, then rounded back to the answer's places.
// Hand-written like WHL-7.03 (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { rat } from '../lib/answers.js';

const N = 'DEC-7.04';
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
const trimDec = (s) => (s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s);
const numText = (n, p) => trimDec(dec(n, p));
const placesWord = (p) => `${p} decimal place${p === 1 ? '' : 's'}`;
const NAMES = ['Chebet', 'Otieno', 'Mwende', 'Wanjiku', 'Kamau', 'Achieng', 'Kiptoo', 'Njeri', 'Amina', 'Zawadi'];
const pick = (rng, list) => list[rng.int(0, list.length - 1)];

// The dividend of k / 10^p divided by f, written with as few places as it needs: 930/100 divided by
// 6 is written 9.3, and the answer 1.55 needs a zero after the last digit.
function dividendOf(k, p, f) {
  let n = k * f;
  let d = p;
  while (d > 0 && n % 10 === 0) {
    n /= 10;
    d -= 1;
  }
  return { n, p: d };
}

// Number-filled why lines for the four steps, worked out from the question's own numbers.
function divWhy(k, p, f) {
  const dv = dividendOf(k, p, f);
  return {
    [S(1)]: dv.p === 0
      ? `You wrote ${dv.n} as ${dv.n}.${'0'.repeat(p)}, then put the point in the answer straight above that point.`
      : `You put the point in the answer straight above the point in ${dec(dv.n, dv.p)}.`,
    [S(2)]: `You divided ${dec(dv.n, dv.p)} by ${f} one digit at a time, bringing down each digit.`,
    [S(3)]: `You divided until the answer had ${placesWord(p)}.`,
    [S(4)]: `You checked ${numText(k, p)} × ${f} = ${dec(dv.n, dv.p)}.`,
  };
}

// ---- the named mistakes of this node, each computed from the question's own numbers ----
function wrongQuotient(k, p, f) {
  const dv = dividendOf(k, p, f);
  const whole = Math.floor(dv.n / pow10(dv.p));
  const frac = dv.n - whole * pow10(dv.p);
  return {
    1: { value: rat(k), mistake: M(1) },                                        // forgot the point
    2: { value: rat(k, pow10(p - 1)), mistake: M(2) },                          // point one place too far right
    3: { value: rat(k, pow10(p + 1)), mistake: M(3) },                          // point one place too far left
    // divided the whole part and the part after the point separately, then joined them again
    4: { value: rat(Math.floor(whole / f) * pow10(dv.p) + (Math.floor(frac / f) % pow10(dv.p)), pow10(dv.p)), mistake: M(4) },
  };
}

// A division part: the dividend, the divisor and the named wrong quotients.
function divPart(k, p, f, prompt, order, extra = {}) {
  const dv = dividendOf(k, p, f);
  const answer = rat(k, pow10(p));
  return {
    ...extra,
    prompt,
    answer,
    check: rat(Math.round((Number(dec(dv.n, dv.p)) / f) * pow10(p)), pow10(p)),
    ...(/^Hence\b/.test(prompt) ? {} : { why: divWhy(k, p, f) }),
    distractors: take(answer, order.map((id) => wrongQuotient(k, p, f)[id])),
  };
}

// A "hence work out N times your answer" part: the same mistakes are carried through.
function scalePart(k, p, f, mult, prompt, extra = {}) {
  const dv = dividendOf(k, p, f);
  const answer = rat(k * mult, pow10(p));
  const wrong = wrongQuotient(k, p, f);
  const scaled = [1, 2, 3, 4].map((id) =>
    wrong[id] ? { value: rat(wrong[id].value.n * mult, wrong[id].value.d), mistake: wrong[id].mistake } : null,
  );
  return {
    ...extra,
    prompt,
    answer,
    check: rat(Math.round((Number(dec(dv.n, dv.p)) / f) * pow10(p) * mult), pow10(p)),
    why: Object.fromEntries([1, 2, 3, 4].map((i) => [S(i), `You multiplied your answer to (a) by ${mult}: ${numText(k, p)} × ${mult} = ${numText(k * mult, p)}.`])),
    distractors: take(answer, scaled),
  };
}

// ---- sampling ----
// The quotient k / 10^p (between 0.1 and 10) and the whole-number divisor f. `needsZero` picks only
// divisions where a zero must be written after the last digit of the dividend to finish.
function sampleDiv(rng, pLo, pHi, fLo, fHi, needsZero = false) {
  for (let i = 0; i < 400; i++) {
    const f = rng.int(fLo, fHi);
    let p = rng.int(pLo, pHi);
    let k = rng.int(pow10(p - 1), pow10(p) * 9 + 9);
    while (p > 0 && k % 10 === 0) {
      k /= 10;
      p -= 1;
    }
    if (p === 0) continue; // a whole-number answer belongs to the whole-number nodes
    const dv = dividendOf(k, p, f);
    if (needsZero && dv.p >= p) continue;
    if (dv.n < f) continue;
    return { k, p, f };
  }
  throw new Error('sampleDiv: no division found');
}

export default {
  displayStyle: 'decimal',
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'divided the digits and forgot the point', step: S(1), reveals: ['DEC-7.01'], feedback: 'Put the point in the answer straight above the point in the number you are dividing. A whole number has its point at the end.' },
    [M(2)]: { id: M(2), did: 'put the point one place too far right', step: S(1), reveals: ['DEC-7.01'], feedback: 'Multiply your answer by the divisor. If it is far too big, the point has moved.' },
    [M(3)]: { id: M(3), did: 'put the point one place too far left', step: S(1), reveals: ['DEC-7.01'], feedback: 'Multiply your answer by the divisor. If it is far too small, the point has moved.' },
    [M(4)]: { id: M(4), did: 'did not carry the remainder on to the next digit', step: S(2), reveals: ['ROOT-long-division'], feedback: 'Do not split the number or stop at a remainder. Bring it down and carry on. Add a point and zeros if you need to.' },
  },
  templates: [
    // ---------------- easy ----------------
    {
      id: `${N}/t-easy-work-out`,
      band: 'easy',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => sampleDiv(rng, 1, 1, 2, 5),
      build({ k, p, f }) {
        const dv = dividendOf(k, p, f);
        return {
          wording: 'Work out',
          parts: [divPart(k, p, f, `Work out ${dec(dv.n, dv.p)} ÷ ${f}.`, [1, 2, 3, 4])],
        };
      },
    },
    {
      id: `${N}/t-easy-divide`,
      band: 'easy',
      kind: 'plain',
      wording: 'Divide',
      sample: (rng) => sampleDiv(rng, 1, 1, 3, 9),
      build({ k, p, f }) {
        const dv = dividendOf(k, p, f);
        return {
          wording: 'Divide',
          parts: [divPart(k, p, f, `Divide ${dec(dv.n, dv.p)} by ${f}.`, [2, 1, 3, 4])],
        };
      },
    },
    {
      id: `${N}/t-easy-calculate`,
      band: 'easy',
      kind: 'plain',
      wording: 'Calculate',
      sample: (rng) => sampleDiv(rng, 1, 2, 2, 4),
      build({ k, p, f }) {
        const dv = dividendOf(k, p, f);
        return {
          wording: 'Calculate',
          parts: [divPart(k, p, f, `Calculate ${dec(dv.n, dv.p)} ÷ ${f}.`, [3, 1, 2, 4])],
        };
      },
    },
    {
      id: `${N}/t-easy-jugs`,
      band: 'easy',
      kind: 'word',
      wording: 'Share equally into jugs',
      sample: (rng) => ({ ...sampleDiv(rng, 1, 1, 3, 8), who: pick(rng, NAMES) }),
      build({ k, p, f, who }) {
        const dv = dividendOf(k, p, f);
        return {
          wording: 'Share equally into jugs',
          context: 'juice',
          stem: `Imagine ${who} pours ${dec(dv.n, dv.p)} litres of juice equally into ${f} jugs.`,
          parts: [divPart(k, p, f, 'How many litres are in each jug?', [1, 3, 2, 4])],
        };
      },
    },
    // ---------------- standard ----------------
    {
      id: `${N}/t-std-two-places`,
      band: 'standard',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => sampleDiv(rng, 2, 2, 2, 6),
      build({ k, p, f }) {
        const dv = dividendOf(k, p, f);
        return {
          wording: 'Work out',
          parts: [divPart(k, p, f, `Work out ${dec(dv.n, dv.p)} ÷ ${f}.`, [1, 2, 3, 4])],
        };
      },
    },
    {
      id: `${N}/t-std-needs-zero`,
      band: 'standard',
      kind: 'plain',
      wording: 'Evaluate',
      sample: (rng) => sampleDiv(rng, 2, 3, 3, 8, true),
      build({ k, p, f }) {
        const dv = dividendOf(k, p, f);
        return {
          wording: 'Evaluate',
          parts: [divPart(k, p, f, `Evaluate ${dec(dv.n, dv.p)} ÷ ${f}.`, [3, 4, 1, 2])],
        };
      },
    },
    {
      id: `${N}/t-std-small-quotient`,
      band: 'standard',
      kind: 'plain',
      wording: 'Find the quotient',
      sample: (rng) => sampleDiv(rng, 2, 2, 4, 9),
      build({ k, p, f }) {
        const dv = dividendOf(k, p, f);
        return {
          wording: 'Find the quotient',
          parts: [divPart(k, p, f, `Find the quotient of ${dec(dv.n, dv.p)} and ${f}.`, [2, 3, 4, 1])],
        };
      },
    },
    {
      id: `${N}/t-std-milk`,
      band: 'standard',
      kind: 'word',
      wording: 'Milk shared among households',
      sample: (rng) => sampleDiv(rng, 2, 2, 3, 7),
      build({ k, p, f }) {
        const dv = dividendOf(k, p, f);
        return {
          wording: 'Milk shared among households',
          context: 'milk',
          stem: `Imagine ${dec(dv.n, dv.p)} litres of milk is shared equally among ${f} households.`,
          parts: [divPart(k, p, f, 'How many litres does each household get?', [1, 2, 3, 4])],
        };
      },
    },
    {
      id: `${N}/t-std-cloth`,
      band: 'standard',
      kind: 'word',
      wording: 'Length of one piece of cloth',
      sample: (rng) => sampleDiv(rng, 2, 2, 4, 8, true),
      build({ k, p, f }) {
        const dv = dividendOf(k, p, f);
        return {
          wording: 'Length of one piece of cloth',
          context: 'cloth',
          stem: `Imagine a cloth ${dec(dv.n, dv.p)} m long is cut into ${f} equal pieces.`,
          parts: [divPart(k, p, f, 'How long is each piece, in metres?', [3, 1, 4, 2])],
        };
      },
    },
    {
      id: `${N}/t-std-days`,
      band: 'standard',
      kind: 'word',
      wording: 'Distance covered each day',
      sample: (rng) => sampleDiv(rng, 1, 2, 3, 9),
      build({ k, p, f }) {
        const dv = dividendOf(k, p, f);
        return {
          wording: 'Distance covered each day',
          context: 'trip',
          stem: `Imagine a driver covers ${dec(dv.n, dv.p)} km in ${f} days, the same each day.`,
          parts: [divPart(k, p, f, 'How many kilometres does the driver cover each day?', [2, 1, 3, 4], { unit: { want: 'km per day', choices: ['km per day', 'days per km', 'days'] } })],
        };
      },
    },
    // ---------------- exam ----------------
    {
      id: `${N}/t-exam-rope`,
      band: 'exam',
      kind: 'word',
      wording: 'Cutting a rope into equal pieces',
      sample: (rng) => sampleDiv(rng, 1, 2, 4, 8),
      build({ k, p, f }) {
        const dv = dividendOf(k, p, f);
        return {
          wording: 'Cutting a rope into equal pieces',
          context: 'rope',
          stem: `Imagine a rope is ${dec(dv.n, dv.p)} m long and is cut into ${f} equal pieces.`,
          parts: [
            divPart(k, p, f, 'Find the length of one piece, in metres.', [1, 2, 3, 4], { label: '(a)', marks: 2 }),
            scalePart(k, p, f, 2, 'Hence, find the total length of 2 pieces.', { label: '(b)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-ten-times`,
      band: 'exam',
      kind: 'plain',
      wording: 'A quotient, then ten times it',
      sample: (rng) => sampleDiv(rng, 2, 2, 3, 9),
      build({ k, p, f }) {
        const dv = dividendOf(k, p, f);
        return {
          wording: 'A quotient, then ten times it',
          stem: `The number is ${dec(dv.n, dv.p)}.`,
          parts: [
            divPart(k, p, f, `Work out ${dec(dv.n, dv.p)} ÷ ${f}.`, [2, 1, 4, 3], { label: '(a)', marks: 2 }),
            scalePart(k, p, f, 10, 'Hence, work out 10 × your answer to (a).', { label: '(b)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-hundred-times`,
      band: 'exam',
      kind: 'plain',
      wording: 'A quotient, then one hundred times it',
      sample: (rng) => sampleDiv(rng, 1, 2, 2, 6),
      build({ k, p, f }) {
        const dv = dividendOf(k, p, f);
        return {
          wording: 'A quotient, then one hundred times it',
          stem: `The number is ${dec(dv.n, dv.p)}.`,
          parts: [
            divPart(k, p, f, `Find the quotient of ${dec(dv.n, dv.p)} and ${f}.`, [4, 3, 1, 2], { label: '(a)', marks: 2 }),
            scalePart(k, p, f, 100, 'Hence, work out 100 × your answer to (a).', { label: '(b)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-sessions`,
      band: 'exam',
      kind: 'word',
      wording: 'Charge per session',
      sample: (rng) => sampleDiv(rng, 2, 2, 3, 8, true),
      build({ k, p, f }) {
        const dv = dividendOf(k, p, f);
        return {
          wording: 'Charge per session',
          context: 'rover',
          stem: `Imagine a rover uses ${dec(dv.n, dv.p)} units of power in ${f} equal sessions.`,
          parts: [
            divPart(k, p, f, 'How many units does it use in one session?', [2, 3, 1, 4], { label: '(a)', marks: 2 }),
            scalePart(k, p, f, 10, 'Hence, find the units used in 10 sessions.', { label: '(b)', marks: 1 }),
          ],
        };
      },
    },
  ],
};
