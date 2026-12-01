import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { isGrade7to9 } from '@/lib/complexityBands'
import { LearnPath } from './LearnPath'

/**
 * Gate for the old `/learner/learn` step path. Grades 7-9 use the node Learn
 * area (`/learner/lessons`), so they are redirected there instead of opening the
 * step player. Every other grade is unchanged.
 */
export const LearnPathGate = () => {
  const grade = useAuthStore((s) => s.user?.grade)
  if (isGrade7to9(grade)) return <Navigate to="/learner/lessons" replace />
  return <LearnPath />
}
