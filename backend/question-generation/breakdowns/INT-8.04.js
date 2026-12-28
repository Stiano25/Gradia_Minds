// "Show me" for INT-8.04: dot on the first number, the sign of the number taken away gives the direction,
// count the jumps, read the landing.
import { num, br, segment, tap, check, work, mineFor, arrange, key, shorten } from './lib.js';
import { jumpsFor } from './INT-8.03.js';

const side = (v) => (v < 0 ? 'Left' : 'Right');
const RULE = { lines: ['Take away a plus number: move left', 'Take away a minus number: move right'] };

// x − y. `say` is the closing line, in the question's own words.
function screens(x, y, served, say) {
  const ans = x - y;
  const dir = y < 0 ? 1 : -1;
  const way = dir < 0 ? 'left' : 'right';
  const kind = y < 0 ? 'minus' : 'plus';
  const { jumps, unit } = jumpsFor(Math.abs(y));
  const big = unit === Math.abs(y) && unit > 12;
  const count = `${jumps} ${jumps === 1 ? 'jump' : 'jumps'}`;
  const sum = `${br(x)} − ${br(y)}`;
  const line = (extra) => ({ line: { from: x, jumps: 0, dir: 0, unit, ...extra } });
  const moving = { jumps, dir };
  const landing = { line: { from: x, jumps, dir, unit, land: 1 }, cap: `${sum} = [${num(ans)}]` };
  const options = ans === 0 ? [0, 1] : [ans, -ans].sort((a, b) => a - b);
  const landed = say?.(ans) ?? `You land on ${num(ans)}.`;
  let where = '0. You are back at 0.';
  if (ans > 0) where = `${num(ans)}. You are right of 0.`;
  if (ans < 0) where = `${num(ans)}. You are left of 0, so it has a minus.`;
  const oneShort = unit === 1 ? 'You counted the starting dot as a jump.' : `That is 1 short. ${big ? 'The' : 'Each'} jump is ${unit}.`;

  const s = [
    check(`Which side of 0 is ${num(x)}?`, ['Left', 'Right'], side(x),
      `${side(x)}. ${x < 0 ? 'Minus' : 'Plus'} numbers are ${side(x).toLowerCase()} of 0.`, 'Look for a minus in front of the number.', { step: 0 }),
    work('Put a dot on the first number.', line({}), `The dot is on ${num(x)}, ${side(x).toLowerCase()} of 0.`,
      { step: 0, ...mineFor(served, { 2: `You started on the wrong side. Start at ${num(x)}.` }) }),
    work('Taking away moves you along the line.', RULE, 'Which way depends on the number you take away.', { step: 1 }),
    check('Which way do you move?', ['Left', 'Right'], side(dir), `${side(dir)}. You take away a ${kind} number.`,
      'Look at the sign of the number you take away.', { step: 1, draw: line({}) }),
    work(`Taking away ${num(y)} moves ${way}.`, line({ dir, arrow: 1 }), `Take away a ${kind} number: move ${way}.`,
      { step: 1, ...mineFor(served, { 1: `You went the wrong way. Taking away ${num(y)} moves ${way}.` }) }),
    ...(big ? [] : [check('How many jumps?', [jumps - 1, jumps, jumps + 1].map(String), String(jumps),
      `${count}.${unit > 1 ? ` Each jump is ${unit}.` : ''}`,
      unit > 1 ? `Each jump is ${unit}. Look at the number you take away.` : 'Look at the number you take away.',
      { step: 2, only: 1, is: String(jumps), draw: line({ dir, arrow: 1 }) })]),
    work(big ? `One big jump of ${unit} to the ${way}.` : `Make ${count} ${way}.`, line(moving),
      big ? `One jump of ${unit} covers it.` : unit > 1 ? `Each jump is ${unit}.` : 'Count the jumps, not the dots.',
      { step: 2, ...mineFor(served, { 4: oneShort }) }),
    check('Where do you land?', options.map(num), num(ans), where, big ? `Make the jump from ${num(x)} again.` : `Count the jumps again from ${num(x)}.`,
      { step: 3, only: 1, is: sum, draw: line(moving) }),
    work('Read where you land.', landing, landed, {
      step: 3, ans: num(ans),
      ...mineFor(served, { 3: ans < 0 ? `You left off the sign. You land on ${num(ans)}.` : `Check which way you moved. You land on ${num(ans)}.` }),
    }),
  ];
  return { s, done: { draw: landing, sub: landed }, ans: served.answer };
}

