// WHL-7.01 Place value and total value up to hundreds of millions.
// answer = read the digit and its place straight from the digits of the number, then digit x place value.
// check  = strip everything above and below the place with remainders: n mod 10^(p+1) - n mod 10^p.
import { rat } from '../lib/answers.js';

const N = 'WHL-7.01';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const fmt = (n) => n.toLocaleString('en-US');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function take(answer, cands, n = 3) {
  const out = [];
  for (const c of cands) {
    if (same(c.value, answer)) continue;
    if (out.some((o) => same(o.value, c.value))) continue;
    out.push(c);
    if (out.length === n) break;
  }
  return out;
}

// p = number of places from the right (0 = ones, 1 = tens, 2 = hundreds, 3 = thousands ...)
const digitAt = (n, p) => { const s = String(n); return Number(s[s.length - 1 - p]); };
const totalValue = (n, p) => digitAt(n, p) * 10 ** p;
const totalValueCheck = (n, p) => (n % 10 ** (p + 1)) - (n % 10 ** p);

// What a learner gets wrong, in terms of the digit d and its place p (see the lesson mistake map).
const wrongTotal = (k, d, p) => ({
  1: d,                                 // gave the digit itself
  2: d * 10,                            // counted it as tens, ignoring the commas
  3: d * 10 ** (3 * Math.floor(p / 3)), // named the group, not the place inside it
  4: d * 10 ** (p + 1),                 // counted one place too far
}[k]);
const wrongPlace = (k, d, p) => ({
  1: d,
  2: 10,
  3: 10 ** (3 * Math.floor(p / 3)),
  4: 10 ** (p + 1),
}[k]);

const totalCands = (n, p, order = [1, 2, 3, 4]) => order.map((k) => ({ value: rat(wrongTotal(k, digitAt(n, p), p)), mistake: M(k) }));
const placeCands = (n, p, order = [1, 2, 3, 4]) => order.map((k) => ({ value: rat(wrongPlace(k, digitAt(n, p), p)), mistake: M(k) }));

// Number-filled why lines, written from the same n and p the question was built from.
const PLACE_NAMES = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions', 'ten millions'];
const GROUP_NAMES = ['ones', 'thousands', 'millions'];
// 8452630 -> "8 millions, 452 thousands, 630 ones" (empty groups left out, 1 named once)
const groupsOf = (n) => String(n)
  .split(/(?=(?:\d{3})+$)/)
  .map((g, i, gs) => ({ v: Number(g), name: GROUP_NAMES[gs.length - 1 - i] }))
  .filter((g) => g.v !== 0)
  .map((g) => `${g.v} ${g.v === 1 && g.name !== 'ones' ? g.name.slice(0, -1) : g.name}`)
  .join(', ');
const groupWhy = (n) => ({ [S(1)]: `You split the digits into groups of three: ${groupsOf(n)}.` });
const placeWhy = (n, p) => ({ [S(2)]: `You counted ${p} place${p === 1 ? '' : 's'} from the right: the ${digitAt(n, p)} is in the ${PLACE_NAMES[p]} place.` });
const totalWhy = (n, p) => ({ [S(3)]: `You multiplied the digit by its place value: ${digitAt(n, p)} × ${fmt(10 ** p)} = ${fmt(totalValue(n, p))}.` });
// For a place-value question: the right answer names the place and does not multiply the digit by it.
const placeOnlyWhy = (n, p) => ({ [S(3)]: `You named the place itself, the ${PLACE_NAMES[p]} place, not ${digitAt(n, p)} × ${fmt(10 ** p)}.` });
// For the "hence" parts: the two total values are already on the page, so every step gets a line that fits.
const combineWhy = (a, b, verb, ans) => ({
  [S(1)]: 'You kept every digit inside its own group of three while you worked.',
  [S(2)]: `You matched each digit to its place before ${verb === 'difference' ? 'subtracting' : 'adding'}: ${fmt(a)} and ${fmt(b)}.`,
  [S(3)]: `You ${verb === 'difference' ? 'subtracted' : 'added'} the two total values: ${fmt(a)} ${verb === 'difference' ? '−' : '+'} ${fmt(b)} = ${fmt(ans)}.`,
});
const zeroWhy = (n, p) => ({
  [S(1)]: 'You changed the digit inside its group and left the other groups alone.',
  [S(2)]: `You found the ${PLACE_NAMES[p]} place and put 0 there: ${fmt(n - totalValue(n, p))}.`,
  [S(3)]: `You took the digit's total value away: ${fmt(n)} − ${fmt(totalValue(n, p))} = ${fmt(n - totalValue(n, p))}.`,
});

