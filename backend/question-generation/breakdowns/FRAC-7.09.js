// "Show me" for FRAC-7.09 (whole number ÷ fraction): how many pieces fit? Count the small pieces, group them,
// then see that this is the same as flipping and multiplying.
import { check, work, mineFor, arrange, means } from './lib.js';
import { tapping } from './FRAC-7.04.js';
import { item, whole1, divShort } from './FRAC-7.08.js';

const MINE = {
  1: 'That is times. Count how many pieces fit: flip first.',
  2: 'The whole number stays. Flip the fraction you divide by.',
  3: 'Flip only the fraction. The whole number stays as it is.',
  4: 'Count all the small pieces first, then group them.',
};

// W wholes cut into pieces n/d big. `named` is true when the question writes the fraction.
function fit(W, b, part, tapped, { sub, named = true }) {
  const { n, d } = b;
  const bt = `${n}/${d}`;
  const small = `1/${d}`;
  const all = W * d;
  const final = part.answer;
  const flipped = `${d}/${n}`;
  const s = [
    check(`What does ${W} ÷ ${bt} ask?`, [`How many ${bt} pieces fit in ${W}`, `How much is ${bt} of ${W}`], `How many ${bt} pieces fit in ${W}`,
      `Yes. How many pieces of size ${bt} fit in ${W}.`, '"Of" would be times. Divide asks how many fit.', { step: 0, draw: { lines: [`${W} ÷ ${bt}`] } }),
    check(`More or fewer than ${W} pieces?`, [`More than ${W}`, `Fewer than ${W}`], `More than ${W}`,
      `More than ${W}. Each piece is smaller than a whole.`, 'Each piece is smaller than a whole, so more fit.', { step: 0, draw: { lines: [`${W} ÷ ${bt} = ?`] } }),
    // When the question never writes 1/d, show where it comes from before counting it.
    named && n === 1
      ? check(`How many ${small} pieces make 1 whole?`, [`${d}`, '1', `${d + 1}`], `${d}`,
        `${d}. The bottom number tells you.`, `The bottom is ${d}: 1 whole is cut into ${d}.`, { is: `1 ÷ ${small}`, draw: { lines: [`1 ÷ ${small} = ?`] } })
      : work('Start with the smallest piece.', { lines: [`1 ÷ ${d} = ${small}`] }, `1 whole cut into ${d} equal pieces gives ${small} pieces.`, { step: 0 }),
    work(`Count the ${small} pieces in all ${W} wholes.`, { lines: [`${W} × ${d} = ${all}`] }, `${W} wholes, with ${d} small pieces in each.`, { step: 2 }),
    ...(n > 1 ? [work(`Each ${bt} is ${n} of those.`, { lines: [`${all} ÷ ${n} = ${final}`] }, `Put the small pieces in groups of ${n}.`, { step: 2 })] : []),
    check(`Flip ${bt}. What do you get?`, [flipped, bt, `${d + 1}/${n}`], flipped,
      `${flipped}. Top and bottom have swapped places.`, 'The top goes down and the bottom goes up.', { step: 1, only: 1, is: `1 ÷ ${bt}`, draw: { lines: [`${bt} → ?`] } }),
    work('So the quick way: flip and multiply.', { lines: [`${W} ÷ ${bt} = ${W} × ${flipped}`] },
      n > 1 ? `Times ${d}, then share by ${n}. Same as before.` : `Times ${d}, the same as counting the pieces.`, { step: 1 }),
    check(`What is ${W} × ${d}?`, [`${all}`, `${W + d}`, `${all + 1}`], `${all}`, `${all}. ${W} lots of ${d}.`, `Times, not add: ${W} lots of ${d}.`,
      { step: 2, only: 1, is: `${W} × ${d}`, draw: { lines: [`${W} × ${d} = ?`] } }),
    work(n > 1 ? 'Multiply, then divide.' : 'Multiply.', { lines: [`${W} × ${d} = ${all}`, ...(n > 1 ? [`${all} ÷ ${n} = ${final}`] : [])] },
      n > 1 ? `By the new top, ${d}, then the new bottom, ${n}.` : `${W} times ${d} gives ${all}.`, { step: 2 }),
    work('Check that it makes sense.', { lines: [`${W} ÷ ${bt} = [${final}]`] }, `More than ${W}, because each piece is smaller than one whole.`,
      { step: 3, ans: final, ...mineFor(part, MINE) }),
  ];
  return whole1(tapped, divShort({ t: `${W}` }, { t: bt }), s, { draw: { lines: [`${W} ÷ ${bt} = [${final}]`] }, sub }, final);
}

