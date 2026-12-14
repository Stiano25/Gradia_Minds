// Run: node --experimental-strip-types src/pages/learner/player/parts.check.mjs  (from frontend/)
// Multi-part questions: parts are served together, in order, and no answer shows before its part is settled.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { composePrompt, findQ, nextPart, nodeRoom, partsOf, pickQuestion, serveNodeSlot } from './parts.ts'

const dir = new URL('../../../../public/player-data/', import.meta.url)
const nodes = readdirSync(dir)
  .filter((f) => f.endsWith('.json') && f !== 'index.json')
  .map((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8')))
assert.ok(nodes.length > 50)

const BANDS = ['easy', 'standard', 'exam']
const answerLines = (text) => text.split('\n').filter((l) => /(^|\) )(Your answer|Answer):/.test(l))

// ---- the text on screen ----
let later = 0
for (const n of nodes) {
  for (const b of BANDS) {
    for (const q of [...n.bands[b], ...(n.partners?.[b] ?? [])]) {
      assert.doesNotMatch(q.prompt, /Answer:/, `${n.nodeId} ${q.id}`)
      assert.equal(findQ(n, q.id, b), q)
      const before = (q.part ?? 1) - 1
      assert.equal(answerLines(composePrompt(q, [])).length, before)
      if (!before) continue
      later++
      const typed = Array.from({ length: before }, (_, i) => `typed${i}`)
      assert.deepEqual(answerLines(composePrompt(q, typed)), typed.map((t) => `Your answer: ${t}`))
      assert.deepEqual(answerLines(composePrompt(q, typed.map(() => null))), q.earlier.map((e) => `Answer: ${e.answer}`))
      assert.ok(composePrompt(q, typed).endsWith(q.stem ? q.prompt.slice(q.stem.length + 1) : q.prompt))
    }
  }
}

// ---- rounds: the same calls the player makes ----
const SIZE = 5
const PLANS = [[], [1], [2], [3], [4], [1, 3], [2, 4], [3, 4], [1, 2]]
let rounds = 0
let whole = 0
for (const n of nodes) {
  for (const band of BANDS) {
    for (let start = 0; start < 60; start += 7) {
      for (const extraAt of PLANS) {
        let plan = Array.from({ length: SIZE }, (_, i) => (extraAt.includes(i) ? { kind: 'review', nodeId: `x${i}` } : { kind: 'node', nodeId: n.nodeId }))
        let extraPicks = Object.fromEntries(extraAt.map((i) => [i, { nodeId: `x${i}`, qId: 'q', band: 'easy' }]))
        let cursors = { easy: start, standard: start, exam: start }
        const asked = []
        const qs = []
        const missed = start % 2 ? n.steps[start % n.steps.length].id : null
        let pending = null
        let pendingBand = band
        for (let idx = 0; idx < SIZE; idx++) {
          let q = pending
          if (!q) {
            if (plan[idx].kind !== 'node') continue
            const served = serveNodeSlot({ node: n, plan, extraPicks, idx, band, asked, qs, missedStep: missed, cursors })
            assert.ok(served, `${n.nodeId} ${band}: nothing to ask at ${idx + 1}`)
            ;({ q, plan, extraPicks, cursors } = served)
            pendingBand = served.band
            assert.ok((q.part ?? 1) === 1, `${n.nodeId} ${q.id} is a later part asked first`)
            const size = partsOf(n, pendingBand, q).length
            assert.ok(size <= nodeRoom(plan, idx))
            assert.ok(plan.slice(idx, idx + size).every((s) => s.kind === 'node'), `${n.nodeId} ${q.id} split by another lesson`)
            if (size > 1) whole++
          }
          asked.push(composePrompt(q))
          qs.push(q)
          pending = nextPart(n, pendingBand, q)
          if (pending) assert.equal(pending.part, q.part + 1)
        }
        assert.equal(pending, null, `${n.nodeId} ${band}: a question was cut by the end of the round`)
        assert.equal(plan.length, SIZE)
        assert.equal(plan.filter((s) => s.kind !== 'node').length, extraAt.length)
        for (const [i, p] of Object.entries(extraPicks)) assert.equal(plan[i].nodeId, p.nodeId)
        rounds++
      }
    }
    // A review or probe slot holds one question, so it only ever gets a one-part one.
    for (let start = 0; start < 60; start++) {
      const hit = pickQuestion(n, band, [], { easy: start, standard: start, exam: start }, [], null, 1)
      assert.ok(hit && !hit.q.group, `${n.nodeId} ${band}: no one-part question`)
    }
  }
}
console.log(`parts check OK: ${nodes.length} lessons, ${later} later parts, ${rounds} rounds, ${whole} multi-part questions asked whole`)
