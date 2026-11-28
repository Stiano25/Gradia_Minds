import { useEffect, useState } from 'react'
import { buildRoundHint, usesOnlyKnownTokens } from './hint'
import { markAnswer, sameValue } from './marking'
import { verifiedWorkedSteps } from './workedSteps'
import { BANDS } from './types'
import type { Band, PQ, PlayerIndexEntry, PlayerNode, WeDoItem } from './types'

export type Phase = 'intro' | 'iDo' | 'youDo' | 'confirm' | 'weDo' | 'practice' | 'round' | 'summary' | 'stepDown'

export type ExtKind = 'probe' | 'review'
export interface Ext {
  kind: ExtKind
  node: PlayerNode
  q: PQ
}

export interface Feedback {
  kind: 'nudge' | 'wrong' | 'correct' | 'reveal'
  text: string
  did?: string
  wrote?: string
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
}

export interface RoundState {
  idx: number
  current: PQ | null
  asked: string[]
  score: number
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
  qs: PQ[]
  worstMiss: number
  ext: Ext | null
  inExt: boolean
  extDone: boolean
}

interface Saved {
  phase: Phase
  roundCount: number
  stepMisses: Record<string, number>
  lastBand: Band
  checked: boolean
}

const ROUND_SIZE = 5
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

type Cursors = Record<Band, number>

function pickQuestion(
  node: PlayerNode,
  band: Band,
  used: string[],
  cursors: Cursors,
  usedQs: PQ[] = [],
  missedStep: string | null = null
): { q: PQ; band: Band; cursors: Cursors } | null {
  const bi = BANDS.indexOf(band)
  const order = [...BANDS].sort((a, b) => Math.abs(BANDS.indexOf(a) - bi) - Math.abs(BANDS.indexOf(b) - bi))
  const next = { ...cursors }
  const take = (b: Band, accept: (q: PQ) => boolean) => {
    const list = node.bands[b] ?? []
    for (let i = 0; i < list.length; i++) {
      const q = list[(next[b] + i) % list.length]
      if (accept(q)) {
        next[b] = (next[b] + i + 1) % list.length
        return { q, band: b, cursors: next }
      }
    }
    return null
  }
  const fresh = (q: PQ) => !used.includes(q.prompt)
  const usedTemplates = usedQs.map((u) => u.templateId).filter((t): t is string => !!t)
  const otherTemplate = (q: PQ) => !q.templateId || !usedTemplates.includes(q.templateId)
  const usedNums = usedQs.map((u) => u.numbers ?? [])
  const usedSigs = usedNums.filter((n) => n.length).map((n) => [...n].sort().join('|'))
  const usedBase = new Set(usedNums.flat())
  const numFresh = (q: PQ) => {
    const n = q.numbers ?? []
    if (!n.length) return true
    if (usedSigs.includes([...n].sort().join('|'))) return false
    if (n.length >= 2 && n.some((x) => usedBase.has(x))) return false
    return true
  }
  if (missedStep) {
    const targets = [band, BANDS[Math.max(0, bi - 1)]].filter((b, i, a) => a.indexOf(b) === i)
    for (const b of targets) {
      const hit = take(b, (q) => fresh(q) && otherTemplate(q) && numFresh(q) && q.distractors.some((d) => d.failingStep === missedStep))
      if (hit) return hit
    }
  }
  const tiers: ((q: PQ) => boolean)[] = [
    (q) => fresh(q) && otherTemplate(q) && numFresh(q),
    (q) => fresh(q) && numFresh(q),
    (q) => fresh(q) && otherTemplate(q),
  ]
  for (const accept of tiers) {
    for (const b of order) {
      const hit = take(b, accept)
      if (hit) return hit
    }
  }
  for (const b of order) {
    const hit = take(b, fresh)
    if (hit) return hit
  }
  for (const b of order) {
    const list = node.bands[b] ?? []
    if (list.length) {
      const q = list[next[b] % list.length]
      next[b] = (next[b] + 1) % list.length
      return { q, band: b, cursors: next }
    }
  }
  return null
}

