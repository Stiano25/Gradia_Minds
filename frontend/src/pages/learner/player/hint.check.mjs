// Run: node --experimental-strip-types src/pages/learner/player/hint.check.mjs  (from frontend/)
import assert from 'node:assert/strict'
import { buildRoundHint, usesOnlyKnownTokens } from './hint.ts'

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
console.log('hint sanity check OK')
