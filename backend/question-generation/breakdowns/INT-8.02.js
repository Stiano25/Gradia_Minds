// "Show me" for INT-8.02: draw the line, place each number on its side of 0, read along the line, write what is asked.
// The number line drawing holds one dot, so several numbers are shown as rows of text in line order.
import { num, size, tap, check, work, mineFor, arrange, key, shorten, phrases } from './lib.js';
import { jumpsFor } from './INT-8.03.js';

const list = (xs) => xs.map(num).join(', ');
const row = (xs) => xs.map(num).join('   ');
const asc = (xs) => [...xs].sort((a, b) => a - b);
const side = (v) => (v < 0 ? 'Left' : 'Right');
const LINE = { lines: ['Left of 0: minus numbers', 'Right of 0: plus numbers'] };
const lineRule = () => work('Picture a number line with 0.', LINE, 'Further left is smaller. Further right is bigger.', { step: 0 });

// Where each number goes, then the line order.
function place(xs, served) {
  const negs = xs.filter((x) => x < 0), plus = xs.filter((x) => x > 0);
  const probe = negs[0] ?? plus[0];
  const sides = [
    ...(negs.length ? [`Left of 0: ${list(negs)}`] : []),
    ...(xs.includes(0) ? ['On the middle: 0'] : []),
    ...(plus.length ? [`Right of 0: ${list(plus)}`] : []),
  ];
  const s = [
    lineRule(),
    check(`Which side of 0 is ${num(probe)}?`, ['Left', 'Right'], side(probe), `${side(probe)}. ${probe < 0 ? 'Minus' : 'Plus'} numbers are ${side(probe).toLowerCase()} of 0.`,
      'Look for a minus in front of the number.', { step: 1, only: 1 }),
    work('Put each number on its side.', { lines: sides }, 'The minus sign tells you the side.', { step: 1, ...mineFor(served, { 4: 'Keep the minus sign. It puts the number left of 0.' }) }),
  ];
  if (negs.length >= 2) {
    const far = Math.min(...negs), near = Math.max(...negs);
    s.push(
      check('Which of these is further from 0?', [far, near].map(num), num(far), `${num(far)}. It is ${size(far)} steps from 0.`,
        'Count the steps back to 0 for each.', { step: 1, only: 1, is: num(far), draw: { lines: [`${num(far)} and ${num(near)}`] } }),
      work('Further from 0 on the left means further left.', { lines: [`${row([far, near])}   0`] }, `So ${num(far)} is smaller than ${num(near)}.`, { step: 1 }),
    );
  }
  s.push(work('Now all of them, in line order.', { lines: [row(asc(xs))] }, 'Left end is smallest. Right end is biggest.', { step: 1 }));
  return s;
}

// One number picked from the line: the furthest left or furthest right.
function pickOne(xs, end, served, say) {
  const sorted = asc(xs);
  const ans = end === 'left' ? sorted[0] : sorted.at(-1);
  const options = [...new Set([sorted[0], sorted[1], sorted.at(-1)])].map(num);
  const said = say(ans);
  return {
    s: [
      ...place(xs, served),
      check(`Which number is furthest ${end}?`, options, num(ans), `${num(ans)}. Nothing is further ${end}.`, 'Picture the line. Which end do you need?',
        { step: 2, is: num(ans), draw: { lines: [row(sorted)] } }),
      work(`Read the number furthest ${end}.`, { lines: [`[${num(ans)}]`] }, `Furthest ${end} is the ${end === 'left' ? 'smallest' : 'greatest'}.`,
        { step: 2, ...mineFor(served, { 1: 'Further left is smaller, even when its size is bigger.', 2: 'Keep the signs. Minus numbers sit left of 0.', 3: 'You read from the wrong end of the line.' }) }),
    ],
    done: { draw: { lines: [`[${num(ans)}]`] }, sub: said },
  };
}

// The whole list, written from one end.
function order(xs, dir, served) {
  const out = dir === 'asc' ? asc(xs) : asc(xs).reverse();
  const end = dir === 'asc' ? 'Left' : 'Right';
  const said = `${dir === 'asc' ? 'Smallest' : 'Biggest'} first: ${list(out)}.`;
  return {
    s: [
      ...place(xs, served),
      check('Which end of the line comes first?', ['Left end', 'Right end'], `${end} end`, `${end} end. It holds the ${dir === 'asc' ? 'smallest' : 'biggest'}.`,
        'Should the list go from small to big, or big to small?', { step: 2 }),
      work(`Read from the ${end.toLowerCase()} end.`, { lines: [row(asc(xs))] }, 'One number at a time. Keep every minus sign.',
        { step: 2, ...mineFor(served, { 1: 'Further left is smaller, even when its size is bigger.', 2: 'Keep the signs. Minus numbers sit left of 0.', 3: 'You read from the wrong end of the line.' }) }),
      work('Write them with commas between.', { lines: ['Each number once, in order'] }, 'That is the order asked for.', { step: 3, ans: list(out) }),
    ],
    done: { draw: { lines: [`[${list(out)}]`] }, sub: said },
  };
}

