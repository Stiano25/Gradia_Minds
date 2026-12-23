// "Show me" for INT-9.03: divide the sizes, choose the sign from the two signs, multiply back.
import { num, br, size, signScreens, tap, check, work, mineFor, arrange, key, shorten, phrases } from './lib.js';

const SLIPS = {
  2: 'You took away. Ask how many times one size fits in.',
  3: 'You multiplied. This one needs dividing.',
  4: 'You took away. This one needs dividing.',
};
const SIGN = { 1: 'Same signs give plus, even when both are minus.' };

// One x ÷ y: sizes, sign, multiply back. `final` puts the answer on the last screen.
function divide(x, y, served = {}, final = true) {
  const [a, b] = [size(x), size(y)];
  const q = a / b;
  const ans = x / y;
  const options = [...new Set([q, a - b, q + 1, q - 1].filter((v) => v > 0))].slice(0, 3);
  const minus = [...new Set([x, y])].filter((v) => v < 0);
  const sum = `${br(x)} ÷ ${br(y)}`;
  const last = `${sum} = [${num(ans)}]`;
  return [
    ...(minus.length ? [work('The size is the number without its sign.', { lines: minus.map((v) => `The size of ${num(v)} is ${size(v)}`) },
      'Work with the sizes first. The sign comes later.', { step: 0 })] : []),
    work('Divide asks how many fit in.', { lines: [`How many ${b}s make ${a}?`] }, 'Count in equal jumps until you get there.', { step: 0 }),
    check(`How many times does ${b} go into ${a}?`, options.map(String), String(q), `${q} times, because ${q} × ${b} = ${a}.`,
      `Count in ${b}s until you reach ${a}.`, { step: 0, only: 1, is: `${a} ÷ ${b}` }),
    work('Divide the sizes.', { lines: [`${a} ÷ ${b} = ${q}`] }, 'No sign yet. That comes next.', { step: 0, ...mineFor(served, SLIPS) }),
    ...signScreens(x, y, 1, served, SIGN),
    work('Multiply back to test it.', { lines: [`${br(ans)} × ${br(y)} = ${br(x)}`] }, 'You get the first number again, so it is right.', { step: 2 }),
    work(final ? 'Write the answer with its sign.' : 'Keep this first answer.', { lines: [last] },
      ans < 0 ? 'The minus goes in front.' : 'A plus answer is written with no sign.', { step: 2, ...(final ? { ans: num(ans) } : {}) }),
  ];
}

// The second division in the same question: one worked screen.
function divideAgain(x, y, served) {
  const [a, b] = [size(x), size(y)];
  const ans = x / y;
  return work('Divide again the same way.', { lines: [`${a} ÷ ${b} = ${a / b}`, `${br(x)} ÷ ${br(y)} = [${num(ans)}]`] },
    (x < 0) === (y < 0) ? 'Same signs give plus.' : 'Different signs give minus.', { ans: num(ans), ...mineFor(served, SLIPS) });
}

