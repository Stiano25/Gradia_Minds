// DEC-7.05 Divide a decimal by a decimal.
// answer = dividend ÷ divisor, built backwards from a chosen whole-number answer K / 10^pq, so that
//          moving the point right in BOTH numbers gives the exact shifted division of 7.04.
// check = the two written values as floats, divided, then rounded back to the answer's places.
// Hand-written like WHL-7.03 (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { rat } from '../lib/answers.js';

const N = 'DEC-7.05';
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

// Written with as few places as it needs: 720 with 2 places is 7.2, 150 with 2 places is 1.5.
function strip(n, p) {
  let k = n;
  let d = p;
  while (d > 0 && k % 10 === 0) {
    k /= 10;
    d -= 1;
  }
  return { n: k, p: d };
}

// A question: the divisor B / 10^pb, the dividend A / 10^pa built from the answer K / 10^pq, the
// dividend written after both points move right (A / 10^pq) and the divisor after the move (B).
function makeQ({ B, pb, K, pq }) {
  const pa = pb + pq;
  const A = B * K;
  return {
    B,
    pb,
    pq,
    K,
    answer: rat(K, pow10(pq)),
    dividend: strip(A, pa),
    divisor: { n: B, p: pb },
    shifted: strip(A, pq),
  };
}

// Number-filled why lines for the four steps, worked out from the question's own numbers.
function whyOf(q) {
  const dv = q.dividend;
  const sv = q.shifted;
  const dvs = q.divisor;
  return {
    [S(1)]: `You counted the ${placesWord(dvs.p)} in ${dec(dvs.n, dvs.p)} first.`,
    [S(2)]: `You moved the point ${dvs.p} place${dvs.p === 1 ? '' : 's'} right: ${dec(dv.n, dv.p)} ÷ ${dec(dvs.n, dvs.p)} became ${dec(sv.n, sv.p)} ÷ ${dvs.n}.`,
    [S(3)]: `You divided ${dec(sv.n, sv.p)} by ${dvs.n} one digit at a time.`,
    [S(4)]: `You checked the answer is bigger than ${dec(dv.n, dv.p)}, because ${dec(dvs.n, dvs.p)} is less than 1.`,
  };
}

// ---- the named mistakes of this node, each computed from the question's own numbers ----
function wrongQuotient(q) {
  const pa = q.pb + q.pq;
  return {
    1: { value: rat(q.K, pow10(pa)), mistake: M(1) },                       // moved the point in the divisor only
    2: { value: rat(q.K, pow10(pa - 1)), mistake: M(2) },                    // moved two places below, one above
    3: { value: rat(q.K, pow10(pa + 1)), mistake: M(3) },                    // moved the point left instead of right
    4: { value: rat(q.B * q.B * q.K, pow10(pa + q.pb)), mistake: M(4) },     // multiplied instead of dividing
  };
}

// The independent check: the two written numbers as floats, divided, then rounded to six places and
// normalised (a "hence" part multiplies the result by num/den first).
const byFloat = (value) => rat(Math.round(value * 1e6), 1e6);

// A division part: the two written numbers and the named wrong answers.
function divPart(q, prompt, order, extra = {}) {
  const dv = q.dividend;
  const dvs = q.divisor;
  return {
    ...extra,
    prompt,
    answer: q.answer,
    check: byFloat(Number(dec(dv.n, dv.p)) / Number(dec(dvs.n, dvs.p))),
    ...(/^Hence\b/.test(prompt) ? {} : { why: whyOf(q) }),
    distractors: take(q.answer, order.map((id) => wrongQuotient(q)[id])),
  };
}

// A "hence work out num/den times your answer" part: the same mistakes are carried through.
function scalePart(q, num, den, prompt, extra = {}) {
  const answer = rat(q.K * num, pow10(q.pq) * den);
  const wrong = wrongQuotient(q);
  const scaled = [1, 2, 3, 4].map((id) =>
    wrong[id] ? { value: rat(wrong[id].value.n * num, wrong[id].value.d * den), mistake: wrong[id].mistake } : null,
  );
  const got = numText(q.K, q.pq); // the answer to (a)
  const line = den === 1
    ? `You multiplied your answer to (a) by ${num}: ${got} × ${num} = ${numText(q.K * num, q.pq)}.`
    : `Cups twice as big fill half as many: ${got} ÷ 2 = ${numText(q.K * 5, q.pq + 1)}.`;
  return {
    ...extra,
    prompt,
    answer,
    why: Object.fromEntries([1, 2, 3, 4].map((i) => [S(i), line])),
    check: byFloat((Number(dec(q.dividend.n, q.dividend.p)) / Number(dec(q.divisor.n, q.divisor.p))) * num / den),
    distractors: take(answer, scaled),
  };
}

