// "Show me" for INT-8.03: dot on the first number, the sign gives the direction, count the jumps, read the landing.
import { num, br, segment, tap, check, work, mineFor, arrange, key, shorten } from './lib.js';

const stored = (n) => String(n); // the served answers use a plain hyphen

// Jumps of 1, or of a round step when there would be more than 12 of them.
export function jumpsFor(size) {
  if (size <= 12) return { jumps: size, unit: 1 };
  const unit = [100, 50, 10, 5].find((u) => size % u === 0 && size / u >= 2);
  if (unit) return { jumps: size / unit, unit };
  // No round step fits (13, 14, 52): up to 20 still counts in ones, beyond that one big jump.
  return size <= 20 ? { jumps: size, unit: 1 } : { jumps: 1, unit: size };
}

// `say` is the closing line of a word question, in the question's own words.
function screens(x, y, served, say) {
  const ans = x + y;
  const dir = y < 0 ? -1 : 1;
  const way = y < 0 ? 'left' : 'right';
  const side = (v) => (v < 0 ? 'Left' : 'Right');
  const { jumps, unit } = jumpsFor(Math.abs(y));
  const big = unit === Math.abs(y) && unit > 12;
  const count = `${jumps} ${jumps === 1 ? 'jump' : 'jumps'}`;
  const sum = `${br(x)} + ${br(y)}`;
  const line = (extra) => ({ line: { from: x, jumps: 0, dir: 0, unit, ...extra } });
  const moving = { jumps, dir };
  const landing = { line: { from: x, jumps, dir, unit, land: 1 }, cap: `${sum} = [${num(ans)}]` };
  const options = ans === 0 ? [0, 1] : [ans, -ans].sort((a, b) => a - b);
  const landed = say?.(ans) ?? `You land on ${num(ans)}.`;
  let where = '0. You are back at 0.';
  if (ans > 0) where = `${num(ans)}. You are right of 0.`;
  if (ans < 0) where = `${num(ans)}. You are left of 0, so it has a minus.`;
  const oneShort = unit === 1 ? 'You counted the starting dot as a jump.' : `That is 1 short. ${big ? 'The' : 'Each'} jump is ${unit}.`;

  const s = [];
  if (x !== 0) {
    s.push(check(`Which side of 0 is ${num(x)}?`, ['Left', 'Right'], side(x),
      `${side(x)}. ${x < 0 ? 'Minus' : 'Plus'} numbers are ${side(x).toLowerCase()} of 0.`, 'Look for a minus in front of the number.', { step: 0 }));
  }
  s.push(
    work('Put a dot on the first number.', line({}), x === 0 ? 'The dot is on 0.' : `The dot is on ${num(x)}, ${side(x).toLowerCase()} of 0.`,
      { step: 0, ...mineFor(served, { 1: `You started on the wrong side. Start at ${num(x)}.` }) }),
    check('Which way do you move?', ['Left', 'Right'], side(dir), `${side(dir)}, because you add ${num(y)}.`,
      'Look at the sign of the number you add.', { step: 1, only: 1, draw: line({}) }),
    work(`Adding ${num(y)} moves ${way}.`, line({ dir, arrow: 1 }), `A ${y < 0 ? 'minus' : 'plus'} moves you ${way}.`,
      { step: 1, ...mineFor(served, { 2: `You went the wrong way. Adding ${num(y)} moves ${way}.` }) }),
    // One big jump has nothing to count.
    ...(big ? [] : [check('How many jumps?', [jumps - 1, jumps, jumps + 1].map(String), String(jumps),
      `${count}.${unit > 1 ? ` Each jump is ${unit}.` : ''}`,
      unit > 1 ? `Each jump is ${unit}. Look at the number you add.` : 'Look at the number you add.',
      { step: 2, only: 1, is: String(jumps), draw: line({ dir, arrow: 1 }) })]),
    work(big ? `One big jump of ${unit} to the ${way}.` : `Make ${count} ${way}.`, line(moving),
      big ? `One jump of ${unit} covers it.` : unit > 1 ? `Each jump is ${unit}.` : 'Count the jumps, not the dots.',
      { step: 2, ...mineFor(served, { 4: oneShort }) }),
    check('Where do you land?', options.map(num), num(ans), where, big ? `Make the jump from ${num(x)} again.` : `Count the jumps again from ${num(x)}.`,
      { step: 3, only: 1, is: sum, draw: line(moving) }),
    work('Read where you land.', landing, landed, {
      step: 3, ans: num(ans),
      ...mineFor(served, { 3: `You left off the sign. You land on ${num(ans)}.` }),
    }),
  );
  return { s, done: { draw: landing, sub: landed }, ans: served.answer };
}

