// POW-7.04 Square root of a whole perfect square.
// answer = the number taken out of the prime pairs; check = a search for the whole number that squares to it.
// Mistakes m1-m4 are the lesson's mistake map; m5-m11 are extra slips that only the word questions can produce.
import { rat, primes, formatPrimes } from '../lib/answers.js';
import { take } from '../lib/qkit.js';
import { factors, factorTxt, sqRoot, distinctPrimes } from '../lib/pow.js';

const N = 'POW-7.04';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

// The other route: climb up the whole numbers until one squares to n.
function searchRoot(n) {
  let x = 1;
  while (x * x < n) x += 1;
  if (x * x !== n) throw new Error(`${n} is not a perfect square`);
  return x;
}
// Prime factors by dividing one prime at a time (the route the learner takes on paper).
function byDivision(n) {
  const f = {};
  let m = n;
  for (let p = 2; m > 1; p += 1) while (m % p === 0) { f[p] = (f[p] || 0) + 1; m /= p; }
  return f;
}
// The numbers taken out of the pairs, in order: 144 gives 2, 2, 3.
const takenFrom = (n) => {
  const f = factors(n);
  return Object.keys(f).map(Number).sort((a, b) => a - b)
    .flatMap((p) => Array.from({ length: Math.floor(f[p] / 2) }, () => p));
};

// Number-filled why lines for the four steps, for one number.
function rootWhy(n) {
  const r = sqRoot(n), taken = takenFrom(n);
  return {
    [S(1)]: `The root is the number that multiplies by itself to give ${n}.`,
    [S(2)]: `Split ${n} into prime factors: ${factorTxt(factors(n))}.`,
    [S(3)]: taken.length === 1
      ? `${n} = ${taken[0]} × ${taken[0]}. Take one ${taken[0]} from the pair, so the root is ${r}.`
      : `${n} = ${formatPrimes(primes(factors(n)))}. Take one from each pair: ${taken.join(' × ')} = ${r}.`,
    [S(4)]: `Squared it back: ${r} × ${r} = ${n}. ✓`,
  };
}

// The named wrong answers for a root, built from the number in the question.
// Order matters: take() keeps the first three usable ones, so the slips that fit any number come first.
function wrongRoots(n) {
  const r = sqRoot(n);
  return [
    [rat(n, 2), M(1)],
    [rat(distinctPrimes(n)), M(3)],
    [rat(n * n), M(2)],
    [rat(n), M(6)],
    [rat(4 * r), M(5)],
    [rat(r + 1), M(4)],
    [rat(r - 1), M(4)],
  ];
}
const asDist = (list) => list.map(([value, mistake]) => ({ value, mistake }));
// Keep only whole-number wrong answers: half of an odd square is not a slip a learner makes here.
const wholeOnly = (answer, list) => take(answer, asDist(list.filter(([v]) => v.d === 1)));
const rootDist = (n) => wholeOnly(rat(sqRoot(n)), wrongRoots(n));
// The squares on either side of the answer, first: the slip that comes from guessing without checking.
const nearDist = (n) => {
  const r = sqRoot(n);
  return wholeOnly(rat(r), [
    [rat(r + 1), M(4)],
    [rat(r - 1), M(4)],
    [rat(n, 2), M(1)],
    [rat(n * n), M(2)],
    [rat(n), M(6)],
  ]);
};
const sideDist = (n) => {
  const r = sqRoot(n);
  return wholeOnly(rat(r), [
    [rat(4 * r), M(5)],
    [rat(n), M(6)],
    [rat(n, 2), M(1)],
    [rat(n * n), M(2)],
    [rat(r - 1), M(4)],
  ]);
};


