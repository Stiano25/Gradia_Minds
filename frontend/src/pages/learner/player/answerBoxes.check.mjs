// Run: node --experimental-strip-types src/pages/learner/player/answerBoxes.check.mjs  (from frontend/)
// Labelled answer boxes and the shortened instructions, over every question in the player data.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { answerBoxes, joinValue, shownEarlier, shownPrompt, shownSharePhrase, splitValue, shownWrote } from './answerBoxes.ts'
import { oneLine } from './oneLine.ts'
import { composePrompt } from './parts.ts'
import { markAnswer } from './marking.ts'

const dir = new URL('../../../../public/player-data/', import.meta.url)
const files = ['', 'breakdowns/'].flatMap((sub) =>
  readdirSync(new URL(sub, dir)).filter((f) => f.endsWith('.json') && f !== 'index.json').map((f) => sub + f))

/** Every {prompt, answer}. `earlier` entries are only ever shown inside a later part, composed below. */
function* items(o) {
  if (Array.isArray(o)) for (const v of o) yield* items(v)
  else if (o && typeof o === 'object') {
    if (typeof o.prompt === 'string' && 'answer' in o) yield o
    for (const [k, v] of Object.entries(o)) if (k !== 'earlier') yield* items(v)
  }
}

const perNode = {}
const unlabelled = new Set()
const unboxedRatio = new Set()
const shapes = new Map()
const shape = (t) => t.replace(/\b(Sarah|Ruth|Anna|Peter|John|Mary|Samuel|Joseph|David|James|Faith|Grace|Esther|Daniel)\b/g, 'P').replace(/\d[\d,.]*\d|\d/g, 'N').replace(/\n/g, ' / ')
let shownChanged = 0
let earlierReworded = 0
const lists = new Set()
const UNIT_SPLIT = /\d (°C|m²|kg|g|km|cm|m|ml|metres|litres?|hours|minutes|degrees)(?![A-Za-z])|KSh \d/

