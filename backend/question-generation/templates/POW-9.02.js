// POW-9.02 Cube root by factor method. Template module written from concept-brain/lessons/POW-9.02.md.
// answer = share the prime factors in threes (divide each index by 3); check = search for the whole number whose cube is N.
// Mistakes m1-m5 are the lesson's mistake map; m6-m12 are extra slips that only the exam parts can produce.
import { rat, primes, equal } from '../lib/answers.js';

const N = 'POW-9.02';
const M = (n) => `${N}/m${n}`;
const ROOT_FACTS = 'ROOT-multiplication-facts';

const wrongs = (answer, list) => {
  const out = [];
  for (const [value, mistake] of list) {
    if (equal(value, answer) || out.some((d) => equal(d.value, value))) continue;
    out.push({ value, mistake });
  }
  return out;
};
// prime factors of n as { prime: index }
const factorise = (n) => {
  const f = {};
  for (let p = 2; n > 1; p++) while (n % p === 0) { f[p] = (f[p] || 0) + 1; n /= p; }
  return f;
};
const value = (f) => Object.entries(f).reduce((v, [p, e]) => v * Number(p) ** e, 1);
const cubeOf = (a) => Object.fromEntries(Object.entries(factorise(a)).map(([p, e]) => [p, 3 * e])); // indices of a^3
const rootOf = (idx) => Object.fromEntries(Object.entries(idx).map(([p, e]) => [p, e / 3]));
const showPrimes = (idx) => primes(idx).t === 'primes' ? Object.keys(primes(idx).f).map((p) => (idx[p] === 1 ? p : `${p}^${idx[p]}`)).join(' × ') : '';
// the other route: search for the whole number whose cube is n
const searchRoot = (n) => { let x = 1; while (x * x * x < n) x++; if (x * x * x !== n) throw new Error(`${n} is not a cube`); return x; };
// Number-filled why lines for the three steps, from the primes of the number in the question.
// idx is the index form { prime: index } of that number.
const rootWhy = (idx, withForm = true) => {
  const ps = Object.keys(idx).map(Number).sort((a, b) => a - b);
  const out = {};
  if (withForm) out[`${N}/s1`] = `You wrote ${value(idx)} in index form: ${showPrimes(idx)}.`;
  const thirds = ps.map((p) => (idx[p] === 3 ? `${p}` : `${p}^${idx[p] / 3}`));
  out[`${N}/s2`] = `${value(idx)} = ${showPrimes(idx)}. Divide each index by 3 to get ${thirds.join(' × ')}.`;
  const kept = ps.map((p) => p ** (idx[p] / 3));
  out[`${N}/s3`] = kept.length === 1
    ? `${kept[0]} × ${kept[0]} × ${kept[0]} = ${value(idx)}, so the cube root is ${kept[0]}.`
    : `${value(idx)} = ${showPrimes(idx)}. The cube root is ${kept.join(' × ')} = ${kept.reduce((v, x) => v * x, 1)}.`;
  return out;
};
// a part that only asks for the index form
const formWhy = (idx) => ({
  [`${N}/s1`]: `You wrote ${value(idx)} in index form: ${showPrimes(idx)}.`,
  [`${N}/s2`]: `The question asks for index form, so stop at ${showPrimes(idx)}.`,
});
// a part that also takes the cube root of r^3 and multiplies by it
const timesRoot = (a, r) => ({
  [`${N}/s2`]: `∛${a ** 3} = ${a} and ∛${r ** 3} = ${r}, so multiply them: ${a} × ${r} = ${a * r}.`,
  [`${N}/s3`]: `∛${a ** 3} = ${a} and ∛${r ** 3} = ${r}, so the answer is ${a} × ${r} = ${a * r}.`,
});

