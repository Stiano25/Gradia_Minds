// "Show me" for RATIO-8.02: a ratio compares part with part, a fraction compares part with the whole.
import { num, gcd, parts, fracTxt, reduce, segment, tap, check, work, mineFor, arrange, key, shorten, tidy } from './lib.js';

const COLOURS = ['g', 'y', 'w'];
const sum = (xs) => xs.reduce((t, x) => t + x, 0);
const andList = (xs) => (xs.length < 3 ? xs.join(' and ') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);
const prime = (n) => { for (let p = 2; p < n; p++) if (n % p === 0) return p; return n; };

/* ---------- ratio to fraction ---------- */
function toFraction({ text, rs, groups, short, whole, pick, asked, not, served }) {
  const t = sum(rs);
  const p = not ? t - rs[pick] : rs[pick];
  const who = not ? `not ${short[pick]}` : short[pick];
  const res = { n: p, d: t };
  const final = fracTxt(reduce(res));
  const raw = `${p}/${t}`;
  const colon = rs.join(' : ');
  const seg = segment(text, [{ k: 'ratio', t: colon, m: 'y' }, { k: 'asked', t: asked, m: 'u', last: true }]);
  const bars = (cap, lit) => ({ bars: rs.map((n, i) => ({ n, c: COLOURS[i], who: short[i], ...(lit === i ? { lit: 1 } : {}) })), ...(cap ? { cap } : {}) });
  const lit = not ? undefined : pick;
  const mine = mineFor(served, {
    1: `That compares group with group. The bottom is all ${t} parts.`,
    2: not ? `Those are the ${short[pick]} ones. You want all the others.` : `That is the wrong group. The question asks about ${short[pick]}.`,
    4: 'The whole goes on the bottom and the part on top.',
  });
  const s = [
    tap('ratio', 'Tap the ratio.', `${andList(rs.map((n, i) => `${parts(n)} ${short[i]}`))}.`),
    tap('asked', 'Tap what the question asks for.', not ? `Every part that is not ${short[pick]}.` : `Only the ${short[pick]} ones, out of the whole.`, { dim: 1 }),
    check('A fraction of the group compares with what?', ['All the parts together', 'One other part only'], 'All the parts together',
      'Yes. The bottom of a fraction is the whole.', 'A ratio compares part with part. A fraction uses the whole.'),
    check('How many parts are there in all?', [...new Set([String(rs[0]), String(t), String(rs.at(-1))])], String(t),
      `${t} parts in all.`, 'Put all the parts together.', { step: 0, only: 1, is: rs.join(' + '), draw: bars() }),
    work('Add the ratio numbers.', bars(`${rs.join(' + ')} = *${t} parts*`), `All together that is ${t} equal parts.`,
      { step: 0, ...mineFor(served, { 3: 'Add all the parts first. That makes the bottom.' }) }),
    check(`How many parts are ${who}?`, [...new Set([String(p), String(not ? rs[pick] : rs[(pick + 1) % rs.length]), String(t)])], String(p),
      `${parts(p)} ${p === 1 ? 'is' : 'are'} ${who}.`, not ? `Take the ${short[pick]} parts away from all the parts.` : 'Find that name in the ratio.',
      { step: 1, only: 1, is: not ? `${t} − ${rs[pick]}` : String(p), draw: bars() }),
  ];
  if (not) s.push(work(`Take away the ${short[pick]} parts.`, { lines: [`${t} − ${rs[pick]} = *${p}*`] }, `${parts(p)} ${p === 1 ? 'is' : 'are'} left over.`, { step: 1 }));
  if (raw === final) {
    s.push(work('Put the part over the whole.', { lines: [`${p} ÷ ${t} = *${raw}*`] }, `${p} on top, the whole ${t} below.`, { step: 1, ...mine }));
    s.push(work('Make sure it cannot be simpler.', { lines: [`Only 1 divides both ${p} and ${t}.`] }, 'So this fraction is finished.', { step: 3, ans: served.answer }));
  } else {
    s.push(work('Put the part over the whole.', { lines: [`${p} ÷ ${t} = *${raw}*`] }, `${p} on top, the whole ${t} below.`, { step: 1, ...mine }));
    s.push(...tidy(res, final, 3));
  }
  const line = raw === final ? `${p} of ${t} parts: [${final}]` : `${raw} = [${final}]`;
  return {
    text: seg,
    ...shorten(seg, ['Ratio ', key('ratio', colon, 'y'), `. What fraction `, key('asked', asked, 'u'), '?']),
    s,
    done: { draw: { lines: [`${rs.join(' + ')} = ${t}`, line] }, sub: `${final} of the ${whole} ${not ? 'are' : pickVerb(asked)} ${who}.` },
    ans: served.answer,
  };
}
const pickVerb = (asked) => (asked.startsWith('is ') ? 'is' : 'are');

