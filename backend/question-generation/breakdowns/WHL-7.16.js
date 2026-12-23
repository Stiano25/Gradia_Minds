// "Show me" for WHL-7.16: stories. Decide between the highest common factor and the lowest common multiple, then use primes.
import { num, mark, asks, key, check, work, notes, build, long, groupsOf, powers, solve, abbreviate } from './whl-lib.js';

const NOTES = { 1: 'Equal cutting and meeting again need different tools.', 2: 'Do not just multiply the two numbers.', 3: 'Keep every prime you need, with its copies.', 4: 'Check what the story asks for.', 5: 'Adding the numbers does not answer this.' };
const TOOL = { hcf: 'Highest common factor', lcm: 'Lowest common multiple' };
const WHY = { hcf: ['Cutting into equal parts needs', 'the highest common factor'], lcm: ['Meeting together again needs', 'the lowest common multiple'] };

// Say which tool, and why. Ask only when the story does not name it.
const choose = (kind, served, ask) => [
  work('Which tool does a story need?', { lines: ask ? ['Equal parts, nothing left: highest common factor', 'Together again: lowest common multiple'] : [WHY[kind].join(' ')] },
    ask ? 'Look at what happens in the story.' : kind === 'hcf' ? 'The parts must go into both numbers.' : 'Both times must go into the answer.', { step: 1, ...notes(served, NOTES) }),
  ...(ask ? [check('Which one does this story need?', [TOOL.hcf, TOOL.lcm, 'Add the numbers'], TOOL[kind],
    kind === 'hcf' ? 'Yes. It splits into equal parts.' : 'Yes. They must meet again.', 'Is it cutting up, or meeting again?', { step: 1, ...notes(served, NOTES) })] : []),
];
const tool = (kind, xs, served, ask, last = true) => {
  const { s, value } = solve(kind, xs, served, NOTES, { at: [2, 2, 2, 2], last, end: last });
  return { s: [...choose(kind, served, ask), ...s], value };
};

// Both numbers with what they count: "96 bananas and 120 oranges", not "96 bananas and 120".
const THINGS = 'oranges|bananas|girls|boys|blue beads|red beads|seconds|minutes|metres|m ribbon|m\\b';
const between = (xs, text) => new RegExp(`${num(xs[0])}[^.?]*?${num(xs[1])}(?: (?:${THINGS}))?`).exec(text)[0];
function frame(part, shown, nums, phrase, say, s, line, sub, extra = [], brief, xs) {
  return build({
    part, shown,
    marks: [mark('n', nums, 'g', 'Tap the numbers.', 'These are the numbers to use.', { last: !shown.includes('(') }), asks(phrase, say), ...extra],
    // Two long gaps do not fit the short line: then the two numbers alone.
    short: brief ?? (phrase.length + nums.length > 86 ? [key('asked', phrase, 'u'), `? Gaps: ${xs[0]} and ${xs[1]} minutes.`]
      : [key('asked', phrase, 'u'), ': ', key('n', nums, 'g'), ...extra.flatMap((m) => [', ', key(m.k, m.t, 'g')]), '.']),
    s, lines: [line], sub,
  });
}