// Wrong answers for the cube root of a number given by its prime indices (idx = {prime: index}).
const rootWrongs = (idx) => {
  const n = value(idx), ans = rat(value(rootOf(idx)));
  const ps = Object.keys(idx).map(Number).sort((a, b) => a - b);
  const list = [];
  if (n % 3 === 0) list.push([rat(n / 3), M(1)]);                                                  // divided the number by 3
  list.push([rat(ps.reduce((v, p) => v * p, 1)), M(2)]);                                           // each prime once
  list.push([rat(ps.reduce((v, p) => v * p ** Math.floor(idx[p] / 2), 1)), M(3)]);                 // halved the indices
  if (ps.length > 1) list.push([rat(ps.slice(0, -1).reduce((v, p) => v * p ** (idx[p] / 3), 1)), M(4)]); // dropped the last prime
  list.push([rat(ps.reduce((v, p) => v * p ** 2, 1)), M(5)]);                                      // squared each prime
  return wrongs(ans, list).slice(0, 4);
};
const showN = (n) => String(n);

const A_EASY = [4, 6, 8, 9, 10, 12, 14, 15];
const A_STD = [14, 15, 16, 18, 20, 21, 22, 24];
const PAIRS = [[2, 3], [2, 5], [2, 7], [3, 5], [3, 7], [5, 7]];
const EASY_POW = [[2, 2], [2, 3], [3, 2], [3, 3], [5, 2]]; // prime, e (the number is p^(3e))
const ORDERED = [2, 3, 5, 7].flatMap((p) => [2, 3, 5, 7].filter((q) => q !== p).map((q) => [p, q]));
const STD_PRIME_FORMS = ORDERED.flatMap(([p, q]) => [[6, 3], [3, 6], [6, 6]].map(([i, j]) => ({ p, q, i, j })))
  .filter((x) => (x.p ** (x.i / 3)) * (x.q ** (x.j / 3)) <= 150 && !(x.i === 3 && x.j === 3));
const STD_POWERS = [2, 3, 5, 7].flatMap((p) => [6, 9, 12].map((k) => ({ p, k }))).filter((x) => x.p ** (x.k / 3) <= 125);
const A_X1 = [10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 25, 30];
const A_X2 = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18];
const A_X3 = [4, 6, 8, 9, 10, 12, 14, 15];
const X4_FORMS = [2, 3, 5, 7].flatMap((p) => [2, 3, 5, 7].filter((q) => q !== p).map((q) => ({ p, q })))
  .filter((x) => x.p ** 6 * x.q ** 3 <= 100000);