const P = (p) => p;
const plain = (x, y, lead, means, extra = {}) => P({ x, y, lead, means, ...extra });
const signed = ({ q, b, sa, sb }) => [sa * q * b, sb * b];
const PLANS = {
  't-easy-one-negative': ({ q, b, negFirst }) => plain(negFirst ? -q * b : q * b, negFirst ? b : -b, 'Work out'),
  't-easy-two-negatives': ({ q, b }) => plain(-q * b, -b, 'Divide'),
  't-easy-quotient-of': (p) => plain(...signed(p), 'quotient of', 'Quotient means the answer to a divide.'),
  't-easy-fraction-bar': (p) => plain(...signed(p), 'Work out', 'The bar in a fraction means divide.'),
  't-std-two-digit': (p) => plain(...signed(p), 'What is'),
  't-std-big-two-negatives': ({ q, b }) => plain(-q * b, -b, 'Work out'),
  't-std-shared-debt': ({ n, q }) => P({ x: -n * q, y: n, tx: `debt of KSh ${n * q}`, sx: `A debt is minus: −${n * q}.`, ty: `${n} friends`, sy: `It is shared ${n} ways.`, order: 'yx', asked: 'each friend\'s share', askedSays: 'What one friend owes.', say: (v) => `Each friend's share is ${num(v)}.` }),
  't-std-tank': ({ q, b }) => P({ x: -q * b, y: -b, tx: `−${q * b} litres`, sx: `The whole change is −${q * b}.`, ty: `−${b} litres`, sy: `Each hour changes it by −${b}.`, asked: 'the number of hours', askedSays: 'How many hours it takes.', say: (v) => `It takes ${num(v)} hours.` }),
  't-exam-freezer': ({ h, r, u }, i) => (i === 0
    ? P({ x: -h * r, y: h, tx: `falls by ${h * r} °C`, sx: `A fall is minus: −${h * r}.`, ty: `${h} hours`, sy: `It is spread over ${h} hours.`, asked: 'find the change each hour', askedSays: 'The change in one hour.', say: (v) => `The change each hour is ${num(v)} °C.` })
    : P({ x: -r * u, y: -r, tx: `further ${r * u} °C`, sx: `A further fall is −${r * u}.`, earlier: 'Each hour changes by the answer to (a).', asked: 'Find the number of hours', askedSays: 'How many hours it takes.', say: (v) => `It takes ${num(v)} more hours.` })),
  't-exam-fees': ({ name, e, r, u }, i) => {
    const F = e * r * 5, f = r * 5;
    return i === 0
      ? P({ x: -F, y: e, tx: `Bank fees take KSh ${F}`, sx: `Fees take money, so −${F}.`, ty: `${e} equal months`, sy: `It is spread over ${e} months.`, asked: 'find the change each month', askedSays: 'The change in one month.', say: (v) => `The change each month is ${num(v)}.` })
      : P({ x: -f * u, y: -f, tx: `fees reach KSh ${f * u}`, sx: `Fees take money, so −${f * u}.`, earlier: 'Each month changes by the answer to (a).', asked: 'Find the number of months', askedSays: 'How many months it takes.', say: (v) => `It takes ${num(v)} months.` });
  },
  't-exam-use-answer': ({ q, b, m, neg }, i) => (i === 0
    ? plain(-q * b, b, 'Work out')
    : P({ x: neg ? -m * q : m * q, y: -q, after: 'work out', earlier: 'The bracket is the sum from (a).' })),
  't-exam-divide-again': ({ q, b, c, sa, sb, sc }, i) => (i === 0
    ? plain(sa * q * c * b, sb * b, 'Work out')
    : P({ x: (sa * q * c * b) / (sb * b), y: sc * c, again: true, earlier: 'The first two numbers give the answer to (a).' })),
};