// The story is answered by the highest common factor or lowest common multiple itself.
function direct(kind, xs, part, shown, phrase, sub, ask = false, say = 'This is what the story wants.') {
  const { s, value } = tool(kind, xs, part, ask);
  return frame(part, shown, between(xs, shown), phrase, say, s, `[${num(value)}]`, sub(num(value)), [], undefined, xs);
}
// One more sum turns the common factor or multiple into the answer.
function then(kind, xs, part, shown, phrase, step, sub, ask = true) {
  const { s, value } = tool(kind, xs, part, ask, false);
  const { extra, line, out } = step(value);
  const nums = between(xs, shown);
  const brief = nums.length > 40 ? [key('asked', phrase, 'u'), `? Laps: ${xs[0]} s and ${xs[1]} s.`] : undefined;
  return frame(part, shown, nums, phrase, 'This is what the story asks for.', [...s, ...extra], line, sub(out), [], brief, xs);
}
const bananas = (xs, part, shown) => then('hcf', xs, part, shown, 'How many bananas are in each pack', (g) => {
  const q = xs[0] / g;
  return {
    out: q, line: `${xs[0]} ÷ ${g} = [${q}]`,
    extra: [
      check('What do you do with the bananas?', ['Share them between the packs', 'Multiply them by the packs'], 'Share them between the packs', 'Yes. Each pack gets the same.', 'The bananas are split up.', { step: 3, ...notes(part, NOTES) }),
      work('Share the bananas between the packs.', { lines: [`${xs[0]} ÷ ${g} = [${q}]`] }, 'That is what goes in one pack.', { step: 3, ans: String(q), ...notes(part, NOTES) }),
    ],
  };
}, (q) => `There are ${q} bananas in each pack.`);
const laps = (xs, who, part, shown) => then('lcm', xs, part, shown, `After how many laps by ${who} do they next meet`, (m) => {
  const q = m / xs[0];
  return {
    out: q, line: `${num(m)} ÷ ${xs[0]} = [${q}]`,
    extra: [
      check('That is seconds. How do you get laps?', ['Divide by one lap time', 'Multiply by one lap time'], 'Divide by one lap time', 'Yes. Count the laps that fit.', 'Count how many laps fit in it.', { step: 3, ...notes(part, NOTES) }),
      work(`Count the laps ${who} runs.`, { lines: [`${num(m)} ÷ ${xs[0]} = [${q}]`] }, `Each lap takes ${xs[0]} seconds.`, { step: 3, ans: String(q), ...notes(part, NOTES) }),
    ],
  };
}, (q) => `${who} has run ${q} laps.`);
const pieces = (xs, who, part, shown) => then('hcf', xs, part, shown, `How many pieces does ${who} get altogether`, (g) => {
  const [a, b] = xs.map((x) => x / g);
  return {
    out: a + b, line: `${a} + ${b} = [${a + b}]`,
    extra: [
      work('Count the pieces from each wire.', { lines: [`${xs[0]} ÷ ${g} = ${a}`, `${xs[1]} ÷ ${g} = ${b}`] }, 'Each piece is that long.', { step: 3, ...notes(part, NOTES) }),
      check('How do you count them all?', ['Add both wires', 'Multiply both wires'], 'Add both wires', 'Yes. Put the two piles together.', 'Altogether means both piles.', { step: 3 }),
      work('Add the pieces.', { lines: [`${a} + ${b} = [${a + b}]`] }, 'That is every piece.', { step: 3, ans: String(a + b), ...notes(part, NOTES) }),
    ],
  };
}, (n) => `${who} gets ${n} pieces.`);
const trips = (xs, part, shown) => then('lcm', xs, part, shown, 'how many times has matatu A left the stage', (m) => {
  const q = m / xs[0];
  return {
    out: q, line: `${num(m)} ÷ ${xs[0]} = [${q}]`,
    extra: [
      check('How do you count the trips of A?', ['Divide by the gap of A', 'Multiply by the gap of A'], 'Divide by the gap of A', 'Yes. Count the gaps that fit.', 'Count how many gaps fit in.', { step: 3, ...notes(part, NOTES) }),
      work('Count the gaps of matatu A.', { lines: [`${num(m)} ÷ ${xs[0]} = [${q}]`] }, 'One departure at the end of each gap.', { step: 3, ans: String(q), ...notes(part, NOTES) }),
    ],
  };
}, (q) => `Matatu A has left ${q} times.`);

