// Run: node --experimental-strip-types scripts/check-worked-steps.mjs  (from frontend/)
// Runs workedSteps on every question in POW-9.04 and INT-9.02 and checks the value the last step arrives at equals the stored answer.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { workedSteps, verifiedWorkedSteps } from '../src/pages/learner/player/workedSteps.ts'
import { firstMissLead } from '../src/pages/learner/player/firstMissLead.ts'
import { usesOnlyKnownTokens } from '../src/pages/learner/player/hint.ts'
import { mathRuns } from '../src/pages/learner/player/mathRuns.ts'
import { composePrompt } from '../src/pages/learner/player/parts.ts'

const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' }
const norm = (t) => String(t).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => '^' + [...m].map((c) => SUP[c]).join('')).replace(/\s+/g, '')

const node = JSON.parse(readFileSync(new URL('../public/player-data/POW-9.04.json', import.meta.url), 'utf8'))
const items = [
  ...Object.values(node.bands).flat().map((q) => ({ tag: q.id, ...q, prompt: composePrompt(q) })),
  ...node.weDo.filter((w) => w.answer !== null).map((w, i) => ({ tag: `weDo[${i}]`, ...w })),
]
let pass = 0
const failed = []
const fellBack = new Set()
let counted = 0
for (const q of items) {
  const isBand = !q.tag.startsWith('weDo')
  if (isBand) counted++
  const steps = workedSteps(q)
  let ok = false
  let why = ''
  if (!steps) why = 'null'
  else {
    const last = steps[steps.length - 1]
    const accepted = [q.answer, ...(q.accepted ?? [])].map(norm)
    ok = last.value !== undefined && accepted.includes(norm(last.value))
    if (!ok) why = `value ${last.value} vs ${q.answer}`
    if (ok) assert.ok(steps.every((s) => s.title && s.lines.length), `${q.tag}: empty step`)
  }
  if (ok) {
    if (isBand) pass++
  } else {
    failed.push(`${q.tag} ${q.templateId ?? ''} ${JSON.stringify(q.prompt)} -> ${why}`)
    fellBack.add(q.templateId ?? q.tag)
  }
}
console.log(`worked steps: ${pass} of ${counted} band questions passed; weDo items checked too (${items.length - counted})`)
if (failed.length) {
  console.log(failed.join('\n'))
  console.log('fall back:', [...fellBack].join(', '))
  process.exit(1)
}

// First-miss lead: for every band question and each of its distractors, the lead is generated without throwing and
// never contains the final answer as a standalone value.
const escRe = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
let leads = 0
const leaks = []
const samples = []
for (const q of items.filter((x) => !x.tag.startsWith('weDo'))) {
  const worked = verifiedWorkedSteps(q)
  for (const d of q.distractors ?? []) {
    const m = node.mistakes.find((x) => x.id === d.mistakeId)
    const stepId = m?.stepId ?? d.failingStep ?? null
    const did = m?.did && usesOnlyKnownTokens(m.did, q.prompt, d.value) ? m.did : undefined
    const lead = firstMissLead({ prompt: q.prompt, wrote: d.value, did, matched: true, stepId, steps: node.steps, worked, answer: q.answer })
    leads++
    const text = norm([lead.saw, lead.nudge].join(' ')).replace(/\u2014/g, ' ')
    const wroteN = norm(d.value)
    const bad = [q.answer, ...(q.accepted ?? [])].map(norm).filter(Boolean).filter((a) => {
      // The learner's own wrong input is allowed to appear; remove it before looking for the answer.
      const rest = text.split(wroteN).join(' ')
      return new RegExp(`(?<![\\w^.+-])${escRe(a)}(?![\\w^]|\\.\\d)`).test(rest)
    })
    if (bad.length) leaks.push(`${q.tag} wrote ${d.value}: ${bad.join('|')} in "${[lead.saw, lead.nudge].join(' ')}"`)
    if (samples.length < 400) samples.push({ q: q.prompt, wrote: d.value, text: [lead.saw, lead.stepNo ? `[Step ${lead.stepNo}]` : '', lead.nudge].filter(Boolean).join(' ') })
  }
}
console.log(`first-miss leads: ${leads} generated, ${leaks.length} contain the answer`)

