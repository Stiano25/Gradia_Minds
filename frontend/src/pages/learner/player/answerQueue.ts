// Answer queue: every submitted lesson answer is stored in this browser and synced to the
// server in small batches. Saving must never block the lesson, so every storage and network
// call here is wrapped and failures are silent.

export type AnswerPhase = 'i_do' | 'you_do_check' | 'we_do' | 'practise' | 'round'
export type AnswerSlot = 'node' | 'review' | 'probe'
export type AnswerBand = 'easy' | 'standard' | 'exam'
export type AnswerResult = 'correct' | 'wrong' | 'wrong_form' | 'close'

export interface AnswerRecord {
  client_answer_id: string
  session_id: string
  lesson_node_id: string
  node_id: string
  question_id: string
  question_prompt: string
  phase: AnswerPhase
  slot: AnswerSlot
  band: AnswerBand | null
  is_word_question: null
  typed_answer: string
  result: AnswerResult
  /** The unit chip picked when the learner pressed Check, or null when none was picked. */
  unit_pick: string | null
  /** Only with result 'close': which slip (sign, rounding, places, point, sum, order). */
  slip?: string | null
  attempt_number: number
  hint_used: boolean
  mistake_id: string | null
  failing_step_id: string | null
  time_ms: number | null
  confidence_stars: number | null
  tapped_line: string | null
  round_number: number | null
  position_in_round: number | null
  answered_at: string
}

export type AnswerInput = Omit<AnswerRecord, 'client_answer_id' | 'answered_at'>

export const ANSWER_QUEUE_PREFIX = 'gradia-answer-queue:'
export const MAX_QUEUE = 2000
export const BATCH_SIZE = 50
const SEND_INTERVAL_MS = 30000

// ---- pure queue helpers (no browser, no network) ----

export function queueKey(userId: string): string {
  return `${ANSWER_QUEUE_PREFIX}${userId}`
}

/** A UUID for the device-generated answer id and session id. Falls back when crypto.randomUUID is missing. */
export function makeUuid(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID()
    }
  } catch {
    /* ignore */
  }
  // Fallback (phones opening the app over plain http): a UUID v4 shaped value from Math.random.
  const hex = () => Math.floor(Math.random() * 0x10000).toString(16).padStart(4, '0')
  return `${hex()}${hex()}-${hex()}-4${hex().slice(1)}-${(8 + Math.floor(Math.random() * 4)).toString(16)}${hex().slice(1)}-${hex()}${hex()}${hex()}`
}

/** Keep at most `max` records, dropping the oldest. */
export function capQueue(records: AnswerRecord[], max = MAX_QUEUE): AnswerRecord[] {
  if (records.length <= max) return records
  return records.slice(records.length - max)
}

export function appendAnswer(records: AnswerRecord[], record: AnswerRecord, max = MAX_QUEUE): AnswerRecord[] {
  return capQueue([...records, record], max)
}

/** Remove the ids the server acknowledged (saved or rejected). */
export function removeAcknowledged(records: AnswerRecord[], acked: readonly string[]): AnswerRecord[] {
  const set = new Set(acked)
  return records.filter((r) => !set.has(r.client_answer_id))
}

/** Every id the server has seen, from a saveAnswers reply. */
export function acknowledgedIds(result: { saved?: unknown; rejected?: unknown }): string[] {
  const ids: string[] = []
  const seen = new Set<string>()
  for (const id of Array.isArray(result?.saved) ? result.saved : []) {
    if (typeof id === 'string' && !seen.has(id)) {
      seen.add(id)
      ids.push(id)
    }
  }
  for (const rej of Array.isArray(result?.rejected) ? result.rejected : []) {
    const id = (rej as { clientAnswerId?: unknown } | null)?.clientAnswerId
    if (typeof id === 'string' && !seen.has(id)) {
      seen.add(id)
      ids.push(id)
    }
  }
  return ids
}

// ---- storage and sending (browser only) ----

function readStored(userId: string): AnswerRecord[] {
  try {
    const raw = localStorage.getItem(queueKey(userId))
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as AnswerRecord[]) : []
  } catch {
    return []
  }
}

