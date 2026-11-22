/**
 * Comparing sets: more, fewer or the same. First by matching one to one (a line joins each thing to a partner; what is
 * left over has more), then by counting (the number that comes later when we count is more). The words are "more than",
 * "fewer than" and "the same as". A look-alike set (a spread-out row of 5 against a tight row of 6) teaches the child
 * not to judge by how big a row looks. Pure logic.
 * Mirrors backend/engine/packs/maths/numberSense/compareSets.js (generated: npm run gen:engine).
 */
import { pickInt } from '../../../core/random'
import { choose, fresh, gradeOf, inRange, numberOptions, otherThing, pickThing, tapPoint, type NsRange, type NsSceneBase, type NsSceneOptions, type NsStep, type NsThing } from './shared'

export type CompareTask = 'compare_match' | 'compare_count' | 'compare_spread'
export const COMPARE_TASKS: CompareTask[] = ['compare_match', 'compare_count', 'compare_spread']

export type Relation = 'more' | 'fewer' | 'same'

export const MATCH_RULE = 'Match them up. What is left over has more.'
export const COUNT_RULE_WORDS = 'The number that comes later when we count is more.'
export const RELATION_WORDS: Record<Relation, string> = { more: 'more than', fewer: 'fewer than', same: 'the same as' }

/** Biggest set in a row: Grade 1 to 8 (10 when spread), older children to 12. */
export const compareMax = (grade: number) => (gradeOf(grade) === 1 ? 9 : 12)

export const compareRange = (grade: number): NsRange => ({ min: 2, max: compareMax(grade) })

export type CompareScene = NsSceneBase & {
  tool: 'compare_sets'
  mode: 'match' | 'count' | 'spread'
  a: number
  b: number
  thingA: NsThing
  thingB: NsThing
  /** Which row is spread out (spread only). */
  spread: 'a' | 'b' | 'none'
  /** a compared with b. */
  relation: Relation
  posA: { x: number; y: number }[]
  posB: { x: number; y: number }[]
  size: number
  w: number
  h: number
  /** Where the row names sit. */
  yNameA: number
  yNameB: number
}

export const relationOf = (a: number, b: number): Relation => (a > b ? 'more' : a < b ? 'fewer' : 'same')

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** The second set: usually a little more or a little fewer, sometimes the same. */
export const pairFor = (a: number, grade: number, seed: number, spread: boolean): number => {
  const max = compareMax(grade)
  const rand = fresh(seed, `compare-b|${a}|${spread}`)
  const roll = rand()
  if (spread) {
    // the spread row has fewer most of the time: that is the trap
    const b = roll < 0.65 ? a + 1 : roll < 0.85 ? a : a - 1
    return b > max ? a - 1 : b < 1 ? a + 1 : b
  }
  if (roll < 0.25) return a
  const d = pickInt(rand, 1, 3)
  const up = rand() < 0.5
  const b = up ? a + d : a - d
  return b > max || b < 1 ? (up ? Math.max(1, a - d) : Math.min(max, a + d)) : b
}

const rowPositions = (n: number, y: number, spacing: number) => Array.from({ length: n }, (_, i) => ({ x: 9 + i * spacing, y }))

