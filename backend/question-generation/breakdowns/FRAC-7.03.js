// "Show me" for FRAC-7.03 (subtract). The screens are the shared ones in FRAC-7.02.js.
import { arrange, reduce } from './lib.js';
import { addSubtract, parse } from './FRAC-7.02.js';

const sub = (o, p) => reduce({ n: (o.w * o.d + o.n) * p.d - (p.w * p.d + p.n) * o.d, d: o.d * p.d });

function recipe({ template, params, part, index, text }) {
  const id = template.id.split('/')[1];
  let items, sign = '−';
  if (id === 't-exam-tank-word') {
    items = index ? [parse(part.earlier[0].answer), params.c] : [params.a, params.b];
  } else if (id === 't-exam-mixed-borrow') items = [params.a, params.b];
  else if (id === 't-exam-rover-word') items = index ? [{ w: 0, ...sub(params.x, params.y) }, params.z] : [params.x, params.y];
  else if (id === 't-exam-check-back' && index) { items = [{ w: 0, ...sub(params.x, params.y) }, params.y]; sign = '+'; }
  else items = [params.x, params.y];
  return addSubtract({ items, sign, template, part, index, text });
}

function build(args) {
  const bd = recipe(args);
  return bd ? arrange(bd, args.part.id) : null;
}

const x = { w: 0, n: 3, d: 4 }, y = { w: 0, n: 1, d: 3 };
const example = arrange(addSubtract({ items: [x, y], sign: '−', part: { answer: '5/12', distractors: [] }, text: 'Work out 3/4 take away 1/3.' }), 'FRAC-7.03 example');

export default {
  nodeId: 'FRAC-7.03',
  steps: ['Find a common bottom', 'Rewrite each fraction', 'Subtract the tops', 'Borrow and simplify'],
  example,
  build,
};
