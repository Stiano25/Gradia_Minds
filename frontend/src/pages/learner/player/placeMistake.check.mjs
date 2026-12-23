// Run: node --experimental-strip-types src/pages/learner/player/placeMistake.check.mjs  (from frontend/)
import assert from 'node:assert/strict'
import { placeUnmatched, lineValue } from './placeMistake.ts'

const same = (a, b) => a.replace(/\s+/g, '') === b.replace(/\s+/g, '')
const worked = [
  { stepId: 's1', title: 'a', lines: ['27 × 4 = 108'] },
  { stepId: 's2', title: 'b', lines: ['2 + 1 = 3 places', '0.108'], value: '0.108' },
]
assert.equal(lineValue('27 × 4 = 108.'), '108')

// typed value on a line of step s1: the step is placed, no mistake is named
let r = placeUnmatched({ typed: '108', nodeId: 'N-7.01', worked, same })
assert.deepEqual(r, { mistakeId: 'unlisted', failingStepId: 'N-7.01/s1' })

r = placeUnmatched({ typed: '3 places', nodeId: 'N-7.01', worked, same })
assert.deepEqual(r, { mistakeId: 'unlisted', failingStepId: 'N-7.01/s2' })

// no match, or no worked steps: unplaced
assert.deepEqual(placeUnmatched({ typed: '999', nodeId: 'N-7.01', worked, same }), { mistakeId: 'unlisted', failingStepId: null })
assert.deepEqual(placeUnmatched({ typed: '108', nodeId: 'N-7.01', worked: null, same }), { mistakeId: 'unlisted', failingStepId: null })

console.log('placeMistake sanity check OK')
