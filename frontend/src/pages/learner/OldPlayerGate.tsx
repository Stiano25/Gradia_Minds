import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { isGrade7to9 } from '@/lib/complexityBands'
import { DatabaseLessonPlayer } from './DatabaseLessonPlayer'

/**
 * Gate for the old `/learner/lessons/:id` quiz player. Grades 7-9 learn through
 * our player at `/learner/player/:nodeId`, so they are redirected to the node
 * catalog instead of rendering the old player. Every other grade is unchanged.
 */
export const OldPlayerGate = () => {
  const grade = useAuthStore((s) => s.user?.grade)
  if (isGrade7to9(grade)) return <Navigate to="/learner/lessons" replace />
  return <DatabaseLessonPlayer />
}
