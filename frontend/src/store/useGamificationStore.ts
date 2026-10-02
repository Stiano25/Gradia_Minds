import { create } from 'zustand'

export interface GamificationState {
  xp: number
  streakDays: number
  lastActiveDate: string | null
  level: number
  levelTitle: string
  nextLevelXp: number
  progressToNextLevel: number
  recentEarnedXp: { amount: number; reason: string; timestamp: number } | null
  addXp: (amount: number, reason: string) => { leveledUp: boolean; newLevel: number }
  recordActivity: () => void
  resetGamification: () => void
}

const LEVEL_THRESHOLDS = [
  { level: 1, title: 'CBC Explorer', minXp: 0, maxXp: 200 },
  { level: 2, title: 'Curious Learner', minXp: 200, maxXp: 500 },
  { level: 3, title: 'Junior Scholar', minXp: 500, maxXp: 1000 },
  { level: 4, title: 'Knowledge Champion', minXp: 1000, maxXp: 2000 },
  { level: 5, title: 'CBC Grandmaster', minXp: 2000, maxXp: 5000 },
]

const getLevelInfo = (xp: number) => {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    const tier = LEVEL_THRESHOLDS[i]
    if (xp >= tier.minXp) {
      const span = tier.maxXp - tier.minXp
      const currentInLevel = xp - tier.minXp
      const progress = Math.min(100, Math.round((currentInLevel / span) * 100))
      return {
        level: tier.level,
        levelTitle: tier.title,
        nextLevelXp: tier.maxXp,
        progressToNextLevel: progress,
      }
    }
  }
  return {
    level: 1,
    levelTitle: 'CBC Explorer',
    nextLevelXp: 200,
    progressToNextLevel: Math.min(100, Math.round((xp / 200) * 100)),
  }
}

const STORAGE_KEY = 'eduvibe_gamification_v1'

const loadInitialState = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      const info = getLevelInfo(parsed.xp || 150)
      return {
        xp: parsed.xp || 150,
        streakDays: parsed.streakDays || 3,
        lastActiveDate: parsed.lastActiveDate || new Date().toISOString().split('T')[0],
        ...info,
      }
    }
  } catch (e) {
    console.error('Failed to load gamification state:', e)
  }
  const defaultXp = 250 // Give new learners an exciting initial boost
  return {
    xp: defaultXp,
    streakDays: 3,
    lastActiveDate: new Date().toISOString().split('T')[0],
    ...getLevelInfo(defaultXp),
  }
}

export const useGamificationStore = create<GamificationState>((set, get) => {
  const initial = loadInitialState()

  const persist = (xp: number, streakDays: number, lastActiveDate: string | null) => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ xp, streakDays, lastActiveDate })
      )
    } catch (e) {
      console.warn('Could not persist gamification:', e)
    }
  }

  return {
    ...initial,
    recentEarnedXp: null,

    addXp: (amount: number, reason: string) => {
      const state = get()
      const newXp = state.xp + amount
      const oldLevel = state.level
      const info = getLevelInfo(newXp)
      const leveledUp = info.level > oldLevel

      set({
        xp: newXp,
        ...info,
        recentEarnedXp: { amount, reason, timestamp: Date.now() },
      })

      persist(newXp, state.streakDays, state.lastActiveDate)
      return { leveledUp, newLevel: info.level }
    },

    recordActivity: () => {
      const state = get()
      const today = new Date().toISOString().split('T')[0]
      if (state.lastActiveDate === today) return // already recorded today

      let newStreak = state.streakDays
      if (state.lastActiveDate) {
        const lastDate = new Date(state.lastActiveDate)
        const diffDays = Math.round(
          (new Date(today).getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
        )
        if (diffDays === 1) {
          newStreak += 1
        } else if (diffDays > 1) {
          newStreak = 1
        }
      } else {
        newStreak = 1
      }

      set({ streakDays: newStreak, lastActiveDate: today })
      persist(state.xp, newStreak, today)
    },

    resetGamification: () => {
      const defaultXp = 0
      const info = getLevelInfo(defaultXp)
      set({
        xp: defaultXp,
        streakDays: 1,
        lastActiveDate: new Date().toISOString().split('T')[0],
        ...info,
        recentEarnedXp: null,
      })
      persist(defaultXp, 1, new Date().toISOString().split('T')[0])
    },
  }
})
