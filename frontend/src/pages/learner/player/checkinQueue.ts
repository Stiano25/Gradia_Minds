// Round check-in queue. The "How was this round?" question is no longer asked (Stiano, Dec 23);
// this still sends ratings already saved in a browser: they are synced to the server in small batches. It is separate from the answer
// queue so a check-in failure (offline, a missing table, a 500) can never stop answers
// from sending or affect the lesson.

import { makeUuid } from './answerQueue'

export type RoundRating = 'too_easy' | 'just_right' | 'too_hard'

export interface RoundCheckinRecord {
  client_checkin_id: string
  session_id: string
  lesson_node_id: string
  round_number: number
  rating: RoundRating
  answered_at: string
}

export type RoundCheckinInput = Omit<RoundCheckinRecord, 'client_checkin_id' | 'answered_at'>

export const CHECKIN_QUEUE_PREFIX = 'gradia-checkin-queue:'
export const MAX_QUEUE = 2000
export const BATCH_SIZE = 50
const SEND_INTERVAL_MS = 30000

// ---- pure queue helpers (no browser, no network) ----

export function queueKey(userId: string): string {
  return `${CHECKIN_QUEUE_PREFIX}${userId}`
}

/** Keep at most `max` records, dropping the oldest. */
export function capQueue(records: RoundCheckinRecord[], max = MAX_QUEUE): RoundCheckinRecord[] {
  if (records.length <= max) return records
  return records.slice(records.length - max)
}

export function appendCheckin(records: RoundCheckinRecord[], record: RoundCheckinRecord, max = MAX_QUEUE): RoundCheckinRecord[] {
  return capQueue([...records, record], max)
}

/** Remove the ids the server acknowledged (saved or rejected). */
export function removeAcknowledged(records: RoundCheckinRecord[], acked: readonly string[]): RoundCheckinRecord[] {
  const set = new Set(acked)
  return records.filter((r) => !set.has(r.client_checkin_id))
}

/** Every id the server has seen, from a saveRoundCheckins reply. */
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
    const id = (rej as { clientCheckinId?: unknown } | null)?.clientCheckinId
    if (typeof id === 'string' && !seen.has(id)) {
      seen.add(id)
      ids.push(id)
    }
  }
  return ids
}

// ---- storage and sending (browser only) ----

function readStored(userId: string): RoundCheckinRecord[] {
  try {
    const raw = localStorage.getItem(queueKey(userId))
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as RoundCheckinRecord[]) : []
  } catch {
    return []
  }
}

function writeStored(userId: string, records: RoundCheckinRecord[]): void {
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

let sending = false
let sendTimer: ReturnType<typeof setInterval> | null = null
let started = false

/** Queue one round check-in for the logged-in learner, then try to send. Never throws. */
export async function recordRoundCheckin(input: RoundCheckinInput): Promise<void> {
  const userId = await currentUserId()
  if (!userId) return
  const record: RoundCheckinRecord = {
    ...input,
    client_checkin_id: makeUuid(),
    answered_at: new Date().toISOString(),
  }
  try {
    writeStored(userId, appendCheckin(readStored(userId), record))
  } catch {
    /* ignore */
  }
  void flushCheckins()
}

/** Send batches (at most BATCH_SIZE each) for the logged-in learner. One send at a time. */
export async function flushCheckins(): Promise<void> {
  if (sending) return
  const userId = await currentUserId()
  if (!userId) return
  sending = true
  try {
    const { api } = await import('@/lib/api')
    while (true) {
      const waiting = readStored(userId)
      if (!waiting.length) break
      const batch = waiting.slice(0, BATCH_SIZE)
      const reply = await api.learner.saveRoundCheckins(batch)
      const acked = acknowledgedIds(reply)
      writeStored(userId, removeAcknowledged(readStored(userId), acked))
      if (!acked.length) break
    }
  } catch {
    // offline, 401, 402, 404, 429, 500, or a missing table: keep everything and retry later.
  } finally {
    sending = false
  }
}

/** Start the background sender: on open, on reconnect and every 30s while waiting. */
export function startCheckinQueue(): () => void {
  void flushCheckins()
  if (started) return () => {}
  started = true
  const onOnline = () => void flushCheckins()
  try {
    window.addEventListener('online', onOnline)
  } catch {
    /* ignore */
  }
  try {
    sendTimer = setInterval(() => void flushCheckins(), SEND_INTERVAL_MS)
  } catch {
    /* ignore */
  }
  return () => {
    try {
      window.removeEventListener('online', onOnline)
    } catch {
      /* ignore */
    }
    if (sendTimer !== null) {
      clearInterval(sendTimer)
      sendTimer = null
    }
    started = false
  }
}