// Right value, wrong form: "Evaluate 4^3 × 4^3" answered 4^6 says so and never states 4096.
{
  const base = { steps: node.steps, matched: false, stepId: null, worked: null }
  const a = firstMissLead({ ...base, prompt: 'Evaluate 4^3 × 4^3.', wrote: '4^6', answer: '4096' })
  const t = [a.saw, a.nudge].join(' ')
  assert.equal(a.kind, 'sameValue')
  assert.ok(/is right!/.test(a.saw) && /evaluate wants a number/.test(a.saw), t)
  assert.ok(/Keep going: 4 × 4 × 4 × 4 × 4 × 4 = \?/.test(a.nudge), t)
  assert.ok(!/4096/.test(t), t)
  const e = firstMissLead({ ...base, prompt: 'Evaluate 2^2 × 2^1.', wrote: '2^3', answer: '8' })
  assert.equal(e.kind, 'sameValue')
  assert.equal(e.nudge, 'Keep going: 2 × 2 × 2 = ?')
  const b = firstMissLead({ ...base, prompt: 'Evaluate 4^3 × 4^3.', wrote: '4⁶', answer: '4096' })
  assert.equal(b.kind, 'sameValue')
  const c = firstMissLead({ ...base, prompt: 'Express 4^3 × 4^3 as a single power of 4.', wrote: '4096', answer: '4^6' })
  assert.equal(c.kind, 'sameValue')
  assert.ok(!/\^6|⁶/.test([c.saw, c.nudge].join(' ')))
  const d = firstMissLead({ ...base, prompt: 'Evaluate 4^3 × 4^3.', wrote: '4^5', answer: '4096' })
  assert.notEqual(d.kind, 'sameValue')
  assert.ok(!/Good try|Look again/i.test([d.saw, d.nudge].join(' ')))
  console.log('equal-form leads ok:', JSON.stringify(a))
}
// INT-9.02: every band question, the lesson check and every We do line has worked steps that reach the stored answer,
// and no first-miss lead (matched or not, for any step) states that answer.
{
  const int = JSON.parse(readFileSync(new URL('../public/player-data/INT-9.02.json', import.meta.url), 'utf8'))
  const all = [
    ...Object.values(int.bands).flat().map((q) => ({ tag: q.id, ...q, prompt: composePrompt(q) })),
    ...int.weDo.map((w, i) => ({ tag: `weDo[${i}]`, ...w })),
    { tag: 'youDo', ...int.youDoCheck },
  ]
  const bad = []
  let n = 0
  for (const q of all) {
    const worked = verifiedWorkedSteps(q)
    if (!worked) {
      bad.push(`${q.tag} ${q.templateId ?? ''} ${JSON.stringify(q.prompt)}: no verified worked steps`)
      continue
    }
    assert.ok(worked.every((s) => s.title && s.lines.length), `${q.tag}: empty step`)
    const tries = [
      ...(q.distractors ?? []).map((d) => ({ wrote: d.value, m: int.mistakes.find((x) => x.id === d.mistakeId), matched: true })),
      ...int.steps.map((s) => ({ wrote: '999', m: { stepId: s.id }, matched: false })),
    ]
    for (const t of tries) {
      const stepId = t.m.stepId
      const did = t.m.did && usesOnlyKnownTokens(t.m.did, q.prompt, t.wrote) ? t.m.did : undefined
      const lead = firstMissLead({ prompt: q.prompt, wrote: t.wrote, did, matched: t.matched, stepId, steps: int.steps, worked, answer: q.answer })
      n++
      assert.ok(lead.stepNo !== null && lead.nudge, `${q.tag}: lead without a step or nudge`)
      assert.ok(!/looks like a two/.test(lead.saw), lead.saw)
      const rest = norm([lead.saw, lead.nudge].join(' ')).split(norm(t.wrote)).join(' ')
      const leak = [q.answer, ...(q.accepted ?? [])].map(norm).filter((a) => new RegExp(`(?<![\\w^.+-])${escRe(a)}(?![\\w^]|\\.\\d)`).test(rest))
      if (leak.length) bad.push(`${q.tag} wrote ${t.wrote}: ${leak.join('|')} in "${[lead.saw, lead.nudge].join(' ')}"`)
    }
  }
  console.log(`INT-9.02: ${all.length} questions, ${n} first-miss leads, ${bad.length} problems`)
  if (bad.length) {
    console.log(bad.slice(0, 30).join('\n'))
    process.exit(1)
  }
  // Signed numbers are set in the maths pill for integer lessons only.
  const pills = (t, signed) => mathRuns(t, signed).filter((r) => r.math).map((r) => r.text)
  assert.deepEqual(pills('I can see −24. (−4) × (−3) = 12', true), ['−24', '(−4) × (−3) = 12'])
  assert.deepEqual(pills('I can see −24. (−4) × (−3) = 12', false), [])
  if (process.env.SHOW_INT) for (const q of all.filter((_, i) => i % 15 === 0)) console.log(JSON.stringify(q.prompt), JSON.stringify(verifiedWorkedSteps(q)))
}
if (process.env.SHOW_LEADS) for (const x of samples.filter((_, i) => i % 40 === 0)) console.log(JSON.stringify(x))
if (leaks.length) {
  console.log(leaks.join('\n'))
  process.exit(1)
}
