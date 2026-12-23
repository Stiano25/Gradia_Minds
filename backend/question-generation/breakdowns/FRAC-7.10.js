// "Show me" for FRAC-7.10 (fraction ÷ fraction): first count how many fit in 1 whole (that is the flip),
// then take the part of a whole you really have.
import { check, work, mineFor, arrange, means } from './lib.js';
import { tapping } from './FRAC-7.04.js';
import { item, flip, frac, value, cancelling, times, finish, closing, whole1, divShort } from './FRAC-7.08.js';

const MINE = {
  1: 'The sign is ÷. Flip the second fraction first.',
  2: 'Keep the first fraction. Flip only the one you divide by.',
  3: 'Flip only one: the fraction you divide by.',
  4: 'Multiply the bottoms too. Do not add them.',
};

// How many of b fit into one whole, shown and then used. a and b are { n, d }.
function fit(a, b, part, tapped, { sub, cancel = true }) {
  const at = `${a.n}/${a.d}`, bt = `${b.n}/${b.d}`;
  const turned = flip(b);
  const tt = `${turned.n}/${turned.d}`;
  const size = value(a) / value(b);
  const more = size > 1 ? 'More than 1' : size < 1 ? 'Less than 1' : 'Exactly 1';
  const why = size > 1 ? `${at} is bigger than ${bt}, so more than one fits.` : size < 1 ? `${at} is smaller than ${bt}, so not even one fits.` : 'The two are the same size, so exactly one fits.';
  const s = [
    check(`What does ${at} ÷ ${bt} ask?`, [`How many ${bt} fit in ${at}`, `How much is ${bt} of ${at}`], `How many ${bt} fit in ${at}`,
      `Yes. How many lots of ${bt} fit in ${at}.`, '"Of" would be times. Divide asks how many fit.', { draw: { lines: [`${at} ÷ ${bt}`] } }),
    check('How does the answer compare with 1?', ['More than 1', 'Less than 1', 'Exactly 1'], more, why, `Compare the sizes of ${at} and ${bt}.`, { draw: { lines: [`${at} ÷ ${bt} = ?`] } }),
    check(`How many ${bt} fit in 1 whole?`, [...new Set([frac(turned), bt, `${turned.n + 1}/${turned.d}`])], frac(turned),
      `${frac(turned)}. It is ${bt} turned upside down.`, `1 ÷ ${bt}: turn ${bt} upside down.`, { step: 1, only: 1, is: `1 ÷ ${bt}`, draw: { lines: [`1 ÷ ${bt} = ?`] } }),
    work('In 1 whole, this many fit.', { lines: [`1 ÷ ${bt} = ${frac(turned)}`] }, 'That is why we flip the second fraction.', { step: 1 }),
    check('Which fraction do you keep as it is?', at === bt ? ['The first one', 'The second one'] : [at, bt], at === bt ? 'The first one' : at,
      'Yes, the first one stays. Only the second flips.', 'Keep the one you are dividing up: the first.', { step: 0, only: 1, ...(at !== bt && { is: at }), draw: { lines: [`${at} ÷ ${bt}`] } }),
    work(`But you have ${at}, not 1 whole.`, { lines: [`${at} ÷ ${bt} = ${at} × ${tt}`] }, `So take ${at} of that many. ÷ becomes ×.`, { step: 0 }),
  ];
  const cut = cancel ? cancelling(a, turned, 2) : { s: [], x: a, y: turned };
  const product = times(cut.x, cut.y, 2);
  s.push(...cut.s, ...finish(product, part.answer, 3, mineFor(part, MINE)));
  return whole1(tapped, divShort({ t: at }, { t: bt }), s, closing(`${at} × ${tt} = ${frac(product.raw)}`, part.answer, sub), part.answer);
}

// id -> [asked (a), asked (b), what it means, closing line]
const ASKED = {
  't-easy-unit': [['Work out'], 'You want the answer to a dividing sum.'],
  't-easy-same-unit': [['How many'], 'Count how many fit.'],
  't-easy-scale': [['Divide'], 'You want the answer to a dividing sum.'],
  't-easy-rope-word': [['How many pieces can be cut'], 'Count the pieces of rope.', (a) => `The number of pieces is ${a}.`],
  't-std-plain': [['Work out'], 'You want the answer to a dividing sum.'],
  't-std-cancel': [['Cancel common factors before you multiply'], 'Make the numbers smaller first.'],
  't-std-mixed-answer': [['as a mixed number'], 'Write it as whole ones and a fraction.'],
  't-std-bags-word': [['How many bags are filled'], 'Count the bags.', (a) => `The number of bags is ${a}.`],
  't-std-how-many': [['How many'], 'Count how many fit.'],
  't-exam-sugar': [['How many bags does he fill', 'how many bags would he fill'], 'Count the bags.', (a) => `The number of bags is ${a}.`],
  't-exam-cake': [['How many portions are served', 'how many portions would be served'], 'Count the portions.', (a) => `The number of portions is ${a}.`],
  't-exam-rover': [['How many tasks can the rover still do', 'How many tasks could it do'], 'Count the tasks.', (a) => `The number of tasks is ${a}.`],
  't-exam-jug': [['How many cups can be filled', 'How many cups could be filled'], 'Count the cupfuls.', (a) => `The number of cups is ${a}.`],
};
// Questions that name the piece before the amount.
const PIECE_FIRST = ['t-easy-same-unit', 't-std-how-many'];

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/')[1];
  const found = ASKED[id];
  if (!found) return null;
  const [asked, say, sub] = found;
  const a = params.a, b = index ? params.b2 : params.b;
  const at = `${a.n}/${a.d}`, bt = `${b.n}/${b.d}`;
  const first = PIECE_FIRST.includes(id);
  const same = at === bt;
  const tapped = tapping(text, [
    item(text, 'x', at, 'Tap the amount you start with.', means(a), { last: same && first }),
    item(text, 'y', bt, 'Tap the amount you divide by.', means(b), { last: same ? !first : !first && !!index }),
  ], [asked[index], say]);
  return fit(a, b, part, tapped, { sub: sub ? sub(part.answer) : `${at} ÷ ${bt} is ${part.answer}.` });
}

function build(args) {
  const bd = recipe(args);
  return bd ? arrange(bd, args.part.id) : null;
}

const exampleText = 'Work out 3/4 ÷ 2/5.';
const example = arrange(fit({ n: 3, d: 4 }, { n: 2, d: 5 }, { answer: '1 7/8', distractors: [] },
  tapping(exampleText, [
    item(exampleText, 'x', '3/4', 'Tap the amount you start with.', '3/4: cut into 4 equal pieces, take 3.'),
    item(exampleText, 'y', '2/5', 'Tap the amount you divide by.', '2/5: cut into 5 equal pieces, take 2.'),
  ], ['Work out', 'You want the answer to a dividing sum.']), { sub: '3/4 ÷ 2/5 is 1 7/8.' }), 'FRAC-7.10 example');

export default {
  nodeId: 'FRAC-7.10',
  steps: ['Choose which fraction stays', 'Flip the second and change ÷ to ×', 'Multiply tops and bottoms', 'Simplify and write a mixed number'],
  example,
  build,
};
