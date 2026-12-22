// POW-9.01 Cubes. Template module written from concept-brain/lessons/POW-9.01.md.
// answer = n x n x n worked out straight; check = a different route (layers, repeated multiplication, division).
// Mistakes m1-m4 are the lesson's mistake map; m5-m9 are extra slips that only the exam parts can produce.
import { rat, equal } from '../lib/answers.js';

const N = 'POW-9.01';
const M = (n) => `${N}/m${n}`;
const span = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
// Keep each wrong value once, and never one that equals the answer.
const wrongs = (answer, list) => {
  const out = [];
  for (const [value, mistake] of list) {
    if (equal(value, answer) || out.some((d) => equal(d.value, value))) continue;
    out.push({ value, mistake });
  }
  return out;
};
// n x n x n as one wrong or right number, by repeated multiplication (the independent route).
const times = (n, count) => { let v = 1; for (let i = 0; i < count; i++) v *= n; return v; };
const layers = (n) => (n * n) * n; // one n-by-n layer, stacked n times
// Number-filled why lines for the three steps, from the number the question is built on.
const cubeWhy = (n, sq, cube) => ({
  [`${N}/s1`]: n === 3
    ? `You wrote 3 three times: 3 × 3 × 3 = ${cube}, not 3 × 3 = 9.`
    : `You wrote ${n} three times: ${n} × ${n} × ${n}, not ${n} × 3.`,
  [`${N}/s2`]: `You multiplied the first two: ${n} × ${n} = ${sq}.`,
  [`${N}/s3`]: `You multiplied by ${n} once more: ${sq} × ${n} = ${cube}.`,
});
// a part that stops at the square (the floor of a cube)
const squareWhy = (n) => ({
  [`${N}/s1`]: `The floor uses ${n} twice: ${n} × ${n} = ${n * n}, not ${n} × 2.`,
  [`${N}/s2`]: `You multiplied the first two: ${n} × ${n} = ${n * n}.`,
});
// a part that multiplies the square by the same number once more
const moreWhy = (n, sq) => ({
  [`${N}/s1`]: `You did not write the edges out again: the floor area ${sq} already used two of the ${n}s.`,
  [`${N}/s3`]: `You multiplied ${sq} by ${n} once more: ${sq} × ${n} = ${sq * n}.`,
});