/* ---------- a fraction of the whole, the rest of it ---------- */
function restFraction({ text, g, w, taken, other, whole, asked, served }) {
  const rest = w - g;
  const res = { n: rest, d: w };
  const final = fracTxt(reduce(res));
  const raw = `${rest}/${w}`;
  const seg = segment(text, [{ k: 'frac', t: `${g}/${w}`, m: 'y' }, { k: 'asked', t: asked, m: 'u', last: true }]);
  const s = [
    tap('frac', 'Tap the fraction.', `The ${whole} is ${w} parts, and ${g} ${g === 1 ? 'is' : 'are'} ${taken}.`),
    tap('asked', 'Tap what the question asks for.', `The ${other} share of the ${whole}.`, { dim: 1 }),
    check('What is the whole, counted in parts?', [String(g), String(w), String(w + g)], String(w),
      `${w} parts make the whole ${whole}.`, 'The bottom of a fraction counts the whole.', { step: 0, is: String(w) }),
    check(`How many parts are ${other}?`, [...new Set([String(rest), String(g), String(w)])], String(rest),
      `${parts(rest)} left for ${other}.`, `Take the ${taken} parts away from the whole.`, { step: 2, only: 1, is: `${w} − ${g}` }),
    work('Subtract to find the rest.', { lines: [`${w} − ${g} = *${rest}*`] }, `The rest is ${parts(rest)}, and it is ${other}.`, { step: 2 }),
  ];
  const mine = mineFor(served, {
    1: `Compare with the whole ${w}, not with the other part.`,
    2: `${g}/${w} is the ${taken} part. You want ${other}.`,
    4: 'The whole goes on the bottom and the part on top.',
  });
  if (raw === final) {
    s.push(work('Put the part over the whole.', { lines: [`${rest} ÷ ${w} = *${raw}*`] }, `${rest} on top, the whole ${w} below.`, { step: 1, ans: served.answer, ...mine }));
  } else {
    s.push(work('Put the part over the whole.', { lines: [`${rest} ÷ ${w} = *${raw}*`] }, `${rest} on top, the whole ${w} below.`, { step: 1, ...mine }));
    s.push(...tidy(res, final, 3));
  }
  return {
    text: seg,
    ...shorten(seg, [key('frac', `${g}/${w}`, 'y'), ` is ${taken}. What fraction `, key('asked', asked, 'u'), '?']),
    s,
    done: { draw: { lines: [`${w} − ${g} = ${rest}`, raw === final ? `${rest} of ${w} parts: [${final}]` : `${raw} = [${final}]`] }, sub: `${final} of the ${whole} is ${other}.` },
    ans: served.answer,
  };
}

/* ---------- fraction to ratio ---------- */
function toRatio({ text, g, w, taken, other, whole, unit, rev, served }) {
  const rest = w - g;
  const names = rev ? [other, taken] : [taken, other];
  const ns = rev ? [rest, g] : [g, rest];
  const d = gcd(g, rest);
  // Glasses are worn: "1 of every 6 learners wears glasses", "5 learners have no glasses".
  const worn = unit === 'learners';
  const many = (n) => (n === 1 ? unit.replace(/s$/, '') : unit);
  const who = (n, what) => (worn ? `${what.startsWith('no ') ? (n === 1 ? 'has' : 'have') : n === 1 ? 'wears' : 'wear'} ${what}` : `${n === 1 ? 'is' : 'are'} ${what}`);
  const out = ns.map((n) => n / d);
  const asked = names.join(' : ');
  const colon = ns.join(' : ');
  const seg = segment(text, [{ k: 'frac', t: `${g}/${w}`, m: 'y' }, { k: 'asked', t: asked, m: 'u', last: true }]);
  const s = [
    tap('frac', 'Tap the fraction.', `It tells you how much of the ${whole} is ${taken}.`),
    tap('asked', 'Tap what the question asks for.', `A ratio with ${names[0]} first, then ${names[1]}.`, { dim: 1 }),
    check(`What does ${g}/${w} mean here?`, [`${g} of every ${w} ${unit} ${who(g, taken)}`, `${g} ${many(g)} of ${taken} for ${w} of ${other}`],
      `${g} of every ${w} ${unit} ${who(g, taken)}`, `Yes. ${w} counts the whole ${whole}.`, 'The bottom of a fraction counts everything, not the other group.'),
    work('Read the fraction as parts.', { lines: [`whole ${whole}: *${w}* ${unit}`, `${taken}: *${g}* ${unit}`] }, 'A ratio compares part with part, so find the other part.',
      { step: 1, ...mineFor(served, {
        1: `${w} is the whole ${whole}. Compare with the rest only.`,
        2: `Keep the order asked: ${names[0]} first.`,
        4: `The whole ${w} does not belong in this ratio.`,
      }) }),
    check(worn ? `How many ${unit} ${who(2, other)}?` : `How many ${unit} are ${other}?`, [...new Set([String(rest), String(g), String(w)])], String(rest),
      `${w} take away ${g} leaves ${rest}.`, `Take the ${taken} ${unit} away from the whole.`, { step: 2, only: 1, is: `${w} − ${g}` }),
    work('Subtract to find the rest.', { lines: [`${w} − ${g} = *${rest}*`] }, worn ? `The rest, ${rest} ${many(rest)}, ${who(rest, other)}.` : `The rest is ${rest} ${many(rest)}, and ${rest === 1 ? 'it is' : 'they are'} ${other}.`, { step: 2 }),
  ];
  if (d > 1) {
    const p = prime(d);
    const options = d === p ? ['1', String(d)] : [...new Set([p === d / p ? '1' : String(p), String(d / p), String(d)])];
    s.push(check('What is the biggest that divides both?', options, String(d),
      `${d} goes into both of them.`, 'More than one may divide both. Take the biggest.', { step: 3, ...(!ns.map(Number).includes(d) && { draw: { lines: [ns.join(' : ')] } }), only: 1, is: d === p ? `${d} × 1` : `${p} × ${d / p}` }));
    s.push(work(`Divide both numbers by ${d}.`, { lines: ns.map((n, i) => `${names[i]}: ${n} ÷ ${d} = *${out[i]}*`) },
      `Written ${names[0]} first, then ${names[1]}.`, { step: 3, ans: served.answer }));
  } else {
    s.push(work(`Write ${names[0]} first.`, { lines: [`Only 1 divides both ${andList(ns)}.`] }, 'So this ratio is as simple as it gets.', { step: 3, ans: served.answer }));
  }
  return {
    text: seg,
    ...shorten(seg, [key('frac', `${g}/${w}`, 'y'), ` is ${taken}. Find `, key('asked', asked, 'u'), ', simplest form.']),
    s,
    done: { draw: { lines: [`${w} − ${g} = ${rest}`, ...(d > 1 ? ns.map((n, i) => `${n} ÷ ${d} = ${out[i]}`) : [])] }, sub: `${names[0]} to ${names[1]} is [${out.join(' : ')}].` },
    ans: served.answer,
  };
}

