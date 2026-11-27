/**
 * Sorting by a rule: things go into two boxes by colour, size or kind (the kind comes from a thing's tag: animal, fruit,
 * school). Then "What was my rule?" (the child guesses the rule from a sorted set) and the odd one out, and putting
 * things in order by size (smallest to biggest, then back). Colours and sizes use coloured discs (so only one thing
 * differs); kinds use things from the thing catalog. Grade 1 sorting by colour is the ball game: five recolourable balls
 * (catalog thing 'ball' with a colour) go into two coloured baskets (see tools/numberSense/BallSort.tsx). Pure logic.
 * Mirrors backend/engine/packs/maths/numberSense/sorting.js (generated: npm run gen:engine).
 */
import { pickInt } from '../../../core/random'
import { ballPiece, choose, discPiece, fresh, gradeOf, NS_THINGS, nsThing, pickThing, shuffled, tapPoint, thingPiece, watch, COLOURS, type NsColour, type NsPiece, type NsSceneBase, type NsSceneOptions, type NsStep } from './shared'

export type SortTask = 'sort_rule' | 'sort_find_rule' | 'sort_odd' | 'order_size'
export const SORT_TASKS: SortTask[] = ['sort_rule', 'sort_find_rule', 'sort_odd', 'order_size']
export type SortAttr = 'colour' | 'size' | 'kind'
export type KindTag = 'animal' | 'fruit' | 'school'

export const SORT_RULE = 'Things that are the same go together.'
export const ODD_RULE = 'Find what is the same. The odd one is different.'
export const ORDER_UP_RULE = 'Smallest to biggest: start with the smallest, then the next smallest.'
export const ORDER_BACK_RULE = 'Biggest to smallest: start with the biggest, then the next biggest.'
export const ORDER_FLIP_RULE = 'Smallest to biggest and biggest to smallest use the same line, read from opposite ends.'

/** How big each thing is (a share of full size), smallest first. Three to five things use evenly spread sizes. */
export const ORDER_SCALES: Record<number, number[]> = {
  3: [0.5, 0.74, 1],
  4: [0.5, 0.66, 0.82, 1],
  5: [0.5, 0.62, 0.74, 0.86, 1],
}
/** How many things to put in order: 3 or 4 in Grade 1, 3 to 5 after. */
export const orderCount = (grade: number, seed: number) => 3 + (Math.trunc(Number(seed)) >>> 0) % (gradeOf(grade) === 1 ? 2 : 3)

export const KIND_WORDS: Record<KindTag, { a: string; many: string; box: string }> = {
  animal: { a: 'an animal', many: 'animals', box: 'Animals' },
  fruit: { a: 'a fruit', many: 'fruit', box: 'Fruit' },
  school: { a: 'a school thing', many: 'school things', box: 'School things' },
}
const KINDS: KindTag[] = ['animal', 'fruit', 'school']

/** The things of one kind, from the thing list (tags are checked against the thing catalog by a test). */
export const thingsOfKind = (kind: KindTag) => NS_THINGS.filter((t) => t.tag === kind).map((t) => t.id)

/** What a piece is, for the attribute asked: "red", "big", "an animal". */
export const valueOf = (p: NsPiece, attr: SortAttr): string => {
  if (attr === 'colour') return p.colour ?? ''
  if (attr === 'size') return p.size ?? ''
  const tag = (p.thing ? nsThing(p.thing).tag : undefined) as KindTag | undefined
  return tag ? KIND_WORDS[tag].a : ''
}

export type SortScene = NsSceneBase & {
  tool: 'sorting'
  attr: SortAttr
  pieces: NsPiece[]
  /** The two boxes. */
  boxes: { id: 'x' | 'y'; label: string; /** Ball game: the colour of the basket. */ colour?: NsColour }[]
  /** Which box each piece belongs in. */
  home: Record<string, 'x' | 'y'>
  /** The odd one out (sort_odd). */
  odd: string | null
  /** find_rule: the boxes are already full. */
  presorted: boolean
  /** Grade 1 colour sorting: five balls into two coloured baskets (a demo, a guided turn, three alone). Pieces p0 to p4 are in play order. */
  balls?: boolean
  /** order_size: how many things are in the line (the pieces are in a mixed-up order; piece p0 is the smallest). */
  order?: number
}

