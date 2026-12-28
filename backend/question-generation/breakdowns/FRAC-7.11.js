// "Show me" for FRAC-7.11 (dividing mixed numbers): one fraction each, keep and flip, multiply, then
// what the story needs (only full ones, or one more trip for the part left).
import { check, work, mineFor, arrange, tidy, mixedTxt, reduce } from './lib.js';
import { operand, spot, tapping } from './FRAC-7.04.js';
import { item, about, flip, frac, value, convert, cancelling, times, finish, closing, whole1, divShort } from './FRAC-7.08.js';

const MINE = {
  1: 'Make each mixed number one fraction before you divide.',
  2: 'Flip the number you divide by, then multiply.',
  3: 'Keep the first fraction. Flip only the second.',
  4: 'Flip only one: the number you divide by.',
  5: 'That is the sum. The story needs a whole number.',
};

// x ÷ y, both operands. `story` is { kind: 'full' | 'up', one, many } when the answer must be a whole number.
function divide(x, y, part, tapped, { sub, story }) {
  const sum = `${x.t} ÷ ${y.t}`;
  const turned = flip(y);
  const q = reduce({ n: x.n * turned.n, d: x.d * turned.d });
  const exact = mixedTxt(q);
  const s = [];
  if (y.whole) {
    s.push(check(`What does ÷ ${y.t} mean here?`, [`Share into ${y.t} equal parts`, `Make ${y.t} lots of it`], `Share into ${y.t} equal parts`,
      `Yes. Cut ${x.t} into ${y.t} equal shares and take one.`, 'Making lots of it is multiplying. Here you divide.', { draw: { lines: [sum] } }));
    s.push(check('Will one share be more or less?', [`Less than ${x.t}`, `More than ${x.t}`], `Less than ${x.t}`,
      `Less. One share is only a part of ${x.t}.`, 'You are sharing it out, so each gets less.', { draw: { lines: [sum] } }));
  } else {
    const size = value(q);
    const more = size > 1 ? 'More than 1' : size < 1 ? 'Less than 1' : 'Exactly 1';
    s.push(check(`What does ${sum} ask?`, [`How many ${y.t} fit in ${x.t}`, `How much is ${y.t} of ${x.t}`], `How many ${y.t} fit in ${x.t}`,
      `Yes. How many lots of ${y.t} fit in ${x.t}.`, '"Of" means multiply. Divide asks how many fit.', { draw: { lines: [sum] } }));
    s.push(check('How does the answer compare with 1?', ['More than 1', 'Less than 1', 'Exactly 1'], more,
      size > 1 ? `${x.t} is bigger than ${y.t}, so more than one fits.` : size < 1 ? `${x.t} is smaller than ${y.t}, so not even one fits.` : 'Same size, so exactly one fits.',
      `Compare the sizes of ${x.t} and ${y.t}.`, { draw: { lines: [`${sum} = ?`] } }));
  }
  s.push(...convert([x, y], 0));
  if (y.whole) s.push(work(`Write ${y.t} as a fraction.`, { lines: [`${y.t} = ${y.n}/1`] }, 'A whole number goes over 1.', { step: 0 }));
  const xf = `${x.n}/${x.d}`, yf = `${y.n}/${y.d}`, tf = `${turned.n}/${turned.d}`;
  s.push(check(`Flip ${yf}. What do you get?`, [tf, yf, `${turned.n + 1}/${turned.d}`], tf,
    `${tf}. Top and bottom have swapped places.`, 'The top goes down and the bottom goes up.',
    { step: 1, only: 1, is: `1 ÷ ${yf}`, draw: { lines: [`${yf} → ?`] } }));
  s.push(work('Keep the first, flip the second.', { lines: [`${xf} ÷ ${yf} = ${xf} × ${tf}`] }, '÷ becomes ×. The first one stays.', { step: 1 }));
  const cut = cancelling(x, turned, 2);
  const product = times(cut.x, cut.y, 2);
  s.push(...cut.s);
  const short = divShort(x, y);
  const line = `${xf} × ${tf} = ${frac(product.raw)}`;
  const mine = mineFor(part, MINE);
  const final = part.answer;

  if (!story || q.d === 1) {
    const screens = finish(product, final, 3, mine);
    if (story) screens.at(-1).after = `Nothing is left over, so that is ${final} ${final === '1' ? story.one : story.many}.`;
    s.push(...screens);
    return whole1(tapped, short, s, closing(line, final, sub), final);
  }

  // The division does not come out whole: the story decides.
  const worked = tidy(product.raw, exact, 3);
  delete worked.at(-1).ans;
  worked.at(-1).after = `The sum gives ${exact}. Now read the story again.`;
  s.push(...product.s, ...worked);
  const down = Math.floor(q.n / q.d);
  const left = `${q.n - down * q.d}/${q.d}`;
  if (story.kind === 'up') {
    const up = `${down + 1}`;
    if (up !== final) throw new Error(`worked out ${up}, the answer is ${final}`);
    s.push(check(`The sum gives ${exact}. How many ${story.many}?`, [up, `${down}`], up,
      `${up}. The part left still needs a ${story.one}.`, `After ${down}, some of the way is still left.`,
      { step: 3, only: 1, is: `${down} + 1` }));
    s.push(work(`One more ${story.one} for the part left.`, { lines: [`${down} + 1 = [${up}]`] },
      `${down} ${down === 1 ? `${story.one} does` : `${story.many} do`} not reach the end.`, { step: 3, ans: final, ...mine }));
    return whole1(tapped, short, s, { draw: { lines: [`${line}`, `${down} + 1 = [${up}]`] }, sub }, final);
  }
  if (`${down}` !== final) throw new Error(`worked out ${down}, the answer is ${final}`);
  s.push(check(`How many ${story.many} are in ${exact}?`, [`${down}`, `${down + 1}`, exact], `${down}`,
    `${down}. The ${left} left over is not full.`, 'Count only the whole ones.', { step: 3, only: 1 }));
  const bars = [{ n: down, c: 'g', l: '1' }, { n: 1, c: 'w', l: left, part: value(q) - down }];
  const cap = `${down} + ${left} = ${exact}`;
  s.push(work(`Count only the ${story.many}.`, { bars, cap }, `${left} of a ${story.one.replace('full ', '')} is not full. So ${down}.`,
    { step: 3, ans: final, ...mine }));
  return whole1(tapped, short, s, { draw: { bars: [{ ...bars[0], lit: 1 }, bars[1]], cap }, sub }, final);
}