for (const file of files) {
  const node = file.replace('breakdowns/', '').replace('.json', '')
  for (const q of items(JSON.parse(readFileSync(new URL(file, dir), 'utf8')))) {
    const answer = q.answer === null ? null : String(q.answer)
    const hasUnit = (q.unit?.choices?.length ?? 0) >= 2
    const asked = q.earlier?.length ? composePrompt(q) : q.prompt
    const boxes = answerBoxes(asked, answer)
    const where = `${file}: ${asked} => ${answer}`

    // Earlier-part lines as shown: ratios with colons, shares with names; only lists keep "and".
    if (q.earlier?.length) {
      const shown = composePrompt(q, undefined, (v, e) => shownEarlier(v, e, q.stem))
      for (const e of q.earlier) {
        if (!/ and /.test(e.answer)) continue
        const line = shownEarlier(e.answer, e, q.stem)
        assert.ok(shown.includes(`Answer: ${line}`), shown)
        if (line === e.answer) lists.add(e.prompt)
        else earlierReworded++
        if (node.startsWith('RATIO')) assert.match(line, /^\d+( : \d+)+((, | and )\d+( : \d+)+)*$|^[A-Z][a-z]+ \d+, [A-Z][a-z]+ \d+$/, `${file}: ${e.prompt} => ${line}`)
        else assert.equal(line, e.answer, `${file}: ${e.prompt}`)
      }
    }
    // A number never splits from its unit in the shown question.
    for (const text of [asked, q.instruction].filter((t) => typeof t === 'string')) assert.doesNotMatch(oneLine(text), UNIT_SPLIT, `${file}: ${text}`)

    for (const text of [asked, q.instruction].filter((t) => typeof t === 'string')) {
      const shown = shownPrompt(text, answer, hasUnit, asked)
      if (shown === text) continue
      shownChanged++
      assert.doesNotMatch(shown, / {2}|\(\s|\s\)|\(\)| [.,?]|,\.|^[.,)]/, `broken: ${shown}`)
      assert.equal(shown.split('(').length, shown.split(')').length, `brackets: ${shown}`)
      if (boxes) assert.doesNotMatch(shown, /with (and|commas)\b|share first|maize first/i, shown)
      if (hasUnit) assert.doesNotMatch(shown, /leave out the units|and units/i, shown)
    }

    if (!boxes) {
      if (node.startsWith('RATIO') && answer && /\d( and |, | : )\d/.test(answer)) unboxedRatio.add(where)
      continue
    }
    const numbers = answer.split(/\s+and\s+|,\s+|\s+:\s+/)
    assert.equal(boxes.count, numbers.length, where)
    assert.equal(boxes.labels.length, numbers.length, where)
    assert.equal(boxes.joiner, answer.includes(' and ') ? ' and ' : answer.includes(', ') ? ', ' : ' : ', where)
    // The boxes hand back a string marked the same as the stored answer.
    const value = joinValue(numbers, boxes)
    assert.deepEqual(splitValue(value, boxes), numbers, where)
    assert.equal(markAnswer(value, { answer, accepted: q.accepted ?? [] }).status, 'correct', where)

    const labels = boxes.labels.slice(0, boxes.group)
    if (labels[0] === null) unlabelled.add(where)
    else if (/^\d+ parts?$/.test(labels[0])) {
      // Each box is its part of the ratio: the shares must be in exactly those proportions.
      const each = numbers.map((n, i) => Number(n.replace(/,/g, '')) / Number(labels[i].split(' ')[0]))
      assert.ok(each.every((v) => Math.abs(v - each[0]) < 1e-6), `parts ${labels} in ${where}`)
    } else {
      // Order: the names appear in this order where the question names them.
      const last = asked.split(/\n(?=\([a-h]\) )/).at(-1).split(/answer:.*\n/i).at(-1)
      const low = (s) => s.toLowerCase().replace(/\bbeans?\b/g, 'bean')
      const inOrder = (text) => {
        let at = 0
        return labels.every((l) => {
          const i = low(text).indexOf(low(l), at)
          at = i + 1
          return i >= 0
        })
      }
      const first = /Type (\w+)['’]s share first/.exec(asked)?.[1]
      if (first) assert.equal(labels[0], first, where)
      // A single letter would match anywhere, so A, B, C is checked as written.
      else if (labels[0] === 'A') assert.deepEqual(labels, ['A', 'B', 'C'], where)
      else {
        const pair = new RegExp(labels.join('(\\s*:\\s*|.*? to the .*?| to |.*?)'), 'i')
        assert.ok(pair.test(low(last).replaceAll('bean', 'beans')) || inOrder(last) || inOrder(asked), `order ${labels} in ${where}`)
        const colon = /(?:^|\s)([a-z]+(?: juice| glasses)?) : ((?:no |mango )?[a-z]+)/i.exec(last)
        if (colon && boxes.group === 2) assert.equal(low(colon[2]).endsWith(low(labels[1])), true, `order ${labels} in ${where}`)
      }
    }
    perNode[node] = (perNode[node] ?? 0) + 1
    const key = `${node} [${boxes.count}${boxes.mark}] ${labels.map((l) => l && l.replace(/^(Sarah|Ruth|Anna|Peter|John|Mary|Samuel|Joseph|David|James|Faith|Grace|Esther|Daniel)$/, 'P')).join(' | ')} :: ${shape(asked)}`
    shapes.set(key, (shapes.get(key) ?? 0) + 1)
  }
}