/** The ball game: Grade 1, sort_rule, ladder level 0 (always colour). */
export const usesBallGame = (o: { task?: string; grade: unknown; level: number }) => (o.task ?? 'sort_rule') === 'sort_rule' && o.level === 0 && gradeOf(o.grade) === 1

/** Ball game turns: p0 is the demo, p2 the guided turn, p1, p3 and p4 are done alone. */
export const BALL_DEMO = 'p0'
export const BALL_GUIDED = 'p2'
export const BALL_ALONE = ['p1', 'p3', 'p4']

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

type Built = { pieces: NsPiece[]; boxes: SortScene['boxes']; home: Record<string, 'x' | 'y'> }

/** Five balls in two colours (three of the first, two of the second), in play order: demo, then alternating. Both baskets are used from the start. */
const buildBalls = (seed: number): Built => {
  const rand = fresh(seed, 'sort-build|balls')
  const [c1, second] = shuffled(rand, COLOURS).slice(0, 2)
  // red and green are hard to tell apart for some children: never use them together
  const c2 = (c1 === 'red' && second === 'green') || (c1 === 'green' && second === 'red') ? 'blue' : second
  const order = [c1, c2, c1, c2, c1]
  const pieces: NsPiece[] = []
  const home: Record<string, 'x' | 'y'> = {}
  order.forEach((c, i) => {
    pieces.push(ballPiece(c, `p${i}`))
    home[`p${i}`] = c === c1 ? 'x' : 'y'
  })
  return { pieces, boxes: [{ id: 'x', label: capital(c1), colour: c1 }, { id: 'y', label: capital(c2), colour: c2 }], home }
}

/** Two boxes of pieces that differ in `attr` only (the other things are mixed so they cannot be the rule). */
const buildTwoBoxes = (attr: SortAttr, count: number, seed: number): Built => {
  const rand = fresh(seed, `sort-build|${attr}|${count}`)
  const k1 = Math.floor(count / 2)
  const k2 = count - k1
  const pieces: NsPiece[] = []
  const home: Record<string, 'x' | 'y'> = {}
  let boxes: SortScene['boxes'] = []
  const add = (p: NsPiece, box: 'x' | 'y') => {
    const piece = { ...p, id: `p${pieces.length}` }
    pieces.push(piece)
    home[piece.id] = box
  }
  if (attr === 'colour') {
    const [c1, c2] = shuffled(rand, COLOURS).slice(0, 2)
    // both sizes sit in both boxes, so size is not the rule
    for (let i = 0; i < k1; i++) add(discPiece(c1, i % 2 === 0 ? 'big' : 'small'), 'x')
    for (let i = 0; i < k2; i++) add(discPiece(c2, i % 2 === 0 ? 'small' : 'big'), 'y')
    boxes = [{ id: 'x', label: capital(c1) }, { id: 'y', label: capital(c2) }]
  } else if (attr === 'size') {
    const [c1, c2] = shuffled(rand, COLOURS).slice(0, 2)
    for (let i = 0; i < k1; i++) add(discPiece(i % 2 === 0 ? c1 : c2, 'big'), 'x')
    for (let i = 0; i < k2; i++) add(discPiece(i % 2 === 0 ? c2 : c1, 'small'), 'y')
    boxes = [{ id: 'x', label: 'Big' }, { id: 'y', label: 'Small' }]
  } else {
    const [t1, t2] = shuffled(rand, KINDS).slice(0, 2)
    const a = shuffled(rand, thingsOfKind(t1))
    const b = shuffled(rand, thingsOfKind(t2))
    for (let i = 0; i < k1; i++) add(thingPiece(a[i]), 'x')
    for (let i = 0; i < k2; i++) add(thingPiece(b[i]), 'y')
    boxes = [{ id: 'x', label: KIND_WORDS[t1].box }, { id: 'y', label: KIND_WORDS[t2].box }]
  }
  return { pieces: shuffled(rand, pieces), boxes, home }
}

