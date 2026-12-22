// DEC-8.04 Round to a given number of decimal places.
// answer = round the digits at the wanted place with integer arithmetic (half up, away from zero).
// check = the same rounding done by writing the kept digits and carrying, the way the lesson shows it.
// Every rounding part carries round: { places: k } and exact, so the player can say "So close!".
// Hand-written like WHL-7.03 (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { rat } from '../lib/answers.js';

const N = 'DEC-8.04';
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
// a rounded value is { m, k }: the value m / 10^k (k may be negative, for tens and hundreds)
const rv = (m, k) => (k >= 0 ? rat(m, pow10(k)) : rat(m * pow10(-k)));
// money wording for the word problems, in shillings and cents
const money = (n, p) => `KSh ${dec(n, p)}`;

// Round n / 10^p to k decimal places: half up, and away from zero when the number is negative.
function roundAt(n, p, k) {
  const drop = p - k;
  if (drop <= 0) return { m: n * pow10(-drop), k };
  const q = pow10(drop);
  const a = Math.abs(n);
  const m = Math.floor(a / q) + ((a % q) * 2 >= q ? 1 : 0);
  return { m: n < 0 ? -m : m, k };
}
// The same rounding, done by writing the kept digits and carrying 1 (9 becomes 0, carry to the left).
function roundByCarry(n, p, k) {
  const drop = p - k;
  if (drop <= 0) return { m: n * pow10(-drop), k };
  const s = digitsOf(Math.abs(n), p);
  const kept = s.slice(0, s.length - drop).split('');
  if (Number(s[s.length - drop]) >= 5) {
    let i = kept.length - 1;
    for (; i >= 0; i--) {
      if (kept[i] !== '9') { kept[i] = String(Number(kept[i]) + 1); break; }
      kept[i] = '0';
    }
    if (i < 0) kept.unshift('1');
  }
  const m = Number(kept.join(''));
  return { m: n < 0 ? -m : m, k };
}
// The kept digits with the rest cut off: never rounded up.
function cutAt(n, p, k) {
  const q = pow10(p - k);
  const a = Math.abs(n);
  const m = Math.floor(a / q);
  return { m: n < 0 ? -m : m, k };
}

// Number-filled why lines for the four steps, worked out from the question's own number.
// `cut` is the number written with only the kept digits (3.24), `ans` is the rounded answer (3.25),
// and `decider` is the single digit just after the kept places.
// A trailing zero after the point is dropped, so 43.70 reads as 43.7: the same as the answer the player shows.
const show = (m, k) => dec(m, k).replace(/\.(\d*?)0+$/, '.$1').replace(/\.$/, '');
function dpWhy(n, p, k) {
  const s = digitsOf(Math.abs(n), p);
  const drop = p - k;
  const cut = dec(Number(s.slice(0, s.length - drop)), k);
  const ans = dec(roundAt(n, p, k).m, k); // keeps the trailing zero: 12.697 to 2 d.p. is 12.70
  const decider = s[s.length - drop];
  const places = `${k} place${k === 1 ? '' : 's'}`;
  const after = k === 1 ? 'that place' : 'those places';
  return {
    [S(1)]: `You kept ${places} after the point and wrote ${cut}.`,
    [S(2)]: `You looked at the ${decider} only, the digit just after ${after}.`,
    [S(3)]: Number(decider) >= 5
      ? `The next digit is ${decider}, which is 5 or more, so ${cut} went up to ${ans}.`
      : `The next digit is ${decider}, which is 4 or less, so ${cut} stayed as it was.`,
    [S(4)]: `You dropped the digits after ${after}, so the answer is ${ans}.`,
  };
}


// ---- the named mistakes of this node, each computed from the question's own number ----
function wrongDp(n, p, k) {
  const kept = cutAt(n, p, k);
  const decider = Math.floor(Math.abs(n) / pow10(p - k - 1)) % 10; // the digit just after the kept place
  const sign = n < 0 ? -1 : 1;
  const out = {
    1: { value: rv(kept.m, k), dp: k, mistake: M(1) },                   // cut off without rounding
    4: { value: rv(roundAt(n, p, k + 1).m, k + 1), dp: k + 1, mistake: M(4) },// kept one place too many
    5: { value: rv(roundAt(n, p, 0).m, 0), dp: 0, mistake: M(5) },       // rounded to a whole number
  };
  // "one place fewer" is only a slip of its own when it is not the whole number (k = 1, which is m5)
  if (k !== 1) out[2] = { value: rv(roundAt(n, p, k - 1).m, k - 1), dp: k - 1, mistake: M(2) };
  if (decider >= 5) {
    const t = Math.abs(kept.m);
    const nines = (String(t).match(/9+$/) || [''])[0].length;      // 9 + 1 = 10: the carry is forgotten
    if (nines) out[3] = { value: rv(sign * (t - (pow10(nines) - 1)), k), dp: k, mistake: M(3) };
  }
  return out;
}

