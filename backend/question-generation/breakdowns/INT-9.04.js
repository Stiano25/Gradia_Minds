// "Show me" for INT-9.04: find what goes first, work it out, write the sum again, then add and subtract.
import { num, br, size, tap, check, work, mineFor, arrange, key, shorten, phrases } from './lib.js';

const ORDER = { lines: ['First: brackets', 'Then: × and ÷', 'Last: + and −'] };
const value = (a, op, b) => (op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : a / b);
// An expression is [term, op, term, ...]; a term is a number or { in: [a, op, b] } for a bracket.
const term = (t) => (typeof t === 'number' ? br(t) : `(${show(t.in)})`);
function show(e) { return e.map((x) => (typeof x === 'string' ? x : term(x))).join(' '); }

// Where the next job is: a bracket, else the first × or ÷, else the first + or −.
function nextJob(e) {
  const at = e.findIndex((x) => typeof x === 'object');
  if (at >= 0) return { at, len: 1, parts: e[at].in, label: `(${show(e[at].in)})`, bracket: true };
  let i = e.findIndex((x) => x === '×' || x === '÷');
  if (i < 0) i = 1;
  const parts = e.slice(i - 1, i + 2);
  return { at: i - 1, len: 3, parts, label: show(parts) };
}

// The wrong place to start: a neighbouring pair that must wait.
function other(e, job) {
  if (job.bracket) {
    const i = job.at + 1 < e.length ? job.at + 1 : job.at - 1;
    const num2 = i > job.at ? e[job.at + 2] : e[job.at - 2];
    const inner = i > job.at ? e[job.at].in[2] : e[job.at].in[0];
    return i > job.at ? `${br(inner)} ${e[i]} ${term(num2)}` : `${term(num2)} ${e[i]} ${br(inner)}`;
  }
  const i = job.at > 0 ? job.at - 1 : job.at + 3;
  return i < job.at ? `${term(e[i - 1])} ${e[i]} ${term(e[job.at])}` : `${term(e[job.at + 2])} ${e[i]} ${term(e[i + 1])}`;
}

const signRule = (a, b) => ((a < 0) === (b < 0) ? 'Same signs give plus' : 'Different signs give minus');

// The last + or −, taught as sizes.
function lastSum(x, op, y, served, extra = {}) {
  const d = op === '+' ? y : -y;
  const ans = x + d;
  const [a, b] = [size(x), size(d)];
  const sum = `${br(x)} ${op} ${br(y)}`;
  const one = `${br(x)} ${d < 0 ? '−' : '+'} ${b}`;
  const same = (x < 0) === (d < 0);
  const s = [];
  if (y < 0) {
    s.push(work(op === '−' ? 'Minus a minus becomes plus.' : 'Plus a minus becomes minus.', { lines: [`${sum} = ${one}`] },
      op === '−' ? 'Taking away a minus makes it go up.' : 'Adding a minus makes it go down.', { step: 3 }));
  }
  const options = [...new Set([ans, -ans, same ? x - d : size(x) + size(d), ans + 1].map((v) => num(v)))].slice(0, 3);
  s.push(check('What does the sum come to?', options, num(ans), `${num(ans)}.`,
    same ? 'Both pull the same way.' : `The bigger size is ${Math.max(a, b)}. Which sign has it?`,
    { step: 3, only: 1, is: one, draw: { lines: [`${one} = ?`] } }));
  const wrongSign = ans < 0 ? 'This one ends below zero.' : 'This one does not end below zero.';
  const down = ans < 0;
  let how = down ? 'More goes down than up, so it ends below zero.' : 'More goes up than down, so no minus sign.';
  if (ans === 0) how = 'Up and down are equal, so nothing is left.';
  else if (same) how = x < 0 ? 'Both go down, so add them. Keep the minus.' : 'Both go up, so add them.';
  s.push(work('Write the answer.', { lines: [`${one} = [${num(ans)}]`] }, how,
    { step: 3, ...extra, ...mineFor(served, { 3: wrongSign, 4: 'Do not just add the sizes. Check both signs.' }) }));
  return { s, ans, one };
}