const totalPart = (n, p, prompt, extra = {}, order) => ({
  ...extra,
  prompt,
  answer: rat(totalValue(n, p)),
  check: rat(totalValueCheck(n, p)),
  why: { ...groupWhy(n), ...placeWhy(n, p), ...totalWhy(n, p) },
  distractors: take(rat(totalValue(n, p)), totalCands(n, p, order)),
});
const placePart = (n, p, prompt, extra = {}, order) => ({
  ...extra,
  prompt,
  answer: rat(10 ** p),
  check: rat(Number('1' + '0'.repeat(p))),
  why: { ...groupWhy(n), ...placeWhy(n, p), ...placeOnlyWhy(n, p) },
  distractors: take(rat(10 ** p), placeCands(n, p, order)),
});

// ---- sampling ----
// A number of the given length whose digit at place p is non-zero and appears only once in the number.
function sampleNumber(rng, len, pLo, pHi) {
  for (let i = 0; i < 2000; i++) {
    const digits = [rng.int(1, 9)];
    for (let k = 1; k < len; k++) digits.push(rng.int(0, 9));
    const p = rng.int(pLo, Math.min(pHi, len - 1));
    const d = digits[len - 1 - p];
    if (d === 0 || digits.filter((x) => x === d).length !== 1) continue;
    return { n: Number(digits.join('')), p };
  }
  return { n: 8452630, p: 4 };
}
// Two places in one number, with different single-use digits, p1 above p2.
function sampleTwo(rng, len, p1Lo, p1Hi, p2Lo, p2Hi) {
  for (let i = 0; i < 4000; i++) {
    const digits = [rng.int(1, 9)];
    for (let k = 1; k < len; k++) digits.push(rng.int(0, 9));
    const p1 = rng.int(p1Lo, Math.min(p1Hi, len - 1)), p2 = rng.int(p2Lo, p2Hi);
    if (p1 <= p2) continue;
    const d1 = digits[len - 1 - p1], d2 = digits[len - 1 - p2];
    if (d1 === 0 || d2 === 0 || d1 === d2) continue;
    if (digits.filter((x) => x === d1).length !== 1 || digits.filter((x) => x === d2).length !== 1) continue;
    return { n: Number(digits.join('')), p1, p2 };
  }
  return { n: 38064250, p1: 7, p2: 4 };
}