// A rounding part: the prompt, how many places, the exact value before rounding, and the answer.
function dpPart(n, p, k, prompt, order, extra = {}) {
  const answer = rv(roundAt(n, p, k).m, k);
  return {
    ...extra,
    prompt,
    round: { places: k },
    dp: k,
    exact: Number(dec(n, p)),
    answer,
    check: rv(roundByCarry(n, p, k).m, k),
    // A "Hence ..." part carries on from the rounding above, so it keeps the step lines only.
    ...(/\bHence\b/.test(prompt) ? {} : { why: dpWhy(n, p, k) }),
    distractors: take(answer, order.map((id) => wrongDp(n, p, k)[id])),
  };
}

// The same mistakes carried through a "hence work out N times your answer" part.
const timesAll = (f, cands) =>
  cands.map((c) => (c ? { value: rat(c.value.n * f, c.value.d), dp: c.dp, mistake: c.mistake } : null));

// The "hence work out f times your answer" part: it carries the same mistakes through.
function timesPart(n, p, k, f, prompt, extra = {}) {
  const answer = rv(f * roundAt(n, p, k).m, k);
  return {
    ...extra,
    prompt,
    answer,
    dp: k,
    check: rv(f * roundByCarry(n, p, k).m, k),
    distractors: take(answer, timesAll(f, [1, 2, 4, 3, 5].map((id) => wrongDp(n, p, k)[id]))),
  };
}

// ---- sampling ----
// A decimal with intLen digits before the point and p after it, built so that rounding to k places
// behaves the way the template wants: 'up' (decider 5 or more), 'down' (decider 4 or less),
// 'carry' (the kept digit is a 9 and the decider is 5 or more) or 'any'.
function sampleDp(rng, intLen, p, k, mode) {
  for (let i = 0; i < 400; i++) {
    const d = [rng.int(1, 9)];
    for (let j = 1; j < intLen + p; j++) d.push(rng.int(0, 9));
    const lastKept = intLen + k - 1;
    const decider = intLen + k;
    if (k >= 1) {
      if (mode === 'carry') { if (d[lastKept] !== 9) continue; }
      else if (mode === 'up') { if (d[lastKept] < 1 || d[lastKept] > 8) continue; }
      else if (d[lastKept] < 1) continue;
    }
    if (mode === 'up' || mode === 'carry') { if (d[decider] < 5) continue; }
    else if (mode === 'down') { if (d[decider] > 4) continue; }
    else if (d[decider] >= 5 && d[lastKept] === 9) continue;
    if (d[decider] === 0 && d.slice(decider + 1).every((x) => x === 0)) continue; // nothing to drop
    if (d[d.length - 1] === 0) continue;                                          // no silent trailing zero
    return { n: Number(d.join('')), p };
  }
  // A fixed number that meets every rule (only reached if the random search above fails).
  const d = new Array(intLen + p).fill(0);
  d[0] = 4;
  d[intLen + k] = mode === 'down' ? 3 : 7;
  if (k >= 1) d[intLen + k - 1] = mode === 'carry' ? 9 : 6;
  if (d[d.length - 1] === 0) d[d.length - 1] = 1;
  return { n: Number(d.join('')), p };
}

