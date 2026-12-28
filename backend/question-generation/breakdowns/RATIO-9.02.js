// "Show me" for RATIO-9.02: find what one worker does in one day, then build up what the question asks.
import { num, segment, tap, check, work, mineFor, arrange, key, shorten } from './lib.js';

const TEAMS = {
  workers: { who: 'workers', one: 'worker', day: 'day', days: 'days' },
  porters: { who: 'porters', one: 'porter', day: 'day', days: 'days' },
  pickers: { who: 'pickers', one: 'picker', day: 'day', days: 'days' },
  pumps: { who: 'pumps', one: 'pump', day: 'hour', days: 'hours' },
  machines: { who: 'machines', one: 'machine', day: 'day', days: 'days' },
  carpenters: { who: 'carpenters', one: 'carpenter', day: 'day', days: 'days' },
  drones: { who: 'drones', one: 'drone', day: 'day', days: 'days' },
};

// Tap screens for the marked phrases, in the order the question reads.
function taps(text, list) {
  const seg = segment(text, list.map(({ k, t, m, after, last }) => ({ k, t, m, after, last })));
  const by = Object.fromEntries(list.map((x) => [x.k, x]));
  const s = seg.filter((x) => typeof x !== 'string').map((x) => tap(x.k, by[x.k].ins, by[x.k].say, x.k === 'asked' ? { dim: 1 } : {}));
  return { seg, s };
}
const mark = (k, t, m, ins, say, extra = {}) => ({ k, t, m, ins, say, ...extra });
const asks = (t, say) => mark('asked', t, 'u', 'Tap what the question asks for.', say, { last: true });
const shortKey = (marks, k) => key(k, marks.find((x) => x.k === k).t, marks.find((x) => x.k === k).m);

// One worker's day: share the job over the days, then over the workers.
function oneDay({ team, n1, j1, d1, things, served, notes = {} }) {
  const k = TEAMS[team];
  const per = j1 / (n1 * d1);
  const all = j1 / d1;
  return [
    check(`What does one ${k.one} do in one ${k.day}?`, [num(per), num(j1 / n1), num(all)], num(per), `${num(per)} ${things}.`,
      `Share the job over the ${k.days}, then over the ${k.who}.`, { step: 0, only: 1, is: `${j1} ÷ (${n1} × ${d1})` }),
    work(`Find one ${k.day} of work first.`, { lines: [`${num(j1)} ÷ ${num(d1)} = ${num(all)}`] }, `All ${num(n1)} ${k.who} together do ${num(all)} ${per1(k.day)}.`, { step: 0 }),
    work(`Now find it for one ${k.one}.`, { lines: [`${num(all)} ÷ ${num(n1)} = *${num(per)}*`] }, `One ${k.one} does ${num(per)} ${things} ${per1(k.day)}.`,
      { step: 0, ...mineFor(served, notes) }),
  ];
}

const per1 = (day) => `${day === 'hour' ? 'an' : 'a'} ${day}`;
const IDEA = () => check('What should you find first?', ['What one does in one day', 'How long one takes to finish'], 'What one does in one day',
  'Yes. From one, you can build any group.', 'Find the work of one, for one day or hour.');

