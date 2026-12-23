// "Show me" for INT-8.01: say what zero is, find how far the answer is from zero, then choose the sign.
import { num, size, tap, check, work, mineFor, arrange, key, shorten, phrases } from './lib.js';
import { jumpsFor } from './INT-8.03.js';

const NOTES = {
  1: 'Check the side of zero. Below zero needs a minus.',
  2: 'Do not add. The two amounts pull opposite ways.',
  3: 'Do not add. Find the gap between the two amounts.',
  4: 'There are two amounts. Use both of them.',
  5: 'Something else happens to the first amount. Use it too.',
};
const ZERO = {
  money: { right: 'No money and no debt', wrong: ['The money in hand', 'The money owed'], line: ['Money left over: above zero', 'Money still owed: below zero'] },
  floor: { right: 'The ground floor', wrong: ['The top floor', 'The floor you start on'], line: ['Floors above the ground: above zero', 'Basement floors: below zero'] },
  temp: { right: '0 °C', wrong: ['The first temperature', 'The coldest night'], line: ['Warmer than 0 °C: above zero', 'Colder than 0 °C: below zero'] },
  sea: { right: 'Sea level', wrong: ['The boat', 'The sea bed'], line: ['Above the water: above zero', 'Under the water: below zero'] },
};
const zeroScreens = (kind, served) => {
  const z = ZERO[kind];
  return [
    check('What counts as zero here?', [z.right, ...z.wrong], z.right, `${z.right}. Count from there.`, 'Which one is neither above nor below?', { step: 0 }),
    work('Numbers can sit on two sides of zero.', { lines: z.line }, 'Below zero we write a minus sign, like this: −.', { step: 0, ...mineFor(served, { 5: NOTES[5] }) }),
  ];
};

// The last step: which side of zero, then the number with its sign.
function sign(ans, final, served, extra = {}) {
  const below = ans < 0;
  return [
    check('Which side of zero is the answer?', ['Above zero', 'Below zero'], below ? 'Below zero' : 'Above zero',
      below ? 'Below zero. More goes down than there was.' : 'Above zero. Something is still left over.', 'Which amount is bigger: the one up or down?', { step: 2, ...extra }),
    work(below ? 'Put a minus sign in front.' : 'Above zero needs no minus sign.', final, below ? 'The minus says it is below zero.' : 'A number above zero is written plain.',
      { step: 2, ...mineFor(served, { 1: NOTES[1] }) }),
  ];
}

// Position = what goes up (U) take away what goes down (D).
function position({ U, D, kind, vertical, from, say }, served) {
  const ans = U - D;
  const [big, small] = U > D ? [U, D] : [D, U];
  const gap = big - small;
  const said = say(ans);
  let final = { lines: [`[${num(ans)}]`] };
  if (vertical) {
    const delta = ans - from;
    const { jumps, unit } = jumpsFor(size(delta));
    final = { line: { from, jumps, dir: Math.sign(delta), unit, land: 1 }, cap: `${num(from)} ${delta < 0 ? '−' : '+'} ${size(delta)} = [${num(ans)}]` };
  }
  const s = zeroScreens(kind, served);
  if (small === 0) {
    s.push(
      work('Nothing goes up this time.', { lines: [`Up: nothing`, `Down: ${D}`] }, 'So the whole amount is below zero.', { step: 1 }),
      check('How far from zero is it?', [...new Set([D, 0, D * 2])].map(String), String(D), `${D} away from zero.`, 'Count from zero to the amount owed.',
        { step: 1, only: 1, is: String(D), draw: { lines: [`Down: ${D}`] } }),
    );
  } else {
    s.push(
      work('Two amounts pull opposite ways.', { lines: [`Up: ${U}`, `Down: ${D}`] }, 'One cancels part of the other.', { step: 1, ...mineFor(served, { 4: NOTES[4] }) }),
      check('Which amount is bigger?', [String(U), String(D)], String(big), `${big} is bigger.`, 'Read the two numbers again.',
        { step: 1, only: 1, is: String(big), draw: { lines: [`Up: ${U}`, `Down: ${D}`] } }),
      check('How far from zero is the answer?', [...new Set([gap, big + small, big])].map(String), String(gap), `${big} − ${small} = ${gap}.`, 'Cancel the smaller amount out of the bigger one.',
        { step: 1, is: `${big} − ${small}`, draw: { lines: [`${big} − ${small} = ?`] } }),
      work('Take the smaller from the bigger.', { lines: [`${big} − ${small} = ${gap}`] }, 'That is how far from zero.', { step: 1, ...mineFor(served, { 2: NOTES[2], 3: NOTES[3] }) }),
    );
  }
  s.push(...sign(ans, final, served));
  return { s, done: { draw: final, sub: said }, ans: served.answer };
}

