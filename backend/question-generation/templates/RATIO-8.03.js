// RATIO-8.03 Compare ratios.
// answer = the ratios written as fractions over one common bottom, then the tops compared;
// check  = the same comparison by cross-multiplying the two bottoms.
// Hand-written (no `pending` flag), so concept-brain/lessons/build-modules.js skips it.
import { gcd, lcmAll, listOf, take, whys, people } from '../lib/ratioq.js';

const N = 'RATIO-8.03';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;
const BOX2 = 'Type the two numbers in order, with a comma between them.';
const BOX4 = 'Type the four numbers in order, with a comma between them.';
const BOX6 = 'Type the six numbers in order, with a comma between them.';
const litres = (n) => `${n} litre${n === 1 ? '' : 's'}`;

// A ratio already in its simplest form: two different numbers with no common factor.
const ratioPair = (rng, max) => {
  for (;;) {
    const a = rng.int(1, max), b = rng.int(1, max);
    if (a !== b && gcd(a, b) === 1) return [a, b];
  }
};
// k ratios that are all different in size, none the same ratio and none the other way round.
function ratioSet(rng, k, max) {
  for (;;) {
    const rs = [];
    while (rs.length < k) {
      const p = ratioPair(rng, max);
      if (rs.some((q) => p[0] * q[1] === q[0] * p[1] || (p[0] === q[1] && p[1] === q[0]))) continue;
      rs.push(p);
    }
    return rs;
  }
}
// wins : matches, always fewer wins than matches, so the story makes sense
function winRates(rng, k, max) {
  for (;;) {
    const rs = ratioSet(rng, k, max).map(([a, b]) => (a < b ? [a, b] : [b, a]));
    if (new Set(rs.map((p) => p.join(':'))).size === k) return rs;
  }
}
// smallest first, by cross-multiplying (the exact route: no decimals)
const byValue = (rs) => [...rs].sort((p, q) => p[0] * q[1] - q[0] * p[1]);
// smallest first, by giving them all one common bottom (the check route)
function byLCM(rs) {
  const L = lcmAll(rs.map((p) => p[1]));
  return [...rs].sort((p, q) => (p[0] * L) / p[1] - (q[0] * L) / q[1]);
}
const sortOn = (rs, i, dir) => [...rs].sort((p, q) => (dir === 'desc' ? q[i] - p[i] : p[i] - q[i]));
const flatten = (rs) => listOf(rs.flat());
const howMany = (k) => (k === 2 ? 'both' : k === 3 ? 'all three' : `all ${k}`);
// comparatives for two ratios, superlatives for three
const SIDE = { big: ['bigger', 'biggest'], small: ['smaller', 'smallest'] };
// Two or three ratios: type the two numbers of the one that is bigger (or smaller).
function pickSide(rs, want) {
  const L = lcmAll(rs.map((p) => p[1]));
  const tops = rs.map((p) => (p[0] * L) / p[1]);
  const best = want === 'big' ? Math.max(...tops) : Math.min(...tops);
  const win = rs[tops.indexOf(best)];
  const lose = rs.filter((p) => p !== win);
  const flip = (p) => [p[1], p[0]];
  const sorted = [...rs].sort((p, q) => p[0] * q[1] - q[0] * p[1]);
  return {
    answer: listOf(win),
    check: listOf(want === 'big' ? sorted[sorted.length - 1] : sorted[0]),
    distractors: take(listOf(win), [
      ...lose.map((p) => ({ value: listOf(p), mistake: M(1) })),
      { value: listOf(flip(win)), mistake: M(4) },
      { value: listOf(flip(lose[0])), mistake: M(4) },
    ]),
    why: whys(N, {
      s1: `You wrote ${rs.map((p) => `${p.join(' : ')} as ${p[0]}/${p[1]}`).join(' and ')}.`,
      s2: `You put ${howMany(rs.length)} ratios over ${L}, which gave ${tops.join(', ')}.`,
      s3: `You compared the tops, so ${win.join(' : ')} is the ${SIDE[want][rs.length === 2 ? 0 : 1]} ratio.`,
    }),
  };
}