function writeStored(userId: string, records: AnswerRecord[]): void {
  try {
    localStorage.setItem(queueKey(userId), JSON.stringify(capQueue(records)))
  } catch {
    /* ignore */
  }
}

let storePromise: Promise<typeof import('@/store/useAuthStore')> | null = null
const getStore = () => (storePromise ??= import('@/store/useAuthStore'))

async function currentUserId(): Promise<string | null> {
  try {
    const { useAuthStore } = await getStore()
    return useAuthStore.getState().user?.id ?? null
  } catch {
    return null
  }
}

// ---- save status, for the saving mark and the "hasn't saved yet" strip ----

export interface QueueStatus {
  /** A send is in flight. */
  sending: boolean
  /** The last send failed while answers were waiting (offline shows its own strip). */
  failed: boolean
  /** The server said the login has ended (401 or expired): the child must type their PIN again. */
  authExpired: boolean
}
let status: QueueStatus = { sending: false, failed: false, authExpired: false }
const statusListeners = new Set<() => void>()

function setStatus(next: Partial<QueueStatus>): void {
  if (
    (next.sending ?? status.sending) === status.sending &&
    (next.failed ?? status.failed) === status.failed &&
    (next.authExpired ?? status.authExpired) === status.authExpired
  )
    return
  status = { ...status, ...next }
  statusListeners.forEach((l) => l())
}

export function getQueueStatus(): QueueStatus {
  return status
}

export function subscribeQueueStatus(listener: () => void): () => void {
  statusListeners.add(listener)
  return () => {
    statusListeners.delete(listener)
  }
}

let sending = false
let sendTimer: ReturnType<typeof setInterval> | null = null
let users = 0

/** Queue one answer for the logged-in learner, then try to send. Never throws. */
export async function recordAnswer(input: AnswerInput): Promise<void> {
  const userId = await currentUserId()
  if (!userId) return
  const record: AnswerRecord = {
    ...input,
    client_answer_id: makeUuid(),
    answered_at: new Date().toISOString(),
  }
  try {
    writeStored(userId, appendAnswer(readStored(userId), record))
  } catch {
    /* ignore */
  }
  void flush()
}

/** Send batches (at most BATCH_SIZE each) for the logged-in learner. One send at a time. */
export async function flush(): Promise<void> {
  if (sending) return
  const userId = await currentUserId()
  if (!userId) return
  sending = true
  let failed = false
  let authExpired = false
  try {
    const { api } = await import('@/lib/api')
    // Drain the queue: keep sending while the last reply made progress.
    while (true) {
      const waiting = readStored(userId)
      if (!waiting.length) break
      const batch = waiting.slice(0, BATCH_SIZE)
      setStatus({ sending: true })
      const reply = await api.learner.saveAnswers(batch)
      const acked = acknowledgedIds(reply)
      writeStored(userId, removeAcknowledged(readStored(userId), acked))
      if (!acked.length) {
        failed = true
        break
      }
    }
  } catch (err) {
    // offline, 401, 402, 404, 429, 500 or a network error: keep everything and retry later.
    failed = true
    const e = err as { status?: number; message?: string } | null
    if (e?.status === 401 || /expired/i.test(e?.message ?? '')) authExpired = true
  } finally {
    sending = false
    setStatus({ sending: false, failed, authExpired })
  }
}

/** Start the background sender: on open, on reconnect and every 30s while waiting. Safe to call from several places. */
export function startAnswerQueue(): () => void {
  void flush()
  users += 1
  if (users === 1) {
    try {
      window.addEventListener('online', onOnline)
    } catch {
      /* ignore */
    }
    try {
      sendTimer = setInterval(() => void flush(), SEND_INTERVAL_MS)
    } catch {
      /* ignore */
    }
  }
  let stopped = false
  return () => {
    if (stopped) return
    stopped = true
    users -= 1
    if (users > 0) return
    users = 0
    try {
      window.removeEventListener('online', onOnline)
    } catch {
      /* ignore */
    }
    if (sendTimer !== null) {
      clearInterval(sendTimer)
      sendTimer = null
    }
  }
}

function onOnline(): void {
  void flush()
}
