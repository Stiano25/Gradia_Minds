// WHL-7.02 Read and write whole numbers in numerals and words.
// Words -> numerals: answer = arithmetic (millions*1e6 + thousands*1e3 + rest); check = build the digit string group by group.
// Numeral -> group: answer = the named group; check = extract that group from the full number.
import { rat } from '../lib/answers.js';

const N = 'WHL-7.02';
const M = (n) => `${N}/m${n}`;
const S = (n) => `${N}/s${n}`;

const fmt = (n) => n.toLocaleString('en-US');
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
const dd = (id, v) => (Number.isInteger(v) && v > 0 ? { value: rat(v), mistake: M(id) } : null);

const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function words(n) {
  if (n === 0) return 'zero';
  const out = [];
  if (n >= 100) { out.push(ONES[Math.floor(n / 100)] + ' hundred'); n %= 100; if (n > 0) out.push('and'); }
  if (n >= 20) { out.push(TENS[Math.floor(n / 10)]); n %= 10; }
  if (n > 0) out.push(ONES[n]);
  return out.join(' ');
}
const phrase = (Mg, Th, R) => {
  const parts = [];
  if (Mg > 0) parts.push(`${words(Mg)} million`);
  if (Th > 0) parts.push(`${words(Th)} thousand`);
  if (R > 0) parts.push(words(R));
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return `${parts[0]} and ${parts[1]}`;
  return parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1];
};
const pad3 = (n) => String(n).padStart(3, '0');

const wrong = (Mg, Th, R) => ({
  1: (Mg >= 1 && Mg <= 9 && Th >= 10 && Th <= 99) ? dd(1, Mg * 1e5 + Th * 1e3 + R) : null,
  2: dd(2, Mg * 1e6 + Th * 1e4 + R),
  3: dd(3, Mg * 1e6 + Th + R),
  4: dd(4, Mg * 1e6 + Th * 1e3 + R * 10),
});

// Number-filled why lines, written from the same groups the question was built from.
const splitLine = (V, Mg, Th, R) => `You split ${fmt(V)} into groups of three from the right: ${Mg} | ${pad3(Th)} | ${pad3(R)}.`;

// words -> numerals
function numeralsPart(Mg, Th, R, prompt, extra = {}, order = [1, 2, 3, 4]) {
  const A = Mg * 1e6 + Th * 1e3 + R;
  const cands = order.map((k) => wrong(Mg, Th, R)[k]);
  const why = {
    [S(1)]: `You kept the thousand separate: ${words(Th)} thousand is ${fmt(Th * 1e3)}.`,
    [S(2)]: `You wrote every group with three digits: ${Mg} | ${pad3(Th)} | ${pad3(R)}.`,
    [S(3)]: `You joined the three groups in order: ${fmt(A)}.`,
  };
  return { ...extra, prompt, answer: rat(A), check: rat(Number(pad3(Mg) + pad3(Th) + pad3(R))), why, distractors: take(rat(A), cands) };
}

// numeral -> one of its three groups (which = 'mg' | 'th' | 'rest')
function groupPart(Mg, Th, R, which, prompt, extra = {}) {
  const N = Mg * 1e6 + Th * 1e3 + R;
  const A = which === 'mg' ? Mg : which === 'th' ? Th : R;
  const check = which === 'mg' ? Math.floor(N / 1e6) : which === 'th' ? Math.floor(N / 1e3) % 1e3 : N % 1e3;
  const cands = [dd(1, Mg), dd(2, Th * 10), dd(3, R), dd(4, R * 10)];
  const read = which === 'mg'
    ? `You read the first group on the left: the millions group of ${fmt(N)} is ${Mg}.`
    : which === 'th'
      ? `You read the middle three digits: the thousands group of ${fmt(N)} is ${pad3(Th)}.`
      : `You read the last three digits: the rest group of ${fmt(N)} is ${pad3(R)}.`;
  const why = {
    [S(1)]: splitLine(N, Mg, Th, R),
    [S(2)]: read,
    [S(3)]: `You wrote that group on its own: ${which === 'mg' ? Mg : pad3(A)}.`,
  };
  return { ...extra, prompt, answer: rat(A), check: rat(check), why, distractors: take(rat(A), cands) };
}

// a number this many more (delta is a power of ten)
function shiftPart(N, delta, prompt, extra = {}) {
  const A = N + delta;
  const why = {
    [S(1)]: `You kept the groups in place and added ${fmt(delta)}: ${fmt(A)}.`,
    [S(2)]: `You added ${fmt(delta)} to ${fmt(N)}: ${fmt(A)}.`,
  };
  return {
    ...extra, prompt,
    answer: rat(A), check: rat(N + delta), why,
    distractors: take(rat(A), [dd(1, N), dd(3, N + delta / 10), dd(2, N + delta * 10)]),
  };
}

