// "Show me" for FRAC-7.05 (fraction × fraction). The multiplying screens are the shared ones in FRAC-7.04.js.
import { arrange, means } from './lib.js';
import { operand, answered, spot, tapping, product, assemble, withEarlier } from './FRAC-7.04.js';

const part2 = {
  't-exam-farm-word': ['How much of the harvested maize is sold.', 'what fraction of the whole farm', (a) => `${a} of the whole farm grew the sold maize.`],
  't-exam-station-word': ['How much of those labs are biology labs.', 'What fraction of the whole station', (a) => `${a} of the whole station is biology labs.`],
  't-exam-plot-word': ['How much of the maize is sold.', 'what fraction of the whole plot', (a) => `${a} of the whole plot grew the sold maize.`],
  't-exam-cloth-word': ['How much of the uniform cloth is red.', 'What fraction of the whole roll', (a) => `${a} of the whole roll is red.`],
};

// id -> [words asked for, what they mean, closing line]
const ASKED = {
  't-easy-half-of-unit': ['Work out', 'You want the result of the times.'],
  't-easy-unit-times': ['Multiply', 'You want the two fractions multiplied.'],
  't-easy-of-simple': ['Find', 'You want a part of a part.'],
  't-std-part-of-part': ['What is', 'You want a part of a part of the field.', (a) => `That is ${a} of the field.`],
  't-std-plain': ['Multiply', 'You want the two fractions multiplied.'],
  't-std-cancel-first': ['Cancel a common factor first', 'Make the numbers smaller before you multiply.'],
  't-easy-class-word': ['What fraction of the whole class', 'You want a fraction of everyone.', (a) => `${a} of the class are girls who walk.`],
  't-std-maize-word': ['What fraction of the whole farm', 'You want a fraction of all the farm.', (a) => `${a} of the farm has been harvested.`],
  't-std-area-word': ['What is the area', 'Area is length times width.', (a) => `The area is ${a} square metres.`],
  't-exam-farm-word': ['What fraction of the whole farm', 'You want a fraction of all the farm.', (a) => `${a} of the farm is harvested.`],
  't-exam-station-word': ['What fraction of the whole station', 'You want a fraction of the whole station.', (a) => `${a} of the station is lab space in use.`],
  't-exam-plot-word': ['What fraction of the whole plot', 'You want a fraction of all the plot.', (a) => `${a} of the plot is under maize.`],
  't-exam-cloth-word': ['What fraction of the whole roll', 'You want a fraction of all the roll.', (a) => `The uniform uses ${a} of the roll.`],
};

function times(x, y, part, text, asked, sub, opts) {
  const sx = spot(text, x.t);
  // The same fraction twice: the second one is further on.
  const sy = x.t === y.t ? spot(text, y.t, true) : spot(text, y.t);
  const tapped = tapping(text, [
    { k: 'x', t: x.t, at: sx, ins: 'Tap one of the fractions.', say: means(x.o) },
    { k: 'y', t: y.t, at: sy, ins: 'Tap the other fraction.', say: means(y.o) },
  ], asked);
  return assemble(tapped, x, y, product(x, y, 'fraction', part, opts), sub, part);
}

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/')[1];
  const found = ASKED[id];
  if (!found) return null;
  if (index) {
    const [say, asked, sub] = part2[id];
    const shown = withEarlier(text, part);
    const x = operand(params.c), y = answered(part.earlier[0].answer);
    const sx = spot(shown.slice(0, shown.indexOf('The answer to (a)')), x.t, true);
    const tapped = tapping(shown, [
      { k: 'x', t: x.t, at: sx, ins: 'Tap the new fraction.', say },
      { k: 'y', t: y.t, at: spot(shown, y.t, true), ins: 'Tap your answer from part (a).', say: `It is a part of the ${y.t} from (a).` },
    ], [asked, 'The answer is measured against the whole thing.']);
    return assemble(tapped, x, y, product(x, y, 'fraction', part), sub(part.answer), part);
  }
  const x = operand(params.a), y = operand(params.b);
  const [asked, say, sub] = found;
  return times(x, y, part, text, [asked, say], sub ? sub(part.answer) : `${x.t} × ${y.t} makes ${part.answer}.`, { cancel: id === 't-std-cancel-first', area: id === 't-std-area-word' });
}

function build(args) {
  const bd = recipe(args);
  return bd ? arrange(bd, args.part.id) : null;
}

const example = arrange(times(operand({ n: 1, d: 2 }), operand({ n: 3, d: 4 }), { answer: '3/8', distractors: [] }, 'Find 1/2 of 3/4.',
  ['Find', 'You want a part of a part.'], '1/2 of 3/4 is 3/8.'), 'FRAC-7.05 example');

export default {
  nodeId: 'FRAC-7.05',
  steps: ['Multiply the tops', 'Multiply the bottoms', 'Simplify', 'Check the size makes sense'],
  example,
  build,
};