// Per template: the two numbers, and the words for the start, the number added and (word questions) the ask,
// what the ask means (`askedSays`) and the closing line (`say`).
const P = (p) => p; // { x, y, start, add, asked?, askedSays?, say?, startSays?, addSays? }
const total = (v) => `Her total is KSh ${num(v)}, ${v > 0 ? 'a profit' : v < 0 ? 'a loss' : 'neither profit nor loss'}.`;
const floor = { askedSays: 'The floor after the lift moves.', say: (v) => `The lift reaches floor ${num(v)}.` };
const plus = (words, v) => ({ add: words, addSays: `${words[0].toUpperCase()}${words.slice(1)} means + ${br(v)}.` });
const PLANS = {
  't-easy-cross': ({ a, b }) => P({ x: -a, y: b, start: `(−${a})`, add: `+ ${b}` }),
  't-easy-positive-first': ({ a, b }) => P({ x: a, y: -b, start: `${a}`, add: `−${b}` }),
  't-std-positive-first': ({ a, b }) => P({ x: a, y: -b, start: `${a}`, add: `−${b}` }),
  't-easy-two-negatives': ({ a, b }) => P({ x: -a, y: -b, start: `(−${a})`, add: `+ (−${b})` }),
  't-std-two-negatives': ({ a, b }) => P({ x: -a, y: -b, start: `(−${a})`, add: `+ (−${b})` }),
  't-easy-plus-words': ({ a, b }) => P({ x: -a, y: b, start: `−${a}`, add: `plus ${b}`, addSays: `Plus ${b} means + ${b}.` }),
  't-std-debt': ({ a, b, name }) => P({ x: -a, y: b, start: `−${a}`, add: `gives her KSh ${b}`, addSays: `Getting KSh ${b} means + ${b}.`, asked: 'her money position now', askedSays: 'Her money position after the gift.', say: (v) => `${name}'s money position is now ${num(v)}.` }),
  't-std-submarine': ({ a, b }) => P({ x: -a, y: b, start: `−${a} m`, ...plus(`rises ${b} m`, b), asked: 'its new position', askedSays: 'Where the submarine is after it rises.', say: (v) => `The submarine is now at ${num(v)} m.` }),
  't-std-football': ({ a, b }) => P({ x: -a, y: b, start: `−${a}`, ...plus(`improves by ${b}`, b), asked: 'the new goal difference', askedSays: 'The goal difference after the next match.', say: (v) => `The new goal difference is ${num(v)}.` }),
  't-exam-basement-lift': ({ a, u, d }, i) => (i === 0
    ? P({ x: -a, y: u, start: `−${a}`, ...plus(`goes up ${u} floors`, u), asked: 'the floor it reaches', ...floor })
    : P({ x: -a + u, y: -d, earlier: true, ...plus(`goes down ${d} floors`, -d), asked: 'find the floor', ...floor })),
  't-exam-day-temperature': ({ n, r, f }, i) => [
    P({ x: -n, y: r, start: `−${n} °C`, ...plus(`rises by ${r} degrees`, r), asked: 'the midday temperature', askedSays: 'The temperature at midday.', say: (v) => `It is ${num(v)} °C at midday.` }),
    P({ x: -n + r, y: -f, earlier: true, ...plus(`falls by ${f} degrees`, -f), asked: 'the evening temperature', askedSays: 'The temperature in the evening.', say: (v) => `It is ${num(v)} °C in the evening.` }),
    P({ x: r, y: -f, start: `${r}`, startAfter: 'that is ', add: `(−${f})`, addAfter: 'that is ', asked: 'the total change', askedSays: 'The change from midday to evening.', say: (v) => `The change is ${num(v)} degrees.` }),
  ][i],
  't-exam-trader': ({ a, b, c }, i) => (i === 0
    ? P({ x: -a, y: b, start: `a loss of KSh ${a}`, startSays: `A loss of ${a} means start at −${a}.`, add: `a profit of KSh ${b}`, addSays: `A profit of ${b} means + ${b}.`, asked: 'her total profit or loss', askedSays: 'One total: did she gain or lose?', say: total })
    : P({ x: -a + b, y: -c, earlier: true, add: `a loss of KSh ${c}`, addAfter: 'On Wednesday', addSays: `A loss of ${c} means + (−${c}).`, asked: 'her total for the three days', askedSays: 'Her total over all three days.', say: total })),
  't-exam-diver': ({ m, r, s }, i) => (i === 0
    ? P({ x: -m, y: r, start: `−${m} m`, ...plus(`rises ${r} m`, r), asked: 'her new position', askedSays: 'Where she is after rising.', say: (v) => `She is at ${num(v)} m.` })
    : P({ x: -m + r, y: s, earlier: true, ...plus(`rises another ${s} m`, s), asked: 'her position now', askedSays: 'Where she is after rising again.', say: (v) => `She is now at ${num(v)} m.` })),
};

