// "Show me" for FRAC-7.06 (mixed numbers): one fraction each, then the shared multiplying screens in FRAC-7.04.js.
import { arrange, means, check, work } from './lib.js';
import { one, operand, answered, spot, tapping, product, assemble, withEarlier } from './FRAC-7.04.js';

const about = (o) => (o.whole ? `${o.t} is a whole number.` : means(o.o));

function times(x, y, part, text, { asked, sub, ins, say, at, area, why }) {
  const sx = at?.[0] ?? spot(text, x.t);
  const sy = at?.[1] ?? (x.t === y.t ? spot(text, y.t, true) : spot(text, y.t));
  const tapped = tapping(text, [
    { k: 'x', t: x.t, at: sx, ins: ins?.[0] ?? 'Tap one of the numbers.', say: say?.[0] ?? about(x) },
    { k: 'y', t: y.t, at: sy, ins: ins?.[1] ?? 'Tap the other number.', say: say?.[1] ?? about(y) },
  ], asked);
  return assemble(tapped, x, y, product(x, y, 'mixed', part, { area, why }), sub, part);
}

const AREA = ['What is the area', 'Area is length times width.'];
// id -> [words asked for, what they mean, closing line]
const ASKED = {
  't-easy-mixed-times-whole': ['Work out', 'You want the two numbers multiplied.'],
  't-easy-one-and-a-half': ['Multiply', 'You want the two numbers multiplied.'],
  't-easy-mixed-times-unit': ['Find the product', 'Product means the answer to a times sum.'],
  't-easy-jug-word': ['How many litres', 'You want the litres altogether.', (a) => `That is ${a} litres of milk.`],
  't-std-plain': ['Work out', 'You want the two numbers multiplied.'],
  't-std-area-word': [...AREA, (a) => `The area is ${a} square metres.`],
  't-std-whole-times-mixed': ['Work out', 'You want the two numbers multiplied.'],
  't-std-recipe-word': ['How many cups of flour', 'You want the cups for all the cakes.', (a) => `You need ${a} cups of flour.`],
  't-exam-garden-word': [...AREA, (a) => `The area is ${a} square metres.`],
  't-exam-wall-word': [...AREA, (a) => `The area is ${a} square metres.`],
  't-exam-flour-word': ['What is the mass', 'You want the mass of all the bags.', (a) => `The bags have a mass of ${a} kg.`],
  't-exam-bean-word': ['How many acres', 'You want the acres with beans.', (a) => `Beans cover ${a} acres.`],
};
// Part (b): the number to multiply the answer to (a) by.
const SECOND = {
  't-exam-garden-word': { why: 'Every square metre needs that much.', phrase: 'How much fertiliser', say: 'You want the kilograms for the whole bed.', one: 'One square metre needs this much.', ins: 'Tap the fertiliser for one square metre.', sub: (a) => `The bed needs ${a} kg of fertiliser.` },
  't-exam-wall-word': { why: 'Every square metre needs that much.', phrase: 'How many litres of paint', say: 'You want the paint for the whole wall.', one: 'One square metre needs this much.', ins: 'Tap the paint for one square metre.', sub: (a) => `The wall needs ${a} litres of paint.` },
  't-exam-flour-word': { phrase: 'What mass is that', say: 'You want the new, bigger mass.', one: 'The shop takes that many times as much.', ins: 'Tap how many times as much.', sub: (a) => `The shop buys ${a} kg.` },
  't-exam-bean-word': { phrase: 'How many acres is that', say: 'You want the acres with maize.', one: 'Maize takes that part of the bean land.', ins: 'Tap the part planted with maize.', sub: (a) => `Maize covers ${a} acres.` },
};

// A bed 1 metre wide: its area is its length. Then take the planted part.
function vegetables(params, part, text) {
  const x = operand(params.a), y = operand(params.b);
  const tapped = tapping(text, [
    { k: 'x', t: x.t, at: spot(text, x.t), ins: 'Tap the length of the bed.', say: `The bed is ${x.t} metres long.` },
    { k: 'w', t: '1 metre wide', at: text.indexOf('1 metre wide'), ins: 'Tap the width of the bed.', say: 'It is 1 metre wide.' },
    { k: 'y', t: y.t, at: spot(text, y.t, true), ins: 'Tap the part with vegetables.', say: means(y.o) },
  ], ['How many square metres', 'You want the planted area only.']);
  const body = product(x, y, 'mixed', part);
  const area = [
    check('What is the area of the whole bed?', [`${x.t}`, '1'], x.t, `${x.t} square metres: length times width.`, 'Multiply the length by the width of 1.',
      { is: `${x.t} × 1`, draw: { lines: [`${x.t} × 1 = ?`] } }),
    work('Find the area of the bed first.', { lines: [`${x.t} × 1 = ${x.t}`] }, 'Times 1 changes nothing. Then take part of it.'),
  ];
  const full = assemble(tapped, x, y, { ...body, s: [...area, ...body.s] }, `Vegetables cover ${part.answer} square metres.`, part);
  return full;
}

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/')[1];
  if (id === 't-std-vegetable-word') return vegetables(params, part, text);
  const found = ASKED[id];
  if (!found) return null;
  if (index) {
    const second = SECOND[id];
    const shown = withEarlier(text, part);
    const before = shown.slice(0, shown.indexOf('The answer to (a)'));
    const x = answered(part.earlier[0].answer);
    const y = operand(params.c);
    return times(x, y, part, shown, {
      asked: [second.phrase, second.say],
      sub: second.sub(part.answer),
      ins: ['Tap your answer from part (a).', second.ins],
      say: [`Part (a) gave ${x.t}.`, second.one],
      at: [spot(shown, x.t, true), spot(before, y.t, true)],
      why: second.why,
    });
  }
  const x = operand(params.a), y = operand(params.b);
  const [asked, say, sub] = found;
  return times(x, y, part, text, { asked: [asked, say], area: asked === AREA[0], sub: sub ? sub(part.answer) : `${x.t} × ${y.t} makes ${part.answer}.` });
}

function build(args) {
  const bd = recipe(args);
  return bd ? arrange(one(bd), args.part.id) : null;
}

const example = arrange(times(operand({ w: 1, n: 1, d: 2 }), operand({ w: 2, n: 1, d: 3 }), { answer: '3 1/2', distractors: [] }, 'Work out 1 1/2 × 2 1/3.',
  { asked: ['Work out', 'You want the two numbers multiplied.'], sub: '1 1/2 × 2 1/3 makes 3 1/2.' }), 'FRAC-7.06 example');

export default {
  nodeId: 'FRAC-7.06',
  steps: ['Change to improper fractions', 'Multiply tops and bottoms', 'Simplify', 'Write a mixed number and check it'],
  example,
  build,
};