export default {
  nodeId: N,
  steps: [S(1), S(2), S(3)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'gave the digit itself as its value', step: S(3), reveals: ['ROOT-place-value-of-4-6-digit-numbers'], feedback: 'The digit alone is not its value. The question asks what it is worth here. Which column is it in?' },
    [M(2)]: { id: M(2), did: 'counted the digit as the tens place, ignoring the commas', step: S(2), reveals: ['WHL-7.01'], feedback: 'Is that big enough for a number with so many digits? Count the places from the right again.' },
    [M(3)]: { id: M(3), did: 'stopped at the group and took the digit as the group place', step: S(1), reveals: ['WHL-7.01'], feedback: 'The digit is in that group, but not in its first place. Which place inside the group is it?' },
    [M(4)]: { id: M(4), did: 'counted one place too far', step: S(2), reveals: ['WHL-7.01'], feedback: 'Count the places from the right: ones, tens, hundreds, then the next group. Which one is the digit?' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-total-4digit`, band: 'easy', kind: 'plain', wording: 'What is the total value of the digit',
      sample: (rng) => sampleNumber(rng, 4, 1, 3),
      build({ n, p }) {
        return { wording: 'What is the total value of the digit', parts: [totalPart(n, p, `What is the total value of the digit ${digitAt(n, p)} in ${fmt(n)}?`, {}, [1, 2, 4, 3])] };
      },
    },
    {
      id: `${N}/t-easy-total-5digit`, band: 'easy', kind: 'plain', wording: 'Write the total value of the digit',
      sample: (rng) => sampleNumber(rng, 5, 2, 4),
      build({ n, p }) {
        return { wording: 'Write the total value of the digit', parts: [totalPart(n, p, `Write the total value of the digit ${digitAt(n, p)} in ${fmt(n)}.`, {}, [1, 4, 2, 3])] };
      },
    },
    {
      id: `${N}/t-easy-place-value`, band: 'easy', kind: 'plain', wording: 'Find the place value of the digit',
      sample: (rng) => sampleNumber(rng, rng.int(5, 6), 2, 5),
      build({ n, p }) {
        return { wording: 'Find the place value of the digit', parts: [placePart(n, p, `Find the place value of the digit ${digitAt(n, p)} in ${fmt(n)}.`, {}, [1, 2, 4, 3])] };
      },
    },
    {
      id: `${N}/t-easy-word-town`, band: 'easy', kind: 'word', wording: 'What is the value of the digit',
      sample: (rng) => sampleNumber(rng, 5, 2, 4),
      build({ n, p }) {
        return {
          wording: 'What is the value of the digit',
          context: 'town',
          parts: [totalPart(n, p, `Imagine a town has ${fmt(n)} people. What is the value of the digit ${digitAt(n, p)} in the number of people?`, {}, [1, 2, 4, 3])],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-total-7digit`, band: 'standard', kind: 'plain', wording: 'Give the total value of the digit',
      sample: (rng) => sampleNumber(rng, 7, 3, 6),
      build({ n, p }) {
        return { wording: 'Give the total value of the digit', parts: [totalPart(n, p, `Give the total value of the digit ${digitAt(n, p)} in ${fmt(n)}.`, {}, [3, 4, 1, 2])] };
      },
    },
    {
      id: `${N}/t-std-total-8digit`, band: 'standard', kind: 'plain', wording: 'Write the total value of the digit',
      sample: (rng) => sampleNumber(rng, 8, 4, 7),
      build({ n, p }) {
        return { wording: 'Write the total value of the digit', parts: [totalPart(n, p, `Write the total value of the digit ${digitAt(n, p)} in ${fmt(n)}.`, {}, [3, 2, 4, 1])] };
      },
    },
    {
      id: `${N}/t-std-place-value`, band: 'standard', kind: 'plain', wording: 'Find the place value of the digit',
      sample: (rng) => sampleNumber(rng, rng.int(7, 8), 3, 7),
      build({ n, p }) {
        return { wording: 'Find the place value of the digit', parts: [placePart(n, p, `Find the place value of the digit ${digitAt(n, p)} in ${fmt(n)}.`, {}, [4, 3, 2, 1])] };
      },
    },
    {
      id: `${N}/t-std-word-crowd`, band: 'standard', kind: 'word', wording: 'What is the value of the digit',
      sample: (rng) => sampleNumber(rng, rng.int(5, 6), 2, 5),
      build({ n, p }) {
        return {
          wording: 'What is the value of the digit',
          context: 'crowd',
          parts: [totalPart(n, p, `Imagine ${fmt(n)} people came to a national football match. What is the value of the digit ${digitAt(n, p)} in the number of people?`, {}, [2, 3, 1, 4])],
        };
      },
    },
    {
      id: `${N}/t-std-word-budget`, band: 'standard', kind: 'word', wording: 'Write the total value of the digit',
      sample: (rng) => sampleNumber(rng, 8, 4, 7),
      build({ n, p }) {
        return {
          wording: 'Write the total value of the digit',
          context: 'budget',
          parts: [totalPart(n, p, `Imagine a county budget is KSh ${fmt(n)}. Write the total value of the digit ${digitAt(n, p)} in the budget.`, {}, [3, 1, 4, 2])],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-difference`, band: 'exam', kind: 'plain', wording: 'Write the total value of the digit',
      sample: (rng) => sampleTwo(rng, 8, 5, 7, 3, 5),
      build({ n, p1, p2 }) {
        const d1 = digitAt(n, p1), d2 = digitAt(n, p2);
        const ans = rat(totalValue(n, p1) - totalValue(n, p2));
        const cands = [1, 2, 3, 4].map((k) => ({ value: rat(Math.abs(wrongTotal(k, d1, p1) - wrongTotal(k, d2, p2))), mistake: M(k) })).filter((c) => c.value.n > 0);
        return {
          wording: 'Write the total value of the digit',
          stem: `The number is ${fmt(n)}.`,
          parts: [
            totalPart(n, p1, `Write the total value of the digit ${d1}.`, { label: '(a)', marks: 1 }, [3, 4, 1, 2]),
            totalPart(n, p2, `Write the total value of the digit ${d2}.`, { label: '(b)', marks: 1 }, [4, 3, 1, 2]),
            {
              label: '(c)', marks: 2,
              prompt: 'Hence find the difference between your answers to (a) and (b).',
              answer: ans,
              check: rat(Number(String(d1) + '0'.repeat(p1)) - Number(String(d2) + '0'.repeat(p2))),
              why: combineWhy(totalValue(n, p1), totalValue(n, p2), 'difference', totalValue(n, p1) - totalValue(n, p2)),
              distractors: take(ans, cands),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-replace-zero`, band: 'exam', kind: 'plain', wording: 'Hence find the number',
      sample: (rng) => sampleNumber(rng, rng.int(7, 8), 3, 6),
      build({ n, p }) {
        const d = digitAt(n, p);
        const ans = rat(n - totalValue(n, p));
        const s = String(n);
        const swapped = Number(s.slice(0, s.length - 1 - p) + '0' + s.slice(s.length - p));
        return {
          wording: 'Hence find the number',
          stem: `The number is ${fmt(n)}.`,
          parts: [
            totalPart(n, p, `Write the total value of the digit ${d}.`, { label: '(a)', marks: 1 }, [3, 4, 1, 2]),
            {
              label: '(b)', marks: 2,
              prompt: `Hence find the number that is left when the digit ${d} is changed to 0.`,
              answer: ans,
              check: rat(swapped),
              why: zeroWhy(n, p),
              distractors: take(ans, [1, 2, 3, 4].map((k) => ({ value: rat(n - wrongTotal(k, d, p)), mistake: M(k) }))),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-word-city`, band: 'exam', kind: 'word', wording: 'Write the place value of the digit',
      sample: (rng) => { // digit 2 or more, so the place value and the total value are different numbers
        for (let i = 0; i < 200; i++) { const s = sampleNumber(rng, rng.int(7, 8), 3, 6); if (digitAt(s.n, s.p) >= 2) return s; }
        return { n: 71959360, p: 5 };
      },
      build({ n, p }) {
        const d = digitAt(n, p);
        const ans = rat(totalValue(n, p));
        return {
          wording: 'Write the place value of the digit',
          context: 'city',
          stem: `Imagine a city has ${fmt(n)} people.`,
          parts: [
            placePart(n, p, `Write the place value of the digit ${d} in the number of people.`, { label: '(a)', marks: 1 }, [4, 3, 2, 1]),
            {
              label: '(b)', marks: 2,
              prompt: `Hence write the total value of the digit ${d}.`,
              answer: ans,
              check: rat(totalValueCheck(n, p)),
              why: { ...groupWhy(n), ...placeWhy(n, p), ...totalWhy(n, p) },
              distractors: take(ans, totalCands(n, p, [1, 2, 3, 4])),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-word-probe`, band: 'exam', kind: 'word', wording: 'Find the sum of the total values',
      sample: (rng) => sampleTwo(rng, 8, 4, 7, 2, 4),
      build({ n, p1, p2 }) {
        const d1 = digitAt(n, p1), d2 = digitAt(n, p2);
        const ans = rat(totalValue(n, p1) + totalValue(n, p2));
        const cands = [3, 4, 2, 1].map((k) => ({ value: rat(wrongTotal(k, d1, p1) + wrongTotal(k, d2, p2)), mistake: M(k) }));
        return {
          wording: 'Find the sum of the total values',
          context: 'probe',
          stem: `Imagine a space probe's counter reads ${fmt(n)} km.`,
          parts: [
            totalPart(n, p1, `Write the total value of the digit ${d1}.`, { label: '(a)', marks: 1 }, [3, 4, 1, 2]),
            totalPart(n, p2, `Write the total value of the digit ${d2}.`, { label: '(b)', marks: 1 }, [4, 3, 1, 2]),
            {
              label: '(c)', marks: 1,
              prompt: 'Hence find the sum of your answers to (a) and (b).',
              answer: ans,
              check: rat(Number(String(d1) + '0'.repeat(p1)) + Number(String(d2) + '0'.repeat(p2))),
              why: combineWhy(totalValue(n, p1), totalValue(n, p2), 'sum', totalValue(n, p1) + totalValue(n, p2)),
              distractors: take(ans, cands),
            },
          ],
        };
      },
    },
  ],
};