/* rate: days for n2 to do j2.  output: what n2 do in d2 days. */
function group({ text, team, n1, j1, d1, n2, j2, d2, marks, things, served }) {
  const k = TEAMS[team];
  const per = j1 / (n1 * d1);
  const gang = n2 * per;
  const ans = d2 === undefined ? j2 / gang : gang * d2;
  const { seg, s } = taps(text, marks);
  const rate = d2 === undefined;
  s.push(IDEA());
  s.push(...oneDay({ team, n1, j1, d1, things, served, notes: { 2: `Divide by the ${k.days} too, not only the ${k.who}.` } }));
  s.push(check(`What is ${num(n2)} × ${num(per)}?`, [num(gang), num(n2 + per), num(gang * 10)], num(gang), `${num(n2)} ${k.who} do ${num(gang)} ${per1(k.day)}.`,
    `Every one of the ${num(n2)} does ${num(per)}.`, { step: 1, only: 1, is: `${n2} × ${per}` }));
  s.push(work('Find one day for the new group.', { lines: [`${num(n2)} × ${num(per)} = *${num(gang)}*`] }, `The new group does ${num(gang)} ${things} ${per1(k.day)}.`,
    { step: 1, ...mineFor(served, {
      1: `Use all ${num(n2)} of them, not just one ${k.one}.`,
      6: `The group changed too. Start from one ${k.one}'s ${k.day}.`,
    }) }));
  let lines, sub;
  const slips = mineFor(served, {
    3: 'The size of the job changed. Use the new job.',
    4: `That is one ${k.day} of work. Now use it on the job.`,
    5: 'Divide the job by the work of one day.',
  });
  if (rate) {
    s.push(check(`How many lots of ${num(gang)} are in ${num(j2)}?`, [num(ans), num(ans + 1), num(ans * 10)], num(ans), `${num(ans)} ${k.days}.`,
      `Divide ${num(j2)} by the work of one ${k.day}.`, { step: 2, only: 1, is: `${j2} ÷ ${gang}` }));
    lines = [`${num(j2)} ÷ ${num(gang)} = [${num(ans)}]`];
    s.push(work('Divide the new job by that.', { lines }, `It takes ${num(ans)} ${k.days}.`, { step: 2, ans: served.answer, ...slips }));
    s.push(work('Check it builds back the job.', { lines: [`${num(n2)} × ${num(per)} × ${num(ans)} = ${num(j2)}`] }, `That is exactly the job of ${num(j2)}.`, { step: 3 }));
    sub = `It takes ${num(ans)} ${k.days}.`;
  } else {
    s.push(check(`What is ${num(gang)} × ${num(d2)}?`, [num(ans), num(gang + d2), num(per * d2)], num(ans), `${num(ans)} ${things}.`,
      `The group does ${num(gang)} every ${k.day}.`, { step: 2, only: 1, is: `${gang} × ${d2}` }));
    lines = [`${num(gang)} × ${num(d2)} = [${num(ans)}]`];
    s.push(work(`Multiply by the number of ${k.days}.`, { lines }, `That is the work of ${num(d2)} ${k.days}.`, { step: 2, ans: served.answer, ...slips }));
    s.push(work('Check one day again.', { lines: [`${num(ans)} ÷ ${num(d2)} = ${num(gang)}`] }, 'It gives back the work of one day.', { step: 3 }));
    sub = `They print ${num(ans)} books.`;
  }
  return {
    text: seg,
    ...shorten(seg, [shortKey(marks, 'n1'), ', ', shortKey(marks, 'j1'), ', ', shortKey(marks, 'd1'), '. ', shortKey(marks, 'n2'), ...(rate ? [': ', shortKey(marks, 'j2')] : [', ', shortKey(marks, 'd2')]), '. ', key('asked', rate ? `How many ${k.days}` : 'How many books', 'u'), '?']),
    s,
    done: { draw: { lines: [`${num(j1)} ÷ ${num(d1)} ÷ ${num(n1)} = ${num(per)}`, `${num(n2)} × ${num(per)} = ${num(gang)}`, ...lines] }, sub },
    ans: served.answer,
  };
}

function wrap(text, marks, steps, short, lines, sub, served) {
  const { seg, s } = taps(text, marks);
  return { text: seg, ...shorten(seg, short), s: [...s, ...steps], done: { draw: { lines }, sub }, ans: served.answer };
}

