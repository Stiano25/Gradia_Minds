// DEC-8.01 Change a fraction to a terminating decimal.
// answer = a ÷ b as a decimal, with b built only from 2s and 5s so the division stops.
// check = the fraction as a float, rounded to the number of places the answer needs.
// Hand-written like WHL-7.03 (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { rat } from '../lib/answers.js';

const N = 'DEC-8.01';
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
const fracText = (a, b) => `${a}/${b}`;
const NAMES = ['Baraka', 'Chebet', 'Otieno', 'Mwende', 'Wanjiku', 'Achieng', 'Kiptoo', 'Njeri', 'Amina', 'Zawadi'];
const pick = (rng, list) => list[rng.int(0, list.length - 1)];

// How many places the answer needs: the smallest k with 10^k divisible by b (b is 2^a 5^c only).
function placesOf(b) {
  let k = 0;
  while (pow10(k) % b !== 0) k += 1;
  return k;
}
// The answer as { n, p }: n / 10^p, where p = placesOf(b).
function decOf(a, b) {
  const p = placesOf(b);
  return { n: (a * pow10(p)) / b, p };
}

// Number-filled why lines for the four steps, worked out from the question's own numbers.
function whyOf(a, b, w = 0) {
  const d = decOf(a, b);
  const ans = numText(d.n + w * pow10(d.p), d.p);
  const whole = w ? `kept the ${w} whole ${w === 1 ? 'one' : 'ones'} and ` : '';
  return {
    [S(1)]: `You ${whole}read ${fracText(a, b)} as ${a} ÷ ${b}.`,
    [S(2)]: w
      ? `You wrote ${a} as ${a}.${'0'.repeat(d.p)}, divided, then added the ${w} back on.`
      : `You wrote ${a} as ${a}.${'0'.repeat(d.p)} and put the point straight up into the answer.`,
    [S(3)]: 'You kept dividing and adding zeros until nothing was left over.',
    [S(4)]: w
      ? `You checked that ${ans} is ${w} and a bit more, with nothing left over.`
      : `You checked that ${ans} is less than 1, as ${fracText(a, b)} should be.`,
  };
}

// ---- the named mistakes of this node, each computed from the question's own numbers ----
// `w` is the whole-number part of a mixed number (0 for a proper fraction).
function wrongDecimal(a, b, w = 0) {
  const d = decOf(a, b);
  const lenB = String(b).length;
  const sideBySide = (a * pow10(lenB) + b) / pow10(lenB);        // 3/8 written as 0.38
  const upsideDown = Math.round((b / a) * 100) / 100;            // 8 ÷ 3, rounded to 2 d.p.
  const oneOver = decOf(1, b);                                   // 1/8 instead of 3/8
  const stopped = Math.floor(((d.n / pow10(d.p)) + 1e-9) * 100) / 100; // stopped with a remainder left
  return {
    // "the top and the bottom either side of a point" only reads as a mistake when the bottom is one digit
    1: lenB === 1 ? { value: rat(Math.round((w + sideBySide) * 1e4), 1e4), mistake: M(1) } : null,
    2: { value: rat(Math.round((w + upsideDown) * 100), 100), mistake: M(2) },
    3: { value: rat(w * pow10(oneOver.p) + oneOver.n, pow10(oneOver.p)), mistake: M(3) },
    4: { value: rat((d.n + w * pow10(d.p)) * 10, pow10(d.p)), mistake: M(4) },       // point one place too far right
    5: { value: rat(d.n + w * pow10(d.p), pow10(d.p + 1)), mistake: M(5) },          // point one place too far left
    6: { value: rat(Math.round((w + stopped) * 100), 100), mistake: M(6) }, // 0.37, not 0.375
  };
}

// A "write the fraction as a decimal" part.
function decPart(a, b, prompt, order, extra = {}) {
  const { w = 0, ...rest } = extra;
  const d = decOf(a, b);
  const wrong = wrongDecimal(a, b, w);
  const answer = rat(d.n + w * pow10(d.p), pow10(d.p));
  return {
    ...rest,
    prompt,
    answer,
    check: rat(Math.round(((w + a / b) * pow10(d.p))), pow10(d.p)),
    ...(/^Hence\b|\(b\) Hence|\(c\) Hence/.test(prompt) ? {} : { why: whyOf(a, b, w) }),
    distractors: take(answer, order.map((id) => wrong[id])),
  };
}

// A "hence num times your answer" part: the same mistakes are carried through.
function scalePart(a, b, num, w, prompt, extra = {}) {
  const d = decOf(a, b);
  const wrong = wrongDecimal(a, b, w);
  const answer = rat((d.n + w * pow10(d.p)) * num, pow10(d.p));
  const scaled = [1, 2, 3, 4, 5, 6].map((id) =>
    wrong[id] ? { value: rat(wrong[id].value.n * num, wrong[id].value.d), mistake: wrong[id].mistake } : null,
  );
  return {
    ...extra,
    prompt,
    answer,
    check: rat(Math.round((w + a / b) * num * pow10(d.p)), pow10(d.p)),
    distractors: take(answer, scaled),
  };
}