export const compareScene = (o: NsSceneOptions): CompareScene => {
  const grade = gradeOf(o.grade)
  const task = (COMPARE_TASKS.includes(o.task as CompareTask) ? o.task : 'compare_match') as CompareTask
  const mode = task === 'compare_count' ? 'count' : task === 'compare_spread' ? 'spread' : 'match'
  const range = compareRange(grade)
  const level = Math.max(0, Math.min(2, Math.trunc(Number(o.level)) || 0))
  const lo = mode === 'spread' ? 4 : level === 0 ? 2 : 3
  const hi = mode === 'spread' ? range.max - 1 : level === 0 ? Math.min(6, range.max) : Math.min(8, range.max)
  const a = inRange(o.n, range) ? (o.n as number) : pickInt(fresh(o.seed, `compare-a|${task}|${grade}|${level}`), lo, Math.max(lo, hi))
  const b = inRange(o.b, { min: 1, max: range.max }) ? (o.b as number) : pairFor(a, grade, o.seed, mode === 'spread')
  const thingA = pickThing(o.seed, 'compare-thing-a')
  const thingB = otherThing(o.seed, 'compare-thing-b', thingA.id)
  const relation = relationOf(a, b)
  const spread: 'a' | 'b' | 'none' = mode === 'spread' ? 'a' : 'none'
  const tight = 7.8
  const even = Math.max(tight, Math.min(10, 80 / Math.max(a, b)))
  const wide = a > 1 ? Math.min(16, 82 / (a - 1)) : 10
  const posA = rowPositions(a, 22, spread === 'a' ? wide : mode === 'spread' ? tight : even)
  const posB = rowPositions(b, 62, spread === 'a' ? tight : even)
  const diff = Math.abs(a - b)
  const big = a > b ? thingA : thingB
  // one thing left over reads "1 pineapple has", not "1 pineapples has"
  const bigN = diff === 1 ? big.one : big.many
  const A = thingA.many
  const B = thingB.many
  const steps: NsStep[] = []

  if (mode === 'count') {
    for (const [id, n, t] of [['a', a, thingA], ['b', b, thingB]] as const) {
      const options = numberOptions(n, [n - 1, n + 1], 1)
      const reasons: Record<string, string> = {}
      for (const x of options) reasons[String(x)] = x === n ? `Yes. There are ${n} ${t.many}.` : `Count again, one by one. There are ${n} ${t.many}, not ${x}.`
      steps.push(
        choose({
          id: 'compare_count_set',
          meta: { row: id },
          prompt: `How many ${t.many}? Count them.`,
          options: options.map((x) => ({ id: String(x), label: String(x) })),
          correct: String(n),
          reasons,
          rule: 'Touch each one once. The last number tells how many.',
          after: `${n} ${t.many}.`,
        })
      )
    }
    const sentence = relation === 'same' ? `${a} is the same as ${b}.` : `${a} is ${RELATION_WORDS[relation]} ${b}. ${b} is ${RELATION_WORDS[relation === 'more' ? 'fewer' : 'more']} ${a}.`
    const reasons: Record<string, string> = {}
    for (const r of ['more', 'fewer', 'same'] as Relation[]) {
      reasons[r] =
        r === relation
          ? relation === 'same'
            ? `Yes. ${a} and ${b} are the same number.`
            : `Yes. ${a} ${relation === 'more' ? 'comes later than' : 'comes before'} ${b} when we count. ${sentence}`
          : relation === 'same'
            ? `${a} and ${b} are the same number, so one is not ${r === 'more' ? 'more' : 'fewer'}.`
            : r === 'same'
              ? `${a} and ${b} are not the same number. ${sentence}`
              : `Not that way round. ${sentence}`
    }
    steps.push(
      choose({
        id: 'compare_words',
        prompt: `${a} ___ ${b}. Pick the words.`,
        options: (['more', 'fewer', 'same'] as Relation[]).map((r) => ({ id: r, label: r === 'same' ? 'is the same as' : `is ${RELATION_WORDS[r]}` })),
        correct: relation,
        reasons,
        rule: COUNT_RULE_WORDS,
        showSay: `We can pick more than, fewer than or the same as. ${reasons[relation]} ${COUNT_RULE_WORDS}`,
        after: sentence,
      })
    )
  } else {
    const spreadNote = mode === 'spread' ? 'One row is spread out. One row is close together. ' : ''
    steps.push(
      choose({
        id: 'compare_how_check',
        prompt: 'How can we check which has more?',
        say: `${spreadNote}How can we check which has more?`,
        options: [
          { id: 'match', label: 'Match them up' },
          { id: 'look', label: 'Pick the row that looks bigger' },
          { id: 'guess', label: 'Guess' },
        ],
        correct: 'match',
        reasons: {
          match: 'Yes. Put one thing with one thing. What is left over has more.',
          look: 'A row that is spread out can look big and still have fewer. Do not judge by size.',
          guess: 'A guess can be wrong. We can check by matching.',
        },
        rule: MATCH_RULE,
      })
    )
    const m = Math.min(a, b)
    for (let i = 0; i < m; i++) {
      steps.push({
        id: `match-${i}`,
        kind: 'tap',
        say: i === 0 ? `Touch a ${thingA.one} in the top row. It gets a partner.` : 'Touch the next one.',
        showSay: i === 0 ? `One ${thingA.one} goes with one ${thingB.one}.` : 'Next.',
        after:
          i === m - 1
            ? relation === 'same'
              ? 'Every one has a partner. Nothing is left over.'
              : `${diff} ${bigN} ${diff === 1 ? 'has' : 'have'} no partner.`
            : undefined,
        point: tapPoint('compare_match_up', 'Match them up.', MATCH_RULE),
        target: (hist) => `a-${hist.length}`,
        check: (id, hist) => {
          if (!id.startsWith('a-')) return 'Touch a thing in the top row. It gets a partner in the bottom row.'
          if (hist.includes(id)) return 'This one has a partner already. Touch one with no partner.'
          return null
        },
      })
    }
    const options = [
      { id: 'a', label: capital(A) },
      { id: 'b', label: capital(B) },
      { id: 'same', label: 'The same' },
    ]
    const reasons: Record<string, string> = {}
    for (const id of ['a', 'b', 'same']) {
      const winner = relation === 'more' ? 'a' : relation === 'fewer' ? 'b' : 'same'
      if (id === winner) {
        reasons[id] = id === 'same' ? 'Yes. Every one has a partner. Nothing is left over. It is the same.' : `Yes. ${capital(big.many)} have ${diff} left over with no partner, so there are more ${big.many}.`
      } else if (relation === 'same') {
        reasons[id] = 'Every one has a partner. Nothing is left over, so it is the same.'
      } else if (id === 'same') {
        reasons[id] = `${diff} ${bigN} ${diff === 1 ? 'has' : 'have'} no partner. They are not the same.`
      } else {
        const lessMany = id === 'a' ? A : B
        reasons[id] = `${capital(big.many)} have ${diff} left over. ${capital(lessMany)} do not have more.${spread === 'a' && id === 'a' ? ' Spread out does not mean more.' : ''}`
      }
    }
    steps.push(
      choose({
        id: 'compare_which_more',
        prompt: 'Which has more?',
        options,
        correct: relation === 'more' ? 'a' : relation === 'fewer' ? 'b' : 'same',
        reasons,
        rule: MATCH_RULE,
        showSay: `We can pick ${A}, ${B} or the same. ${reasons[relation === 'more' ? 'a' : relation === 'fewer' ? 'b' : 'same']} ${MATCH_RULE}`,
      })
    )
    const words: Record<string, string> = {}
    for (const r of ['more', 'fewer', 'same'] as Relation[]) {
      words[r] =
        r === relation
          ? `Yes. ${a} ${A} and ${b} ${B}. ${a} is ${RELATION_WORDS[r]} ${b}.`
          : relation === 'same'
            ? 'They match with none left over, so they are the same.'
            : r === 'same'
              ? 'There are some left over, so they are not the same.'
              : `Not that way round. The ${A} are ${RELATION_WORDS[relation]} the ${B}.`
    }
    steps.push(
      choose({
        id: 'compare_words',
        prompt: `The ${A} ___ the ${B}. Pick the words.`,
        options: (['more', 'fewer', 'same'] as Relation[]).map((r) => ({ id: r, label: r === 'same' ? 'are the same as' : `are ${RELATION_WORDS[r]}` })),
        correct: relation,
        reasons: words,
        rule: 'More than, fewer than, the same as.',
        showSay: `We can pick more than, fewer than or the same as. ${words[relation]} More than, fewer than, the same as.`,
        after: `${a} ${relation === 'same' ? 'is the same as' : `is ${RELATION_WORDS[relation]}`} ${b}.`,
      })
    )
  }
  return {
    tool: 'compare_sets',
    task,
    grade,
    level,
    seed: o.seed,
    mode,
    a,
    b,
    thingA,
    thingB,
    spread,
    relation,
    posA,
    posB,
    size: 7.2,
    w: 100,
    h: 72,
    yNameA: 8,
    yNameB: 48,
    steps,
  }
}

export type CompareLookAlike = { a: number; b: number }

/** Look-alike sets: a spread-out row against a tight row. The spread-out row looks longer; match them to check. */
export const compareLookAlikes = (seed: number, grade?: number) => {
  const g = gradeOf(grade)
  const rand = fresh(seed, 'compare-look-alike')
  const k = pickInt(rand, 4, compareMax(g) - 2)
  return {
    why: 'A spread-out row looks bigger, but size does not tell how many. Match them up.',
    items: [
      { item: { a: k, b: k + 1 }, note: `The first row is spread out, but it has ${k}. The second row is close together and has ${k + 1}.` },
      { item: { a: k, b: k }, note: 'One row is spread out and one is close together. They are the same.' },
      { item: { a: k + 1, b: k }, note: 'The spread-out row has more this time. Check by matching, not by size.' },
    ] as { item: CompareLookAlike; note: string }[],
  }
}