function factorise(n, part, shown) {
  const gs = groupsOf(n);
  const answer = powers(gs);
  let m = n;
  const s = [check('Which prime do you try first?', ['The smallest one', 'The biggest one'], 'The smallest one', 'Yes. Start with two, then go up.', 'Start small and work upwards.', { step: 2, ...notes(part, NOTES) })];
  gs.forEach(({ p, k }) => {
    const lines = [];
    for (let j = 0; j < k; j++) { lines.push(`${num(m)} ÷ ${p} = ${num(m / p)}`); m /= p; }
    s.push(work(`Divide by ${p} while it goes exactly.`, { lines }, m === 1 ? 'You reached one, so stop.' : `${p} does not go in again.`, { step: 2, ...notes(part, NOTES) }));
  });
  s.push(work('Write each prime once, with its power.', { lines: [gs.some((g) => g.k > 1) ? `${long(n)} = [${answer}]` : `[${answer}]`] }, 'The raised number counts the copies.', { step: 3, ans: answer, ...notes(part, NOTES) }));
  return build({
    part, shown,
    marks: [mark('n', `Write ${n}`, 'g', 'Tap the number to break up.', `The number is ${n}.`), asks('product of prime factors', 'Primes multiplied together.'), mark('f', 'index form', 'g', 'Tap how to write it.', 'Repeats become powers.')],
    short: [key('n', `Write ${n}`, 'g'), ' as a ', key('asked', 'product of prime factors', 'u'), ' in ', key('f', 'index form', 'g'), '.'],
    s, lines: [`[${answer}]`], sub: `${n} is ${answer}.`,
  });
}

function recipe({ template, params, part, index: i, text }) {
  const id = template.id.split('/t-')[1].split('#')[0];
  const { xs, name } = params;
  const find = (re) => re.exec(text)[0];
  if (id === 'easy-bracelets') return direct('hcf', xs, part, text, find(/How many bracelets can \S+ make/), (v) => `${name} can make ${v} bracelets.`);
  if (id === 'easy-ribbon') return direct('hcf', xs, part, text, 'How long is each piece', (v) => `Each piece is ${v} m long.`);
  if (id === 'easy-decide') return direct('lcm', xs, part, text, 'next happen together', (v) => `They next happen together at ${v}.`);
  if (id === 'easy-bells') return direct('lcm', xs, part, text, 'After how many minutes do they next ring together', (v) => `They ring together after ${v} minutes.`);
  if (id === 'std-buses') return direct('lcm', xs, part, text, 'After how many minutes do they next leave together', (v) => `They leave together after ${v} minutes.`);
  if (id === 'std-packs') return bananas(xs, part, text);
  if (id === 'std-teams') return direct('hcf', xs, part, text, 'What is the biggest team size', (v) => `The biggest team size is ${v}.`);
  if (id === 'std-decide') return direct('hcf', xs, part, text, 'the greatest number of equal groups', (v) => `There can be ${v} equal groups.`);
  if (id === 'std-track') return laps(xs, name, part, text);
  if (id === 'exam-prime-packs') {
    if (i < 2) return factorise(xs[i], part, text);
    if (i === 2) return direct('hcf', xs, part, text, 'greatest number of packs', (v) => `${name} can make ${v} packs.`, true);
    return bananas(xs, part, text);
  }
  if (id === 'exam-both') return direct(i ? 'lcm' : 'hcf', xs, part, text, i ? 'LCM' : 'GCD', (v) => `The ${TOOL[i ? 'lcm' : 'hcf'].toLowerCase()} is ${v}.`, false,
    i ? 'LCM means lowest common multiple.' : 'GCD means highest common factor.');
  if (id === 'exam-wire') return i ? pieces(xs, name, part, text) : direct('hcf', xs, part, text, 'What is the length of each piece', (v) => `Each piece is ${v} m long.`);
  if (id === 'exam-matatus') return i ? trips(xs, part, text) : direct('lcm', xs, part, text, 'After how many minutes do they next leave together', (v) => `They leave together after ${v} minutes.`);
  return null;
}

export default {
  nodeId: 'WHL-7.16',
  steps: ['Find what is asked', 'Choose the tool', 'Work it out', 'Answer the story'],
  example: abbreviate(direct('lcm', [4, 6], { answer: '12', distractors: [] }, 'Write the LCM of 4 and 6, for two bells that next happen together.', 'next happen together', (v) => `They next happen together at ${v}.`)),
  build: (args) => abbreviate((recipe)(args)),
};