// (a) what one does in one day
function perOne({ text, team, n1, j1, d1, things, marks, served }) {
  const k = TEAMS[team];
  const per = j1 / (n1 * d1);
  const steps = [
    ...oneDay({ team, n1, j1, d1, things, served, notes: {
      2: `Divide by the ${k.days} as well.`,
      3: 'That counts workers and days. Share the job instead.',
      4: 'That is the whole job. Share it out.',
    } }),
  ];
  steps.at(-1).ans = served.answer;
  steps.push(work('Check it builds back the job.', { lines: [`${num(per)} × ${num(n1)} × ${num(d1)} = ${num(j1)}`] }, `That is the whole job of ${num(j1)}.`, { step: 3 }));
  return wrap(text, marks, steps, [shortKey(marks, 'n1'), ', ', shortKey(marks, 'j1'), ', ', shortKey(marks, 'd1'), '. ', shortKey(marks, 'asked'), '?'],
    [`${num(j1)} ÷ ${num(d1)} ÷ ${num(n1)} = ${num(per)}`], `One ${k.one} does ${num(per)} a day.`, served);
}

// The job counted in worker-days.
function jobDays({ text, n1, d1, marks, served }) {
  const total = n1 * d1;
  return wrap(text, marks, [
    check('What is one worker-day?', ['One worker working one day', 'One day for all the workers'], 'One worker working one day',
      'Yes. It is one unit of work.', 'It counts the work of a single worker.'),
    check(`What is ${num(n1)} × ${num(d1)}?`, [num(total), num(n1 + d1), num(total * 10)], num(total), `${num(total)} worker-days.`,
      `Each of the ${num(n1)} works ${num(d1)} days.`, { step: 0, only: 1, is: `${n1} × ${d1}` }),
    work('Multiply workers by days.', { lines: [`${num(n1)} × ${num(d1)} = [${num(total)}]`] }, `The whole job is ${num(total)} worker-days.`,
      { step: 0, ans: served.answer, ...mineFor(served, { 2: 'Multiply the workers by the days. Do not add.', 4: 'That is only the days. Count every worker.' }) }),
    work('Check it shares back.', { lines: [`${num(total)} ÷ ${num(n1)} = ${num(d1)}`] }, `Each worker does ${num(d1)} days, as the question said.`, { step: 3 }),
  ], [shortKey(marks, 'n1'), ', ', shortKey(marks, 'd1'), '. ', shortKey(marks, 'asked'), '?'], [`${num(n1)} × ${num(d1)} = [${num(total)}]`], `The job is ${num(total)} worker-days.`, served);
}