// The whole expression, one job at a time.
function solve(expr, served) {
  let e = expr;
  const s = [work('Some parts must go first.', ORDER, 'This is the order for every sum.', { step: 0 })];
  while (e.length > 3 || typeof e[0] === 'object' || typeof e[2] === 'object') {
    const job = nextJob(e);
    const [a, op, b] = job.parts;
    const v = value(a, op, b);
    const next = [...e.slice(0, job.at), v, ...e.slice(job.at + job.len)];
    // A second part in the same question: the method was asked for the first, so show this one on one screen.
    if (e !== expr) {
      const how = op === '×' || op === '÷' ? `${signRule(a, b)}.` : 'Work it out, then put it back.';
      s.push(work('Work the next part the same way.', { lines: [`${show(job.parts)} = ${br(v)}`, `${show(e)} = ${show(next)}`] }, how, { step: 2 }));
      e = next;
      continue;
    }
    s.push(
      check('Which part do you work out first?', [job.label, other(e, job)], job.label, `${job.label}. ${job.bracket ? 'Brackets come first.' : op === '×' || op === '÷' ? '× and ÷ come before + and −.' : 'Work from the left.'}`,
        'Look for brackets, then × and ÷.', { step: 0, only: 1, draw: { lines: [show(e)] }, full: 1 }),
      work('Mark the part that goes first.', { lines: [show(e), `First: ${job.label}`] }, 'The rest waits.',
        { step: 0, ...mineFor(served, { 1: 'Brackets, then × and ÷, come before + and −.' }) }),
    );
    if (op === '×' || op === '÷') {
      s.push(work('Use the sign rule.', { lines: ['Same signs give plus', 'Different signs give minus'] }, `Here: ${signRule(a, b).toLowerCase()}.`, { step: 1 }));
    }
    if (job.bracket && op === '−' && b > a) {
      s.push(work('The second number is the bigger one.', { lines: [`${b} − ${a} = ${b - a}`] }, `So ${a} − ${b} ends that far below zero.`, { step: 1 }));
    }
    const options = [...new Set([v, -v, op === '×' ? size(a) + size(b) : op === '÷' ? size(v) + 1 : v + 1].map(num))];
    s.push(
      check('What does this part make?', options, num(v), `${num(v)}.`, 'Work the sizes, then the sign.',
        { step: 1, only: 1, is: show(job.parts), draw: { lines: [`${show(job.parts)} = ?`] } }),
      work('Work out that part.', { lines: [`${show(job.parts)} = ${br(v)}`] }, 'That part is done.',
        { step: 1, ...mineFor(served, { 2: 'Check the sign of this part.' }) }),
    );
    s.push(work('Write the sum again.', { lines: [`${show(e)} = ${show(next)}`] }, 'Put the answer back, sign and all.', { step: 2 }));
    e = next;
  }
  const [x, op, y] = e;
  if (op === '×' || op === '÷') {
    const ans = value(x, op, y);
    s.push(
      work('One multiply is left.', { lines: ['Same signs give plus', 'Different signs give minus'] }, `Here: ${signRule(x, y).toLowerCase()}.`, { step: 3 }),
      check('What does the sum come to?', [...new Set([ans, -ans, x + y].map(num))], num(ans), `${num(ans)}.`, 'Multiply the sizes, then pick the sign.',
        { step: 3, only: 1, is: show(e), draw: { lines: [`${show(e)} = ?`] } }),
      work('Write the answer.', { lines: [`${show(e)} = [${num(ans)}]`] }, ans < 0 ? 'The minus goes in front.' : 'This answer is not below zero.',
        { step: 3, ans: num(ans), ...mineFor(served, { 3: 'Check the sign of your answer.', 4: 'Check the sign of your answer.' }) }),
    );
    return { s, ans, last: `${show(e)} = [${num(ans)}]` };
  }
  const end = lastSum(x, op, y, served, {});
  end.s.at(-1).ans = num(end.ans);
  return { s: [...s, ...end.s], ans: end.ans, last: `${end.one} = [${num(end.ans)}]` };
}

