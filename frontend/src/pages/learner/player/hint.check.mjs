// Run: node --experimental-strip-types src/pages/learner/player/hint.check.mjs  (from frontend/)
import assert from 'node:assert/strict'
import { buildRoundHint, usesOnlyKnownTokens, softenNote } from './hint.ts'
import { firstMissLead, leadText } from './firstMissLead.ts'

const base = { stepNumber: 2, stepLabel: 'Add the powers.', prompt: 'Evaluate 5^2.', wrongAnswer: '10' }
// Foreign numerals (from a p^4 example) are dropped
let h = buildRoundHint({ ...base, did: 'multiplied p^4 by 4' })
assert.equal(h.did, undefined)
assert.equal(h.text, 'Look again at step 2: Add the powers.')
// Clean did is kept
h = buildRoundHint({ ...base, did: 'multiplied the base by the power' })
assert.equal(h.did, 'multiplied the base by the power')
assert.equal(h.text, 'Look again at step 2: Add the powers.')
// Missing reveals / step
h = buildRoundHint({ ...base, stepNumber: null, stepLabel: null, did: null })
assert.equal(h.text, 'Look again at the steps.')
assert.ok(usesOnlyKnownTokens('use 5', 'Evaluate 5^2.', '10'))
assert.ok(!usesOnlyKnownTokens('use 7', 'Evaluate 5^2.', '10'))
// Notes with foreign numbers are softened, not hidden
assert.equal(softenNote('multiplied 7 × 3', 'Evaluate 8^3.', '24'), 'multiplied the numbers')
assert.equal(softenNote('added the powers (like 2 + 5)', 'Evaluate 8^3.', '24'), 'added the powers')
assert.equal(softenNote('multiplied the base by the power', 'Evaluate 8^3.', '24'), 'multiplied the base by the power')
// Generic first miss uses this question's numbers
const steps = [{ id: 'a/s1', label: 'Write the number as three factors: n × n × n (not n × 3)' }]
let l = firstMissLead({ prompt: 'Evaluate 7^3.', wrote: '5', matched: false, stepId: null, steps, worked: null, answer: '343' })
assert.match(leadText(l), /7 × 7 × 7 \(not 7 × 3\)/)
l = firstMissLead({ prompt: 'Evaluate 7^3.', wrote: '7', matched: false, stepId: null, steps, worked: null, answer: '343' })
assert.match(l.saw, /You wrote 7, which is a number already in the question/)
l = firstMissLead({ prompt: 'Write the reciprocal of 3/4.', wrote: '3/4', matched: false, stepId: null, steps, worked: null, answer: '4/3' })
assert.equal(l.saw, 'That looks flipped: the top and bottom swapped.')
l = firstMissLead({ prompt: 'Evaluate 7^3.', wrote: '5', matched: false, stepId: 'a/s1', steps, worked: null, answer: '343', commonSlip: 'multiplied the base by the power' })
assert.match(l.saw, /^A common slip here: multiplied/)
console.log('hint sanity check OK')
