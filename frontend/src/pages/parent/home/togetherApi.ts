import { useCallback, useEffect, useState } from 'react'
import { api } from '@/lib/api'

export type Obstacle = 'no_time' | 'child_tired' | 'forgot' | 'no_phone_or_data' | 'other'
export type Outcome = 'happened' | 'did_not_happen'

export interface TogetherSlot {
  /** 0 = Monday. */
  weekday: number
  /** "HH:MM", Africa/Nairobi. */
  time: string
  nextSessionAt: string
  outcome: Outcome | null
  obstacle: Obstacle | null
  answeredAt: string | null
}

export interface Together {
  available: boolean
  remindersOn: boolean
  slot: TogetherSlot | null
  usualTime: string | null
}

export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

export const formatTime = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number)
  return `${hours % 12 || 12}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'am' : 'pm'}`
}

export const formatSlot = (weekday: number, time: string) => `${DAY_NAMES[weekday]}, ${formatTime(time)}`

/* Dev sample only (`?sample=1`): no API calls. `&together=set`, `due` or `off` picks the state to look at. */
const sampleSaved = new Map<string, TogetherSlot | null>()

const sampleSlot = (inDays: number): TogetherSlot => ({
  weekday: 3, time: '16:30', nextSessionAt: new Date(Date.now() + inDays * 86400000).toISOString(),
  outcome: null, obstacle: null, answeredAt: null,
})

const sampleTogether = (childId: string): Together => {
  const state = new URLSearchParams(window.location.search).get('together')
  const preset = state === 'set' ? sampleSlot(2) : state === 'due' ? sampleSlot(-1) : null
  return {
    available: true,
    remindersOn: state !== 'off',
    slot: sampleSaved.has(childId) ? sampleSaved.get(childId)! : preset,
    usualTime: '16:30',
  }
}

/** Keeps the sample flags on links between the home and the picker. */
export const togetherLink = (path: string, sample: boolean) => {
  if (!sample) return path
  const state = new URLSearchParams(window.location.search).get('together')
  return `${path}?sample=1${state ? `&together=${encodeURIComponent(state)}` : ''}`
}

const url = (childId: string) => `/parent/child/${encodeURIComponent(childId)}/together`

export const getTogether = async (childId: string, sample: boolean): Promise<Together> => (
  sample ? sampleTogether(childId) : api['request']<Together>(url(childId))
)

export const saveTogether = async (childId: string, weekday: number, time: string, sample: boolean) => {
  if (!sample) {
    await api['request'](url(childId), { method: 'PUT', body: JSON.stringify({ weekday, time }) })
    return
  }
  sampleSaved.set(childId, { ...sampleSlot(2), weekday, time })
}

export const stopTogether = async (childId: string, sample: boolean) => {
  if (!sample) {
    await api['request'](url(childId), { method: 'DELETE' })
    return
  }
  sampleSaved.set(childId, null)
}

export const answerTogether = async (childId: string, outcome: Outcome, obstacle: Obstacle | undefined, sample: boolean): Promise<TogetherSlot> => {
  if (!sample) {
    const result = await api['request']<{ slot: TogetherSlot }>(`${url(childId)}/answer`, {
      method: 'POST', body: JSON.stringify({ outcome, obstacle }),
    })
    return result.slot
  }
  // Like the server: the answer is filed away and next week's session comes back.
  const { weekday, time } = sampleTogether(childId).slot!
  const slot = { ...sampleSlot(6), weekday, time }
  sampleSaved.set(childId, slot)
  return slot
}

/** The child's together time, or null while loading, after a failed load, or when it is not set up. */
export const useTogether = (childId: string | null | undefined, sample: boolean) => {
  const [state, setState] = useState<{ childId: string; data: Together } | null>(null)

  useEffect(() => {
    if (!childId) return
    let active = true
    getTogether(childId, sample)
      .then((data) => { if (active) setState({ childId, data }) })
      .catch((error) => {
        console.error('Failed to load together time:', error)
        if (active) setState(null)
      })
    return () => { active = false }
  }, [childId, sample])

  const setSlot = useCallback((id: string, slot: TogetherSlot) => {
    setState((current) => (current?.childId === id ? { childId: id, data: { ...current.data, slot } } : current))
  }, [])

  const together = state && state.childId === childId && state.data.available ? state.data : null
  return [together, setSlot] as const
}