const U = (ins, t, say, extra = {}) => ({ k: 'start', t, m: 'g', ins, say, ...extra });
const D = (ins, t, say, extra = {}) => ({ k: 'down', t, m: 'y', ins, say, ...extra });
// The tap lines say what the thing is in this kind of story.
const AT_START = 'Tap the temperature at the start.';
const CHANGE = 'Tap how it changes.';
const FLOOR = 'Tap the floor it starts on.';
const MOVE = 'Tap how it moves.';
const HELD = 'Tap the money there is.';
const DEBT = 'Tap the debt.';
const Q = (t, say, extra = {}) => ({ k: 'asked', t, m: 'u', ins: 'Tap what the question asks for.', say, ...extra });

const moneySay = (name) => (v) => `${name}'s money position is ${num(v)}.`;
const floorSay = (v) => `The lift stops at floor ${num(v)}.`;
const tempSay = (when) => (v) => `The ${when} temperature is ${num(v)} °C.`;
const cash = (up, down, extra) => ({ U: up, D: down, kind: 'money', ...extra });

const PLANS = {
  't-easy-money': ({ name, other, has, owes }) => cash(has, owes, { say: moneySay(name), marks: [U(HELD, `has KSh ${has}`, 'Money she has counts up.'), D(DEBT, `owes ${other} KSh ${owes}`, 'Money she owes counts down.'), Q('Her money position', 'Where her money stands.')] }),
  't-easy-purse': ({ name, other, has, owes }) => cash(has, owes, { say: moneySay(name), marks: [U(HELD, `has KSh ${has}`, 'Money she has counts up.'), D(DEBT, `owes ${other} KSh ${owes}`, 'Money she owes counts down.'), Q('What number shows her money position', 'Where her money stands.')] }),
  't-easy-lift': ({ s, d }) => ({ U: s, D: d, from: s, vertical: true, kind: 'floor', say: floorSay, marks: [U(FLOOR, `floor ${s}`, `The lift starts ${s} above the ground.`, { after: 'starts on' }), D(MOVE, `down ${d} floors`, `It goes ${d} floors down.`), Q('Which floor does it stop at', 'The floor at the end.')] }),
  't-std-lift-tall': ({ s, d }) => ({ U: s, D: d, from: s, vertical: true, kind: 'floor', say: floorSay, marks: [U(FLOOR, `floor ${s}`, `The lift starts ${s} above the ground.`, { after: 'starts on' }), D(MOVE, `down ${d} floors`, `It goes ${d} floors down.`), Q('the floor where it stops', 'The floor at the end.')] }),
  't-easy-temperature': ({ s, d }) => ({ U: s, D: d, from: s, vertical: true, kind: 'temp', say: tempSay('new'), marks: [U(AT_START, `${s} °C`, `It starts ${s} above zero.`), D(CHANGE, `falls by ${d} degrees`, `It drops ${d}.`), Q('the new temperature', 'The temperature after the fall.')] }),
  't-std-mountain': ({ s, d }) => ({ U: s, D: d, from: s, vertical: true, kind: 'temp', say: tempSay('morning'), marks: [U(AT_START, `${s} °C`, `It starts ${s} above zero.`), D(CHANGE, `fallen by ${d} degrees`, `It drops ${d}.`), Q('the morning temperature', 'The temperature in the morning.')] }),
  't-std-diver': ({ name, s, d }) => ({ U: s, D: d, from: s, vertical: true, kind: 'sea', say: (v) => `${name}'s position is ${num(v)} m.`, marks: [U('Tap where she is at the start.', `${s} m above sea level`, `She starts ${s} above the water.`), D('Tap how she moves.', `dives down ${d} m`, `She goes ${d} down.`), Q('her new position', 'Where she ends up.')] }),
  't-std-hawker': ({ name, t, o }) => cash(t, o, { say: (v) => `${name}'s position is ${num(v)}.`, marks: [U('Tap what the sales are worth.', `worth KSh ${t}`, 'Money from sales counts up.'), D(DEBT, `owes her supplier KSh ${o}`, 'Money she owes counts down.'), Q('Write her position', 'Where her money stands.')] }),
  't-std-overdrawn': ({ name, bal, send }) => cash(bal, send, { say: (v) => `${name}'s balance is ${num(v)}.`, marks: [U('Tap the money in the account.', `shows KSh ${bal}`, 'Money in the account counts up.'), D('Tap the money sent out.', `sends KSh ${send}`, 'Money sent out counts down.'), Q('Write the balance', 'What the account now shows.')] }),
  't-exam-debts': ({ a, b, has, owes, P }, i) => [
    cash(has, owes, { say: moneySay(a), marks: [U(HELD, `has KSh ${has}`, 'Money held counts up.'), D(DEBT, `owes KSh ${owes}`, 'Money owed counts down.'), Q(`Write ${a}'s money position`, 'Where the money stands.')] }),
    cash(0, P, { say: moneySay(b), marks: [U(HELD, 'has no money', 'So nothing counts up.', { k: 'up' }), D(DEBT, `owes KSh ${P}`, 'Money owed counts down.', { after: '(b)' }), Q('his money position', 'Where his money stands.', { after: '(b)' })] }),
    { gap: [a, b, owes - has, P] },
  ][i],
  't-exam-kiosk': ({ name, has, owes, G }, i) => (i === 0
    ? cash(has, owes, { say: moneySay(name), marks: [U('Tap the money in the till.', `has KSh ${has}`, 'Money in the till counts up.'), D(DEBT, `owes her supplier KSh ${owes}`, 'Money she owes counts down.'), Q('Write her money position', 'Where her money stands.')] })
    : cash(G, owes - has, { say: moneySay(name), from: -(owes - has), prev: true, marks: [U('Tap the money paid to her.', `pay her KSh ${G}`, 'Money paid to her counts up.'), Q('her money position now', 'Where her money stands now.')] })),
  't-exam-night': ({ s, d, G }, i) => (i === 0
    ? { U: s, D: d, from: s, vertical: true, kind: 'temp', say: tempSay('midnight'), marks: [U(AT_START, `${s} °C`, `It starts ${s} above zero.`), D(CHANGE, `fallen by ${d} degrees`, `It drops ${d}.`), Q('the midnight temperature', 'The temperature at midnight.')] }
    : { U: G, D: d - s, from: s - d, vertical: true, prev: true, kind: 'temp', say: tempSay('noon'), marks: [U(CHANGE, `warmed up by ${G} degrees`, `It climbs ${G}.`, { after: '(b)' }), Q('the noon temperature', 'The temperature at noon.')] }),
  't-exam-basement': ({ name, s, d, G }, i) => (i === 0
    ? { U: s, D: d, from: s, vertical: true, kind: 'floor', say: floorSay, marks: [U(FLOOR, `floor ${s}`, `The lift starts ${s} above the ground.`, { after: 'starts on' }), D(MOVE, `down ${d} floors`, `It goes ${d} floors down.`), Q('the floor where the lift stops', 'The floor at the end.')] }
    : { U: G, D: d - s, from: s - d, vertical: true, prev: true, kind: 'floor', say: (v) => `${name} reaches floor ${num(v)}.`, marks: [U(MOVE, `up ${G} floors`, `He climbs ${G} floors.`), Q('the floor he reaches', 'The floor at the end.')] }),
};

