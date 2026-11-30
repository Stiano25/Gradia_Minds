// Run: node --experimental-strip-types src/pages/learner/player/prettyPowers.check.mjs  (from frontend/)
import assert from 'node:assert/strict'
import { prettyPowers } from './prettyPowers.ts'

assert.equal(prettyPowers('x^2'), 'x²')
assert.equal(prettyPowers('p^12 x p^3'), 'p¹² x p³')
assert.equal(prettyPowers('5^-3'), '5⁻³')
assert.equal(prettyPowers('a^(n+1)'), 'aⁿ⁺¹')
assert.equal(prettyPowers('a^(k+1)'), 'a^(k+1)')
assert.equal(prettyPowers('a^b'), 'a^b')
assert.equal(prettyPowers('p12'), 'p12')
assert.equal(prettyPowers('3 × 10^4'), '3 × 10⁴')
console.log('prettyPowers check OK')
