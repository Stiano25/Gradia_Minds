import test from 'node:test';
import assert from 'node:assert/strict';
import { evalExpr, checkLine } from '../concept-brain/lessons/lib/sums.js';
import { validateLesson, validateAll } from '../concept-brain/lessons/validate.js';
import { generateFromText } from '../concept-brain/lessons/build-modules.js';
import { loadBrain } from '../concept-brain/lessons/lib/parse.js';

const val = (s) => { const v = evalExpr(s); return v.d === 1n ? String(v.n) : `${v.n}/${v.d}`; };

test('evaluator: fractions, mixed numbers, exponents', () => {
  assert.equal(val('3/4 + 2/3'), '17/12');
  assert.equal(val('(2+3/4) + (1+5/6)'), '55/12');
  assert.equal(val('2^-2'), '1/4');
  assert.equal(val('(2/3)^-2'), '9/4');
  assert.equal(val('-2^2'), '-4');
  assert.equal(val('0.25 + 1/4'), '1/2');
  assert.equal(val('1 - 0.1 - 0.2'), '7/10');
});

test('evaluator: functions', () => {
  assert.equal(val('gcd(12, 18)'), '6');
  assert.equal(val('lcm(4, 6)'), '12');
  assert.equal(val('mod(17, 5)'), '2');
  assert.equal(val('sqrt(49/4)'), '7/2');
  assert.equal(val('cbrt(-27)'), '-3');
  assert.equal(val('abs(-3/4)'), '3/4');
  assert.equal(val('digitsum(1234)'), '10');
  assert.equal(val('sf(0.004567, 2)'), '23/5000');
});

test('evaluator: sqrt(2) throws, division by zero throws', () => {
  assert.throws(() => evalExpr('sqrt(2)'), /not exact/);
  assert.throws(() => evalExpr('1/0'));
  assert.throws(() => evalExpr('2 +'));
});

test('evaluator: round is half-up on the exact value', () => {
  assert.equal(val('round(2.5, 0)'), '3');
  assert.equal(val('round(1.005, 2)'), '101/100');
  assert.equal(val('round(2.345, 2)'), '47/20');
  assert.equal(val('round(-2.5, 0)'), '-3');
  assert.equal(val('round(1234, -2)'), '1200');
});

test('checkLine: = and != and a wrong claim', () => {
  assert.equal(checkLine('3/4 + 2/3 = 17/12').ok, true);
  assert.equal(checkLine('3/4 + 2/3 != 5/7').ok, true);
  assert.equal(checkLine('# a comment').ok, true);
  assert.equal(checkLine('').ok, true);
  assert.equal(checkLine('3/4 + 2/3 = 5/7').ok, false);
  assert.equal(checkLine('3/4 + 2/3 != 17/12').ok, false);
  assert.equal(checkLine('sqrt(2) = 1').ok, false);
});

const ID = 'FRAC-7.03';
const GOOD = `# FRAC-7.03 · Subtract fractions and mixed numbers
Family: Fractions (FRAC) · Level 7.03 · Hard prerequisites: FRAC-7.02 (add fractions) · Bands 4/5/4 · KICD-checked · Status: generated draft from FRAC-7.02
**Why this node:** subtracting needs the same common bottom as adding.

## Step boxes
| ID | Step the learner types | If this step fails, step down to |
|---|---|---|
| FRAC-7.03/s1 | Find a common denominator | WHL-7.15 |
| FRAC-7.03/s2 | Rewrite each fraction with it | FRAC-7.01 |
| FRAC-7.03/s3 | Subtract the tops, keep the bottom | stay (FRAC-7.03) |

## I do
**Example A: 3/4 - 1/3**
1. LCM of 4 and 3 is 12. 3/4 = 9/12 and 1/3 = 4/12.
2. 9/12 - 4/12 = **5/12**
3. ~~3/4 - 1/3 = 2/1~~ (margin note: "2/1 is bigger than 3/4. Subtracting can't make it bigger.")

**Example B: 2 1/2 - 3/4**
1. 2 1/2 = 5/2 = 10/4. 10/4 - 3/4 = **7/4**

## You do (check) — typed
**5/6 - 1/4** Answer: **7/12**

## We do
1. 3/4 - 1/2 = **1/4**
2. 5/6 - 1/3 = **1/2**

## You do — rounds of 5 (illustration)
- Easy: 3/4 - 1/4 (1/2).
- Standard: 2/3 - 1/5 (7/15).
- Exam-style: "Work out 5/6 - 1/4. [2 marks]" (7/12).

## Re-teach
- **Diagram: fraction bars.** Template: \`fractionBars\`.
- **Analogy: same size pieces.** Count only matching slices.

## Mistake map
| ID | Wrong answer (for 5/6 - 1/4) | What they did | Failing step | Reveals | Feedback |
|---|---|---|---|---|---|
| FRAC-7.03/m1 | 4/2 | subtracted tops and bottoms | FRAC-7.03/s1 | FRAC-7.03 | "Is 4/2 smaller than 5/6?" |
| FRAC-7.03/m2 | 4/12 | did not rescale | s2 | FRAC-7.01 (equivalent fractions) | "Both need the same bottom." |
| FRAC-7.03/m3 | 10/12 | left 1/4 alone | s2 | FRAC-7.01 | "Rewrite both." |
| FRAC-7.03/m4 | 1/2 | cancelled wrongly | s3 | FRAC-7.02, ROOT-add-and-subtract-whole-numbers | "Check the tops." |

## Wording variations
"Subtract", "Take away", "Find the difference".

## Contexts
Kenya: shared chapati. World: pizza. Future: rover battery.

## Checked sums
\`\`\`sums
3/4 - 1/3 = 5/12
9/12 - 4/12 = 5/12
(2+1/2) - 3/4 = 7/4
5/6 - 1/4 = 7/12
3/4 - 1/2 = 1/4
5/6 - 1/3 = 1/2
3/4 - 1/4 = 1/2
2/3 - 1/5 = 7/15
(5-1)/(6-4) != 7/12
(5-1)/12 != 7/12
10/12 != 7/12
5/6 - 1/4 != 1/2
\`\`\`
`;