export default {
  nodeId: N,
  displayStyle: 'decimal',
  steps: [`${N}/s1`, `${N}/s2`, `${N}/s3`],
  mistakes: {
    [M(1)]: { id: M(1), did: 'multiplied the base by the index', step: `${N}/s1`, reveals: ['POW-7.01'], feedback: 'The index counts how many copies of the number to multiply together. Do not multiply the number by the index.' },
    [M(2)]: { id: M(2), did: 'stopped after the square', step: `${N}/s3`, reveals: ['POW-7.01'], feedback: 'That is only the square. A cube needs one more copy of the number. Multiply once more.' },
    [M(3)]: { id: M(3), did: 'multiplied the square by itself', step: `${N}/s3`, reveals: ['POW-7.01'], feedback: 'The square times the square uses too many copies. Multiply the square by the number just once more.' },
    [M(4)]: { id: M(4), did: 'added the base and the index (7 + 3)', step: `${N}/s1`, reveals: ['POW-7.01'], feedback: 'Do not add. Count how many copies of the number you need, then multiply them.' },
    [M(5)]: { id: M(5), did: 'added the number of boxes instead of multiplying', step: `${N}/s3`, reveals: ['ROOT-multiplication-as-repeated-addition'], feedback: 'Several boxes of the same size means the volume is repeated. Multiply, do not add.' },
    [M(6)]: { id: M(6), did: 'multiplied the edge by the number of boxes before cubing', step: `${N}/s1`, reveals: [N], feedback: 'The edge of each box stays the same. Cube the edge once, then multiply by the number of boxes.' },
    [M(7)]: { id: M(7), did: 'cubed the number in front as well', step: `${N}/s1`, reveals: [N], feedback: 'Only the letter is cubed. Work out the cube first, then multiply by the number in front.' },
    [M(8)]: { id: M(8), did: 'cubed the difference of the edges', step: `${N}/s1`, reveals: [N], feedback: 'Find each volume first. Then subtract the volumes, not the edges.' },
    [M(10)]: { id: M(10), did: 'got the right digits but put the decimal point in the wrong place', step: `${N}/s3`, reveals: [N], feedback: 'The digits are right. Count the decimal places in each number you multiply. Add them up for the answer.' },
    [M(9)]: { id: M(9), did: 'added the volumes instead of subtracting', step: `${N}/s3`, reveals: ['ROOT-add-and-subtract-whole-numbers'], feedback: '"How many more" means subtract the smaller volume from the bigger.' },
  },
  templates: [
    // ---------------- easy (4) ----------------
    {
      id: `${N}/t-easy-work-out`, band: 'easy', kind: 'plain', wording: 'Work out',
      sample: (rng) => ({ n: rng.pick(span(2, 10)) }),
      build({ n }) {
        const answer = rat(n ** 3);
        return {
          wording: 'Work out',
          parts: [{
            prompt: `Work out ${n}^3.`,
            answer, check: rat(times(n, 3)), why: cubeWhy(n, n * n, n ** 3),
            distractors: wrongs(answer, [[rat(n * 3), M(1)], [rat(n * n), M(2)], [rat(n ** 4), M(3)], [rat(n + 3), M(4)]]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-cube-of`, band: 'easy', kind: 'plain', wording: 'Find the cube of',
      sample: (rng) => ({ n: rng.pick(span(2, 10)) }),
      build({ n }) {
        const answer = rat(n ** 3);
        return {
          wording: 'Find the cube of',
          parts: [{
            prompt: `Find the cube of ${n}.`,
            answer, check: rat(layers(n)), why: cubeWhy(n, n * n, n ** 3),
            distractors: wrongs(answer, [[rat(n * 3), M(1)], [rat(n * n), M(2)], [rat(n + 3), M(4)], [rat(n ** 4), M(3)]]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-write-out`, band: 'easy', kind: 'plain', wording: 'Write as a number',
      sample: (rng) => ({ n: rng.pick(span(2, 9)) }),
      build({ n }) {
        const answer = rat(n * n * n);
        return {
          wording: 'Write as a number',
          parts: [{
            prompt: `Write ${n} × ${n} × ${n} as a number.`,
            answer, check: rat(n ** 3), why: cubeWhy(n, n * n, n ** 3),
            distractors: wrongs(answer, [[rat(n * 3), M(1)], [rat(n * n), M(2)], [rat(n + 3), M(4)], [rat(n ** 4), M(3)]]),
          }],
        };
      },
    },
    {
      id: `${N}/t-easy-box-word`, band: 'easy', kind: 'word', wording: 'Find the volume',
      sample: (rng) => ({ n: rng.pick(span(2, 10)) }),
      build({ n }) {
        const answer = rat(n ** 3);
        return {
          wording: 'Find the volume',
          context: 'small-box',
          parts: [{
            prompt: `A cube-shaped box has edges of ${n} cm. Find its volume in cm^3. (Volume = edge × edge × edge. Leave out the units when you type.)`,
            answer, check: rat(layers(n)), why: cubeWhy(n, n * n, n ** 3),
            distractors: wrongs(answer, [[rat(n * 3), M(1)], [rat(n * n), M(2)], [rat(n + 3), M(4)]]),
          }],
        };
      },
    },
    // ---------------- standard (5) ----------------
    {
      id: `${N}/t-std-evaluate`, band: 'standard', kind: 'plain', wording: 'Evaluate',
      sample: (rng) => ({ n: rng.pick([7, 8, 9, 10, 11, 12]) }),
      build({ n }) {
        const answer = rat(n ** 3);
        return {
          wording: 'Evaluate',
          parts: [{
            prompt: `Evaluate ${n}^3.`,
            answer, check: rat(times(n, 3)), why: cubeWhy(n, n * n, n ** 3),
            distractors: wrongs(answer, [[rat(n * 3), M(1)], [rat(n * n), M(2)], [rat(n ** 4), M(3)], [rat(n + 3), M(4)]]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-decimal`, band: 'standard', kind: 'plain', wording: 'Calculate',
      sample: (rng) => ({ k: rng.pick([2, 3, 4, 5, 6, 7, 8, 9, 12, 15]) }), // the number is k tenths
      build({ k }) {
        const answer = rat(k ** 3, 1000);
        const sq = rat(k * k, 100);
        return {
          wording: 'Calculate',
          parts: [{
            prompt: `Calculate ${k / 10}^3.`,
            answer, check: rat(layers(k), 1000), why: cubeWhy(k / 10, (k * k) / 100, k ** 3 / 1000),
            distractors: wrongs(answer, [[rat(k * 3, 10), M(1)], [sq, M(2)], [rat(k ** 4, 10000), M(3)], [rat(k + 30, 10), M(4)], [rat(k ** 3, 100), M(10)]]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-substitute`, band: 'standard', kind: 'plain', wording: 'Find the value',
      sample: (rng) => ({ n: rng.pick([4, 5, 6, 7, 8, 9]) }),
      build({ n }) {
        const answer = rat(n ** 3);
        return {
          wording: 'Find the value',
          parts: [{
            prompt: `Find the value of x^3 when x = ${n}.`,
            answer, check: rat(layers(n)), why: cubeWhy(n, n * n, n ** 3),
            distractors: wrongs(answer, [[rat(n * 3), M(1)], [rat(n * n), M(2)], [rat(n + 3), M(4)], [rat(n ** 4), M(3)]]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-tank-word`, band: 'standard', kind: 'word', wording: 'Find the volume',
      sample: (rng) => ({ n: rng.pick([2, 3, 4, 5, 6]) }),
      build({ n }) {
        const answer = rat(n ** 3);
        return {
          wording: 'Find the volume',
          context: 'water-tank',
          parts: [{
            prompt: `A cube-shaped water tank has edges of ${n} m. How many cubic metres of water does it hold when it is full? (Leave out the units when you type.)`,
            answer, check: rat(times(n, 3)), why: cubeWhy(n, n * n, n ** 3),
            distractors: wrongs(answer, [[rat(n * 3), M(1)], [rat(n * n), M(2)], [rat(n ** 4), M(3)]]),
          }],
        };
      },
    },
    {
      id: `${N}/t-std-puzzle-word`, band: 'standard', kind: 'word', wording: 'How many small cubes',
      sample: (rng) => ({ n: rng.pick([3, 4, 5, 6, 7]) }),
      build({ n }) {
        const answer = rat(n ** 3);
        return {
          wording: 'How many small cubes',
          context: 'cube-puzzle',
          parts: [{
            prompt: `A cube puzzle built from small cubes, ${n} along each edge: ${n} by ${n} by ${n}. How many small cubes are there in all?`,
            answer, check: rat(layers(n)), why: cubeWhy(n, n * n, n ** 3),
            distractors: wrongs(answer, [[rat(n * 3), M(1)], [rat(n * n), M(2)], [rat(n + 3), M(4)], [rat(n ** 4), M(3)]]),
          }],
        };
      },
    },
    // ---------------- exam (4) ----------------
    {
      id: `${N}/t-exam-boxes-packed`, band: 'exam', kind: 'word', wording: 'Find the volume, then the total',
      sample: (rng) => ({ n: rng.pick([2, 3, 4, 5]), k: rng.pick([2, 3, 4, 5]) }),
      build({ n, k }) {
        const vol = n ** 3;
        let total = 0; for (let i = 0; i < k; i++) total += vol; // repeated addition of the same volume
        return {
          wording: 'Find the volume, then the total',
          context: 'packed-boxes',
          stem: `A cube-shaped box has edges of ${n} cm.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: 'Find the volume of one box in cm^3.',
              answer: rat(vol), check: rat(layers(n)), why: cubeWhy(n, n * n, n ** 3),
              distractors: wrongs(rat(vol), [[rat(n * 3), M(1)], [rat(n * n), M(2)], [rat(n + 3), M(4)]]),
            },
            {
              label: '(b)', marks: 2,
              prompt: `${k} of these boxes are packed together. Find the total volume of the ${k} boxes in cm^3.`,
              answer: rat(vol * k), check: rat(total),
              why: {
                [`${N}/s1`]: `You kept the edge ${n} the same: one box is still ${n} × ${n} × ${n} = ${vol}.`,
                [`${N}/s3`]: `You used the volume of one box ${k} times: ${vol} × ${k} = ${vol * k}.`,
              },
              distractors: wrongs(rat(vol * k), [[rat(vol + k), M(5)], [rat((n * k) ** 3), M(6)], [rat(n * 3 * k), M(1)]]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-crate-word`, band: 'exam', kind: 'word', wording: 'Find the area, then the volume',
      sample: (rng) => ({ n: rng.pick([3, 4, 5, 6, 7]) }),
      build({ n }) {
        const face = n * n;
        return {
          wording: 'Find the area, then the volume',
          context: 'crate',
          stem: `A cube-shaped crate has edges of ${n} m.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: 'Find the area of the floor of the crate in m^2.',
              answer: rat(face), check: rat(times(n, 2)), why: squareWhy(n),
              distractors: wrongs(rat(face), [[rat(n * 2), M(1)], [rat(n + 2), M(4)]]),
            },
            {
              label: '(b)', marks: 2,
              prompt: 'Use your answer to (a) to find the volume of the crate in m^3.',
              answer: rat(face * n), check: rat(times(n, 3)), why: moreWhy(n, face),
              distractors: wrongs(rat(face * n), [[rat(face * face), M(3)], [rat(face), M(2)], [rat(n * 3), M(1)]]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-dice-word`, band: 'exam', kind: 'word', wording: 'Find the volumes, then compare',
      sample: (rng) => { const n = rng.pick([4, 5, 6, 7, 8]); return { n, m: rng.pick(span(2, n - 1)) }; },
      build({ n, m }) {
        const small = m ** 3;
        return {
          wording: 'Find the volumes, then compare',
          context: 'dice',
          stem: `A big dice has edges of ${n} cm and a small dice has edges of ${m} cm. Both are cubes.`,
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: 'Find the volume of the small dice in cm^3.',
              answer: rat(small), check: rat(layers(m)), why: cubeWhy(m, m * m, m ** 3),
              distractors: wrongs(rat(small), [[rat(m * 3), M(1)], [rat(m * m), M(2)], [rat(m + 3), M(4)]]),
            },
            {
              label: '(b)', marks: 2,
              prompt: 'Use your answer to (a). How many more cm^3 does the big dice hold than the small dice?',
              answer: rat(n ** 3 - small), check: rat(layers(n) - small),
              why: {
                [`${N}/s1`]: `You cubed each edge first: ${n}^3 = ${n ** 3} and ${m}^3 = ${small}.`,
                [`${N}/s3`]: `You took the smaller volume away: ${n ** 3} - ${small} = ${n ** 3 - small}.`,
              },
              distractors: wrongs(rat(n ** 3 - small), [[rat((n - m) ** 3), M(8)], [rat(n ** 3 + small), M(9)], [rat(3 * (n - m)), M(1)]]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-coefficient`, band: 'exam', kind: 'plain', wording: 'Work out, then use it',
      sample: (rng) => ({ n: rng.pick([2, 3, 4, 5]), c: rng.pick([2, 3]) }),
      build({ n, c }) {
        const cube = n ** 3;
        let again = 0; for (let i = 0; i < c; i++) again += cube; // c lots of x^3
        return {
          wording: 'Work out, then use it',
          parts: [
            {
              label: '(a)', marks: 1,
              prompt: `Work out ${n}^3.`,
              answer: rat(cube), check: rat(layers(n)), why: cubeWhy(n, n * n, n ** 3),
              distractors: wrongs(rat(cube), [[rat(n * 3), M(1)], [rat(n * n), M(2)], [rat(n + 3), M(4)]]),
            },
            {
              label: '(b)', marks: 2,
              prompt: `Use your answer to (a) to find the value of ${c}x^3 when x = ${n}.`,
              answer: rat(c * cube), check: rat(again),
              why: {
                [`${N}/s1`]: `You cubed ${n} only, then multiplied by ${c}: ${cube} × ${c} = ${c * cube}.`,
                [`${N}/s3`]: `You used the cube of ${n} rather than cubing ${c * n}: ${cube} × ${c} = ${c * cube}.`,
              },
              distractors: wrongs(rat(c * cube), [[rat((c * n) ** 3), M(7)], [rat(c * n * 3), M(1)], [rat(c * n * n), M(2)]]),
            },
          ],
        };
      },
    },
  ],
};