const node = {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'halved the number instead of taking its root', step: S(1), reveals: ['POW-7.01'], feedback: 'Square your answer. Do you get the number back? The root is the number that multiplies by itself.' },
    [M(2)]: { id: M(2), did: 'squared the number instead of taking its root', step: S(1), reveals: ['POW-7.01'], feedback: 'A square root goes the other way from squaring. The root of a big number is smaller than the number.' },
    [M(3)]: { id: M(3), did: 'took one number from the pairs and stopped', step: S(3), reveals: ['WHL-7.13'], feedback: 'There is more than one pair. Take one number from every pair, then multiply them.' },
    [M(4)]: { id: M(4), did: 'picked a square next door and did not check', step: S(4), reveals: ['POW-7.01'], feedback: 'Square your answer. Is that the number under the root?' },
    [M(5)]: { id: M(5), did: 'found the distance round the square instead of its side', step: S(1), reveals: [N], feedback: 'The area gives the side. Adding the four sides is the distance round the square.' },
    [M(6)]: { id: M(6), did: 'used the area where a length was asked for', step: S(4), reveals: [N], feedback: 'An area is a side squared. Find the root to get the side, and add four sides for the distance round.' },
    [M(7)]: { id: M(7), did: 'added the two sides instead of subtracting them', step: S(4), reveals: [N], feedback: 'How much longer asks for a difference, so subtract the shorter side from the longer one.' },
    [M(8)]: { id: M(8), did: 'multiplied the two side lengths instead of dividing them', step: S(3), reveals: ['ROOT-multiplication-facts'], feedback: 'How many fit along one side is a division: the long side shared into the short ones.' },
    [M(9)]: { id: M(9), did: 'divided the two areas instead of the two sides', step: S(2), reveals: [N], feedback: 'The areas are squared lengths. Compare the sides with each other, then square that.' },
    [M(10)]: { id: M(10), did: 'counted the tiles along one side only', step: S(4), reveals: [N], feedback: 'The floor is a square of tiles, so square the number along one side.' },
    [M(11)]: { id: M(11), did: 'worked out the cost of one side instead of the whole fence', step: S(3), reveals: [N], feedback: 'The fence goes right round, so use the perimeter, not one side.' },
    [M(12)]: { id: M(12), did: 'left a prime out of the factorisation', step: S(2), reveals: ['WHL-7.13'], feedback: 'Every prime of the number has to appear. Divide again and check nothing is left over.' },
    [M(13)]: { id: M(13), did: 'added the numbers along the two sides instead of multiplying them', step: S(4), reveals: ['ROOT-multiplication-facts'], feedback: 'A square of tiles has as many rows as columns, so the count is multiplied, not added.' },
    [M(14)]: { id: M(14), did: 'stopped at the distance round and forgot the cost of each metre', step: S(3), reveals: [N], feedback: 'The distance round is only the number of metres. Multiply it by the cost of one metre.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-root-plain`, band: 'easy', kind: 'plain', wording: 'Find the square root',
      sample: (rng) => ({ r: rng.pick([4, 5, 6, 7, 8, 9, 10, 11, 12]) }),
      build({ r }) {
        const n = r * r;
        return {
          wording: 'Find the square root',
          parts: [{
            prompt: `Find √${n}.`,
            answer: rat(r), check: rat(searchRoot(n)),
            why: rootWhy(n),
            distractors: rootDist(n),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-what-number`, band: 'easy', kind: 'plain', wording: 'What number multiplied by itself',
      sample: (rng) => ({ r: rng.pick([5, 6, 7, 8, 9, 10, 11, 12]) }),
      build({ r }) {
        const n = r * r;
        return {
          wording: 'What number multiplied by itself',
          parts: [{
            prompt: `What number multiplied by itself gives ${n}?`,
            answer: rat(r), check: rat(searchRoot(n)),
            why: rootWhy(n),
            distractors: nearDist(n),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-plot-side`, band: 'easy', kind: 'word', wording: 'Find the side of the square',
      sample: (rng) => ({ r: rng.pick([4, 5, 6, 7, 8, 9, 10]) }),
      build({ r }) {
        const n = r * r;
        return {
          wording: 'Find the side of the square',
          context: 'square-plot',
          parts: [{
            prompt: `A square plot has an area of ${n} m^2. Find the length of one side in m. (Leave out the units when you type.)`,
            answer: rat(r), check: rat(searchRoot(n)),
            why: rootWhy(n),
            distractors: sideDist(n),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-evaluate`, band: 'easy', kind: 'plain', wording: 'Evaluate',
      sample: (rng) => ({ r: rng.pick([6, 7, 8, 9, 10, 11, 12]) }),
      build({ r }) {
        const n = r * r;
        return {
          wording: 'Evaluate',
          parts: [{
            prompt: `Evaluate √${n}.`,
            answer: rat(r), check: rat(searchRoot(n)),
            why: rootWhy(n),
            distractors: rootDist(n),
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-bigger`, band: 'standard', kind: 'plain', wording: 'Find the square root',
      sample: (rng) => ({ r: rng.pick([13, 14, 15, 16, 17, 18, 19, 21, 22, 24, 25, 26, 27, 28, 30]) }),
      build({ r }) {
        const n = r * r;
        return {
          wording: 'Find the square root',
          parts: [{
            prompt: `Find √${n}.`,
            answer: rat(r), check: rat(searchRoot(n)),
            why: rootWhy(n),
            distractors: rootDist(n),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-index-form`, band: 'standard', kind: 'plain', wording: 'Index form first, then root',
      sample: (rng) => ({ r: rng.pick([18, 24, 30, 36, 42, 45, 48, 60, 63, 72, 75, 84]) }),
      build({ r }) {
        const n = r * r;
        const f = factors(n);
        const ps = Object.keys(f).map(Number).sort((a, b) => a - b);
        const halved = Object.fromEntries(ps.map((p) => [p, f[p] / 2]));
        const dropped = Object.fromEntries(ps.slice(0, -1).map((p) => [p, f[p]]));
        return {
          wording: 'Index form first, then root',
          parts: [
            {
              label: '(a)',
              prompt: `Write ${n} as a product of prime factors, in index form.`,
              answer: primes(f), check: primes(byDivision(n)),
              why: { [S(2)]: `Repeated division into primes gives ${factorTxt(f)}, which is ${formatPrimes(primes(f))} in index form.` },
              distractors: take(primes(f), [
                { value: primes(halved), mistake: M(3) },
                { value: primes(dropped), mistake: M(12) },
                { value: primes(Object.fromEntries(ps.map((p) => [p, 1]))), mistake: M(12) },
              ]),
            },
            {
              label: '(b)',
              prompt: `Hence find √${n}.`,
              answer: rat(r), check: rat(searchRoot(n)),
              why: rootWhy(n),
              distractors: rootDist(n),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-std-tile-area`, band: 'standard', kind: 'word', wording: 'Find the side of the square',
      sample: (rng) => ({ r: rng.pick([13, 14, 15, 16, 17, 19, 21, 23]) }),
      build({ r }) {
        const n = r * r;
        return {
          wording: 'Find the side of the square',
          context: 'square-tile-area',
          parts: [{
            prompt: `A square tile has an area of ${n} cm^2. Find the length of one side in cm. (Leave out the units when you type.)`,
            answer: rat(r), check: rat(searchRoot(n)),
            why: rootWhy(n),
            distractors: sideDist(n),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-evaluate`, band: 'standard', kind: 'plain', wording: 'Evaluate',
      sample: (rng) => ({ r: rng.pick([31, 32, 33, 34, 35, 36, 37, 38, 39, 41, 42, 44, 45]) }),
      build({ r }) {
        const n = r * r;
        return {
          wording: 'Evaluate',
          parts: [{
            prompt: `Evaluate √${n}.`,
            answer: rat(r), check: rat(searchRoot(n)),
            why: rootWhy(n),
            distractors: rootDist(n),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-side-perimeter`, band: 'standard', kind: 'word', wording: 'Side, then the distance round',
      sample: (rng) => ({ r: rng.pick([12, 13, 14, 15, 16, 17, 18, 19]) }),
      build({ r }) {
        const n = r * r;
        return {
          wording: 'Side, then the distance round',
          context: 'square-garden',
          stem: `A square vegetable garden has an area of ${n} m^2.`,
          parts: [
            {
              label: '(a)',
              prompt: 'Find the length of one side of the garden in m. (Leave out the units when you type.)',
              answer: rat(r), check: rat(searchRoot(n)),
              why: rootWhy(n),
              distractors: sideDist(n),
            },
            {
              label: '(b)',
              prompt: 'Find the distance once round the garden in m. (Leave out the units when you type.)',
              answer: rat(4 * r), check: rat([1, 2, 3, 4].reduce((s, k) => s + searchRoot(n), 0)),
              why: { [S(4)]: `Four sides of ${r} m: ${r} + ${r} + ${r} + ${r} = ${4 * r}.` },
              distractors: take(rat(4 * r), [
                { value: rat(r), mistake: M(5) },
                { value: rat(n), mistake: M(6) },
                { value: rat(4 * n), mistake: M(2) },
              ]),
            },
          ],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-factors-root-fence`, band: 'exam', kind: 'word', wording: 'Factors, root, then the fence',
      sample: (rng) => ({ r: rng.pick([18, 24, 30, 36, 42, 45, 48]) }),
      build({ r }) {
        const n = r * r;
        const f = factors(n);
        const ps = Object.keys(f).map(Number).sort((a, b) => a - b);
        return {
          wording: 'Factors, root, then the fence',
          context: 'field-fenced',
          stem: `A square field has an area of ${n} m^2.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Write ${n} as a product of prime factors, in index form.`,
              answer: primes(f), check: primes(byDivision(n)),
              why: { [S(2)]: `Repeated division into primes gives ${factorTxt(f)}, which is ${formatPrimes(primes(f))} in index form.` },
              distractors: take(primes(f), [
                { value: primes(Object.fromEntries(ps.map((p) => [p, f[p] / 2]))), mistake: M(3) },
                { value: primes(Object.fromEntries(ps.slice(0, -1).map((p) => [p, f[p]]))), mistake: M(12) },
              ]),
            },
            {
              label: '(b)', marks: 2,
              prompt: 'Hence find the length of one side of the field in m. (Leave out the units when you type.)',
              answer: rat(r), check: rat(searchRoot(n)),
              why: rootWhy(n),
              distractors: sideDist(n),
            },
            {
              label: '(c)', marks: 1,
              prompt: 'Find the length of fence needed to go once round the field, in m. (Leave out the units when you type.)',
              answer: rat(4 * r), check: rat([1, 2, 3, 4].reduce((s) => s + searchRoot(n), 0)),
              why: { [S(4)]: `Four sides of ${r} m: ${r} + ${r} + ${r} + ${r} = ${4 * r}.` },
              distractors: take(rat(4 * r), [
                { value: rat(r), mistake: M(5) },
                { value: rat(n), mistake: M(6) },
                { value: rat(4 * n), mistake: M(2) },
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-two-plots`, band: 'exam', kind: 'word', wording: 'Two square plots',
      sample: (rng) => {
        const r1 = rng.pick([9, 11, 12, 13, 14, 15, 16]);
        return { r1, r2: r1 + rng.pick([3, 5, 6, 7, 9]) };
      },
      build({ r1, r2 }) {
        const n1 = r1 * r1, n2 = r2 * r2;
        return {
          wording: 'Two square plots',
          context: 'two-plots',
          stem: `Two square plots: the first has an area of ${n1} m^2 and the second has an area of ${n2} m^2.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: 'Find the length of one side of the first plot in m. (Leave out the units when you type.)',
              answer: rat(r1), check: rat(searchRoot(n1)),
              why: rootWhy(n1),
              distractors: sideDist(n1),
            },
            {
              label: '(b)', marks: 1,
              prompt: 'Find the length of one side of the second plot in m. (Leave out the units when you type.)',
              answer: rat(r2), check: rat(searchRoot(n2)),
              why: rootWhy(n2),
              distractors: sideDist(n2),
            },
            {
              label: '(c)', marks: 2,
              prompt: 'How much longer is a side of the second plot than a side of the first? Give your answer in m. (Leave out the units when you type.)',
              answer: rat(r2 - r1), check: rat(searchRoot(n2) - searchRoot(n1)),
              why: { [S(4)]: `The sides are ${r2} m and ${r1} m, so ${r2} − ${r1} = ${r2 - r1}.` },
              distractors: take(rat(r2 - r1), [
                { value: rat(r1 + r2), mistake: M(7) },
                { value: rat(n2 - n1), mistake: M(9) },
                { value: rat(n2), mistake: M(6) },
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-square-tiles`, band: 'exam', kind: 'word', wording: 'Tiles on a square floor',
      sample: (rng) => {
        const a = rng.pick([2, 3, 4, 5, 6]);
        return { a, k: rng.pick([4, 5, 6, 7, 8, 9, 10, 12]) };
      },
      build({ a, k }) {
        const b = a * k, A = a * a, B = b * b, count = k * k;
        return {
          wording: 'Tiles on a square floor',
          context: 'tiles-floor',
          stem: `Square tiles of area ${A} cm^2 are used to cover a square floor of area ${B} cm^2, with no gaps.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: 'Find the length of one side of a tile in cm. (Leave out the units when you type.)',
              answer: rat(a), check: rat(searchRoot(A)),
              why: rootWhy(A),
              distractors: sideDist(A),
            },
            {
              label: '(b)', marks: 1,
              prompt: 'Find the length of one side of the floor in cm. (Leave out the units when you type.)',
              answer: rat(b), check: rat(searchRoot(B)),
              why: rootWhy(B),
              distractors: sideDist(B),
            },
            {
              label: '(c)', marks: 2,
              prompt: 'How many tiles cover the floor?',
              answer: rat(count), check: rat((searchRoot(B) / searchRoot(A)) ** 2),
              why: { [S(4)]: `Each side of the floor takes ${b} ÷ ${a} = ${k} tiles, so the floor takes ${k} × ${k} = ${count}.` },
              distractors: take(rat(count), [
                { value: rat(k), mistake: M(10) },
                { value: rat(a * b), mistake: M(8) },
                { value: rat(2 * k), mistake: M(13) },
              ]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-fence-cost`, band: 'exam', kind: 'word', wording: 'Fence round a square plot',
      sample: (rng) => ({ r: rng.pick([11, 12, 13, 14, 15, 16, 18, 20]), c: rng.pick([40, 50, 60, 80]) }),
      build({ r, c }) {
        const n = r * r, round = 4 * r, cost = round * c;
        return {
          wording: 'Fence round a square plot',
          context: 'fence-cost',
          stem: `A square plot has an area of ${n} m^2. A fence costs KSh ${c} for each metre.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: 'Find the length of one side of the plot in m. (Leave out the units when you type.)',
              answer: rat(r), check: rat(searchRoot(n)),
              why: rootWhy(n),
              distractors: sideDist(n),
            },
            {
              label: '(b)', marks: 1,
              prompt: 'Find the distance once round the plot in m. (Leave out the units when you type.)',
              answer: rat(round), check: rat([1, 2, 3, 4].reduce((s) => s + searchRoot(n), 0)),
              why: { [S(4)]: `Four sides of ${r} m: ${r} + ${r} + ${r} + ${r} = ${round}.` },
              distractors: take(rat(round), [
                { value: rat(r), mistake: M(5) },
                { value: rat(n), mistake: M(6) },
                { value: rat(4 * n), mistake: M(2) },
              ]),
            },
            {
              label: '(c)', marks: 2,
              prompt: 'Find the cost of fencing right round the plot, in KSh.',
              answer: rat(cost), check: rat(c * [1, 2, 3, 4].reduce((s) => s + searchRoot(n), 0)),
              why: { [S(3)]: `${round} m of fence at KSh ${c} a metre: ${round} × ${c} = ${cost}.` },
              distractors: take(rat(cost), [
                { value: rat(r * c), mistake: M(11) },
                { value: rat(n * c), mistake: M(6) },
                { value: rat(round), mistake: M(14) },
              ]),
            },
          ],
        };
      },
    },
    // __END__


  ],
};

export default node;


