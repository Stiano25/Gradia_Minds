// "Show me" for RATIO-8.09: one goes up as the other goes down, so find the whole job and share it again.
import { num, segment, tap, check, work, mineFor, arrange, key, shorten } from './lib.js';

// who: what there is a number of (men, taps, km/h). what: the unit of time. job(t): the total with its name.
const KINDS = {
  men: { who: 'men', one: 'man', what: 'days', unit: 'man-days' },
  taps: { who: 'taps', one: 'tap', what: 'hours', unit: 'tap-hours' },
  learners: { who: 'learners', one: 'learner', what: 'days', unit: 'learner-days' },
  pumps: { who: 'pumps', one: 'pump', what: 'hours', unit: 'pump-hours' },
  workers: { who: 'workers', one: 'worker', what: 'days', unit: 'worker-days' },
  machines: { who: 'machines', one: 'machine', what: 'days', unit: 'machine-days' },
  builders: { who: 'builders', one: 'builder', what: 'days', unit: 'builder-days' },
  speed: { who: 'km/h', what: 'hours', unit: 'km', speed: true },
};

const amount = (k, n) => `${num(n)} ${k.who}`;

/* mode 'time': n2 are given, find the time. mode 'crew': the time d2 is given, find how many.
   extra: a join or a break-down that gives n2 first. */
function walk({ text, kind, mode, n1, d1, n2, d2, extra, marks, brief, ans, served }) {
  const k = KINDS[kind];
  const total = n1 * d1;
  const out = mode === 'time' ? total / n2 : total / d2;
  const seg = segment(text, marks);
  const tapLine = {
    n1: ['Tap how many there are at first.', k.speed ? `${num(n1)} km/h is the first speed.` : `${amount(k, n1)} do the job the first time.`],
    d1: ['Tap how long it takes them.', `It takes ${num(d1)} ${k.what} that way.`],
    extra: extra && ['Tap how the number changes.', extra.say],
    asked: ['Tap what the question asks for.', mode === 'time' ? `The time, in ${k.what}, after the change.` : k.speed ? `The speed that takes ${num(d2)} hours.` : `How many ${k.who} finish in ${num(d2)} ${k.what}.`],
  };
  const s = seg.filter((x) => typeof x !== 'string').map((x) => tap(x.k, ...tapLine[x.k], x.k === 'asked' ? { dim: 1 } : {}));
  // Which way the other quantity goes.
  const up = mode === 'time' ? n2 > n1 : d2 < d1;
  let q, opts, right, why;
  if (mode === 'time') {
    q = k.speed ? (up ? 'A faster bus: what about the time?' : 'A slower speed: what about the time?') : `${up ? 'More' : 'Fewer'} ${k.who}: what about the ${k.what}?`;
    if (k.speed) q = up ? 'A higher speed: what about the time?' : 'A lower speed: what about the time?';
    opts = [`Fewer ${k.what}`, `More ${k.what}`];
    right = opts[up ? 0 : 1];
    why = k.speed ? 'Going faster covers the same road in less time.' : `The same job shared ${up ? 'by more' : 'by fewer'} ${k.who}.`;
  } else {
    q = `${up ? 'Less' : 'More'} time: what about the ${k.speed ? 'speed' : k.who}?`;
    opts = k.speed ? ['Faster', 'Slower'] : [`More ${k.who}`, `Fewer ${k.who}`];
    right = opts[up ? 0 : 1];
    why = k.speed ? 'Less time for the same road needs more speed.' : `Finishing ${up ? 'sooner' : 'later'} needs ${up ? 'more' : 'fewer'} ${k.who}.`;
  }
  const flip = mineFor(served, { 1: 'They move opposite ways: one goes up, one goes down.' });
  s.push(check(q, opts, right, why, 'Think it through: the same job, shared differently.', { step: 0 }));
  s.push(work('This is indirect proportion.', { lines: ['one goes up, the other goes down'] }, k.speed ? 'The distance stays the same.' : 'The whole job stays the same size.', { step: 0, ...flip }));
  const other = mode === 'time' ? n2 : d2;
  if (extra?.line) s.push(work(extra.ins, { lines: [extra.line] }, extra.after, { step: 0 }));
  s.push(check(`What is ${num(n1)} × ${num(d1)}?`, [num(total), num(n1 + d1), num(total * 10)], num(total), `${num(total)} ${k.unit}: the whole ${k.speed ? 'road' : 'job'}.`,
    `Multiply the pair you know: ${num(n1)} and ${num(d1)}.`, { step: 1, only: 1, is: `${n1} × ${d1}` }));
  s.push(work(k.speed ? 'Find the distance first.' : 'Find the size of the whole job.', { lines: [`${num(n1)} × ${num(d1)} = *${num(total)}* ${k.unit}`] },
    k.speed ? 'Speed times hours gives the kilometres.' : `That is the work if one ${k.one} did it all.`,
    { step: 1, ...mineFor(served, { 3: 'Adding the difference does not work. Multiply the known pair.' }) }));
  s.push(check(`What is ${num(total)} ÷ ${num(other)}?`, [num(out), num(total / n1), num(out * 10)], num(out), `${num(out)}, because the whole is shared by ${num(other)}.`,
    `Share ${num(total)} by the new number, ${num(other)}.`, { step: 2, only: 1, is: `${total} ÷ ${other}` }));
  s.push(work('Share it using the new number.', { lines: [`${num(total)} ÷ ${num(other)} = [${num(out)}]`] },
    mode === 'time' ? (k.speed ? `That is the time at the new speed.` : `That is how long it takes ${num(n2)} ${k.who}.`) : (k.speed ? 'That is the speed needed.' : `That many ${k.who} finish in time.`),
    { step: 2, ans, ...mineFor(served, {
      2: 'That is the whole job. Now share it out.',
      4: `Divide by the new number, ${num(other)}, not the old one.`,
      5: 'Check where the decimal point goes.',
    }) }));
  const after = mode === 'time' ? [n2, out] : [out, d2];
  s.push(work('Check it moved the opposite way.', { lines: [`${k.who}: ${num(n1)} → ${num(after[0])}`, `${k.what}: ${num(d1)} → ${num(after[1])}`] },
    'One went up and one went down, so it makes sense.', { step: 3 }));
  return {
    text: seg,
    ...shorten(seg, [key('n1', marks.find((m) => m.k === 'n1').t, 'y'), ': ', key('d1', marks.find((m) => m.k === 'd1').t, 'g'), '. Find ', key('asked', brief, 'u'), '.']),
    s,
    done: {
      draw: { lines: [`${num(n1)} × ${num(d1)} = ${num(total)}`, `${num(total)} ÷ ${num(other)} = [${num(out)}]`] },
      sub: mode === 'time' ? `It takes ${num(out)} ${k.what}.` : k.speed ? `The speed needed is ${num(out)} km/h.` : `${num(out)} ${k.who} are needed.`,
    },
    ans,
  };
}

