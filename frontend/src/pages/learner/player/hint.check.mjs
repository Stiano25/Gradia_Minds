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
// Notes with foreign numbers are cut back to a clean clause or hidden, never rewritten
assert.equal(softenNote('multiplied 7 × 3', 'Evaluate 8^3.', '24'), undefined)
assert.equal(softenNote('added the powers (like 2 + 5)', 'Evaluate 8^3.', '24'), 'added the powers')
assert.equal(softenNote('7³ means three 7s multiplied together, not 7 times 3.', 'Evaluate 8^3.', '24'), undefined)
assert.equal(softenNote('The power counts the factors. So 7^3 is 7 × 7 × 7.', 'Evaluate 8^3.', '24'), 'The power counts the factors')
assert.equal(softenNote('You read −(−4) as −4.', 'Work out 2 − (−9).', '-7'), undefined)
assert.equal(softenNote('You moved left for the 5', 'Work out 2 + 9.', '-7'), undefined)
assert.equal(softenNote('the 1st and 3rd digits go together', 'Is 5,291 divisible by 11?', 'yes'), 'the 1st and 3rd digits go together')
assert.equal(softenNote('used the test for 3 and 9 on its own', 'Is 5,291 divisible by 11?', 'yes'), 'used the test for 3 and 9 on its own')
assert.equal(softenNote('The test for 8 reads the last three digits. 816 ÷ 8 = 102.', 'Is 5,291 divisible by 11?', 'yes'), 'The test for 8 reads the last three digits')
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