const T = (k, t, say, ins, m = 'y') => ({ k, t, m, say, ins });
const Q = (t, say) => ({ k: 'asked', t, m: 'u', say, ins: 'Tap what the question asks for.' });
const PART = 'Tap the part that goes first.';
const W = (n, op) => ({ ...T('x', `${n}`, `${n} waits for now.`, 'Tap the number that waits.', 'g'), next: ` ${op}` });
// A bare sum is tapped as its pieces: the part that goes first, then the rest.
const bare = (expr, marks) => ({ expr, marks });
const PLANS = {
  't-easy-plus-times': ({ a, b, c }) => bare([a, '+', b, '×', -c], [W(a, '+'), T('y', `${b} × (−${c})`, 'This is a multiply.', 'Tap the multiply part.')]),
  't-easy-minus-divide': ({ e, q, k }) => bare([e * k, '−', e * q, '÷', -e], [W(e * k, '−'), T('y', `${e * q} ÷ (−${e})`, 'This is a divide.', 'Tap the divide part.')]),
  't-easy-minus-times': ({ a, b, c }) => bare([a, '−', b, '×', -c], [W(a, '−'), T('y', `${b} × (−${c})`, 'This is a multiply.', 'Tap the multiply part.')]),
  't-easy-bracket': ({ a, b, c }) => bare([{ in: [a, '−', b] }, '×', c], [T('x', `(${a} − ${b})`, 'These are brackets.', 'Tap the brackets.', 'g'), T('y', `× ${c}`, `Then multiply by ${c}.`, 'Tap what comes after.')]),
  't-std-bracket-negative': ({ a, b, c }) => bare([{ in: [a, '−', b] }, '×', -c], [T('x', `(${a} − ${b})`, 'These are brackets.', 'Tap the brackets.', 'g'), T('y', `× (−${c})`, `Then multiply by −${c}.`, 'Tap what comes after.')]),
  't-std-divide-then-times': ({ b, q, c, d }) => bare([-b * q, '÷', b, '+', c, '×', d], [T('x', `(−${b * q}) ÷ ${b}`, 'This is a divide.', 'Tap the divide part.', 'g'), T('y', `${c} × ${d}`, 'This is a multiply.', 'Tap the multiply part.')]),
  't-std-bracket-first': ({ k, a, b, c }) => bare([k, '+', { in: [a, '−', b] }, '×', c], [W(k, '+'), T('y', `(${a} − ${b})`, 'These are brackets.', 'Tap the brackets.'), T('z', `× ${c}`, `Then multiply by ${c}.`, 'Tap what comes after.')]),
  't-std-quiz-points': ({ name, c, pts, w, pen }) => ({
    expr: [c, '×', pts, '+', w, '×', -pen],
    marks: [T('x', `${pts} points`, `Each right answer adds ${pts}.`, 'Tap the points for right.', 'g'), T('n', `takes away ${pen} points`, `Each wrong answer is −${pen}.`, 'Tap the points for wrong.'),
      T('r', `${c} right`, `${c} lots of ${pts}.`, 'Tap how many were right.', 'g'), T('w', `${w} wrong`, `${w} lots of −${pen}.`, 'Tap how many were wrong.'), Q('total points', 'Right and wrong points put together.')],
    why: 'Points for right answers, plus points for wrong ones.',
    say: (v) => `${name}'s total is ${num(v)} points.`,
  }),
  't-std-shared-bill': ({ name, n, q, k }) => ({
    expr: [n * k, '+', -n * q, '÷', n],
    marks: [T('d', `bill of KSh ${n * q}`, `A payment is minus: −${n * q}.`, 'Tap the bill.'), T('n', `${n} friends`, `It is shared ${n} ways.`, 'Tap how many share it.'),
      { ...T('a', `KSh ${n * k}`, `He starts with ${n * k}.`, 'Tap what he had.', 'g'), after: 'had ' }, Q('balance after paying his share', 'What he has left.')],
    why: 'What he had, plus his share of the payment.',
    say: (v) => `${name}'s balance is ${num(v)}.`,
  }),
  't-exam-mountain': ({ T: start, f, h, g }, i) => [
    { expr: [start, '+', h, '×', -f], marks: [T('a', `${start} °C`, `It starts at ${start}.`, 'Tap the start temperature.', 'g'), T('f', `falls ${f} °C`, `A fall of ${f} is −${f}.`, 'Tap the change each hour.'), T('h', `${h} hours`, `It happens ${h} times.`, 'Tap how many hours.'), Q(`the temperature at ${3 + h} p.m`, 'The temperature after all the falls.')], why: 'Start temperature, plus the falls, one each hour.', say: (v) => `At ${3 + h} p.m. it is ${num(v)} °C.` },
    { last: [start - h * f, '−', g], earlier: 'x', marks: [T('g', `further ${g} °C`, `It falls ${g} more, so take away ${g}.`, 'Tap the new fall.'), Q('the new temperature', 'The temperature after this fall too.')], say: (v) => `The new temperature is ${num(v)} °C.` },
    { gap: [start, start - h * f - g] },
  ][i],
  't-exam-account': ({ name, e, n, p, C, B }, i) => (i === 0
    ? { expr: [n, '×', -p, '+', -C, '÷', e], marks: [T('p', `${n} bills of KSh ${p} each`, `${n} payments of −${p}.`, 'Tap the bills.', 'g'), T('c', `KSh ${C} in total`, `This charge is −${C}.`, 'Tap the bank charge.'), T('e', `${e} months`, `It is split into ${e} parts.`, 'Tap how it is split.'), Q('the total change in her balance', 'All the payments put together.')], why: 'The bills, plus one part of the charge.', say: (v) => `The total change is ${num(v)}.` }
    : { last: [B, '+', -n * p - C / e], earlier: 'y', marks: [T('a', `KSh ${B}`, `The account holds ${B}.`, 'Tap what she started with.', 'g'), Q('her balance after these payments', 'What is left in the account.')], say: (v) => `${name}'s balance is KSh ${num(v)}.` }),
  't-exam-chain': ({ a, b, c, k }, i) => (i === 0
    ? bare([{ in: [a, '−', b] }, '×', -c], [T('x', `(${a} − ${b})`, 'These are brackets.', 'Tap the brackets.', 'g'), T('y', `× (−${c})`, `Then multiply by −${c}.`, 'Tap what comes after.')])
    : { last: [k, '−', (a - b) * -c], earlier: 'y', marks: [{ ...T('a', `${k}`, `Start at ${k} and take away.`, 'Tap the number you start from.', 'g'), next: ' −' }] }),
  't-exam-diver': ({ name, s, r, t, v }, i) => (i === 0
    ? { expr: [-s, '+', t, '×', r], marks: [T('s', `−${s} m`, `He starts at −${s}.`, 'Tap where he starts.', 'g'), T('r', `up ${r} m`, `Going up is plus ${r}.`, 'Tap the move each minute.'), T('t', `${t} minutes`, `It happens ${t} times.`, 'Tap how many minutes.'), Q('his depth now', 'Where he is after swimming up.')], why: 'Where he starts, plus the climb each minute.', say: (w) => `His depth is ${num(w)} m.` }
    : { last: [-s + t * r, '−', v], earlier: 'x', marks: [T('v', `dives ${v} m`, `Diving ${v} is − ${v}.`, 'Tap the new move.'), Q('his depth', 'Where he is after diving.')], say: (w) => `${name}'s depth is ${num(w)} m.` }),
};

