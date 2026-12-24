// "Show me" breakdowns: the data (handover/show-me/breakdown-format.md), how it is loaded, and which one
// the round done screen offers. Read only: nothing here calls the backend or changes progress.
import type { TablePiece } from '@/pages/learner/player/types'
import { useEffect, useState } from 'react'
import type { RoundLogEntry } from '@/pages/learner/player/useLessonPlayer'

export type Seg = string | { k: string; t: string; m: 'g' | 'y' | 'u' | 'n' }

export interface Bar { n: number; c: 'g' | 'y' | 'w'; l?: string; lit?: 1; who?: string; solid?: 1; part?: number }

/** A place value chart. cols are places after the point: 0 ones, 1 tenths, -1 tens. Two rows: before and after a move. */
export interface PlaceChart { cols: number[]; rows: { n: string; d: string[]; tag?: string }[]; lit?: number[]; hide?: 'names' | 'digits' }

/** `n` copies of the base `t`, one tile each, all in one colour. */
export interface Copies { t: string; n: number; c: 'g' | 'y' | 'b' }

export type Draw =
  | { copies: { top: Copies[]; bottom?: Copies[]; cut?: number; join?: 1 }; cap?: string }
  | { grid: { side: number; unit?: string }; cap?: string }
  | { cube: { side: number; unit?: string }; cap?: string }
  | { ladder: { long: number; out: number; up: string; unit: string }; cap?: string }
  | { square: { side: string; inside?: string }; cap?: string }
  | { box: { side: string; inside?: string }; cap?: string }
  | { tri: { a: number; b: number; unit: string }; cap?: string }
  | { chart: PlaceChart; cap?: string }
  | { bars: Bar[]; cap?: string }
  | { lines: string[]; dim?: 1 }
  | { line: { from: number; jumps: number; dir: 1 | -1 | 0; unit: number; land?: 1; arrow?: 1 }; cap?: string }

export type Mine = Record<string, string>

export type Screen =
  | { t: 'tap'; k: string; ins: string; after: string; dim?: 1 }
  | { t: 'check'; ins: string; o: string[]; r: number; ok: string; no: string; step?: number; draw?: Draw; only?: 1; is?: string; mine?: Mine; full?: 1; nonum?: 1; name?: string; table?: TablePiece }
  | { t: 'work'; step?: number; ins: string; draw: Draw; after: string; ans?: string; mine?: Mine; only?: 1; nonum?: 1; rule?: string; name?: string; table?: TablePiece; lit?: boolean }

export interface Breakdown { text: Seg[]; short?: Seg[]; s: Screen[]; done: { draw: Draw; sub: string }; ans: string }

export interface BreakdownFile { node: string; steps: string[]; example: Breakdown; q: Record<string, Breakdown> }

const cache = new Map<string, Promise<BreakdownFile | null>>()

const isBreakdown = (b: unknown): b is Breakdown => {
  const x = b as Breakdown | null
  return !!x && Array.isArray(x.text) && Array.isArray(x.s) && !!x.done?.draw
}

/** The lesson's breakdown file, asked for once per visit. A missing or broken file is null. */
export function loadBreakdowns(nodeId: string): Promise<BreakdownFile | null> {
  let got = cache.get(nodeId)
  if (!got) {
    got = fetch(`/player-data/breakdowns/${nodeId}.json`)
      .then(async (r) => {
        if (!r.ok) return null
        const f = (await r.json()) as BreakdownFile
        return f && Array.isArray(f.steps) && f.q && typeof f.q === 'object' ? f : null
      })
      .catch(() => {
        // Offline or not JSON: ask again next time.
        cache.delete(nodeId)
        return null
      })
    cache.set(nodeId, got)
  }
  return got
}

export interface ShowMeWanted {
  mode: 'question' | 'step' | 'again'
  nodeId: string
  /** The button's words. */
  label: string
  /** question: its number in the round. */
  n?: number
  /** `<band>|<question id>`. */
  qid?: string
  /** question: its stored answer, so a breakdown written for older question data is never shown. */
  answer?: string
  /** question: what the learner answered. */
  wrote?: string
  /** question: its prompt, to read a boxed ratio answer back. */
  prompt?: string
  /** 0-based step that slipped (question) or to practise (step). */
  step: number | null
}

export interface ShowMe extends ShowMeWanted {
  bd: Breakdown
  steps: string[]
}

interface RoundFacts {
  score: number
  total: number
  marks: string[]
  missCounts: Record<string, number>
  log?: RoundLogEntry[]
}

/** Which breakdown a finished round calls for, before knowing whether it has been written. */
export function wantedShowMe(round: RoundFacts, nodeId: string, stepIds: string[]): ShowMeWanted | null {
  const misses = round.total - round.score
  if (misses <= 0) return null
  if (misses === 1) {
    const i = round.marks.findIndex((m) => m !== 'right')
    const e = round.log?.length === round.marks.length ? round.log[i] : undefined
    if (!e?.qid || !e.nodeId) return null
    return { mode: 'question', nodeId: e.nodeId, qid: e.qid, answer: e.answer, n: i + 1, wrote: e.wrong ?? undefined, prompt: e.prompt, step: e.stepIdx ?? null, label: `Show me question ${i + 1}` }
  }
  if (round.score <= 1) return { mode: 'again', nodeId, step: null, label: 'Show me again' }
  if (misses > 3) return null
  const counts = stepIds.map((id) => round.missCounts[id] ?? 0)
  const most = Math.max(0, ...counts)
  if (!most || counts.filter((c) => c === most).length !== 1) return null
  const step = counts.indexOf(most)
  return { mode: 'step', nodeId, step, label: `Show me step ${step + 1}` }
}

/** The breakdown to offer, once its file is loaded and holds it. Null: no button. */
export function useShowMe(wanted: ShowMeWanted | null): ShowMe | null {
  const [got, setGot] = useState<{ id: string; file: BreakdownFile | null } | null>(null)
  const id = wanted?.nodeId
  useEffect(() => {
    if (!id) return
    let live = true
    void loadBreakdowns(id).then((file) => {
      if (live) setGot({ id, file })
    })
    return () => {
      live = false
    }
  }, [id])
  if (!wanted || !got?.file || got.id !== wanted.nodeId) return null
  const bd = wanted.mode === 'question' ? got.file.q[wanted.qid!] : got.file.example
  if (wanted.mode === 'question' && bd && bd.ans !== wanted.answer) return null
  return isBreakdown(bd) ? { ...wanted, bd, steps: got.file.steps } : null
}
