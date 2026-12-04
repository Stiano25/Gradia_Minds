import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BigWinStage } from '@/components/learner/celebrations/Celebrations'
import { hasCelebratedUnit, markUnitCelebrated } from '@/lib/learnerPathChrome'
import { earnedUnitBadges, type PathSubject } from '@/hooks/useLearnerPath'

type PendingBadge = {
  key: string
  unitName: string
  strandName: string
  subjectName: string
}

export const UnitCompleteCelebration = ({ subjects }: { subjects: PathSubject[] }) => {
  const pending = useMemo(
    () => earnedUnitBadges(subjects).filter((badge) => !hasCelebratedUnit(badge.key)),
    [subjects]
  )
  const [queue, setQueue] = useState<PendingBadge[]>([])
  const navigate = useNavigate()

  useEffect(() => {
    setQueue(pending)
  }, [pending])

  const current = queue[0] || null
  if (!current) return null

  const dismiss = () => {
    markUnitCelebrated(current.key)
    setQueue((rows) => rows.slice(1))
  }

  return (
    <BigWinStage
      kind="badge"
      detail={`${current.unitName}: ${current.subjectName}, ${current.strandName}`}
      primaryLabel="See my badges"
      onPrimary={() => {
        dismiss()
        navigate('/learner/badges')
      }}
      secondaryLabel="Keep going"
      onSecondary={dismiss}
    />
  )
}
