// Checks the parent wording against every lesson file.
// Run from frontend/: node --experimental-strip-types scripts/check-parent-words.mjs [--sample]
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { whyForParent } from '../src/pages/parent/home/parentWhys.ts'

const data = new URL('../public/player-data/', import.meta.url)
const words = JSON.parse(readFileSync(new URL('../src/pages/parent/home/parentMistakeWords.json', import.meta.url)))
const ids = []
const whys = new Set()
for (const file of readdirSync(data)) {
  if (!file.endsWith('.json') || file === 'index.json') continue
  const node = JSON.parse(readFileSync(new URL(file, data)))
  ids.push(...node.mistakes.map((mistake) => mistake.id))
  for (const q of [...Object.values(node.bands).flat(), ...Object.values(node.partners ?? {}).flat()]) {
    for (const why of Object.values(q.whys ?? {})) whys.add(why)
  }
}

const problems = []
for (const id of ids) {
  const entry = words[id]
  if (!entry) { problems.push(`${id}: no entry`); continue }
  for (const field of ['did', 'why', 'listen']) {
    if (!entry[field]?.trim()) problems.push(`${id}: no ${field}`)
    else if (/\d/.test(entry[field])) problems.push(`${id}: digit in ${field}`)
  }
  if ((entry.did || '').split(/\s+/).length > 14) problems.push(`${id}: did is over 14 words`)
  if (/\byou(r)?\b/i.test(`${entry.did} ${entry.why}`)) problems.push(`${id}: speaks to "you"`)
}
// An entry with no mistake in this checkout is harmless (a lesson branch may add one before it is merged).
for (const id of Object.keys(words)) if (!ids.includes(id)) console.log(`note: ${id} is not in any lesson here`)

const cases = [
  ['You multiplied the tops: 2 × 3 = 6.', 'Multiply the tops: 2 × 3 = 6.'],
  ['You wrote 3 over 1, then flipped it.', 'Write 3 over 1, then flip it.'],
  ['You took 5 from 12 and wrote 7.', 'Take 5 from 12 and write 7.'],
  ['Your answer 6 is bigger than 4.', 'The answer 6 is bigger than 4.'],
  ['2 digits repeat, so you multiplied by 100.', '2 digits repeat, so multiply by 100.'],
]
for (const [from, to] of cases) assert.equal(whyForParent(from), to)

const converted = [...whys].map((why) => [why, whyForParent(why)])
const left = converted.filter(([, to]) => /\byou(r)?\b/i.test(to))
problems.push(...left.map(([from, to]) => `still says "you": ${from} -> ${to}`))

if (process.argv.includes('--sample')) {
  let seed = 7
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647
  for (let i = 0; i < 60; i++) {
    const [from, to] = converted[Math.floor(random() * converted.length)]
    console.log(`- ${from}\n+ ${to}`)
  }
}

console.log(`${ids.length} mistakes, ${Object.keys(words).length} entries, ${converted.length} why sentences, ${left.length} still say "you"`)
if (problems.length) { console.log(problems.slice(0, 80).join('\n')); process.exit(1) }
