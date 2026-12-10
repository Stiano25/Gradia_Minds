// Pure functions that choose which lessons fill the review and probe slots of a
// practice round. No browser or network access here, so the file can be swapped
// later for server-side scheduling and is testable from Node.

export type SlotKind = 'node' | 'review' | 'probe'

export type ReviewBand = 'easy' | 'standard' | 'exam'

export interface RoundSlot {
  kind: SlotKind
  /** The lesson the question comes from. */
  nodeId: string
  /** Review slots only: the band to draw the question from. Absent means easy. */
  band?: ReviewBand
}

/** One entry of the server's weakest-first review list. */
export interface ReviewPick {
  nodeId: string
  band: ReviewBand
}

export interface PractisedLesson {
  nodeId: string
  /** epoch ms when the learner last finished a round on this lesson. */
  lastPractisedAt: number
  /** epoch ms when a review question was last drawn from this lesson, or null if never. */
  lastReviewedAt: number | null
}

/** "POW-9.04" -> { family: "POW", grade: 9 }; null when the id does not parse. */
export function parseNodeId(id: string): { family: string; grade: number } | null {
  const m = /^([A-Z]+)-(\d)\.(\d{2})$/.exec(id)
  if (!m) return null
  return { family: m[1], grade: Number(m[2]) }
}

/**
 * The lesson to review. Prefers the server's weakest-first order (only lessons in
 * `candidates`, which are playable and not the current lesson); with no usable server
 * pick it falls back to the practised lesson reviewed longest ago.
 */
function pickReview(
  practisedOthers: PractisedLesson[],
  reviewPicks: ReviewPick[],
  candidates: Set<string>,
  taken: string[] = []
): { nodeId: string; band: ReviewBand } | null {
  const server = reviewPicks.find((p) => candidates.has(p.nodeId) && !taken.includes(p.nodeId))
  if (server) return { nodeId: server.nodeId, band: server.band }
  const old = pickOldestReview(practisedOthers.filter((p) => !taken.includes(p.nodeId)))
  return old ? { nodeId: old, band: 'easy' } : null
}

/** The practised lesson (not the current one) that was reviewed longest ago. */
function pickOldestReview(practisedOthers: PractisedLesson[]): string | null {
  if (!practisedOthers.length) return null
  const sorted = [...practisedOthers].sort(
    (a, b) => (a.lastReviewedAt ?? -Infinity) - (b.lastReviewedAt ?? -Infinity)
  )
  return sorted[0].nodeId
}

/** A playable lesson of the same grade, in a different family, not yet practised. */
function pickProbe(opts: {
  currentNodeId: string
  playableNodeIds: string[]
  practisedIds: Set<string>
}): string | null {
  const cur = parseNodeId(opts.currentNodeId)
  if (!cur) return null
  for (const id of opts.playableNodeIds) {
    if (id === opts.currentNodeId) continue
    if (opts.practisedIds.has(id)) continue
    const p = parseNodeId(id)
    if (!p) continue
    if (p.grade !== cur.grade) continue
    if (p.family === cur.family) continue
    return id
  }
  return null
}

function shuffle<T>(arr: T[], random: () => number): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * The 5 slots of a round, in order. Question 1 is always from the current lesson.
 * From round 2 the round tries to add one review and one probe (or a second review
 * when there is no probe candidate but two or more practised lessons). Any slot that
 * cannot be filled falls back to the current lesson. Extra questions never land in
 * position 1.
 */
export function planRound(opts: {
  currentNodeId: string
  roundNumber: number
  practised: PractisedLesson[]
  playableNodeIds: string[]
  /** Server weakest-first list; empty or missing means use the old rule. */
  reviewPicks?: ReviewPick[]
  random?: () => number
}): RoundSlot[] {
  const { currentNodeId, roundNumber, practised, playableNodeIds } = opts
  const reviewPicks = opts.reviewPicks ?? []
  const random = opts.random ?? Math.random
  const playable = new Set(playableNodeIds)
  const slots: RoundSlot[] = [{ kind: 'node', nodeId: currentNodeId }]

  if (roundNumber < 2) {
    for (let i = 0; i < 4; i++) slots.push({ kind: 'node', nodeId: currentNodeId })
    return slots
  }

  const practisedOthers = practised.filter((p) => p.nodeId !== currentNodeId && playable.has(p.nodeId))
  const practisedIds = new Set(practised.map((p) => p.nodeId))

  const candidates = new Set(playableNodeIds.filter((id) => id !== currentNodeId))
  const review = pickReview(practisedOthers, reviewPicks, candidates)
  const reviewNodeId = review?.nodeId ?? null
  const probeNodeId = pickProbe({ currentNodeId, playableNodeIds, practisedIds })

  const extras: RoundSlot[] = []
  if (review) extras.push({ kind: 'review', nodeId: review.nodeId, band: review.band })

  if (probeNodeId) {
    extras.push({ kind: 'probe', nodeId: probeNodeId })
  } else if (practisedOthers.length >= 2) {
    const second = pickReview(practisedOthers, reviewPicks, candidates, reviewNodeId ? [reviewNodeId] : [])
    if (second) extras.push({ kind: 'review', nodeId: second.nodeId, band: second.band })
  }

  const tail: RoundSlot[] = [
    ...extras,
    ...Array.from({ length: 4 - extras.length }, (): RoundSlot => ({ kind: 'node', nodeId: currentNodeId })),
  ]

  slots.push(...shuffle(tail, random))
  return slots
}

export type RoundAnswerResult = 'correct' | 'wrong' | 'wrong_form'

/**
 * How one submitted round answer counts towards the visible score and total.
 * `attempt` is 0 on the first try and 1 on the retry. A node or review question
 * always counts once in the total, even when the first try is the right value in
 * the wrong form; only a first-try correct answer adds to the score. A probe
 * counts only when right on the first try; a missed probe stays out of both.
 */
export function scoreRoundAnswer(
  slot: SlotKind,
  attempt: number,
  result: RoundAnswerResult
): { score: number; total: number } {
  if (slot === 'probe') {
    return result === 'correct' && attempt === 0 ? { score: 1, total: 1 } : { score: 0, total: 0 }
  }
  return {
    score: result === 'correct' && attempt === 0 ? 1 : 0,
    total: attempt === 0 ? 1 : 0,
  }
}

/**
 * Return the practised list with `nodeId` marked as practised at `now`, keeping
 * its existing `lastReviewedAt` (finishing a round must not make a lesson look
 * "never reviewed").
 */
export function recordPractised(
  practised: PractisedLesson[],
  nodeId: string,
  now: number
): PractisedLesson[] {
  const prev = practised.find((p) => p.nodeId === nodeId)
  return [
    ...practised.filter((p) => p.nodeId !== nodeId),
    { nodeId, lastPractisedAt: now, lastReviewedAt: prev?.lastReviewedAt ?? null },
  ]
}
