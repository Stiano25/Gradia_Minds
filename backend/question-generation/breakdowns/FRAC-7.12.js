// "Show me" for FRAC-7.12 (sequences): find the jump, check it on the next pair, add it to the last term, simplify.
import { check, work, mineFor, arrange, key, shorten, tidy, lcm, mixedTxt, fracTxt } from './lib.js';
import { tapping } from './FRAC-7.04.js';
import { stripTypingInstructions } from '../export-player.js';

const NOTES = {
  1: 'Do not subtract the bottoms. Make the pieces the same size.',
  3: 'The terms change by adding or taking away, not by multiplying.',
  5: 'When the bottom changes, the top must change too.',
};
// The same mistake number means something else when only the jump is asked.
const NEXT = { 2: 'Add the jump, not the first term.', 4: 'Look which way the terms go. Keep going that way.' };

// id -> [part: words asked for, short words, what they mean, closing line]. `more`: jumps after the third term.
const ASKED = {
  't-easy-same-bottom': [{ asked: 'Write the next term', brief: 'the next term', more: 1, sub: (a) => `The next term is ${a}.` }],
  't-easy-unit-step': [{ asked: 'Write the next term', brief: 'the next term', more: 1, sub: (a) => `The next term is ${a}.` }],
  't-easy-halves': [{ asked: 'Write down the 4th term', brief: 'the 4th term', more: 1, sub: (a) => `The 4th term is ${a}.` }],
  't-easy-tank-word': [{ asked: 'How full is the tank after 4 hours', brief: 'how full after 4 hours', more: 1, sub: (a) => `After 4 hours the tank is ${a} full.` }],
  't-std-jump-frac': [{ asked: 'the next term', brief: 'the next term', more: 1, sub: (a) => `The next term is ${a}.` }],
  't-std-mixed-terms': [{ asked: 'Find the next term', brief: 'the next term', more: 1, sub: (a) => `The next term is ${a}.` }],
  't-std-goes-down': [{ asked: 'Write the next term', brief: 'the next term', more: 1, sub: (a) => `The next term is ${a}.` }],
  't-std-4th-term': [{ asked: 'Write down the 4th term', brief: 'the 4th term', more: 1, sub: (a) => `The 4th term is ${a}.` }],
  't-std-battery-word': [{ asked: 'How many units of charge are left after 4 hours', brief: 'the charge after 4 hours', more: 1, sub: (a) => `After 4 hours the charge left is ${a}.` }],
  't-exam-diff-then-next': [
    { asked: 'Work out the common difference', brief: 'the jump', sub: (a) => `The common difference is ${a}.` },
    { asked: 'write down the 4th term', brief: 'the 4th term', more: 1, given: 'jump', sub: (a) => `The 4th term is ${a}.` },
  ],
  't-exam-maize': [
    { asked: 'How much does the shoot grow each week', brief: 'the growth each week', sub: (a) => `The shoot grows ${a} of a metre each week.` },
    { asked: 'find the height after 5 weeks', brief: 'the height after 5 weeks', more: 2, given: 'jump', sub: (a) => `After 5 weeks the height in metres is ${a}.` },
  ],
  't-exam-two-more-terms': [
    { asked: 'Write down the 4th term', brief: 'the 4th term', more: 1, sub: (a) => `The 4th term is ${a}.` },
    { asked: 'Hence write down the 5th term', brief: 'the 5th term', more: 1, given: 'term', sub: (a) => `The 5th term is ${a}.` },
  ],
  't-exam-stacking': [
    { asked: 'Work out the height added from one shelf to the next', brief: 'the height added each time', sub: (a) => `Each shelf is ${a} of a metre higher.` },
    { asked: 'find the height of the 4th shelf', brief: 'the height of the 4th shelf', more: 1, given: 'jump', sub: (a) => `The height of the 4th shelf in metres is ${a}.` },
  ],
};

