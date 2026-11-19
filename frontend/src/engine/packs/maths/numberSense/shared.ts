/**
 * Number sense, shared pieces: the eight tools, the things they use, one step shape every tool plays, and
 * small helpers. Pure logic (no drawing). Mirrors backend/engine/packs/maths/numberSense/shared.js
 * (generated: npm run gen:engine).
 *
 * Every tool turns an item into a list of steps (NsStep). The same list plays three ways:
 *   Show me (I do):  each step is said and played; a question is shown with the right answer lit and its reason.
 *   Let me try (we do): each question is asked; a wrong pick says why and asks again; after two misses the tool picks.
 *   On my own (you do): the same steps with no instructions until a miss.
 */
import { hashString, mulberry32, pickInt } from '../../../core/random'
import type { DecisionPoint } from '../../../core/decision'

export type NsTool = 'quick_looks' | 'counting' | 'compare_sets' | 'number_bonds' | 'sorting' | 'patterns' | 'ordinals' | 'number_words' | 'guess_rule'

export const NS_TOOL_IDS: NsTool[] = ['quick_looks', 'counting', 'compare_sets', 'number_bonds', 'sorting', 'patterns', 'ordinals', 'number_words', 'guess_rule']

/** Seeded random for one label: the same seed and label always give the same numbers, here and on the server. */
export const fresh = (seed: number, label: string) => mulberry32((Math.trunc(Number(seed)) >>> 0) ^ hashString(label))

/** A seeded shuffle (the list is not changed). */
export const shuffled = <T>(rand: () => number, list: readonly T[]): T[] => {
  const out = list.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = pickInt(rand, 0, i)
    const keep = out[i]
    out[i] = out[j]
    out[j] = keep
  }
  return out
}

export const clampInt = (v: unknown, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.trunc(Number(v)) || lo))

/** The grade as 1, 2 or 3. */
export const gradeOf = (g: unknown) => clampInt(g, 1, 3)

/** Things the tools count, put in sets and use in patterns. Names match the thing catalog (a test checks this). */
export type NsThing = { id: string; one: string; many: string; tag?: 'animal' | 'fruit' | 'school' }

export const NS_THINGS: NsThing[] = [
  { id: 'mango', one: 'mango', many: 'mangoes', tag: 'fruit' },
  { id: 'orange', one: 'orange', many: 'oranges', tag: 'fruit' },
  { id: 'apple', one: 'apple', many: 'apples', tag: 'fruit' },
  { id: 'banana', one: 'banana', many: 'bananas', tag: 'fruit' },
  { id: 'pineapple', one: 'pineapple', many: 'pineapples', tag: 'fruit' },
  { id: 'hen', one: 'hen', many: 'hens', tag: 'animal' },
  { id: 'goat', one: 'goat', many: 'goats', tag: 'animal' },
  { id: 'cow', one: 'cow', many: 'cows', tag: 'animal' },
  { id: 'dog', one: 'dog', many: 'dogs', tag: 'animal' },
  { id: 'cat', one: 'cat', many: 'cats', tag: 'animal' },
  { id: 'sheep', one: 'sheep', many: 'sheep', tag: 'animal' },
  { id: 'bird', one: 'bird', many: 'birds', tag: 'animal' },
  { id: 'pencil', one: 'pencil', many: 'pencils', tag: 'school' },
  { id: 'ruler', one: 'ruler', many: 'rulers', tag: 'school' },
  { id: 'eraser', one: 'eraser', many: 'erasers', tag: 'school' },
  { id: 'crayon', one: 'crayon', many: 'crayons', tag: 'school' },
  { id: 'book', one: 'exercise book', many: 'exercise books', tag: 'school' },
  { id: 'egg', one: 'egg', many: 'eggs' },
  { id: 'bottle_top', one: 'bottle top', many: 'bottle tops' },
  { id: 'bead', one: 'bead', many: 'beads' },
  { id: 'stone', one: 'stone', many: 'stones' },
  { id: 'block', one: 'block', many: 'blocks' },
  { id: 'counter', one: 'counter', many: 'counters' },
  { id: 'star', one: 'star', many: 'stars' },
  { id: 'ball', one: 'ball', many: 'balls' },
]

export const nsThing = (id: string): NsThing => NS_THINGS.find((t) => t.id === id) ?? NS_THINGS[0]

/** Things that are easy to see and count in a set. */
export const COUNT_THING_IDS = ['mango', 'orange', 'apple', 'banana', 'egg', 'bottle_top', 'bead', 'block', 'counter', 'star', 'pineapple']

/** A thing for this seed and label. */
export const pickThing = (seed: number, label: string, ids: readonly string[] = COUNT_THING_IDS): NsThing => nsThing(ids[Math.floor(fresh(seed, label)() * ids.length)])

/** A thing that is not `other` (two sets need two different things). */
export const otherThing = (seed: number, label: string, other: string, ids: readonly string[] = COUNT_THING_IDS): NsThing => {
  const rest = ids.filter((i) => i !== other)
  return nsThing(rest[Math.floor(fresh(seed, label)() * rest.length)])
}

