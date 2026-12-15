// Run: node --experimental-strip-types src/pages/learner/player/mathFraction.check.mjs  (from frontend/)
import assert from 'node:assert/strict'
import { splitFractions, hasFraction } from './mathFraction.ts'

const kinds = (t) => splitFractions(t).filter((s) => s.kind !== 'text').map((s) => s.kind + ':' + s.raw)
const joined = (t) => splitFractions(t).map((s) => (s.kind === 'text' ? s.text : s.raw)).join('')

// Fractions
assert.deepEqual(kinds('Add 3/4 and 1/2'), ['frac:3/4', 'frac:1/2'])
assert.deepEqual(kinds('(3/4)'), ['frac:3/4'])
assert.deepEqual(kinds('1/2 + 1/3 = 5/6.'), ['frac:1/2', 'frac:1/3', 'frac:5/6'])
const mixed = splitFractions('Write 1 1/33 now')[1]
assert.equal(mixed.kind, 'frac'); assert.equal(mixed.whole, '1'); assert.equal(mixed.n, '1'); assert.equal(mixed.d, '33')
const m2 = splitFractions('2 1/2')[0]
assert.equal(m2.whole, '2'); assert.equal(m2.n, '1'); assert.equal(m2.d, '2')
assert.equal(splitFractions('x 3/4')[1].whole, '')
// Not fractions
for (const t of ['12/05/2024', 'Born 12/05/2024', '60 km/h', '5 m/s', 'a/b', 'x/2', 'ratio 3:4', '0.5/2', '1,000/2', '3/4th', '1/2.5', 'x1/2', '3/', '/4']) {
  assert.equal(hasFraction(t), false, t)
}
// Recurring decimals
assert.deepEqual(kinds('Write 0.8(3) as a fraction'), ['rec:0.8(3)'])
assert.deepEqual(kinds('0.(27) and 2.(45)'), ['rec:0.(27)', 'rec:2.(45)'])
const r = splitFractions('0.1(45)')[0]
assert.equal(r.head, '0.1'); assert.equal(r.rep, '45')
assert.equal(splitFractions('0.(27)')[0].head, '0.')
for (const t of ['(3) apples', 'Question (3)', 'f(3)', '0.8(3)x', 'step 3 (4)', '10(5)']) assert.equal(hasFraction(t), false, t)
// Joining gives the text back
for (const t of ['Add 3/4 and 1 1/2 = 0.(27) ok', '12/05/2024', 'plain']) assert.equal(joined(t), t)
console.log('mathFraction ok')
