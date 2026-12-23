// "Show me" for INT-9.02: multiply the sizes, choose the sign from the two signs, write the answer.
import { num, br, size, signScreens, tap, check, work, mineFor, arrange, key, shorten, phrases } from './lib.js';

const SLIPS = {
  2: 'You added. This one needs multiplying.',
  3: 'You took away. This one needs multiplying.',
  4: 'Check the times table again for the two sizes.',
};
const SIGN = { 1: 'Same signs give plus, even when both are minus.' };

// One × of two numbers: sizes first, then the sign. Ends on the line with the answer.
function product(x, y, served = {}, final = true) {
  const [a, b] = [size(x), size(y)];
  const p = a * b;
  const ans = x * y;
  const options = [...new Set([a + b, p, a * (b + 1), a * (b - 1)])].slice(0, 3);
  const sizes = x < 0 || y < 0
    ? [work('The size is the number without its sign.', { lines: [...new Set([x, y])].filter((v) => v < 0).map((v) => `The size of ${num(v)} is ${size(v)}`) }, 'Work with the sizes first. The sign comes later.', { step: 0 })]
    : [];
  const sum = `${br(x)} × ${br(y)}`;
  return [
    ...sizes,
    check('What do the two sizes multiply to?', options.map(String), String(p), `${a} × ${b} = ${p}.`,
      a <= 12 ? `Count ${a} groups of ${b}.` : `Split ${a} into tens and ones.`, { step: 0, only: 1, is: `${a} × ${b}`, draw: { lines: [`${a} × ${b} = ?`] } }),
    work('Multiply the sizes.', { lines: [`${a} × ${b} = ${p}`] }, a <= 12 ? `That is ${a} groups of ${b}.` : 'Sizes have no sign yet.', { step: 0, ...mineFor(served, SLIPS) }),
    ...signScreens(x, y, 1, served, SIGN),
    work(final ? 'Put the sign on the number.' : 'Write this first answer with its sign.', { lines: [`${sum} = [${num(ans)}]`] },
      ans < 0 ? 'The minus goes in front.' : 'A plus answer is written with no sign.', { step: 2, ...(final ? { ans: num(ans) } : {}) }),
  ];
}

// The second multiplication in the same question: one worked screen.
function productAgain(x, y, served) {
  const [a, b] = [size(x), size(y)];
  const ans = x * y;
  return work('Multiply the next one the same way.', { lines: [`${a} × ${b} = ${a * b}`, `${br(x)} × ${br(y)} = [${num(ans)}]`] },
    (x < 0) === (y < 0) ? 'Same signs give plus.' : 'Different signs give minus.', { step: 2, ans: num(ans), ...mineFor(served, SLIPS) });
}

const example3 = (x, y, z, served) => [
  work('Multiply two numbers at a time.', { lines: [`${br(x)} × ${br(y)} first`, `then × ${br(z)}`] }, 'Start on the left.'),
  ...product(x, y, served, false),
  productAgain(x * y, z, served),
];