/** A piece to sort or put in a pattern: a thing from the catalog, or a coloured disc (big or small). */
export type NsColour = 'red' | 'blue' | 'yellow' | 'green'
export type NsPiece = { id: string; name: string; thing?: string; colour?: NsColour; size?: 'big' | 'small'; /** A thing drawn smaller than full size (ordering by size), 0 to 1. */ scale?: number }

export const COLOUR_HEX: Record<NsColour, string> = { red: '#DC2626', blue: '#2563EB', yellow: '#EAB308', green: '#16A34A' }
export const COLOURS: NsColour[] = ['red', 'blue', 'yellow', 'green']

export const thingPiece = (id: string, key = id): NsPiece => ({ id: key, name: nsThing(id).one, thing: id })
/** A recolourable ball (the catalog's `colour` option): the default piece for sorting by colour. */
export const ballPiece = (colour: NsColour, key: string): NsPiece => ({ id: key, name: `${colour} ball`, thing: 'ball', colour })
export const discPiece = (colour: NsColour, size: 'big' | 'small' = 'big', key?: string): NsPiece => ({
  id: key ?? `${colour}-${size}`,
  name: `${size === 'small' ? 'small ' : ''}${colour} disc`,
  colour,
  size,
})

// ---- The step every tool plays -------------------------------------------------------------------------------

export type NsStepKind = 'watch' | 'choose' | 'tap'

export type NsStep = {
  id: string
  kind: NsStepKind
  /** Said when the step starts (Show me and Let me try). */
  say: string
  /** Show me: what is said while the step plays, when it differs from `say` (a question says its reason and rule). */
  showSay?: string
  /** Said when the step is done (every mode). */
  after?: string
  /** watch: how long it plays (ms). */
  ms?: number
  /** choose: the question. */
  decision?: DecisionPoint
  /** tap: what is tapped. The id is a thing in the scene; `target` is the one the tool points at (and taps in Show me). */
  point?: DecisionPoint
  target?: (hist: string[]) => string
  /** tap: null when the tap is fine, or why it is wrong. */
  check?: (id: string, hist: string[]) => string | null
  /** tap: the tag a tapped thing gets (a number, an ordinal). */
  label?: (id: string, hist: string[]) => string
  /** Words shown on things when the step is done (Show me: one after another). */
  marks?: { id: string; label: string }[]
  /** For the tool to read (which hidden cell this answer fills, which piece is being placed...). */
  meta?: Record<string, number | string>
}

/** A decision for a tap: events need an id, a prompt and a rule, and the catalog lists it like any other decision. */
export const tapPoint = (id: string, prompt: string, rule: string): DecisionPoint => ({
  id,
  prompt,
  options: [
    { id: 'right', label: 'The right one' },
    { id: 'other', label: 'Another one' },
  ],
  correct: 'right',
  reasons: { right: 'Yes. That is the one.', other: 'That is not the one. Look again.' },
  rule,
})

/** One question with a reason for every option. */
export const choose = (o: {
  id: string
  prompt: string
  options: { id: string; label: string; picture?: string }[]
  correct: string
  reasons: Record<string, string>
  rule: string
  say?: string
  /** Show me: said instead of the right reason alone (a demo lists every choice once). */
  showSay?: string
  after?: string
  meta?: NsStep['meta']
}): NsStep => ({
  id: o.id,
  kind: 'choose',
  say: o.say ?? o.prompt,
  showSay: o.showSay,
  after: o.after,
  meta: o.meta,
  decision: { id: o.id, prompt: o.prompt, options: o.options, correct: o.correct, reasons: o.reasons, rule: o.rule },
})

/** A step that only plays (a flash, a pause to look at what happened). */
export const watch = (id: string, say: string, ms = 2200): NsStep => ({ id, kind: 'watch', say, ms })

/** Numbers to pick from: the right one and near misses, in order, never below `min`. */
export const numberOptions = (right: number, near: number[], min = 0, count = 3): number[] => {
  const set = new Set<number>([right])
  for (const c of near) if (set.size < count && Number.isInteger(c) && c >= min && c !== right) set.add(c)
  for (let d = 1; set.size < count && d < 6; d++) for (const c of [right + d, right - d]) if (set.size < count && c >= min && !set.has(c)) set.add(c)
  return [...set].sort((a, b) => a - b)
}

/** "a, b and c". */
export const listWords = (words: string[]) => (words.length <= 1 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`)

/** Every scene a tool builds: its steps, and what the tool reads to draw. */
export type NsSceneBase = { tool: NsTool; task: string; grade: number; level: number; seed: number; steps: NsStep[] }

/** n is the main number (how many, the whole, the first set); b is the second number for tasks that have two (compare sets; the position asked for in ordinals).
 * flip turns the line the other way round (ordinals). */
export type NsSceneOptions = { task: string; grade: number; level: number; seed: number; n?: number; b?: number; flip?: boolean }

/** The range of n (how many, what whole, how far) a task takes, and whether n fits. */
export type NsRange = { min: number; max: number }
export const inRange = (n: unknown, r: NsRange) => Number.isInteger(n) && (n as number) >= r.min && (n as number) <= r.max

/** A number inside the range, from the seed. */
export const pickIn = (seed: number, label: string, r: NsRange) => pickInt(fresh(seed, label), r.min, r.max)