// Debts (c): how far one position is below the other.
function lower([a, b, owed, P], part, text) {
  const value = num(-owed);
  const ans = owed - P;
  const { seg, taps } = phrases(`${text} The answer to (a) is ${value}.`, [
    { k: 'asked', t: `By how many shillings`, m: 'u', ins: 'Tap what the question asks for.', say: 'The gap between the two positions.' },
    { k: 'start', t: value, m: 'g', after: 'The answer to (a) is ', ins: `Tap ${a}'s position.`, say: `${a} is ${owed} below zero.` },
  ]);
  const said = `${a}'s position is lower by ${num(ans)} shillings.`;
  const last = { lines: [`${owed} − ${P} = [${num(ans)}]`] };
  return {
    seg,
    short: [`How far is ${a} at `, key('start', value, 'g'), ` below ${b}?`],
    s: [
      ...taps,
      work('Look back at part (b).', { lines: [`${a}: ${owed} below zero`, `${b}: ${P} below zero`] }, 'Both are below zero, on the same side.', { step: 0 }),
      check('Which sum finds the gap?', [`${owed} − ${P}`, `${owed} + ${P}`, `${P} − ${owed}`], `${owed} − ${P}`,
        'The further one take away the nearer one.', 'Both are on the same side of zero.', { step: 1 }),
      check('How far apart are the two?', [...new Set([ans, P, owed + P])].map(String), String(ans), `${owed} − ${P} = ${ans}.`, 'Both are below zero. Take the smaller from the bigger.',
        { step: 1, is: `${owed} − ${P}`, draw: { lines: [`${owed} − ${P} = ?`] } }),
      work('Same side of zero: take away.', last, 'A gap between two places has no minus sign.', { step: 1, ...mineFor(part, { 2: 'Do not add. Both are on the same side of zero.', 3: 'A gap is never below zero. Do not add.', 4: 'That is only one position. Find the gap.' }) }),
    ],
    done: { draw: last, sub: said },
  };
}

