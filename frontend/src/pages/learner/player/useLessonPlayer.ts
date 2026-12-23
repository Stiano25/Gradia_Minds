import { useEffect, useRef, useState } from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import { RESUME_VERSION, clearResume, resumeKey } from './resumeStore'
import { softenNote } from './hint'
import { markAnswer, sameValue, unitReminder, unitVerdict } from './marking'
import type { CloseSlip, SlipLine } from './marking'
import { verifiedWorkedSteps } from './workedSteps'
import { firstMissLead, leadText } from './firstMissLead'
import type { Lead } from './firstMissLead'
import { BANDS } from './types'
import type { Band, Distractor, PQ, PlayerIndexEntry, PlayerNode, WeDoItem } from './types'
import { makeUuid, recordAnswer } from './answerQueue'
import { recordRoundCheckin } from './checkinQueue'
import { planRound, recordPractised, scoreRoundAnswer } from './roundPlan'
import type { ReviewPick } from './roundPlan'
import { placeUnmatched } from './placeMistake'
import { composePrompt, findQ, nextPart, pickQuestion, qKey, serveNodeSlot } from './parts'
import type { Cursors, Given } from './parts'
import type { RoundSlot, SlotKind, PractisedLesson } from './roundPlan'

export { clearResume }
export type Phase = 'intro' | 'iDo' | 'hardestLine' | 'youDo' | 'confirm' | 'weDo' | 'practice' | 'round' | 'summary' | 'stepDown'

export interface Feedback {
  kind: 'nudge' | 'wrong' | 'correct' | 'reveal' | 'close'
  text: string
  /** Right answer: the answer to name in "Yes, it's 8!" (falls back to what the learner typed). */
  answer?: string
  /** Right answer: one line on what the learner understood, from the step data (falls back to the effort lines). */
  why?: string
  /** Close: where the slip is in what the learner typed (character range; start equal to end means a missing character). Unknown: the whole answer is circled. */
  slip?: { start: number; end: number }
  /** Close: the one-line hint under "So close!". */
  hint?: string
  /** Close: which small number line to draw, if a picture helps. */
  picture?: 'sign' | 'rounding'
  /** Close: the numbers that line shows. */
  line?: SlipLine
  did?: string
  wrote?: string
  /** First miss in a typed question: the handwritten teacher's note (kind 'wrong' only). */
  lead?: Lead
  /** Right answer with no unit chip picked: the reminder flag (never a wrong answer). */
  unitNote?: string
}

/** The "Let's fix it" walkthrough shown instead of a plain reveal. idx = screens shown; one past the last step is the answer screen. */
export interface Fix {
  stepId: string | null
  did?: string
  text?: string
  /** One screen each. label is the short title; lines are the worked lines with the real numbers (when known). */
  steps: { id: string; label: string; lines?: string[] }[]
  /** Index in steps of the step where the learner slipped, or -1. */
  slipIdx: number
  answer: string
  idx: number
  /** After a sum or digit-order slip: ask the learner to compare their own lines, since no step can be named. */
  compare?: boolean
}

export interface RoundState {
  idx: number
  /** The 5 slots (question 1 is always 'node'). slot.kind decides how it is scored. */
  plan: RoundSlot[]
  /** Extra questions already picked, keyed by round index. */
  extraPicks: Record<number, { nodeId: string; qId: string; band: Band }>
  current: PQ | null
  asked: string[]
  score: number
  total: number
  band: Band
  streak: number
  missStreak: number
  misses: number
  attempt: 0 | 1
  status: 'asking' | 'correct' | 'revealed'
  failedSteps: string[]
  missCounts: Record<string, number>
  maxBand: Band
  lastTemplate: string | null
  lastMissStep: string | null
  stepDownShown: boolean
  /** The step-back was due on the last question, so the round's end screen offers it too. */
  stepBackAtEnd?: boolean
  qs: PQ[]
  /** The band the current question came from (all parts of one question share it). */
  qBand: Band
  /** Answers to the settled parts of the current multi-part question. */
  given: Given
  /** A missed step held over while the remaining parts are asked. */
  carryStep?: string | null
  worstMiss: number
  /** One mark per counted question, in the order asked: right first try, or not. */
  marks: ('right' | 'wrong' | 'close')[]
  /** What each mark stands for, in the same order: for the round-done lines. */
  log?: RoundLogEntry[]
}

export interface RoundLogEntry {
  prompt: string
  answer: string
  /** What was typed first, when not right. */
  wrong: string | null
  /** This lesson's step and mistake the wrong answer matched; null for other lessons' questions. */
  stepId: string | null
  did: string | null
  band: Band
  part: number | null
  /** For "Show me". Missing in rounds saved before these were kept. */
  /** `<band>|<question id>`: ids repeat across bands. */
  qid?: string
  nodeId?: string
  /** 0-based step of that question's own lesson where the wrong answer slipped. */
  stepIdx?: number | null
}

interface Saved {
  phase: Phase
  roundCount: number
  stepMisses: Record<string, number>
  lastBand: Band
  checked: boolean
}

const ROUND_SIZE = 5
/** Gentle nudge when the number is right but a wrong unit chip was picked: not a wrong answer. */
const UNIT_NUDGE = 'Your number is right. Check the unit.'

/** Add a question's mark when it counts toward the score (first try only). */
function addMark(marks: ('right' | 'wrong' | 'close')[] | undefined, sc: { score: number; total: number }, close = false): ('right' | 'wrong' | 'close')[] {
  const m = marks ?? []
  return sc.total > 0 ? [...m, sc.score > 0 ? 'right' : close ? 'close' : 'wrong'] : m
}
const storageKey = (id: string) => `gradia-player:${id}`

function loadSaved(id: string): Saved | null {
  try {
    const raw = localStorage.getItem(storageKey(id))
    return raw ? (JSON.parse(raw) as Saved) : null
  } catch {
    return null
  }
}

function tally(id: string, missed: boolean) {
  try {
    const old = (loadSaved(id) ?? {}) as Record<string, unknown>
    const ex = (old.extra as { seen?: number; misses?: number } | undefined) ?? {}
    localStorage.setItem(
      storageKey(id),
      JSON.stringify({ ...old, extra: { seen: (ex.seen ?? 0) + 1, misses: (ex.misses ?? 0) + (missed ? 1 : 0) } })
    )
  } catch {
    /* ignore */
  }
}

function save(id: string, data: Saved) {
  try {
    // Merge so probe/review tallies written by other lessons are kept.
    const old = loadSaved(id) ?? {}
    localStorage.setItem(storageKey(id), JSON.stringify({ ...old, ...data }))
  } catch {
    /* ignore */
  }
}

interface S {
  phase: Phase
  iDoShown: number
  input: string
  /** The unit chip picked for the current typed answer (null: none). */
  unitPick: string | null
  feedback: Feedback | null
  locked: boolean
  activeStep: string | null
  weIdx: number
  weMisses: number
  round: RoundState | null
  roundCount: number
  /** Rounds finished in this visit (resets on a new visit; survives a refresh). */
  visitRoundCount: number
  stepMisses: Record<string, number>
  lastBand: Band
  checked: boolean
  confirmVia: 'check' | 'weDo'
  /** Why-line shown on the "Correct" sheet after a right You do check. */
  confirmWhy?: string
  /** Unit reminder flag shown on the "Correct" screen after a right You do check with no unit chip. */
  confirmUnit?: string | null
  cursors: Cursors
  prereqId: string | null
  practice: WeDoItem[] | null
  practiceIdx: number
  fix: Fix | null
  /** Same walkthrough for the Together and Practise typed questions. */
  weFix: Fix | null
  /** Extra lessons loaded for the current round's review/probe questions (never persisted). */
  extraNodes: Record<string, PlayerNode>
  // Check-in state (persisted so a refresh keeps them).
  tappedLine: string | null
  confidenceAsked: boolean
  confidencePending: boolean
  pendingYouDo: PendingYouDo | null
  roundCheckinAsked: boolean
}

interface PendingYouDo {
  typed: string
  result: 'correct' | 'wrong' | 'close'
  slip?: string | null
  mistakeId: string | null
  failingStepId: string | null
  feedback: Feedback | null
  activeStep: string | null
  prereqId: string | null
  stepMisses: Record<string, number>
  /** Right answer with no unit chip picked: keep the reminder for the Correct screen. */
  unitNote?: string
  /** The unit chip that was picked when Check was pressed, for the answer log. */
  unitPick?: string | null
}

// ---- Resume after refresh: this device only, never sent anywhere ----
const RESUME_PHASES: Phase[] = ['iDo', 'hardestLine', 'youDo', 'confirm', 'weDo', 'practice', 'round', 'stepDown']

type RoundSnap = Omit<RoundState, 'current' | 'qs'> & { currentKey: string | null; qKeys: string[] }

/** Changes when the lesson content changes, so an old snapshot is ignored. */
function nodeSig(node: PlayerNode): string {
  return [
    node.nodeId,
    node.steps.map((x) => x.id).join(','),
    node.iDoScreens?.length ?? 0,
    node.weDo.length,
    BANDS.map((b) => (node.bands[b] ?? []).map((q) => q.id).join(',')).join('/'),
    node.youDoCheck.prompt,
  ].join('|')
}

