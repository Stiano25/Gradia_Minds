// Run: node --experimental-strip-types src/pages/learner/player/playerData.check.mjs  (from frontend/)
// Runs the hint and keypad rules over every lesson file in public/player-data.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { firstMissLead, leadText, sentence } from './firstMissLead.ts'
import { answerKeys, keypadLetters, promptLetters } from './keypadLetters.ts'
import { verifiedWorkedSteps } from './workedSteps.ts'
import { answerBoxes, joinValue } from './answerBoxes.ts'
import { closeSlip, markAnswer, sameValue } from './marking.ts'
import { composePrompt } from './parts.ts'

const dir = new URL('../../../../public/player-data/', import.meta.url)
const nodes = readdirSync(dir)
  .filter((f) => f.endsWith('.json') && f !== 'index.json')
  .map((f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8')))
assert.ok(nodes.length > 50)

// Band questions (and the parts beside them) are read as the player's hints read them: with the earlier parts.
const banded = (n) => [...Object.values(n.bands).flat(), ...Object.values(n.partners ?? {}).flat()].map((q) => ({ ...q, prompt: composePrompt(q) }))
const itemsOf = (n) => [...banded(n), n.youDoCheck, ...n.weDo].filter((q) => q.answer !== null)
const lone = (s) => [...String(s ?? '').matchAll(/(?<![A-Za-z])([a-z])(?![A-Za-z])/g)].map((m) => m[1])
/** Broken joins: "??", "?.", ".?", exactly two dots. */
const BROKEN = /\?\?|\?\.|\.\?|(?<!\.)\.\.(?!\.)|Did you /

// ---- A: every step label reads as a sentence, wherever it is used ----
let labels = 0
for (const n of nodes) {
  for (const step of n.steps) {
    labels++
    const s = sentence(step.label)
    assert.doesNotMatch(s, BROKEN, `${n.nodeId} ${step.label}`)
    assert.match(s, /[.?!]$/)
    for (const matched of [true, false]) {
      const lead = firstMissLead({ prompt: 'x', wrote: '12', matched, stepId: step.id, steps: n.steps, worked: null })
      assert.doesNotMatch(leadText(lead), BROKEN, `${n.nodeId} ${step.label}`)
    }
    const hit = firstMissLead({ prompt: 'x', wrote: '12', matched: true, stepId: step.id, steps: n.steps, worked: null })
    assert.equal(hit.saw, 'I can see 12.')
    assert.equal(hit.nudge, `${s} Check that step.`)
  }
}

// ---- A and B: every question, with each listed mistake, an unknown wrong answer, and no known step ----
let leads = 0
for (const n of nodes) {
  for (const q of itemsOf(n)) {
    const worked = verifiedWorkedSteps(q)
    const cases = [
      { matched: false, stepId: null },
      { matched: true, stepId: null },
      { matched: false, stepId: q.stepId ?? n.steps[0]?.id ?? null },
      ...(q.distractors ?? []).map((d) => {
        const m = n.mistakes.find((x) => x.id === d.mistakeId)
        return { matched: true, stepId: m?.stepId ?? d.failingStep ?? null, did: m?.did }
      }),
    ]
    for (const c of cases) {
      const lead = firstMissLead({ prompt: q.prompt, wrote: '987654', steps: n.steps, worked, answer: q.answer, ...c })
      const text = leadText(lead)
      leads++
      assert.doesNotMatch(text, BROKEN, `${n.nodeId} ${q.prompt}\n${text}`)
      assert.doesNotMatch(text, /Read the question again|Does your answer follow it/)
      assert.ok(lead.nudge.trim(), `${n.nodeId} empty nudge`)
      // An unknown wrong answer is never told a result that only the answer holds.
      if (!c.matched && !c.stepId && worked) {
        const value = worked[worked.length - 1].value
        const given = [q.prompt, ...n.steps.map((s) => s.label)].join(' ')
        const shown = `${lead.saw} ${lead.nudge}`
        if (value.length > 1 && !given.includes(value)) assert.ok(!shown.includes(value), `${n.nodeId} leaks ${value}: ${shown}`)
      }
    }
  }
}

// ---- F: a letter key only when the answer, an accepted form or a listed wrong answer needs it ----
let kept = 0
let removed = 0
const untypeable = new Set()
for (const n of nodes) {
  for (const q of itemsOf(n)) {
    const needs = [q.answer, ...(q.accepted ?? []), ...(q.distractors ?? []).map((d) => d.value)]
    const before = promptLetters(q.prompt)
    const after = keypadLetters(q.prompt, needs)
    kept += after.length
    removed += before.length - after.length
    for (const l of lone(q.answer)) {
      if (before.includes(l)) assert.ok(after.includes(l), `${n.nodeId} lost ${l}: ${q.prompt}`)
      else untypeable.add(n.nodeId)
    }
    for (const d of q.distractors ?? []) for (const l of lone(d.value)) if (before.includes(l)) assert.ok(after.includes(l), `${n.nodeId} lost ${l}`)
  }
}
assert.deepEqual(keypadLetters('A tank has edges of 2 m. How many cubic metres?', ['8', '8.0']), [])
assert.deepEqual(keypadLetters('Simplify p^4 × p^3', ['p^7']), ['p'])

// ---- Every answer can be typed with the keys shown, and what is typed marks correct ----
const KEY_TEXT = { minus: ['-'], plus: ['+'], dot: ['.'], fraction: ['/'], caret: ['^'], times10: ['×10^'], recurring: ['(', ')'] }
/** "4 pieces", "15 litres per minute": answers with units are handled by the content (bare number accepted). */
const UNIT_ANSWER = /^\d[\d ./]*\s[a-z]{2,}( per [a-z]+)?$/
const MIXED = /^-?\d+ \d+\/\d+$/
let typed = 0
let mixed = 0
let glued = 0
const stuck = []
for (const n of nodes) {
  for (const q of itemsOf(n)) {
    if (UNIT_ANSWER.test(q.answer)) continue
    const needs = [q.answer, ...(q.accepted ?? []), ...(q.distractors ?? []).map((d) => d.value)]
    const { words, comma, space, times } = answerKeys(needs, n.keys)
    const keys = words ?? [
      ...'0123456789',
      ...n.keys.flatMap((k) => KEY_TEXT[k]),
      ...keypadLetters(q.prompt, needs),
      ...(comma ? [','] : []),
      ...(times ? ['×'] : []),
      ...(space ? [' '] : []),
    ]
    const canType = (s) => {
      const ok = [true]
      for (let i = 1; i <= s.length; i++) ok[i] = keys.some((k) => ok[i - k.length] && s.slice(i - k.length, i) === k)
      return ok[s.length]
    }
    // One box per number: each number is typed into its own box and the boxes make the answer.
    const boxes = answerBoxes(q.prompt, q.answer)
    if (boxes) {
      const numbers = q.answer.split(/\s+and\s+|,\s+|\s+:\s+/)
      if (numbers.every(canType) && markAnswer(joinValue(numbers, boxes), q, n.nudges).status === 'correct') typed++
      else stuck.push(`${n.nodeId}: ${q.answer}`)
      continue
    }
    // Spaces are only typed inside a mixed number; "x 10^" is typed with the ×10^ key.
    let forms = [q.answer, ...(q.accepted ?? [])].map((f) =>
      MIXED.test(f) ? f : f.replace(/\s+/g, '').replace(/−/g, '-').replace(/x10\^/, '×10^'))
    // A list must be typed with commas: run-together digits ("310") do not count.
    if (comma) forms = forms.filter((f) => f.includes(',') && !f.includes('and'))
    // "37,000" is one number, typed without its comma.
    else forms = forms.map((f) => f.replace(/,(?=\d{3})/g, ''))
    if (forms.some((f) => canType(f) && markAnswer(f, q, n.nudges).status === 'correct')) typed++
    else stuck.push(`${n.nodeId}: ${q.answer}`)
    for (const f of [q.answer, ...(q.accepted ?? [])].filter((x) => !comma && MIXED.test(x) && n.keys.includes('fraction'))) {
      mixed++
      assert.ok(canType(f) && markAnswer(f, q, n.nudges).status === 'correct', `${n.nodeId} mixed number ${f}`)
    }
    // Run the digits of a list or a mixed number together: that is a different answer.
    if (comma || MIXED.test(q.answer)) {
      const run = q.answer.replace(/,|\band\b|\s/g, '')
      // 1 3/10 run together is 13/10, its improper form: listed as accepted, so rightly correct.
      if (!(q.accepted ?? []).includes(run)) {
        glued++
        assert.notEqual(markAnswer(run, q, n.nudges).status, 'correct', `${n.nodeId} ${q.answer} accepts ${run}`)
      }
    }
  }
}
assert.deepEqual(stuck, [], 'answers that cannot be typed')
assert.deepEqual(answerKeys(['no']).words, answerKeys(['yes']).words)
assert.equal(answerKeys(['5,000,000']).comma, false)
assert.equal(answerKeys(['9.6 x 10^-4']).times, false)
assert.equal(answerKeys(['10/3', '3 1/3'], ['fraction']).space, true)
// The same answer spelled with other spacing still matches; run-together digits do not.
const status = (input, answer, accepted = []) => markAnswer(input, { answer, accepted }).status
const list = ['3 and 10', '3, 10', '3 10']
for (const s of ['3,10', '3, 10', '3 , 10', '3 and 10', '3 10']) assert.equal(status(s, '3 and 10', list), 'correct', s)
assert.notEqual(status('310', '3 and 10', list), 'correct')
assert.equal(status('600,200', '600 and 200', ['600, 200']), 'correct')
for (const s of ['5000000', '5 000 000', '5,000,000']) assert.equal(status(s, '5,000,000'), 'correct', s)
assert.equal(status('3 - 1', '3-1'), 'correct')
assert.equal(status('2×3 × 5', '2 × 3 × 5'), 'correct')
assert.equal(status('3  1 / 3', '3 1/3'), 'correct')
assert.notEqual(status('31/3', '3 1/3', ['10/3']), 'correct')
assert.equal(sameValue('2 1/3', '21/3'), false)
console.log(`typeable answers: ${typed}, mixed-number spellings ${mixed}, run-together rejected ${glued}`)

// ---- C: the close-sheet number line uses the question's own numbers ----
assert.deepEqual(closeSlip('25', { answer: '-25', accepted: [] }).line, { kind: 'sign', size: '25', typedNegative: false })
assert.deepEqual(closeSlip('-1.5', { answer: '1.5', accepted: [] }).line, { kind: 'sign', size: '1.5', typedNegative: true })
assert.deepEqual(closeSlip('8.16', { answer: '8.17', accepted: [], round: { places: 2 }, exact: '8.169' }).line, {
  kind: 'rounding', low: '8.16', half: '8.165', high: '8.17', exact: '8.169', at: closeSlip('8.16', { answer: '8.17', accepted: [], round: { places: 2 }, exact: '8.169' }).line.at,
})
assert.equal(closeSlip('7200000', { answer: '7300000', accepted: [], round: { nearest: 100000 }, exact: '7281831' }).line.half, '7250000')
assert.equal(closeSlip('6.1', { answer: '6.2', accepted: [], round: { places: 1 }, exact: '6.1525' }).line.exact, '6.152…')

console.log(`player-data check OK: ${nodes.length} lessons, ${labels} step labels, ${leads} hints; letter keys kept ${kept}, removed ${removed}`)
console.log(`lessons with an answer letter the prompt gives no key for (unchanged): ${[...untypeable].join(', ') || 'none'}`)
