// "Show me" for WHL-7.15: lowest common multiple. Break into primes, take every prime with its most copies.
import { num, mark, asks, key, check, work, notes, list, build, long, copies, groupsOf, powers, chosen, valueOf, solve, abbreviate } from './whl-lib.js';

const NOTES = { 1: 'Multiplying the numbers can count shared primes twice.', 2: 'The lowest common multiple needs every prime.', 3: 'Keep every prime from both numbers.', 4: 'Keep dividing until every factor is prime.', 5: 'Check the last multiplication again.' };

// The short question reads as words: "lowest common multiple of 4 and 6".
const joining = (phrase) => (/common multiple$|^LCM$/.test(phrase) ? ' of ' : /divisible$/.test(phrase) ? ' by ' : ': ');
const frame = (part, shown, nums, phrase, say, s, line, sub, extra = [], lead = []) => build({
  part, shown,
  marks: [mark('n', nums, 'g', 'Tap the numbers.', 'These are the numbers given.', { last: true }), asks(phrase, say, { last: lead.length > 0 }), ...extra],
  short: [...lead, key('asked', phrase, 'u'), joining(phrase), key('n', nums, 'g'), ...extra.flatMap((m) => [', ', key(m.k, m.t, 'g')]), '.'],
  s, lines: [line], sub,
});

const phraseIn = (text) => /smallest number that is divisible|[Ll]owest common multiple|least common multiple|LCM|next leave together/.exec(text)[0];
const numsIn = (xs, text) => (text.includes(list(xs)) ? list(xs) : new RegExp(`every ${num(xs[0])} minutes and the other every ${num(xs[1])}`).exec(text)[0]);