// Start on a number and jump along the line.
function move(from, k, dir, served) {
  const ans = from + dir * k;
  const way = dir < 0 ? 'left' : 'right';
  const { jumps, unit } = jumpsFor(k);
  const line = (extra) => ({ line: { from, jumps: 0, dir: 0, unit, ...extra } });
  const landing = { line: { from, jumps, dir, unit, land: 1 }, cap: `${num(from)} ${dir < 0 ? '−' : '+'} ${k} = [${num(ans)}]` };
  const options = ans === 0 ? [0, 1] : [ans, -ans].sort((a, b) => a - b);
  const said = `The number is ${num(ans)}.`;
  return {
    s: [
      lineRule(),
      check(`Which side of 0 is ${num(from)}?`, ['Left', 'Right'], side(from), `${side(from)}. ${from < 0 ? 'Minus' : 'Plus'} numbers are ${side(from).toLowerCase()} of 0.`,
        'Look for a minus in front of the number.', { step: 1, only: 1 }),
      work('Put a dot on the start number.', line({}), `The dot is on ${num(from)}.`, { step: 1, ...mineFor(served, { 4: 'Keep the sign of where you land.' }) }),
      check('Which way do you move?', ['Left', 'Right'], side(dir), `${side(dir)}. The question says ${way}.`, 'Read which way the question says.', { step: 2, draw: line({}) }),
      check('How many jumps?', [jumps - 1, jumps, jumps + 1].map(String), String(jumps), `${jumps} jumps.`, 'Look at how many steps the question says.',
        { step: 2, only: 1, is: String(jumps), draw: line({ dir, arrow: 1 }) }),
      work(`Make ${jumps} ${jumps === 1 ? 'jump' : 'jumps'} ${way}.`, line({ jumps, dir }), 'Count the jumps, not the dots.',
        { step: 2, ...mineFor(served, { 3: `You moved the wrong way. Go ${way}.` }) }),
      check('Where do you land?', options.map(num), num(ans), `${num(ans)}.`, 'Count the jumps again. Which side of 0?',
        { step: 3, only: 1, is: `${br(from)} ${dir < 0 ? '−' : '+'} ${k}`, draw: line({ jumps, dir }) }),
      work('Write the number you land on.', landing, said, { step: 3, ans: num(ans) }),
    ],
    done: { draw: landing, sub: said },
  };
}
const br = (n) => (n < 0 ? `(${num(n)})` : num(n));

// How many steps from lo up to hi.
function gap(lo, hi, served, say) {
  const ans = hi - lo;
  const across = lo < 0 && hi > 0;
  const [a, b] = [size(lo), size(hi)];
  const [big, small] = a > b ? [a, b] : [b, a];
  const sum = across ? `${a} + ${b}` : `${big} − ${small}`;
  const said = say(ans);
  const note = mineFor(served, { 5: across ? 'They are on two sides of 0. Count both parts.' : 'Both are on one side of 0. Take away, do not add.' });
  return {
    s: [
      lineRule(),
      check('Are both numbers on the same side of 0?', ['Yes', 'No'], across ? 'No' : 'Yes', across ? 'No. 0 is in between them.' : `Yes. Both are ${lo < 0 ? 'left' : 'right'} of 0.`,
        'Look for minus signs.', { step: 1, draw: { lines: [`${num(lo)} and ${num(hi)}`] } }),
      work(across ? 'Count to 0, then on from 0.' : 'Count how far each is from 0.',
        { lines: across ? [`${num(lo)} to 0: ${a} steps`, `0 to ${num(hi)}: ${b} steps`] : [`${num(lo)}: ${a} steps from 0`, `${num(hi)}: ${b} steps from 0`] },
        across ? 'The whole trip has two parts.' : 'The gap is the part they do not share.', { step: 1 }),
      check('How many steps are between them?', [...new Set([ans, across ? size(a - b) : a + b, big, ans + 1].filter((v) => v > 0))].slice(0, 3).map(String), String(ans), `${sum} = ${ans}.`,
        across ? 'Put the two parts together.' : 'Take the shorter trip from the longer one.', { step: 2, is: sum, draw: { lines: [`${sum} = ?`] } }),
      work(across ? 'Add the two parts.' : 'Take the smaller from the bigger.', { lines: [`${sum} = [${ans}]`] }, 'A number of steps has no minus sign.', { step: 3, ...note }),
    ],
    done: { draw: { lines: [`${sum} = [${ans}]`] }, sub: said },
  };
}