export default {
  nodeId: N,
  steps: [S(1), S(2), S(3), S(4)],
  mistakes: {
    [M(1)]: { id: M(1), did: 'left out the zero that holds the hundred thousands place', step: S(2), reveals: ['WHL-7.01'], feedback: 'Count the digits. A number with millions has seven digits. Is there a hundreds-of-thousands digit?' },
    [M(2)]: { id: M(2), did: 'wrote 26 thousand as 260 thousand', step: S(2), reveals: ['WHL-7.01'], feedback: 'Twenty-six thousand is 26 in the thousands group, which is 026. Not 260.' },
    [M(3)]: { id: M(3), did: 'added 26 and 8 as plain numbers, ignoring thousand', step: S(1), reveals: ['WHL-7.02'], feedback: 'Thousand means times 1,000. Is 26 as big as twenty-six thousand?' },
    [M(4)]: { id: M(4), did: 'put the 8 in the tens place instead of the ones', step: S(3), reveals: ['WHL-7.02'], feedback: 'The last group is 008 (eight ones), not 080. Read your number back.' },
  },
  templates: [
    {
      id: `${N}/t-easy-group-th`, band: 'easy', kind: 'plain', wording: 'Write the number in the thousands group',
      sample: (rng) => ({ Mg: rng.int(1, 9), Th: rng.int(10, 99), R: rng.int(1, 99) }),
      build({ Mg, Th, R }) {
        const N = Mg * 1e6 + Th * 1e3 + R;
        return { wording: 'Write the number in the thousands group', parts: [groupPart(Mg, Th, R, 'th', `In ${fmt(N)}, what number is in the thousands group?`)] };
      },
    },
    {
      id: `${N}/t-easy-numerals`, band: 'easy', kind: 'plain', wording: 'Write in numerals',
      sample: (rng) => ({ Mg: rng.int(1, 9), Th: rng.int(10, 99), R: rng.int(1, 99) }),
      build({ Mg, Th, R }) {
        return { wording: 'Write in numerals', parts: [numeralsPart(Mg, Th, R, `Write in numerals: ${phrase(Mg, Th, R)}.`)] };
      },
    },
    {
      id: `${N}/t-easy-group-mg`, band: 'easy', kind: 'plain', wording: 'Write the number in the millions group',
      sample: (rng) => ({ Mg: rng.int(1, 9), Th: rng.int(10, 99), R: rng.int(1, 99) }),
      build({ Mg, Th, R }) {
        const N = Mg * 1e6 + Th * 1e3 + R;
        return { wording: 'Write the number in the millions group', parts: [groupPart(Mg, Th, R, 'mg', `In ${fmt(N)}, what number is in the millions group?`)] };
      },
    },
    {
      id: `${N}/t-easy-figures`, band: 'easy', kind: 'plain', wording: 'Write in figures',
      sample: (rng) => ({ Mg: rng.int(1, 9), Th: rng.int(10, 99), R: rng.int(1, 99) }),
      build({ Mg, Th, R }) {
        return { wording: 'Write in figures', parts: [numeralsPart(Mg, Th, R, `Write in figures: ${phrase(Mg, Th, R)}.`, {}, [2, 1, 4, 3])] };
      },
    },
    {
      id: `${N}/t-std-before-thousand`, band: 'standard', kind: 'plain', wording: 'Read the number',
      sample: (rng) => ({ Mg: rng.int(1, 9), Th: rng.int(10, 99), R: rng.int(1, 99) }),
      build({ Mg, Th, R }) {
        const N = Mg * 1e6 + Th * 1e3 + R;
        return { wording: 'Read the number', parts: [groupPart(Mg, Th, R, 'th', `Read ${fmt(N)}. What number comes just before the word "thousand"?`)] };
      },
    },
    {
      id: `${N}/t-std-numerals`, band: 'standard', kind: 'plain', wording: 'Write in numerals',
      sample: (rng) => ({ Mg: rng.int(10, 99), Th: rng.int(10, 99), R: rng.int(1, 99) }),
      build({ Mg, Th, R }) {
        return { wording: 'Write in numerals', parts: [numeralsPart(Mg, Th, R, `Write in numerals: ${phrase(Mg, Th, R)}.`, {}, [2, 3, 1, 4])] };
      },
    },
    {
      id: `${N}/t-std-group-rest`, band: 'standard', kind: 'plain', wording: 'Write the number in the rest group',
      sample: (rng) => ({ Mg: rng.int(1, 9), Th: rng.int(10, 99), R: rng.int(1, 99) }),
      build({ Mg, Th, R }) {
        const N = Mg * 1e6 + Th * 1e3 + R;
        return { wording: 'Write the number in the rest group', parts: [groupPart(Mg, Th, R, 'rest', `In ${fmt(N)}, what number is in the rest group (ones)?`)] };
      },
    },
    {
      id: `${N}/t-std-shift`, band: 'standard', kind: 'plain', wording: 'Find the number that is 20,000 more',
      sample: (rng) => ({ Mg: rng.int(1, 9), Th: rng.int(10, 99), R: rng.int(1, 99) }),
      build({ Mg, Th, R }) {
        const N = Mg * 1e6 + Th * 1e3 + R;
        return { wording: 'Find the number that is 20,000 more', parts: [shiftPart(N, 20000, `What number is 20,000 more than ${fmt(N)}?`)] };
      },
    },
    {
      id: `${N}/t-std-town`, band: 'standard', kind: 'word', wording: 'Write in numerals',
      sample: (rng) => ({ Mg: rng.int(10, 99), Th: rng.int(10, 99), R: rng.int(1, 99) }),
      build({ Mg, Th, R }) {
        return { wording: 'Write in numerals', context: 'town', parts: [numeralsPart(Mg, Th, R, `Imagine a town has ${phrase(Mg, Th, R)} people. Write that number in numerals.`, {}, [1, 3, 4, 2])] };
      },
    },
    {
      id: `${N}/t-exam-groups`, band: 'exam', kind: 'plain', wording: 'Write the number in a group',
      sample: (rng) => ({ Mg: rng.int(1, 9), Th: rng.int(10, 99), R: rng.int(1, 99) }),
      build({ Mg, Th, R }) {
        const N = Mg * 1e6 + Th * 1e3 + R;
        const sum = Mg + Th;
        return {
          wording: 'Write the number in a group',
          stem: `The number is ${fmt(N)}.`,
          parts: [
            groupPart(Mg, Th, R, 'th', 'Write the number in the thousands group.', { label: '(a)', marks: 1 }),
            groupPart(Mg, Th, R, 'mg', 'Write the number in the millions group.', { label: '(b)', marks: 1 }),
            {
              label: '(c)', marks: 1,
              prompt: 'Hence find the sum of your two answers.',
              answer: rat(sum), check: rat(Mg + Th),
              why: {
                [S(1)]: `You kept the two groups apart and added them: ${Mg} + ${Th} = ${sum}.`,
                [S(2)]: `You added the two groups: ${Mg} + ${Th} = ${sum}.`,
              },
              distractors: take(rat(sum), [dd(1, Mg), dd(2, Th * 10), dd(3, Th)]),
            },
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-numerals`, band: 'exam', kind: 'plain', wording: 'Write in numerals',
      sample: (rng) => ({ Mg: rng.int(1, 9), Th: rng.int(10, 99), R: rng.int(1, 99) }),
      build({ Mg, Th, R }) {
        const base = Mg * 1e6 + Th * 1e3 + R;
        return {
          wording: 'Write in numerals',
          stem: `A number is read as ${phrase(Mg, Th, R)}.`,
          parts: [
            numeralsPart(Mg, Th, R, 'Write the number in numerals.', { label: '(a)', marks: 2 }, [2, 1, 3, 4]),
            shiftPart(base, 20000, 'Hence write, in numerals, the number that is 20,000 more than your answer.', { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-county`, band: 'exam', kind: 'word', wording: 'Write in numerals',
      sample: (rng) => ({ Mg: rng.int(10, 99), Th: rng.int(10, 99), R: rng.int(1, 99) }),
      build({ Mg, Th, R }) {
        const base = Mg * 1e6 + Th * 1e3 + R;
        return {
          wording: 'Write in numerals', context: 'county',
          stem: `Imagine a county budget is KSh ${phrase(Mg, Th, R)}.`,
          parts: [
            numeralsPart(Mg, Th, R, 'Write the budget in numerals.', { label: '(a)', marks: 1 }, [3, 2, 1, 4]),
            shiftPart(base, 100000, 'Hence write, in numerals, the budget 100,000 shillings more.', { label: '(b)', marks: 2 }),
          ],
        };
      },
    },
    {
      id: `${N}/t-exam-shift`, band: 'exam', kind: 'plain', wording: 'Write the number in the thousands group',
      sample: (rng) => ({ Mg: rng.int(1, 9), Th: rng.int(10, 99), R: rng.int(1, 99) }),
      build({ Mg, Th, R }) {
        const N = Mg * 1e6 + Th * 1e3 + R;
        return {
          wording: 'Write the number in the thousands group',
          stem: `The number is ${fmt(N)}.`,
          parts: [
            groupPart(Mg, Th, R, 'th', 'Write the number in the thousands group.', { label: '(a)', marks: 1 }),
            shiftPart(N, 1000, 'Hence write the number that is 1,000 more.', { label: '(b)', marks: 2 }),
          ],
        };
      },
    },

  ],
};
