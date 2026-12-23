import { useAuthStore } from '@/store/useAuthStore'

// Resume point for a node lesson: this device only, never sent anywhere.
// Kept apart from the player hook so the home card can read it without loading the player.
export const RESUME_VERSION = 4

export function resumeKey(nodeId: string): string {
  let uid = 'anon'
  try {
    const id = useAuthStore.getState().user?.id
    if (id !== undefined && id !== null) uid = String(id)
  } catch {
    /* ignore */
  }
  return `gradia-resume:v${RESUME_VERSION}:${uid}:${nodeId}`
}

export function clearResume(nodeId: string) {
  try {
    localStorage.removeItem(resumeKey(nodeId))
  } catch {
    /* ignore */
  }
}

/** Which of the three steps the learner was in: 1 Show me, 2 Try it, 3 On my own. */
const STEP_OF_PHASE: Record<string, 1 | 2 | 3> = {
  iDo: 1,
  // Saved by an older version of the player; it now reopens on the check.
  hardestLine: 1,
  youDo: 2,
  confirm: 2,
  weDo: 2,
  practice: 3,
  round: 3,
  stepDown: 3,
}

/** The saved stopping point on this phone for a node lesson, or null when there is none. */
export function peekResume(nodeId: string): { step: 1 | 2 | 3 } | null {
  try {
    const raw = localStorage.getItem(resumeKey(nodeId))
    if (!raw) return null
    const d = JSON.parse(raw) as { v?: unknown; s?: { phase?: unknown } }
    if (!d || d.v !== RESUME_VERSION || !d.s || typeof d.s.phase !== 'string') return null
    const step = STEP_OF_PHASE[d.s.phase]
    return step ? { step } : null
  } catch {
    return null
  }
}