const M = (k, t, say, ins, m = 'y', extra = {}) => ({ k, t, m, say, ins, ...extra });
const ASK = 'Tap what the question asks for.';
const FIRST = 'Tap the order it wants.';

function plan({ template, params: p, part, index, text }) {
  const id = template.id.split('/')[1];
  const listed = () => M('list', list(p.xs), 'These go on one number line.', 'Tap the numbers to place.', 'g');
  if (id === 't-easy-greater') {
    return { marks: [M('a', num(p.a), 'One number to place.', 'Tap the first number.', 'g'), M('b', num(p.b), 'The other number to place.', 'Tap the second number.'), M('asked', 'greater', 'The one further right.', ASK, 'u')],
      body: pickOne([p.a, p.b], 'right', part, (v) => `${num(v)} is greater.`) };
  }
  if (id === 't-easy-smallest') {
    return { marks: [M('asked', 'smallest', 'The one furthest left.', ASK, 'u'), listed()], body: pickOne(p.xs, 'left', part, (v) => `${num(v)} is the smallest.`) };
  }
  if (id === 't-std-hotel') {
    return { marks: [M('list', list(p.xs), 'These floors go on one line.', 'Tap the floors to place.', 'g'), M('asked', 'Which floor is the lowest', 'The floor furthest down the line.', ASK, 'u')],
      short: ['Which floor is lowest: ', key('list', list(p.xs), 'g'), '?'], body: pickOne(p.xs, 'left', part, (v) => `Floor ${num(v)} is the lowest.`) };
  }
  if (id === 't-easy-order3' || id === 't-std-order5' || id === 't-std-descending' || (id === 't-exam-six' && index === 0)) {
    const dir = id === 't-std-descending' ? 'desc' : 'asc';
    const word = id === 't-std-order5' ? 'ascending order' : id === 't-std-descending' ? 'largest first' : 'smallest first';
    const means = word === 'ascending order' ? 'Ascending means going up: smallest first.' : dir === 'desc' ? 'Start with the biggest.' : 'Start with the smallest.';
    return { marks: [listed(), M('asked', word, means, FIRST, 'u')], body: order(p.xs, dir, part) };
  }
  if (id === 't-easy-left' || id === 't-std-right') {
    const dir = id === 't-easy-left' ? -1 : 1;
    const from = dir < 0 ? p.s : -p.s;
    return { marks: [
      M('k', `${p.k} ${p.k === 1 ? 'step' : 'steps'}`, `You make ${p.k} ${p.k === 1 ? 'jump' : 'jumps'}.`, 'Tap how far you go.'),
      M('way', dir < 0 ? 'to the left' : 'to the right', `Move ${dir < 0 ? 'left' : 'right'}.`, 'Tap which way you go.'),
      M('start', num(from), `Start at ${num(from)}.`, 'Tap where you start.', 'g', { after: ['of '] }),
    ], body: move(from, p.k, dir, part) };
  }
  if (id === 't-std-steps') {
    const [lo, hi] = asc([p.a, p.b]);
    return { marks: [M('asked', 'How many steps', 'The distance along the line.', ASK, 'u'), M('lo', num(lo), 'Start counting here.', 'Tap where you start.', 'g', { after: ['from '] }),
      M('hi', num(hi), 'Stop counting here.', 'Tap where you stop.', 'y', { after: ['from ', ' to '] })], body: gap(lo, hi, part, (v) => `There are ${v} steps.`) };
  }
  if (id === 't-exam-six') {
    const sorted = asc(p.xs);
    const low = sorted[0];
    const value = list(sorted);
    return { shown: `${text} The answer to (a) is ${value}.`, marks: [
      M('k', '3 steps', 'You make 3 jumps.', 'Tap how far you go.'),
      M('way', 'to the right', 'Move right.', 'Tap which way you go.'),
      M('start', num(low), `The smallest is ${num(low)}. Start there.`, 'Tap the smallest number.', 'g', { after: ['The answer to (a) is '] }),
    ], short: ['Start at ', key('start', num(low), 'g'), ', go ', key('k', '3 steps', 'y'), ' to the right.'], body: move(low, 3, 1, part) };
  }
  if (id === 't-exam-temperatures') {
    const temps = [-p.ny, p.ke, -p.mk, p.mo];
    const s = asc(temps);
    if (index === 0) return { marks: [M('asked', 'coldest first', 'Start with the lowest temperature.', FIRST, 'u')], body: order(temps, 'asc', part), short: ['Put ', list(temps), ' in order, coldest first.'] };
    const hi = index === 1 ? s[1] : s[3];
    const names = new Map([[-p.ny, 'Nyahururu'], [p.ke, 'Kericho'], [-p.mk, 'Mt Kenya'], [p.mo, 'Mombasa']]);
    const at = (v, say, ins, k, m) => M(k, `${num(v)} °C`, say, ins, m, { after: [`${names.get(v)} `] });
    return { marks: [at(s[0], 'That is the coldest.', 'Tap the coldest temperature.', 'lo', 'g'), at(hi, index === 1 ? 'That is next on the list.' : 'That is the warmest.', index === 1 ? 'Tap the next one up.' : 'Tap the warmest temperature.', 'hi', 'y'),
      M('asked', 'How many steps', 'The distance along the line.', ASK, 'u')], fromList: s, body: gap(s[0], hi, part, (v) => `There are ${v} steps between them.`),
    short: ['Steps from ', key('lo', `${num(s[0])} °C`, 'g'), ' to ', key('hi', `${num(hi)} °C`, 'y'), '?'] };
  }
  if (id === 't-exam-shopkeepers') {
    const ps = [-p.x, p.y, -p.z];
    const s = asc(ps);
    if (index === 0) return { marks: [M('asked', 'lowest first', 'Start with the lowest position.', FIRST, 'u')], body: order(ps, 'asc', part), short: ['Put ', list(ps), ' in order, lowest first.'] };
    const who = new Map([[-p.x, 'Mary'], [p.y, 'David'], [-p.z, 'Grace']]);
    const at = (v, say, ins, k, m) => M(k, num(v), say, ins, m, { after: [`${who.get(v)} `] });
    return { marks: [at(s[0], `${who.get(s[0])} has the lowest.`, 'Tap the lowest position.', 'lo', 'g'), at(s[2], `${who.get(s[2])} has the highest.`, 'Tap the highest position.', 'hi', 'y'),
      M('asked', 'How many shillings more', 'The gap between the two.', ASK, 'u')], fromList: s, body: gap(s[0], s[2], part, (v) => `The gap is KSh ${v}.`),
    short: ['How far is it from ', key('lo', num(s[0]), 'g'), ' to ', key('hi', num(s[2]), 'y'), '?'] };
  }
  if (id === 't-exam-sea') {
    const hs = [-p.d, p.b, -p.f, 0];
    const s = asc(hs);
    if (index === 0) return { marks: [M('asked', 'highest first', 'Start with the highest height.', FIRST, 'u')], body: order(hs, 'desc', part), short: ['Put ', list(hs), ' in order, highest first.'] };
    const what = new Map([[-p.d, 'A diver is at '], [p.b, 'a bird is at '], [-p.f, 'a fish is at '], [0, 'a boat is at ']]);
    const at = (v, say, ins, k, m) => M(k, `${num(v)} m`, say, ins, m, { after: [what.get(v)] });
    return { marks: [at(s[0], 'That is the lowest.', 'Tap the lowest height.', 'lo', 'g'), at(s[3], 'That is the highest.', 'Tap the highest height.', 'hi', 'y'),
      M('asked', 'How many metres', 'The distance from bottom to top.', ASK, 'u')], fromList: s, body: gap(s[0], s[3], part, (v) => `It is ${v} m.`),
    short: ['How far is it from ', key('lo', `${num(s[0])} m`, 'g'), ' up to ', key('hi', `${num(s[3])} m`, 'y'), '?'] };
  }
  return null;
}