// (c) How many degrees colder than at the start: start take away the new temperature.
function colder([start, now], part, text) {
  const first = num(Number(part.earlier[0].answer));
  const { seg, taps } = phrases(`${text} The answer to (a) is ${first}.`, [
    { k: 'start', t: `${start} °C`, m: 'g', ins: 'Tap the 3 p.m. temperature.', say: `It was ${start} at 3 p.m.` },
    { k: 'asked', t: 'how many degrees colder', m: 'u', ins: 'Tap what the question asks for.', say: 'The gap down from 3 p.m.' },
  ]);
  const right = `${start} − ${br(now)}`;
  const end = lastSum(start, '−', now, part, {});
  end.s.at(-1).ans = num(end.ans);
  const said = `It is ${num(end.ans)} degrees colder than at 3 p.m.`;
  return {
    seg,
    short: ['How many degrees colder than ', key('start', `${start} °C`, 'g'), ' is it now?'],
    s: [
      ...taps,
      work('Look back at part (b).', { lines: [`The new temperature was ${num(now)} °C`] }, 'That is the colder one.'),
      check('Which sum finds how much colder?', [right, `${br(now)} − ${start}`, `${start} + ${br(now)}`], right, 'The warmer one take away the colder one.', 'Colder by how much: start with the warmer one.'),
      ...end.s,
    ],
    done: { draw: { lines: [`${end.one} = [${num(end.ans)}]`] }, sub: said },
  };
}