export default {
  nodeId: N,
  steps: [`${N}/s1`, `${N}/s2`, `${N}/s3`],
  mistakes: {
    [M(1)]: { id: M(1), did: 'divided the number by three', step: `${N}/s2`, reveals: ['POW-9.01'], feedback: 'A cube root is not dividing by three. Find the number that, used three times in a multiplication, makes this number.' },
    [M(2)]: { id: M(2), did: 'kept each prime once and ignored the indices', step: `${N}/s2`, reveals: ['WHL-7.13'], feedback: 'Count the copies of each prime. For a cube root, take one from every group of three.' },
    [M(3)]: { id: M(3), did: 'halved the indices, as for a square root', step: `${N}/s2`, reveals: ['POW-9.01'], feedback: 'For a cube root, divide each index by three, not by two.' },
    [M(4)]: { id: M(4), did: 'left out the last prime', step: `${N}/s3`, reveals: [N], feedback: 'Every prime gives part of the root. Multiply all the primes you kept.' },
    [M(5)]: { id: M(5), did: 'gave each prime the index two', step: `${N}/s2`, reveals: ['POW-9.01'], feedback: 'Check the indices. Count the copies of each prime. For a cube root, divide each count by three.' },
    [M(6)]: { id: M(6), did: 'did not change the litres into cubic centimetres, so the edge is in the wrong unit', step: `${N}/s3`, reveals: ['ROOT-measure-length-in-cm-and-m'], feedback: 'Change the litres into cubic centimetres first. Then take the cube root.' },
    [M(7)]: { id: M(7), did: 'changed the litres into cubic centimetres but stopped before the cube root', step: `${N}/s2`, reveals: [N], feedback: 'The edge is the cube root of the volume. Take the cube root of the volume.' },
    [M(8)]: { id: M(8), did: 'multiplied the root by the extra factor itself instead of its cube root', step: `${N}/s3`, reveals: [N], feedback: 'The extra factor also needs its own cube root. Take that cube root first, then multiply.' },
    [M(9)]: { id: M(9), did: 'added the cube root of the extra factor instead of multiplying', step: `${N}/s3`, reveals: [ROOT_FACTS], feedback: 'The root of a product is the product of the roots. Multiply, do not add.' },
    [M(10)]: { id: M(10), did: 'added the extra length to the volume instead of to the edge', step: `${N}/s3`, reveals: ['POW-9.01'], feedback: 'The edge gets longer, not the volume. Add the extra length to the edge first, then cube it.' },
    [M(11)]: { id: M(11), did: 'multiplied the new edge by three instead of cubing it', step: `${N}/s3`, reveals: ['POW-9.01'], feedback: 'The volume of a cube is edge × edge × edge, not three times the edge.' },
    [M(12)]: { id: M(12), did: 'squared the new edge instead of cubing it', step: `${N}/s3`, reveals: ['POW-9.01'], feedback: 'Squaring gives the floor only. A cube needs one more factor of the edge.' },
  },
  templates: [
    // ---------------- easy (4 stored, 1 extra for fresh questions) ----------------
    {
      id: `${N}/t-easy-find-root`, band: 'easy', kind: 'plain', wording: 'Find the cube root of',
      sample: (rng) => ({ a: rng.pick(A_EASY) }),
      build({ a }) {
        const idx = cubeOf(a), n = a ** 3;
        return {
          wording: 'Find the cube root of',
          parts: [{
            prompt: `Find the cube root of ${showN(n)}.`,
            answer: rat(a), check: rat(searchRoot(n)), why: rootWhy(cubeOf(a)),
            distractors: rootWrongs(idx),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-given-primes`, band: 'easy', kind: 'plain', wording: 'Use the primes to find',
      sample: (rng) => { const [p, q] = rng.pick(PAIRS); return { p, q }; },
      build({ p, q }) {
        const idx = { [p]: 3, [q]: 3 }, n = value(idx);
        return {
          wording: 'Use the primes to find',
          parts: [{
            prompt: `Given that ${n} = ${p}^3 × ${q}^3, find ∛${n}.`,
            answer: rat(p * q), check: rat(searchRoot(n)), why: rootWhy(idx, false),
            distractors: rootWrongs(idx),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-evaluate`, band: 'easy', kind: 'plain', wording: 'Evaluate',
      sample: (rng) => ({ a: rng.pick(A_EASY) }),
      build({ a }) {
        const n = a ** 3;
        return {
          wording: 'Evaluate',
          parts: [{
            prompt: `Evaluate ∛${n}.`,
            answer: rat(a), check: rat(searchRoot(n)), why: rootWhy(cubeOf(a)),
            distractors: rootWrongs(cubeOf(a)),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-store-word`, band: 'easy', kind: 'word', wording: 'Find the edge',
      sample: (rng) => ({ a: rng.pick(A_EASY) }),
      build({ a }) {
        const n = a ** 3;
        return {
          wording: 'Find the edge',
          context: 'store',
          parts: [{
            prompt: `A cube-shaped store has a volume of ${n} m^3. Find the length of one edge in m. (Leave out the units when you type.)`,
            answer: rat(a), check: rat(searchRoot(n)), why: rootWhy(cubeOf(a)),
            distractors: rootWrongs(cubeOf(a)),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-prime-power`, band: 'easy', kind: 'plain', wording: 'Use the primes to find',
      sample: (rng) => { const [p, e] = rng.pick(EASY_POW); return { p, e }; },
      build({ p, e }) {
        const idx = { [p]: 3 * e }, n = value(idx);
        return {
          wording: 'Use the primes to find',
          parts: [{
            prompt: `Given that ${n} = ${p}^${3 * e}, find ∛${n}.`,
            answer: rat(p ** e), check: rat(searchRoot(n)), why: rootWhy(idx, false),
            distractors: rootWrongs(idx),
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-find-root`, band: 'standard', kind: 'plain', wording: 'Find the cube root of',
      sample: (rng) => ({ a: rng.pick(A_STD) }),
      build({ a }) {
        const n = a ** 3;
        return {
          wording: 'Find the cube root of',
          parts: [{
            prompt: `Find the cube root of ${n}.`,
            answer: rat(a), check: rat(searchRoot(n)), why: rootWhy(cubeOf(a)),
            distractors: rootWrongs(cubeOf(a)),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-prime-form`, band: 'standard', kind: 'plain', wording: 'Evaluate',
      sample: (rng) => ({ ...rng.pick(STD_PRIME_FORMS) }),
      build({ p, q, i, j }) {
        const idx = { [p]: i, [q]: j }, n = value(idx);
        return {
          wording: 'Evaluate',
          parts: [{
            prompt: `Evaluate ∛(${p}^${i} × ${q}^${j}).`,
            answer: rat(value(rootOf(idx))), check: rat(searchRoot(n)), why: rootWhy(idx, false),
            distractors: rootWrongs(idx),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-prime-power`, band: 'standard', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ ...rng.pick(STD_POWERS) }),
      build({ p, k }) {
        const idx = { [p]: k }, n = value(idx);
        return {
          wording: 'Work out',
          parts: [{
            prompt: `Work out ∛(${p}^${k}).`,
            answer: rat(p ** (k / 3)), check: rat(searchRoot(n)), why: rootWhy(idx, false),
            distractors: rootWrongs(idx),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-habitat-word`, band: 'standard', kind: 'word', wording: 'Find the edge',
      sample: (rng) => ({ a: rng.pick(A_STD) }),
      build({ a }) {
        const n = a ** 3;
        return {
          wording: 'Find the edge',
          context: 'habitat',
          parts: [{
            prompt: `Imagine a cube-shaped habitat on Mars has a volume of ${n} m^3. Find the length of one edge in m. (Leave out the units when you type.)`,
            answer: rat(a), check: rat(searchRoot(n)), why: rootWhy(cubeOf(a)),
            distractors: rootWrongs(cubeOf(a)),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-tank-word`, band: 'standard', kind: 'word', wording: 'Find the side of a cube',
      sample: (rng) => ({ a: rng.pick(A_STD) }),
      build({ a }) {
        const n = a ** 3;
        return {
          wording: 'Find the side of a cube',
          context: 'water-tank',
          parts: [{
            prompt: `A cube-shaped water tank can hold ${n} m^3 of water when it is full. How long is one side of the tank in m? (Leave out the units when you type.)`,
            answer: rat(a), check: rat(searchRoot(n)), why: rootWhy(cubeOf(a)),
            distractors: rootWrongs(cubeOf(a)),
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-litres-word`, band: 'exam', kind: 'word', wording: 'Express, then find the cube root',
      sample: (rng) => ({ a: rng.pick(A_X1) }),
      build({ a }) {
        const idx = cubeOf(a), n = a ** 3;
        const psIdx = Object.keys(idx).map(Number).sort((x, y) => x - y);
        const onceEach = Object.fromEntries(psIdx.map((p) => [p, 1]));
        const squared = Object.fromEntries(psIdx.map((p) => [p, 2]));
        return {
          wording: 'Express, then find the cube root',
          context: 'litre-tank',
          stem: `A cube-shaped tank holds ${n} litres. One litre is 1000 cm^3.`,
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: `Express ${n} as a product of prime factors, in index form.`,
              answer: primes(idx), check: primes(factorise(n)), why: formWhy(idx),
              distractors: wrongs(primes(idx), [[primes(onceEach), M(2)], [primes(squared), M(5)]]),
            },
            {
              label: '(b)', marks: 1,
              prompt: `Hence find the cube root of ${n}.`,
              answer: rat(a), check: rat(searchRoot(n)), why: rootWhy(cubeOf(a)),
              distractors: rootWrongs(idx),
            },
            {
              label: '(c)', marks: 2,
              prompt: 'Find the length of one edge of the tank in cm.',
              answer: rat(10 * a), check: rat(searchRoot(n * 1000)), why: timesRoot(a, 10),
              distractors: wrongs(rat(10 * a), [[rat(a), M(6)], [rat(n * 1000), M(7)]]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-times-1000`, band: 'exam', kind: 'plain', wording: 'Find the cube root, then scale',
      sample: (rng) => ({ a: rng.pick(A_X2) }),
      build({ a }) {
        const n = a ** 3;
        return {
          wording: 'Find the cube root, then scale',
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: `Find the cube root of ${n}.`,
              answer: rat(a), check: rat(searchRoot(n)), why: rootWhy(cubeOf(a)),
              distractors: rootWrongs(cubeOf(a)),
            },
            {
              label: '(b)', marks: 1,
              prompt: `Use your answer to (a) to find the cube root of ${n} × 1000.`,
              answer: rat(10 * a), check: rat(searchRoot(n * 1000)), why: timesRoot(a, 10),
              distractors: wrongs(rat(10 * a), [[rat(1000 * a), M(8)], [rat(a + 10), M(9)]]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-container-word`, band: 'exam', kind: 'word', wording: 'Find the edge, then the next volume',
      sample: (rng) => ({ a: rng.pick(A_X3) }),
      build({ a }) {
        const n = a ** 3;
        return {
          wording: 'Find the edge, then the next volume',
          context: 'container',
          stem: `A cube-shaped container has a volume of ${n} m^3.`,
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: 'Find the length of one edge in m.',
              answer: rat(a), check: rat(searchRoot(n)), why: rootWhy(cubeOf(a)),
              distractors: rootWrongs(cubeOf(a)),
            },
            {
              label: '(b)', marks: 2,
              prompt: 'A second cube-shaped container has edges 1 m longer. Use your answer to (a) to find its volume in m^3.',
              answer: rat((a + 1) ** 3), check: rat((a + 1) * (a + 1) * (a + 1)),
              why: {
                [`${N}/s3`]: `You cubed the new edge ${a + 1}: ${a + 1} × ${a + 1} × ${a + 1} = ${(a + 1) ** 3}.`,
              },
              distractors: wrongs(rat((a + 1) ** 3), [[rat(n + 1), M(10)], [rat((a + 1) * 3), M(11)], [rat((a + 1) ** 2), M(12)]]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-given-primes`, band: 'exam', kind: 'plain', wording: 'Given the primes, find the cube root',
      sample: (rng) => ({ ...rng.pick(X4_FORMS) }),
      build({ p, q }) {
        const idx = { [p]: 6, [q]: 3 }, n = value(idx);
        const a = p * p * q;
        return {
          wording: 'Given the primes, find the cube root',
          stem: `Given that N = ${p}^6 × ${q}^3.`,
          parts: [
            {
              label: '(a)', marks: 2,
              prompt: `Find ∛N. (N is ${n}.)`,
              answer: rat(a), check: rat(searchRoot(n)), why: rootWhy(cubeOf(a)),
              distractors: rootWrongs(idx),
            },
            {
              label: '(b)', marks: 2,
              prompt: 'Use your answer to (a) to find ∛(8N).',
              answer: rat(2 * a), check: rat(searchRoot(8 * n)), why: timesRoot(a, 2),
              distractors: wrongs(rat(2 * a), [[rat(8 * a), M(8)], [rat(a + 2), M(9)]]),
            },
          ],
        };
      },
    },
  ],
};