const brain = loadBrain();
const run = (text) => validateLesson(text, ID, brain);
const codes = (r) => r.errors.map((e) => e.code);

test('a small valid lesson passes the validator', () => {
  const r = run(GOOD);
  assert.deepEqual(r.errors, []);
});

test('validator catches a bad sum', () => {
  const r = run(GOOD.replace('5/6 - 1/4 = 7/12', '5/6 - 1/4 = 8/12'));
  assert.ok(codes(r).includes('sum-fail'));
});

test('validator catches an unknown reveal id', () => {
  const r = run(GOOD.replace('| FRAC-7.01 | "Rewrite both." |', '| FRAC-9.99 | "Rewrite both." |'));
  assert.ok(codes(r).includes('reveal-id'));
});

test('validator catches a missing section', () => {
  const r = run(GOOD.replace(/## Contexts\n[^\n]*\n\n/, ''));
  assert.ok(codes(r).includes('section-missing'));
});

test('validator catches a forbidden word', () => {
  const r = run(GOOD.replace('shared chapati', 'shared chapati with Kai'));
  assert.ok(codes(r).includes('forbidden-word'));
  assert.ok(!codes(run(GOOD.replace('shared chapati', 'a skill of Kaiser'))).includes('forbidden-word'));
});

test('validator catches a wrong node id and a failing step that is not in the lesson', () => {
  assert.ok(codes(validateLesson(GOOD, 'FRAC-7.04', brain)).includes('header-id'));
  assert.ok(codes(run(GOOD.replace('| s3 | "Check', '| s9 | "Check').replace('| s2 | FRAC-7.01 | "Rewrite both."', '| FRAC-7.03/s9 | FRAC-7.01 | "Rewrite both."'))).includes('mistake-step'));
});

test('module generation is deterministic and has the pending shape', () => {
  const a = generateFromText(GOOD, ID);
  assert.equal(a, generateFromText(GOOD, ID));
  const data = JSON.parse(a.slice(a.indexOf('export default ') + 'export default '.length).replace(/;\s*$/, ''));
  assert.equal(data.pending, true);
  assert.equal(data.source, 'lesson');
  assert.deepEqual(data.steps, ['FRAC-7.03/s1', 'FRAC-7.03/s2', 'FRAC-7.03/s3']);
  assert.deepEqual(data.mistakes['FRAC-7.03/m2'].reveals, ['FRAC-7.01']);
  assert.deepEqual(data.mistakes['FRAC-7.03/m4'].reveals, ['FRAC-7.02', 'ROOT-add-and-subtract-whole-numbers']);
  assert.equal(data.mistakes['FRAC-7.03/m2'].step, 'FRAC-7.03/s2');
  assert.equal(data.mistakes['FRAC-7.03/m1'].feedback, 'Is 4/2 smaller than 5/6?');
});

test('validateAll passes on whatever lessons exist (none is fine)', () => {
  const r = validateAll();
  assert.deepEqual(r.errors, []);
});