function build({ template, params, part, index, text }) {
  const plan = PLANS[template.id.split('/')[1]]?.(params, index);
  if (!plan) return null;
  if (plan.gap) {
    const body = colder(plan.gap, part, text);
    return arrange({ text: body.seg, short: body.short, s: body.s, done: body.done, ans: part.answer }, part.id);
  }
  let shown = text;
  let marks = plan.marks;
  let body;
  if (plan.last) {
    const [x, op, y] = plan.last;
    // The number that comes from (a): the first one, or the second.
    const fromA = num(plan.earlier === 'x' ? x : y);
    shown = `${text} The answer to (a) is ${fromA}.`;
    marks = [...marks, { k: 'prev', t: fromA, m: 'g', after: 'The answer to (a) is ', ins: 'Tap the answer to (a).', say: `That gives ${fromA}.` }];
    const end = lastSum(x, op, y, part, {});
    end.s.at(-1).ans = num(end.ans);
    body = { s: [work('Write it as one sum.', { lines: [show(plan.last)] }, 'Use the number from (a).'), ...end.s], ans: end.ans, last: `${end.one} = [${num(end.ans)}]` };
  } else {
    body = solve(plan.expr, part);
  }
  const expr = plan.expr ?? plan.last;
  const { seg, taps } = phrases(shown, marks);
  const said = plan.say?.(body.ans) ?? `The answer is ${num(body.ans)}.`;
  return arrange({
    text: seg,
    ...shorten(seg, [show(expr)]),
    s: [...taps, ...(plan.why ? [work('Write it as one sum.', { lines: [show(expr)] }, plan.why)] : []), ...body.s],
    done: { draw: { lines: [body.last] }, sub: said },
    ans: part.answer,
  }, part.id);
}

// Example A of the lesson: 5 + 3 × (−2) = −1.
const ex = solve([5, '+', 3, '×', -2], { distractors: [] });
for (const sc of ex.s) if (sc.t === 'check') Object.assign(sc, { only: 1 });
const opening = phrases('Work out 5 + 3 × (−2).', [W(5, '+'), T('y', '3 × (−2)', 'This is a multiply.', 'Tap the multiply part.')]);
const example = arrange({
  text: opening.seg,
  s: [...opening.taps, ...ex.s],
  done: { draw: { lines: [ex.last] }, sub: `The answer is ${num(ex.ans)}.` },
  ans: String(ex.ans),
}, 'INT-9.04 example');

export default {
  nodeId: 'INT-9.04',
  steps: ['Find what goes first', 'Work it out', 'Write the sum again', 'Add or subtract'],
  example,
  build,
};