function build({ template, params, part, index, text }) {
  const plan = PLANS[template.id.split('/')[1]]?.(params, index);
  if (!plan) return null;
  let shown = text;
  let start = plan.start;
  let startAfter = plan.startAfter;
  if (plan.earlier) {
    start = num(plan.x);
    startAfter = 'The answer to (a) is ';
    // Part (b) is the last earlier answer used: (a) for every part that needs one.
    shown = `${text} The answer to (a) is ${start}.`;
  }
  // Without "of " or "Add " before it, a short first number could be found inside another.
  const seg = segment(shown, [
    { k: 'start', t: start, m: 'g', ...(startAfter ? { after: startAfter } : {}) },
    { k: 'add', t: plan.add, m: 'y', ...(plan.addAfter ? { after: plan.addAfter } : plan.earlier ? {} : { after: start }) },
    ...(plan.asked ? [{ k: 'asked', t: plan.asked, m: 'u', last: plan.asked === 'find the floor' }] : []),
  ]);
  const body = screens(plan.x, plan.y, part, plan.say);
  return arrange({
    text: seg,
    ...shorten(seg, [key('start', num(plan.x), 'g'), ' + ', key('add', br(plan.y), 'y')]),
    s: [
      tap('start', 'Tap the start number.', plan.startSays ?? `Start at ${num(plan.x)}.`),
      tap('add', plan.asked ? 'Tap what changes it.' : 'Tap the number you add.', plan.addSays ?? `You add ${num(plan.y)}.`),
      ...(plan.asked ? [tap('asked', 'Tap what the question asks for.', plan.askedSays, { dim: 1 })] : []),
      ...body.s,
    ],
    done: body.done,
    ans: body.ans,
  }, part.id);
}

// Example A of the lesson: 2 + (−5) = −3.
const ex = screens(2, -5, { answer: stored(-3), distractors: [] });
// As in the other examples, every check is a step's small question (`only`).
for (const sc of ex.s) if (sc.t === 'check') Object.assign(sc, { step: sc.step ?? 0, only: 1 });
const example = {
  text: segment('Work out 2 + (−5).', [{ k: 'start', t: '2', m: 'g' }, { k: 'add', t: '(−5)', m: 'y' }]),
  s: [tap('start', 'Tap the start number.', 'Start at 2.'), tap('add', 'Tap the number you add.', 'You add −5.'), ...ex.s],
  done: ex.done,
  ans: ex.ans,
};
arrange(example, 'INT-8.03 example');

export default {
  nodeId: 'INT-8.03',
  steps: ['Dot on the first number', 'The sign gives the direction', 'Count the jumps', 'Read where you land'],
  example,
  build,
};