// id -> [asked (a), asked (b), what it means, closing line]
const ASKED = {
  't-easy-plain': [['Work out'], 'You want the answer to a dividing sum.'],
  't-easy-halves': [['How many'], 'Count how many fit.', (a) => `${a} halves fit.`],
  't-easy-chapati-word': [['How many pieces come'], 'Count all the pieces.', (a) => `There are ${a} pieces.`],
  't-easy-simplest': [['in its simplest form'], 'Use the smallest numbers you can.'],
  't-std-plain': [['Work out'], 'You want the answer to a dividing sum.'],
  't-std-cups-word': [['How many cups can be filled'], 'Count the cupfuls.', (a) => `${a} cups can be filled.`],
  't-std-rope-word': [['How many pieces can be cut'], 'Count the pieces of rope.', (a) => `${a} pieces can be cut.`],
  't-std-fraction-answer': [['Work out'], 'You want the answer to a dividing sum.'],
  't-std-goes-into': [['How many times'], 'Count how many fit.'],
  't-exam-tailor': [['How many pieces can the tailor cut', 'how many pieces can be cut'], 'Count the pieces of cloth.', (a) => `The tailor can cut ${a} pieces.`],
  't-exam-jerrycan': [['How many cups can be filled', 'How many cups could be filled'], 'Count the cupfuls.', (a) => `${a} cups can be filled.`],
  't-exam-battery': [['How many battery packs can be made', 'How many packs could be made'], 'Count the packs.', (a) => `${a} packs can be made.`],
  't-exam-pizza': [['How many slices are there', 'How many slices would there be'], 'Count the slices.', (a) => `There are ${a} slices.`],
};

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/')[1];
  const found = ASKED[id];
  if (!found) return null;
  const [asked, say, sub] = found;
  const b = index ? params.b2 : params.b;
  const W = params.w;
  const bt = `${b.n}/${b.d}`;
  const piece = id === 't-easy-halves' ? 'halves' : id === 't-easy-chapati-word' ? `${b.d} equal pieces` : null;
  const tapped = tapping(text, [
    item(text, 'x', `${W}`, 'Tap the amount you start with.', `There are ${W} wholes to cut up.`,
      id === 't-easy-chapati-word' ? { phrase: `${W} chapatis` } : {}),
    piece
      ? item(text, 'y', bt, 'Tap what tells you the piece size.', `Each piece is 1 of ${b.d} equal parts.`, { phrase: piece })
      : item(text, 'y', bt, 'Tap the size of one piece.', means(b), { last: true }),
  ], [asked[index], say]);
  return fit(W, b, part, tapped, { sub: sub ? sub(part.answer) : `${W} ÷ ${bt} is ${part.answer}.`, named: !piece });
}

function build(args) {
  const bd = recipe(args);
  return bd ? arrange(bd, args.part.id) : null;
}

const exampleText = 'Work out 2 ÷ 1/3.';
const example = arrange(fit(2, { n: 1, d: 3 }, { answer: '6', distractors: [] },
  tapping(exampleText, [
    item(exampleText, 'x', '2', 'Tap the amount you start with.', 'There are 2 wholes to cut up.'),
    item(exampleText, 'y', '1/3', 'Tap the size of one piece.', '1/3: cut into 3 equal pieces, take 1.'),
  ], ['Work out', 'You want the answer to a dividing sum.']), { sub: '2 ÷ 1/3 is 6.' }), 'FRAC-7.09 example');

export default {
  nodeId: 'FRAC-7.09',
  steps: ['Ask how many pieces fit', 'Flip the fraction you divide by', 'Multiply, then divide', 'Check the answer makes sense'],
  example,
  build,
};