function build(q) {
  const got = plan(q);
  if (!got) return null;
  const { seg, taps } = phrases(got.shown ?? q.text, got.marks);
  // A gap between two numbers from the list in (a): show that list again first.
  if (got.fromList) got.body.s.unshift(work('Your list from (a), in line order.', { lines: [row(got.fromList)] }, 'Read the two numbers you need from it.'));
  return arrange({
    text: seg,
    ...(got.short ? { short: got.short } : shorten(seg, ['Use the number line to answer this.'])),
    s: [...taps, ...got.body.s],
    done: got.body.done,
    ans: q.part.answer,
  }, q.part.id);
}

// Example A of the lesson: put −3, 2, −1, 0 in order, smallest first.
const ex = order([-3, 2, -1, 0], 'asc', { distractors: [] });
for (const sc of ex.s) if (sc.t === 'check') Object.assign(sc, { only: 1, step: sc.step ?? 0 });
const opening = phrases('Put −3, 2, −1, 0 in order, smallest first.', [
  M('list', '−3, 2, −1, 0', 'These go on one number line.', 'Tap the numbers to place.', 'g'),
  M('asked', 'smallest first', 'Start with the smallest.', FIRST, 'u'),
]);
const example = arrange({ text: opening.seg, s: [...opening.taps, ...ex.s], done: ex.done, ans: '−3, −1, 0, 2' }, 'INT-8.02 example');

export default {
  nodeId: 'INT-8.02',
  steps: ['Draw the line', 'Place each number', 'Read along the line', 'Write what is asked'],
  example,
  build,
};
