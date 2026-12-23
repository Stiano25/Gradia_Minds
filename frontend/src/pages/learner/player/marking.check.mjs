// Run: node --experimental-strip-types src/pages/learner/player/marking.check.mjs  (from frontend/)
import assert from 'node:assert/strict'
import { markAnswer } from './marking.ts'

// The export keeps only the asked form in `accepted`; an equal value in another form is nudged, never marked right or wrong.
const mixed = { answer: '2 1/4', accepted: ['2 1/4'] }
assert.equal(markAnswer('2 1/4', mixed).status, 'correct')
assert.equal(markAnswer('9/4', mixed).status, 'nudge')
assert.equal(markAnswer('2.25', mixed).status, 'nudge')
const fraction = { answer: '1/5', accepted: ['1/5'] }
assert.equal(markAnswer('1/5', fraction).status, 'correct')
assert.equal(markAnswer('0.2', fraction).status, 'nudge')
assert.equal(markAnswer('2/5', fraction).status, 'wrong')
console.log('marking check OK')
