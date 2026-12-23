// "Show me" for RATIO-9.03: each time becomes a share of the job in one hour or day; combine the shares, then flip.
import { num, gcd, lcm, fracTxt, segment, tap, check, work, mineFor, arrange, key, shorten } from './lib.js';

const cap = (t) => t[0].toUpperCase() + t.slice(1);
const low = (n, d) => { const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };

/* times: [{ t, sign, T, say, after, unused }] in the order the question states them.
   goal: 'share' (in one unit), 'time' (whole job), 'left' (after `after` units), 'half'. */
function walk({ text, times, goal, unit, units, job, asked, brief, askSay, extra, done: doneSub, idea, served }) {
  const marks = [
    ...times.map((x, i) => ({ k: `t${i}`, t: x.words ?? `${x.t} ${units}`, m: x.sign < 0 ? 'y' : 'g', after: x.after ?? times.slice(0, i).map((y) => y.words ?? `${y.t} ${units}`) })),
    ...(extra ? [{ k: 'extra', t: extra.t, m: 'y', after: extra.after }] : []),
    { k: 'asked', t: asked, m: 'u', last: true },
  ];
  const seg = segment(text, marks);
  let seen = 0;
  const taps = seg.filter((x) => typeof x !== 'string').map((x) => {
    if (x.k === 'asked') return tap('asked', 'Tap what the question asks for.', askSay, { dim: 1 });
    if (x.k === 'extra') return tap('extra', extra.ins, extra.say);
    const i = Number(x.k.slice(1));
    return tap(x.k, seen++ ? 'Tap the next time.' : 'Tap the first time.', times[i].say);
  });
  const used = times.filter((x) => !x.unused);
  const L = used.reduce((l, x) => lcm(l, x.t), 1);
  const tops = used.map((x) => L / x.t);
  const total = used.reduce((t, x, i) => t + x.sign * tops[i], 0);
  const R = low(total, L);
  const rTxt = fracTxt(R);
  const T = R.d / R.n;
  const signs = (xs) => xs.map((x, i) => (i ? `${used[i].sign < 0 ? '−' : '+'} ${x}` : x)).join(' ');
  const sum = signs(tops.map((x) => `${x}/${L}`));
  const ans = served.answer;
  const s = [...taps];

  // Step 1: a time becomes a share of the job.
  const first = used[0].t;
  s.push(check(`Done in ${first} ${units}. What share each ${unit}?`, [`1/${first}`, `1/${first + 1}`, `${first}/1`], `1/${first}`,
    `1/${first}: one of ${first} equal shares.`, `The job is cut into ${first} equal shares.`, { step: 0, only: 1, is: `1 ÷ ${first}` }));
  s.push(work(`Write each time as a share.`, { lines: used.map((x) => `1 ÷ ${x.t} = *1/${x.t}*`) }, `Each one is the share of the ${job} for one ${unit}.`,
    { step: 0, ...mineFor(served, { 1: `Do not use the times directly. Use the share for one ${unit}.` }) }));
  // Step 2: combine the shares.
  if (idea) s.push(check(idea.q, idea.o, idea.o[0], idea.ok, idea.no, { step: 1 }));
  const f = used.find((x) => x.t !== L);
  if (f) {
    const right = `${L / f.t}/${L}`;
    s.push(check(`What is 1/${f.t} with bottom ${L}?`, [...new Set([right, `1/${L}`, `${L / f.t + 1}/${L}`])], right,
      `${right}. Top and bottom were multiplied alike.`, 'Whatever the bottom was multiplied by, do to the top.',
      { step: 1, only: 1, is: `1/${f.t}`, draw: { lines: [`1/${f.t} = ?`] } }));
  }
  s.push(work(f ? 'Give the shares the same bottom.' : 'The bottoms already match.', { lines: used.map((x, i) => (x.t === L ? `1/${L} stays the same` : `1/${x.t} = ${tops[i]}/${L}`)) },
    'Same size pieces, so they can be combined.', { step: 1, ...mineFor(served, { 4: 'That is just the shared bottom. Now use the tops.' }) }));
  const out = `${total}/${L}`;
  // Two short lines rather than one that wraps in the middle.
  const chain = [`${sum} = ${out}`, ...(out === rTxt ? [] : [`${out} = ${rTxt}`])];
  const isShare = goal === 'share';
  s.push(check(`What is ${sum}?`, [...new Set([out, `${total}/${2 * L}`, `${total + 1}/${L}`])], out, `${out}: the tops combine, the bottom stays.`,
    'Keep the bottom. Work with the tops only.', { step: 1, only: 1, is: sum }));
  s.push(work(used.some((x) => x.sign < 0) ? 'Take the shares away.' : 'Add the shares.', { lines: isShare ? [...chain.slice(0, -1), chain.at(-1).replace(/= ([^=]*)$/, '= [$1]')] : chain },
    `That is ${rTxt} of the ${job} each ${unit}.`, { step: 1, ...(isShare ? { ans } : {}), ...mineFor(served, { 2: 'Do not add the bottoms. Make them match, then add tops.' }) }));
  let lines = chain, sub;
  if (isShare) {
    s.push(work('Keep it as a share.', { lines: [`${rTxt} of the ${job}`] }, `The question asks for a share, not a time.`,
      { step: 2, ...mineFor(served, { 3: 'No time is asked here. Keep the share of one.' }) }));
    s.push(work('Check it makes sense.', { lines: [`${rTxt} is less than 1 whole ${job}`] }, `One ${unit} is not enough to finish.`, { step: 3 }));
    sub = `${rTxt} of the ${job} in one ${unit}.`;
  } else if (goal === 'left') {
    const k = extra.k;
    const did = low(k * R.n, R.d);
    const left = low(did.d - did.n, did.d);
    s.push(check(`What is ${k} × ${rTxt}?`, [...new Set([fracTxt(did), `${R.n}/${k * R.d}`, `${k + 1}/${R.d}`])], fracTxt(did), `${fracTxt(did)} of the ${job} is done.`,
      `There are ${k} ${units}, each doing ${rTxt}.`, { step: 2, only: 1, is: `${k} × ${rTxt}` }));
    s.push(work(`Find the share done in ${k} ${units}.`, { lines: [`${k} × ${rTxt} = *${fracTxt(did)}*`] }, `That much of the ${job} is finished.`, { step: 2 }));
    s.push(work('Take it from the whole job.', { lines: [`1 − ${fracTxt(did)} = [${fracTxt(left)}]`] }, 'The whole job counts as 1.',
      { step: 2, ans, ...mineFor(served, { 3: 'That is the share done. Take it from the whole.', 5: 'Give the whole fraction, not only the top number.' }) }));
    s.push(work('Check the two shares.', { lines: [`${fracTxt(did)} + ${fracTxt(left)} = 1`] }, 'Done and left make the whole job.', { step: 3 }));
    lines = [...chain, `${k} × ${rTxt} = ${fracTxt(did)}`, `1 − ${fracTxt(did)} = [${fracTxt(left)}]`];
    sub = `${fracTxt(left)} of the ${job} is still left.`;
  } else {
    s.push(check(`How many ${units} for the whole ${job}?`, [...new Set([num(T), num(T + 1), num(L === T ? T * 2 : L)])], num(T), `${num(T)}: each ${unit} does ${rTxt}.`,
      `Count how many lots of ${rTxt} make 1 whole.`, { step: 2, only: 1, is: `1 ÷ ${rTxt}`, draw: { lines: [`${rTxt} each ${unit}`] } }));
    const half = goal === 'half';
    s.push(work('Turn the share into a time.', { lines: [`1 ÷ ${rTxt} = ${half ? `*${num(T)}*` : `[${num(T)}]`}`] }, `${rTxt} each ${unit}, so ${num(T)} ${units} finish it.`,
      { step: 2, ...(half ? {} : { ans }), ...mineFor(served, {
        3: half ? `That is for the whole ${job}. Only half is needed.` : `That is the share each ${unit}. Now find the time.`,
        5: 'The top number is not the time. Divide 1 by the share.',
      }) }));
    lines = [...chain, `1 ÷ ${rTxt} = [${num(T)}]`];
    if (half) {
      const h = T / 2;
      s.push(check('How many halves make a whole?', ['1', '2', '4'], '2', 'Two halves make one whole.', 'Cut one thing into halves and count them.', { step: 2, is: '1 + 1' }));
      s.push(work(`Half the ${job} takes half the time.`, { lines: [`${num(T)} ÷ 2 = [${num(h)}]`] }, `So half the ${job} needs ${num(h)} ${h === 1 ? unit : units}.`, { step: 2, ans }));
      s.push(work('Check it makes sense.', { lines: [`half: ${num(h)}, whole: ${num(T)}`] }, 'A smaller wall takes less time.', { step: 3 }));
      lines = [`1 ÷ ${rTxt} = ${num(T)}`, `${num(T)} ÷ 2 = [${num(h)}]`];
      sub = `Half the ${job} takes ${num(h)} ${h === 1 ? unit : units}.`;
    } else {
      const slower = used.some((x) => x.sign < 0);
      const best = Math.min(...used.filter((x) => x.sign > 0).map((x) => x.t));
      const alone = doneSub?.alone;
      s.push(work('Check it makes sense.', { lines: [alone ? `alone: ${num(T)}, together: ${first}` : `${num(T)} and ${num(best)} ${units}`] },
        alone ? 'One alone is slower than the two together.' : slower ? 'Water leaking out makes it slower than filling alone.' : 'Helping each other is quicker than the quickest alone.', { step: 3 }));
      sub = doneSub?.say?.(num(T)) ?? `It takes ${num(T)} ${units}.`;
    }
  }
  return {
    text: seg,
    ...shorten(seg, [...times.flatMap((x, i) => [key(`t${i}`, x.words ?? `${x.t} ${units}`, x.sign < 0 ? 'y' : 'g'), i < times.length - 1 ? ', ' : '. ']),
      ...(extra ? [key('extra', extra.t, 'y'), '. '] : []), key('asked', brief, 'u'), '?']),
    s,
    done: { draw: { lines }, sub },
    ans,
  };
}