// Per template: start x, number taken away y, the phrases that say them, and (word questions) what is asked.
const P = (p) => p;
const temp = (v) => `The new temperature is ${num(v)} °C.`;
const money = (name) => (v) => `${name}'s money position is now ${num(v)}.`;
const sumPlan = (x, y, start = br(x), take = br(y), extra = {}) => P({ x, y, start, take, ...extra });
const PLANS = {
  't-easy-below-zero': ({ a, b }) => sumPlan(a, b),
  't-easy-subtract-from': ({ a, b }) => sumPlan(a, b, `${a}`, `${b}`, { startAfter: 'from' }),
  't-easy-take-negative': ({ a, b }) => sumPlan(a, -b, `${a}`, br(-b), { startAfter: 'from' }),
  't-easy-negative-first': ({ a, b }) => sumPlan(-a, b),
  't-std-two-negatives-up': ({ a, b }) => sumPlan(-a, -b),
  't-std-negative-minus-positive': ({ a, b }) => sumPlan(-a, b, num(-a), `${b}`),
  't-std-two-negatives-down': ({ a, b }) => sumPlan(-a, -b, br(-a), br(-b), { startAfter: 'from' }),
  't-std-freezer': ({ s, d }) => P({ x: s, y: d, start: `${s} °C`, take: `drops by ${d} degrees`, takeSays: `A drop of ${d} means take away ${d}.`, asked: 'find the new temperature', askedSays: 'The temperature after the drop.', why: 'Start temperature, take away the drop.', say: temp }),
  't-std-hill-pit': ({ h, p }) => sumPlan(h, -p, `${h}`, br(-p), { startAfter: 'Work out', asked: 'How many metres higher', askedSays: 'The gap in height, hill above pit.', why: 'How much higher: the hill take away the pit.', say: (v) => `The hill is ${num(v)} m higher than the pit.` }),
  't-exam-nyahururu': ({ n, f, T }, i) => (i === 0
    ? P({ x: -n, y: f, start: `−${n} °C`, take: `falls by ${f} degrees`, takeSays: `A fall of ${f} means take away ${f}.`, asked: 'find the temperature', askedSays: 'The temperature at 7 a.m.', why: 'Start temperature, take away the fall.', say: (v) => `It is ${num(v)} °C at 7 a.m.` })
    : P({ x: T, y: -n - f, start: `${T} °C`, earlier: 'take', asked: 'how many degrees higher', askedSays: 'The gap from 7 a.m. up to noon.', why: 'How much higher: noon take away 7 a.m.', say: (v) => `Noon is ${num(v)} degrees higher than 7 a.m.` })),
  't-exam-nairobi': ({ n, m }, i) => (i === 0
    ? sumPlan(n, -m, `${n}`, br(-m), { startAfter: 'Work out', asked: 'How many degrees warmer', askedSays: 'The gap between the two temperatures.', why: 'How much warmer: Nairobi take away Mt Kenya.', say: (v) => `Nairobi is ${num(v)} degrees warmer.` })
    : P({ x: -m, y: n + m, start: `−${m} °C`, earlier: 'take', asked: 'find the new temperature', askedSays: 'The temperature on Mt Kenya after the fall.', why: 'Start temperature, take away the fall.', say: temp })),
  't-exam-tower-lift': ({ p, q, g }, i) => (i === 0
    ? sumPlan(p, -q, `${p}`, br(-q), { startAfter: 'Work out', asked: 'How many floors higher', askedSays: 'The gap between the two floors.', why: 'How much higher: top floor take away lower floor.', say: (v) => `Floor ${p} is ${num(v)} floors higher.` })
    : P({ x: g, y: p + q, start: `floor ${g}`, startAfter: 'starts on', earlier: 'take', asked: 'find the floor it reaches', askedSays: 'Where the lift stops.', why: 'Start floor, take away the floors it goes down.', say: (v) => `The lift reaches floor ${num(v)}.` })),
  't-exam-cancelled-debt': ({ name, a, b, c }, i) => (i === 0
    ? sumPlan(-a, -b, br(-a), br(-b), { startAfter: 'Work out', asked: 'find her new money position', askedSays: 'Her money after the debt is gone.', why: 'Her money, take away the debt, a minus number.', say: money(name) })
    : P({ x: -a + b, y: -c, earlier: 'start', take: `debt of KSh ${c}`, takeSays: `Taking away that debt is − (−${c}).`, takeAfter: 'another', asked: 'find her money position', askedSays: 'Her money after this debt goes too.', why: 'Her money, take away the debt, a minus number.', say: money(name) })),
};

