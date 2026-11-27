import { useEffect } from 'react'
import { Star } from '@phosphor-icons/react'
import { useRewardsStore } from '@/store/useRewardsStore'

/** Header chip for children: stars so far, and lessons done toward this week's goal. */
export const RewardsChip = () => {
  const { totalStars, weekLessons, weeklyGoal, loaded, load } = useRewardsStore()
  useEffect(() => {
    if (!loaded) void load()
  }, [loaded, load])
  const done = Math.min(weekLessons, weeklyGoal)
  return (
    <div
      className="flex items-center gap-3 rounded-full border-2 border-gradia-yellow bg-gradia-yellow/10 px-3 py-1.5 font-outfit text-sm font-bold text-brand-ink"
      aria-label={`${totalStars} stars. ${done} of ${weeklyGoal} lessons this week.`}
    >
      <span className="flex items-center gap-1">
        <Star className="h-4 w-4 text-gradia-yellow" weight="fill" aria-hidden />
        {totalStars}
      </span>
      <span className="hidden sm:inline text-brand-ink/70">
        {done}/{weeklyGoal} this week
      </span>
    </div>
  )
}