interface S {
  phase: Phase
  iDoShown: number
  input: string
  feedback: Feedback | null
  locked: boolean
  activeStep: string | null
  weIdx: number
  weMisses: number
  round: RoundState | null
  roundCount: number
  stepMisses: Record<string, number>
  lastBand: Band
  checked: boolean
  confirmVia: 'check' | 'weDo'
  cursors: Cursors
  prereqId: string | null
  practice: WeDoItem[] | null
  practiceIdx: number
  auto: boolean
  carry: ExtKind | null
  extNode: { kind: ExtKind; node: PlayerNode } | null
  fix: Fix | null
  /** Same walkthrough for the Together and Practise typed questions. */
  weFix: Fix | null
}

const reducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const randomCursors = (n: PlayerNode): Cursors => {
  const off = (b: Band) => {
    const c = n.bands[b]?.length ?? 0
    return c ? Math.floor(Math.random() * c) : 0
  }
  return { easy: off('easy'), standard: off('standard'), exam: off('exam') }
}

export function useLessonPlayer(node: PlayerNode, index: PlayerIndexEntry[] = []) {
  const [s, setS] = useState<S>(() => {
    const saved = loadSaved(node.nodeId)
    const off = (b: Band) => {
      const n = node.bands[b]?.length ?? 0
      return n ? Math.floor(Math.random() * n) : 0
    }
    return {
      phase: 'intro',
      iDoShown: 1,
      input: '',
      feedback: null,
      locked: false,
      activeStep: null,
      weIdx: 0,
      weMisses: 0,
      round: null,
      roundCount: saved?.roundCount ?? 0,
      stepMisses: saved?.stepMisses ?? {},
      lastBand: saved?.lastBand ?? 'easy',
      checked: saved?.checked ?? false,
      confirmVia: 'check',
      cursors: { easy: off('easy'), standard: off('standard'), exam: off('exam') },
      prereqId: null,
      practice: null,
      practiceIdx: 0,
      auto: false,
      carry: null,
      extNode: null,
      fix: null,
      weFix: null,
    }
  })

  useEffect(() => {
    save(node.nodeId, {
      phase: s.phase === 'stepDown' || s.phase === 'practice' ? 'round' : s.phase,
      roundCount: s.roundCount,
      stepMisses: s.stepMisses,
      lastBand: s.lastBand,
      checked: s.checked,
    })
  }, [node.nodeId, s.phase, s.roundCount, s.stepMisses, s.lastBand, s.checked])

  const hasBundle = (id: string | null | undefined) => !!id && index.some((e) => e.nodeId === id)
  const carryTarget = (k: ExtKind | null) => (k === 'probe' ? node.nextNodeId : k === 'review' ? node.prereqNodeId : null) ?? null

  useEffect(() => {
    const kind = s.carry
    const id = carryTarget(kind)
    if (!kind || !id || !hasBundle(id)) return
    let live = true
    fetch(`/player-data/${id}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j: PlayerNode | null) => {
        if (live && j && j.bands) setS((p) => (p.carry === kind ? { ...p, extNode: { kind, node: j } } : p))
      })
      .catch(() => undefined)
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.carry, index])

  const iDoTotal = node.iDoScreens?.length ?? node.iDo.lines.length + (node.iDo.mistake ? 1 : 0)
  const set = (p: Partial<S>) => setS((prev) => ({ ...prev, ...p }))

  function stepIndexLabel(stepId: string | null): string {
    const i = node.steps.findIndex((x) => x.id === stepId)
    return i >= 0 ? `Check step ${i + 1}` : 'Have another look'
  }

  function stepHint(stepId: string | null): string {
    const i = node.steps.findIndex((x) => x.id === stepId)
    return i >= 0 ? `Check step ${i + 1}: ${node.steps[i].label.trim().replace(/[.\s]+$/, '')}.` : 'Have another look.'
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

  /** Walkthrough for a revealed question. Wrong step comes from the learner's wrong input (distractor/mistake match), else the first-miss step. Mistake text is only kept when it uses numbers already on screen. */
  function buildFix(input: string, q: PQ, n: PlayerNode, fallbackStep: string | null): Fix {
    const d = q.distractors.find((x) => sameValue(x.value, input, q.form))
    let m = d ? n.mistakes.find((x) => x.id === d.mistakeId) : undefined
    const stepId = m?.stepId ?? d?.failingStep ?? fallbackStep
    if (!m && stepId) m = n.mistakes.find((x) => x.stepId === stepId)
    const safe = (t?: string | null) => (t && usesOnlyKnownTokens(t, q.prompt, input) ? t : undefined)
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
    const used: string[] = []
    const pick = pickQuestion(node, band, used, base.cursors, [], null)
    let extra: Ext | null = null
    if (base.extNode) {
      const ep = pickQuestion(base.extNode.node, base.extNode.kind === 'review' ? 'easy' : 'standard', [], randomCursors(base.extNode.node), [], null)
      if (ep) extra = { kind: base.extNode.kind, node: base.extNode.node, q: ep.q }
    }
    base = { ...base, extNode: null, carry: null }
    if (!pick) {
      return { ...base, phase: 'summary', round: null, feedback: null, input: '', locked: false, activeStep: null }
    }
    const round: RoundState = {
      idx: 0,
      current: pick.q,
      asked: [pick.q.prompt],
      score: 0,
      band: pick.band,
      streak: 0,
      missStreak: 0,
      misses: 0,
      attempt: 0,
      status: 'asking',
      failedSteps: [],
      missCounts: {},
      maxBand: pick.band,
      lastTemplate: pick.q.templateId ?? null,
      lastMissStep: null,
      stepDownShown: false,
      qs: [pick.q],
      worstMiss: 0,
      ext: extra,
      inExt: extra?.kind === 'review',
      extDone: false,
    }
    return {
      ...base,
      phase: 'round',
      round,
      cursors: pick.cursors,
      feedback: null,
      input: '',
      locked: false,
      activeStep: null,
    }
  }

  function finish(base: S, r: RoundState): S {
    const strong = r.score >= 4 && r.worstMiss < 3
    const weak = r.score <= 2
    return {
      ...base,
      phase: 'summary',
      round: r,
      roundCount: base.roundCount + 1,
      lastBand: r.band,
      carry: strong ? 'probe' : weak ? 'review' : null,
      extNode: null,
      feedback: null,
      input: '',
      locked: false,
      activeStep: null,
    }
  }

  function endMain(base: S, r: RoundState): S {
    if (r.ext?.kind === 'probe' && !r.extDone) {
      return {
        ...base,
        round: { ...r, inExt: true, attempt: 0, status: 'asking' },
        feedback: null,
        input: '',
        locked: false,
        activeStep: null,
      }
    }
    return finish(base, r)
  }

  function proceed(base: S, r: RoundState): S {
    if (r.idx >= ROUND_SIZE - 1) return endMain(base, r)
    const pick = pickQuestion(node, r.band, r.asked, base.cursors, r.qs, r.lastMissStep)
    if (!pick) return endMain(base, r)
    return {
      ...base,
      phase: 'round',
      round: {
        ...r,
        idx: r.idx + 1,
        current: pick.q,
        asked: [...r.asked, pick.q.prompt],
        qs: [...r.qs, pick.q],
        band: pick.band,
        maxBand: BANDS.indexOf(pick.band) > BANDS.indexOf(r.maxBand) ? pick.band : r.maxBand,
        lastTemplate: pick.q.templateId ?? null,
        lastMissStep: null,
        attempt: 0,
        status: 'asking',
      },
      cursors: pick.cursors,
      feedback: null,
      input: '',
      locked: false,
      activeStep: null,
    }
  }

  const begin = () => setS((p) => ({ ...p, phase: 'iDo', iDoShown: 1, auto: node.iDoScreens ? false : !reducedMotion() }))
  const skipToRounds = () => setS((p) => newRound(p, p.lastBand))
  const continueFromConfirm = () => setS((p) => newRound(p, p.lastBand))
  const startRound = () => setS((p) => newRound(p, p.lastBand))
  const advanceIDo = (from: number) => {
    if (node.iDoScreens) return from + 1
    const lines = node.iDo.lines
    let n = from + 1
    if (lines[from]?.kind === 'work') {
      while (n < lines.length && lines[n].kind === 'work') n++
    }
    return n
  }
  const nextIDo = () => {
    if (s.iDoShown < iDoTotal) set({ iDoShown: advanceIDo(s.iDoShown) })
    else set({ phase: 'youDo', auto: false, input: '', feedback: null, locked: false, activeStep: null })
  }
  const prevIDo = () => set({ iDoShown: Math.max(1, s.iDoShown - 1) })
  /** Dev-only review: jump straight to I do screen n (1-based). Never wired to learner controls. */
  const jumpIDo = (n: number) => set({ iDoShown: Math.min(Math.max(1, n), iDoTotal), auto: false })
  const showAllIDo = () => set({ iDoShown: iDoTotal, auto: false })
  const replayIDo = () => set({ iDoShown: 1, auto: node.iDoScreens ? false : !reducedMotion() })

  useEffect(() => {
    if (s.phase !== 'iDo' || !s.auto || s.iDoShown >= iDoTotal) return
    const lines = node.iDo.lines
    const group = lines.slice(0, s.iDoShown).slice(-1)[0]
    const text = group ? group.text : (node.iDo.mistake?.wrong ?? '')
    const t = setTimeout(
      () => setS((p) => (p.phase === 'iDo' && p.auto && p.iDoShown < iDoTotal ? { ...p, iDoShown: advanceIDo(p.iDoShown) } : p)),
      1500 + (text.length > 40 ? 500 : 0)
    )
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.phase, s.auto, s.iDoShown, iDoTotal])

  const setInput = (v: string) => setS((p) => ({ ...p, input: v, feedback: p.feedback?.kind === 'nudge' || p.feedback?.kind === 'wrong' ? null : p.feedback }))

  function submit() {
    if (s.locked) return
    if (s.phase === 'youDo') {
      const c = node.youDoCheck
      const res = markAnswer(s.input, c, node.nudges)
      if (res.status === 'empty') return set({ feedback: { kind: 'nudge', text: 'Type an answer first.' } })
      if (res.status === 'nudge') return set({ feedback: { kind: 'nudge', text: res.text ?? '' } })
      if (res.status === 'correct') {
        return set({ phase: 'confirm', confirmVia: 'check', checked: true, input: '', feedback: null, locked: false, activeStep: null })
      }
      const first = node.mistakes[0]
      const allDistractors = BANDS.flatMap((b) => node.bands[b] ?? []).flatMap((q) => q.distractors)
      const miss =
        findMiss(s.input, { distractors: c.distractors ?? [], form: c.form }) ??
        findMiss(s.input, { distractors: allDistractors, form: c.form })
      const stepId = miss?.stepId ?? first?.stepId ?? null
      const text = miss?.text ?? 'Not quite. Let us work through it together.'
      set({
        feedback: { kind: 'wrong', text, did: miss?.did, wrote: s.input },
        locked: true,
        activeStep: stepId,
        stepMisses: bumpStep(stepId, s.stepMisses),
      })
      return
    }
    if (s.phase === 'weDo' || s.phase === 'practice') {
      const counts = s.phase === 'weDo'
      const item = counts ? node.weDo[s.weIdx] : s.practice?.[s.practiceIdx]
      if (!item || item.answer === null) return
      const res = markAnswer(s.input, { answer: item.answer, accepted: item.accepted }, node.nudges)
      if (res.status === 'empty') return set({ feedback: { kind: 'nudge', text: 'Type an answer first.' } })
      if (res.status === 'nudge') return set({ feedback: { kind: 'nudge', text: res.text ?? '' } })
      if (res.status === 'correct') return set({ feedback: { kind: 'correct', text: 'Yes, that is right.' }, locked: true })
      const misses = s.weMisses + 1
      const stepMisses = counts ? bumpStep(item.stepId, s.stepMisses) : s.stepMisses
      if (misses >= 2) {
        return set({ weMisses: misses, locked: true, feedback: null, weFix: buildWeFix(item), stepMisses })
      }
      return set({
        weMisses: misses,
        feedback: { kind: 'wrong', text: stepHint(item.stepId), wrote: s.input },
        activeStep: item.stepId,
        stepMisses,
      })
    }
    if (s.phase === 'round' && s.round && s.round.current) {
      const r = s.round
      const ext = r.inExt ? r.ext : null
      const q = (ext ? ext.q : r.current) as PQ
      const qNode = ext ? ext.node : node
      if (r.status !== 'asking') return
      const res = markAnswer(s.input, q, qNode.nudges)
      if (res.status === 'empty') return set({ feedback: { kind: 'nudge', text: 'Type an answer first.' } })
      if (res.status === 'nudge') return set({ feedback: { kind: 'nudge', text: res.text ?? '' } })
      if (ext) {
        if (res.status === 'correct') {
          if (r.attempt === 0) tally(ext.node.nodeId, false)
          return set({ round: { ...r, status: 'correct' }, feedback: { kind: 'correct', text: 'Correct.' }, locked: true })
        }
        if (r.attempt === 0) {
          tally(ext.node.nodeId, true)
          const m = findMiss(s.input, q, ext.node)
          const h = buildRoundHint({
            did: m?.did,
            stepNumber: m ? ext.node.steps.findIndex((x) => x.id === m.stepId) + 1 : null,
            stepLabel: m ? (ext.node.steps.find((x) => x.id === m.stepId)?.label ?? null) : null,
            prompt: q.prompt,
            wrongAnswer: s.input,
          })
          return set({
            round: { ...r, attempt: 1 },
            feedback: { kind: 'wrong', text: (m ? h.text : 'Not quite.') + ' Try once more.', did: m ? h.did : undefined, wrote: s.input },
            input: '',
          })
        }
        return set({ round: { ...r, status: 'revealed' }, feedback: null, fix: buildFix(s.input, q, ext.node, null), locked: true })
      }
      if (res.status === 'correct') {
        if (r.attempt === 0) {
          let band = r.band
          let streak = r.streak + 1
          if (streak >= 2 && BANDS.indexOf(band) < BANDS.length - 1) {
            band = BANDS[BANDS.indexOf(band) + 1]
            streak = 0
          }
          return set({
            round: { ...r, status: 'correct', score: r.score + 1, band, streak, missStreak: 0 },
            feedback: { kind: 'correct', text: 'Correct.' },
            locked: true,
          })
        }
        return set({ round: { ...r, status: 'correct' }, feedback: { kind: 'correct', text: 'Correct.' }, locked: true })
      }
      if (r.attempt === 0) {
        const miss = findMiss(s.input, q)
        const band = BANDS[Math.max(0, BANDS.indexOf(r.band) - 1)]
        const si = miss?.stepId ? node.steps.findIndex((x) => x.id === miss.stepId) : -1
        const hint = buildRoundHint({
          did: miss?.did,
          stepNumber: si >= 0 ? si + 1 : null,
          stepLabel: si >= 0 ? node.steps[si].label : null,
          prompt: q.prompt,
          wrongAnswer: s.input,
        })
        return set({
          round: {
            ...r,
            attempt: 1,
            band,
            streak: 0,
            missStreak: r.missStreak + 1,
            worstMiss: Math.max(r.worstMiss, r.missStreak + 1),
            misses: r.misses + 1,
            failedSteps: miss?.stepId && !r.failedSteps.includes(miss.stepId) ? [...r.failedSteps, miss.stepId] : r.failedSteps,
            missCounts: miss?.stepId ? bumpStep(miss.stepId, r.missCounts) : r.missCounts,
            lastMissStep: miss?.stepId ?? null,
          },
          feedback: { kind: 'wrong', text: (miss ? hint.text : 'Not quite.') + ' Try once more.', did: miss ? hint.did : undefined, wrote: s.input },
          activeStep: miss?.stepId ?? null,
          stepMisses: bumpStep(miss?.stepId ?? null, s.stepMisses),
          prereqId: miss?.prereq ?? node.prereqNodeId,
          input: '',
        })
      }
      return set({
        round: { ...r, status: 'revealed' },
        feedback: null,
        fix: buildFix(s.input, q, node, r.lastMissStep),
        locked: true,
      })
    }
  }

  function next() {
    if (s.phase === 'youDo') {
      return setS((p) => ({ ...p, phase: 'weDo', weIdx: 0, weMisses: 0, input: '', feedback: null, locked: false, activeStep: node.weDo[0]?.stepId ?? null }))
    }
    if (s.phase === 'practice') {
      const i = s.practiceIdx + 1
      if (!s.practice || i >= s.practice.length) return backToRound()
      return set({ practiceIdx: i, weMisses: 0, input: '', feedback: null, weFix: null, locked: false, activeStep: s.practice[i].stepId })
    }
    if (s.phase === 'weDo') {
      const i = s.weIdx + 1
      if (i >= node.weDo.length) {
        return set({ phase: 'confirm', confirmVia: 'weDo', checked: true, input: '', feedback: null, weFix: null, locked: false, activeStep: null })
      }
      return set({ weIdx: i, weMisses: 0, input: '', feedback: null, weFix: null, locked: false, activeStep: node.weDo[i].stepId })
    }
    if (s.phase === 'round' && s.round) {
      const r = s.round
      if (s.fix) set({ fix: null })
      if (r.inExt && r.ext) {
        if (r.ext.kind === 'review') {
          return setS((p) => ({
            ...p,
            round: { ...r, inExt: false, extDone: true, attempt: 0, status: 'asking' },
            feedback: null,
            input: '',
            locked: false,
            activeStep: null,
          }))
        }
        return setS((p) => finish(p, { ...r, extDone: true }))
      }
      if (r.missStreak >= 3 || (r.misses >= 3 && !r.stepDownShown)) {
        return set({
          phase: 'stepDown',
          round: { ...r, missStreak: 0, stepDownShown: true },
          feedback: null,
          input: '',
          locked: false,
          activeStep: null,
        })
      }
      setS((p) => proceed(p, r))
    }
  }

  const practiceItems = (): WeDoItem[] => {
    const r = s.round
    if (!r || r.inExt || r.status !== 'revealed' || !r.lastMissStep) return []
    return node.weDo.filter((w) => w.stepId && w.stepId === r.lastMissStep)
  }
  const practiceAvailable = s.phase === 'round' && practiceItems().length > 0
  const startPractice = () => {
    const items = practiceItems()
    if (!items.length) return
    set({ phase: 'practice', practice: items, practiceIdx: 0, weMisses: 0, input: '', feedback: null, weFix: null, locked: false, activeStep: items[0].stepId })
  }
  function backToRound() {
    const q = s.round?.current
    set({
      phase: 'round',
      practice: null,
      practiceIdx: 0,
      weFix: null,
      input: '',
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

  const another = () => setS((p) => newRound(p, p.lastBand))

  // Progress 0..100
  let progress = 0
  if (s.phase === 'iDo') progress = (s.iDoShown / Math.max(1, iDoTotal)) * 25
  else if (s.phase === 'youDo') progress = 30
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
    showAllIDo,
    setInput,
    submit,
    next,
    fixNext,
    replayIDo,
    practiceAvailable,
    startPractice,
    hasBundle,
    continueAfterStepDown,
    another,
  }
}
