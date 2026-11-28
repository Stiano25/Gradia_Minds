// Run: node --experimental-strip-types scripts/check-worked-steps.mjs  (from frontend/)
// Runs workedSteps on every question in POW-9.04 and checks the value the last step arrives at equals the stored answer.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { workedSteps } from '../src/pages/learner/player/workedSteps.ts'

const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' }
const norm = (t) => String(t).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => '^' + [...m].map((c) => SUP[c]).join('')).replace(/\s+/g, '')

const node = JSON.parse(readFileSync(new URL('../public/player-data/POW-9.04.json', import.meta.url), 'utf8'))
const items = [
  ...Object.values(node.bands).flat().map((q) => ({ tag: q.id, ...q })),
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