function make(id, p, served, index, text) {
  const two = (groups, pick, whole, asked, extra = {}) => toFraction({ text, rs: extra.rs ?? [p.a, p.b], short: groups, pick, whole, asked, served, ...extra });
  const ratio = (taken, other, whole, unit, rev = false) => toRatio({ text, g: p.g, w: p.w, taken, other, whole, unit, rev, served });
  switch (id) {
    case 't-easy-class': return two(['boys', 'girls'], 1, 'class', 'are girls');
    case 't-easy-flowers': return two(['red', 'white'], 0, 'flowers', 'are red', { rs: [p.r, p.w] });
    case 't-easy-cats': return two(['cats', 'dogs'], 0, 'animals', 'are cats', { rs: [p.c, p.d] });
    case 't-std-club': return two(['boys', 'girls'], 0, 'members', 'are boys', { rs: [p.b, p.g] });
    case 't-std-three': return two(['red', 'blue', 'green'], 2, 'ribbon', 'is green', { rs: p.rs });
    case 't-exam-class': return index ? two(['boys', 'girls'], 0, 'class', 'are boys') : two(['boys', 'girls'], 1, 'class', 'are girls');
    case 't-exam-marbles': return two(['red', 'yellow', 'blue'], 0, 'marbles', index ? 'are not red' : 'are red', { rs: p.rs, not: !!index });
    case 't-easy-farm': return ratio('maize', 'beans', 'plot', 'parts');
    case 't-std-paint': return ratio('white', 'blue', 'tin', 'parts');
    case 't-std-glasses': return ratio('glasses', 'no glasses', 'class', 'learners');
    case 't-std-juice': return ratio('mango juice', 'water', 'drink', 'parts', true);
    case 't-exam-farm': return ratio('maize', 'beans', 'farm', 'parts', !!index);
    case 't-exam-paint': return index ? ratio('white', 'blue', 'paint', 'parts') : restFraction({ text, g: p.g, w: p.w, taken: 'white', other: 'blue', whole: 'paint', asked: 'is blue', served });
    default: throw new Error(`no recipe for ${id}`);
  }
}

function build({ template, params, part, index, text }) {
  return arrange(make(template.id.split('/')[1], params, part, index, text), part.id);
}

const example = arrange(make('t-easy-class', { a: 3, b: 5 }, { answer: '5/8', distractors: [] }, 0,
  'In a class the ratio of boys to girls is 3 : 5. What fraction of the class are girls?'), 'RATIO-8.02 example');

export default {
  nodeId: 'RATIO-8.02',
  steps: ['Add the parts to get the whole', 'Put the part over the whole', 'Take away to find the rest', 'Simplify'],
  example,
  build,
};