// Per template: the factors, the phrases that say them, and (word questions) what is asked.
const P = (p) => p;
const plain = (x, y, lead, means, extra = {}) => P({ x, y, tx: br(x), ty: br(y), lead, means, ...extra });
const PLANS = {
  't-easy-one-negative': ({ a, b, negFirst }) => plain(negFirst ? -a : a, negFirst ? b : -b, 'Work out'),
  't-easy-two-negatives': ({ a, b }) => plain(-a, -b, 'Multiply'),
  't-easy-product-of': ({ a, b, sa, sb }) => plain(sa * a, sb * b, 'product of', 'Product means the two numbers multiplied.'),
  't-easy-no-multiply-sign': ({ a, b, sa, sb }) => plain(sa * a, sb * b, 'Work out', 'Brackets side by side mean multiply.', { ty: `(${num(sb * b)})` }),
  't-std-two-digit': ({ a, b, sa, sb, flip }) => plain(flip ? sb * b : sa * a, flip ? sa * a : sb * b, 'What is', 'Times means multiply.'),
  't-std-big-two-negatives': ({ a, b }) => plain(-a, -b, 'Multiply'),
  't-exam-big-two-negatives': ({ a, b }) => plain(-a, -b, 'Work out'),
  't-std-temperature': ({ a, b }) => P({ x: b, y: -a, tx: `for ${b} hours`, ty: `falls by ${a} °C`, order: 'yx', sx: `It happens ${b} times, so use ${b}.`, sy: `A fall of ${a} is −${a}.`, asked: 'the total change in temperature', askedSays: 'All the falls put together.', why: `${b} falls of the same size.`, say: (v) => `The total change is ${num(v)} °C.` }),
  't-std-debts': ({ name, a, b }) => P({ x: b, y: -a, tx: `${b}`, ty: `(−${a})`, lead: 'Work out', sx: `There are ${b} debts.`, sy: `Each debt is −${a}.`, asked: 'find her total in debts', askedSays: 'All her debts put together.', say: (v) => `${name}'s total in debts is ${num(v)}.` }),
  't-exam-fees': ({ name, f, w, bal }, i) => (i === 0
    ? P({ x: w, y: -f, tx: `${w} transfers`, ty: `costs ${name} KSh ${f} in fees`, order: 'yx', sx: `It happens ${w} times, so use ${w}.`, sy: `Each fee is −${f}.`, asked: 'the total change in her balance', askedSays: 'All the fees put together.', why: `${w} fees of the same size.`, say: (v) => `The total change is ${num(v)}.` })
    : P({ add: true, x: bal, y: -f * w, start: `KSh ${bal}`, asked: 'her balance after the fees', askedSays: 'What is left once the fees are paid.', say: (v) => `Her balance after the fees is KSh ${num(v)}.` })),
  't-exam-diver': ({ name, s, r, t }, i) => (i === 0
    ? P({ x: t, y: -r, tx: `for ${t} minutes`, ty: `descends ${r} m each minute`, order: 'yx', sx: `It happens ${t} times, so use ${t}.`, sy: `Going down ${r} is −${r}.`, asked: 'the total change in her depth', askedSays: 'All the diving down put together.', why: `${t} dives of the same size.`, say: (v) => `The total change in depth is ${num(v)} m.` })
    : P({ add: true, x: -s, y: -r * t, start: `−${s} m`, asked: 'her final depth', askedSays: 'Where she ends up.', say: (v) => `${name}'s final depth is ${num(v)} m.` })),
  't-exam-chain': ({ a, b, c }, i) => (i === 0
    ? plain(-a, -b, 'Work out')
    : P({ chain: true, x: a * b, y: -c, ty: `(−${c})` })),
};

// Part (b) that adds the total change from (a) to where things started.
function added({ x, y, start, asked, askedSays, say }, part, shown) {
  const value = num(y);
  const ans = x + y;
  const text = `${shown} The answer to (a) is ${value}.`;
  const { seg, taps } = phrases(text, [
    { k: 'start', t: start, m: 'g', ins: 'Tap where it starts.', say: `It starts at ${num(x)}.` },
    { k: 'asked', t: asked, m: 'u', ins: 'Tap what the question asks for.', say: askedSays },
    { k: 'change', t: value, m: 'y', after: 'The answer to (a) is ', ins: 'Tap the change from (a).', say: `The change is ${value}.` },
  ]);
  const sum = `${br(x)} + ${br(y)}`;
  const sameSign = (x < 0) === (y < 0);
  const lines = sameSign
    ? [`${size(x)} + ${size(y)} = ${size(ans)}`, `${sum} = [${num(ans)}]`]
    : [`${x} − ${size(y)} = ${ans}`, `${sum} = [${num(ans)}]`];
  const options = sameSign
    ? [ans, -ans, x - y]
    : [ans, x + size(y), ans + 10];
  const said = say(ans);
  return {
    seg,
    short: [key('start', num(x), 'g'), ' + ', key('change', br(y), 'y')],
    s: [
      ...taps,
      work('Write it as one sum.', { lines: [sum] }, 'Start with what was there, then add the change.'),
      work(sameSign ? 'Both are below zero: add the sizes.' : 'The change is minus, so take it off.', { lines: [lines[0]] },
        sameSign ? 'Going down from below zero goes further down.' : `Adding ${value} takes ${size(y)} away.`),
      check('What does the sum come to?', [...new Set(options.map(num))], num(ans), `${num(ans)}.`, sameSign ? 'Both pull downwards. Keep the minus.' : 'The change takes money away.',
        { is: sum, draw: { lines: [`${sum} = ?`] } }),
      work('Write the answer.', { lines: [`${sum} = [${num(ans)}]`] }, said, {
        ans: num(ans),
        ...mineFor(part, { 2: 'Check the change you used. It comes from (a).', 3: 'Check the change you used. It comes from (a).', 4: 'Check your times table in (a) again.' }),
      }),
    ],
    done: { draw: { lines: [`${sum} = [${num(ans)}]`] }, sub: said },
  };
}

