// "Show me" for WHL-7.05: number patterns. Find the gaps, check them all, say the rule, use it.
import { num, mark, asks, key, check, work, notes, list, build } from './whl-lib.js';

const NOTES = { 1: 'The first number is not the gap. Subtract two neighbours.', 2: 'Test the rule on every pair before using it.', 3: 'The gap stays the same each time.' };
// The jump-count slip, said with the numbers of this question.
const jumped = (n, name) => ({ ...NOTES, 4: `${n - 1} jumps from ${name} 1 lands on ${name} ${n}.` });
const terms = (a, d, k) => Array.from({ length: k }, (_, i) => a + i * d);
const size = Math.abs;
const sign = (d) => (d < 0 ? '−' : '+');
const RULE = (d) => (d < 0 ? `Take away ${size(d)} each time` : `Add ${d} each time`);

// The gaps and the rule. `seen` are the terms the question shows next to each other.
function rule(pairs, d, served) {
  const gap = size(d);
  const [x, y] = pairs[0];
  const lines = pairs.map(([p, q]) => (d < 0 ? `${p} − ${q} = ${gap}` : `${q} − ${p} = ${gap}`));
  return [
    check(`How big is the jump from ${x} to ${y}?`, [...new Set([String(gap), String(x), String(gap + 1)])], String(gap), `${gap}. Now test the other pairs.`, 'Take the smaller number from the bigger one.',
      { step: 0, is: d < 0 ? `${x} − ${y}` : `${y} − ${x}`, ...notes(served, NOTES) }),
    work('Find every gap.', { lines }, 'Subtract each pair of neighbours.', { step: 0, ...notes(served, NOTES) }),
    check('Is every gap the same?', ['Yes', 'No'], 'Yes', `Yes. Each jump is ${gap}.`, 'Look at the answer of each line.', { step: 1, draw: { lines } }),
    check('Which rule fits all of them?', [RULE(d), RULE(d < 0 ? -(gap + 1) : gap + 1), 'Double each time'], RULE(d), 'Yes. It works for every pair.', 'Test the rule on the second pair too.', { step: 2, ...notes(served, NOTES) }),
  ];
}
const neighbours = (ts) => ts.slice(1).map((t, i) => [ts[i], t]);
// One more jump at a time.
const steps = (from, d, k) => Array.from({ length: k }, (_, i) => `${from + i * d} ${sign(d)} ${size(d)} = ${i === k - 1 ? `[${from + (i + 1) * d}]` : from + (i + 1) * d}`);
const next = (from, d, k, served, ans) => work(k > 1 ? 'Jump twice from the last number.' : 'Jump once from the last number.', { lines: steps(from, d, k) }, 'Use the same jump as before.', { step: 3, ans, ...notes(served, NOTES) });

// The number at place n, or the place of a number: count jumps, not numbers.
function far(a, d, n, served, name) {
  const jumps = n - 1, total = jumps * size(d), v = a + jumps * d;
  const line = `${a} ${sign(d)} ${total} = [${v}]`;
  return {
    line,
    s: [
      work('Count jumps, not numbers.', { lines: [`first ${name}: no jump yet`, `second ${name}: one jump`, `third ${name}: two jumps`] }, 'There is always one jump less.', { step: 3, ...notes(served, jumped(n, name)) }),
      check(`How many jumps to ${name} ${n}?`, [String(jumps), String(n), String(n + 1)], String(jumps), `${jumps}. One less than ${n}.`, 'The first one needs no jump.', { step: 3, is: `${n} − 1`, ...notes(served, jumped(n, name)) }),
      work('Multiply the jumps by the gap.', { lines: [`${jumps} × ${size(d)} = ${total}`] }, 'That is the whole distance moved.', { step: 3, ...notes(served, jumped(n, name)) }),
      work(d < 0 ? 'Take that from the first number.' : 'Add that to the first number.', { lines: [line] }, `Now you are at ${name} ${n}.`, { step: 3, ans: String(v), ...notes(served, jumped(n, name)) }),
    ],
  };
}
function which(a, d, target, served, name) {
  const dist = size(target - a), jumps = dist / size(d), n = jumps + 1;
  const line = `${jumps} + 1 = [${n}]`;
  return {
    line,
    s: [
      work('How far from the first number?', { lines: [d < 0 ? `${a} − ${target} = ${dist}` : `${target} − ${a} = ${dist}`] }, 'This is the whole distance moved.', { step: 3 }),
      check(`How many jumps of ${size(d)} fit in ${dist}?`, [String(jumps), String(jumps - 1), String(jumps + 2)], String(jumps), `${jumps} jumps.`, 'Divide the distance by the gap.', { step: 3, is: `${dist} ÷ ${size(d)}`, ...notes(served, jumped(n, name)) }),
      work('Divide the distance by the gap.', { lines: [`${dist} ÷ ${size(d)} = ${jumps}`] }, 'Each jump is one gap.', { step: 3 }),
      work(`Add one for the first ${name}.`, { lines: [line] }, 'The first one is there before any jump.', { step: 3, ans: String(n), ...notes(served, jumped(n, name)) }),
    ],
  };
}