const ORD = ['first', 'second', 'third'];
function make(id, p, served, index, text) {
  const { a, b, T, p1, p2, ts } = p;
  const base = { text, served };
  const time = (t, who, units, o = {}) => ({ t, sign: 1, say: `${who} needs ${t} ${units} alone.`, ...o });
  const hours = { unit: 'hour', units: 'hours' }, days = { unit: 'day', units: 'days' };
  const both = (x, names, u) => x.map((t, i) => time(t, names[i], u.units));
  const share = (job, u, o) => walk({ ...base, ...u, job, goal: 'share', ...o });
  const whole = (job, u, o) => walk({ ...base, ...u, job, goal: 'time', ...o });
  switch (id) {
    case 't-easy-two-taps': return whole('tank', hours, { times: both([a, b], ['The first tap', 'The second tap'], hours), asked: 'How many hours', brief: 'Hours together', askSay: 'The time with both taps open.' });
    case 't-easy-two-painters': return whole('wall', hours, { times: both([a, b], [p1, p2], hours), asked: 'How many hours do they take', brief: 'Hours together', askSay: 'The time when they paint together.' });
    case 't-easy-same-time': return whole('plot', days, { times: both([a, a], [p1, p2], days), asked: 'How many days do they take', brief: 'Days together', askSay: 'The time when they dig together.' });
    case 't-easy-drain': return whole('tank', hours, {
      times: [time(a, 'The tap', 'hours'), { t: b, sign: -1, say: `The leak empties a full tank in ${b} hours.` }], asked: 'How many hours does the tank take to fill', brief: 'Hours to fill', askSay: 'The time to fill while it leaks.',
      idea: { q: 'The leak lets water out. So what?', o: ['Take its share away', 'Add its share too'], ok: 'Yes. It undoes part of the filling.', no: 'The leak works against the tap.' },
    });
    case 't-std-three-pipes': return whole('tank', hours, { times: both(ts, ['The first pipe', 'The second pipe', 'The third pipe'], hours), asked: 'How many hours does it take', brief: 'Hours to fill', askSay: 'The time with all three pipes open.' });
    case 't-std-share-one-hour': return share('tank', hours, { times: both([a, b], ['Tap A', 'Tap B'], hours), asked: 'What fraction of the tank', brief: 'Share in one hour', askSay: 'The share of the tank in one hour.' });
    case 't-std-other-alone': return whole('wall', days, {
      times: [{ t: T, sign: 1, words: `${T} days`, after: [`${a} days`], say: `Both together need ${T} days.` }, { t: a, sign: -1, words: `${a} days`, after: [], say: `${p1} needs ${a} days alone.` }]
        .sort((x, y) => y.sign - x.sign),
      asked: `How many days would ${p2} need`, brief: `${p2}'s days alone`, askSay: `The time for ${p2} working alone.`,
      idea: { q: `How do you get ${p2}'s share alone?`, o: [`Take ${p1}'s share from both`, 'Add the two shares'], ok: `Yes. Both, less ${p1}, leaves ${p2}.`, no: 'Adding would make more than the two of them.' },
      done: { alone: true, say: (v) => `${p2} would need ${v} days alone.` },
    });
    case 't-std-farm-together': return whole('shamba', days, { times: both([a, b], [p1, p2], days), asked: 'How many days do they take', brief: 'Days together', askSay: 'The time when they weed together.' });
    case 't-std-printers': return whole('book', hours, { times: both([a, b], ['The old printer', 'The new printer'], hours), asked: 'How many hours does it take', brief: 'Hours together', askSay: 'The time with both printers copying.' });
    case 't-exam-taps': {
      const taps = both([a, b], ['Tap A', 'Tap B'], hours);
      if (index === 0) return share('tank', hours, { times: taps, asked: 'What fraction of the tank', brief: 'Share in one hour', askSay: 'The share of the tank in one hour.' });
      if (index === 1) return whole('tank', hours, { times: taps, asked: 'How many hours', brief: 'Hours together', askSay: 'The time with both taps open.' });
      const c = 2 * T;
      return whole('tank', hours, {
        times: [...taps, { t: c, sign: -1, say: `The drain empties a full tank in ${c} hours.`, after: '(c)' }], asked: 'How many hours does the tank take to fill', brief: 'Hours to fill', askSay: 'The time to fill with the drain open.',
        idea: { q: 'The drain lets water out. So what?', o: ['Take its share away', 'Add its share too'], ok: 'Yes. It undoes part of the filling.', no: 'The drain works against the taps.' },
      });
    }
    case 't-exam-farm': {
      const two = both([a, b], [p1, p2], days);
      if (index === 0) return share('shamba', days, { times: two, asked: 'what fraction of the shamba', brief: 'Share in one day', askSay: 'The share of the shamba in one day.' });
      if (index === 1) return whole('shamba', days, { times: two, asked: 'How many days', brief: 'Days together', askSay: 'The time for the whole shamba together.' });
      return walk({ ...base, ...days, job: 'shamba', goal: 'left', times: two, asked: 'What fraction of the shamba is still to be dug', brief: 'Share left', askSay: 'The share not yet dug.',
        extra: { k: 2, t: 'for 2 days', after: '(c)', ins: 'Tap how long they work.', say: 'They stop after that, with work left.' } });
    }
    case 't-exam-three-weavers': {
      const names = ['The first weaver', 'The second weaver', 'The third weaver'];
      const all = both(ts, names, days);
      if (index === 0) return share('mat', days, { times: all, asked: 'what fraction of a mat', brief: 'Share in one day', askSay: 'The share of one mat in one day.' });
      if (index === 1) return whole('mat', days, { times: all, asked: 'How many days do all three need', brief: 'Days for all three', askSay: 'The time for all three together.' });
      // The first of the three whose leaving gives a whole number of days, as the question was built.
      const out = ts.findIndex((_, i) => {
        const two = ts.filter((__, j) => j !== i);
        const t = (two[0] * two[1]) / (two[0] + two[1]);
        return Number.isInteger(t) && t >= 2;
      });
      return whole('mat', days, { times: all.map((x, i) => (i === out ? { ...x, unused: true } : x)), asked: 'How many days do those two need', brief: 'Days for the other two', askSay: 'The time for the two still working.',
        extra: { t: `${ts[out]} days falls sick`, after: '(c)', ins: 'Tap who stops working.', say: `The ${ORD[out]} weaver is out. Use the other two.` } });
    }
    case 't-exam-robots': {
      const all = both(ts, ['The first robot', 'The second robot', 'The third robot'], hours);
      if (index === 0) return share('wall', hours, { times: all, asked: 'what fraction of the wall', brief: 'Share in one hour', askSay: 'The share of the wall in one hour.' });
      if (index === 1) return whole('wall', hours, { times: all, asked: 'How many hours', brief: 'Hours for all three', askSay: 'The time for the whole wall.' });
      return walk({ ...base, ...hours, job: 'wall', goal: 'half', times: all, asked: 'How many hours', brief: 'Hours for half a wall', askSay: 'The time for the smaller wall.',
        extra: { t: 'half the usual size', after: '(c)', ins: 'Tap how big the wall is.', say: 'This wall is smaller: half as much work.' } });
    }
    default: throw new Error(`no recipe for ${id}`);
  }
}

function build({ template, params, part, index, text }) {
  return arrange(make(template.id.split('RATIO-9.03-')[1], params, part, index, text), part.id);
}

const example = arrange(make('t-easy-two-taps', { a: 3, b: 6 }, { answer: '2', distractors: [] }, 0,
  'One tap fills a water tank in 3 hours. A second tap fills the same tank in 6 hours. Both taps are turned on at the same time. How many hours does the tank take to fill?'), 'RATIO-9.03 example');

export default {
  nodeId: 'RATIO-9.03',
  steps: ['Turn each time into a share', 'Combine the shares', 'Turn the share into what is asked', 'Check it makes sense'],
  example,
  build,
};
