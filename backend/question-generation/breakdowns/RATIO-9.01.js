// "Show me" for RATIO-9.01: list what changes, ask which way each one pushes, write a factor for each, multiply.
import { num, gcd, segment, tap, check, work, mineFor, arrange, key, shorten } from './lib.js';

const BEFORE = 'The answer to (a) is';
const show = (n, d) => (n % d === 0 ? num(n / d) : `${num(n / gcd(n, d))}/${num(d / gcd(n, d))}`);

/* start: { v, t } the amount to be scaled, `want` its name.
   changes: [{ name, from, to, dir, fromT, toT }] the quantities that change. */
function walk({ text, start, want, changes, asked, ans, served }) {
  const s0 = start.v;
  const factors = changes.map((c) => (c.dir === 'direct' ? [c.to, c.from] : [c.from, c.to]));
  const top = factors.reduce((p, f) => p * f[0], 1);
  const bottom = factors.reduce((p, f) => p * f[1], 1);
  const out = (s0 * top) / bottom;
  const many = changes.length > 1;
  const marks = [
    { k: 'start', t: start.t, m: 'g', after: start.after },
    ...changes.flatMap((c, i) => [
      { k: `from${i}`, t: c.fromT, m: 'y' },
      { k: `to${i}`, t: c.toT, m: 'y', last: true },
    ]),
    { k: 'asked', t: asked, m: 'u', last: true },
  ];
  const seg = segment(text, marks);
  const say = {
    start: ['Tap the amount you start from.', `${start.t} is the amount that will change.`],
    asked: ['Tap what the question asks for.', `The ${want} after the change.`],
    ...Object.fromEntries(changes.flatMap((c, i) => [
      [`from${i}`, [`Tap the first number of ${c.name}.`, `${c.fromT}: the old value.`]],
      [`to${i}`, [`Tap the new number of ${c.name}.`, `${c.toT}: the new value.`]],
    ])),
  };
  const s = seg.filter((x) => typeof x !== 'string').map((x) => tap(x.k, ...say[x.k], x.k === 'asked' ? { dim: 1 } : {}));
  s.push(check('How can you handle numbers that change?', ['One at a time, a factor each', 'Add all the numbers together'], 'One at a time, a factor each',
    'Yes. Take each change on its own.', 'Adding mixes up different things. Take one at a time.'));
  s.push(work('List what changes.', { lines: [...changes.map((c) => `${c.name}: ${num(c.from)} → ${num(c.to)}`), `${want}: ${num(s0)} → ?`] },
    many ? 'Two things changed, so two factors are needed.' : 'Only one thing changed, so one factor is needed.',
    { step: 0, ...mineFor(served, { 2: many ? 'Both numbers changed. Use a factor for each.' : 'This number changed, so the start cannot stay.', 3: 'Both numbers changed. Use a factor for each.' }) }));
  changes.forEach((c, i) => {
    const more = c.to > c.from;
    const goesUp = more === (c.dir === 'direct');
    s.push(check(`${more ? 'More' : 'Fewer'} ${c.name}: what about the ${want}?`, ['They go up', 'They go down'], goesUp ? 'They go up' : 'They go down',
      c.dir === 'direct' ? 'Yes. They move the same way: direct.' : 'Yes. They move opposite ways: indirect.', 'Picture it with everything else kept the same.', { step: 1 }));
  });
  s.push(work('Say how each one moves.', { lines: changes.map((c) => `${c.name}: ${c.dir}`) }, 'Direct moves the same way. Indirect moves the opposite way.',
    { step: 1, ...mineFor(served, {
      1: 'Check each change alone: does the answer rise or fall?',
      4: 'Check the direction: should the answer go up or down?',
      5: 'The second one moves differently. Check it on its own.',
    }) }));
  changes.forEach((c, i) => {
    const [n, d] = factors[i];
    s.push(check(`Which factor goes with the ${c.name}?`, [`${n}/${d}`, `${d}/${n}`], `${n}/${d}`, `${n}/${d}, because it is ${c.dir}.`,
      c.dir === 'direct' ? 'Direct: new number on top, old below.' : 'Indirect: old number on top, new below.', { step: 2, only: 1, is: `${n} ÷ ${d}` }));
    s.push(work(`Write the factor for the ${c.name}.`, { lines: [`${c.name}: ${num(n)} ÷ ${num(d)} = *${n}/${d}*`] },
      c.dir === 'direct' ? 'Direct, so it is new over old.' : 'Indirect, so it is old over new.', { step: 2 }));
  });
  // Multiply: through a whole number on the way where there is one.
  const slips = mineFor(served, { 6: `Start from ${num(s0)}, then use the factors.` });
  let lines;
  if (!many) {
    lines = [`${num(s0)} × ${factors[0][0]}/${factors[0][1]} = [${num(out)}]`];
    s.push(work('Multiply the start by the factor.', { lines }, `That gives ${num(out)} ${want}.`, { step: 3, ans, ...slips }));
  } else {
    const first = [0, 1].find((i) => (s0 * factors[i][0]) % factors[i][1] === 0) ?? 0;
    const a = factors[first], b = factors[1 - first];
    const mid = show(s0 * a[0], a[1]);
    lines = [`${num(s0)} × ${a[0]}/${a[1]} = ${mid}`, `${mid} × ${b[0]}/${b[1]} = [${num(out)}]`];
    s.push(work('Multiply by the first factor.', { lines: [`${num(s0)} × ${a[0]}/${a[1]} = *${mid}*`] }, `That takes care of the ${changes[first].name}.`, { step: 3, ...slips }));
    s.push(work('Multiply by the other factor.', { lines: [lines[1]] }, `Both changes are used now: ${num(out)} ${want}.`, { step: 3, ans }));
  }
  const news = changes.flatMap((c, i) => [key(`to${i}`, c.toT, 'y'), ', ']);
  const olds = changes.flatMap((c, i) => [key(`from${i}`, c.fromT, 'y'), ', ']);
  return {
    text: seg,
    ...shorten(seg, [...olds, key('start', start.t, 'g'), '. Now ', ...news, key('asked', `how many ${want}`, 'u'), '?']),
    s,
    done: { draw: { lines }, sub: `The answer: ${num(out)} ${want}.` },
    ans,
  };
}

