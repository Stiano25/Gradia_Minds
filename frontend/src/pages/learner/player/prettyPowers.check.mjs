// Run: node --experimental-strip-types src/pages/learner/player/prettyPowers.check.mjs  (from frontend/)
import assert from 'node:assert/strict'
import { prettyPowers } from './prettyPowers.ts'
import { mathRuns, powerParts } from './mathRuns.ts'

assert.equal(prettyPowers('x^2'), 'x²')
assert.equal(prettyPowers('p^12 x p^3'), 'p¹² x p³')
assert.equal(prettyPowers('5^-3'), '5⁻³')
assert.equal(prettyPowers('a^(n+1)'), 'aⁿ⁺¹')
assert.equal(prettyPowers('a^(k+1)'), 'a^(k+1)')
assert.equal(prettyPowers('a^b'), 'a^b')
assert.equal(prettyPowers('p12'), 'p12')
assert.equal(prettyPowers('3 × 10^4'), '3 × 10⁴')
const pills = (t) => mathRuns(prettyPowers(t)).filter((r) => r.math).map((r) => r.text)
assert.deepEqual(pills('I can see 2^3 × 2^2 = 2^5. Try again.'), ['2³ × 2² = 2⁵'])
assert.deepEqual(pills('3^3 is right, but evaluate wants a 2^2.'), ['3³', '2²'])
assert.deepEqual(pills('2^3 = 2×2×2 = 8'), ['2³ = 2×2×2 = 8'])
assert.deepEqual(pills('Total = 2^10 × 2^3 KB'), ['2¹⁰ × 2³'])
assert.deepEqual(pills('Put it together: 63p^4q^2'), ['63p⁴q²'])
assert.deepEqual(pills('Keep going: 2 × 2 × 2 = ? Indices: 2 + 1 = 3'), [])
assert.deepEqual(pills('a^(k+1)'), ['a^(k+1)'])
const line = 'So (2^3)^2 is not p^4.'
assert.equal(mathRuns(prettyPowers(line)).map((r) => r.text).join(''), prettyPowers(line))
assert.deepEqual(powerParts('2¹⁰ × a'), [{ text: '2', sup: false }, { text: '10', sup: true }, { text: ' × a', sup: false }])
console.log('prettyPowers check OK')
