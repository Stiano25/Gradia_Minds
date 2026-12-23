// "Show me" for DEC-R.01: × or ÷ by 10, 100, 1000. One move of the point for each zero.
import { dec, trim, read, places, mark, asks, key, check, work, mineFor, finish, chart } from './lib.js';

const U = 6; // the template keeps every number in millionths
const show = (v) => trim(dec(v, U));
// d × or ÷ 10, zeros times, one line for each.
function moves(start, zeros, times) {
  let { n, p } = read(start);
  const lines = [];
  for (let i = 0; i < zeros; i++) {
    const from = trim(dec(n, p));
    if (times && p) p--; else if (times) n *= 10; else p++;
    lines.push(`${from} ${times ? '×' : '÷'} 10 = ${trim(dec(n, p))}`);
  }
  const end = trim(dec(n, p));
  lines[lines.length - 1] = lines.at(-1).replace(/= (.*)$/, '= [$1]');
  return { lines, end };
}

// The working screens: count the zeros, pick the way, move, check the size.
function solve(start, by, times, served, { why } = {}) {
  const zeros = String(by).length - 1;
  const { lines, end } = moves(start, zeros, times);
  const way = times ? 'Right' : 'Left';
  const step = times ? 1 : 2;
  const filled = times ? zeros > read(start).p : end.startsWith('0.0') || zeros > String(start).length;
  const mine = mineFor(served, {
    1: 'Count the zeros again. Each zero is one move.',
    2: 'One move for each zero, and no more.',
    3: 'The point has to move. The number cannot stay the same.',
    4: `Check the way. ${times ? 'Times moves the point right' : 'Divide moves the point left'}.`,
  });
  return {
    lines,
    end,
    s: [
      ...(why ? [work(why[0], { lines: [why[1]] }, why[2])] : []),
      check(`How many zeros are in ${by}?`, ['1', '2', '3'], String(zeros), `Yes. So the point moves ${places(zeros)}.`, 'Count only the zeros.', { step: 0, is: Array(zeros).fill('1').join(' + ') }),
      work('Each zero means one move.', { lines: zeros === 1 ? ['10 has one zero', 'The point moves one place'] : [`${by} = ${Array(zeros).fill('10').join(' × ')}`] },
        zeros === 1 ? 'The point moves one place for each zero.' : 'Each ten moves the point one place.', { step: 0 }),
      work('Know which way to move.', { lines: ['Times: the point moves right', 'Divide: the point moves left'] }, 'Times makes it bigger. Divide makes it smaller.', { step }),
      check('Which way does the point move here?', ['Right', 'Left'], way, `${way}. This sum ${times ? 'multiplies' : 'divides'}.`, 'Look for times or divide.', { step, only: 1, draw: { lines: [`${start} ${times ? '×' : '÷'} ${by}`] } }),
      // The point stays where it is on the chart, so it is the digits that are seen to move.
      work(`Point moves ${places(zeros)} ${way.toLowerCase()}: watch the digits.`,
        { chart: chart([start, end], { tags: ['start', `${times ? '×' : '÷'} ${by}`] }), cap: `${start} ${times ? '×' : '÷'} ${by} = [${end}]` },
        `Digits move ${places(zeros)} ${times ? 'left' : 'right'}. ${filled ? 'A zero fills each empty place.' : `So the point looks moved ${way.toLowerCase()}.`}`, { step, ...mine }),
      work('Check the size.', { lines: [`[${end}] is ${times ? 'bigger' : 'smaller'} than ${start}`] }, `${times ? 'Times made it bigger' : 'Dividing made it smaller'}, so it makes sense.`, { step: 3 }),
    ],
  };
}

const TAP = (t, say, extra) => mark('start', t, 'g', 'Tap the number you start with.', say, extra);
const BY = (t, say, ins = 'Tap what you work with.', extra = {}) => mark('by', t, 'y', ins, say, extra);