const CUPS = { kind: 'full', one: 'full cup', many: 'full cups' };
const PIECES = { kind: 'full', one: 'full piece', many: 'full pieces' };
const SHIFTS = { kind: 'full', one: 'full shift', many: 'full shifts' };
const TRIPS = { kind: 'up', one: 'trip', many: 'trips' };
const SUM = ['Work out', 'You want the answer to a dividing sum.'];
const DIVIDE = ['Divide', 'You want the answer to a dividing sum.'];
// id -> [asked (a), asked (b), what it means, story, closing line]
const ASKED = {
  't-easy-mixed-by-unit': [[SUM[0]], SUM[1]],
  't-easy-mixed-by-two': [[DIVIDE[0]], DIVIDE[1]],
  't-easy-mixed-by-small-whole': [[DIVIDE[0]], DIVIDE[1]],
  't-easy-jug-word': [['How many cups can be filled from the jug'], 'Count the cupfuls.', null, (a) => `The number of cups is ${a}.`],
  't-std-mixed-frac': [[SUM[0]], SUM[1]],
  't-std-two-mixed': [[SUM[0]], SUM[1]],
  't-std-mixed-whole': [[DIVIDE[0]], DIVIDE[1]],
  't-std-mixed-number-answer': [['as a mixed number'], 'Write it as whole ones and a fraction.'],
  't-std-wire-word': [['How many full pieces can be cut from the roll'], 'Only whole pieces count.', PIECES, (a) => `The number of full pieces is ${a}.`],
  't-exam-juice': [['How many full cups can be filled', 'How many full cups could be filled'], 'Only full cups count.', CUPS, (a) => `The number of full cups is ${a}.`],
  't-exam-wire': [['How many full pieces are cut', 'How many full pieces would be cut'], 'Only whole pieces count.', PIECES, (a) => `The number of full pieces is ${a}.`],
  't-exam-shifts': [['How many full shifts can the rover work', 'How many full shifts could it work'], 'Only whole shifts count.', SHIFTS, (a) => `The number of full shifts is ${a}.`],
  't-exam-bus': [['How many trips are needed', 'How many trips would be needed'], 'The whole route must be covered.', TRIPS, (a) => `The number of trips is ${a}.`],
};

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/')[1];
  const found = ASKED[id];
  if (!found) return null;
  const [asked, say, story, sub] = found;
  const x = operand(params.a), y = operand(index ? params.b2 : params.b);
  const by = `by ${y.t}`;
  const tapped = tapping(text, [
    item(text, 'x', x.t, 'Tap the amount you start with.', about(x)),
    item(text, 'y', y.t, 'Tap the number you divide by.', y.whole ? `It is shared into ${y.t} equal parts.` : about(y), y.whole ? { phrase: by } : { last: true }),
  ], [asked[index], say]);
  return divide(x, y, part, tapped, { story, sub: sub ? sub(part.answer) : `${x.t} ÷ ${y.t} is ${part.answer}.` });
}

function build(args) {
  const bd = recipe(args);
  return bd ? arrange(bd, args.part.id) : null;
}

const exampleText = 'Work out 2 1/2 ÷ 1 1/4.';
const example = arrange(divide(operand({ w: 2, n: 1, d: 2 }), operand({ w: 1, n: 1, d: 4 }), { answer: '2', distractors: [] },
  tapping(exampleText, [
    item(exampleText, 'x', '2 1/2', 'Tap the amount you start with.', '2 1/2 is 2 whole ones and 1 of 2 pieces.'),
    item(exampleText, 'y', '1 1/4', 'Tap the number you divide by.', '1 1/4 is 1 whole one and 1 of 4 pieces.'),
  ], ['Work out', 'You want the answer to a dividing sum.']), { sub: '2 1/2 ÷ 1 1/4 is 2.' }), 'FRAC-7.11 example');

export default {
  nodeId: 'FRAC-7.11',
  steps: ['Change to improper fractions', 'Keep the first, flip the second', 'Cancel, then multiply', 'Simplify and check the story'],
  example,
  build,
};
