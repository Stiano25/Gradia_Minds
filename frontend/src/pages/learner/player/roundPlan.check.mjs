// Run: node --experimental-strip-types src/pages/learner/player/roundPlan.check.mjs  (from frontend/)
import assert from 'node:assert/strict'
import { planRound, parseNodeId, recordPractised, scoreRoundAnswer } from './roundPlan.ts'

const practised = (nodeId, lastReviewedAt = null) => ({ nodeId, lastPractisedAt: 1000, lastReviewedAt })

// parseNodeId reads family and grade from the node id
assert.deepEqual(parseNodeId('POW-9.04'), { family: 'POW', grade: 9 })
assert.equal(parseNodeId('nope'), null)

// First round: all 5 from this lesson
{
  const plan = planRound({
    currentNodeId: 'POW-9.04', roundNumber: 1,
    practised: [practised('FRAC-7.02')],
    playableNodeIds: ['POW-9.04', 'FRAC-7.02', 'INT-9.02'],
    random: () => 0.5,
  })
  assert.equal(plan.length, 5)
  assert.ok(plan.every((s) => s.kind === 'node' && s.nodeId === 'POW-9.04'))
}

// Second round: 3 node + 1 review + 1 probe
{
  const plan = planRound({
    currentNodeId: 'POW-9.04', roundNumber: 2,
    practised: [practised('FRAC-7.02')],
    playableNodeIds: ['POW-9.04', 'FRAC-7.02', 'INT-9.02'],
    random: () => 0.5,
  })
  assert.deepEqual(plan.map((s) => s.kind).sort(), ['node', 'node', 'node', 'probe', 'review'])
  assert.deepEqual(plan[0], { kind: 'node', nodeId: 'POW-9.04' })
  assert.equal(plan.find((s) => s.kind === 'review').nodeId, 'FRAC-7.02')
  assert.equal(plan.find((s) => s.kind === 'probe').nodeId, 'INT-9.02')
}

// Review picks the one reviewed longest ago (never reviewed comes first)
{
  const plan = planRound({
    currentNodeId: 'POW-9.04', roundNumber: 2,
    practised: [practised('FRAC-7.02', 500), practised('WHL-7.15', null)],
    playableNodeIds: ['POW-9.04', 'FRAC-7.02', 'WHL-7.15'],
    random: () => 0.5,
  })
  assert.equal(plan.find((s) => s.kind === 'review').nodeId, 'WHL-7.15')
}

// No probe candidate but two practised lessons: the probe slot becomes a second review from a different lesson
{
  const plan = planRound({
    currentNodeId: 'POW-9.04', roundNumber: 2,
    practised: [practised('FRAC-7.02'), practised('WHL-7.15')],
    playableNodeIds: ['POW-9.04', 'FRAC-7.02', 'WHL-7.15'], // both grade 7, so no grade-9 probe
    random: () => 0.5,
  })
  const reviews = plan.filter((s) => s.kind === 'review')
  assert.equal(reviews.length, 2)
  assert.equal(new Set(reviews.map((s) => s.nodeId)).size, 2)
  assert.equal(plan.filter((s) => s.kind === 'probe').length, 0)
  assert.equal(plan.filter((s) => s.kind === 'node').length, 3)
}

// One practised lesson, no probe candidate: 4 node + 1 review
{
  const plan = planRound({
    currentNodeId: 'POW-9.04', roundNumber: 2,
    practised: [practised('FRAC-7.02')],
    playableNodeIds: ['POW-9.04', 'FRAC-7.02'],
    random: () => 0.5,
  })
  assert.equal(plan.filter((s) => s.kind === 'review').length, 1)
  assert.equal(plan.filter((s) => s.kind === 'node').length, 4)
  assert.equal(plan.filter((s) => s.kind === 'probe').length, 0)
}

// No practised and no playable probe: every slot falls back to this lesson
{
  const plan = planRound({
    currentNodeId: 'POW-9.04', roundNumber: 2,
    practised: [],
    playableNodeIds: ['POW-9.04'],
    random: () => 0.5,
  })
  assert.ok(plan.every((s) => s.kind === 'node' && s.nodeId === 'POW-9.04'))
}