function make(id, v, part, index, text) {
  const x = show(v);
  const out = (p) => {
    const body = solve(p.start, p.by, p.times, part, p);
    return finish({ part, shown: p.shown ?? text, marks: p.marks, short: p.short, s: body.s, lines: body.lines, sub: p.sub(body.end) });
  };
  const plain = (by, times, lead) => out({
    start: x, by, times,
    marks: [
      TAP(x, `This is the number: ${x}.`, { after: lead }),
      BY(String(by), times ? `Here you multiply by ${by}.` : `Here you divide by ${by}.`, undefined, { last: true }),
    ],
    sub: (a) => `The answer is ${a}.`,
  });
  // A change of unit: the question says how many small units make one big one.
  const unit = (p) => out({
    start: x, by: p.by, times: p.times,
    why: ['Read the unit line.', p.rule, p.say],
    marks: [TAP(p.from, `You have ${p.from}.`), BY(p.link, 'This links the two units.', 'Tap how the units are linked.'), asks(p.asked, p.asksFor)],
    short: ['Write ', key('start', p.from, 'g'), ` in ${p.to}.`],
    sub: (a) => p.sub(a),
  });
  switch (id) {
    case 'e-times10': return plain(10, true);
    case 'e-times100': return plain(100, true);
    case 'e-divide10': return plain(10, false);
    case 's-times1000': return plain(1000, true);
    case 's-divide100': return plain(100, false);
    case 's-divide1000': return plain(1000, false);
    case 'e-gram': return unit({ from: `${x} g`, to: 'kilograms', link: '1 kg = 1000 g', by: 1000, times: false, rule: '1000 grams make 1 kilogram', say: 'Grams to kilograms: divide by 1000.', asked: 'the mass in kilograms', asksFor: 'The same mass, counted in kilograms.', sub: (a) => `The mass is ${a} kg.` });
    case 's-cm': return unit({ from: `${x} m`, to: 'centimetres', link: '1 m = 100 cm', by: 100, times: true, rule: '1 metre is 100 centimetres', say: 'Metres to centimetres: times 100.', asked: 'the length in centimetres', asksFor: 'The same length, counted in centimetres.', sub: (a) => `The length is ${a} cm.` });
    case 's-km': return unit({ from: `${x} km`, to: 'metres', link: '1 km = 1000 m', by: 1000, times: true, rule: '1 kilometre is 1000 metres', say: 'Kilometres to metres: times 1000.', asked: 'the length in metres', asksFor: 'The same length, counted in metres.', sub: (a) => `The length is ${a} m.` });
    case 'x-pencil': {
      const cm = show(v * 100), line = show(v * 10000);
      if (index === 0) return unit({ from: `${x} m`, to: 'cm', link: '1 m = 100 cm', by: 100, times: true, rule: '1 metre is 100 centimetres', say: 'Metres to centimetres: times 100.', asked: 'the length of one pencil in cm', asksFor: 'One pencil, counted in centimetres.', sub: (a) => `One pencil is ${a} cm.` });
      if (index === 1) {
        return out({
          start: cm, by: 100, times: true,
          shown: `${text} The answer to (a) is ${cm}.`,
          marks: [
            mark('start', cm, 'g', 'Tap one pencil in cm.', `One pencil is ${cm} cm.`, { after: 'The answer to (a) is ' }),
            BY('100', '100 pencils: multiply by 100.', 'Tap how many pencils there are.'),
            asks('How long is the line in cm', 'The whole line, in centimetres.'),
          ],
          short: [key('by', '100', 'y'), ' pencils of ', key('start', cm, 'g'), ' cm. How long is the line?'],
          sub: (a) => `The line is ${a} cm.`,
        });
      }
      return out({
        start: line, by: 100, times: false,
        why: ['(b) asked how long 100 pencils are.', `${cm} × 100 = ${line}`, 'That is the answer to (b).'],
        shown: `${text} The answer to (a) is ${cm}.`,
        marks: [
          mark('start', cm, 'g', 'Tap one pencil in cm.', `One pencil is ${cm} cm.`, { after: 'The answer to (a) is ' }),
          asks('the length of the line in metres', 'The same line, counted in metres.'),
        ],
        short: ['(b) laid 100 pencils of ', key('start', cm, 'g'), ' cm. Write that line in metres.'],
        sub: (a) => `The line is ${a} m.`,
      });
    }
    case 'x-flour': {
      if (index === 0) return unit({ from: `${x} kg`, to: 'grams', link: '1 kg = 1000 g', by: 1000, times: true, rule: '1 kilogram is 1000 grams', say: 'Kilograms to grams: times 1000.', asked: 'the mass of one bag in grams', asksFor: 'One bag, counted in grams.', sub: (a) => `One bag is ${a} g.` });
      return out({
        start: x, by: 100, times: true,
        marks: [
          TAP(`${x} kg`, `One bag is ${x} kg.`),
          BY('100', '100 bags: multiply by 100.', 'Tap how many bags there are.'),
          asks('in kilograms', 'The mass of all the bags, in kilograms.'),
        ],
        short: [key('by', '100', 'y'), ' bags of ', key('start', `${x} kg`, 'g'), '. Find the mass in kg.'],
        sub: (a) => `100 bags are ${a} kg.`,
      });
    }
    case 'x-robot': {
      if (index === 0) return unit({ from: `${x} m`, to: 'cm', link: 'cm', by: 100, times: true, rule: '1 metre is 100 centimetres', say: 'Metres to centimetres: times 100.', asked: 'the distance of one step', asksFor: 'One step, counted in centimetres.', sub: (a) => `One step is ${a} cm.` });
      return out({
        start: x, by: 100, times: true,
        marks: [
          TAP(`${x} m`, `One step is ${x} m.`),
          BY('100', '100 steps: multiply by 100.', 'Tap how many steps there are.'),
          asks('How far does the arm move', 'All the steps together.'),
        ],
        short: [key('by', '100', 'y'), ' steps of ', key('start', `${x} m`, 'g'), '. How far, in metres?'],
        sub: (a) => `The arm moves ${a} m.`,
      });
    }
    default: return null;
  }
}

function build({ template, params, part, index, text }) {
  return make(template.id.split('/')[1], params.v, part, index, text);
}

const example = make('e-times100', 3500000, { answer: '350', distractors: [] }, 0, 'Multiply 3.5 by 100.');

export default {
  nodeId: 'DEC-R.01',
  steps: ['Count the zeros', 'To multiply', 'To divide', 'Check the size'],
  example,
  build,
};