export default {
  displayStyle: 'decimal',
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'cut off after the wanted places without rounding',
      step: S(3),
      reveals: [N],
      feedback: 'Look at the next digit. Is it five or more? Then the last digit you kept goes up.',
    },
    [M(2)]: {
      id: M(2),
      did: 'rounded to one place fewer, or dropped the final zero',
      step: S(4),
      reveals: [N],
      feedback: 'Count the places again: the answer needs one digit for every place you were asked for.',
    },
    [M(3)]: {
      id: M(3),
      did: 'rounded a nine up but did not carry to the next digit',
      step: S(3),
      reveals: ['DEC-7.01'],
      feedback: 'When a nine goes up, write a nought and carry to the digit on its left.',
    },
    [M(4)]: {
      id: M(4),
      did: 'kept one place too many',
      step: S(1),
      reveals: ['DEC-7.01'],
      feedback: 'Count the places you want. Which digit is the last one you keep?',
    },
    [M(5)]: {
      id: M(5),
      did: 'rounded to the nearest whole number',
      step: S(1),
      reveals: ['WHL-7.03'],
      feedback: 'The question asks for decimal places, not whole numbers. How many digits after the point?',
    },
  },
  templates: [
    // ---------------- easy ----------------
    {
      id: `${N}/t-easy-1dp`,
      band: 'easy',
      kind: 'plain',
      wording: 'Round to 1 decimal place',
      sample: (rng) => sampleDp(rng, 1, 3, 1, 'up'),
      build({ n, p }) {
        return {
          wording: 'Round to 1 decimal place',
          parts: [dpPart(n, p, 1, `Round ${dec(n, p)} to 1 decimal place.`, [1, 4, 3, 5])],
        };
      },
    },
    {
      id: `${N}/t-easy-2dp`,
      band: 'easy',
      kind: 'plain',
      wording: 'Round off to 2 decimal places',
      sample: (rng) => sampleDp(rng, 1, 4, 2, 'down'),
      build({ n, p }) {
        return {
          wording: 'Round off to 2 decimal places',
          parts: [dpPart(n, p, 2, `Round off ${dec(n, p)} to 2 decimal places.`, [2, 4, 5, 1])],
        };
      },
    },
    {
      id: `${N}/t-easy-correct-to`,
      band: 'easy',
      kind: 'plain',
      wording: 'Correct to 2 d.p.',
      sample: (rng) => sampleDp(rng, 1, 3, 2, 'up'),
      build({ n, p }) {
        return {
          wording: 'Correct to 2 d.p.',
          parts: [dpPart(n, p, 2, `Give ${dec(n, p)} correct to 2 d.p.`, [1, 4, 2, 5, 3])],
        };
      },
    },
    {
      id: `${N}/t-easy-till`,
      band: 'easy',
      kind: 'word',
      wording: 'Till to the nearest cent',
      sample: (rng) => sampleDp(rng, 3, 4, 2, 'any'),
      build({ n, p }) {
        return {
          wording: 'Till to the nearest cent',
          context: 'till',
          stem: `Imagine a till adds up a bill to ${money(n, p)}.`,
          parts: [dpPart(n, p, 2, 'Write the bill to the nearest cent.', [1, 2, 4, 5])],
        };
      },
    },
    // ---------------- standard ----------------
    {
      id: `${N}/t-std-2dp`,
      band: 'standard',
      kind: 'plain',
      wording: 'Round to 2 decimal places',
      sample: (rng) => sampleDp(rng, 2, 4, 2, 'up'),
      build({ n, p }) {
        return {
          wording: 'Round to 2 decimal places',
          parts: [dpPart(n, p, 2, `Round ${dec(n, p)} to 2 decimal places.`, [1, 4, 2, 5, 3])],
        };
      },
    },
    {
      id: `${N}/t-std-stopwatch`,
      band: 'standard',
      kind: 'word',
      wording: 'Stopwatch time to 1 d.p.',
      sample: (rng) => sampleDp(rng, 1, 4, 1, 'any'),
      build({ n, p }) {
        return {
          wording: 'Stopwatch time to 1 d.p.',
          context: 'stopwatch',
          stem: `Imagine a sprinter's time on a stopwatch reads ${dec(n, p)} seconds.`,
          parts: [dpPart(n, p, 1, 'Give the time to 1 d.p.', [1, 4, 5, 3])],
        };
      },
    },
    {
      id: `${N}/t-std-hundredth`,
      band: 'standard',
      kind: 'plain',
      wording: 'Nearest hundredth',
      sample: (rng) => sampleDp(rng, 2, 3, 2, 'carry'),
      build({ n, p }) {
        return {
          wording: 'Nearest hundredth',
          parts: [dpPart(n, p, 2, `Write ${dec(n, p)} to the nearest hundredth.`, [1, 3, 4, 5])],
        };
      },
    },
    {
      id: `${N}/t-std-3dp`,
      band: 'standard',
      kind: 'plain',
      wording: 'Correct to 3 d.p.',
      sample: (rng) => sampleDp(rng, 1, 5, 3, 'up'),
      build({ n, p }) {
        return {
          wording: 'Correct to 3 d.p.',
          parts: [dpPart(n, p, 3, `Give ${dec(n, p)} correct to 3 decimal places.`, [1, 4, 2, 5, 3])],
        };
      },
    },
    {
      id: `${N}/t-std-probe`,
      band: 'standard',
      kind: 'word',
      wording: 'Probe reading to 1 d.p.',
      sample: (rng) => sampleDp(rng, 2, 4, 1, 'any'),
      build({ n, p }) {
        return {
          wording: 'Probe reading to 1 d.p.',
          context: 'probe',
          stem: `Imagine a space probe sends back a distance of ${dec(n, p)} million km.`,
          parts: [dpPart(n, p, 1, 'Round the distance to 1 decimal place.', [1, 4, 5, 3], { unit: { want: 'million km', choices: ['km', 'million km', 'm'] } })],
        };
      },
    },
    // ---------------- exam ----------------
    {
      id: `${N}/t-exam-rice`,
      band: 'exam',
      kind: 'word',
      wording: 'Round a price, then estimate a cost',
      sample: (rng) => sampleDp(rng, 2, 4, 2, 'up'),
      build({ n, p }) {
        const k = 2;
        const a = roundAt(n, p, k);
        const cost = 3 * a.m;                       // the rounded price, times 3 kg
        const c = rv(roundAt(cost, k, -1).m, -1);   // that cost to the nearest 10 shillings
        return {
          wording: 'Round a price, then estimate a cost',
          context: 'rice',
          stem: `Imagine a shop sells rice at ${money(n, p)} per kg.`,
          parts: [
            dpPart(n, p, k, 'Write the price correct to 2 decimal places.', [1, 3, 4, 2, 5], { label: '(a)', marks: 1 }),
            timesPart(n, p, k, 3, 'Hence work out the cost of 3 kg.', { label: '(b)', marks: 2 }),
            {
              label: '(c)',
              marks: 1,
              prompt: 'Write your answer to (b) to the nearest 10 shillings.',
              round: { nearest: 10 },
              exact: Number(dec(cost, k)),
              answer: c,
              check: rv(roundByCarry(cost, k, -1).m, -1),
              distractors: take(c, [1, 4, 2].map((id) => wrongDp(cost, k, -1)[id])),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-plain`,
      band: 'exam',
      kind: 'plain',
      wording: 'Round, then multiply the answer',
      sample: (rng) => sampleDp(rng, 2, 4, 1, 'up'),
      build({ n, p }) {
        return {
          wording: 'Round, then multiply the answer',
          stem: `The number is ${dec(n, p)}.`,
          parts: [
            dpPart(n, p, 1, 'Round the number to 1 decimal place.', [1, 4, 5, 3], { label: '(a)', marks: 1 }),
            timesPart(n, p, 1, 4, 'Hence work out 4 × your answer to (a).', { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-bill`,
      band: 'exam',
      kind: 'word',
      wording: 'Nearest cent, then two bills',
      sample: (rng) => sampleDp(rng, 3, 4, 2, 'down'),
      build({ n, p }) {
        return {
          wording: 'Nearest cent, then two bills',
          context: 'bill',
          stem: `Imagine a till adds up a bill to ${money(n, p)}.`,
          parts: [
            dpPart(n, p, 2, 'Write the bill to the nearest cent.', [2, 4, 5], { label: '(a)', marks: 1 }),
            timesPart(n, p, 2, 2, 'Hence work out the total for 2 bills.', { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-market`,
      band: 'exam',
      kind: 'word',
      wording: 'Mass to 2 d.p., then five bags',
      sample: (rng) => sampleDp(rng, 2, 4, 2, 'carry'),
      build({ n, p }) {
        return {
          wording: 'Mass to 2 d.p., then five bags',
          context: 'market',
          stem: `Imagine a trader's scale shows ${dec(n, p)} kg of maize.`,
          parts: [
            dpPart(n, p, 2, 'Write the mass to 2 decimal places.', [1, 3, 4, 5], { label: '(a)', marks: 1 }),
            timesPart(n, p, 2, 5, 'Hence work out the mass of 5 such bags.', { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
  ],
};

