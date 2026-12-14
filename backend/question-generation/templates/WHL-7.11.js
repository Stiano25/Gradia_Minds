// WHL-7.11 Divisibility test for 6: the number must pass the test for 2 AND the test for 3.
// answer = the verdict of the two tests; check = the same answer from n % 6 (or from dividing).
import { rat } from '../lib/answers.js';
import { fmt, take, digitSum, listWords } from '../lib/whlkit.js';

const N = 'WHL-7.11';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const dm = (k, v) => ({ value: rat(v), mistake: M(k) });
// 0 is a real answer here ("it divides exactly"), so a wrong answer of 0 must be allowed.
const dN = (k, v) => (Number.isInteger(v) && v >= 0 ? dm(k, v) : null);

const EVENS = [0, 2, 4, 6, 8];
const ODDS = [1, 3, 5, 7, 9];
const isEven = (n) => n % 2 === 0;
const sumOk = (n) => digitSum(n) % 3 === 0;

// ---- the hidden last digit ----
// ■ is always the ones digit, so the test for 2 is "■ is even" and the test for 3 is
// "the digit sum is in the 3 times table". The digits that pass both are listed here.
const maskNum = (mask, d) => Number(mask.map((x) => (x === 'x' ? String(d) : x)).join(''));
const maskTxt = (mask) => mask.map((x) => (x === 'x' ? '■' : x)).join('');
const baseSum = (mask) => mask.reduce((s, x) => s + (x === 'x' ? 0 : Number(x)), 0);
const okDigits = (mask) => EVENS.filter((d) => (baseSum(mask) + d) % 3 === 0);
// Independent route: try all ten digits and keep the ones that really divide by 6.
const digitByDivide = (mask) => EVENS.concat(ODDS).sort((a, b) => a - b).filter((d) => maskNum(mask, d) % 6 === 0);

function digitPart(mask, pick = 'smallest', extra = {}) {
  const ok = okDigits(mask);
  if (pick === 'largest' && ok.length < 2) throw new Error(`${N}: ${maskTxt(mask)} has only one digit that works`);
  const B = baseSum(mask);
  const A = pick === 'smallest' ? ok[0] : ok[ok.length - 1];
  const n = maskNum(mask, A);
  const oddOk = ODDS.filter((d) => (B + d) % 3 === 0);
  const badEven = [8, 6, 4, 2, 0].find((d) => !ok.includes(d));
  const found = digitByDivide(mask);
  return {
    ...extra,
    prompt: extra.prompt || `The number ${maskTxt(mask)} is divisible by 6. Write the ${pick} digit ■ can be.`,
    answer: rat(A),
    check: rat(pick === 'smallest' ? found[0] : found[found.length - 1]),
    why: {
      [S(1)]: 'The last digit is ■ itself, so ■ must be even: 0, 2, 4, 6 or 8.',
      [S(2)]: `The digits you can see add to ${B}.`,
      [S(3)]: `${B} + ${A} = ${B + A}, which is in the 3 times table.`,
      [S(4)]: `Both tests pass: ${fmt(n)} is even and its digit sum is ${B + A}, so ${fmt(n)} ÷ 6 = ${fmt(n / 6)}. ✓`,
    },
    distractors: take(rat(A), [
      dm(1, oddOk[oddOk.length - 1]), // an odd digit that keeps the digit sum in the 3 table
      dm(1, oddOk[0]),
      dN(2, badEven),                 // an even digit, but the digit sum is not in the 3 table
      dN(3, 6),                       // "the last digit must be 6"
    ]),
  };
}