// ---- sampling ----
// A whole-number answer K / 10^pq, a divisor B / 10^pb, and the dividend that makes the division exact.
// `wholeDividend` asks for a whole number divided by a decimal (6 ÷ 0.3), otherwise the dividend keeps places.
function sampleDiv(rng, opts = {}) {
  const {
    pbLo = 1,
    pbHi = 1,
    pqLo = 0,
    pqHi = 0,
    kLo = 2,
    kHi = 60,
    wholeDividend = false,
  } = opts;
  for (let i = 0; i < 400; i++) {
    const pb = rng.int(pbLo, pbHi);
    const B = rng.int(2, pb === 1 ? 9 : 25);
    if (pb > 1 && B % 10 === 0) continue; // 0.20 would be written 0.2, and the places would not match
    const pq = pqLo === pqHi ? pqLo : rng.int(pqLo, pqHi);
    const K = rng.int(kLo, kHi);
    const q = makeQ({ B, pb, K, pq });
    if (q.dividend.p === 0 && !wholeDividend) continue;
    if (q.dividend.p > 0 && wholeDividend) continue;
    if (q.answer.n / q.answer.d < 1) continue; // keep the answers at 1 or more
    return { B, pb, K, pq };
  }
  throw new Error('sampleDiv: no division found');
}