// The right order of the ratios, the four orders the mistake map predicts, and whether they are all different.
function orderKeys(rs, dir) {
  const right = dir === 'desc' ? [...byValue(rs)].reverse() : byValue(rs);
  const wrong = [
    sortOn(rs, 0, dir),
    sortOn(rs, 1, dir),
    [...right].reverse(),
    [[right[0][1], right[0][0]], ...right.slice(1)],
  ];
  const keys = [right, ...wrong].map((x) => x.flat().join(','));
  return { right, wrong, ok: new Set(keys).size === keys.length };
}

// k ratios in the order the question asks (dir 'asc' = smallest first).
function orderKit(rs, dir) {
  const { right, wrong } = orderKeys(rs, dir);
  const L = lcmAll(rs.map((p) => p[1]));
  const tops = right.map((p) => (p[0] * L) / p[1]);
  const k = howMany(rs.length);
  return {
    answer: flatten(right),
    check: flatten(dir === 'desc' ? [...byLCM(rs)].reverse() : byLCM(rs)),
    distractors: take(flatten(right), wrong.map((w, i) => ({ value: flatten(w), mistake: M(i + 1) }))),
    why: whys(N, {
      s1: `You wrote ${k} ratios the same way round, first part over second part.`,
      s2: `You put ${k} over ${L}, which gave ${tops.join(', ')}.`,
      s3: `You compared the tops ${tops.join(', ')}.`,
      s4: `You wrote the original ratios ${dir === 'desc' ? 'biggest first' : 'smallest first'}, as the question asked.`,
    }),
  };
}