// Where the three terms stand: each one after the last, past words such as "after 2 hours".
function places(text, terms) {
  const list = terms.join(', ');
  let from = text.indexOf(list);
  if (from >= 0) return terms.map((t) => { const at = from; from += t.length + 2; return at; });
  from = 0;
  const before = [['it is ', 'it holds ', 'shelves are '], ['after 2 hours ', 'after 2 weeks ', ''], ['after 3 hours ', 'after 3 weeks ', '']];
  return terms.map((t, i) => {
    const lead = before[i].find((w) => w && text.indexOf(w, from) >= 0);
    const at = text.indexOf(t, lead ? text.indexOf(lead, from) + lead.length : from);
    if (at < 0) throw new Error(`${t} is not in: ${text}`);
    from = at + t.length;
    return at;
  });
}

function screens({ v, text, part, spec, note }) {
  const terms = v.map(mixedTxt);
  const [t1, t2, t3] = terms;
  const L = v.reduce((l, x) => lcm(l, x.d), 1);
  const tops = v.map((x) => x.n * (L / x.d));
  const [A, B, C] = tops;
  const down = B < A;
  const J = Math.abs(B - A);
  const f = (n) => `${n}/${L}`;
  const ans = part.answer;
  const notes = mineFor(part, spec.more ? { ...NOTES, ...NEXT } : { ...NOTES, 4: 'Take the earlier term from the later one.' });

  const at = places(text, terms);
  const which = ['first', 'second', 'third'];
  const items = terms.map((t, i) => ({ k: `t${i + 1}`, t, at: at[i], ins: `Tap the ${which[i]} term.`, say: `${t} is the ${which[i]} one.` }));
  const meaning = spec.more ? 'You want a term further along.' : 'You want the jump between two terms.';
  const tapped = tapping(text, items, [spec.asked, meaning]);

  // Rewrite the terms over one bottom, where they are not already.
  const same = (i) => (terms[i] === f(tops[i]) ? null : `${terms[i]} = ${f(tops[i])}`);
  const rewritten = [0, 1, 2].map(same).filter(Boolean);
  const [hi, lo, hiT, loT] = down ? [A, B, t1, t2] : [B, A, t2, t1];
  const diff = `${f(hi)} − ${f(lo)} = ${f(J)}`;
  const s = [...tapped.taps];
  if (!spec.given) {
    s.push(check('Which sum finds the jump?', [`${hiT} − ${loT}`, `${t1} + ${t2}`], `${hiT} − ${loT}`,
      down ? 'Yes. Bigger take away smaller gives the jump.' : 'Yes. Take the earlier term from the later one.',
      'The jump is the gap between two terms next door.', { step: 0 }));
  }
  if (rewritten.length) s.push(work('Give the terms the same bottom.', { lines: rewritten }, 'Now the tops can be compared.', { step: 0 }));
  if (!spec.given) {
    s.push(check(`What is ${f(hi)} − ${f(lo)}?`, [f(J), f(J + 1), `${J}/${2 * L}`], f(J),
      `${f(J)}. Take the tops away, keep the bottom.`, `Keep the bottom, ${L}. Take ${lo} from ${hi}.`,
      { step: 0, only: 1, is: `${f(hi)} − ${f(lo)}`, draw: { lines: [`${f(hi)} − ${f(lo)} = ?`] } }));
  }
  s.push(work(spec.given === 'jump' ? 'Use the jump from part (a).' : 'Find the jump.', { lines: [diff] },
    down ? 'The terms go down by this much each time.' : 'The terms go up by this much each time.', { step: 0, ...notes }));
  const next = down ? `${f(B)} − ${f(C)} = ${f(J)}` : `${f(C)} − ${f(B)} = ${f(J)}`;

  let line, res;
  if (!spec.more) {
    res = { n: J, d: L };
    line = diff;
    if (mixedTxt(res) !== ans) throw new Error(`worked out ${mixedTxt(res)}, the answer is ${ans}`);
    const plain = fracTxt(res) === ans;
    s.push(work('Check the next pair.', { lines: plain ? [next.replace(/= [^=]*$/, `= [${ans}]`)] : [next] },
      'The same jump again, so it is steady.', { step: 1, ...(plain && { ans }) }));
    s.push(...tidy(res, ans, 3));
  } else {
    s.push(work('Check the next pair.', { lines: [next] }, 'The same jump again, so it is steady.', { step: 1 }));
    const sign = down ? '−' : '+';
    // Part (b) after a term: start from that term, not from the third one.
    const start = spec.given === 'term' ? C + (down ? -J : J) : C;
    const lines = [];
    let n = start;
    for (let i = 0; i < spec.more; i++) {
      const to = down ? n - J : n + J;
      lines.push(`${f(n)} ${sign} ${f(J)} = ${f(to)}`);
      n = to;
    }
    res = { n, d: L };
    if (mixedTxt(res) !== ans) throw new Error(`worked out ${mixedTxt(res)}, the answer is ${ans}`);
    if (spec.given === 'term' && part.earlier[0].answer !== f(start)) {
      s.push(work('Write your answer from (a) the same way.', { lines: [`${part.earlier[0].answer} = ${f(start)}`] }, 'Now it matches the other terms.', { step: 2 }));
    }
    const first = lines[0];
    const one = first.split(' = ')[1];
    s.push(check(`What is ${first.split(' = ')[0]}?`, [one, `${(down ? start - J : start + J)}/${2 * L}`, `${(down ? start - J : start + J) + 1}/${L}`], one,
      `${one}. ${down ? 'Take the tops away' : 'Add the tops'}, keep the bottom.`, `Keep the bottom, ${L}. Work with the tops.`,
      { step: 2, only: 1, is: first.split(' = ')[0], draw: { lines: [`${first.split(' = ')[0]} = ?`] } }));
    const plain = fracTxt(res) === ans;
    if (plain) lines[lines.length - 1] = lines.at(-1).replace(/= [^=]*$/, `= [${ans}]`);
    const from = spec.given === 'term' ? 'your answer from (a)' : 'the last term';
    s.push(work(down ? `Take the jump from ${from}.` : `Add the jump to ${from}.`, { lines },
      spec.more > 1 ? 'Two jumps: one for each week.' : down ? 'One jump further down.' : 'One jump further along.', { step: 2, ...(plain && { ans }), ...notes }));
    line = lines.at(-1).replace(/\[|\]/g, '');
    s.push(...tidy(res, ans, 3));
  }

  const short = [key('t1', t1, 'g'), ', ', key('t2', t2, 'y'), ', ', key('t3', t3, 'y'),
    ...(note ? [`. (a): ${note}`] : []), '. Find ', key('asked', spec.brief, 'u'), '.'];
  const done = line.endsWith(`= ${ans}`) ? [line.replace(/= [^=]*$/, `= [${ans}]`)] : [line, `= [${ans}]`];
  return { text: tapped.seg, ...shorten(tapped.seg, short), s, done: { draw: { lines: done }, sub: spec.sub(ans) }, ans };
}

