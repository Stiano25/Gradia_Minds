import { create } from 'zustand'
import { api } from '@/lib/api'

export interface RewardsSummary {
  totalStars: number
  weekLessons: number
  weeklyGoal: number
}

interface RewardsState extends RewardsSummary {
  loaded: boolean
  load: () => Promise<void>
  set: (summary: Partial<RewardsSummary>) => void
}

/** Stars and the weekly goal. The server owns the numbers; this store only mirrors them. */
export const useRewardsStore = create<RewardsState>((set) => ({
  totalStars: 0,
  weekLessons: 0,
  weeklyGoal: 10,
  loaded: false,
  load: async () => {
    try {
      const s = await api.learner.getRewards()
      set({ totalStars: s.totalStars, weekLessons: s.weekLessons, weeklyGoal: s.weeklyGoal, loaded: true })
    } catch {
      set({ loaded: true })
    }
  },
  set: (summary) => set(summary),
}))