// A sample of k ratios whose wrong orders are all different from the right one.
function orderSample(rng, k, max, dir) {
  for (;;) {
    const rs = ratioSet(rng, k, max);
    if (orderKeys(rs, dir).ok) return { rs };
  }
}
const BIG2 = 'Type the two numbers of the bigger ratio, with a comma between them.';
const SMALL2 = 'Type the two numbers of the smaller ratio, with a comma between them.';
export default {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: {
      id: M(1),
      did: 'compared the numbers on their own instead of the size of the ratios',
      step: S(2),
      reveals: ['FRAC-7.01'],
      feedback: 'Bigger numbers do not make a bigger ratio. Give both ratios the same bottom number, then compare the tops.',
    },
    [M(2)]: {
      id: M(2),
      did: 'ordered by the second numbers only',
      step: S(2),
      reveals: ['FRAC-7.01'],
      feedback: 'A bigger bottom number makes the fraction smaller. Same bottom first, then compare the tops.',
    },
    [M(3)]: {
      id: M(3),
      did: 'found the right order but started from the wrong end',
      step: S(4),
      reveals: [N],
      feedback: 'The question asks for one end of the order. Read again which end it asks for.',
    },
    [M(4)]: {
      id: M(4),
      did: 'wrote one ratio upside down',
      step: S(1),
      reveals: ['ROOT-fractions-write-one-number-as-a-fraction-of-another'],
      feedback: 'Every ratio must be written the same way round: first part over second part.',
    },
  },
  templates: [
    // ---------------- easy ----------------
    {
      id: `${N}/t-easy-pair`,
      band: 'easy',
      kind: 'plain',
      wording: 'Which ratio is bigger?',
      sample: (rng) => ({ rs: ratioSet(rng, 2, 6) }),
      build({ rs }) {
        const [p, q] = rs;
        return {
          wording: 'Which ratio is bigger?',
          parts: [{ prompt: `Which ratio is bigger, ${p.join(' : ')} or ${q.join(' : ')}? ${BIG2}`, ...pickSide(rs, 'big') }],
        };
      },
    },
    {
      id: `${N}/t-easy-mix`,
      band: 'easy',
      kind: 'word',
      wording: 'Which paint mix is whiter?',
      sample: (rng) => ({ rs: ratioSet(rng, 2, 7), who: people(rng, 2) }),
      build({ rs, who }) {
        const [p, q] = rs;
        return {
          wording: 'Which paint mix is whiter?',
          context: 'two-paint-mixes',
          stem: `${who[0]} mixes white and blue paint in the ratio ${p.join(' : ')}. ${who[1]} mixes them in the ratio ${q.join(' : ')}.`,
          parts: [
            {
              prompt: `Which mix has more white for its blue? Type the two numbers of that mix's white : blue ratio, with a comma between them.`,
              ...pickSide(rs, 'big'),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-easy-wins`,
      band: 'easy',
      kind: 'word',
      wording: 'Which team wins more often?',
      sample: (rng) => ({ rs: winRates(rng, 2, 8), who: people(rng, 2) }),
      build({ rs, who }) {
        const [p, q] = rs;
        return {
          wording: 'Which team wins more often?',
          context: 'two-teams-win-rates',
          stem: `${who[0]}'s team wins ${p[0]} of every ${p[1]} matches. ${who[1]}'s team wins ${q[0]} of every ${q[1]} matches.`,
          parts: [
            {
              prompt: `Which team wins more often? Type the two numbers of that team's wins : matches ratio, with a comma between them.`,
              ...pickSide(rs, 'big'),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-easy-small`,
      band: 'easy',
      kind: 'plain',
      wording: 'Which ratio is smaller?',
      sample: (rng) => ({ rs: ratioSet(rng, 2, 9) }),
      build({ rs }) {
        const [p, q] = rs;
        return {
          wording: 'Which ratio is smaller?',
          parts: [{ prompt: `Which ratio is smaller, ${p.join(' : ')} or ${q.join(' : ')}? ${SMALL2}`, ...pickSide(rs, 'small') }],
        };
      },
    },
    // ---------------- standard ----------------
    {
      id: `${N}/t-std-order`,
      band: 'standard',
      kind: 'plain',
      wording: 'Order three ratios, smallest first',
      sample: (rng) => orderSample(rng, 3, 9, 'asc'),
      build({ rs }) {
        return {
          wording: 'Order three ratios, smallest first',
          parts: [
            {
              prompt: `Write the ratios ${rs.map((p) => p.join(' : ')).join(', ')} in order, smallest first. ${BOX6}`,
              ...orderKit(rs, 'asc'),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-std-order-desc`,
      band: 'standard',
      kind: 'plain',
      wording: 'Order three ratios, biggest first',
      sample: (rng) => orderSample(rng, 3, 9, 'desc'),
      build({ rs }) {
        return {
          wording: 'Order three ratios, biggest first',
          parts: [
            {
              prompt: `Arrange the ratios ${rs.map((p) => p.join(' : ')).join(', ')} in order, starting with the biggest. ${BOX6}`,
              ...orderKit(rs, 'desc'),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-std-strong`,
      band: 'standard',
      kind: 'word',
      wording: 'Which drink is stronger?',
      sample: (rng) => ({ rs: ratioSet(rng, 2, 12), who: people(rng, 2) }),
      build({ rs, who }) {
        const [p, q] = rs;
        return {
          wording: 'Which drink is stronger?',
          context: 'two-squash-jugs',
          stem: `${who[0]} mixes squash and water in the ratio ${p.join(' : ')}. ${who[1]} mixes squash and water in the ratio ${q.join(' : ')}.`,
          parts: [
            {
              prompt: `Whose drink has more squash for its water? Type the two numbers of that squash : water ratio, with a comma between them.`,
              ...pickSide(rs, 'big'),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-std-smaller`,
      band: 'standard',
      kind: 'plain',
      wording: 'Which ratio is smaller?',
      sample: (rng) => ({ rs: ratioSet(rng, 2, 12) }),
      build({ rs }) {
        const [p, q] = rs;
        return {
          wording: 'Which ratio is smaller?',
          parts: [
            {
              prompt: `Which ratio is smaller, ${p.join(' : ')} or ${q.join(' : ')}? ${SMALL2}`,
              ...pickSide(rs, 'small'),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-std-same-first`,
      band: 'standard',
      kind: 'plain',
      wording: 'Same first number: which is greater?',
      sample: (rng) => {
        const a = rng.int(1, 7);
        const bs = rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9].filter((b) => b !== a && gcd(a, b) === 1));
        return { rs: [[a, bs[0]], [a, bs[1]]] };
      },
      build({ rs }) {
        const [p, q] = rs;
        return {
          wording: 'Same first number: which is greater?',
          parts: [
            {
              prompt: `Both ratios start with ${p[0]}. Which is greater, ${p.join(' : ')} or ${q.join(' : ')}? ${BIG2}`,
              ...pickSide(rs, 'big'),
            },
          ],
        };
      },
    },
    // ---------------- exam ----------------
    {
      id: `${N}/t-exam-paint`,
      band: 'exam',
      kind: 'word',
      wording: 'Exam: two paint mixes, compare and order',
      sample: (rng) => ({ rs: ratioSet(rng, 2, 10), who: people(rng, 2) }),
      build({ rs, who }) {
        const [p, q] = rs;
        return {
          wording: 'Exam: two paint mixes, compare and order',
          context: 'paint-and-thinner',
          stem: `${who[0]} mixes ${litres(p[0])} of paint with ${litres(p[1])} of thinner. ${who[1]} mixes ${litres(q[0])} of paint with ${litres(q[1])} of thinner.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              prompt: `Whose mix has more paint for its thinner? Type the two numbers of that paint : thinner ratio, with a comma between them.`,
              ...pickSide(rs, 'big'),
            },
            {
              label: '(b)',
              marks: 2,
              prompt: `Write the two ratios in order, smallest first. ${BOX4}`,
              ...orderKit(rs, 'asc'),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-class`,
      band: 'exam',
      kind: 'word',
      wording: 'Exam: two classes, compare boys to girls',
      sample: (rng) => ({ rs: ratioSet(rng, 2, 10), who: people(rng, 2) }),
      build({ rs, who }) {
        const [p, q] = rs;
        return {
          wording: 'Exam: two classes, compare boys to girls',
          context: 'boys-girls-two-classes',
          stem: `In ${who[0]}'s class the ratio of boys to girls is ${p.join(' : ')}. In ${who[1]}'s class it is ${q.join(' : ')}.`,
          parts: [
            {
              label: '(a)',
              marks: 1,
              prompt: `Which class has more boys for its girls? Type the two numbers of that boys : girls ratio, with a comma between them.`,
              ...pickSide(rs, 'big'),
            },
            {
              label: '(b)',
              marks: 2,
              prompt: `Write the two ratios in order, biggest first. ${BOX4}`,
              ...orderKit(rs, 'desc'),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-squash`,
      band: 'exam',
      kind: 'word',
      wording: 'Exam: three squash mixes, order and compare',
      sample: (rng) => orderSample(rng, 3, 10, 'asc'),
      build({ rs }) {
        return {
          wording: 'Exam: three squash mixes, order and compare',
          context: 'three-squash-jugs',
          stem: `Three jugs of squash are mixed squash : water in the ratios ${rs.map((p) => p.join(' : ')).join(', ')}.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              prompt: `Write the three ratios in order, smallest first. ${BOX6}`,
              ...orderKit(rs, 'asc'),
            },
            {
              label: '(b)',
              marks: 1,
              prompt: `Which jug is the strongest? Type the two numbers of its squash : water ratio, with a comma between them.`,
              ...pickSide(rs, 'big'),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-fuel`,
      band: 'exam',
      kind: 'word',
      wording: 'Exam: two rocket fuel mixes',
      sample: (rng) => ({ rs: ratioSet(rng, 2, 12) }),
      build({ rs }) {
        const [p, q] = rs;
        return {
          wording: 'Exam: two rocket fuel mixes',
          context: 'rocket-fuel',
          stem: `Imagine a rocket fuel mixed oxygen : fuel in the ratio ${p.join(' : ')} on one test stand, and ${q.join(' : ')} on another.`,
          parts: [
            {
              label: '(a)',
              marks: 2,
              prompt: `Which test stand has more oxygen for its fuel? Type the two numbers of that oxygen : fuel ratio, with a comma between them.`,
              ...pickSide(rs, 'big'),
            },
            {
              label: '(b)',
              marks: 2,
              prompt: `Write the two ratios in order, biggest first. ${BOX4}`,
              ...orderKit(rs, 'desc'),
            },
          ],
        };
      },
    },

  ],
};