/** The options for "What was my rule?": the real rule and two wrong ones, each with why. */
const ruleOptions = (attr: SortAttr, b: Built) => {
  const [x, y] = b.boxes
  const options =
    attr === 'kind'
      ? [
          { id: 'kind', label: 'By what they are' },
          { id: 'size', label: 'By size' },
          { id: 'count', label: 'By how many' },
        ]
      : [
          { id: 'colour', label: 'By colour' },
          { id: 'size', label: 'By size' },
          { id: 'shape', label: 'By shape' },
        ]
  const reasons: Record<string, string> =
    attr === 'colour'
      ? {
          colour: `Yes. One box is all ${x.label.toLowerCase()} and one is all ${y.label.toLowerCase()}. The rule is colour.`,
          size: 'Both boxes have big and small ones. Size is not the rule.',
          shape: 'All the pieces are circles. Shape is not the rule.',
        }
      : attr === 'size'
        ? {
            colour: 'Both boxes have more than one colour. Colour is not the rule.',
            size: 'Yes. One box is all big and one is all small. The rule is size.',
            shape: 'All the pieces are circles. Shape is not the rule.',
          }
        : {
            kind: `Yes. One box is all ${x.label.toLowerCase()} and one is all ${y.label.toLowerCase()}. The rule is what they are.`,
            size: 'All the pictures are the same size. Look at what they are.',
            count: 'Boxes can hold any number. Look at what is in each box.',
          }
  return { options, reasons, correct: attr === 'kind' ? 'kind' : attr }
}

/** The pieces for an odd one out: three that share a value of `attr` and one that does not. */
const buildOdd = (attr: SortAttr, seed: number) => {
  const rand = fresh(seed, `odd-build|${attr}`)
  const pieces: NsPiece[] = []
  const add = (p: NsPiece) => pieces.push({ ...p, id: `p${pieces.length}` })
  let statements: { id: string; label: string; reason: string }[] = []
  let common = ''
  if (attr === 'colour') {
    const [c, d] = shuffled(rand, COLOURS).slice(0, 2)
    add(discPiece(c, 'big'))
    add(discPiece(c, 'small'))
    add(discPiece(c, rand() < 0.5 ? 'big' : 'small'))
    add(discPiece(d, 'big'))
    common = c
    statements = [
      { id: 'same', label: `They are all ${c}`, reason: `Yes. Three are ${c}. One is ${d}.` },
      { id: 'big', label: 'They are all big', reason: 'One of the three is small. Look at the colour.' },
      { id: 'small', label: 'They are all small', reason: 'One of the three is big. Look at the colour.' },
    ]
  } else if (attr === 'size') {
    const [c1, c2] = shuffled(rand, COLOURS).slice(0, 2)
    const big = rand() < 0.5
    const s = big ? 'big' : 'small'
    const o = big ? 'small' : 'big'
    add(discPiece(c1, s))
    add(discPiece(c2, s))
    add(discPiece(c1, s))
    add(discPiece(c2, o))
    common = s
    statements = [
      { id: 'same', label: `They are all ${s}`, reason: `Yes. Three are ${s}. One is ${o}.` },
      { id: 'c1', label: `They are all ${c1}`, reason: `One of the three is ${c2}. Look at the size.` },
      { id: 'c2', label: `They are all ${c2}`, reason: `One of the three is ${c1}. Look at the size.` },
    ]
  } else {
    const [k1, k2, k3] = shuffled(rand, KINDS)
    const a = shuffled(rand, thingsOfKind(k1))
    const b = shuffled(rand, thingsOfKind(k2))
    add(thingPiece(a[0]))
    add(thingPiece(a[1]))
    add(thingPiece(a[2]))
    add(thingPiece(b[0]))
    common = k1
    statements = [
      { id: 'same', label: `They are all ${KIND_WORDS[k1].many}`, reason: `Yes. Three are ${KIND_WORDS[k1].many}. One is ${KIND_WORDS[k2].a}.` },
      { id: 'k2', label: `They are all ${KIND_WORDS[k2].many}`, reason: `Only one is ${KIND_WORDS[k2].a}. The other three are ${KIND_WORDS[k1].many}.` },
      { id: 'k3', label: `They are all ${KIND_WORDS[k3].many}`, reason: `There are no ${KIND_WORDS[k3].many} here. The three are ${KIND_WORDS[k1].many}.` },
    ]
  }
  const odd = pieces[3].id
  return { pieces: shuffled(rand, pieces), odd, statements, common }
}

