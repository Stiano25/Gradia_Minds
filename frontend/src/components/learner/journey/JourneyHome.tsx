import { useAuthStore } from '@/store/useAuthStore'
import { useLearnerPathMap } from '@/hooks/useLearnerPathMap'
import { parseGradeNumber } from '@/lib/complexityBands'
import { JourneyError, JourneySkeleton } from './JourneyStates'
import { PathBoard, PathRail } from './PathBoard'
import { SectionCelebrationModal } from './SectionCelebration'

/** Home, Grades 1 to 3: the "My path" board and the right rail under the banner. */
export const JourneyHome = () => {
  const grade = parseGradeNumber(useAuthStore((s) => s.user)?.grade)
  const { data, loading, error, outOfScope, refetch } = useLearnerPathMap()

  if (outOfScope) return null
  if (loading && !data) return <JourneySkeleton variant="board" />
  if (error || !data) return <JourneyError onRetry={refetch} />
  if (data.sections.length === 0) return null

  return (
    <div className="grid min-w-0 grid-cols-1 gap-3 sm:gap-[calc(16_*_var(--ev-s))] lg:grid-cols-[minmax(0,1fr)_340px]">
      <PathBoard map={data} younger={grade <= 2} />
      <PathRail map={data} />
      <SectionCelebrationModal sections={data.sections} />
    </div>
  )
}