// The question in its essentials, for the check and work screens.
function essentials({ U: up, D: down, kind, vertical, prev }) {
  const where = 'Where is that from zero?';
  if (up === 0) return `Has nothing and owes ${down}. ${where}`;
  if (prev && !vertical) return `Owes ${down}, then is paid ${up}. ${where}`;
  if (prev) return `Start at −${down}, then go up ${up}. ${where}`;
  if (kind === 'money') return `Has ${up}, owes ${down}. ${where}`;
  return `Start at ${up}, then go down ${down}. ${where}`;
}

function build({ template, params, part, index, text }) {
  const plan = PLANS[template.id.split('/')[1]]?.(params, index);
  if (!plan) return null;
  if (plan.gap) {
    const body = lower(plan.gap, part, text);
    return arrange({ text: body.seg, ...shorten(body.seg, body.short), s: body.s, done: body.done, ans: part.answer }, part.id);
  }
  let shown = text;
  let marks = plan.marks;
  if (plan.prev) {
    const value = num(-plan.D);
    shown = `${text} The answer to (a) is ${value}.`;
    marks = [...marks, { k: plan.vertical ? 'start' : 'down', t: value, m: 'y', after: 'The answer to (a) is ', ins: 'Tap the answer to (a).', say: `You begin ${plan.D} below zero.` }];
    // Here the climb is the change; the number line starts at the answer to (a).
    if (plan.vertical) marks = marks.map((m) => (m.k === 'start' && m.ins !== 'Tap the answer to (a).' ? { ...m, k: 'up' } : m));
  }
  const { seg, taps } = phrases(shown, marks);
  const body = position(plan, part);
  return arrange({
    text: seg,
    ...shorten(seg, [essentials(plan)]),
    s: [...taps, ...body.s],
    done: body.done,
    ans: body.ans,
  }, part.id);
}

// Example A of the lesson: 4 degrees below zero is −4. Here worked as 2 up and 6 down.
const ex = position({ U: 2, D: 6, from: 2, vertical: true, kind: 'temp', say: tempSay('new') }, { answer: '-4', distractors: [] });
for (const sc of ex.s) if (sc.t === 'check') Object.assign(sc, { only: 1 });
const opening = phrases('It is 2 °C and it falls by 6 degrees.', [U(AT_START, '2 °C', 'It starts 2 above zero.'), D(CHANGE, 'falls by 6 degrees', 'It drops 6.')]);
const example = arrange({ text: opening.seg, s: [...opening.taps, ...ex.s], done: ex.done, ans: '-4' }, 'INT-8.01 example');

export default {
  nodeId: 'INT-8.01',
  steps: ['Find zero', 'How far from zero', 'Choose the sign'],
  example,
  build,
};