function recipe({ template, params, part, index, text }) {
  const spec = ASKED[template.id.split('/')[1]]?.[index];
  if (!spec) return null;
  const v = [params.v1, params.v2, params.v3];
  let shown = text;
  let note = null;
  if (spec.given) {
    // The terms may only be written in part (a): the stored question goes in front, word for word.
    const first = part.earlier[0];
    if (!v.every((x) => shown.includes(mixedTxt(x)))) shown = `${stripTypingInstructions(first.prompt).replace(/^a /, '(a) ')} ${text.replace(/^b /, '(b) ')}`;
    note = first.answer;
    shown = `${shown} The answer to (a) is ${note}.`;
  }
  return screens({ v, text: shown, part, spec, note });
}

function build(args) {
  const bd = recipe(args);
  return bd ? arrange(bd, args.part.id) : null;
}

const example = arrange(screens({
  v: [{ n: 1, d: 6 }, { n: 1, d: 3 }, { n: 1, d: 2 }], text: 'Write the next term of 1/6, 1/3, 1/2, ...',
  part: { answer: '2/3', distractors: [] }, spec: ASKED['t-easy-unit-step'][0],
}), 'FRAC-7.12 example');

export default {
  nodeId: 'FRAC-7.12',
  steps: ['Find the jump between terms', 'Check the next pair', 'Add or take away the jump', 'Write it simply'],
  example,
  build,
};