const listMark = (text, t) => mark('n', t, 'g', 'Tap the numbers in the pattern.', 'These follow one rule.');
const termMarks = (phrases) => phrases.map(([k, t]) => mark(k, t, 'g', k === 'a' ? 'Tap the first number.' : 'Tap the next number.', k === 'a' ? 'The pattern starts here.' : 'Compare it with the one before.'));
function out(part, text, marks, short, pairs, d, more, sub, lines) {
  return build({ part, shown: text, marks, short, s: [...rule(pairs, d, part), ...more], lines, sub });
}
const shortList = (ts, t, extra = []) => [key('n', ts, 'g'), ...extra, ' ', key('asked', t, 'u'), '?'];

// Lists written as numbers: rule, next, next two, missing, geometric, down.
function plain(id, { a, d, r }, part, text) {
  if (id === 'std-geometric') {
    const ts = [a, a * r, a * r * r, a * r ** 3];
    const shown = ts.join(', ');
    const gaps = neighbours(ts).slice(0, 2).map(([p, q]) => `${q} − ${p} = ${q - p}`);
    const lines = neighbours(ts).map(([p, q]) => `${q} ÷ ${p} = ${r}`);
    const line = `${ts[3]} × ${r} = [${ts[3] * r}]`;
    return build({
      part, shown: text,
      marks: [listMark(text, shown), asks('the next term', 'The number that comes after these.')],
      short: shortList(shown, 'the next term'),
      s: [
        work('Find the gaps first.', { lines: gaps }, 'Subtract neighbours to start.', { step: 0 }),
        check('Is every gap the same?', ['Yes', 'No'], 'No', 'No. So adding is not the rule.', 'Compare the two gaps.', { step: 1, draw: { lines: gaps }, ...notes(part, NOTES) }),
        work('Gaps differ, so try dividing.', { lines }, 'Each number is so many times the one before.', { step: 1 }),
        check('Which rule fits all of them?', [`Multiply by ${r} each time`, 'Double each time', `Add ${ts[1] - ts[0]} each time`].filter((x, i, all) => all.indexOf(x) === i && !(r === 2 && x === 'Double each time')), `Multiply by ${r} each time`, 'Yes. It works for every pair.', 'Test the rule on the last two numbers.', { step: 2, ...notes(part, NOTES) }),
        work('Multiply the last number once more.', { lines: [line] }, 'That is the next term.', { step: 3, ans: String(ts[3] * r), ...notes(part, NOTES) }),
      ],
      lines: [line], sub: `The next term is ${ts[3] * r}.`,
    });
  }
  const ts = terms(a, d, 4);
  if (id === 'std-missing') {
    const all = terms(a, d, 5);
    const shown = `${all[0]}, ${all[1]}, __, ${all[3]}, ${all[4]}`;
    const line = `${all[1]} + ${d} = [${all[2]}]`;
    return out(part, text, [listMark(text, shown), asks('the missing term', 'The number that fills the gap.')], shortList(shown, 'the missing term'),
      [[all[0], all[1]], [all[3], all[4]]], d, [
        work('Jump once from the number before.', { lines: [line] }, 'The gap goes before the blank too.', { step: 3, ans: String(all[2]), ...notes(part, NOTES) }),
        work('Check: jump once more.', { lines: [`${all[2]} + ${d} = ${all[3]}`] }, 'You land on the next number shown.', { step: 3 }),
      ], `The missing term is ${all[2]}.`, [line]);
  }
  const shown = ts.join(', ');
  const phrase = id === 'easy-rule' ? 'the number that is added' : id === 'easy-next-two' ? 'the next two terms' : 'the next term';
  const k = id === 'easy-next-two' ? 2 : 1;
  const more = id === 'easy-rule' ? [work('Say the rule in words.', { lines: ['Add this each time:', `[${d}]`] }, 'That number is what you were asked for.', { step: 2, ...notes(part, NOTES) }),
    work('Test it on the last number.', { lines: [`${ts[2]} + ${d} = ${ts[3]}`] }, 'It lands on the next one shown.', { step: 3 })]
    : [next(ts[3], d, k, part, k === 2 ? `${ts[3] + d} and ${ts[3] + 2 * d}` : String(ts[3] + d))];
  const sub = id === 'easy-rule' ? `The number added is ${d}.` : k === 2 ? `The next two terms are ${ts[3] + d} and ${ts[3] + 2 * d}.` : `The next term is ${ts[3] + d}.`;
  return out(part, text, [listMark(text, shown), asks(phrase, id === 'easy-rule' ? 'The jump between the numbers.' : 'What comes after the last number.')],
    shortList(shown, phrase), neighbours(ts), d, more, sub, id === 'easy-rule' ? [`[${d}]`] : steps(ts[3], d, k));
}