// ---- which of these numbers divides by 6 ----
function whichPart(nums, extra = {}) {
  const ok = nums.filter((x) => isEven(x) && sumOk(x));
  if (ok.length !== 1) throw new Error(`${N}: ${nums.join(', ')} needs exactly one multiple of 6`);
  const A = ok[0];
  // Why a wrong number looks tempting: it passed one of the two tests.
  const whyWrong = (x) => (x % 10 === 6 && !sumOk(x) ? 3 : isEven(x) ? 2 : 1);
  return {
    ...extra,
    prompt: extra.prompt || `Which of these numbers is divisible by 6: ${listWords(nums.map((x) => fmt(x)))}?`,
    answer: rat(A),
    check: rat(nums.find((x) => x % 6 === 0)),
    why: {
      [S(1)]: `${fmt(A)} ends in ${A % 10}, an even digit, so it passes the test for 2.`,
      [S(2)]: `Its digits add to ${digitSum(A)}.`,
      [S(3)]: `${digitSum(A)} is in the 3 times table, so it passes the test for 3.`,
      [S(4)]: `Both tests pass, so ${fmt(A)} divides by 6: ${fmt(A)} ÷ 6 = ${fmt(A / 6)}. ✓`,
    },
    distractors: take(rat(A), nums.filter((x) => x !== A).map((x) => dm(whyWrong(x), x))),
  };
}

// ---- how many of a list divide by 6 ----
function countPart(nums, extra = {}) {
  const A = nums.filter((x) => isEven(x) && sumOk(x)).length;
  return {
    ...extra,
    prompt: extra.prompt || `How many of these numbers are divisible by 6: ${listWords(nums.map((x) => fmt(x)))}?`,
    answer: rat(A),
    check: rat(nums.filter((x) => x % 6 === 0).length),
    why: {
      [S(4)]: `Check each number for 2 and for 3. ${A} of the ${nums.length} ${A === 1 ? 'passes' : 'pass'} both checks.`,
    },
    distractors: take(rat(A), [
      dN(1, nums.filter(sumOk).length),                 // counted the digit-sum test only
      dN(2, nums.filter(isEven).length),               // counted the last-digit test only
      dN(3, nums.filter((x) => x % 10 === 6).length),  // counted the numbers ending in 6
    ]),
  };
}

// ---- the remainder when a number is divided by 6 ----
// Wrong remainders that a half-done test produces. Duplicates are dropped, so a number
// is only asked about when at least two of them survive.
function remDistractors(n) {
  const r = n % 6;
  const zeroTag = isEven(n) ? 2 : 1; // the test that did pass
  const slip = r + 1 <= 5 ? r + 1 : r - 1; // counted the leftover one too high
  const list = [[4, n % 3], [5, 0], [zeroTag, n % 2], [6, slip], [6, r - 1]]; // ... or one too low
  return list.filter(([, v], i) => v !== r && list.findIndex(([, w]) => w === v) === i);
}

function remPart(n, extra = {}) {
  const r = n % 6;
  if (r === 0) throw new Error(`${N}: ${n} divides exactly, so it is not a remainder question`);
  const q = (n - r) / 6;
  return {
    ...extra,
    prompt: extra.prompt || `Write the remainder when ${fmt(n)} is divided by 6.`,
    answer: rat(r),
    check: rat(n - 6 * Math.floor(n / 6)),
    why: {
      [S(1)]: `The last digit is ${n % 10}, so ${fmt(n)} is ${isEven(n) ? 'even and passes the test for 2' : 'odd and fails the test for 2'}.`,
      [S(2)]: `Its digits add to ${digitSum(n)}.`,
      [S(3)]: `The digits of ${fmt(n)} add to ${digitSum(n)}, which is ${sumOk(n) ? 'in' : 'not in'} the 3 times table.`,
      [S(4)]: `${fmt(n)} = 6 × ${fmt(q)} + ${r}, so the remainder is ${r}. ✓`,
    },
    distractors: take(rat(r), remDistractors(n).map(([k, v]) => dN(k, v))),
  };
}