function writeResume(node: PlayerNode, s: S) {
  try {
    // Nothing to resume at the start; a finished lesson starts again from the top.
    if (s.phase === 'intro' || s.phase === 'summary') return clearResume(node.nodeId)
    const r = s.round
    // Keys carry the band. An extra lesson's current question is restored from extraPicks instead.
    const round = r ? { ...r, current: null, qs: [], currentKey: r.current ? qKey(node, r.current) : null, qKeys: r.qs.map((q) => qKey(node, q)) } : null
    const snap = {
      v: RESUME_VERSION,
      sig: nodeSig(node),
      s: {
        phase: s.phase,
        iDoShown: s.iDoShown,
        input: s.input,
        unitPick: s.unitPick,
        confirmUnit: s.confirmUnit ?? null,
        feedback: s.feedback,
        locked: s.locked,
        activeStep: s.activeStep,
        weIdx: s.weIdx,
        weMisses: s.weMisses,
        round,
        roundCount: s.roundCount,
        visitRoundCount: s.visitRoundCount,
        stepMisses: s.stepMisses,
        lastBand: s.lastBand,
        checked: s.checked,
        confirmVia: s.confirmVia,
        cursors: s.cursors,
        practiceIdxs: s.practice ? s.practice.map((it) => node.weDo.indexOf(it)) : null,
        practiceIdx: s.practiceIdx,
        fix: s.fix,
        weFix: s.weFix,
        tappedLine: s.tappedLine,
        confidenceAsked: s.confidenceAsked,
        confidencePending: s.confidencePending,
        pendingYouDo: s.pendingYouDo,
        roundCheckinAsked: s.roundCheckinAsked,
      },
    }
    localStorage.setItem(resumeKey(node.nodeId), JSON.stringify(snap))
  } catch {
    /* ignore */
  }
}

/** Validated snapshot, or null when missing, corrupt, from another version or from different lesson content. */
function readResume(node: PlayerNode): Partial<S> | null {
  try {
    const raw = localStorage.getItem(resumeKey(node.nodeId))
    if (!raw) return null
    const d = JSON.parse(raw) as { v?: unknown; sig?: unknown; s?: Record<string, unknown> }
    if (!d || d.v !== RESUME_VERSION || d.sig !== nodeSig(node) || !d.s || typeof d.s !== 'object') return null
    const x = d.s
    const nat = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0
    const isBand = (b: unknown): b is Band => typeof b === 'string' && (BANDS as string[]).includes(b)
    const strOrNull = (v: unknown) => v === null || typeof v === 'string'
    const counts = (o: unknown): o is Record<string, number> =>
      !!o && typeof o === 'object' && Object.values(o as Record<string, unknown>).every(nat)
    const phase = x.phase as Phase
    if (!RESUME_PHASES.includes(phase)) return null
    if (!nat(x.iDoShown) || x.iDoShown < 1 || !nat(x.weIdx) || !nat(x.weMisses) || !nat(x.roundCount) || !nat(x.visitRoundCount) || !nat(x.practiceIdx)) return null
    if (typeof x.input !== 'string' || typeof x.locked !== 'boolean' || typeof x.checked !== 'boolean') return null
    if (!isBand(x.lastBand) || !strOrNull(x.activeStep) || !counts(x.stepMisses)) return null
    if (x.confirmVia !== 'check' && x.confirmVia !== 'weDo') return null
    const cur = x.cursors as Record<string, unknown> | null
    if (!cur || !nat(cur.easy) || !nat(cur.standard) || !nat(cur.exam)) return null
    const iDoTotal = node.iDoScreens?.length ?? 0
    if (x.iDoShown > iDoTotal || x.weIdx >= Math.max(1, node.weDo.length)) return null

    const fb = x.feedback as Feedback | null
    if (fb !== null && (typeof fb !== 'object' || typeof fb.kind !== 'string' || typeof fb.text !== 'string')) return null
    const okFix = (f: unknown): f is Fix | null => {
      if (f === null) return true
      const g = f as Fix
      return !!g && typeof g === 'object' && Array.isArray(g.steps) && nat(g.idx) && typeof g.answer === 'string' && typeof g.slipIdx === 'number'
    }
    if (!okFix(x.fix) || !okFix(x.weFix)) return null

    let round: RoundState | null = null
    if (x.round) {
      const rs = x.round as RoundSnap
      const plan = Array.isArray(rs.plan) && rs.plan.length === ROUND_SIZE && rs.plan.every((sl) => sl && (sl.kind === 'node' || sl.kind === 'review' || sl.kind === 'probe') && typeof sl.nodeId === 'string')
        ? (rs.plan as RoundSlot[])
        : null
      if (!plan) return null
      const byId = new Map<string, PQ>()
      for (const b of BANDS) for (const q of [...(node.bands[b] ?? []), ...(node.partners?.[b] ?? [])]) byId.set(`${b}:${q.id}`, q)
      const qs = Array.isArray(rs.qKeys) ? rs.qKeys.map((k) => byId.get(k)) : []
      if (!qs.length || qs.some((q) => !q)) return null
      // A current question from this lesson is restored by id; an extra question is
      // restored by the extras effect after its lesson is fetched again.
      let current: PQ | null = null
      if (plan[rs.idx]?.kind === 'node') {
        current = rs.currentKey ? byId.get(rs.currentKey) ?? null : null
        if (!current) return null
      }
      if (!nat(rs.idx) || rs.idx >= ROUND_SIZE || !nat(rs.score) || !nat(rs.total) || !nat(rs.streak) || !nat(rs.missStreak) || !nat(rs.misses) || !nat(rs.worstMiss)) return null
      if (!isBand(rs.qBand) || !Array.isArray(rs.given)) return null
      if (!isBand(rs.band) || !isBand(rs.maxBand) || (rs.attempt !== 0 && rs.attempt !== 1)) return null
      if (rs.status !== 'asking' && rs.status !== 'correct' && rs.status !== 'revealed') return null
      if (!Array.isArray(rs.asked) || !Array.isArray(rs.failedSteps) || !counts(rs.missCounts)) return null
      const extraPicks = rs.extraPicks && typeof rs.extraPicks === 'object' ? (rs.extraPicks as RoundState['extraPicks']) : {}
      round = {
        ...rs,
        marks: Array.isArray(rs.marks) ? rs.marks : [],
        plan,
        extraPicks,
        current,
        qs: qs as PQ[],
        lastTemplate: rs.lastTemplate ?? null,
        lastMissStep: rs.lastMissStep ?? null,
      } as RoundState
    }
    if ((phase === 'round' || phase === 'stepDown' || phase === 'practice') && !round) return null

    let practice: WeDoItem[] | null = null
    if (phase === 'practice') {
      const idxs = x.practiceIdxs
      if (!Array.isArray(idxs) || !idxs.length) return null
      const items = idxs.map((i) => (nat(i) ? node.weDo[i] : undefined))
      if (items.some((it) => !it)) return null
      practice = items as WeDoItem[]
      if (x.practiceIdx >= practice.length) return null
    }

    return {
      phase,
      iDoShown: x.iDoShown,
      input: x.input,
      unitPick: strOrNull(x.unitPick) ? (x.unitPick as string) : null,
      confirmUnit: strOrNull(x.confirmUnit) ? (x.confirmUnit as string) : null,
      feedback: fb,
      locked: x.locked,
      activeStep: x.activeStep as string | null,
      weIdx: x.weIdx,
      weMisses: x.weMisses,
      round,
      roundCount: x.roundCount,
      visitRoundCount: x.visitRoundCount,
      stepMisses: x.stepMisses,
      lastBand: x.lastBand,
      checked: x.checked,
      confirmVia: x.confirmVia,
      cursors: { easy: cur.easy, standard: cur.standard, exam: cur.exam },
      practice,
      practiceIdx: x.practiceIdx,
      fix: x.fix as Fix | null,
      weFix: x.weFix as Fix | null,
      extraNodes: {},
      tappedLine: strOrNull(x.tappedLine) ? (x.tappedLine as string) : null,
      confidenceAsked: typeof x.confidenceAsked === 'boolean' ? x.confidenceAsked : false,
      confidencePending: typeof x.confidencePending === 'boolean' ? x.confidencePending : false,
      pendingYouDo: x.pendingYouDo && typeof x.pendingYouDo === 'object' ? (x.pendingYouDo as PendingYouDo) : null,
      roundCheckinAsked: typeof x.roundCheckinAsked === 'boolean' ? x.roundCheckinAsked : false,
    }
  } catch {
    return null
  }
}

const randomCursors = (n: PlayerNode): Cursors => {
  const off = (b: Band) => {
    const c = n.bands[b]?.length ?? 0
    return c ? Math.floor(Math.random() * c) : 0
  }
  return { easy: off('easy'), standard: off('standard'), exam: off('exam') }
}