// The house that is already started: take off the work done, then share what is left.
function rest({ text, n1, d1, total, worked, left, crew, ans, served }) {
  const done = n1 * worked;
  const toDo = total - done;
  const seg = segment(text, [
    { k: 'n1', t: `${n1} builders`, m: 'y' },
    { k: 'd1', t: `${d1} days`, m: 'g' },
    { k: 'worked', t: `work for ${worked} days`, m: 'y' },
    { k: 'left', t: `finished in ${left} days`, m: 'g' },
    { k: 'asked', t: 'How many builders are needed', m: 'u' },
  ]);
  const lines = [`${n1} × ${worked} = ${num(done)}`, `${num(total)} − ${num(done)} = ${num(toDo)}`];
  return {
    text: seg,
    ...shorten(seg, [key('n1', `${n1} builders`, 'y'), ', ', key('d1', `${d1} days`, 'g'), '; ', key('worked', `${worked} days`, 'y'), ' done, ', key('left', `${left} days`, 'g'), ' left. Builders?']),
    s: [
      tap('n1', 'Tap how many builders start.', `${n1} builders know the job.`),
      tap('d1', 'Tap how long the whole house takes.', `${d1} days of work for those ${n1} builders.`),
      tap('worked', 'Tap the time already worked.', `${worked} days of building are already done.`),
      tap('left', 'Tap the time that is left.', `The rest must be done in ${left} days.`),
      tap('asked', 'Tap what the question asks for.', 'The builders needed for the work that is left.', { dim: 1 }),
      check('What must come off the whole job first?', ['The work already done', 'The days that are left'], 'The work already done',
        'Yes. Only the unfinished work is shared out.', 'Part of the house is built. Take that work away.', { step: 0 }),
      work('Find the size of the whole job.', { lines: [`${n1} × ${d1} = *${num(total)}* builder-days`] }, 'That is the whole house, counted in builder-days.', { step: 1 }),
      work('Take off the work already done.', { lines }, `${num(toDo)} builder-days of work are left.`,
        { step: 1, ...mineFor(served, { 2: 'Take off the work already done before sharing.', 3: 'Adding the numbers does not find the work left.' }) }),
      check(`What is ${num(toDo)} ÷ ${left}?`, [num(crew), num(toDo / n1), num(crew + left)], num(crew), `${num(crew)} builders can do it.`,
        `Share the work left by the ${left} days.`, { step: 2, only: 1, is: `${toDo} ÷ ${left}` }),
      work('Share it by the days left.', { lines: [`${num(toDo)} ÷ ${left} = [${num(crew)}]`] }, 'That many builders finish on time.', { step: 2, ans }),
      work('Check it makes sense.', { lines: [`${n1} → ${num(crew)} builders`] }, 'Less time is left, so extra builders are needed.', { step: 3 }),
    ],
    done: { draw: { lines: [...lines, `${num(toDo)} ÷ ${left} = [${num(crew)}]`] }, sub: `${num(crew)} builders are needed.` },
    ans,
  };
}