function build({ template, params, part, index, text }) {
  const plan = PLANS[template.id.split('/')[1]]?.(params, index);
  if (!plan) return null;
  const { x, y } = plan;

  if (plan.add) {
    const body = added(plan, part, text);
    return arrange({ text: body.seg, ...shorten(body.seg, body.short), s: body.s, done: body.done, ans: part.answer }, part.id);
  }

  const ans = x * y;
  let seg, s;
  if (plan.chain) {
    const value = num(x);
    const shown = `${text} The answer to (a) is ${value}.`;
    const first = `(−${params.a}) × (−${params.b}) × `;
    ({ seg, taps: s } = phrases(shown, [
      { k: 'y', t: plan.ty, m: 'y', after: first, ins: 'Tap the new number to multiply by.', say: `Now multiply by ${num(y)}.` },
      { k: 'x', t: value, m: 'g', after: 'The answer to (a) is ', ins: 'Tap the answer to (a).', say: `It stands for the first two numbers.` },
    ]));
  } else {
    const xAt = { k: 'x', t: plan.tx, m: 'g', ins: 'Tap the first number.', say: plan.sx ?? `The first number is ${num(x)}.` };
    const yAt = { k: 'y', t: plan.ty, m: 'y', ins: 'Tap the second number.', say: plan.sy ?? `The second number is ${num(y)}.` };
    if (plan.order === 'yx') { xAt.ins = 'Tap how many times it happens.'; yAt.ins = 'Tap what happens each time.'; }
    if (plan.lead) { xAt.after = plan.lead; yAt.after = [plan.lead, plan.tx]; }
    ({ seg, taps: s } = phrases(text, [
      xAt, yAt,
      ...(plan.asked ? [{ k: 'asked', t: plan.asked, m: 'u', ins: 'Tap what the question asks for.', say: plan.askedSays }] : []),
    ]));
  }
  if (plan.means) s.push(work('First, what the words mean.', { lines: [`${br(x)} × ${br(y)}`] }, plan.means));
  if (plan.chain) s.push(work('Write it as one sum.', { lines: [`${br(x)} × ${br(y)}`] }, 'The first two numbers became one.'));
  if (plan.why) s.push(work('Write it as one sum.', { lines: [`${br(x)} × ${br(y)}`] }, plan.why));
  const last = `${br(x)} × ${br(y)} = [${num(ans)}]`;
  const said = plan.say?.(ans) ?? `The answer is ${num(ans)}.`;
  return arrange({
    text: seg,
    ...shorten(seg, [key('x', br(x), 'g'), ' × ', key('y', br(y), 'y')]),
    s: [...s, ...product(x, y, part, true)],
    done: { draw: { lines: [last] }, sub: said },
    ans: part.answer,
  }, part.id);
}

// Three numbers: two steps, left to right.
function three({ params, part, text }) {
  const [x, y, z] = [-params.a, -params.b, -params.c].map((v, i) => (i === params.pos ? -v : v));
  const lead = 'Work out ';
  const { seg, taps } = phrases(text, [
    { k: 'x', t: br(x), m: 'g', after: lead, ins: 'Tap the first number.', say: `The first number is ${num(x)}.` },
    { k: 'y', t: br(y), m: 'y', after: [lead, br(x)], ins: 'Tap the second number.', say: `The second number is ${num(y)}.` },
    { k: 'z', t: br(z), m: 'y', after: [lead, br(x), br(y)], ins: 'Tap the third number.', say: `The third number is ${num(z)}.` },
  ]);
  const ans = x * y * z;
  return arrange({
    text: seg,
    ...shorten(seg, [key('x', br(x), 'g'), ' × ', key('y', br(y), 'y'), ' × ', key('z', br(z), 'y')]),
    s: [...taps, ...example3(x, y, z, part)],
    done: { draw: { lines: [`${br(x * y)} × ${br(z)} = [${num(ans)}]`] }, sub: `The answer is ${num(ans)}.` },
    ans: part.answer,
  }, part.id);
}

// The lesson's rule: (−4) × (−3) = 12.
const ex = product(-4, -3, undefined, true);
for (const sc of ex) if (sc.t === 'check') sc.only = 1;
const example = {
  ...(({ seg, taps }) => ({ text: seg, s: [...taps, ...ex] }))(phrases('Work out (−4) × (−3).', [
    { k: 'x', t: '(−4)', m: 'g', ins: 'Tap the first number.', say: 'The first number is −4.' },
    { k: 'y', t: '(−3)', m: 'y', ins: 'Tap the second number.', say: 'The second number is −3.' },
  ])),
  done: { draw: { lines: ['(−4) × (−3) = [12]'] }, sub: 'The answer is 12.' },
  ans: '12',
};
arrange(example, 'INT-9.02 example');

export default {
  nodeId: 'INT-9.02',
  steps: ['Multiply the sizes', 'Choose the sign', 'Write the answer'],
  example,
  build: (q) => (q.template.id.endsWith('t-std-three-factors') ? three(q) : build(q)),
};