function build({ template, params, part, index, text }) {
  const plan = PLANS[template.id.split('/')[1]]?.(params, index);
  if (!plan) return null;
  const { x, y } = plan;
  const ans = x / y;
  let seg, s;
  if (plan.earlier) {
    // The number that comes from (a): the divisor, except in "divide again", where it is the number divided.
    const value = num(plan.again ? x : y);
    const fromA = { k: plan.again ? 'x' : 'y', t: value, m: plan.again ? 'g' : 'y', after: 'The answer to (a) is ', ins: 'Tap the answer to (a).', say: `That gives ${value}.` };
    let other;
    if (plan.again) other = { k: 'y', t: br(y), m: 'y', after: ['work out', '÷', '÷'], ins: 'Tap the number to divide by now.', say: `Now divide by ${num(y)}.` };
    else other = { k: 'x', t: plan.tx ?? br(x), m: 'g', ...(plan.after ? { after: plan.after } : {}), ins: 'Tap the number being divided.', say: plan.sx ?? `${num(x)} is divided.` };
    ({ seg, taps: s } = phrases(`${text} The answer to (a) is ${value}.`, [
      other, fromA,
      ...(plan.asked ? [{ k: 'asked', t: plan.asked, m: 'u', ins: 'Tap what the question asks for.', say: plan.askedSays }] : []),
    ]));
    s.push(work('Write it as one division.', { lines: [`${br(x)} ÷ ${br(y)}`] }, plan.earlier));
  } else {
    const xAt = { k: 'x', t: plan.tx ?? br(x), m: 'g', ins: 'Tap the number being divided.', say: plan.sx ?? `${num(x)} is divided.` };
    const yAt = { k: 'y', t: plan.ty ?? br(y), m: 'y', ins: 'Tap the number you divide by.', say: plan.sy ?? `You divide by ${num(y)}.` };
    if (plan.lead) { xAt.after = plan.lead; yAt.after = [plan.lead, br(x)]; }
    ({ seg, taps: s } = phrases(text, [
      xAt, yAt,
      ...(plan.asked ? [{ k: 'asked', t: plan.asked, m: 'u', ins: 'Tap what the question asks for.', say: plan.askedSays }] : []),
    ]));
    if (plan.means) s.push(work('First, what the words mean.', { lines: [`${br(x)} ÷ ${br(y)}`] }, plan.means));
    else if (plan.asked) s.push(work('Write it as one division.', { lines: [`${br(x)} ÷ ${br(y)}`] }, 'The whole amount, split into equal parts.'));
  }
  const last = `${br(x)} ÷ ${br(y)} = [${num(ans)}]`;
  const said = plan.say?.(ans) ?? `The answer is ${num(ans)}.`;
  return arrange({
    text: seg,
    ...shorten(seg, [key('x', br(x), 'g'), ' ÷ ', key('y', br(y), 'y')]),
    s: [...s, ...divide(x, y, part)],
    done: { draw: { lines: [last] }, sub: said },
    ans: part.answer,
  }, part.id);
}

// Three numbers: two divisions, left to right.
function three({ params, part, text }) {
  const { m, b, c, sa, sb, sc } = params;
  const [x, y, z] = [sa * m * b * c, sb * b, sc * c];
  const lead = 'Work out ';
  const { seg, taps } = phrases(text, [
    { k: 'x', t: br(x), m: 'g', after: lead, ins: 'Tap the number being divided.', say: `Start with ${num(x)}.` },
    { k: 'y', t: br(y), m: 'y', after: [lead, br(x)], ins: 'Tap the first number you divide by.', say: `First divide by ${num(y)}.` },
    { k: 'z', t: br(z), m: 'y', after: [lead, br(x), br(y)], ins: 'Tap the second number you divide by.', say: `Then divide by ${num(z)}.` },
  ]);
  const ans = x / y / z;
  return arrange({
    text: seg,
    ...shorten(seg, [key('x', br(x), 'g'), ' ÷ ', key('y', br(y), 'y'), ' ÷ ', key('z', br(z), 'y')]),
    s: [
      ...taps,
      work('Divide two numbers at a time.', { lines: [`${br(x)} ÷ ${br(y)} first`, `then ÷ ${br(z)}`] }, 'Work from left to right.'),
      ...divide(x, y, part, false),
      divideAgain(x / y, z, part),
    ],
    done: { draw: { lines: [`${br(x / y)} ÷ ${br(z)} = [${num(ans)}]`] }, sub: `The answer is ${num(ans)}.` },
    ans: part.answer,
  }, part.id);
}

// Example A of the lesson: −12 ÷ 4 = −3.
const ex = divide(-12, 4);
for (const sc of ex) if (sc.t === 'check') sc.only = 1;
const opening = phrases('Work out (−12) ÷ 4.', [
  { k: 'x', t: '(−12)', m: 'g', ins: 'Tap the number being divided.', say: '−12 is divided.' },
  { k: 'y', t: '4', m: 'y', ins: 'Tap the number you divide by.', say: 'You divide by 4.' },
]);
const example = arrange({
  text: opening.seg,
  s: [...opening.taps, ...ex],
  done: { draw: { lines: ['(−12) ÷ 4 = [−3]'] }, sub: 'The answer is −3.' },
  ans: '-3',
}, 'INT-9.03 example');

export default {
  nodeId: 'INT-9.03',
  steps: ['Divide the sizes', 'Choose the sign', 'Multiply back'],
  example,
  build: (q) => (q.template.id.endsWith('t-std-three-numbers') ? three(q) : build(q)),
};