function make(id, p, served, index, text) {
  const { n1, d1, n2, d2 } = p;
  const base = { text, served, ans: served.answer };
  const marks = (kind, n1T, d1T, asked, more = []) => [
    { k: 'n1', t: n1T, m: 'y' }, { k: 'd1', t: d1T, m: 'g' }, ...more, { k: 'asked', t: asked, m: 'u', last: true },
  ];
  const time = (kind, asked, to, o = {}) => walk({ ...base, kind, mode: 'time', n1, d1, n2: to, brief: `the time for ${amount(KINDS[kind], to)}`, marks: marks(kind, `${n1} ${KINDS[kind].who}`, `${d1} ${KINDS[kind].what}`, asked, o.more), ...o });
  const crew = (kind, asked, o = {}) => walk({ ...base, kind, mode: 'crew', n1, d1, d2, brief: `the ${KINDS[kind].who} for ${d2} ${KINDS[kind].what}`, marks: marks(kind, `${n1} ${KINDS[kind].who}`, `${d1} ${KINDS[kind].what}`, asked), ...o });
  switch (id) {
    case 't-easy-men': return time('men', `How long will ${n2} men take`, n2);
    case 't-easy-taps': return time('taps', `How long will ${n2} taps take`, n2);
    case 't-easy-learners': return time('learners', `if it feeds ${n2} learners`, n2);
    case 't-easy-pumps': return crew('pumps', `empty the same tank in ${d2} hours`);
    case 't-std-workers': return time('workers', `How long will ${n2} workers take`, n2);
    case 't-std-machines': return time('machines', `How many days will ${n2} such machines take`, n2);
    case 't-std-crew': return crew('workers', `repair the same road in ${d2} days`);
    case 't-std-join': return time('learners', 'How many days', n2, {
      more: [{ k: 'extra', t: `${p.extra} more learners`, m: 'y' }],
      extra: { say: `${p.extra} extra learners now eat from the same store.`, ins: 'Count the learners now.', line: `${n1} + ${p.extra} = *${n2}*`, after: `Now ${n2} learners eat the food.` },
    });
    case 't-std-speed': return walk({ ...base, kind: 'speed', mode: 'time', n1: p.v1, d1, n2: p.v2, brief: `the time at ${p.v2} km/h`,
      marks: marks('speed', `${p.v1} km/h`, `${d1} hours`, `at a steady speed of ${p.v2} km/h`) });
    case 't-exam-builders':
      if (index === 2) return rest({ ...base, n1, d1, total: p.total, worked: p.worked, left: p.left, crew: p.crew });
      return time('builders', `How long would ${index ? p.n3 : n2} builders take`, index ? p.n3 : n2);
    case 't-exam-pumps':
      if (index === 0) return time('pumps', `How long will ${n2} pumps take`, n2);
      if (index === 1) return crew('pumps', `needed to empty the same tank in ${d2} hours`);
      return time('pumps', 'how long will the remaining pumps take', p.left3, {
        more: [{ k: 'extra', t: `${p.broken} of the ${n1} pumps`, m: 'y' }],
        extra: { say: `${p.broken} of them ${p.broken === 1 ? 'stops' : 'stop'} working.`, ins: 'Count the pumps still working.', line: `${n1} − ${p.broken} = *${p.left3}*`, after: `Now ${p.left3} ${p.left3 === 1 ? 'pump does' : 'pumps do'} the work.` },
      });
    case 't-exam-food':
      if (index === 0) return time('learners', `for ${n2} learners`, n2);
      if (index === 1) return crew('learners', `feed for ${d2} days`);
      return time('learners', 'How many days', p.left3, {
        more: [{ k: 'extra', t: `only ${p.left3} learners`, m: 'y' }],
        extra: { say: `Now just ${p.left3} learners are eating.` },
      });
    case 't-exam-speed': {
      const m = (asked) => marks('speed', `${p.v1} km/h`, `${d1} hours`, asked);
      return index === 0
        ? walk({ ...base, kind: 'speed', mode: 'time', n1: p.v1, d1, n2: p.v2, brief: `the time at ${p.v2} km/h`, marks: m(`at a steady ${p.v2} km/h`) })
        : walk({ ...base, kind: 'speed', mode: 'crew', n1: p.v1, d1, d2, brief: `the speed for ${d2} hours`, marks: m(`complete the same journey in ${d2} hours`) });
    }
    default: throw new Error(`no recipe for ${id}`);
  }
}

function build({ template, params, part, index, text }) {
  return arrange(make(template.id.split('/')[1], params, part, index, text), part.id);
}

const example = arrange(make('t-easy-men', { n1: 3, d1: 8, n2: 6 }, { answer: '4', distractors: [] }, 0,
  'Imagine 3 men can plough a field in 8 days. How long will 6 men take to plough the same field, working at the same rate?'), 'RATIO-8.09 example');

export default {
  nodeId: 'RATIO-8.09',
  steps: ['Decide if it is indirect', 'Multiply for the whole job', 'Divide by the new number', 'Check it moved the other way'],
  example,
  build,
};
