import { useEffect, useState } from 'react'
import { markAnswer, sameValue } from './marking'
import { BANDS } from './types'
import type { Band, PQ, PlayerNode } from './types'

export type Phase = 'intro' | 'iDo' | 'youDo' | 'confirm' | 'weDo' | 'round' | 'summary' | 'stepDown'

export interface Feedback {
  kind: 'nudge' | 'wrong' | 'correct' | 'reveal'
  text: string
  did?: string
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

function save(id: string, data: Saved) {
  try {
    localStorage.setItem(storageKey(id), JSON.stringify(data))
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
  lastTemplate: string | null = null,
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
  const otherTemplate = (q: PQ) => !lastTemplate || !q.templateId || q.templateId !== lastTemplate
  if (missedStep) {
    const targets = [band, BANDS[Math.max(0, bi - 1)]].filter((b, i, a) => a.indexOf(b) === i)
    for (const b of targets) {
      const hit = take(b, (q) => fresh(q) && otherTemplate(q) && q.distractors.some((d) => d.failingStep === missedStep))
      if (hit) return hit
    }
  }
  for (const b of order) {
    const hit = take(b, (q) => fresh(q) && otherTemplate(q))
    if (hit) return hit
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
}

export function useLessonPlayer(node: PlayerNode) {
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
    }
  })

  useEffect(() => {
    save(node.nodeId, {
      phase: s.phase === 'stepDown' ? 'round' : s.phase,
      roundCount: s.roundCount,
      stepMisses: s.stepMisses,
      lastBand: s.lastBand,
      checked: s.checked,
    })
  }, [node.nodeId, s.phase, s.roundCount, s.stepMisses, s.lastBand, s.checked])

  const iDoTotal = node.iDo.lines.length + (node.iDo.mistake ? 1 : 0)
  const set = (p: Partial<S>) => setS((prev) => ({ ...prev, ...p }))

  function stepIndexLabel(stepId: string | null): string {
    const i = node.steps.findIndex((x) => x.id === stepId)
    return i >= 0 ? `Check step ${i + 1}` : 'Have another look'
  }

  function findMiss(input: string, q: { distractors: PQ['distractors']; form: string }) {
    const d = q.distractors.find((x) => sameValue(x.value, input, q.form))
    if (!d) return null
    const m = node.mistakes.find((x) => x.id === d.mistakeId)
    const stepId = m?.stepId ?? d.failingStep ?? null
    const prereq =
      m?.prereqNodeId ?? node.steps.find((x) => x.id === stepId)?.prereq ?? node.prereqNodeId
    return { text: m?.feedback ?? stepIndexLabel(stepId), did: m?.did, stepId, prereq }
  }

  function bumpStep(stepId: string | null, base: Record<string, number>) {
    if (!stepId) return base
    return { ...base, [stepId]: (base[stepId] ?? 0) + 1 }
  }