function lcmQ(xs, part, shown) {
  const { s, value } = solve('lcm', xs, part, NOTES);
  return frame(part, shown, numsIn(xs, shown), phraseIn(shown), 'The smallest number they all go into.', s, `[${num(value)}]`, `The lowest common multiple is ${num(value)}.`);
}
function together(xs, part, shown) {
  const { s, value } = solve('lcm', xs, part, NOTES);
  s.unshift(check('What do you need for meeting again?', ['A common multiple', 'A common factor'], 'A common multiple', 'Yes. Both times must fit into it.', 'The times grow as the matatus run.', { step: 0, ...notes(part, NOTES) }));
  return frame(part, shown, numsIn(xs, shown), 'next leave together', 'The first time they match again.', s, `[${value}]`, `They leave together after ${value} minutes.`);
}
// The numbers are already written as primes.
function indexed({ p, q, x, y }, part, shown) {
  const pw = (v, k) => (k > 1 ? `${v}^${k}` : `${v}`);
  const side = (o) => `${pw(p, o[p])} × ${pw(q, o[q])}`;
  const top = [p, q].map((v) => ({ p: v, k: Math.max(x[v], y[v]) }));
  const answer = powers(top);
  const s = [
    work('What the lowest common multiple means.', { lines: ['The smallest number that they all go into'] }, 'Here the primes are already written.', { step: 0, ...notes(part, NOTES) }),
    check('Which primes do you take?', ['Every prime in either number', 'Only one of the primes'], 'Every prime in either number', 'Yes. Each number must fit inside it.', 'Both numbers must go into the answer.', { step: 1, draw: { lines: [side(x), side(y)] }, ...notes(part, NOTES) }),
    check('Which power of each prime do you keep?', ['The higher power', 'The lower power', 'Both powers added'], 'The higher power', 'Yes. It holds both numbers.', 'The answer must hold each number.', { step: 2, draw: { lines: [side(x), side(y)] }, ...notes(part, NOTES) }),
    work('Compare the powers, prime by prime.', { lines: [p, q].map((v) => `${p === v ? 'First prime' : 'Second prime'} ${v}: ${pw(v, x[v])} or ${pw(v, y[v])}`) }, 'Look at the raised numbers.', { step: 2, ...notes(part, NOTES) }),
    work('Join the higher powers.', { lines: [`[${answer}]`] }, 'Leave it in index form.', { step: 3, ans: answer, ...notes(part, NOTES) }),
  ];
  return frame(part, shown, `${side(x)} and ${side(y)}`, 'LCM', 'The smallest number both go into.', s, `[${answer}]`, `The LCM is ${answer}.`, [mark('f', 'index form', 'g', 'Tap how to write it.', 'Keep the small raised numbers.')]);
}
function factorise(n, part, shown) {
  const gs = groupsOf(n);
  const answer = powers(gs);
  let m = n;
  const s = [check('Which prime do you try first?', ['The smallest one', 'The biggest one'], 'The smallest one', 'Yes. Start with two, then go up.', 'Start small and work upwards.', { step: 0, ...notes(part, NOTES) })];
  gs.forEach(({ p, k }) => {
    const lines = [];
    for (let j = 0; j < k; j++) { lines.push(`${num(m)} ÷ ${p} = ${num(m / p)}`); m /= p; }
    s.push(work(`Divide by ${p} while it goes exactly.`, { lines }, m === 1 ? 'You reached one, so stop.' : `${p} does not go in again.`, { step: 0, ...notes(part, NOTES) }));
  });
  s.push(work('Write each prime once, with its power.', { lines: [gs.some((g) => g.k > 1) ? `${long(n)} = [${answer}]` : `[${answer}]`] }, 'The raised number counts the copies.', { step: 3, ans: answer, ...notes(part, NOTES) }));
  return frame(part, shown, num(n), /product of primes/.exec(shown)[0], 'Primes multiplied together.', s, `[${answer}]`, `${num(n)} is ${answer}.`, [mark('f', 'index form', 'g', 'Tap how to write it.', 'Repeats become powers.')]);
}
// (b): both numbers are (a)'s numbers times k, so the answer grows by k too.
function hence({ a, b, k }, part, shown) {
  const [x, y] = [a, b];
  const first = valueOf('lcm', [x, y]);
  const value = first * k;
  const { s: walk } = solve('lcm', [x, y], part, NOTES, { last: false, end: false });
  const s = [
    work('Compare with the numbers in (a).', { lines: [`${x} × ${k} = ${x * k}`, `${y} × ${k} = ${y * k}`] }, 'Both numbers grew the same way.', { step: 0, ...notes(part, NOTES) }),
    ...walk.slice(1),
    check('Both numbers grew alike. What about the answer?', ['It grows the same way', 'It stays the same'], 'It grows the same way', 'Yes. Scale the answer too.', 'Bigger numbers need a bigger multiple.', { step: 3, draw: { lines: [`${x} × ${k} = ${x * k}`, `${y} × ${k} = ${y * k}`] }, ...notes(part, NOTES) }),
    work('Scale the answer from (a).', { lines: [`${first} × ${k} = [${num(value)}]`] }, 'That is what hence means here.', { step: 3, ans: String(value), ...notes(part, NOTES) }),
  ];
  const nums = `${x * k} and ${y * k}`;
  // "Hence" only says to use (a): what is asked is the multiple.
  return frame(part, shown, nums, 'lowest common multiple', 'The smallest number both go into. Use (a).', s, `${first} × ${k} = [${num(value)}]`, `The lowest common multiple is ${num(value)}.`, [], ['Hence: ']);
}
const lead = (part, text) => `${part.earlier.map((e) => e.prompt.replace(/^([a-h]) /, '($1) ')).join(' ')} ${text}`;

function recipe({ template, params, part, index: i, text }) {
  const id = template.id.split('/t-')[1].split('#')[0];
  const { a, b, n, nums } = params;
  if (id === 'easy-index-lcm') return indexed(params, part, text);
  if (id === 'easy-factorise' || id === 'std-factorise') return factorise(n, part, text);
  if (id === 'std-matatus') return together([a, b], part, text);
  if (id === 'std-lcm-three' || id === 'exam-lcm-three') return lcmQ(nums, part, text);
  if (id === 'exam-hence-scaled') return i ? hence(params, part, lead(part, text)) : lcmQ([a, b], part, text);
  return lcmQ([a, b], part, text);
}

export default {
  nodeId: 'WHL-7.15',
  steps: ['Break into primes', 'List all primes', 'Choose the copies', 'Multiply them'],
  example: abbreviate(lcmQ([4, 6], { answer: '12', distractors: [] }, 'Find the LCM of 4 and 6.')),
  build: (args) => abbreviate((recipe)(args)),
};