// (b) some work is done and some workers leave.
function restDays({ text, n1, d1, total, per, worked, gone, crew, left, things, marks, served }) {
  const done = n1 * worked * per;
  const gang = crew * per;
  const days = left / gang;
  const road = per !== 1;
  const whole = road ? [] : [work('Find the size of the whole job.', { lines: [`${num(n1)} × ${num(d1)} = ${num(total)}`] }, `The whole job is ${num(total)} worker-days.`, { step: 0 })];
  const doneLines = road
    ? [`${num(total)} ÷ ${num(d1)} ÷ ${num(n1)} = ${num(per)}`]
    : null;
  const spent = road ? `${num(n1)} × ${num(worked)} × ${num(per)} = ${num(done)}` : `${num(n1)} × ${num(worked)} = ${num(done)}`;
  const steps = [
    check('What should you take off first?', ['The work already done', 'The number of days gone'], 'The work already done',
      'Yes. Only unfinished work is left to share.', 'Days and work differ. Take off the work done.'),
    ...whole,
    ...(road ? [work('Find one worker in one day.', { lines: doneLines }, `One worker does ${num(per)} ${things} a day.`, { step: 0 })] : []),
    work('Find the work already done.', { lines: [spent] }, `All ${num(n1)} workers did that before anyone left.`, { step: 1 }),
    work('Take it off the whole job.', { lines: [`${num(total)} − ${num(done)} = *${num(left)}*`] }, `${num(left)} ${things} are still to do.`,
      { step: 1, ...mineFor(served, { 2: 'Take off the work already done first.' }) }),
    work('Count the workers who stay.', { lines: [`${num(n1)} − ${num(gone)} = *${num(crew)}*`] }, `Only ${num(crew)} workers are left.`, { step: 2 }),
    ...(road ? [work('Find one day for those workers.', { lines: [`${num(crew)} × ${num(per)} = ${num(gang)}`] }, `Together they do ${num(gang)} ${things} a day.`, { step: 2 })] : []),
    check(`What is ${num(left)} ÷ ${num(gang)}?`, [num(days), num(days + 1), num(days * 10)], num(days), `${num(days)} more days.`,
      'Share the work left by one day of the crew.', { step: 2, only: 1, is: `${left} ÷ ${gang}` }),
    work('Share out the work that is left.', { lines: [`${num(left)} ÷ ${num(gang)} = [${num(days)}]`] }, `They need ${num(days)} more days.`,
      { step: 2, ans: served.answer, ...mineFor(served, { 3: `Use the ${num(crew)} workers who stay.`, 4: 'That is the work left. Now share it out.' }) }),
    work('Check it builds back.', { lines: [`${num(gang)} × ${num(days)} = ${num(left)}`] }, 'That is exactly the work that was left.', { step: 3 }),
  ];
  return wrap(text, marks, steps,
    [shortKey(marks, 'n1'), ', ', shortKey(marks, 'd1'), '. After ', shortKey(marks, 'worked'), ', ', shortKey(marks, 'gone'), ' leave. ', key('asked', 'More days', 'u'), '?'],
    [spent, `${num(total)} − ${num(done)} = ${num(left)}`, `${num(left)} ÷ ${num(gang)} = [${num(days)}]`], `They need ${num(days)} more days.`, served);
}

// (c) how many for a deadline. per === undefined: the job is counted in worker-days.
function need({ text, team, n1, d1, job, per, want, things, marks, served }) {
  const k = TEAMS[team];
  const each = per === undefined ? want : per * want;
  const total = per === undefined ? n1 * d1 : job;
  const crew = total / each;
  const first = per === undefined
    ? [work('Find the size of the whole job.', { lines: [`${num(n1)} × ${num(d1)} = ${num(total)}`] }, `The whole job is ${num(total)} worker-days.`, { step: 0 })]
    : [
      work(`Find one ${k.one} in one day.`, { lines: [`${num(job)} ÷ ${num(d1)} ÷ ${num(n1)} = ${num(per)}`] }, `One ${k.one} does ${num(per)} ${things} a day.`, { step: 0 }),
      work(`Find one ${k.one} by the deadline.`, { lines: [`${num(per)} × ${num(want)} = ${num(each)}`] }, `In ${num(want)} days, one does ${num(each)} ${things}.`,
        { step: 1 }),
    ];
  const steps = [
    check('A shorter time needs what?', [`Extra ${k.who}`, `Fewer ${k.who}`].map((x) => (want < d1 ? x : x)), want < d1 ? `Extra ${k.who}` : `Fewer ${k.who}`,
      `Yes: the same job in ${want < d1 ? 'less' : 'more'} time.`, 'The job is the same. Only the time changes.'),
    ...first,
    check(`What is ${num(total)} ÷ ${num(each)}?`, [num(crew), num(crew + 1), num(crew * 10)], num(crew), `${num(crew)} ${k.who}.`,
      `Share the whole job by ${num(each)}.`, { step: 2, only: 1, is: `${total} ÷ ${each}` }),
    work('Share the whole job out.', { lines: [`${num(total)} ÷ ${num(each)} = [${num(crew)}]`] }, `${num(crew)} ${k.who} can finish in time.`,
      { step: 2, ans: served.answer, ...mineFor(served, per === undefined
        ? { 2: 'Divide the job by the days. Do not multiply.', 4: 'That is the whole job. Share it over the days.' }
        : { 1: 'That is one on their own. Divide the job by it.', 4: 'That is for one day each. Use the deadline too.' }) }),
    work('Check it builds back.', { lines: [`${num(crew)} × ${num(each)} = ${num(total)}`] }, 'That is the whole job again.', { step: 3 }),
  ];
  steps[0].ins = want < d1 ? 'A shorter time needs what?' : 'A longer time needs what?';
  return wrap(text, marks, steps,
    [shortKey(marks, 'job'), ' in ', shortKey(marks, 'want'), '. ', shortKey(marks, 'asked'), '?'],
    per === undefined ? [`${num(n1)} × ${num(d1)} = ${num(total)}`, `${num(total)} ÷ ${num(want)} = [${num(crew)}]`] : [`${num(per)} × ${num(want)} = ${num(each)}`, `${num(total)} ÷ ${num(each)} = [${num(crew)}]`],
    `${num(crew)} ${k.who} are needed.`, served);
}