  function newRound(base: S, band: Band): S {
    const used: string[] = []
    const pick = pickQuestion(node, band, used, base.cursors, null, null)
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

  function proceed(base: S, r: RoundState): S {
    if (r.idx >= ROUND_SIZE - 1) {
      return {
        ...base,
        phase: 'summary',
        round: r,
        roundCount: base.roundCount + 1,
        lastBand: r.band,
        feedback: null,
        input: '',
        locked: false,
        activeStep: null,
      }
    }
    const pick = pickQuestion(node, r.band, r.asked, base.cursors, r.lastTemplate, r.lastMissStep)
    if (!pick) {
      return { ...base, phase: 'summary', round: r, roundCount: base.roundCount + 1, lastBand: r.band, feedback: null, input: '', locked: false, activeStep: null }
    }
    return {
      ...base,
      phase: 'round',
      round: {
        ...r,
        idx: r.idx + 1,
        current: pick.q,
        asked: [...r.asked, pick.q.prompt],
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

  const begin = () => setS((p) => ({ ...p, phase: 'iDo', iDoShown: 1 }))
  const skipToRounds = () => setS((p) => newRound(p, p.lastBand))
  const continueFromConfirm = () => setS((p) => newRound(p, p.lastBand))
  const startRound = () => setS((p) => newRound(p, p.lastBand))
  const nextIDo = () => {
    if (s.iDoShown < iDoTotal) {
      const lines = node.iDo.lines
      let n = s.iDoShown + 1
      if (lines[s.iDoShown]?.kind === 'work') {
        while (n < lines.length && lines[n].kind === 'work') n++
      }
      set({ iDoShown: n })
    } else set({ phase: 'youDo', input: '', feedback: null, locked: false, activeStep: null })
  }
  const showAllIDo = () => set({ iDoShown: iDoTotal })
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
        feedback: { kind: 'wrong', text, did: miss?.did },
        locked: true,
        activeStep: stepId,
        stepMisses: bumpStep(stepId, s.stepMisses),
      })
      return
    }
    if (s.phase === 'weDo') {
      const item = node.weDo[s.weIdx]
      if (!item || item.answer === null) return
      const res = markAnswer(s.input, { answer: item.answer, accepted: item.accepted }, node.nudges)
      if (res.status === 'empty') return set({ feedback: { kind: 'nudge', text: 'Type an answer first.' } })
      if (res.status === 'nudge') return set({ feedback: { kind: 'nudge', text: res.text ?? '' } })
      if (res.status === 'correct') return set({ feedback: { kind: 'correct', text: 'Yes, that is right.' }, locked: true })
      const misses = s.weMisses + 1
      if (misses >= 2) {
        return set({
          weMisses: misses,
          locked: true,
          feedback: { kind: 'reveal', text: `The answer is ${item.answer}.` },
          stepMisses: bumpStep(item.stepId, s.stepMisses),
        })
      }
      const m = node.mistakes.find((x) => x.stepId === item.stepId)
      return set({
        weMisses: misses,
        feedback: { kind: 'wrong', text: m?.feedback ?? stepIndexLabel(item.stepId), did: m?.did },
        stepMisses: bumpStep(item.stepId, s.stepMisses),
      })
    }
    if (s.phase === 'round' && s.round && s.round.current) {
      const r = s.round
      const q = r.current as PQ
      if (r.status !== 'asking') return
      const res = markAnswer(s.input, q, node.nudges)
      if (res.status === 'empty') return set({ feedback: { kind: 'nudge', text: 'Type an answer first.' } })
      if (res.status === 'nudge') return set({ feedback: { kind: 'nudge', text: res.text ?? '' } })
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
        return set({
          round: {
            ...r,
            attempt: 1,
            band,
            streak: 0,
            missStreak: r.missStreak + 1,
            misses: r.misses + 1,
            failedSteps: miss?.stepId && !r.failedSteps.includes(miss.stepId) ? [...r.failedSteps, miss.stepId] : r.failedSteps,
            missCounts: miss?.stepId ? bumpStep(miss.stepId, r.missCounts) : r.missCounts,
            lastMissStep: miss?.stepId ?? null,
          },
          feedback: { kind: 'wrong', text: (miss?.text ?? 'Not quite.') + ' Try once more.', did: miss?.did },
          activeStep: miss?.stepId ?? null,
          stepMisses: bumpStep(miss?.stepId ?? null, s.stepMisses),
          prereqId: miss?.prereq ?? node.prereqNodeId,
          input: '',
        })
      }
      return set({
        round: { ...r, status: 'revealed' },
        feedback: { kind: 'reveal', text: `The answer is ${q.answer}.` },
        locked: true,
      })
    }
  }

  function next() {
    if (s.phase === 'youDo') {
      return setS((p) => ({ ...p, phase: 'weDo', weIdx: 0, weMisses: 0, input: '', feedback: null, locked: false, activeStep: node.weDo[0]?.stepId ?? null }))
    }
    if (s.phase === 'weDo') {
      const i = s.weIdx + 1
      if (i >= node.weDo.length) {
        return set({ phase: 'confirm', confirmVia: 'weDo', checked: true, input: '', feedback: null, locked: false, activeStep: null })
      }
      return set({ weIdx: i, weMisses: 0, input: '', feedback: null, locked: false, activeStep: node.weDo[i].stepId })
    }
    if (s.phase === 'round' && s.round) {
      const r = s.round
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

  const continueAfterStepDown = () => {
    if (s.round) setS((p) => proceed(p, p.round as RoundState))
  }

  const another = () => setS((p) => newRound(p, p.lastBand))

  // Progress 0..100
  let progress = 0
  if (s.phase === 'iDo') progress = (s.iDoShown / Math.max(1, iDoTotal)) * 25
  else if (s.phase === 'youDo') progress = 30
  else if (s.phase === 'confirm') progress = 50
  else if (s.phase === 'weDo') progress = 30 + (s.weIdx / Math.max(1, node.weDo.length)) * 20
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
    showAllIDo,
    setInput,
    submit,
    next,
    continueAfterStepDown,
    another,
  }
}