function make(id, p, served, index, text) {
  const run = (o) => walk({ text, served, ans: served.answer, ...o });
  const ch = (name, from, to, dir, unit = name) => ({ name, from, to, dir, fromT: `${from} ${unit}`, toT: `${to} ${unit}` });
  const { s, a1, a2, b1, b2 } = p;
  const two = (start, want, A, B, asked) => run({ start: { v: start.v, t: start.t }, want, changes: [A, B], asked });
  const days = () => ({ v: s, t: `${s} days` });
  switch (id) {
    case 't-easy-bricks': return two({ v: s, t: `${s} bricks` }, 'bricks', ch('workers', a1, a2, 'direct'), ch('hours', b1, b2, 'direct'), 'How many bricks');
    case 't-easy-wall':
    case 't-std-classroom': return two(days(), 'days', ch('men', a1, a2, 'indirect'), ch('hours a day', b1, b2, 'indirect'), id === 't-easy-wall' ? 'How many days' : 'how many days');
    case 't-easy-tractors': return two(days(), 'days', ch('tractors', a1, a2, 'indirect'), { ...ch('hours a day', b1, b2, 'indirect') }, 'How many days');
    case 't-easy-lorries': return two({ v: s, t: `${s} bags` }, 'bags', ch('lorries', a1, a2, 'direct'), ch('trips', b1, b2, 'direct'), 'How many bags');
    case 't-std-boxes': return two(days(), 'days', ch('workers', a1, a2, 'indirect'), ch('boxes', b1, b2, 'direct'), 'How many days');
    case 't-std-chairs': return two({ v: s, t: `${s} chairs` }, 'chairs', ch('carpenters', a1, a2, 'direct'), { ...ch('days', b1, b2, 'direct') }, 'How many chairs');
    case 't-std-printers': return two({ v: s, t: `${s} newspapers` }, 'newspapers', ch('machines', a1, a2, 'direct'), ch('hours', b1, b2, 'direct'), 'How many newspapers');
    case 't-std-water': return two(days(), 'days', ch('households', a1, a2, 'indirect'), ch('litres', b1, b2, 'direct'), 'How many days');
    case 't-exam-rice': {
      const { l1, l2, days1, days2, kg1, partA, store } = p;
      const learners = (dir) => ch('learners', l1, l2, dir);
      if (index === 0) return run({ start: { v: kg1, t: `${kg1} kg` }, want: 'kg of rice', changes: [learners('direct')], asked: 'How many kg of rice' });
      if (index === 1) {
        const from = Number(served.earlier[0].answer);
        return run({ text: `${text} ${BEFORE} ${from}.`, start: { v: from, t: String(from), after: BEFORE }, want: 'kg of rice', changes: [ch('days', days1, days2, 'direct')], asked: 'how many kg of rice' });
      }
      const rice = { name: 'kg of rice', from: kg1, to: store, dir: 'direct', fromT: `${kg1} kg`, toT: `${store} kg` };
      // A store that holds as much rice as before changes nothing.
      return run({ start: { v: days1, t: `${days1} days` }, want: 'days', changes: kg1 === store ? [learners('indirect')] : [learners('indirect'), rice], asked: 'how many days' });
    }
    case 't-exam-boxes':
    case 't-exam-tractors':
    case 't-exam-road': {
      const who = id === 't-exam-tractors' ? 'tractors' : 'workers';
      const boxes = id === 't-exam-boxes';
      const A = ch(who, a1, a2, 'indirect');
      const B = boxes ? ch('boxes', b1, b2, 'direct') : ch('hours a day', b1, b2, 'indirect');
      return run({ start: { v: s, t: `${s} days` }, want: 'days', changes: index === 0 ? [A] : index === 1 ? [B] : [A, B], asked: 'How many days' });
    }
    default: throw new Error(`no recipe for ${id}`);
  }
}

function build({ template, params, part, index, text }) {
  return arrange(make(template.id.split('/')[1], params, part, index, text), part.id);
}

const example = arrange(make('t-easy-bricks', { s: 60, a1: 2, a2: 4, b1: 3, b2: 5 }, { answer: '200', distractors: [] }, 0,
  'Imagine 2 workers make 60 bricks in 3 hours. How many bricks do 4 workers make in 5 hours, each worker going at the same rate?'), 'RATIO-9.01 example');

export default {
  nodeId: 'RATIO-9.01',
  steps: ['List what changes', 'Decide which way each moves', 'Write a factor for each', 'Multiply by the factors'],
  example,
  build,
};