const M = {
  n1: (t) => mark('n1', t, 'y', 'Tap how many do the job.', `${t} is the group that did it.`),
  j1: (t) => mark('j1', t, 'g', 'Tap the job they do.', `${t} is what that group gets done.`),
  d1: (t) => mark('d1', t, 'y', 'Tap how long they take.', `${t} is the time for that job.`),
  n2: (t) => mark('n2', t, 'y', 'Tap the new group.', `${t} is the group to work out now.`, { last: true }),
  j2: (t) => mark('j2', t, 'g', 'Tap the new job.', `${t} is what the new group must do.`, { last: true }),
  d2: (t) => mark('d2', t, 'y', 'Tap the new time.', `${t} is how long the new group works.`, { last: true }),
};

function make(id, p, served, index, text) {
  const { n1, d1, j1, n2, j2, per, want } = p;
  const base = { text, served, n1, d1 };
  const rate = (team, who, unit, things, unit2 = unit, asked) => {
    const k = TEAMS[team];
    const ask = asked ?? `How many ${k.days}`;
    return group({ ...base, team, j1, n2, j2, things,
      marks: [M.n1(`${n1} ${who}`), M.j1(`${j1} ${unit}`), M.d1(`${d1} ${k.days}`), M.n2(`${n2} ${who === 'tea pickers' ? 'pickers' : who}`), M.j2(`${j2} ${unit2}`), asks(ask, `The ${k.days} the new group needs.`)] });
  };
  switch (id) {
    case 't-easy-pipe': return rate('workers', 'workers', 'm of pipe', 'metres');
    case 't-easy-trees': return rate('workers', 'workers', 'trees', 'trees');
    case 't-easy-weeding': return rate('workers', 'workers', 'm²', 'm²');
    case 't-easy-pumps': return rate('pumps', 'pumps', 'litres', 'litres');
    case 't-std-trench': return rate('workers', 'workers', 'm of trench', 'metres', 'm of trench', 'how many days');
    case 't-std-fence': return rate('workers', 'workers', 'm of fence', 'metres');
    case 't-std-tea': return rate('pickers', 'tea pickers', 'kg of tea', 'kg');
    case 't-std-cement': return rate('porters', 'porters', 'bags', 'bags', 'bags');
    case 't-std-printers': return group({ ...base, team: 'machines', j1, n2, d2: p.d2, things: 'books',
      marks: [M.n1(`${n1} machines`), M.j1(`${j1} exercise books`), M.d1(`${d1} days`), M.n2(`${n2} machines`), M.d2(`${p.d2} days`), asks('how many books', 'The books the new group prints.')] });
    case 't-exam-harvest': {
      const who = M.n1(`${n1} workers`), time = M.d1(`${d1} days`);
      if (index === 0) return jobDays({ ...base, marks: [who, time, asks('How many worker-days', 'The job counted as work by single workers.')] });
      if (index === 1) return restDays({ ...base, total: p.total, per: 1, worked: p.worked, gone: p.gone, crew: p.crew, left: p.left, things: 'worker-days',
        marks: [who, time, mark('worked', `${p.worked} days`, 'y', 'Tap the days already worked.', `All of them work ${p.worked} days first.`, { after: '(b)' }),
          mark('gone', `${p.gone} of the workers`, 'y', 'Tap who leaves.', `${p.gone} go to another farm.`), asks('How many more days', 'The extra days the smaller crew needs.')] });
      return need({ ...base, team: 'workers', want, marks: [who, time,
        mark('job', 'the whole job', 'g', 'Tap what must be finished.', 'The same job as before.', { after: '(c)' }),
        mark('want', `${want} days`, 'y', 'Tap the new time.', `It must be done in ${want} days.`, { after: '(c)' }),
        asks('How many workers', 'The workers needed from the start.')] });
    }
    case 't-exam-road': {
      const who = M.n1(`${n1} workers`), job = M.j1(`${j1} m of road`), time = M.d1(`${d1} days`);
      if (index === 0) return perOne({ ...base, team: 'workers', j1, things: 'metres', marks: [who, job, time, asks('How many metres of road', 'The metres for one worker, one day.')] });
      if (index === 1) return restDays({ ...base, total: j1, per, worked: p.worked, gone: p.gone, crew: p.crew, left: p.left, things: 'metres',
        marks: [who, job, time, mark('worked', `${p.worked} days`, 'y', 'Tap the days already worked.', `All of them work ${p.worked} days first.`, { after: '(b)' }),
          mark('gone', `${p.gone} of the workers`, 'y', 'Tap who leaves.', `${p.gone} move to another site.`), asks('How many more days', 'The extra days those who stay need.')] });
      return need({ ...base, team: 'workers', job: j1, per, want, things: 'metres', marks: [who, { ...job, k: 'job' }, time,
        mark('want', `${want} days`, 'y', 'Tap the new time.', `It must be done in ${want} days.`, { after: '(c)' }),
        asks('How many workers', 'The workers needed from the start.')] });
    }
    case 't-exam-machines':
    case 't-exam-drones': {
      const desks = id === 't-exam-machines';
      const team = desks ? 'carpenters' : 'drones';
      const unit = desks ? 'desks' : 'seedlings';
      const who = M.n1(`${n1} ${team}`), job = M.j1(`${j1} ${unit}`), time = M.d1(`${d1} days`);
      if (index === 0) return perOne({ ...base, team, j1, things: unit, marks: [who, job, time, asks(`How many ${unit} does one ${desks ? 'carpenter' : 'drone'}`, `The ${unit} for just one, in one day.`)] });
      if (index === 1) return rate(team, team, unit, unit);
      return need({ ...base, team, job: j1, per, want, things: unit, marks: [who, time,
        mark('job', `${j1} ${unit}`, 'g', 'Tap the job to be done.', `All ${j1} ${unit}.`, { after: '(c)' }),
        mark('want', `${want} days`, 'y', 'Tap the new time.', `It must be done in ${want} days.`, { after: '(c)' }),
        asks(`How many ${team}`, `The ${team} needed to finish in time.`)] });
    }
    default: throw new Error(`no recipe for ${id}`);
  }
}

function build({ template, params, part, index, text }) {
  return arrange(make(template.id.split('/')[1], params, part, index, text), part.id);
}

const example = arrange(make('t-easy-trees', { n1: 3, d1: 4, j1: 60, n2: 5, j2: 50 }, { answer: '2', distractors: [] }, 0,
  '3 workers plant 60 trees in 4 days. How many days do 5 workers need to plant 50 trees, each planting at the same rate?'), 'RATIO-9.02 example');

export default {
  nodeId: 'RATIO-9.02',
  steps: ['Find one worker for one day', 'Work out what a group does', 'Work out what is asked', 'Check it builds back'],
  example,
  build,
};