// ---- the numbers the questions are built from ----
const masks = (xs) => xs.map((s) => s.split(''));
// ■ is the ones digit, so the test for 2 really is "■ is even" and the test for 3 is the digit sum.
const M3 = masks([
  '59x', '29x', '14x', '41x', '97x', '52x', '94x', '61x', '25x', '63x', '48x', '36x', '75x', '81x', '72x',
  '37x', '46x', '58x', '64x', '73x', '85x', '92x', '17x', '28x', '39x', '51x', '13x', '26x', '49x', '76x',
]);
const M4 = masks([
  '749x', '638x', '361x', '685x', '193x', '568x', '247x', '123x', '825x', '537x', '174x', '462x', '279x', '942x', '726x',
  '139x', '248x', '357x', '426x', '513x', '671x', '728x', '835x', '947x', '158x', '269x', '384x', '495x', '517x', '629x',
]);
// "Write the largest digit" needs two digits that both work; "smallest" is safe on any mask.
const M3BIG = M3.filter((m) => okDigits(m).length > 1);
const M4BIG = M4.filter((m) => okDigits(m).length > 1);
// Which-of-these sets: exactly one number divides by 6, and every other number passes one test only.
const WHICH3 = [[102, 104, 105], [468, 470, 471], [832, 834, 837], [144, 146, 147], [252, 254, 255], [336, 338, 339]];
const WHICH3B = [[204, 206, 207], [312, 314, 317], [528, 530, 531]];
const WHICH4 = [
  [1876, 1896, 1898, 1899], [2986, 3006, 3008, 3009], [4096, 4116, 4118, 4119],
  [5476, 5496, 5498, 5499], [6706, 6726, 6728, 6729], [7936, 7956, 7958, 7959], [9166, 9186, 9188, 9189],
  [1256, 1260, 1262, 1263], [3096, 3104, 3105, 3106], [4836, 4844, 4845, 4846], [7512, 7514, 7515, 7516],
  [8646, 8650, 8655, 8656], [1976, 1980, 1982, 1983], [6216, 6224, 6225, 6226],
];
// Counting sets: the wrong-method counts (digit sum only, even only, ends in 6) are all different.
const COUNT3 = [
  [263, 264, 268], [432, 434, 437], [458, 459, 462], [497, 498, 502], [653, 654, 658], [822, 824, 827],
  [702, 704, 710], [804, 820, 823], [918, 920, 921], [606, 608, 612],
];
const COUNT4 = [
  [1413, 1416, 1419, 1422], [1608, 1612, 1613, 1617], [1764, 1768, 1769, 1773], [1777, 1778, 1782, 1784],
  [1803, 1806, 1809, 1812], [1998, 2002, 2003, 2007], [6008, 6012, 6013, 6017], [6112, 6114, 6117, 6119],
  [6164, 6168, 6169, 6173], [6398, 6402, 6403, 6407], [6502, 6504, 6507, 6509], [6554, 6558, 6559, 6563],
];
// Remainders: never a multiple of 6, and exactly one of the two tests passes,
// so "it must go in exactly" is a tempting wrong answer.
const REMS = [
  5530, 3875, 1816, 8673, 791, 928, 1613, 1750, 2435, 2572, 3257, 3394,
  4079, 4216, 4901, 5038, 1286, 3614, 4825, 6592,
  1234, 2468, 3524, 4726, 5812, 3421, 5432, 6789, 9312, 8421, 9164, 1478,
  3698, 4826, 5936, 6142, 2187, 4315, 5723, 6951,
].filter((n) => n % 6 !== 0 && isEven(n) !== sumOk(n) && remDistractors(n).length >= 2);