// ---- sampling ----
// A fraction a/b (or the mixed number w + a/b) with a bottom built only from 2s and 5s, so it terminates.
const TERMINATING = [2, 4, 5, 8, 10, 16, 20, 25, 32, 40, 50, 80, 100, 125, 200];
function sampleFrac(rng, opts = {}) {
  const { bLo = 2, bHi = 10, mixed = false, aLo = 1 } = opts;
  for (let i = 0; i < 400; i++) {
    const b = pick(rng, TERMINATING.filter((x) => x >= bLo && x <= bHi));
    const a = rng.int(aLo, b - 1);
    const w = mixed ? rng.int(1, 6) : 0;
    const p = placesOf(b);
    if (p > 4) continue;                       // keep the working short enough to type
    if (!mixed && a >= b) continue;
    return { a, b, w };
  }
  throw new Error('sampleFrac: no fraction found');
}

export default {
  displayStyle: 'decimal',
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'put the top and the bottom either side of a point', step: S(1), reveals: [N, 'DEC-7.01'], feedback: 'Divide the top by the bottom. Keep going until nothing is left over. Do not just write the two numbers beside a point.' },
    [M(2)]: { id: M(2), did: 'divided the bottom by the top', step: S(1), reveals: [N], feedback: 'Divide the top by the bottom, not the bottom by the top.' },
    [M(3)]: { id: M(3), did: 'worked out 1 divided by the bottom and forgot to multiply by the top', step: S(2), reveals: [N], feedback: 'One over the bottom is only one of the pieces. Multiply by the top number.' },
    [M(4)]: { id: M(4), did: 'put the point one place too far right', step: S(2), reveals: ['DEC-7.04'], feedback: 'Check where the point goes. It sits straight above the point in the number you are dividing.' },
    [M(5)]: { id: M(5), did: 'put the point one place too far left', step: S(2), reveals: ['DEC-7.04'], feedback: 'Your point is one place too far left, so the answer is ten times too small. Check which place each digit is in.' },
    [M(6)]: { id: M(6), did: 'stopped dividing while a remainder was left', step: S(3), reveals: ['DEC-7.04'], feedback: 'A remainder was left over. Add another zero and divide again.' },
  },
  templates: [
    {
      id: 'e-frac-dec', band: 'easy', kind: 'plain', context: 'juice',
      wording: 'Write ... as a decimal',
      sample(rng) { const s = sampleFrac(rng, { bLo: 2, bHi: 10 }); return { a: s.a, b: s.b }; },
      build(p) {
        return { parts: [decPart(p.a, p.b, `Write ${fracText(p.a, p.b)} as a decimal.`, [1, 6, 3, 4, 5])] };
      },
    },
    {
      id: 'e-express-dec', band: 'easy', kind: 'plain', context: 'rice',
      wording: 'Express ... as a decimal',
      sample(rng) { const s = sampleFrac(rng, { bLo: 2, bHi: 10 }); return { a: s.a, b: s.b }; },
      build(p) {
        return { parts: [decPart(p.a, p.b, `Express ${fracText(p.a, p.b)} as a decimal.`, [3, 5, 2, 1, 6])] };
      },
    },
    {
      id: 'e-convert-dec', band: 'easy', kind: 'plain', context: 'ribbon',
      wording: 'Change ... to a decimal',
      sample(rng) { const s = sampleFrac(rng, { bLo: 4, bHi: 10 }); return { a: s.a, b: s.b }; },
      build(p) {
        return { parts: [decPart(p.a, p.b, `Change ${fracText(p.a, p.b)} to a decimal.`, [4, 1, 5, 6, 2])] };
      },
    },
    {
      id: 'e-score-word', band: 'easy', kind: 'word', context: 'test',
      wording: 'Write a score as a decimal',
      sample(rng) {
        const s = sampleFrac(rng, { bLo: 2, bHi: 10 });
        return { a: s.a, b: s.b, who: pick(rng, NAMES) };
      },
      build(p) {
        return {
          stem: `Imagine ${p.who} scored ${p.a} out of ${p.b} in a spelling test.`,
          parts: [decPart(p.a, p.b, 'Write the score as a decimal.', [1, 6, 3, 2, 5])],
        };
      },
    },
    {
      id: 's-eighths', band: 'standard', kind: 'plain', context: 'chapati',
      wording: 'Write ... as a decimal',
      sample(rng) { const s = sampleFrac(rng, { bLo: 8, bHi: 20 }); return { a: s.a, b: s.b }; },
      build(p) {
        return { parts: [decPart(p.a, p.b, `What is ${fracText(p.a, p.b)} as a decimal?`, [6, 4, 5, 1, 2])] };
      },
    },
    {
      id: 's-hard-den', band: 'standard', kind: 'plain', context: 'paint',
      wording: 'Work out ... as a decimal',
      sample(rng) { const s = sampleFrac(rng, { bLo: 16, bHi: 50 }); return { a: s.a, b: s.b }; },
      build(p) {
        return { parts: [decPart(p.a, p.b, `Work out ${fracText(p.a, p.b)} as a decimal.`, [6, 3, 4, 1, 5])] };
      },
    },
    {
      id: 's-shared-word', band: 'standard', kind: 'word', context: 'share',
      wording: 'Share and write the decimal',
      sample(rng) {
        const s = sampleFrac(rng, { bLo: 4, bHi: 16 });
        return { a: s.a, b: s.b, who: pick(rng, NAMES) };
      },
      build(p) {
        return {
          stem: `Imagine ${p.who} pours ${p.a} litre${p.a === 1 ? '' : 's'} of juice equally into ${p.b} cups.`,
          parts: [decPart(p.a, p.b, 'How many litres are in each cup? Write it as a decimal.', [2, 5, 6, 1, 4])],
        };
      },
    },
    {
      id: 's-drone-word', band: 'standard', kind: 'word', context: 'drone',
      wording: 'Write a fraction as a decimal',
      sample(rng) {
        const s = sampleFrac(rng, { bLo: 8, bHi: 25 });
        return { a: s.a, b: s.b, who: pick(rng, NAMES) };
      },
      build(p) {
        return {
          stem: `Imagine ${p.who} flies a drone and the battery shows ${fracText(p.a, p.b)} full.`,
          parts: [decPart(p.a, p.b, 'Write how full the battery is as a decimal.', [1, 4, 6, 3, 5])],
        };
      },
    },
    {
      id: 's-mixed', band: 'standard', kind: 'plain', context: 'bus',
      wording: 'Write a mixed number as a decimal',
      sample(rng) { const s = sampleFrac(rng, { bLo: 4, bHi: 10, mixed: true }); return { a: s.a, b: s.b, w: s.w }; },
      build(p) {
        return { parts: [decPart(p.a, p.b, `Write ${p.w} ${fracText(p.a, p.b)} as a decimal.`, [1, 3, 6, 5, 2], { w: p.w })] };
      },
    },
    {
      id: 'x-frac-hence', band: 'exam', kind: 'plain', context: 'exam-score',
      wording: 'Write as a decimal, then move on',
      sample(rng) { const s = sampleFrac(rng, { bLo: 8, bHi: 40 }); return { a: s.a, b: s.b, w: s.w || rng.int(1, 4) }; },
      build(p) {
        return {
          parts: [
            decPart(p.a, p.b, `(a) Write the fraction ${fracText(p.a, p.b)} as a decimal.`, [1, 6, 4, 2, 5], { marks: 2 }),
            decPart(p.a, p.b, `(b) Hence, write ${p.w} ${fracText(p.a, p.b)} as a decimal.`, [1, 5, 2, 6, 3], { w: p.w, marks: 1 }),
            scalePart(p.a, p.b, 3, 0, `(c) Hence, write ${fracText(3 * p.a, p.b)} as a decimal.`, { marks: 1 }),
          ],
        };
      },
    },
    {
      id: 'x-milk-hence', band: 'exam', kind: 'word', context: 'milk',
      wording: 'Milk packets, then multiply',
      sample(rng) {
        const s = sampleFrac(rng, { bLo: 4, bHi: 20 });
        return { a: s.a, b: s.b, who: pick(rng, NAMES), n: rng.int(4, 9) };
      },
      build(p) {
        return {
          stem: `Imagine a packet of milk holds ${fracText(p.a, p.b)} of a litre. ${p.who} buys ${p.n} of these packets.`,
          parts: [
            decPart(p.a, p.b, '(a) Write the amount in one packet as a decimal of a litre.', [1, 4, 6, 3, 5], { marks: 2 }),
            scalePart(p.a, p.b, p.n, 0, `(b) Hence, work out how many litres ${p.who} buys altogether.`, { marks: 1 }),
          ],
        };
      },
    },
    {
      id: 'x-timber-hence', band: 'exam', kind: 'plain', context: 'timber',
      wording: 'Write as a decimal, then multiply by 10',
      sample(rng) { const s = sampleFrac(rng, { bLo: 8, bHi: 25 }); return { a: s.a, b: s.b }; },
      build(p) {
        return {
          parts: [
            decPart(p.a, p.b, `(a) Write down ${fracText(p.a, p.b)} as a decimal.`, [5, 2, 6, 1, 3], { marks: 2 }),
            scalePart(p.a, p.b, 10, 0, '(b) Hence, work out 10 × your answer to (a).', { marks: 1 }),
          ],
        };
      },
    },
    {
      id: 'x-fence-mixed', band: 'exam', kind: 'word', context: 'fence',
      wording: 'Mixed number, then the improper fraction',
      sample(rng) { const s = sampleFrac(rng, { bLo: 4, bHi: 10, mixed: true }); return { a: s.a, b: s.b, w: s.w, who: pick(rng, NAMES) }; },
      build(p) {
        return {
          stem: `Imagine ${p.who} has ${p.w} ${fracText(p.a, p.b)} rolls of wire for a fence.`,
          parts: [
            decPart(p.a, p.b, '(a) Write the number of rolls as a decimal.', [1, 2, 6, 3, 4], { w: p.w, marks: 2 }),
            scalePart(p.a, p.b, 2, p.w, '(b) Hence, work out how many rolls are needed for two fences this size.', { marks: 1 }),
          ],
        };
      },
    },
  ],
};