function savings({ a, d }, part, text) {
  const ts = terms(a, d, 3);
  return out(part, text, [...termMarks([['a', `KSh ${ts[0]}`], ['b', `KSh ${ts[1]}`], ['c', `KSh ${ts[2]}`]]), asks('How much does she save in week 4', 'The fourth number in the pattern.')],
    [key('a', `KSh ${ts[0]}`, 'g'), ', ', key('b', `KSh ${ts[1]}`, 'g'), ', ', key('c', `KSh ${ts[2]}`, 'g'), '. ', key('asked', 'How much does she save in week 4', 'u'), '?'],
    neighbours(ts), d, [next(ts[2], d, 1, part, String(a + 3 * d))], `She saves KSh ${a + 3 * d} in week 4.`, steps(ts[2], d, 1));
}
function rover({ a, d, n }, part, text) {
  const ts = terms(a, d, 3);
  const f = far(a, d, n, part, 'day');
  return out(part, text, [...termMarks([['a', `${ts[0]} km`], ['b', `${ts[1]} km`], ['c', `${ts[2]} km`]]), asks(`on day ${n}`, `The distance on day number ${n}.`)],
    [key('a', `${ts[0]} km`, 'g'), ', ', key('b', `${ts[1]} km`, 'g'), ', ', key('c', `${ts[2]} km`, 'g'), '. How far ', key('asked', `on day ${n}`, 'u'), '?'],
    neighbours(ts), d, f.s, `It travels ${a + (n - 1) * d} km on day ${n}.`, [f.line]);
}
function nth({ a, d, n }, part, text) {
  const ts = terms(a, d, 4);
  const phrase = /the \d+(?:st|nd|rd|th) term/.exec(text)[0];
  const f = far(a, d, n, part, 'term');
  return out(part, text, [listMark(text, ts.join(', ')), asks(phrase, `The number in place ${n}.`)], shortList(ts.join(', '), phrase), neighbours(ts), d, f.s,
    `The ${phrase.slice(4)} is ${a + (n - 1) * d}.`, [f.line]);
}
function seats({ a, d, m }, part, index, text) {
  const ts = terms(a, d, 3);
  const firsts = termMarks([['a', `${ts[0]} seats`], ['b', `${ts[1]} seats`], ['c', `${ts[2]} seats`]]);
  const short = (t) => [key('a', `${ts[0]} seats`, 'g'), ', ', key('b', `${ts[1]} seats`, 'g'), ', ', key('c', `${ts[2]} seats`, 'g'), '. How many seats ', key('asked', t, 'u'), '?'];
  if (!index) return out(part, text, [...firsts, asks('in row 4', 'The fourth number in the pattern.')], short('in row 4'), neighbours(ts), d, [next(ts[2], d, 1, part, String(a + 3 * d))], `Row 4 has ${a + 3 * d} seats.`, steps(ts[2], d, 1));
  if (index === 1) {
    const row = Number(/in row (\d+)/.exec(text)[1]);
    const f = far(a, d, row, part, 'row');
    return out(part, text, [...firsts, asks(`in row ${row}`, `The seats in row number ${row}.`)], short(`in row ${row}`), neighbours(ts), d, f.s, `Row ${row} has ${a + (row - 1) * d} seats.`, [f.line]);
  }
  const seatsBack = a + (m - 1) * d;
  const f = which(a, d, seatsBack, part, 'row');
  return out(part, text, [...firsts, mark('t', `${seatsBack} seats`, 'y', 'Tap how many the back row has.', 'We look for this number in the pattern.', { after: 'The back row has ' }), asks('Which row is the back row', 'The row number, not the seats.')],
    [key('a', `${ts[0]} seats`, 'g'), ', ', key('b', `${ts[1]} seats`, 'g'), ', ... ', key('asked', 'Which row is the back row', 'u'), ' with ', key('t', `${seatsBack} seats`, 'y'), '?'],
    neighbours(ts), d, f.s, `The back row is row ${m}.`, [f.line]);
}
function battery({ a, d, n }, part, index, text) {
  const ts = terms(a, d, 4);
  const shown = ts.map((t) => `${t}%`).join(', ');
  if (!index) {
    const lines = steps(ts[3], d, 2);
    return out(part, text, [listMark(text, shown), asks('the next two readings', 'The next two numbers.')], shortList(shown, 'the next two readings'), neighbours(ts), d,
      [next(ts[3], d, 2, part, `${ts[3] + d} and ${ts[3] + 2 * d}`)], `The next readings are ${ts[3] + d} and ${ts[3] + 2 * d}.`, lines);
  }
  const f = far(a, d, n, part, 'hour');
  return out(part, text, [listMark(text, shown), asks(`at the end of hour ${n}`, `The reading in place ${n}.`)], shortList(shown, `at the end of hour ${n}`, ['. Reading']), neighbours(ts), d, f.s,
    `At the end of hour ${n} it reads ${a + (n - 1) * d}%.`, [f.line]);
}
function houses({ a, d, n }, part, index, text) {
  const ts = terms(a, d, 4);
  const place = index ? n : 6;
  const phrase = /the \d+(?:st|nd|rd|th) house/.exec(text)[0];
  const f = far(a, d, place, part, 'house');
  return out(part, text, [listMark(text, ts.join(', ')), asks(phrase, `The number on house ${place}.`)], shortList(ts.join(', '), phrase), neighbours(ts), d, f.s,
    `The ${phrase.slice(4)} is number ${a + (place - 1) * d}.`, [f.line]);
}
function several({ a, d, m }, part, index, text) {
  const ts = terms(a, d, 4);
  const shown = ts.join(', ');
  if (!index) {
    return out(part, text, [listMark(text, shown), asks('the next two terms', 'The next two numbers.')], shortList(shown, 'the next two terms'), neighbours(ts), d,
      [next(ts[3], d, 2, part, `${ts[3] + d} and ${ts[3] + 2 * d}`)], `The next two terms are ${ts[3] + d} and ${ts[3] + 2 * d}.`, steps(ts[3], d, 2));
  }
  if (index === 1) {
    const phrase = /the \d+(?:st|nd|rd|th) term/.exec(text)[0];
    const place = Number(/\d+/.exec(phrase)[0]);
    const f = far(a, d, place, part, 'term');
    return out(part, text, [listMark(text, shown), asks(phrase, `The number in place ${place}.`)], shortList(shown, phrase), neighbours(ts), d, f.s, `The ${phrase.slice(4)} is ${a + (place - 1) * d}.`, [f.line]);
  }
  const target = a + (m - 1) * d;
  const f = which(a, d, target, part, 'term');
  return out(part, text, [listMark(text, shown), asks('which term of the sequence', 'The place number, not the term.'), mark('t', `is ${target}`, 'y', 'Tap the number to look for.', `We want the place of ${target}.`)],
    [key('n', shown, 'g'), ': ', key('asked', 'which term of the sequence', 'u'), ' ', key('t', `is ${target}`, 'y'), '?'], neighbours(ts), d, f.s, `It is term number ${m}.`, [f.line]);
}

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/t-')[1].split('#')[0];
  const two = { 'exam-seats': seats, 'exam-battery': battery, 'exam-houses': houses, 'exam-terms': several }[id];
  if (two) return two(params, part, index, text);
  const one = { 'easy-savings': savings, 'std-rover': rover, 'std-nth': nth }[id];
  return one ? one(params, part, text) : plain(id, params, part, text);
}

export default {
  nodeId: 'WHL-7.05',
  steps: ['Find the gaps', 'Check every gap', 'Say the rule', 'Use the rule'],
  example: plain('easy-next', { a: 9, d: 5 }, { answer: '29', distractors: [] }, 'Write the next term of 9, 14, 19, 24, ...'),
  build: recipe,
};