export default {
  nodeId: N,
  // s1 last digit even; s2 add the digits; s3 digit sum in the 3 table; s4 both passed, say so
  steps: [S(1), S(2), S(3), S(4)],
  stepBoxes: [
    { id: S(1), text: 'Look at the last digit: is it even (0, 2, 4, 6, 8)?', stepDown: 'WHL-7.08' },
    { id: S(2), text: 'Add all the digits to get the digit sum', stepDown: 'ROOT-add-several-digits' },
    { id: S(3), text: 'Is the digit sum in the 3 times table?', stepDown: 'WHL-7.09' },
    { id: S(4), text: 'Divisible by 6 only if both tests pass. State the verdict.', stepDown: `stay (${N})` },
  ],
  mistakes: {
    [M(1)]: { id: M(1), did: 'used only the digit sum test and skipped the even check', step: S(1), reveals: [N, 'WHL-7.08'], feedback: 'A digit sum in the 3 table is only half of the test. 747 ends in 7, and 6 is in the 2 times table, so the number must be even as well.' },
    [M(2)]: { id: M(2), did: 'picked the biggest even digit and never added the digits', step: S(3), reveals: [N, 'WHL-7.09'], feedback: 'Even is only the first gate. Add the digits and check the 3 times table as well: 748 gives 7 + 4 + 8 = 19, and 19 is not in the 3 times table.' },
    [M(3)]: { id: M(3), did: 'thought the last digit must be 6', step: S(4), reveals: [N], feedback: 'The 6 times table ends in 6, 2, 8, 4, 0. The last digit tells you about 2 only, so test for 2 and for 3.' },
    [M(4)]: { id: M(4), did: 'found the digit for the test for 3 and forgot the even check', step: S(1), reveals: [N, 'WHL-7.08'], feedback: '741 is odd, and an odd number is never in the 6 times table. The 3 test on its own leaves a remainder by 3, which is not the remainder by 6.' },
    [M(5)]: { id: M(5), did: 'took 0 as even and "divisible by everything" without adding the digits', step: S(2), reveals: [N, 'ROOT-add-several-digits'], feedback: '0 is even, but the digits still have to add to a multiple of 3: 740 gives 7 + 4 + 0 = 11, and 11 is not in the 3 times table.' },
    [M(6)]: { id: M(6), did: 'counted the leftover as one more (or one less) than it really is', step: S(4), reveals: [N], feedback: 'Count the full sixes first, then the leftover: 1,816 = 6 × 302 + 4, so 302 full sixes leave 4. The leftover is never rounded up or down.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-digit`, band: 'easy', kind: 'plain', wording: 'Find the digit that makes it divisible by 6',
      sample: (rng) => ({ mask: rng.pick(M3) }),
      build({ mask }) {
        return {
          wording: 'Find the digit that makes it divisible by 6',
          parts: [digitPart(mask)],
        };
      },
    },
    {
      id: `${N}/t-easy-which`, band: 'easy', kind: 'plain', wording: 'Which of these numbers is divisible by 6',
      sample: (rng) => ({ nums: rng.pick(WHICH3) }),
      build({ nums }) {
        return {
          wording: 'Which of these numbers is divisible by 6',
          parts: [whichPart(nums)],
        };
      },
    },
    {
      id: `${N}/t-easy-count`, band: 'easy', kind: 'plain', wording: 'How many of these are divisible by 6',
      sample: (rng) => ({ nums: rng.pick(COUNT3) }),
      build({ nums }) {
        return {
          wording: 'How many of these are divisible by 6',
          parts: [countPart(nums)],
        };
      },
    },
    {
      id: `${N}/t-easy-remainder`, band: 'easy', kind: 'plain', wording: 'Write the remainder when the number is divided by 6',
      sample: (rng) => ({ n: rng.pick(REMS) }),
      build({ n }) {
        return {
          wording: 'Write the remainder when the number is divided by 6',
          parts: [remPart(n)],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-which`, band: 'standard', kind: 'plain', wording: 'Which of these numbers is a multiple of 6',
      sample: (rng) => ({ nums: rng.pick(WHICH4) }),
      build({ nums }) {
        return {
          wording: 'Which of these numbers is a multiple of 6',
          parts: [whichPart(nums, { prompt: `Which of these numbers is a multiple of 6: ${listWords(nums.map((x) => fmt(x)))}?` })],
        };
      },
    },
    {
      id: `${N}/t-std-digit`, band: 'standard', kind: 'plain', wording: 'One digit is rubbed out of a four-digit number',
      sample: (rng) => ({ mask: rng.pick(M4) }),
      build({ mask }) {
        return {
          wording: 'One digit is rubbed out of a four-digit number',
          parts: [digitPart(mask, 'smallest', { prompt: `A four-digit number reads ${mask.map((x) => (x === 'x' ? '■' : x)).join('')}, and it is divisible by 6. Write the smallest digit that ■ can be.` })],
        };
      },
    },
    {
      id: `${N}/t-std-count`, band: 'standard', kind: 'plain', wording: 'Test a row of numbers for 6',
      sample: (rng) => ({ nums: rng.pick(COUNT4) }),
      build({ nums }) {
        return {
          wording: 'Test a row of numbers for 6',
          parts: [countPart(nums, { prompt: `Test the row ${listWords(nums.map((x) => fmt(x)))}. How many of the four numbers are divisible by 6?` })],
        };
      },
    },
    {
      id: `${N}/t-std-boxes`, band: 'standard', kind: 'word', wording: 'Mandazi packed in boxes of six',
      sample: (rng) => ({ n: rng.pick(REMS) }),
      build({ n }) {
        return {
          wording: 'Mandazi packed in boxes of six',
          context: 'boxes',
          stem: `Imagine a shop in Nairobi packs mandazi in full boxes of 6. One morning the shop has ${fmt(n)} mandazi.`,
          parts: [remPart(n, { prompt: 'How many mandazi will be left over? Write the remainder when the number of mandazi is divided by 6.' })],
        };
      },
    },
    {
      id: `${N}/t-std-crates`, band: 'standard', kind: 'word', wording: 'A crate label with a digit rubbed off',
      sample: (rng) => ({ mask: rng.pick(M4) }),
      build({ mask }) {
        return {
          wording: 'A crate label with a digit rubbed off',
          context: 'crates',
          stem: `Imagine robots stack crates in rows of 6. The label on one crate shows ${mask.map((x) => (x === 'x' ? '■' : x)).join('')} crates in the store, but the last digit has been rubbed off. The store manager knows the number of crates divides by 6 exactly.`,
          parts: [digitPart(mask, 'smallest', { prompt: 'Write the smallest digit the rubbed-off ■ can be.' })],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-digit-which`, band: 'exam', kind: 'plain', wording: 'Missing digit, then pick the multiple',
      sample: (rng) => ({ mask: rng.pick(M4), nums: rng.pick(WHICH3) }),
      build({ mask, nums }) {
        const shown = mask.map((x) => (x === 'x' ? '■' : x)).join('');
        return {
          wording: 'Missing digit, then pick the multiple',
          parts: [
            digitPart(mask, 'smallest', { label: '(a)', marks: 2, prompt: `The number ${shown} is divisible by 6. Write the smallest digit that ■ can be.` }),
            whichPart(nums, { label: '(b)', marks: 2, prompt: `Which of ${listWords(nums.map((x) => fmt(x)))} is divisible by 6?` }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-largest`, band: 'exam', kind: 'plain', wording: 'Largest and smallest digit that both work',
      sample: (rng) => ({ mask: rng.pick(M4BIG) }),
      build({ mask }) {
        const shown = mask.map((x) => (x === 'x' ? '■' : x)).join('');
        return {
          wording: 'Largest and smallest digit that both work',
          parts: [
            digitPart(mask, 'largest', { label: '(a)', marks: 2, prompt: `The number ${shown} is divisible by 6. Write the largest digit that ■ can be.` }),
            digitPart(mask, 'smallest', { label: '(b)', marks: 1, prompt: 'Now write the smallest digit that ■ can be.' }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-rem-count`, band: 'exam', kind: 'plain', wording: 'Remainder first, then count the multiples',
      sample: (rng) => ({ n: rng.pick(REMS), nums: rng.pick(COUNT4) }),
      build({ n, nums }) {
        return {
          wording: 'Remainder first, then count the multiples',
          parts: [
            remPart(n, { label: '(a)', marks: 2, prompt: `Write the remainder when ${fmt(n)} is divided by 6.` }),
            countPart(nums, { label: '(b)', marks: 2, prompt: `How many of ${listWords(nums.map((x) => fmt(x)))} are divisible by 6?` }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-trays`, band: 'exam', kind: 'word', wording: 'Eggs in trays of six',
      sample: (rng) => ({ nums: rng.pick(WHICH3B), n: rng.pick(REMS) }),
      build({ nums, n }) {
        return {
          wording: 'Eggs in trays of six',
          context: 'eggs',
          stem: `Imagine a shop sells eggs in trays of 6. Three crates hold ${listWords(nums.map((x) => fmt(x)))} eggs, and a fourth crate holds ${fmt(n)} eggs.`,
          parts: [
            whichPart(nums, { label: '(a)', marks: 1, prompt: `Which of the first three crates holds a number of eggs that fills trays of 6 exactly? Choose from ${listWords(nums.map((x) => fmt(x)))}.` }),
            remPart(n, { label: '(b)', marks: 2, prompt: 'For the fourth crate, how many eggs are left over when they are packed in trays of 6? Write the remainder.' }),
          ],
        };
      },
    },
  ],
};
