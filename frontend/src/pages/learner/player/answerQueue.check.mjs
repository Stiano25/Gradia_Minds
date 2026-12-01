// Run: node --experimental-strip-types src/pages/learner/player/answerQueue.check.mjs  (from frontend/)
import assert from 'node:assert/strict'
import { queueKey, capQueue, appendAnswer, removeAcknowledged, acknowledgedIds } from './answerQueue.ts'

const r = (id) => ({ client_answer_id: id })

// Queue is per learner
assert.equal(queueKey('learner-a'), 'gradia-answer-queue:learner-a')
assert.notEqual(queueKey('learner-a'), queueKey('learner-b'))

// Only acknowledged ids are removed
let rows = [r('a1'), r('a2'), r('a3')]
assert.deepEqual(removeAcknowledged(rows, ['a2']).map((x) => x.client_answer_id), ['a1', 'a3'])
assert.deepEqual(removeAcknowledged(rows, ['a1', 'a3']).map((x) => x.client_answer_id), ['a2'])
assert.deepEqual(acknowledgedIds({ saved: ['a1'], rejected: [{ clientAnswerId: 'a2', reason: 'bad' }] }), ['a1', 'a2'])

// Answers added during a send are kept: the batch is acked, the new one stays
const batch = Array.from({ length: 50 }, (_, i) => r(`b${i + 1}`))
const withNew = appendAnswer(batch, r('new'))
const after = removeAcknowledged(withNew, batch.map((x) => x.client_answer_id))
assert.deepEqual(after.map((x) => x.client_answer_id), ['new'])

// 2000 limit, oldest dropped
const many = Array.from({ length: 2100 }, (_, i) => r(`q${i}`))
assert.equal(capQueue(many).length, 2000)
assert.equal(capQueue(many)[0].client_answer_id, 'q100')
assert.equal(appendAnswer(Array.from({ length: 2000 }, (_, i) => r(`x${i}`)), r('extra')).length, 2000)

console.log('answerQueue sanity check OK')
