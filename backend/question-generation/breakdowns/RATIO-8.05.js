// "Show me" for RATIO-8.05: add the ratio numbers, find one part, multiply for each share, check.
import { num, parts, segment, tap, check, work, mineFor, arrange, key, shorten } from './lib.js';

const COLOURS = ['g', 'y', 'w'];
const ORD = ['first', 'second', 'third'];
const Ord = ['First', 'Second', 'Third'];
const sum = (xs) => xs.reduce((s, x) => s + x, 0);
const argmax = (xs) => xs.indexOf(Math.max(...xs));
const andList = (xs) => (xs.length < 3 ? xs.join(' and ') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

const bars = (rs, who, labels, cap, lit) => ({
  bars: rs.map((n, i) => ({ n, c: COLOURS[i], ...(labels?.[i] !== undefined ? { l: labels[i] } : {}), ...(lit === i ? { lit: 1 } : {}), who: who[i] })),
  ...(cap ? { cap } : {}),
});

// What each template calls its total, its shares and what it asks for.
function setup(id, p, text) {
  const { rs, T, n1, n2 } = p;
  const colon = rs.join(' : ');
  const two = rs.length === 2;
  const names = n1 ? [{ k: 'n1', t: n1, m: 'n' }, { k: 'n2', t: n2, m: 'n' }] : [];
  const plain = {
    who: Ord.slice(0, rs.length), target: null, whole: 'amount',
    bigQ: two ? 'Which share is larger?' : 'Which share is the largest?', options: Ord.slice(0, rs.length).map((o) => `The ${o.toLowerCase()}`),
    partsQ: (i) => `How many parts is the ${ORD[i]} share?`, mulIns: (i) => `Multiply for the ${ORD[i]} share.`,
    mulAfter: (i, v) => `The ${ORD[i]} share is ${v}.`, shareName: (i) => `the ${ORD[i]}`,
    ratioSays: `${colon} means ${andList(rs.map(parts))}, in that order.`,
    partName: (i) => `the ${ORD[i]}`,
    done: (vs) => `The shares are ${andList(vs)}.`,
  };
  const people = (money) => ({
    lead: [key('n1', n1, 'n'), ' and ', key('n2', n2, 'n'), ' share '],
    who: [n1, n2], partName: (i) => [n1, n2][i], names, options: [n1, n2], bigQ: 'Who gets the larger share?',
    partsQ: (i) => `How many parts does ${[n1, n2][i]} get?`,
    mulIns: (i) => `Multiply for ${[n1, n2][i]}'s share.`,
    mulAfter: (i, v) => `${[n1, n2][i]}'s share is ${money}${v}.`,
    shareName: (i) => `${[n1, n2][i]}'s`,
    ratioSays: `${colon} means ${n1} gets ${parts(rs[0])} and ${n2} gets ${parts(rs[1])}.`,
  });
  const things = (who, plural, mul, after) => ({
    who, options: who, partsQ: (i) => `How many parts ${plural[i][0]} ${plural[i][1]}?`,
    mulIns: (i) => mul(i), mulAfter: after, shareName: (i) => `the ${plural[i][1]}`, partName: (i) => plural[i][1],
  });
  // Which share is which, then the total and the ratio.
  const order = (words) => [`, ${words} in the ratio `];
  switch (id) {
    case 't-easy-share-two':
    case 't-std-three-way':
      return { ...plain, total: String(num(T)), ratio: colon, asked: 'Share' };
    case 't-easy-divide-two':
      return { ...plain, total: String(T), ratio: `${rs[0]} to ${rs[1]}`, asked: 'Divide', ratioSays: `${rs[0]} to ${rs[1]} means ${parts(rs[0])}, then ${parts(rs[1])}.` };
    case 't-easy-money-share':
      return { ...people('KSh '), total: `KSh ${num(T)}`, ratio: colon, asked: 'each get', brief: 'each share', target: null, money: 'KSh ', whole: 'amount', askedSays: "Both shares. The names don't change the sum.", done: (vs) => `${n1} gets KSh ${vs[0]}. ${n2} gets KSh ${vs[1]}.` };
    case 't-std-larger-share':
      return { ...people('KSh '), total: `KSh ${num(T)}`, ratio: colon, asked: 'the larger share', brief: 'the larger share', target: argmax(rs), money: 'KSh ', whole: 'prize', askedSays: "Only the larger share. The names don't change the sum.", done: (vs) => `${n1} gets KSh ${vs[0]}. ${n2} gets KSh ${vs[1]}.` };
    case 't-std-how-much-more': {
      const big = argmax(rs);
      return { ...people('KSh '), total: `KSh ${num(T)}`, ratio: colon, asked: 'How much more', brief: 'how much more', target: null, more: true, money: 'KSh ', whole: 'profit', askedSays: `The gap between ${[n1, n2][big]}'s share and ${[n1, n2][1 - big]}'s share.`, done: (vs) => `${[n1, n2][big]} gets KSh ${num(Math.abs(rs[0] - rs[1]) * (T / sum(rs)))} more than ${[n1, n2][1 - big]}.` };
    }
    case 't-easy-for-every':
      return {
        ...things(['Maize', 'Beans'], [['are', 'maize'], ['are', 'beans']], (i) => `Multiply for the ${['maize', 'beans'][i]}.`, (i, v) => `There are ${v} ${['maize', 'bean'][i]} plants.`),
        total: `${T} plants`, ratio: `for every ${rs[0]} maize plants there are ${rs[1]} bean plants`, asked: 'each kind', brief: 'each kind', mid: order('maize to beans'), target: null, whole: 'garden',
        askedSays: 'Two answers: the maize plants and the bean plants.',
        bigQ: 'Which kind has more plants?', ratioSays: `That means ${rs[0]} maize plants for every ${rs[1]} bean plants.`,
        done: (vs) => `${vs[0]} maize plants and ${vs[1]} bean plants.`,
      };
    case 't-std-paint':
      return {
        ...things(['Red', 'White'], [['are', 'red paint'], ['are', 'white paint']], () => 'Multiply for the white paint.', (i, v) => `There are ${v} litres of white paint.`),
        total: `${T} litres`, ratio: colon, asked: 'white paint', brief: 'the white paint', mid: order('red to white'), askedLast: true, target: 1, whole: 'mixture', unit: ' litres',
        askedSays: 'Only the white paint, not the red.',
        bigQ: 'Which paint is there more of?', ratioSays: `${colon} means ${parts(rs[0])} red and ${parts(rs[1])} white.`,
        done: (vs) => `${vs[1]} litres of white paint.`,
      };
    case 't-std-farm': {
      const crops = ['Maize', 'Beans', 'Sukuma'];
      const full = ['maize', 'beans', 'sukuma wiki'];
      return {
        ...things(crops, [['is', 'maize'], ['is', 'beans'], ['is', 'sukuma wiki']], (i) => `Multiply for the ${full[i]}.`, (i, v) => `The ${full[i]} get ${v} m².`),
        mulAfter: (i, v) => `The area for ${full[i]} is ${v} m².`,
        total: `${T} m²`, ratio: colon, asked: 'the area for each crop', brief: 'the area for each crop', mid: order('maize, beans, sukuma wiki'), target: null, whole: 'farm',
        askedSays: 'The area of all three crops.',
        options: ['Maize', 'Beans', 'Sukuma wiki'], bigQ: 'Which crop gets the most land?', ratioSays: `${colon} means maize ${rs[0]}, beans ${rs[1]}, sukuma wiki ${rs[2]} parts.`,
        done: (vs) => `Maize ${vs[0]} m², beans ${vs[1]} m², sukuma wiki ${vs[2]} m².`,
      };
    }
    case 't-exam-three-share':
      return {
        who: ['A', 'B', 'C'], options: ['A', 'B', 'C'], bigQ: 'Who gets the largest share?', partsQ: (i) => `How many parts does ${'ABC'[i]} get?`,
        mulIns: (i) => `Multiply for ${'ABC'[i]}'s share.`, mulAfter: (i, v) => `${'ABC'[i]}'s share is KSh ${v}.`, shareName: (i) => `${'ABC'[i]}'s`,
        total: `KSh ${num(T)}`, ratio: colon, asked: 'the share of each person', brief: 'each share', lead: ['A, B and C share '], target: null, money: 'KSh ', whole: 'amount',
        askedSays: "Every person's share, so three answers.",
        ratioSays: `${colon} means A gets ${parts(rs[0])}, B ${parts(rs[1])}, C ${parts(rs[2])}.`,
        done: (vs) => `A gets KSh ${vs[0]}. B gets KSh ${vs[1]}. C gets KSh ${vs[2]}.`,
      };
    case 't-exam-school':
      return {
        ...things(['Boys', 'Girls'], [['are', 'boys'], ['are', 'girls']], () => 'Multiply to find the girls.', (i, v) => `There are ${v} girls.`),
        total: `${T} learners`, ratio: colon, asked: 'the number of girls', brief: 'the number of girls', mid: order('boys to girls'), target: 1, whole: 'school',
        askedSays: 'The number of girls, not the boys.',
        bigQ: 'Are there more boys or girls?', ratioSays: `${colon} means ${parts(rs[0])} boys and ${parts(rs[1])} girls.`,
        done: (vs) => `There are ${vs[1]} girls.`,
      };
    case 't-exam-maize-more':
      return {
        ...people(''), askedSays: `Both shares, ${n1}'s first.`, total: `${T} kg`, ratio: colon, asked: 'each share', brief: 'each share', target: null, whole: 'harvest', unit: ' kg',
        mulAfter: (i, v) => `${[n1, n2][i]}'s share is ${v} kg.`, bigQ: 'Who gets more maize?',
        done: (vs) => `${n1} gets ${vs[0]} kg. ${n2} gets ${vs[1]} kg.`,
      };
    case 't-exam-livestock':
      return {
        ...things(['Goats', 'Sheep'], [['are', 'goats'], ['are', 'sheep']], () => 'Multiply to find the sheep.', (i, v) => `There are ${v} sheep.`),
        names: [{ k: 'n1', t: p.name, m: 'n' }], total: `${T} animals`, ratio: `For every ${rs[0]} goats there are ${rs[1]} sheep`, asked: 'How many sheep', brief: 'how many sheep', mid: order('goats to sheep'), askedLast: true, target: 1, whole: 'herd',
        askedSays: 'Only the sheep.',
        bigQ: 'Are there more goats or sheep?', ratioSays: `That means ${parts(rs[0])} are goats and ${parts(rs[1])} are sheep.`,
        done: (vs) => `There are ${vs[1]} sheep.`,
      };
    default:
      throw new Error(`no RATIO recipe for ${id} (${text})`);
  }
}

// ---------- the full walk ----------
function walk(c, p, text, served) {
  const { rs, T } = p;
  const n = sum(rs);
  const one = T / n;
  const shares = rs.map((r) => r * one);
  const vs = shares.map(num);
  const single = c.target !== null && c.target !== undefined;
  const who = c.who;
  const blank = rs.map(() => '?');
  const ones = rs.map(() => num(one));
  const big = argmax(rs);
  const d = Math.abs(rs[0] - rs[1]);

  const seg = segment(text, [
    { k: 'total', t: c.total, m: 'g' },
    { k: 'ratio', t: c.ratio, m: 'y' },
    { k: 'asked', t: c.asked, m: 'u', last: c.askedLast },
    ...(c.names || []).filter((x) => !c.ratio.includes(x.t)),
  ]);

  // Lines for the learner's own wrong answer.
  const at0 = {
    ...(single || c.more ? {} : { 1: 'Those are the ratio numbers, not the shares. Add them first.' }),
    2: single || c.more ? 'You divided by a ratio number. Add the ratio numbers first.' : 'You divided by each ratio number. Add them first.',
    4: 'You shared equally. This ratio does not give equal shares.',
  };
  const at1 = {
    ...(single || c.more ? { 3: `That is your ${num(one)}. It is one part, not a share yet.` } : {}),
    5: `Check your division. One part is ${num(one)}.`,
  };
  const atMul = single ? { 1: `${rs[c.target]} is the number of parts. Now multiply by ${num(one)}.` } : {};

  // Small questions for the first two steps, shown only when that step slipped.
  const partName = c.partName ?? ((i) => who[i]);
  const three = (xs) => [...new Set(xs)].slice(0, 3);
  // The third option is the total or another ratio number, so the right one is not always in the middle.
  const third = (rs[0] + T) % 2 ? [num(T), String(rs[1])] : [String(rs[1]), num(T)];
  // Further slips for one part: the total divided by a ratio number, or the total itself.
  const byRatio = rs.map((r) => T / r).filter(Number.isInteger).map(num);
  const equal = Number.isInteger(T / rs.length) ? [num(T / rs.length)] : [];

  const s = [
    tap('total', 'Tap the total being shared.', `${c.total} is the whole ${c.whole}.`),
    tap('ratio', 'Tap the ratio.', c.ratioSays),
    tap('asked', 'Tap what the question asks for.', c.askedSays ?? (c.asked === 'Share' || c.asked === 'Divide' ? `${c.asked} means find every share.` : undefined), { dim: 1 }),
    check(c.bigQ, c.options, c.options[big], `${c.options[big]}: ${parts(rs[big])}, the most.`, `Look at the ratio. Which number is biggest?`),
    check('How many parts are there in all?', three([String(rs[0]), String(n), ...third]), String(n),
      `${n} parts: ${andList(rs.map((r, i) => `${r} for ${partName(i)}`))}.`, 'Add the ratio numbers.',
      { step: 0, only: 1, is: rs.join(' + '), draw: bars(rs, who) }),
    work('Add the ratio numbers.', bars(rs, who, null, `${rs.join(' + ')} = *${n} parts*`), `The ${c.whole} is cut into ${n} equal parts.`, { step: 0, ...mineFor(served, at0) }),
    check('What is one part worth?', three([num(one), ...equal, String(n), ...byRatio, num(T)]), num(one),
      `${num(one)}. ${num(T)} shared into ${n} equal parts.`, `Share ${num(T)} into ${n} equal parts.`,
      { step: 1, only: 1, is: `${num(T)} ÷ ${n}`, draw: bars(rs, who, blank) }),
    work('Find one part.', bars(rs, who, [num(one), ...blank.slice(1)], `${num(T)} ÷ ${n} = *${num(one)}*`), `Every part is worth ${num(one)}.`, { step: 1, ...mineFor(served, at1) }),
  ];

  const asked = single ? c.target : rs.length - 1;
  const others = rs.filter((_, i) => i !== asked);
  s.push(check(c.partsQ(asked), [String(others[0]), String(rs[asked]), String(n)], String(rs[asked]),
    `${parts(rs[asked])}. So it is ${rs[asked]} ${rs[asked] === 1 ? 'lot' : 'lots'} of ${num(one)}.`, `Look at the ratio. Find the number for that share.`,
    { step: 2, is: String(rs[asked]), draw: bars(rs, who, rs.map((_, i) => (i === 0 ? num(one) : '?'))) }));

  const todo = single ? [c.target] : rs.map((_, i) => i);
  todo.forEach((i, k) => {
    const last = k === todo.length - 1;
    const labels = rs.map((_, j) => (todo.slice(0, k + 1).includes(j) || j === 0 ? num(one) : '?'));
    s.push(work(c.mulIns(i), bars(rs, who, labels, `${rs[i]} × ${num(one)} = [${vs[i]}]`, i), c.mulAfter(i, vs[i]), {
      step: 2,
      ...(last && !c.more ? { ans: single ? served.answer : served.answer } : {}),
      ...(single ? mineFor(served, atMul) : {}),
    }));
  });

  // Step 4: the shares add back to the total.
  const sumTxt = vs.join(' + ');
  const given = single ? rs.map((r, i) => (i !== c.target && r !== 1 ? `${r} × ${num(one)} = ${vs[i]}` : null)).filter(Boolean) : [];
  const cap = `${given.length ? `${given.join(', ')}, and ` : ''}${sumTxt} = ?`;
  const wrongA = rs.length === 2 ? num(Math.abs(shares[0] - shares[1])) : num(shares[0] + shares[1]);
  const wrongB = num(Math.max(...shares));
  s.push(check('Check the shares add up.', [wrongA, num(T), wrongB === num(T) ? num(T + one) : wrongB], num(T),
    `${num(T)}, the whole ${c.whole}. It checks out.`, `Add all the shares: ${andList(vs)}.`,
    { step: 3, is: sumTxt, draw: bars(rs, who, ones, cap) }));

  let doneCap = `${sumTxt} = [${num(T)}]`;
  if (single) doneCap = `${rs[c.target]} × ${num(one)} = [${vs[c.target]}]`;
  if (c.more) {
    const gap = Math.abs(shares[0] - shares[1]);
    doneCap = `${vs[big]} − ${vs[1 - big]} = [${num(gap)}]`;
    s.push(work('Subtract to find how much more.', bars(rs, who, ones, doneCap), `${who[big]} gets ${c.money}${num(gap)} more.`, {
      ans: served.answer,
      ...mineFor(served, { 1: `${d} is the gap in parts. Each part is ${num(one)}.` }),
    }));
  }
  const short = [
    ...(c.lead ?? []), key('total', c.total, 'g'), ...(c.mid ?? [' in the ratio ']), key('ratio', rs.join(' : '), 'y'),
    '. Find ', key('asked', c.brief ?? 'each share', 'u'), '.',
  ];
  return { text: seg, ...shorten(seg, short), s, done: { draw: bars(rs, who, ones, doneCap, single ? c.target : undefined), sub: c.done(vs) }, ans: served.answer };
}

// ---------- follow-on parts: they start from the answer to (a) ----------
function percent(p, stem, served, ask) {
  const girls = Number(served.earlier[0].answer);
  const tenth = girls / 10;
  const lots = p.pct / 10;
  const v = lots * tenth;
  const text = `${stem} ${ask} The answer to (a) is ${num(girls)} girls.`;
  const seg = segment(text, [
    { k: 'pct', t: `${p.pct}%`, m: 'y' },
    { k: 'asked', t: 'How many girls play football', m: 'u' },
    { k: 'total', t: `${num(girls)} girls`, m: 'g', after: 'The answer to (a) is' },
  ]);
  return {
    text: seg,
    ...shorten(seg, [key('pct', `${p.pct}%`, 'y'), ' of ', key('total', `${num(girls)} girls`, 'g'), '. Find ', key('asked', 'how many play football', 'u'), '.']),
    s: [
      tap('total', 'Tap the answer to (a).', `The ${num(girls)} girls are the group to use now.`),
      tap('pct', 'Tap the percentage.', `${p.pct}% of the girls play football.`),
      tap('asked', 'Tap what the question asks for.', 'Only the girls who play football.', { dim: 1 }),
      check(`What is ${p.pct}% taken of?`, ['The girls', 'The whole school'], 'The girls', 'The girls, so use your answer to (a).', 'Read it again. The percentage is of the girls.'),
      work('Find 10% first.', { lines: [`${num(girls)} ÷ 10 = *${num(tenth)}*`] }, `10% of the ${num(girls)} girls is ${num(tenth)}.`,
        mineFor(served, { 3: 'That used one part. Use all the girls from (a).', 1: 'That used the ratio number. Use the girls from (a).' })),
      work(`Now find ${p.pct}%.`, { lines: [`${p.pct} ÷ 10 = ${lots}`, `${lots} × ${num(tenth)} = [${num(v)}]`] }, `${p.pct}% is ${lots} lots of 10%.`, { ans: served.answer }),
    ],
    done: { draw: { lines: [`${num(girls)} ÷ 10 = ${num(tenth)}`, `${lots} × ${num(tenth)} = [${num(v)}]`] }, sub: `${num(v)} girls play football.` },
    ans: served.answer,
  };
}

function maizeMore(p, stem, served, ask) {
  const { rs, T, n1, n2 } = p;
  const [a, b] = served.earlier[0].answer.split(' and ').map(Number);
  const shares = [a, b];
  const big = argmax(rs);
  const more = [n1, n2][big];
  const gap = Math.abs(a - b);
  const text = `${stem} ${ask} The answer to (a) is ${num(a)} and ${num(b)}.`;
  const line = `${num(shares[big])} − ${num(shares[1 - big])} = [${num(gap)}]`;
  const seg = segment(text, [
    { k: 'n1', t: n1, m: 'n' }, { k: 'n2', t: n2, m: 'n' },
    { k: 'ratio', t: rs.join(' : '), m: 'y' },
    { k: 'asked', t: 'How much more maize', m: 'u' },
    { k: 'total', t: `${num(a)} and ${num(b)}`, m: 'g', after: 'The answer to (a) is' },
  ]);
  const short = [
    key('n1', n1, 'n'), ' gets ', key('total', `${num(a)} kg`, 'g'), ', ', key('n2', n2, 'n'), ' ', key('total', `${num(b)} kg`, 'g'),
    '. Find ', key('asked', 'how much more', 'u'), '.',
  ];
  return {
    text: seg,
    ...shorten(seg, short),
    s: [
      tap('total', 'Tap the two shares from (a).', `${n1} gets ${num(a)} kg and ${n2} gets ${num(b)} kg.`),
      tap('asked', 'Tap what the question asks for.', 'The gap between the two shares.', { dim: 1 }),
      check('Who gets more maize?', [n1, n2], more, `${more} gets ${num(shares[big])} kg, the bigger share.`, 'Compare the two shares from (a).'),
      work('Subtract to find how much more.', { lines: [line] }, `${more} gets ${num(gap)} kg more.`, {
        ans: served.answer,
        ...mineFor(served, { 1: `${Math.abs(rs[0] - rs[1])} is the gap in parts, not in kg.`, 2: 'Use the two shares you found in (a).', 3: 'That is one part. Find the gap between the two shares.' }),
      }),
    ],
    done: { draw: { lines: [line] }, sub: `${more} gets ${num(gap)} kg more.` },
    ans: served.answer,
  };
}

function sheepMore(p, stem, served, ask) {
  const { rs, T, name } = p;
  const sheep = Number(served.earlier[0].answer);
  const goats = T - sheep;
  const gap = sheep - goats;
  const text = `${stem} ${ask} The answer to (a) is ${num(sheep)} sheep.`;
  const lines = [`${num(T)} − ${num(sheep)} = ${num(goats)}`, `${num(sheep)} − ${num(goats)} = [${num(gap)}]`];
  const seg = segment(text, [
    { k: 'n1', t: name, m: 'n' },
    { k: 'total', t: `${T} animals`, m: 'g' },
    { k: 'asked', t: 'How many more sheep than goats', m: 'u' },
    { k: 'sheep', t: `${num(sheep)} sheep`, m: 'y', after: 'The answer to (a) is' },
  ]);
  return {
    text: seg,
    ...shorten(seg, [key('total', `${T} animals`, 'g'), ', ', key('sheep', `${num(sheep)} sheep`, 'y'), '. Find ', key('asked', 'how many more sheep than goats', 'u'), '.']),
    s: [
      tap('total', 'Tap the number of animals.', `${num(T)} animals: goats and sheep together.`),
      tap('sheep', 'Tap the answer to (a).', `${num(sheep)} of the animals are sheep.`),
      tap('asked', 'Tap what the question asks for.', 'The gap between the sheep and the goats.', { dim: 1 }),
      work('Find the goats first.', { lines: [lines[0]] }, `The other ${num(goats)} animals are goats.`),
      work('Subtract to find how many more.', { lines: [lines[1]] }, `There are ${num(gap)} more sheep than goats.`, {
        ans: served.answer,
        ...mineFor(served, { 1: `${rs[1] - rs[0]} is the gap in parts, not in animals.`, 2: `Use the ${num(sheep)} sheep from (a).`, 3: 'That is one part. Take the goats from the sheep.' }),
      }),
    ],
    done: { draw: { lines }, sub: `There are ${num(gap)} more sheep than goats.` },
    ans: served.answer,
  };
}

const FOLLOW = { 't-exam-school': percent, 't-exam-maize-more': maizeMore, 't-exam-livestock': sheepMore };

function build({ template, params, part, index, text }) {
  const id = template.id.split('/')[1];
  if (index > 0) {
    const stem = part.stem;
    const bd = FOLLOW[id]?.(params, stem, part, text.slice(stem.length + 1));
    return bd ? arrange(bd, part.id) : null;
  }
  return arrange(walk(setup(id, params, text), params, text, part), part.id);
}

// The approved example, word for word.
const EX = [2, 3];
const WHO = ['Mary', 'Peter'];
const exBars = (labels, cap, lit) => bars(EX, WHO, labels, cap, lit);
const example = {
  text: segment('Mary and Peter share KSh 500 in the ratio 2 : 3. How much does each get?', [
    { k: 'n1', t: 'Mary', m: 'n' }, { k: 'n2', t: 'Peter', m: 'n' }, { k: 'total', t: 'KSh 500', m: 'g' }, { k: 'ratio', t: '2 : 3', m: 'y' }, { k: 'asked', t: 'each get', m: 'u' },
  ]),
  s: [
    tap('total', 'Tap the total being shared.', 'KSh 500 is the whole amount.'),
    tap('ratio', 'Tap the ratio.', 'Mary gets 2 parts for every 3 parts Peter gets.'),
    tap('asked', 'Tap what the question asks for.', "Both shares. The names don't change the sum.", { dim: 1 }),
    work('Add the ratio numbers.', exBars(null, '2 + 3 = *5 parts*'), 'KSh 500 is cut into 5 equal parts.', { step: 0 }),
    check('How many parts are there in all?', ['2', '5', '500'], '5', '5 parts: 2 for Mary, 3 for Peter.', "Count the blocks: Mary's and Peter's together.", { step: 0, only: 1, is: '2 + 3', draw: exBars() }),
    work('Find one part.', exBars(['100', '100'], '500 ÷ 5 = *100*'), 'Every part is worth 100.', { step: 1 }),
    check('What is one part worth?', ['5', '100', '250'], '100', '100. 500 shared into 5 equal parts.', 'Share 500 into 5 equal parts.', { step: 1, only: 1, is: '500 ÷ 5', draw: exBars(['?', '?']) }),
    work('Multiply for each share.', exBars(['100', '100'], 'Mary: 2 × 100 = [200]', 0), 'Mary has 2 parts, so 2 × 100.', { step: 2 }),
    check("What is Peter's share?", ['3', '300', '100'], '300', '300. Peter has 3 parts of 100.', 'Peter has 3 parts, and each part is 100.', { step: 2, only: 1, is: '3 × 100', draw: exBars(['100', '100'], undefined, 1) }),
    work('Check the shares add up.', exBars(['100', '100'], '200 + 300 = [500]'), '200 + 300 = 500, the whole amount.', { step: 3, ans: '200 and 300' }),
  ],
  done: {
    draw: { bars: [{ n: 2, c: 'g', l: 'Mary 200', solid: 1 }, { n: 3, c: 'y', l: 'Peter 300', solid: 1 }], cap: '200 + 300 = [500]' },
    sub: 'Mary gets KSh 200. Peter gets KSh 300.',
  },
  ans: '200 and 300',
};
arrange(example, 'RATIO-8.05 example');

export default {
  nodeId: 'RATIO-8.05',
  steps: ['Add the ratio numbers', 'Divide to find one part', 'Multiply for each share', 'Check the shares add up'],
  example,
  build,
};
