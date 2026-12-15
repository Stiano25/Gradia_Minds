// Run: node --experimental-strip-types src/pages/learner/player/prettyOps.check.mjs  (from frontend/)
import assert from 'node:assert/strict'
import { prettyOps, partLetters } from './prettyOps.ts'
import { prettyPowers } from './prettyPowers.ts'

// Converted
assert.equal(prettyOps('5.63 x 3.5 - 2.3'), '5.63 × 3.5 − 2.3')
assert.equal(prettyOps('4 x 6 = 24'), '4 × 6 = 24')
assert.equal(prettyOps('4x6'), '4×6')
assert.equal(prettyOps('(2 + 1) x 4'), '(2 + 1) × 4')
assert.equal(prettyOps('2³ x 3'), '2³ × 3')
assert.equal(prettyOps('1/2 x 4'), '1/2 × 4')
assert.equal(prettyOps('10 - 3 - 2'), '10 − 3 − 2')
assert.equal(prettyOps('0.38 x 10⁻⁴'), '0.38 × 10⁻⁴')
assert.equal(prettyPowers('0.38 x 10^-4'), '0.38 × 10⁻⁴')
// Left alone
assert.equal(prettyOps('Read pages 3-4 today'), 'Read pages 3-4 today')
assert.equal(prettyOps('well-known and ten - or so'), 'well-known and ten - or so')
assert.equal(prettyOps('The answer is -3'), 'The answer is -3')
assert.equal(prettyOps('5 + -3'), '5 + -3')
assert.equal(prettyOps('Born 12-05-2024'), 'Born 12-05-2024')
assert.equal(prettyOps('Box x is 5'), 'Box x is 5')
assert.equal(prettyOps('3x + 2'), '3x + 2')
assert.equal(prettyOps('x 10'), 'x 10')
assert.equal(prettyOps('p¹² x p³'), 'p¹² x p³')
assert.equal(prettyOps('next 2 weeks'), 'next 2 weeks')
assert.equal(prettyOps('size 3 - big'), 'size 3 - big')
// Part letters
assert.equal(partLetters('Intro\na First check the idea: what is it?'), 'Intro\n(a) First check the idea: what is it?')
assert.equal(partLetters('(a) Already done'), '(a) Already done')
assert.equal(partLetters('a tailor uses cloth'), 'a tailor uses cloth')
console.log('prettyOps check OK')
