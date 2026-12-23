// "Show me" for WHL-7.04: stories with more than one sum. Pick the operation, work it, then check it backwards.
import { num, mark, asks, key, check, work, notes, build } from './whl-lib.js';

const NOTES = { 1: 'There is one more step to do.', 2: 'Use every number in the story.', 3: 'Read the words again to pick the sum.', 4: 'Count the zeros carefully.', 5: 'Sharing means divide, not multiply.' };
const OP = { '×': 'Multiply', '÷': 'Divide', '+': 'Add', '−': 'Take away' };
const run = (a, op, b) => ({ '×': a * b, '÷': a / b, '+': a + b, '−': a - b })[op];
const BACK = { '×': '÷', '÷': '×', '+': '−', '−': '+' };
const WHY = { '×': 'Equal groups put together means multiply.', '÷': 'Making equal groups means divide.', '+': 'Putting amounts together means add.', '−': 'Removing an amount means take away.' };

// One operation: choose it, then work it. `ask` is the choosing question; step 1 works a total, step 2 shares it.
function op(a, sign, b, { ask, after, step, served, last }) {
  const v = run(a, sign, b);
  const options = [...new Set([OP[sign], sign === '÷' ? 'Multiply' : 'Divide', sign === '−' ? 'Add' : 'Take away'])];
  return [
    ...(ask ? [check(ask, options, OP[sign], `Yes. ${WHY[sign]}`, WHY[sign], { step: 0, ...notes(served, NOTES) })] : []),
    work(`${OP[sign]}${sign === '−' ? ' to see what is left' : ' to find it'}.`, { lines: [`${num(a)} ${sign} ${num(b)} = [${num(v)}]`] }, after, { step, ...(last ? { ans: String(v) } : {}), ...notes(served, NOTES) }),
  ];
}
// Work the last sum backwards.
const backwards = (a, sign, b) => work('Check it by going backwards.', { lines: [`${num(run(a, sign, b))} ${BACK[sign]} ${num(b)} = ${num(a)}`] }, 'You are back at the start, so it works.', { step: 3 });

const M = (k, t, say, m = 'g', extra = {}) => mark(k, t, m, `Tap ${k === 'asked' ? 'what the question asks for' : 'this number and its meaning'}.`, say, extra);
const tapN = (k, t, ins, say, m = 'g', extra = {}) => mark(k, t, m, ins, say, extra);

// sums: [a, sign, b, extras]. The last one gives the answer.
function story(part, text, marks, short, sums, sub) {
  const s = [];
  sums.forEach(([a, sign, b, extra], i) => s.push(...op(a, sign, b, { ...extra, served: part, last: i === sums.length - 1 })));
  const [a, sign, b] = sums.at(-1);
  s.push(backwards(a, sign, b));
  const lines = [`${num(a)} ${sign} ${num(b)} = [${num(run(a, sign, b))}]`];
  return build({ part, shown: text, marks, short, s, lines, sub: sub(run(a, sign, b)) });
}

const front = (part, text) => (part.earlier?.length ? `${part.earlier.map((e) => e.prompt.replace(/^([a-h]) /, '($1) ')).join(' ')} ${text}` : text);