// Extra questions never land in position 1 (many random seeds)
for (let i = 0; i < 200; i++) {
  const plan = planRound({
    currentNodeId: 'POW-9.04', roundNumber: 2,
    practised: [practised('FRAC-7.02')],
    playableNodeIds: ['POW-9.04', 'FRAC-7.02', 'INT-9.02'],
    random: Math.random,
  })
  assert.equal(plan[0].kind, 'node')
}

// Score rule: a node/review question always counts once in the total.
assert.deepEqual(scoreRoundAnswer('node', 0, 'correct'), { score: 1, total: 1 })
assert.deepEqual(scoreRoundAnswer('node', 0, 'wrong'), { score: 0, total: 1 })
assert.deepEqual(scoreRoundAnswer('node', 0, 'wrong_form'), { score: 0, total: 1 })
assert.deepEqual(scoreRoundAnswer('node', 1, 'correct'), { score: 0, total: 0 })
// Server weakest-first picks win over the old rule, carry their band, skip the current and unplayable lessons
{
  const base = {
    currentNodeId: 'POW-9.04', roundNumber: 2,
    practised: [practised('FRAC-7.02', 500), practised('WHL-7.15', null)],
    playableNodeIds: ['POW-9.04', 'FRAC-7.02', 'WHL-7.15'],
    random: () => 0.5,
  }
  const plan = planRound({ ...base, reviewPicks: [{ nodeId: 'POW-9.04', band: 'exam' }, { nodeId: 'GONE-9.01', band: 'exam' }, { nodeId: 'FRAC-7.02', band: 'standard' }] })
  const review = plan.find((s) => s.kind === 'review')
  assert.equal(review.nodeId, 'FRAC-7.02')
  assert.equal(review.band, 'standard')
  // Empty list: old rule, band easy
  const old = planRound({ ...base, reviewPicks: [] }).find((s) => s.kind === 'review')
  assert.equal(old.nodeId, 'WHL-7.15')
  assert.equal(old.band, 'easy')
  // Two reviews take two different server picks
  const two = planRound({ ...base, playableNodeIds: ['POW-9.04', 'FRAC-7.02', 'WHL-7.15'], reviewPicks: [{ nodeId: 'FRAC-7.02', band: 'exam' }, { nodeId: 'WHL-7.15', band: 'standard' }] })
    .filter((s) => s.kind === 'review')
  assert.deepEqual(two.map((s) => s.nodeId).sort(), ['FRAC-7.02', 'WHL-7.15'])
}

assert.deepEqual(scoreRoundAnswer('node', 1, 'wrong'), { score: 0, total: 0 })
assert.deepEqual(scoreRoundAnswer('review', 0, 'correct'), { score: 1, total: 1 })
assert.deepEqual(scoreRoundAnswer('review', 0, 'wrong'), { score: 0, total: 1 })
assert.deepEqual(scoreRoundAnswer('review', 0, 'wrong_form'), { score: 0, total: 1 })
assert.deepEqual(scoreRoundAnswer('review', 1, 'correct'), { score: 0, total: 0 })
// A probe counts only when right on the first try.
assert.deepEqual(scoreRoundAnswer('probe', 0, 'correct'), { score: 1, total: 1 })
assert.deepEqual(scoreRoundAnswer('probe', 0, 'wrong'), { score: 0, total: 0 })
assert.deepEqual(scoreRoundAnswer('probe', 0, 'wrong_form'), { score: 0, total: 0 })
assert.deepEqual(scoreRoundAnswer('probe', 1, 'correct'), { score: 0, total: 0 })
assert.deepEqual(scoreRoundAnswer('probe', 1, 'wrong'), { score: 0, total: 0 })

// recordPractised keeps the previous lastReviewedAt.
assert.deepEqual(recordPractised([], 'POW-9.04', 2000), [{ nodeId: 'POW-9.04', lastPractisedAt: 2000, lastReviewedAt: null }])
assert.deepEqual(
  recordPractised([practised('POW-9.04', 500), practised('FRAC-7.02')], 'POW-9.04', 2000),
  [{ nodeId: 'FRAC-7.02', lastPractisedAt: 1000, lastReviewedAt: null }, { nodeId: 'POW-9.04', lastPractisedAt: 2000, lastReviewedAt: 500 }]
)

console.log('roundPlan sanity check OK')