/** Order by size: tap the things from smallest to biggest, then tap them again from biggest to smallest, then say why the order flips. */
const orderScene = (o: NsSceneOptions, grade: number, level: number): SortScene => {
  const n = orderCount(grade, o.seed)
  const rand = fresh(o.seed, `order-build|${n}`)
  const thing = pickThing(o.seed, 'order-thing')
  const ranked: NsPiece[] = ORDER_SCALES[n].map((scale, rank) => ({ ...thingPiece(thing.id, `p${rank}`), scale }))
  let mixed = shuffled(rand, ranked)
  for (let k = 0; k < 20 && (mixed.every((p, i) => p.id === ranked[i].id) || mixed.every((p, i) => p.id === ranked[n - 1 - i].id)); k++) mixed = shuffled(rand, ranked)
  const name = thing.one
  const ordinal = (k: number, up: boolean) => (k === 0 ? (up ? 'smallest' : 'biggest') : k === n - 1 ? (up ? 'biggest' : 'smallest') : up ? 'next smallest' : 'next biggest')
  const steps: NsStep[] = []
  const pass = (up: boolean) => {
    const id = up ? 'order_next' : 'order_back'
    for (let k = 0; k < n; k++) {
      const want = ranked[up ? k : n - 1 - k].id
      steps.push({
        id,
        kind: 'tap',
        say:
          k === 0
            ? up
              ? `Put the ${name}s in order, smallest to biggest. Touch the smallest.`
              : `Now go back. Biggest to smallest. Touch the biggest.`
            : `Touch the ${ordinal(k, up)} one.`,
        showSay: k === 0 ? (up ? `Smallest to biggest. We start with the smallest ${name}.` : `Now go back, biggest to smallest. We start with the biggest ${name}.`) : `Next: the ${ordinal(k, up)} one.`,
        point: tapPoint(id, up ? 'Which one comes next, from smallest to biggest?' : 'Which one comes next, from biggest to smallest?', up ? ORDER_UP_RULE : ORDER_BACK_RULE),
        target: () => want,
        check: (tapped, hist) => {
          if (tapped === want) return null
          const mine = up ? hist.slice(0, n) : hist.slice(n)
          if (mine.includes(tapped)) return 'That one is already in the line. Find the next one.'
          const t = ranked.find((p) => p.id === tapped) as NsPiece
          const w = ranked.find((p) => p.id === want) as NsPiece
          return (t.scale ?? 1) > (w.scale ?? 1)
            ? up
              ? `That one is bigger. Look for the ${ordinal(k, up)} one that is left.`
              : 'That one is bigger than the one we need. Look at the sizes again.'
            : up
              ? 'That one is smaller than the one we need. Look at the sizes again.'
              : `That one is smaller. Look for the ${ordinal(k, up)} one that is left.`
        },
        meta: { rank: up ? k : n - 1 - k, pass: up ? 0 : 1 },
        after: k === n - 1 ? (up ? 'Smallest to biggest!' : 'Biggest to smallest!') : undefined,
      })
    }
  }
  pass(true)
  pass(false)
  steps.push(
    choose({
      id: 'order_flip',
      prompt: 'Why does the order flip when you go back?',
      options: [
        { id: 'other_end', label: 'We start at the other end' },
        { id: 'new_things', label: 'The things are different now' },
        { id: 'sizes_change', label: 'The sizes changed' },
      ],
      correct: 'other_end',
      reasons: {
        other_end: `Yes. It is the same line of ${name}s. Going back, we start with the biggest, so the order flips.`,
        new_things: `These are the same ${name}s. Only the end we start from has changed.`,
        sizes_change: `No ${name} got bigger or smaller. We read the same line from the other end.`,
      },
      rule: ORDER_FLIP_RULE,
    })
  )
  return { tool: 'sorting', task: 'order_size', grade, level, seed: o.seed, attr: 'size', pieces: mixed, boxes: [], home: {}, odd: null, presorted: false, order: n, steps }
}