/** sample: a parent trying a lesson during sign-up. Nothing is sent, and nothing is read from or written to this device. */
export function useLessonPlayer(node: PlayerNode, index: PlayerIndexEntry[] = [], sample = false) {
  const [s, setS] = useState<S>(() => {
    const saved = sample ? null : loadSaved(node.nodeId)
    const off = (b: Band) => {
      const n = node.bands[b]?.length ?? 0
      return n ? Math.floor(Math.random() * n) : 0
    }
    const base: S = {
      phase: 'intro',
      iDoShown: 1,
      input: '',
      unitPick: null,
      confirmUnit: null,
      feedback: null,
      locked: false,
      activeStep: null,
      weIdx: 0,
      weMisses: 0,
      round: null,
      roundCount: saved?.roundCount ?? 0,
      visitRoundCount: 0,
      stepMisses: saved?.stepMisses ?? {},
      lastBand: saved?.lastBand ?? 'easy',
      checked: saved?.checked ?? false,
      confirmVia: 'check',
      cursors: { easy: off('easy'), standard: off('standard'), exam: off('exam') },
      prereqId: null,
      practice: null,
      practiceIdx: 0,
      fix: null,
      weFix: null,
      extraNodes: {},
      tappedLine: null,
      confidenceAsked: false,
      confidencePending: false,
      pendingYouDo: null,
      roundCheckinAsked: false,
    }
    const restored = sample ? null : readResume(node)
    return restored ? { ...base, ...restored } : base
  })

  // Save progress on this device so a refresh resumes where the learner was.
  useEffect(() => {
    if (!sample) writeResume(node, s)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s])

  useEffect(() => {
    if (sample) return
    save(node.nodeId, {
      phase: s.phase === 'stepDown' || s.phase === 'practice' ? 'round' : s.phase,
      roundCount: s.roundCount,
      stepMisses: s.stepMisses,
      lastBand: s.lastBand,
      checked: s.checked,
    })
  }, [node.nodeId, s.phase, s.roundCount, s.stepMisses, s.lastBand, s.checked])

  const hasBundle = (id: string | null | undefined) => !!id && index.some((e) => e.nodeId === id)

  // ---- practised lessons (browser, per learner; phones are shared) ----
  const practisedKey = () => {
    if (sample) return ''
    let uid = ''
    try {
      const id = useAuthStore.getState().user?.id
      if (id !== undefined && id !== null) uid = String(id)
    } catch {
      /* ignore */
    }
    return uid ? `gradia-practised:${uid}` : ''
  }
  const readPractised = (): PractisedLesson[] => {
    const k = practisedKey()
    if (!k) return []
    try {
      const parsed = JSON.parse(localStorage.getItem(k) ?? '[]')
      return Array.isArray(parsed)
        ? parsed.filter((p) => p && typeof p.nodeId === 'string' && typeof p.lastPractisedAt === 'number')
        : []
    } catch {
      return []
    }
  }
  const writePractised = (list: PractisedLesson[]) => {
    const k = practisedKey()
    if (!k) return
    try {
      localStorage.setItem(k, JSON.stringify(list))
    } catch {
      /* ignore */
    }
  }
  const markPractised = (nodeId: string) => {
    writePractised(recordPractised(readPractised(), nodeId, Date.now()))
  }
  const markReviewed = (nodeId: string) => {
    writePractised(readPractised().map((p) => (p.nodeId === nodeId ? { ...p, lastReviewedAt: Date.now() } : p)))
  }

  // Prefetch the review/probe lessons named by a round plan, so a round can start
  // without waiting on the network. Failures are silently left for fallback. Each
  // file is requested only once per visit.
  const prefetchedRef = useRef<Set<string>>(new Set())
  const prefetchExtras = (plan: RoundSlot[]) => {
    const needed = [...new Set(plan.filter((sl) => sl.kind !== 'node').map((sl) => sl.nodeId))]
    for (const id of needed) {
      if (prefetchedRef.current.has(id)) continue
      prefetchedRef.current.add(id)
      fetch(`/player-data/${id}.json`)
        .then((r) => (r.ok ? r.json() : null))
        .then((j: PlayerNode | null) => {
          if (j && j.bands) setS((p) => ({ ...p, extraNodes: { ...p.extraNodes, [id]: j } }))
        })
        .catch(() => undefined)
    }
  }

  // Server weakest-first review list. Best effort: any failure leaves it empty and the
  // old "reviewed longest ago" rule is used. Refreshed when a round finishes.
  const reviewPicksRef = useRef<ReviewPick[]>([])
  const fetchReviewPicks = () => {
    if (sample) return
    import('@/lib/api')
      .then(({ api }) => api.learner.getReviewPicks())
      .then((list) => {
        if (Array.isArray(list)) {
          reviewPicksRef.current = list.filter(
            (p) => p && typeof p.nodeId === 'string' && ['easy', 'standard', 'exam'].includes(p.band)
          )
        }
      })
      .catch(() => undefined)
  }
  useEffect(() => {
    fetchReviewPicks()
  }, [])
  useEffect(() => {
    if (s.phase === 'summary') fetchReviewPicks()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.phase])

  const playableIds = index.map((e) => e.nodeId)
  const playableKey = playableIds.join('|')

  // The same plan (same extra node ids) is used to prefetch and to build a new round.
  const nextRoundPlan = (roundCount: number) =>
    planRound({
      currentNodeId: node.nodeId,
      roundNumber: roundCount + 1,
      practised: readPractised(),
      playableNodeIds: playableIds,
      reviewPicks: reviewPicksRef.current,
    })

  // When a round finishes: mark this lesson practised, then prefetch the extras the
  // next round will want (so "Another round" never has to wait).
  useEffect(() => {
    if (s.phase !== 'summary') return
    markPractised(node.nodeId)
    prefetchExtras(nextRoundPlan(s.roundCount))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.phase, s.roundCount])

  // Prefetch the next round's extras before the round can start, so a learner who
  // skips straight to rounds (or goes straight from You do) still gets the review
  // and probe questions. Best effort: never blocks, and a missing file falls back.
  useEffect(() => {
    if (!['intro', 'iDo', 'hardestLine', 'youDo', 'confirm', 'weDo'].includes(s.phase)) return
    prefetchExtras(nextRoundPlan(s.roundCount))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.phase, s.roundCount, node.nodeId, playableKey])

  // Mark a review lesson as reviewed once per round, so "reviewed longest ago" advances.
  const markedRoundRef = useRef<number | null>(null)
  useEffect(() => {
    const r = s.round
    if (!r || s.phase !== 'round') return
    if (markedRoundRef.current === s.roundCount) return
    markedRoundRef.current = s.roundCount
    for (const k of Object.keys(r.extraPicks)) {
      const idx = Number(k)
      if (r.plan[idx]?.kind === 'review') markReviewed(r.plan[idx].nodeId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.round, s.phase, s.roundCount])

  // After a refresh (or when a plan names an extra lesson not yet loaded), load the
  // extra lessons and restore the current extra question if it is still missing.
  // Runs in any phase that carries a round, so extras survive a refresh on the
  // step-down or practice screens too.
  useEffect(() => {
    const r = s.round
    if (!r || (s.phase !== 'round' && s.phase !== 'stepDown' && s.phase !== 'practice')) return
    const pending = r.plan
      .map((sl, i) => ({ sl, i }))
      .filter(({ sl }) => sl.kind !== 'node' && !s.extraNodes[sl.nodeId])
    if (!pending.length) return
    let live = true
    Promise.all(
      pending.map(({ sl, i }) =>
        fetch(`/player-data/${sl.nodeId}.json`)
          .then((res) => (res.ok ? res.json() : null))
          .then((j: PlayerNode | null) => ({ i, nodeId: sl.nodeId, j }))
          .catch(() => ({ i, nodeId: sl.nodeId, j: null }))
      )
    ).then((results) => {
      if (!live) return
      setS((p) => {
        if (!p.round) return p
        let round: RoundState = {
          ...p.round,
          plan: p.round.plan.map((sl) => ({ ...sl })),
          extraPicks: { ...p.round.extraPicks },
        }
        let extraNodes = { ...p.extraNodes }
        for (const { i, nodeId: nid, j } of results) {
          if (j && j.bands) extraNodes[nid] = j
          else if (round.plan[i] && round.plan[i].kind !== 'node') round.plan[i] = { kind: 'node', nodeId: node.nodeId }
        }
        // The current question is still missing (a file that failed to load, or an
        // extra whose question id is unknown): fall back to a question from this
        // lesson instead of leaving a blank screen.
        if (!round.current) {
          const slot = round.plan[round.idx]
          let q: PQ | null = null
          if (slot.kind !== 'node') {
            const en = extraNodes[slot.nodeId]
            const qId = round.extraPicks[round.idx]?.qId
            q = en && qId ? findQ(en, qId, round.extraPicks[round.idx].band) : null
            if (q) round = { ...round, current: q }
          }
          if (!q) {
            const served = serveLesson(round, round.idx, p.cursors)
            if (served) {
              round = served.round
              p = { ...p, cursors: served.cursors }
            }
          }
        }
        return { ...p, round, extraNodes }
      })
    })
    return () => { live = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.round?.plan, s.extraNodes, s.phase])

  const iDoTotal = node.iDoScreens?.length ?? 0
  const set = (p: Partial<S>) => setS((prev) => ({ ...prev, ...(p.round ? { ...p, round: withLog(prev, p.round) } : p) }))

  /** When an answer adds a mark, note which question it was and what was typed. */
  function withLog(prev: S, round: RoundState): RoundState {
    const old = prev.round
    const q = old?.current
    const added = round.marks.length
    if (!old || !q || round.idx !== old.idx || added !== old.marks.length + 1) return round
    const slot = old.plan[old.idx]
    const own = !slot || slot.kind === 'node'
    const right = round.marks[added - 1] === 'right'
    const hit = right ? null : distractorFor(prev.input, q)
    const nodeId = own ? node.nodeId : slot.nodeId
    const qNode = own ? node : prev.extraNodes[nodeId]
    const slipId = right || !qNode ? null : hit?.failingStep ?? findMiss(prev.input, q, qNode)?.stepId ?? (own && round.missCounts !== old.missCounts ? round.lastMissStep : null)
    const stepIdx = slipId ? qNode.steps.findIndex((x) => x.id === slipId) : -1
    const entry: RoundLogEntry = {
      qid: `${own ? old.qBand : old.extraPicks[old.idx]?.band ?? 'easy'}|${q.id}`,
      nodeId,
      stepIdx: stepIdx >= 0 ? stepIdx : null,
      prompt: q.prompt,
      answer: q.answer,
      wrong: right ? null : prev.input.trim(),
      stepId: right || !own ? null : hit?.failingStep ?? round.lastMissStep,
      did: hit && own ? node.mistakes.find((m) => m.id === hit.mistakeId)?.did ?? null : null,
      band: own ? old.qBand : 'easy',
      part: q.part ?? null,
    }
    // A round restored from before this note was kept has no log to add to.
    const log = old.log ?? (old.marks.length ? null : [])
    return log ? { ...round, log: [...log, entry] } : round
  }

  const [sessionId] = useState(() => makeUuid())
  const questionShownAtRef = useRef<{ key: string | null; at: number; attempt: number }>({ key: null, at: 0, attempt: 1 })

  const capMs = (ms: number) => Math.max(0, Math.min(3600000, Math.round(ms)))

  const questionKeyFor = (st: S): string | null => {
    if (st.phase === 'youDo') return 'check'
    if (st.phase === 'weDo') return `we-${st.weIdx}`
    if (st.phase === 'practice') return `practice-${st.practiceIdx}`
    if (st.phase === 'round' && st.round) {
      const kind = st.round.plan[st.round.idx]?.kind ?? 'node'
      return `round-${st.roundCount}-${st.round.idx}-${kind}`
    }
    return null
  }

  useEffect(() => {
    const key = questionKeyFor(s)
    const qr = questionShownAtRef.current
    if (key !== null && key !== qr.key) {
      qr.key = key
      qr.at = performance.now()
      qr.attempt = 1
    } else if (key === null) {
      qr.key = null
    }
  })

  const distractorFor = (input: string, q: { distractors: Distractor[]; form: string }): Distractor | null =>
    (q.distractors ?? []).find((x) => sameValue(x.value, input, q.form)) ?? null

  // A wrong answer that matched no listed distractor is placed at a worked step when
  // its value is on a line of that step, otherwise labelled 'unlisted'.
  const placeWrong = (
    typed: string,
    q: { prompt: string; answer?: string | null; accepted?: string[]; form: string },
    n: PlayerNode
  ) =>
    placeUnmatched({
      typed,
      nodeId: n.nodeId,
      worked: verifiedWorkedSteps({ prompt: q.prompt, answer: q.answer, accepted: q.accepted }),
      mistakes: n.mistakes,
      same: (a, b) => sameValue(a, b, q.form),
    })

  const recordTyped = (opts: {
    questionId: string
    prompt: string
    phase: 'you_do_check' | 'we_do' | 'practise' | 'round'
    slot: 'node' | 'review' | 'probe'
    nodeId: string
    band: Band | null
    typedAnswer: string
    result: 'correct' | 'wrong' | 'wrong_form' | 'close'
    slip?: string | null
    unitPick?: string | null
    mistakeId: string | null
    failingStepId: string | null
    roundNumber: number | null
    positionInRound: number | null
    confidenceStars?: number | null
    tappedLine?: string | null
  }) => {
    if (sample) return
    const key = questionKeyFor(s)
    const qr = questionShownAtRef.current
    if (qr.key !== key) {
      qr.key = key
      qr.at = performance.now()
      qr.attempt = 1
    }
    const stateAttempt =
      opts.phase === 'round'
        ? (s.round?.attempt ?? 0) + 1
        : opts.phase === 'we_do' || opts.phase === 'practise'
          ? s.weMisses + 1
          : 1
    const attempt = Math.max(qr.attempt, stateAttempt)
    const timeMs = capMs(performance.now() - qr.at)
    qr.attempt = attempt + 1
    qr.at = performance.now()
    // The server only takes these slip names. Any other close answer is saved as plain wrong, so it is not thrown away.
    const unsavedSlip = opts.result === 'close' && !['sign', 'rounding', 'places'].includes(opts.slip ?? '')
    const result = unsavedSlip ? 'wrong' : opts.result
    void recordAnswer({
      session_id: sessionId,
      lesson_node_id: node.nodeId,
      node_id: opts.nodeId,
      question_id: opts.questionId,
      question_prompt: opts.prompt,
      phase: opts.phase,
      slot: opts.slot,
      band: opts.band,
      is_word_question: null,
      typed_answer: opts.typedAnswer,
      result,
      slip: result === 'close' ? opts.slip ?? null : null,
      unit_pick: opts.unitPick ?? null,
      attempt_number: attempt,
      hint_used: attempt > 1,
      mistake_id: opts.mistakeId,
      failing_step_id: opts.failingStepId,
      time_ms: timeMs,
      confidence_stars: opts.confidenceStars ?? null,
      tapped_line: opts.tappedLine ?? null,
      round_number: opts.roundNumber,
      position_in_round: opts.positionInRound,
    })
  }

  const recordRound = (
    slot: SlotKind,
    nodeId: string,
    q: PQ,
    band: Band,
    typed: string,
    result: 'correct' | 'wrong' | 'wrong_form' | 'close',
    mistakeId: string | null,
    failingStepId: string | null,
    slip: string | null = null,
  ) => {
    recordTyped({
      slip,
      unitPick: s.unitPick ?? null,
      questionId: q.id,
      prompt: q.prompt,
      phase: 'round',
      slot,
      nodeId,
      band,
      typedAnswer: typed,
      result,
      mistakeId,
      failingStepId,
      roundNumber: s.roundCount + 1,
      positionInRound: (s.round?.idx ?? 0) + 1,
    })
  }

  const recordIDoAnswer = (info: {
    screenId?: string
    pos: number
    prompt: string
    typedAnswer: string
    result: 'correct' | 'wrong'
    attemptNumber: number
    timeMs: number
  }) => {
    if (sample) return
    void recordAnswer({
      session_id: sessionId,
      lesson_node_id: node.nodeId,
      node_id: node.nodeId,
      question_id: `${node.nodeId}/ido-${info.screenId ?? info.pos}`,
      question_prompt: info.prompt,
      phase: 'i_do',
      slot: 'node',
      band: null,
      is_word_question: null,
      typed_answer: info.typedAnswer,
      result: info.result,
      unit_pick: null,
      attempt_number: info.attemptNumber,
      hint_used: info.attemptNumber > 1,
      mistake_id: null,
      failing_step_id: null,
      time_ms: capMs(info.timeMs),
      confidence_stars: null,
      tapped_line: null,
      round_number: null,
      position_in_round: null,
    })
  }

  const weQuestionId = (item: WeDoItem): string => `${node.nodeId}/we-${node.weDo.indexOf(item) + 1}`

  function stepIndexLabel(stepId: string | null): string {
    const i = node.steps.findIndex((x) => x.id === stepId)
    return i >= 0 ? `Check step ${i + 1}` : 'Have another look'
  }

  function findMiss(input: string, q: { distractors: PQ['distractors']; form: string }, n: PlayerNode = node) {
    const d = q.distractors.find((x) => sameValue(x.value, input, q.form))
    if (!d) return null
    const m = n.mistakes.find((x) => x.id === d.mistakeId)
    const stepId = m?.stepId ?? d.failingStep ?? null
    const prereq =
      m?.prereqNodeId ?? n.steps.find((x) => x.id === stepId)?.prereq ?? n.prereqNodeId
    return { text: m?.feedback ?? stepIndexLabel(stepId), did: m?.did, stepId, prereq }
  }

  /** First-miss feedback: a handwritten note naming what the learner did, with this question's own numbers. */
  /** The step a right answer is credited to: one of the steps this question's wrong answers fail at, spread over them by the question's id so every step's line gets used. */
  function whyStepOf(id: string, distractors: Distractor[] | undefined): string | null {
    const steps = [...new Set((distractors ?? []).map((d) => d.failingStep).filter(Boolean))].sort()
    if (!steps.length) return null
    let h = 0
    for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0
    return steps[h % steps.length]
  }

  /** The why-line of a step, with the question's numbers filled in. A line written for this exact question (whys) wins over the step's general line. Undefined when there is none, or a number it needs is missing. */
  function whyLine(
    stepId: string | null | undefined,
    q: { answer: string | null; numbers?: string[]; whys?: Record<string, string> | null },
    n: PlayerNode = node
  ): string | undefined {
    if (!stepId) return undefined
    const own = q.whys?.[stepId]
    if (own) return own
    const raw = n.steps.find((x) => x.id === stepId)?.why
    if (!raw) return undefined
    let ok = true
    const text = raw.replace(/\{(answer|n[1-4])\}/g, (_m, k: string) => {
      const v = k === 'answer' ? q.answer : q.numbers?.[Number(k.slice(1)) - 1]
      if (!v) ok = false
      return v ?? ''
    })
    return ok ? text : undefined
  }

  /** "So close!" feedback for a slip the marker spotted. */
  function closeFeedback(c: CloseSlip, input: string): Feedback {
    return { kind: 'close', text: c.hint, hint: c.hint, picture: c.picture, line: c.line, wrote: input, slip: c.range }
  }

  /** The answer is a result from part way through the working. */
  function partFeedback(input: string): Feedback {
    const lead: Lead = { kind: 'part', saw: 'That is right for one part.', stepNo: null, nudge: 'What is left to do?' }
    return { kind: 'wrong', text: leadText(lead), wrote: input, lead }
  }

  /** Second miss on a decimal-point slip: say only the decimal-place idea, no walkthrough. One extra try per question. */
  const pointRetryRef = useRef<{ key: string; n: number }>({ key: '', n: 0 })
  function pointRetry(c: CloseSlip | undefined, key: string, answer: string, input: string): Feedback | null {
    if (c?.slip !== 'point') return null
    if (pointRetryRef.current.key !== key) pointRetryRef.current = { key, n: 0 }
    if (pointRetryRef.current.n >= 1) return null
    pointRetryRef.current.n += 1
    const places = (answer.split('.')[1] ?? '').replace(/\D/g, '').length
    const hint = places > 0
      ? `Still the same digits. The answer has ${places} decimal place${places === 1 ? '' : 's'}. Count them in from the right.`
      : 'Still the same digits. The answer is a whole number, so it has no decimal point.'
    return { kind: 'close', text: hint, hint, wrote: input }
  }

  function missFeedback(
    q: { prompt: string; answer: string | null; accepted?: string[]; templateId?: string | null },
    input: string,
    miss: ReturnType<typeof findMiss>,
    stepId: string | null,
    n: PlayerNode = node,
    commonStepId?: string | null
  ): Feedback {
    const did = softenNote(miss?.did, q.prompt, input)
    const slipM = !miss && commonStepId ? n.mistakes.find((x) => x.stepId === commonStepId) : undefined
    const commonSlip = softenNote(slipM?.did, q.prompt, input)
    const lead = firstMissLead({
      prompt: q.prompt,
      wrote: input,
      did,
      matched: !!miss,
      stepId,
      steps: n.steps,
      worked: verifiedWorkedSteps(q),
      answer: q.answer,
      commonSlip,
    })
    return { kind: 'wrong', text: leadText(lead), wrote: input, lead }
  }

  /** Walkthrough for a revealed question. A step is blamed only when this wrong input matches a listed mistake (distractor/mistake match). Mistake text is only kept when it uses numbers already on screen. */
  function buildFix(input: string, q: PQ, n: PlayerNode): Fix {
    const d = q.distractors.find((x) => sameValue(x.value, input, q.form))
    let m = d ? n.mistakes.find((x) => x.id === d.mistakeId) : undefined
    // Only this answer can blame a step: the first miss's step is not carried over.
    const stepId = m?.stepId ?? d?.failingStep ?? null
    if (!m && stepId) m = n.mistakes.find((x) => x.stepId === stepId)
    const safe = (t?: string | null) => softenNote(t, q.prompt, input)
    const worked = verifiedWorkedSteps(q)
    const known = stepId && n.steps.some((x) => x.id === stepId) ? stepId : null
    return {
      stepId: known,
      did: safe(m?.did),
      text: safe(m?.feedback),
      ...fixSteps(worked, known, n),
      answer: q.answer,
      idx: 1,
    }
  }

  /** Steps and slipped-step index: the worked steps with the real numbers, else the lesson's general steps. */
  function fixSteps(worked: ReturnType<typeof verifiedWorkedSteps>, stepId: string | null, n: PlayerNode) {
    if (worked) {
      const short = stepId ? stepId.split('/').pop() : undefined
      return {
        steps: worked.map((w, i) => ({ id: `w${i}`, label: w.title, lines: w.lines })),
        slipIdx: short ? worked.findIndex((w) => w.stepId === short) : -1,
      }
    }
    return {
      steps: n.steps.map((x) => ({ id: x.id, label: x.label })),
      slipIdx: stepId ? n.steps.findIndex((x) => x.id === stepId) : -1,
    }
  }

  /** Walkthrough for a Together / Practise question the learner missed twice. Never a bare answer. */
  function buildWeFix(item: WeDoItem): Fix {
    const worked = verifiedWorkedSteps({ prompt: item.prompt, answer: item.answer, accepted: item.accepted })
    const own = node.steps.find((x) => x.id === item.stepId)
    if (worked) {
      return { stepId: own?.id ?? null, ...fixSteps(worked, own?.id ?? null, node), answer: item.answer ?? '', idx: 1 }
    }
    return {
      stepId: own?.id ?? null,
      steps: own ? [{ id: own.id, label: own.label }] : node.steps.map((x) => ({ id: x.id, label: x.label })),
      slipIdx: own ? 0 : -1,
      answer: item.answer ?? '',
      idx: 1,
    }
  }

  function bumpStep(stepId: string | null, base: Record<string, number>) {
    if (!stepId) return base
    return { ...base, [stepId]: (base[stepId] ?? 0) + 1 }
  }

  function newRound(base: S, band: Band): S {
    // Round done says "next round practises step N": carry the step that slipped most.
    const last = base.round
    const worst = Object.entries(last?.missCounts ?? {}).sort((a, b) => b[1] - a[1])[0]?.[0]
    const focus = worst ?? last?.failedSteps[0] ?? null
    const plan = nextRoundPlan(base.roundCount)
    // Resolve extras that are already prefetched; an unloaded extra falls back to a
    // question from this lesson, so a round never waits on the network.
    const extraPicks: Record<number, { nodeId: string; qId: string; band: Band }> = {}
    const resolvedPlan = plan.map((sl, i) => {
      if (sl.kind === 'node') return sl
      const en = base.extraNodes[sl.nodeId]
      if (!en) return { kind: 'node' as SlotKind, nodeId: node.nodeId }
      const wantBand: Band = sl.kind === 'review' ? sl.band ?? 'easy' : 'easy'
      // One slot, so only a one-part question.
      const ep = pickQuestion(en, wantBand, [], randomCursors(en), [], null, 1)
      if (!ep) return { kind: 'node' as SlotKind, nodeId: node.nodeId }
      extraPicks[i] = { nodeId: sl.nodeId, qId: ep.q.id, band: ep.band }
      return sl
    })
    const pick = serveNodeSlot({ node, plan: resolvedPlan, extraPicks, idx: 0, band, asked: [], qs: [], missedStep: focus, cursors: base.cursors })
    if (!pick) {
      return { ...base, phase: 'summary', round: null, feedback: null, input: '', unitPick: null, confirmUnit: null, locked: false, activeStep: null }
    }
    const round: RoundState = {
      idx: 0,
      plan: pick.plan,
      extraPicks: pick.extraPicks,
      current: pick.q,
      asked: [composePrompt(pick.q)],
      qBand: pick.band,
      given: [],
      score: 0,
      total: 0,
      band: pick.band,
      streak: 0,
      missStreak: 0,
      misses: 0,
      attempt: 0,
      status: 'asking',
      failedSteps: [],
      marks: [],
      missCounts: {},
      maxBand: pick.band,
      lastTemplate: pick.q.templateId ?? null,
      lastMissStep: null,
      carryStep: focus,
      stepDownShown: false,
      qs: [pick.q],
      worstMiss: 0,
    }
    return {
      ...base,
      phase: 'round',
      round,
      cursors: pick.cursors,
      feedback: null,
      input: '',
      unitPick: null,
      confirmUnit: null,
      locked: false,
      activeStep: null,
    }
  }

  function finish(base: S, r: RoundState): S {
    return {
      ...base,
      phase: 'summary',
      round: r,
      roundCount: base.roundCount + 1,
      visitRoundCount: base.visitRoundCount + 1,
      lastBand: r.band,
      feedback: null,
      input: '',
      unitPick: null,
      confirmUnit: null,
      locked: false,
      activeStep: null,
    }
  }

  /** A new question from this lesson at position idx. */
  function serveLesson(r: RoundState, idx: number, cursors: Cursors): { round: RoundState; cursors: Cursors } | null {
    const plan = r.plan.map((sl, i) => (i === idx ? { kind: 'node' as SlotKind, nodeId: node.nodeId } : sl))
    const mp = serveNodeSlot({ node, plan, extraPicks: r.extraPicks, idx, band: r.band, asked: r.asked, qs: r.qs, missedStep: r.lastMissStep ?? r.carryStep ?? null, cursors })
    if (!mp) return null
    return {
      round: {
        ...r,
        idx,
        plan: mp.plan,
        extraPicks: mp.extraPicks,
        current: mp.q,
        asked: [...r.asked, composePrompt(mp.q)],
        qs: [...r.qs, mp.q],
        qBand: mp.band,
        given: [],
        // Another band only because the question had to fit: the learner's band stays.
        maxBand: BANDS.indexOf(mp.band) > BANDS.indexOf(r.maxBand) ? mp.band : r.maxBand,
        lastTemplate: mp.q.templateId ?? null,
        lastMissStep: null,
        carryStep: null,
        attempt: 0,
        status: 'asking',
      },
      cursors: mp.cursors,
    }
  }

  function proceed(base: S, r: RoundState): S {
    const nextIdx = r.idx + 1
    if (nextIdx >= ROUND_SIZE) return finish(base, r)
    const clean = { phase: 'round' as Phase, feedback: null, input: '', unitPick: null, confirmUnit: null, locked: false, activeStep: null }
    // The next part of the same question comes first. The plan already holds a lesson slot for it.
    const follow = r.current && r.plan[r.idx].kind === 'node' ? nextPart(node, r.qBand, r.current) : null
    if (follow) {
      return {
        ...base,
        ...clean,
        round: {
          ...r,
          idx: nextIdx,
          current: follow,
          asked: [...r.asked, composePrompt(follow)],
          qs: [...r.qs, follow],
          carryStep: r.lastMissStep ?? r.carryStep ?? null,
          lastMissStep: null,
          attempt: 0,
          status: 'asking',
        },
      }
    }
    const slot = r.plan[nextIdx]
    if (slot.kind !== 'node') {
      // Extra slot: use the prefetched question, or fall back to this lesson.
      const picked = r.extraPicks[nextIdx]
      const en = base.extraNodes[slot.nodeId]
      const q = picked && en ? findQ(en, picked.qId, picked.band) : null
      if (q) return { ...base, ...clean, round: { ...r, idx: nextIdx, current: q, given: [], attempt: 0, status: 'asking' } }
    }
    const served = serveLesson(r, nextIdx, base.cursors)
    if (!served) return finish(base, r)
    return { ...base, ...clean, round: served.round, cursors: served.cursors }
  }

  const begin = () => setS((p) => ({ ...p, phase: 'iDo', iDoShown: 1 }))
  const skipToRounds = () => setS(newRound(s, s.lastBand))
  const continueFromConfirm = () => setS(newRound(s, s.lastBand))
  const startRound = () => setS(newRound(s, s.lastBand))
  const advanceIDo = (from: number) => from + 1
  const nextIDo = () => {
    if (s.iDoShown < iDoTotal) set({ iDoShown: advanceIDo(s.iDoShown) })
    else set({ phase: 'hardestLine', input: '', unitPick: null, feedback: null, locked: false, activeStep: null })
  }
  const prevIDo = () => set({ iDoShown: Math.max(1, s.iDoShown - 1) })
  /** Dev-only review: jump straight to I do screen n (1-based). Never wired to learner controls. */
  const jumpIDo = (n: number) => set({ iDoShown: Math.min(Math.max(1, n), iDoTotal) })
  const replayIDo = () => set({ iDoShown: 1 })

  // ---- Check-in answers ----
  const tapHardestLine = (stepId: string | null) => {
    // stepId is a node.steps id, or null for "All clear".
    set({ tappedLine: stepId ?? 'all_clear', phase: 'youDo', input: '', unitPick: null, confirmUnit: null, feedback: null, locked: false, activeStep: null })
  }
  const finishYouDo = (pending: PendingYouDo, confidenceStars: number | null) => {
    recordTyped({
      questionId: `${node.nodeId}/check`,
      prompt: node.youDoCheck.prompt,
      phase: 'you_do_check',
      slot: 'node',
      nodeId: node.nodeId,
      band: null,
      typedAnswer: pending.typed,
      result: pending.result,
      slip: pending.slip ?? null,
      unitPick: pending.unitPick ?? null,
      mistakeId: pending.mistakeId,
      failingStepId: pending.failingStepId,
      roundNumber: null,
      positionInRound: null,
      confidenceStars,
      tappedLine: s.tappedLine,
    })
    const clearTapped = s.tappedLine ? { tappedLine: null as string | null } : {}
    if (pending.result === 'correct') {
      set({ phase: 'confirm', confirmVia: 'check', confirmWhy: whyLine(whyStepOf(`${node.nodeId}/check`, node.youDoCheck.distractors), { answer: node.youDoCheck.answer }), confirmUnit: pending.unitNote ?? null, checked: true, input: '', unitPick: null, feedback: null, locked: false, activeStep: null, pendingYouDo: null, confidencePending: false, ...clearTapped })
    } else {
      set({ feedback: pending.feedback, locked: true, activeStep: pending.activeStep, stepMisses: pending.stepMisses, prereqId: pending.prereqId, pendingYouDo: null, confidencePending: false, confirmUnit: null, ...clearTapped })
    }
  }
  const submitConfidence = (stars: number) => {
    const pending = s.pendingYouDo
    if (!pending) return
    finishYouDo(pending, stars)
  }
  const submitRoundCheckin = (rating: 'too_easy' | 'just_right' | 'too_hard') => {
    set({ roundCheckinAsked: true })
    if (sample) return
    void recordRoundCheckin({ session_id: sessionId, lesson_node_id: node.nodeId, round_number: s.roundCount, rating })
  }

  const setInput = (v: string) => setS((p) => ({ ...p, input: v, feedback: p.feedback?.kind === 'nudge' || p.feedback?.kind === 'wrong' ? null : p.feedback }))
  /** Tap a unit chip (tap again to clear it). A nudge hint clears as soon as the unit changes. */
  const setUnitPick = (u: string | null) => setS((p) => ({ ...p, unitPick: p.unitPick === u ? null : u, feedback: p.feedback?.kind === 'nudge' || p.feedback?.kind === 'wrong' ? null : p.feedback }))

  /** "Have another go" / "Fix it": an empty box and no verdict. A locked answer stays as it is. */
  const retry = () => setS((p) => (p.locked ? p : { ...p, input: '', unitPick: null, feedback: null }))

  function submit() {
    if (s.locked) return
    if (s.phase === 'youDo') {
      const c = node.youDoCheck
      const res = markAnswer(s.input, c, node.nudges)
      if (res.status === 'empty') return set({ feedback: { kind: 'nudge', text: 'Type an answer first.' } })
      if (res.status === 'nudge') {
        recordTyped({ questionId: `${node.nodeId}/check`, prompt: c.prompt, phase: 'you_do_check', slot: 'node', nodeId: node.nodeId, band: null, typedAnswer: s.input, result: 'wrong_form', unitPick: s.unitPick, mistakeId: null, failingStepId: null, roundNumber: null, positionInRound: null })
        return set({ feedback: { kind: 'nudge', text: res.text ?? '' } })
      }
      const first = node.mistakes[0]
      const allDistractors = BANDS.flatMap((b) => node.bands[b] ?? []).flatMap((q) => q.distractors)
      const miss =
        findMiss(s.input, { distractors: c.distractors ?? [], form: c.form }) ??
        findMiss(s.input, { distractors: allDistractors, form: c.form })
      const d =
        distractorFor(s.input, { distractors: c.distractors ?? [], form: c.form }) ??
        distractorFor(s.input, { distractors: allDistractors, form: c.form })
      const stepId = miss?.stepId ?? first?.stepId ?? null
      const fb = res.close ? closeFeedback(res.close, s.input) : missFeedback(c, s.input, miss, stepId)
      // Right value, wrong form: a format nudge, not a mark — behaves as today, no check-in.
      if (res.status === 'wrong' && fb.lead?.kind === 'sameValue') {
        recordTyped({ questionId: `${node.nodeId}/check`, prompt: c.prompt, phase: 'you_do_check', slot: 'node', nodeId: node.nodeId, band: null, typedAnswer: s.input, result: 'wrong_form', unitPick: s.unitPick, mistakeId: d?.mistakeId ?? null, failingStepId: d?.failingStep ?? null, roundNumber: null, positionInRound: null })
        return set({ feedback: fb, locked: true, activeStep: stepId, stepMisses: bumpStep(stepId, s.stepMisses) })
      }
      const placed = res.status !== 'correct' && !res.close && !d ? placeWrong(s.input, c, node) : null
      const uv = res.status === 'correct' ? unitVerdict(s.unitPick, c.unit) : 'none'
      // Right number, wrong unit chip: a gentle nudge, never a wrong answer.
      if (uv === 'wrong') {
        recordTyped({ questionId: `${node.nodeId}/check`, prompt: c.prompt, phase: 'you_do_check', slot: 'node', nodeId: node.nodeId, band: null, typedAnswer: s.input, result: 'wrong_form', unitPick: s.unitPick, mistakeId: null, failingStepId: null, roundNumber: null, positionInRound: null })
        return set({ feedback: { kind: 'nudge', text: UNIT_NUDGE } })
      }
      const pending: PendingYouDo = {
        typed: s.input,
        result: res.status === 'correct' ? 'correct' : res.close ? 'close' : 'wrong',
        slip: res.close?.slip ?? null,
        mistakeId: d?.mistakeId ?? placed?.mistakeId ?? null,
        failingStepId: d?.failingStep ?? placed?.failingStepId ?? null,
        feedback: res.status === 'correct' ? null : fb,
        activeStep: res.status === 'correct' ? null : stepId,
        prereqId: res.status === 'correct' ? null : miss?.prereq ?? node.prereqNodeId,
        stepMisses: res.status === 'correct' ? s.stepMisses : bumpStep(stepId, s.stepMisses),
        unitPick: s.unitPick,
        ...(uv === 'missed' && c.unit ? { unitNote: unitReminder(c.unit) } : {}),
      }
      if (!s.confidenceAsked) {
        return set({ confidencePending: true, confidenceAsked: true, pendingYouDo: pending, feedback: null })
      }
      finishYouDo(pending, null)
      return
    }
    if (s.phase === 'weDo' || s.phase === 'practice') {
      const counts = s.phase === 'weDo'
      const item = counts ? node.weDo[s.weIdx] : s.practice?.[s.practiceIdx]
      if (!item || item.answer === null) return
      const qid = weQuestionId(item)
      const phase = counts ? 'we_do' : 'practise'
      const res = markAnswer(s.input, { answer: item.answer, accepted: item.accepted, round: item.round, exact: item.exact, prompt: item.prompt }, node.nudges)
      if (res.status === 'empty') return set({ feedback: { kind: 'nudge', text: 'Type an answer first.' } })
      if (res.status === 'nudge') {
        recordTyped({ questionId: qid, prompt: item.prompt, phase, slot: 'node', nodeId: node.nodeId, band: null, typedAnswer: s.input, result: 'wrong_form', unitPick: s.unitPick, mistakeId: null, failingStepId: item.stepId, roundNumber: null, positionInRound: null })
        return set({ feedback: { kind: 'nudge', text: res.text ?? '' } })
      }
      if (res.status === 'correct') {
        const uv = unitVerdict(s.unitPick, item.unit)
        // Right number, wrong unit chip: a gentle nudge, never a wrong answer.
        if (uv === 'wrong') {
          recordTyped({ questionId: qid, prompt: item.prompt, phase, slot: 'node', nodeId: node.nodeId, band: null, typedAnswer: s.input, result: 'wrong_form', unitPick: s.unitPick, mistakeId: null, failingStepId: item.stepId, roundNumber: null, positionInRound: null })
          return set({ feedback: { kind: 'nudge', text: UNIT_NUDGE } })
        }
        const unitNote = uv === 'missed' && item.unit ? unitReminder(item.unit) : undefined
        recordTyped({ questionId: qid, prompt: item.prompt, phase, slot: 'node', nodeId: node.nodeId, band: null, typedAnswer: s.input, result: 'correct', unitPick: s.unitPick, mistakeId: null, failingStepId: item.stepId, roundNumber: null, positionInRound: null })
        return set({ feedback: { kind: 'correct', text: 'Yes, that is right.', why: whyLine(item.stepId, item), ...(unitNote ? { unitNote } : {}) }, locked: true })
      }
      const misses = s.weMisses + 1
      const stepMisses = counts ? bumpStep(item.stepId, s.stepMisses) : s.stepMisses
      // Try-it questions have no distractors of their own: reuse the lesson's listed mistakes for the same step.
      const wePlaced0 = res.close ? null : placeWrong(s.input, { prompt: item.prompt, answer: item.answer, accepted: item.accepted, form: node.youDoCheck.form }, node)
      const weM = wePlaced0 ? node.mistakes.find((x) => x.id === wePlaced0.mistakeId) : undefined
      const weMiss = weM ? { text: weM.feedback, did: weM.did, stepId: weM.stepId, prereq: weM.prereqNodeId } : null
      const fb = res.close ? closeFeedback(res.close, s.input) : missFeedback(item, s.input, weMiss, weM?.stepId ?? item.stepId, node, item.stepId)
      const wePlaced = res.close || fb.lead?.kind === 'sameValue' ? null : wePlaced0
      recordTyped({ questionId: qid, prompt: item.prompt, phase, slot: 'node', nodeId: node.nodeId, band: null, typedAnswer: s.input, result: res.close ? 'close' : fb.lead?.kind === 'sameValue' ? 'wrong_form' : 'wrong', slip: res.close?.slip ?? null, unitPick: s.unitPick, mistakeId: wePlaced?.mistakeId ?? null, failingStepId: wePlaced?.failingStepId ?? item.stepId, roundNumber: null, positionInRound: null })
      const weGentle = misses >= 2 ? pointRetry(res.close, qid, item.answer, s.input) : null
      if (weGentle) return set({ weMisses: 1, feedback: weGentle, activeStep: item.stepId, stepMisses, input: '', unitPick: null })
      if (misses >= 2) {
        return set({ weMisses: misses, locked: true, feedback: null, weFix: buildWeFix(item), stepMisses })
      }
      return set({
        weMisses: misses,
        feedback: fb,
        activeStep: item.stepId,
        stepMisses,
      })
    }
    if (s.phase === 'round' && s.round && s.round.current) {
      const r = s.round
      const slot = r.plan[r.idx]
      const isExtra = slot.kind !== 'node'
      const current = r.current as PQ
      // Hints, walkthroughs and records read the earlier parts with their answers; all are settled by now.
      const q: PQ = { ...current, prompt: composePrompt(current) }
      /** Note how this part was settled, for the parts still to come. */
      const settle = (typed: string | null): Given => {
        const given = [...r.given]
        if (current.part) given[current.part - 1] = typed
        return given
      }
      const qNode = isExtra ? s.extraNodes[slot.nodeId] : node
      if (!qNode) return
      if (r.status !== 'asking') return
      const res = markAnswer(s.input, q, qNode.nudges)
      if (res.status === 'empty') return set({ feedback: { kind: 'nudge', text: 'Type an answer first.' } })
      // Probe stays easy; a review uses the band chosen for it when the round was built.
      const usedBand: Band = !isExtra ? r.qBand : slot.kind === 'review' ? r.extraPicks[r.idx]?.band ?? 'easy' : 'easy'
      const band: Band = usedBand
      if (res.status === 'nudge') {
        recordRound(slot.kind, slot.nodeId, q, usedBand, s.input, 'wrong_form', null, null)
        return set({ feedback: { kind: 'nudge', text: res.text ?? '' } })
      }
      const firstTry = r.attempt === 0

      if (res.status === 'correct') {
        const uv = unitVerdict(s.unitPick, q.unit)
        // Right number, wrong unit chip: a gentle nudge, never a wrong answer.
        if (uv === 'wrong') {
          recordRound(slot.kind, slot.nodeId, q, usedBand, s.input, 'wrong_form', null, null)
          return set({ feedback: { kind: 'nudge', text: UNIT_NUDGE } })
        }
        const unitNote = uv === 'missed' && q.unit ? unitReminder(q.unit) : undefined
        const sc = scoreRoundAnswer(slot.kind, r.attempt, 'correct')
        if (firstTry && isExtra) tally(qNode.nodeId, false)
        if (firstTry && !isExtra) {
          let nb = r.band
          let streak = r.streak + 1
          if (streak >= 2 && BANDS.indexOf(nb) < BANDS.length - 1) {
            nb = BANDS[BANDS.indexOf(nb) + 1]
            streak = 0
          }
          recordRound('node', slot.nodeId, q, band, s.input, 'correct', null, null)
          return set({
            round: { ...r, status: 'correct', given: settle(s.input.trim()), score: r.score + sc.score, total: r.total + sc.total, marks: addMark(r.marks, sc), band: nb, streak, missStreak: 0 },
            feedback: { kind: 'correct', text: 'Correct.', why: whyLine(whyStepOf(q.id, q.distractors), q, qNode), ...(unitNote ? { unitNote } : {}) },
            locked: true,
          })
        }
        recordRound(slot.kind, slot.nodeId, q, band, s.input, 'correct', null, null)
        return set({ round: { ...r, status: 'correct', given: settle(s.input.trim()), score: r.score + sc.score, total: r.total + sc.total, marks: addMark(r.marks, sc) }, feedback: { kind: 'correct', text: 'Correct.', why: whyLine(whyStepOf(q.id, q.distractors), q, qNode), ...(unitNote ? { unitNote } : {}) }, locked: true })
      }

      const miss = findMiss(s.input, q, qNode)
      const d = distractorFor(s.input, q)
      const placed = d || res.close ? null : placeWrong(s.input, q, qNode)
      const wrongMistakeId = d?.mistakeId ?? placed?.mistakeId ?? null
      const wrongStepId = d?.failingStep ?? placed?.failingStepId ?? null
      const fb = res.close ? closeFeedback(res.close, s.input) : res.part ? partFeedback(s.input) : missFeedback(q, s.input, miss, miss?.stepId ?? null, qNode)
      // A close answer is stored as its own result with the kind of slip; it still counts as a miss.
      const wrongResult = res.close ? 'close' : 'wrong'
      const wrongSlip = res.close?.slip ?? null
      if (firstTry) {
        if (fb.lead?.kind === 'sameValue') {
          // Right value, wrong form: not a maths slip, but a node/review question still
          // counts once in the total.
          const scForm = scoreRoundAnswer(slot.kind, r.attempt, 'wrong_form')
          recordRound(slot.kind, slot.nodeId, q, band, s.input, 'wrong_form', d?.mistakeId ?? null, d?.failingStep ?? null)
          return set({ round: { ...r, attempt: 1, score: r.score + scForm.score, total: r.total + scForm.total, marks: addMark(r.marks, scForm) }, feedback: fb, input: '', unitPick: null })
        }
        if (isExtra) {
          // Extra questions never change the difficulty band, step boxes or stepMisses.
          const scWrong = scoreRoundAnswer(slot.kind, r.attempt, 'wrong')
          tally(qNode.nodeId, true)
          recordRound(slot.kind, slot.nodeId, q, band, s.input, wrongResult, wrongMistakeId, wrongStepId, wrongSlip)
          return set({ round: { ...r, attempt: 1, score: r.score + scWrong.score, total: r.total + scWrong.total, marks: addMark(r.marks, scWrong, !!res.close) }, feedback: fb, input: '', unitPick: null })
        }
        const scWrong = scoreRoundAnswer(slot.kind, r.attempt, 'wrong')
        const nb = BANDS[Math.max(0, BANDS.indexOf(r.band) - 1)]
        recordRound('node', slot.nodeId, q, band, s.input, wrongResult, wrongMistakeId, wrongStepId, wrongSlip)
        return set({
          round: {
            ...r,
            attempt: 1,
            band: nb,
            streak: 0,
            missStreak: r.missStreak + 1,
            worstMiss: Math.max(r.worstMiss, r.missStreak + 1),
            misses: r.misses + 1,
            failedSteps: miss?.stepId && !r.failedSteps.includes(miss.stepId) ? [...r.failedSteps, miss.stepId] : r.failedSteps,
            missCounts: miss?.stepId ? bumpStep(miss.stepId, r.missCounts) : r.missCounts,
            lastMissStep: miss?.stepId ?? null,
            score: r.score + scWrong.score,
            total: r.total + scWrong.total, marks: addMark(r.marks, scWrong, !!res.close),
          },
          feedback: fb,
          activeStep: miss?.stepId ?? null,
          stepMisses: bumpStep(miss?.stepId ?? null, s.stepMisses),
          prereqId: miss?.prereq ?? node.prereqNodeId,
          input: '',
          unitPick: null,
        })
      }
      const gentle = pointRetry(res.close, `${slot.nodeId}/${q.id}`, q.answer, s.input)
      if (gentle) {
        recordRound(slot.kind, slot.nodeId, q, band, s.input, wrongResult, wrongMistakeId, wrongStepId, wrongSlip)
        return set({ feedback: gentle, input: '', unitPick: null })
      }
      recordRound(slot.kind, slot.nodeId, q, band, s.input, wrongResult, wrongMistakeId, wrongStepId, wrongSlip)
      return set({
        round: { ...r, status: 'revealed', given: settle(null) },
        feedback: null,
        fix: { ...buildFix(s.input, q, qNode), compare: res.close?.slip === 'sum' || res.close?.slip === 'order' },
        locked: true,
      })
    }
  }

  function next() {
    if (s.phase === 'youDo') {
      return setS((p) => ({ ...p, phase: 'weDo', weIdx: 0, weMisses: 0, input: '', unitPick: null, confirmUnit: null, feedback: null, locked: false, activeStep: node.weDo[0]?.stepId ?? null }))
    }
    if (s.phase === 'practice') {
      const i = s.practiceIdx + 1
      if (!s.practice || i >= s.practice.length) return backToRound()
      return set({ practiceIdx: i, weMisses: 0, input: '', unitPick: null, feedback: null, weFix: null, locked: false, activeStep: s.practice[i].stepId })
    }
    if (s.phase === 'weDo') {
      const i = s.weIdx + 1
      if (i >= node.weDo.length) {
        return set({ phase: 'confirm', confirmVia: 'weDo', checked: true, input: '', unitPick: null, confirmUnit: null, feedback: null, weFix: null, locked: false, activeStep: null })
      }
      return set({ weIdx: i, weMisses: 0, input: '', unitPick: null, feedback: null, weFix: null, locked: false, activeStep: node.weDo[i].stepId })
    }
    if (s.phase === 'round' && s.round) {
      const r = s.round
      if (s.fix) set({ fix: null })
      if (r.missStreak >= 3 || (r.misses >= 3 && !r.stepDownShown)) {
        // On the last question there is one stop screen, not two: the round's end screen carries the step-back choices.
        if (r.idx + 1 >= ROUND_SIZE) return setS((p) => finish(p, { ...r, missStreak: 0, stepDownShown: true, stepBackAtEnd: true }))
        return set({
          phase: 'stepDown',
          round: { ...r, missStreak: 0, stepDownShown: true },
          feedback: null,
          input: '',
          unitPick: null,
          confirmUnit: null,
          locked: false,
          activeStep: null,
        })
      }
      setS((p) => proceed(p, r))
    }
  }

  const practiceItems = (): WeDoItem[] => {
    const r = s.round
    if (!r || r.status !== 'revealed' || !r.lastMissStep) return []
    return node.weDo.filter((w) => w.stepId && w.stepId === r.lastMissStep)
  }
  const practiceAvailable = s.phase === 'round' && (s.round?.plan[s.round.idx]?.kind ?? 'node') === 'node' && practiceItems().length > 0
  const startPractice = () => {
    const items = practiceItems()
    if (!items.length) return
    set({ phase: 'practice', practice: items, practiceIdx: 0, weMisses: 0, input: '', unitPick: null, feedback: null, weFix: null, locked: false, activeStep: items[0].stepId })
  }
  function backToRound() {
    const q = s.round?.current
    set({
      phase: 'round',
      practice: null,
      practiceIdx: 0,
      weFix: null,
      input: '',
      unitPick: null,
      locked: true,
      activeStep: null,
      feedback: null,
      fix: q && s.fix ? { ...s.fix, idx: s.fix.steps.length + 1 } : null,
    })
  }
  const fixNext = () =>
    setS((p) =>
      p.phase === 'weDo' || p.phase === 'practice'
        ? p.weFix
          ? { ...p, weFix: { ...p.weFix, idx: p.weFix.idx + 1 } }
          : p
        : p.fix
          ? { ...p, fix: { ...p.fix, idx: p.fix.idx + 1 } }
          : p
    )

  const continueAfterStepDown = () => {
    if (s.round) setS((p) => proceed(p, p.round as RoundState))
  }

  const another = () => setS(newRound(s, s.lastBand))

  // Progress 0..100
  let progress = 0
  if (s.phase === 'iDo') progress = (s.iDoShown / Math.max(1, iDoTotal)) * 25
  else if (s.phase === 'youDo' || s.phase === 'hardestLine') progress = 30
  else if (s.phase === 'confirm') progress = 50
  else if (s.phase === 'weDo' || s.phase === 'practice') progress = 30 + (s.weIdx / Math.max(1, node.weDo.length)) * 20
  else if (s.phase === 'round' || s.phase === 'stepDown') {
    const r = s.round
    progress = r ? 50 + ((r.idx + (r.status !== 'asking' ? 1 : 0)) / ROUND_SIZE) * 50 : 50
  } else if (s.phase === 'summary') progress = 100

  return {
    ...s,
    progress,
    iDoTotal,
    roundSize: ROUND_SIZE,
    begin,
    skipToRounds,
    continueFromConfirm,
    startRound,
    nextIDo,
    prevIDo,
    jumpIDo,
    setInput,
    setUnitPick,
    retry,
    recordIDoAnswer,
    submit,
    next,
    fixNext,
    replayIDo,
    practiceAvailable,
    startPractice,
    hasBundle,
    continueAfterStepDown,
    another,
    tapHardestLine,
    submitConfidence,
    submitRoundCheckin,
  }
}
