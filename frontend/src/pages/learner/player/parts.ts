// Multi-part exam questions: each part is its own question, but the parts of one
// question are always asked together, in order. Pure functions, testable from Node.

import { BANDS } from './types.ts'
import type { Band, PQ, PlayerNode } from './types'
import type { RoundSlot } from './roundPlan'

export type Cursors = Record<Band, number>

/** One entry per settled earlier part: what the learner typed when right, null when the answer was shown. */
export type Given = (string | null)[]

export type ExtraPicks = Record<number, { nodeId: string; qId: string; band: Band }>

/**
 * What the learner reads: shared context, each earlier part with its answer, then this part.
 * Without `given` it is the text with every earlier correct answer, used by hints,
 * walkthroughs and answer records; only show or use it for a part that is being asked,
 * so every earlier part is already settled.
 * `show` rewords an earlier answer for the screen only; leave it out for marking, hints and records.
 */
export function composePrompt(q: PQ, given?: Given, show: (value: string, earlier: { prompt: string; answer: string }) => string = (v) => v): string {
  if (!q.earlier?.length) return q.prompt
  const stem = q.stem ?? ''
  const own = stem ? q.prompt.slice(stem.length + 1) : q.prompt
  const earlier = q.earlier.flatMap((e, i) => {
    const typed = given?.[i]
    if (typed) return [e.prompt, `Your answer: ${show(typed, e)}`]
    // The photo walkthrough (workedSteps.ts) reads "(a) Answer: 2^6", so a power keeps its label there.
    const label = !given && /^\d+\^\d+$/.test(e.answer) ? (/^\([a-h]\) /.exec(e.prompt)?.[0] ?? '') : ''
    return [e.prompt, `${label}Answer: ${show(e.answer, e)}`]
  })
  return [...(stem ? [stem] : []), ...earlier, own].join('\n')
}

/** Every part of q's question, in order (just q when it has one part). Parts left out of the band live in `partners`. */
export function partsOf(node: PlayerNode, band: Band, q: PQ): PQ[] {
  if (!q.group) return [q]
  return [...(node.bands[band] ?? []), ...(node.partners?.[band] ?? [])]
    .filter((x) => x.group === q.group)
    .sort((a, b) => (a.part ?? 0) - (b.part ?? 0))
}

/** The part that must be asked straight after q, or null. */
export function nextPart(node: PlayerNode, band: Band, q: PQ): PQ | null {
  if (!q.group) return null
  return partsOf(node, band, q).find((x) => x.part === (q.part ?? 0) + 1) ?? null
}

/** Ids repeat across bands, so a question is only found with its band. */
export function findQ(node: PlayerNode, id: string, band: Band): PQ | null {
  return [...(node.bands[band] ?? []), ...(node.partners?.[band] ?? [])].find((x) => x.id === id) ?? null
}

export const qKey = (node: PlayerNode, q: PQ): string => {
  const band = BANDS.find((b) => node.bands[b]?.includes(q) || node.partners?.[b]?.includes(q))
  return `${band}:${q.id}`
}

/**
 * The first part of a question whose parts all fit in `room` questions.
 * A whole question counts as one candidate, so a later part is never picked alone.
 */
export function pickQuestion(
  node: PlayerNode,
  band: Band,
  used: string[],
  cursors: Cursors,
  usedQs: PQ[] = [],
  missedStep: string | null = null,
  room = 1
): { q: PQ; band: Band; cursors: Cursors } | null {
  const bi = BANDS.indexOf(band)
  const order = [...BANDS].sort((a, b) => Math.abs(BANDS.indexOf(a) - bi) - Math.abs(BANDS.indexOf(b) - bi))
  const next = { ...cursors }
  const take = (b: Band, accept: (parts: PQ[]) => boolean) => {
    const list = node.bands[b] ?? []
    for (let i = 0; i < list.length; i++) {
      const at = (next[b] + i) % list.length
      const parts = partsOf(node, b, list[at])
      const whole = parts.length === (list[at].parts ?? 1)
      if (whole && parts.length <= room && accept(parts)) {
        next[b] = (at + 1) % list.length
        return { q: parts[0], band: b, cursors: next }
      }
    }
    return null
  }
  const fresh = (parts: PQ[]) => parts.every((q) => !used.includes(composePrompt(q)))
  const usedTemplates = usedQs.map((u) => u.templateId).filter((t): t is string => !!t)
  const otherTemplate = ([q]: PQ[]) => !q.templateId || !usedTemplates.includes(q.templateId)
  const usedNums = usedQs.map((u) => u.numbers ?? [])
  const usedSigs = usedNums.filter((n) => n.length).map((n) => [...n].sort().join('|'))
  const usedBase = new Set(usedNums.flat())
  const numFresh = ([q]: PQ[]) => {
    const n = q.numbers ?? []
    if (!n.length) return true
    if (usedSigs.includes([...n].sort().join('|'))) return false
    if (n.length >= 2 && n.some((x) => usedBase.has(x))) return false
    return true
  }
  if (missedStep) {
    const targets = [band, BANDS[Math.max(0, bi - 1)]].filter((b, i, a) => a.indexOf(b) === i)
    for (const b of targets) {
      const hit = take(b, (p) => fresh(p) && otherTemplate(p) && numFresh(p) && p.some((q) => q.distractors.some((d) => d.failingStep === missedStep)))
      if (hit) return hit
    }
  }
  const tiers: ((p: PQ[]) => boolean)[] = [
    (p) => fresh(p) && otherTemplate(p) && numFresh(p),
    (p) => fresh(p) && numFresh(p),
    (p) => fresh(p) && otherTemplate(p),
    fresh,
    () => true,
  ]
  for (const accept of tiers) {
    for (const b of order) {
      const hit = take(b, accept)
      if (hit) return hit
    }
  }
  return null
}

/** How many questions from this lesson the rest of the round can hold, from position idx. */
export const nodeRoom = (plan: RoundSlot[], idx: number): number => plan.slice(idx).filter((s) => s.kind === 'node').length

/** Put `size` lesson slots side by side from idx; review and probe slots in the way move after them. */
export function fitPlan(plan: RoundSlot[], extraPicks: ExtraPicks, idx: number, size: number): { plan: RoundSlot[]; extraPicks: ExtraPicks } {
  const rest = plan.slice(idx).map((slot, i) => ({ slot, pick: extraPicks[idx + i] }))
  const block = rest.filter((x) => x.slot.kind === 'node').slice(0, size)
  const ordered = [...block, ...rest.filter((x) => !block.includes(x))]
  const picks: ExtraPicks = {}
  for (const [k, v] of Object.entries(extraPicks)) if (Number(k) < idx) picks[Number(k)] = v
  ordered.forEach((x, i) => {
    if (x.pick) picks[idx + i] = x.pick
  })
  return { plan: [...plan.slice(0, idx), ...ordered.map((x) => x.slot)], extraPicks: picks }
}

/** A new question from this lesson for the lesson slot at idx, with the plan arranged so all its parts follow each other. */
export function serveNodeSlot(opts: {
  node: PlayerNode
  plan: RoundSlot[]
  extraPicks: ExtraPicks
  idx: number
  band: Band
  asked: string[]
  qs: PQ[]
  missedStep: string | null
  cursors: Cursors
}) {
  const { node, idx } = opts
  const pick = pickQuestion(node, opts.band, opts.asked, opts.cursors, opts.qs, opts.missedStep, nodeRoom(opts.plan, idx))
  if (!pick) return null
  return { ...pick, ...fitPlan(opts.plan, opts.extraPicks, idx, partsOf(node, pick.band, pick.q).length) }
}