function prize({ s: k, q }, part, text) {
  const total = k * q;
  return story(part, text, [
    tapN('t', `KSh ${num(total)}`, 'Tap the money to share.', 'This is the whole amount.'),
    tapN('g', `${k} groups`, 'Tap how many share it.', `There are ${k} equal shares.`, 'y'),
    asks('How much does each group get', 'The size of one share.'),
  ], [key('t', `KSh ${num(total)}`, 'g'), ' shared by ', key('g', `${k} groups`, 'y'), '. ', key('asked', 'How much does each group get', 'u'), '?'],
  [[total, '÷', k, { ask: '"Shared equally" means which sum?', step: 2, after: 'Every group gets the same amount.' }]], (v) => `Each group gets KSh ${num(v)}.`);
}
function hall({ p, c }, part, text) {
  return story(part, text, [
    tapN('p', `${num(p)} seats`, 'Tap how many sit at one match.', 'Every seat is filled.'),
    tapN('c', `${c} matches`, 'Tap how many matches.', `The hall fills ${c} times.`, 'y'),
    asks('How many people attend altogether', 'All the matches put together.'),
  ], [key('p', `${num(p)} seats`, 'g'), ', full at ', key('c', `${c} matches`, 'y'), '. ', key('asked', 'How many people attend altogether', 'u'), '?'],
  [[p, '×', c, { ask: 'Many equal crowds together means which sum?', step: 1, after: 'One full hall for every match.' }]], (v) => `${num(v)} people attend altogether.`);
}
function times({ p, c }, part, text) {
  return story(part, text, [
    mark('asked', 'Multiply', 'u', 'Tap what you must do.', 'Put equal groups together.'),
    tapN('p', num(p), 'Tap the size of one group.', `Each group has ${num(p)}.`),
    tapN('c', `by ${c}`, 'Tap how many groups.', `We want ${c} groups.`, 'y'),
  ], undefined, [[p, '×', c, { step: 1, after: `That is ${c} groups of ${num(p)}.` }]], (v) => `The answer is ${num(v)}.`);
}
function divided({ s: k, q }, part, text) {
  const total = k * q;
  return story(part, text, [
    mark('asked', 'Divide', 'u', 'Tap what you must do.', 'Cut into equal groups.'),
    tapN('t', num(total), 'Tap the number to cut up.', 'This is the whole amount.'),
    tapN('g', `by ${k}`, 'Tap what you divide by.', `Find how many ${k}s fit, or make ${k} shares.`, 'y'),
  ], undefined, [[total, '÷', k, { step: 2, after: `${k} of those make the whole amount.` }]], (v) => `The answer is ${num(v)}.`);
}
function matatu({ e, c, x }, part, text) {
  return story(part, text, [
    tapN('e', `KSh ${num(e)} a day`, 'Tap what it earns each day.', 'The same money every day.'),
    tapN('c', `${c} days`, 'Tap how many days.', `It earns ${c} times.`, 'y'),
    tapN('x', `KSh ${num(x)}`, 'Tap the money it spends.', 'This goes out.'),
    asks('How much is left', 'Money earned, after spending.'),
  ], [key('e', `KSh ${num(e)} a day`, 'g'), ' for ', key('c', `${c} days`, 'y'), ', then spends ', key('x', `KSh ${num(x)}`, 'g'), '. Left?'],
  [[e, '×', c, { ask: 'What do you do first for all the days?', step: 1, after: 'That is all the money earned.' }],
    [e * c, '−', x, { ask: 'What does "spends" tell you to do?', step: 1, after: 'Spent money comes off the total.' }]], (v) => `KSh ${num(v)} is left.`);
}
function maize({ s: k, p, c }, part, text) {
  return story(part, text, [
    tapN('p', `${num(p)} kg of maize each day`, 'Tap what comes in each day.', 'The same amount every day.'),
    tapN('c', `${c} days`, 'Tap how many days.', `It collects ${c} times.`, 'y'),
    tapN('s', `bags of ${k} kg`, 'Tap the size of one bag.', `Each bag takes ${k} kg.`),
    asks('How many bags does it fill', 'The number of full bags.'),
  ], [key('p', `${num(p)} kg of maize each day`, 'g'), ', ', key('c', `${c} days`, 'y'), ', ', key('s', `bags of ${k} kg`, 'g'), '. ', key('asked', 'How many bags does it fill', 'u'), '?'],
  [[p, '×', c, { ask: 'How do you get all the maize?', step: 1, after: 'All the maize, in kilograms.' }],
    [p * c, '÷', k, { ask: 'How do you pack it into equal bags?', step: 2, after: 'Each bag holds the same amount.' }]], (v) => `It fills ${num(v)} bags.`);
}
function calc({ s: k, p, c }, part, text) {
  return story(part, text, [
    mark('asked', 'Calculate', 'u', 'Tap what you must do.', 'Work the whole sum out.'),
    tapN('b', `(${num(p)} × ${c})`, 'Tap the part in brackets.', 'Brackets are worked first.', 'y'),
    tapN('s', `÷ ${k}`, 'Tap what you do after.', `Then divide by ${k}.`),
  ], undefined, [[p, '×', c, { step: 1, after: 'The brackets are done.' }], [p * c, '÷', k, { step: 2, after: 'Now the whole sum is done.' }]], (v) => `The answer is ${num(v)}.`);
}
function books({ b, l, carton, stock }, part, text) {
  return story(part, text, [
    tapN('l', `${num(l)} learners`, 'Tap how many learners.', `There are ${num(l)} children.`),
    tapN('b', `${b} exercise books`, 'Tap what each one needs.', 'Every learner needs this many.', 'y'),
    tapN('s', `${num(stock)} books`, 'Tap the books already there.', 'These need no ordering.'),
    tapN('c', `cartons of ${carton}`, 'Tap the size of one carton.', `New books come ${carton} at a time.`, 'y'),
    asks('How many cartons must be ordered', 'Cartons for the books still missing.'),
  ], [key('l', `${num(l)} learners`, 'g'), ', ', key('b', `${b} exercise books`, 'y'), ' each, ', key('s', `${num(stock)} books`, 'g'), ' in store, ', key('c', `cartons of ${carton}`, 'y'), '?'],
  [[l, '×', b, { ask: 'How do you find the books needed?', step: 1, after: 'That is every book the school needs.' }],
    [l * b, '−', stock, { ask: 'Some are in store. What now?', step: 1, after: 'These books are still missing.' }],
    [l * b - stock, '÷', carton, { ask: 'How do you pack them in cartons?', step: 2, after: 'Each carton holds the same number.' }]], (v) => `${v} cartons must be ordered.`);
}
function tanks({ t, n, k }, part, text) {
  const total = n * k * t;
  return story(part, text, [
    tapN('t', `${num(total)} litres`, 'Tap the water to share.', 'This is all the water.'),
    tapN('n', `${n} villages`, 'Tap how many villages share.', 'Every village gets the same.', 'y'),
    tapN('s', `tanks of ${num(t)} litres`, 'Tap the size of one tank.', 'One village fills tanks this big.'),
    asks('How many tanks does one village fill', 'Tanks for just one village.'),
  ], [key('t', `${num(total)} litres`, 'g'), ', ', key('n', `${n} villages`, 'y'), ', ', key('s', `tanks of ${num(t)} litres`, 'g'), '. Tanks per village?'],
  [[total, '÷', n, { ask: 'What gives one village its water?', step: 2, after: 'This is the water for one village.' }],
    [total / n, '÷', t, { ask: 'How do you fill tanks with it?', step: 2, after: 'Each tank takes the same amount.' }]], (v) => `One village fills ${v} tanks.`);
}
function solar({ e, c, w, cap }, part, index, text) {
  const spare = e - w, left = spare * c;
  const day = [e, '−', w, { ask: 'What is spare after the village?', step: 1, after: 'This is stored each day.' }];
  const all = [spare, '×', c, { ask: 'How do you get all the days?', step: 1, after: 'All the energy stored.' }];
  const stem = [
    tapN('e', `${num(e)} kWh of energy every day`, 'Tap what the farm makes.', 'This comes in each day.'),
    tapN('w', `${num(w)} kWh of it each day`, 'Tap what the village uses.', 'This goes out each day.', 'y'),
  ];
  if (!index) {
    return story(part, text, [...stem, tapN('c', `${c} days`, 'Tap how many days.', `Count ${c} days of it.`), asks('How much energy is left for storage', 'Spare energy over all the days.')],
      [key('e', `${num(e)} kWh of energy every day`, 'g'), ', uses ', key('w', `${num(w)} kWh of it each day`, 'y'), ', ', key('c', `${c} days`, 'g'), '?'],
      [day, all], (v) => `${num(v)} kWh is left to store.`);
  }
  return story(part, front(part, text), [...stem, tapN('c', `${c} days`, 'Tap how many days.', `Count ${c} days of it.`), tapN('b', `batteries of ${num(cap)} kWh`, 'Tap the size of one battery.', 'Each battery holds this much.'), asks('to store all of it', 'Enough batteries for all the spare energy.')],
    ['How many ', key('b', `batteries of ${num(cap)} kWh`, 'g'), ' ', key('asked', 'to store all of it', 'u'), ' from ', key('c', `${c} days`, 'g'), ' of spare energy?'],
    [day, all, [left, '÷', cap, { ask: 'How do you fill batteries with it?', step: 2, after: 'Each battery holds the same amount.' }]], (v) => `${num(v)} batteries are needed.`);
}
function bus({ q, c, f, b }, part, index, text) {
  const people = q * c, money = people * f;
  const shown = front(part, text);
  const stem = [
    tapN('q', `${num(q)} passengers`, 'Tap the passengers for one day.', 'This many ride each day.'),
    tapN('c', `${c} days`, 'Tap how many days.', `Count ${c} days.`, 'y'),
  ];
  const fare = tapN('f', `KSh ${f}`, 'Tap what one person pays.', 'Every passenger pays this.');
  const sums = [[q, '×', c, { ask: 'How do you count all the days?', step: 1, after: 'All the passengers.' }],
    [people, '×', f, { ask: 'How do you get all the money?', step: 1, after: 'Every passenger pays the fare.' }],
    [money, '÷', b, { ask: 'How do you share it between buses?', step: 2, after: 'Every bus gets the same.' }]];
  const short = (extra, t, k) => [key('q', `${num(q)} passengers`, 'g'), ' a day, ', key('c', `${c} days`, 'y'), ...extra, '. ', key(k, t, k === 'asked' ? 'u' : 'g'), '?'];
  if (!index) return story(part, shown, [...stem, asks('How many passengers', 'People over all the days.')], short([], 'How many passengers', 'asked'), sums.slice(0, 1), (v) => `It carries ${num(v)} passengers.`);
  if (index === 1) return story(part, shown, [fare, ...stem, asks('the money collected', 'All the fares put together.')], short([', ', key('f', `KSh ${f}`, 'g'), ' each'], 'the money collected', 'asked'), sums.slice(0, 2), (v) => `KSh ${num(v)} is collected.`);
  return story(part, shown, [fare, ...stem, tapN('b', `${b} buses`, 'Tap how many buses share.', 'The money is cut equally.', 'y'), asks('How much does each bus get', 'One share of the money.')],
    short([', ', key('f', `KSh ${f}`, 'g'), ' each, ', key('b', `${b} buses`, 'y')], 'How much does each bus get', 'asked'), sums, (v) => `Each bus gets KSh ${num(v)}.`);
}
function nursery({ T, P, R, D }, part, index, text) {
  const all = T * P, alive = all - D;
  const shown = front(part, text);
  const stem = [
    tapN('t', `${T} trays`, 'Tap how many trays.', `There are ${T} trays.`),
    tapN('p', `${num(P)} seedlings`, 'Tap what one tray holds.', 'Every tray has the same number.', 'y'),
  ];
  const die = () => tapN('d', `${num(D)} die`, 'Tap how many die.', 'These are lost.');
  const sums = [[T, '×', P, { ask: 'How do you count all the trays?', step: 1, after: 'All the seedlings.' }],
    [all, '−', D, { ask: 'Some die. What do you do?', step: 1, after: 'These are still alive.' }],
    [alive, '÷', R, { ask: 'How do you make equal rows?', step: 2, after: 'Every row has the same number.' }]];
  const short = (extra, t) => [key('t', `${T} trays`, 'g'), ' of ', key('p', `${num(P)} seedlings`, 'y'), ...extra, '. ', key('asked', t, 'u'), '?'];
  if (!index) return story(part, shown, [...stem, asks('How many seedlings', 'All the trays together.')], short([], 'How many seedlings'), sums.slice(0, 1), (v) => `There are ${num(v)} seedlings.`);
  if (index === 1) return story(part, shown, [...stem, die(), asks('how many are left', 'The seedlings still alive.')], short([', ', key('d', `${num(D)} die`, 'g')], 'how many are left'), sums.slice(0, 2), (v) => `${num(v)} seedlings are left.`);
  return story(part, shown, [...stem, die(), tapN('r', `rows of ${R}`, 'Tap the size of one row.', `Each row takes ${R} seedlings.`, 'y'), asks('How many rows are there', 'Rows for the living seedlings.')],
    short([', ', key('d', `${num(D)} die`, 'g'), ', ', key('r', `rows of ${R}`, 'y')], 'How many rows are there'), sums, (v) => `There are ${num(v)} rows.`);
}
function port({ ships, per, truck }, part, index, text) {
  const all = ships * per;
  const shown = front(part, text);
  const stem = [
    tapN('s', `${ships} ships`, 'Tap how many ships.', `${ships} ships arrive.`),
    tapN('p', `${per} containers`, 'Tap what one ship carries.', 'Every ship carries the same.', 'y'),
  ];
  const sums = [[ships, '×', per, { ask: 'How do you count all the ships?', step: 1, after: 'All the containers.' }],
    [all, '÷', truck, { ask: 'How do you fill equal trucks?', step: 2, after: 'Each truck carries the same number.' }]];
  if (!index) return story(part, shown, [...stem, asks('How many containers', 'All the ships together.')], [key('s', `${ships} ships`, 'g'), ', ', key('p', `${per} containers`, 'y'), ' each. ', key('asked', 'How many containers', 'u'), '?'], sums.slice(0, 1), (v) => `${num(v)} containers arrive.`);
  return story(part, shown, [...stem, tapN('t', `${truck} containers`, 'Tap what one truck carries.', 'This is one truck load.'), asks('the number of trucks', 'Trucks to move them all.')],
    [key('asked', 'the number of trucks', 'u'), ' for ', key('s', `${ships} ships`, 'g'), ' of ', key('p', `${per} containers`, 'y'), '; ', key('t', `${truck} containers`, 'g'), ' a truck.'], sums, (v) => `${num(v)} trucks are needed.`);
}

const ONE = { 'easy-prize': prize, 'easy-hall': hall, 'easy-multiply': times, 'easy-divide': divided, 'std-matatu': matatu, 'std-maize': maize, 'std-calc': calc, 'std-books': books, 'std-tanks': tanks };
const PARTS = { 'exam-solar': solar, 'exam-bus': bus, 'exam-nursery': nursery, 'exam-port': port };
function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/t-')[1].split('#')[0];
  return ONE[id] ? ONE[id](params, part, text) : PARTS[id]?.(params, part, index, text);
}

export default {
  nodeId: 'WHL-7.04',
  steps: ['Pick the operation', 'Work the total', 'Share or group', 'Check it'],
  example: prize({ s: 6, q: 3000 }, { answer: '3000', distractors: [] }, 'KSh 18,000 is shared equally among 6 groups. How much does each group get?'),
  build: recipe,
};