// "Show me" question text: part (a)'s shares are shown with names.
for (const file of files.filter((f) => f.startsWith('breakdowns/'))) {
  const data = JSON.parse(readFileSync(new URL(file, dir), 'utf8'))
  for (const b of [data.example, ...Object.values(data.q)]) {
    for (const segs of [b.text, b.short].filter(Boolean)) {
      const whole = segs.map((s) => (typeof s === 'string' ? s : s.t)).join('')
      const shown = segs.map((s) => (typeof s === 'string' ? s : shownSharePhrase(s.t, whole))).join('')
      assert.doesNotMatch(shown, /answer to \(a\) is \d+ and \d+/, `${file}: ${shown}`)
    }
  }
}
assert.equal(shownEarlier('4 and 1', { prompt: '(a) Which class has more boys for its girls?', answer: '4 and 1' }, "In Ruth's class the ratio of boys to girls is 10 : 7."), '4 : 1')
assert.equal(shownEarlier('600 and 200', { prompt: '(a) Find each share.', answer: '600 and 200' }, 'Peter and Sarah share 800 kg of maize in the ratio 3 : 1.'), 'Peter 600, Sarah 200')
assert.equal(shownEarlier('10 and 7 and 4 and 1', { prompt: 'Write 10 : 7 and 4 : 1 in order.', answer: '10 and 7 and 4 and 1' }), '10 : 7, 4 : 1')
assert.equal(shownEarlier('79 and 83', { prompt: '(a) Write down all the prime numbers between 76 and 84.', answer: '79 and 83' }), '79 and 83')
for (const [text, unit] of [['2 °C', '°C'], ['726 m²', 'm²'], ['KSh 800', '800'], ['400 g', 'g'], ['2 litres', 'litres']]) assert.ok(oneLine(`It is ${text} now.`).includes(`\u00a0${unit}`), text)
// "You wrote" on a part (b) prompt still reads a boxed ratio with colons.
assert.equal(shownWrote('9 and 9', 'Write maize : beans as a ratio.\nAnswer: 13 : 2\n(b) Write beans : maize as a ratio.', '2 and 13'), '9 : 9')

// The single box stays where the count would give something away.
assert.equal(answerBoxes('Write down all the prime numbers between 14 and 28.', '17 and 19 and 23'), null)
assert.equal(answerBoxes('Write the next two terms of 4, 11, 18, 25, ...', '32, 39'), null)
assert.equal(answerBoxes('Put these fractions in order, largest first: 7/9, 1/4, 2/3.', '7/9 and 2/3 and 1/4'), null)
// Feedback reads a boxed ratio back with colons; shares stay as typed.
assert.equal(shownWrote('9 and 9', 'Write 600 g : 2 kg as a ratio in simplest form.', '3 and 10'), '9 : 9')
assert.equal(shownWrote('9 and 9 and 9 and 9', 'Write 3 : 4 and 5 : 6 in order, smallest first.', '3 and 4 and 5 and 6'), '9 : 9, 9 : 9')
assert.equal(shownWrote('9 and 9', 'Divide 84 in the ratio 3 : 4.', '36 and 48'), '9 and 9')
assert.equal(shownWrote('50600000', 'Round the number to the nearest million.', '51000000'), '50,600,000')
assert.equal(shownWrote('1234.56789', 'Round it.', '1234.6'), '1,234.56789')
assert.equal(shownWrote('50,600,000', 'Round it.', '51000000'), '50,600,000')
assert.ok(Object.keys(perNode).every((n) => n.startsWith('RATIO')), Object.keys(perNode).join())

console.log('boxed per node:', perNode)
console.log('shown text shortened:', shownChanged)
console.log('earlier answers reworded:', earlierReworded, `lists left as typed (${lists.size})`)
console.log(`RATIO list answers left in one box (${unboxedRatio.size}):`, [...unboxedRatio])
console.log(`boxed with no labels (${unlabelled.size}):`)
for (const s of [...new Set([...unlabelled].map((u) => shape(u.replace(/^.*?: /, ''))))].sort()) console.log('  ', s)
if (process.argv.includes('--shapes')) for (const [k, n] of [...shapes].sort()) console.log(n, k)
console.log('answerBoxes checks passed')

{
  const { answerBoxes, shownWrote } = await import('./answerBoxes.ts')
  const assert = (await import('node:assert/strict')).default
  assert.deepEqual(answerBoxes('Share KES 1,200 in the ratio 1 : 2 : 5', '150 and 300 and 750').labels, ['1 part', '2 parts', '5 parts'])
  assert.deepEqual(answerBoxes('Faith mixes 1 litre of paint with 10 litres of thinner. Mary mixes 7 litres of paint with 9 litres of thinner.\n(b) Write the two ratios in order, smallest first.', '1 and 10 and 7 and 9').labels, ['Paint', 'Thinner', 'Paint', 'Thinner'])
  assert.equal(shownWrote('8 and 13', 'Simplify the ratio 160 : 260.', '8 and 13'), '8 : 13')
  console.log('part and mix labels OK')
}