function build({ template, params, part, index, text }) {
  const plan = PLANS[template.id.split('/')[1]]?.(params, index);
  if (!plan) return null;
  let { start, take, startAfter, takeAfter } = plan;
  let shown = text;
  if (plan.earlier) {
    const value = plan.earlier === 'start' ? num(plan.x) : num(plan.y);
    shown = `${text} The answer to (a) is ${value}.`;
    if (plan.earlier === 'start') { start = value; startAfter = 'The answer to (a) is '; }
    else { take = value; takeAfter = 'The answer to (a) is '; }
  }
  // Without the words in front of it, a short number could be found inside another.
  if (!takeAfter && !startAfter && !plan.takeSays) takeAfter = start;
  if (!takeAfter && plan.startAfter === 'Work out') takeAfter = ['Work out', start];
  const seg = segment(shown, [
    { k: 'start', t: start, m: 'g', ...(startAfter ? { after: startAfter } : {}) },
    { k: 'take', t: take, m: 'y', ...(takeAfter ? { after: takeAfter } : {}) },
    ...(plan.asked ? [{ k: 'asked', t: plan.asked, m: 'u' }] : []),
  ]);
  const body = screens(plan.x, plan.y, part, plan.say);
  const taps = {
    start: tap('start', 'Tap the number you start from.', `Start at ${num(plan.x)}.`),
    take: tap('take', plan.takeSays ? 'Tap what you take away.' : 'Tap the number you take away.', plan.takeSays ?? `You take away ${num(plan.y)}.`),
    ...(plan.asked ? { asked: tap('asked', 'Tap what the question asks for.', plan.askedSays, { dim: 1 }) } : {}),
  };
  return arrange({
    text: seg,
    ...shorten(seg, [key('start', num(plan.x), 'g'), ' − ', key('take', br(plan.y), 'y')]),
    s: [
      ...seg.filter((x) => typeof x !== 'string').map((x) => taps[x.k]),
      // A word question: say why it is this take away before working it.
      ...(plan.why ? [work('Write it as one sum.', { lines: [`${br(plan.x)} − ${br(plan.y)}`] }, plan.why)] : []),
      ...body.s,
    ],
    done: body.done,
    ans: body.ans,
  }, part.id);
}

// Example A of the lesson: 2 − 6 = −4.
const ex = screens(2, 6, { answer: '-4', distractors: [] });
for (const sc of ex.s) if (sc.t === 'check') Object.assign(sc, { only: 1 });
const example = {
  text: segment('Work out 2 − 6.', [{ k: 'start', t: '2', m: 'g' }, { k: 'take', t: '6', m: 'y' }]),
  s: [tap('start', 'Tap the number you start from.', 'Start at 2.'), tap('take', 'Tap the number you take away.', 'You take away 6.'), ...ex.s],
  done: ex.done,
  ans: ex.ans,
};
arrange(example, 'INT-8.04 example');

export default {
  nodeId: 'INT-8.04',
  steps: ['Dot on the first number', 'The sign gives the direction', 'Count the jumps', 'Read where you land'],
  example,
  build,
};
