// Reading-first pilot log. Browser only (localStorage). No server calls, no camera, no keystroke tracking:
// one row per screen visit with counts and one timing. Shown to reviewers at #readlog, never to learners.

export type FirstAnswer = 'correct' | 'lure' | 'other-wrong' | 'none'

export interface ReadRow {
  key: string
  sid: string
  lesson: string
  screenIdx: number
  screenId: string
  kind: string
  lure: boolean
  twin: boolean
  /** Milliseconds from the screen appearing to the first meaningful tap. null = no tap yet. */
  firstTapMs: number | null
  /** First answer on a check screen. 'none' on screens without a check or before any answer. */
  first: FirstAnswer
  wrong: number
  rereadShown: number
  hear: number
  gloss: number
  /** The page was in the background at some point on this screen: timing not trusted. */
  hidden: boolean
  /** The lesson was slow to load: timing not trusted. */
  slowLoad: boolean
  at: string
}

export interface ReadSession {
  sid: string
  lesson: string
  startedAt: string
  loadMs: number | null
  supervised: boolean
}

interface Store {
  sessions: ReadSession[]
  rows: ReadRow[]
}

const LOG_KEY = 'gm_readlog_v1'
const HELP_KEY = 'gm_helping_day'
const MAX_ROWS = 2000
/** Loading slower than this and the timings are ignored. */
export const SLOW_LOAD_MS = 2500

const empty = (): Store => ({ sessions: [], rows: [] })

export function readStore(): Store {
  try {
    const raw = localStorage.getItem(LOG_KEY)
    const j = raw ? JSON.parse(raw) : null
    if (j && Array.isArray(j.sessions) && Array.isArray(j.rows)) return j as Store
  } catch {
    /* private mode or bad data: start empty */
  }
  return empty()
}

function save(s: Store) {
  try {
    localStorage.setItem(LOG_KEY, JSON.stringify({ sessions: s.sessions.slice(-200), rows: s.rows.slice(-MAX_ROWS) }))
  } catch {
    /* storage full or blocked: the pilot log is optional */
  }
}

const today = () => new Date().toISOString().slice(0, 10)

/** "I'm helping today": one tap, stored on this device for today only. */
export function isHelping(): boolean {
  try {
    return localStorage.getItem(HELP_KEY) === today()
  } catch {
    return false
  }
}

export function setHelping(on: boolean) {
  try {
    if (on) localStorage.setItem(HELP_KEY, today())
    else localStorage.removeItem(HELP_KEY)
  } catch {
    /* ignore */
  }
  if (current) {
    const s = readStore()
    const ses = s.sessions.find((x) => x.sid === current!.sid)
    if (ses) {
      ses.supervised = on
      save(s)
    }
    current.supervised = on
  }
}

let current: ReadSession | null = null

export function currentSession(): ReadSession | null {
  return current
}

export function startSession(lesson: string, loadMs: number | null) {
  const sid = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
  current = { sid, lesson, startedAt: new Date().toISOString(), loadMs, supervised: isHelping() }
  const s = readStore()
  s.sessions.push(current)
  save(s)
}

/** Insert or update one screen visit. */
export function upsertRow(row: ReadRow) {
  const s = readStore()
  const i = s.rows.findIndex((r) => r.key === row.key)
  if (i >= 0) s.rows[i] = row
  else s.rows.push(row)
  save(s)
}

// ---------- labels (review only) ----------

export type Label = 'ok' | 'rushing' | 'not understanding' | 'unclear'

export interface LabelledRow extends ReadRow {
  label: Label
  supervised: boolean
  changed: boolean
}

const median = (xs: number[]) => {
  const a = [...xs].sort((x, y) => x - y)
  const m = Math.floor(a.length / 2)
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2
}

/**
 * Labels per row, computed only here.
 * - ok: first answer right (or no answer asked).
 * - rushing: wrong, AND fast against the child's own baseline, AND a lure answer, AND a new or changed task type.
 * - not understanding: wrong after a normal or slow pause. A slow wrong answer is never rushing.
 * - unclear: anything else, including every wrong answer when timing cannot be trusted (slow load, page in background).
 * The baseline is the child's own median first-tap time on screens they answered right first time (device-wide, at least 3).
 */
export function labelRows(store: Store = readStore()): LabelledRow[] {
  const sessions = new Map(store.sessions.map((s) => [s.sid, s]))
  const trusted = (r: ReadRow) => !r.slowLoad && !r.hidden && r.firstTapMs !== null
  const good = store.rows.filter((r) => r.first === 'correct' && trusted(r)).map((r) => r.firstTapMs as number)
  const baseline = good.length >= 3 ? median(good) : null
  const prevKind = new Map<string, string>()
  const ordered = [...store.rows].sort((a, b) => (a.sid === b.sid ? a.screenIdx - b.screenIdx : a.at.localeCompare(b.at)))
  return ordered.map((r) => {
    const before = prevKind.get(r.sid)
    prevKind.set(r.sid, r.kind)
    const changed = r.lure || (before !== undefined && before !== r.kind)
    const wrong = r.first === 'lure' || r.first === 'other-wrong'
    let label: Label = 'ok'
    if (wrong) {
      if (!trusted(r) || baseline === null) label = 'unclear'
      else if (r.first === 'lure' && changed && (r.firstTapMs as number) < baseline * 0.5) label = 'rushing'
      else if ((r.firstTapMs as number) >= baseline * 0.8) label = 'not understanding'
      else label = 'unclear'
    }
    return { ...r, label, supervised: !!sessions.get(r.sid)?.supervised, changed }
  })
}

export function exportJson(): string {
  const store = readStore()
  return JSON.stringify({ exportedAt: new Date().toISOString(), sessions: store.sessions, rows: labelRows(store) }, null, 2)
}