export default {
  displayStyle: 'decimal',
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'moved the point in the divisor only', step: S(2), reveals: ['DEC-7.01'], feedback: 'Move the point in both numbers by the same number of places.' },
    [M(2)]: { id: M(2), did: 'moved the point two places in the divisor but only one in the dividend', step: S(2), reveals: ['DEC-7.01'], feedback: 'Both numbers move the same number of places: add a zero when the places run out.' },
    [M(3)]: { id: M(3), did: 'moved the point left instead of right', step: S(2), reveals: ['DEC-7.01'], feedback: 'Moving the point right makes a number bigger. The dividend must get bigger, not smaller.' },
    [M(4)]: { id: M(4), did: 'multiplied instead of dividing', step: S(1), reveals: ['DEC-7.03'], feedback: 'The question says divide. The number you divide by is less than one, so many of them fit.' },
  },
  templates: [
    // ---------------- easy ----------------
    {
      id: `${N}/t-easy-divide`,
      band: 'easy',
      kind: 'plain',
      wording: 'Divide',
      sample: (rng) => sampleDiv(rng, { kLo: 2, kHi: 20 }),
      build({ B, pb, K, pq }) {
        const q = makeQ({ B, pb, K, pq });
        return {
          wording: 'Divide',
          parts: [divPart(q, `Divide ${dec(q.dividend.n, q.dividend.p)} by ${dec(q.divisor.n, q.divisor.p)}.`, [1, 2, 3, 4])],
        };
      },
    },
    {
      id: `${N}/t-easy-work-out`,
      band: 'easy',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => sampleDiv(rng, { kLo: 2, kHi: 30 }),
      build({ B, pb, K, pq }) {
        const q = makeQ({ B, pb, K, pq });
        return {
          wording: 'Work out',
          parts: [divPart(q, `Work out ${dec(q.dividend.n, q.dividend.p)} ÷ ${dec(q.divisor.n, q.divisor.p)}.`, [2, 1, 4, 3])],
        };
      },
    },
    {
      id: `${N}/t-easy-how-many`,
      band: 'easy',
      kind: 'plain',
      wording: 'How many fit',
      sample: (rng) => sampleDiv(rng, { kLo: 2, kHi: 25 }),
      build({ B, pb, K, pq }) {
        const q = makeQ({ B, pb, K, pq });
        const dv = dec(q.dividend.n, q.dividend.p);
        const dvs = dec(q.divisor.n, q.divisor.p);
        return {
          wording: 'How many fit',
          parts: [divPart(q, `How many ${dvs} are in ${dv}?`, [3, 2, 1, 4])],
        };
      },
    },
    {
      id: `${N}/t-easy-jug`,
      band: 'easy',
      kind: 'word',
      wording: 'Cups filled from a jug',
      sample: (rng) => ({ ...sampleDiv(rng, { kLo: 2, kHi: 20 }), who: pick(rng, NAMES) }),
      build({ B, pb, K, pq, who }) {
        const q = makeQ({ B, pb, K, pq });
        const dv = dec(q.dividend.n, q.dividend.p);
        const dvs = dec(q.divisor.n, q.divisor.p);
        return {
          wording: 'Cups filled from a jug',
          context: 'juice',
          stem: `Imagine ${who} has a jug holding ${dv} litres of juice. A cup holds ${dvs} litres.`,
          parts: [divPart(q, 'How many cups can be filled from the jug?', [1, 3, 2, 4])],
        };
      },
    },
    // ---------------- standard ----------------
    {
      id: `${N}/t-std-two-places`,
      band: 'standard',
      kind: 'plain',
      wording: 'Work out',
      sample: (rng) => sampleDiv(rng, { pbLo: 2, pbHi: 2, kLo: 4, kHi: 40 }),
      build({ B, pb, K, pq }) {
        const q = makeQ({ B, pb, K, pq });
        return {
          wording: 'Work out',
          parts: [divPart(q, `Work out ${dec(q.dividend.n, q.dividend.p)} ÷ ${dec(q.divisor.n, q.divisor.p)}.`, [1, 2, 3, 4])],
        };
      },
    },
    {
      id: `${N}/t-std-decimal-answer`,
      band: 'standard',
      kind: 'plain',
      wording: 'Divide',
      sample: (rng) => sampleDiv(rng, { pqLo: 1, pqHi: 1, kLo: 11, kHi: 90 }),
      build({ B, pb, K, pq }) {
        const q = makeQ({ B, pb, K, pq });
        return {
          wording: 'Divide',
          parts: [divPart(q, `Divide ${dec(q.dividend.n, q.dividend.p)} by ${dec(q.divisor.n, q.divisor.p)}.`, [2, 1, 4, 3])],
        };
      },
    },
    {
      id: `${N}/t-std-evaluate`,
      band: 'standard',
      kind: 'plain',
      wording: 'Evaluate',
      sample: (rng) => sampleDiv(rng, { pbLo: 1, pbHi: 2, pqLo: 0, pqHi: 1, kLo: 6, kHi: 70 }),
      build({ B, pb, K, pq }) {
        const q = makeQ({ B, pb, K, pq });
        return {
          wording: 'Evaluate',
          parts: [divPart(q, `Evaluate ${dec(q.dividend.n, q.dividend.p)} ÷ ${dec(q.divisor.n, q.divisor.p)}.`, [3, 4, 1, 2])],
        };
      },
    },
    {
      id: `${N}/t-std-tea`,
      band: 'standard',
      kind: 'word',
      wording: 'Packets of tea from a sack',
      sample: (rng) => sampleDiv(rng, { pbLo: 2, pbHi: 2, kLo: 4, kHi: 40 }),
      build({ B, pb, K, pq }) {
        const q = makeQ({ B, pb, K, pq });
        const dv = dec(q.dividend.n, q.dividend.p);
        const dvs = dec(q.divisor.n, q.divisor.p);
        return {
          wording: 'Packets of tea from a sack',
          context: 'tea',
          stem: `Imagine a sack holds ${dv} kg of tea. The tea is packed into packets of ${dvs} kg each.`,
          parts: [divPart(q, 'How many packets are filled?', [1, 2, 3, 4])],
        };
      },
    },
    {
      id: `${N}/t-std-drum`,
      band: 'standard',
      kind: 'word',
      wording: 'Bottles filled from a drum',
      sample: (rng) => sampleDiv(rng, { pbLo: 1, pbHi: 2, kLo: 4, kHi: 40 }),
      build({ B, pb, K, pq }) {
        const q = makeQ({ B, pb, K, pq });
        const dv = dec(q.dividend.n, q.dividend.p);
        const dvs = dec(q.divisor.n, q.divisor.p);
        return {
          wording: 'Bottles filled from a drum',
          context: 'drum',
          stem: `Imagine a drum holds ${dv} litres of water. Bottles hold ${dvs} litres each.`,
          parts: [divPart(q, 'How many bottles are filled?', [2, 3, 1, 4])],
        };
      },
    },
    // ---------------- exam ----------------
    {
      id: `${N}/t-exam-drum-cups`,
      band: 'exam',
      kind: 'word',
      wording: 'Cups from a drum, then the money',
      // (c) halves the number of cups, so the answer to (a) must be even.
      sample: (rng) => {
        let q;
        do q = sampleDiv(rng, { pbLo: 2, pbHi: 2, kLo: 8, kHi: 40 }); while (q.K % 2 !== 0);
        return { ...q, price: rng.int(4, 25) };
      },
      build({ B, pb, K, pq, price }) {
        const q = makeQ({ B, pb, K, pq });
        const dv = dec(q.dividend.n, q.dividend.p);
        const dvs = dec(q.divisor.n, q.divisor.p);
        return {
          wording: 'Cups from a drum, then the money',
          context: 'tank',
          stem: `Imagine a tank holds ${dv} litres of water. Cups that hold ${dvs} litres each are filled from it, and each cup is sold for KSh ${price}.`,
          parts: [
            divPart(q, 'How many cups are filled?', [1, 2, 3, 4], { label: '(a)', marks: 2 }),
            scalePart(q, price, 1, 'Hence, find the money from selling all the cups in (a), in KSh.', { label: '(b)', marks: 1 }),
            scalePart(q, 1, 2, 'Cups that hold twice as much are used instead. Use your answer to (a) to find how many are filled.', { label: '(c)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-ten-times`,
      band: 'exam',
      kind: 'plain',
      wording: 'A quotient, then ten times it',
      sample: (rng) => sampleDiv(rng, { kLo: 4, kHi: 40 }),
      build({ B, pb, K, pq }) {
        const q = makeQ({ B, pb, K, pq });
        const dv = dec(q.dividend.n, q.dividend.p);
        const dvs = dec(q.divisor.n, q.divisor.p);
        return {
          wording: 'A quotient, then ten times it',
          stem: `The numbers are ${dv} and ${dvs}.`,
          parts: [
            divPart(q, `Work out ${dv} ÷ ${dvs}.`, [2, 1, 3, 4], { label: '(a)', marks: 2 }),
            scalePart(q, 10, 1, 'Hence, work out 10 × your answer to (a).', { label: '(b)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-time-steps`,
      band: 'exam',
      kind: 'word',
      wording: 'Time steps in a simulation',
      sample: (rng) => sampleDiv(rng, { pbLo: 1, pbHi: 2, kLo: 4, kHi: 40 }),
      build({ B, pb, K, pq }) {
        const q = makeQ({ B, pb, K, pq });
        const dv = dec(q.dividend.n, q.dividend.p);
        const dvs = dec(q.divisor.n, q.divisor.p);
        return {
          wording: 'Time steps in a simulation',
          context: 'simulation',
          stem: `Imagine a simulation has ${dv} seconds to run, in equal steps of ${dvs} s each.`,
          parts: [
            divPart(q, 'How many steps does the simulation take?', [3, 1, 2, 4], { label: '(a)', marks: 2 }),
            scalePart(q, 100, 1, 'Hence, find the number of steps in 100 times as long.', { label: '(b)', marks: 1 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-tiles`,
      band: 'exam',
      kind: 'word',
      wording: 'Tiles along a wall, then the cost',
      sample: (rng) => ({ ...sampleDiv(rng, { pbLo: 1, pbHi: 2, kLo: 4, kHi: 40 }), price: rng.int(15, 90) }),
      build({ B, pb, K, pq, price }) {
        const q = makeQ({ B, pb, K, pq });
        const dv = dec(q.dividend.n, q.dividend.p);
        const dvs = dec(q.divisor.n, q.divisor.p);
        return {
          wording: 'Tiles along a wall, then the cost',
          context: 'tiles',
          stem: `Imagine a wall is ${dv} m long. Square tiles ${dvs} m wide are fixed in one row along it, and each tile costs KSh ${price}.`,
          parts: [
            divPart(q, 'How many tiles fit along the wall?', [1, 3, 2, 4], { label: '(a)', marks: 2 }),
            scalePart(q, price, 1, 'Hence, find the total cost of the tiles, in KSh.', { label: '(b)', marks: 1 }),
          ],
        };
      },
    },
  ],
};
