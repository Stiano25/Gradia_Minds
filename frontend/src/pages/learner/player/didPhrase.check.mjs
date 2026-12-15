// Run: node --experimental-strip-types src/pages/learner/player/didPhrase.check.mjs  (from frontend/)
// Prints every pool `did` note as it reads in the hint, and flags any that do not begin with "You".
import { readdirSync, readFileSync } from 'node:fs'
import { didPhraseForCheck } from './firstMissLead.ts'

const dir = new URL('../../../../../backend/question-generation/pools/', import.meta.url)
const seen = new Set()
const dids = (v) => {
  if (Array.isArray(v)) v.forEach(dids)
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) (k === 'did' && typeof x === 'string' ? seen.add(x) : dids(x))
}
for (const f of readdirSync(dir).filter((n) => n.endsWith('.json'))) dids(JSON.parse(readFileSync(new URL(f, dir), 'utf8')))
let broken = 0
for (const d of seen) {
  const out = didPhraseForCheck(d)
  const ok = /^you /i.test(out)
  if (!ok) broken++
  console.log(`${ok ? 'OK    ' : 'BROKEN'} | ${d} -> ${out.replace(/^./, (c) => c.toUpperCase())}.`)
}
console.log(`\n${seen.size} notes, ${broken} not starting with "You"`)