export const sortScene = (o: NsSceneOptions): SortScene => {
  const grade = gradeOf(o.grade)
  const task = (SORT_TASKS.includes(o.task as SortTask) ? o.task : 'sort_rule') as SortTask
  const level = Math.max(0, Math.min(task === 'order_size' ? 4 : 3, Math.trunc(Number(o.level)) || 0))
  if (task === 'order_size') return orderScene(o, grade, level)
  const pick = fresh(o.seed, `sort-attr|${task}|${level}`)
  const attr: SortAttr =
    task === 'sort_rule' && level === 0
      ? 'colour'
      : task === 'sort_rule' && level === 1
        ? pick() < 0.5
          ? 'size'
          : 'kind'
        : (['colour', 'size', 'kind'] as SortAttr[])[pickInt(pick, 0, 2)]
  const steps: NsStep[] = []

  if (task === 'sort_odd') {
    const b = buildOdd(attr, o.seed)
    const odd = b.pieces.find((p) => p.id === b.odd) as NsPiece
    steps.push({
      id: 'odd_which',
      kind: 'tap',
      say: 'Which one is the odd one out? Touch it.',
      showSay: 'One of these is different. It is the odd one out.',
      point: tapPoint('odd_which', 'Which one is the odd one out?', ODD_RULE),
      target: () => b.odd,
      check: (id) => {
        if (id === b.odd) return null
        const p = b.pieces.find((q) => q.id === id) as NsPiece
        return `The ${p.name} is ${valueOf(p, attr)}, like most of the others. Look for the one that is different.`
      },
      after: `The ${odd.name} is the odd one out.`,
    })
    steps.push(
      choose({
        id: 'odd_why',
        prompt: 'What is the same about the other three?',
        options: b.statements.map((s) => ({ id: s.id, label: s.label })),
        correct: 'same',
        reasons: Object.fromEntries(b.statements.map((s) => [s.id, s.reason])),
        rule: ODD_RULE,
      })
    )
    return { tool: 'sorting', task, grade, level, seed: o.seed, attr, pieces: b.pieces, boxes: [], home: {}, odd: b.odd, presorted: false, steps }
  }

  const balls = usesBallGame({ task, grade, level })
  const count = task === 'sort_rule' && level === 0 ? 4 : 6
  const built = balls ? buildBalls(o.seed) : buildTwoBoxes(attr, count, o.seed)
  if (task === 'sort_find_rule') {
    const r = ruleOptions(attr, built)
    steps.push(
      choose({
        id: 'sort_rule',
        prompt: 'What was my rule? How did I sort?',
        options: r.options,
        correct: r.correct,
        reasons: r.reasons,
        rule: SORT_RULE,
        after: `${built.boxes[0].label} here. ${built.boxes[1].label} there.`,
      })
    )
    return { tool: 'sorting', task, grade, level, seed: o.seed, attr, ...built, odd: null, presorted: true, steps }
  }
  const attrWord = attr === 'kind' ? 'what they are' : attr
  built.pieces.forEach((p, i) => {
    const mine = built.boxes.find((b) => b.id === built.home[p.id]) as SortScene['boxes'][number]
    const reasons: Record<string, string> = {}
    for (const b of built.boxes) {
      reasons[b.id] =
        b.id === mine.id
          ? `Yes. The ${p.name} is ${valueOf(p, attr)}. It goes in the ${mine.label.toLowerCase()} box.`
          : `The ${p.name} is ${valueOf(p, attr)}, not ${b.label.toLowerCase()}. It goes in the ${mine.label.toLowerCase()} box.`
    }
    steps.push(
      choose({
        id: 'sort_where',
        meta: { piece: p.id, box: mine.id },
        prompt: `Where does the ${p.name} go?`,
        say: i === 0 ? `Sort by ${attrWord}. Where does the ${p.name} go?` : `Where does the ${p.name} go?`,
        options: built.boxes.map((b) => ({ id: b.id, label: b.label })),
        correct: mine.id,
        reasons,
        rule: SORT_RULE,
      })
    )
  })
  steps.push(watch('sort_done', `Look. Each box has things that are the same. That is sorting by ${attrWord}.`, 3000))
  return { tool: 'sorting', task, grade, level, seed: o.seed, attr, ...built, odd: null, presorted: false, ...(balls ? { balls: true } : {}), steps }
}
