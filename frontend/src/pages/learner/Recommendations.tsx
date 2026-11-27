import { StaggeredEntry } from '@/components/animations/StaggeredEntry'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { usesQuestNavigation } from '@/lib/complexityBands'

export const LearnerRecommendations = () => {
  const questNav = usesQuestNavigation(useAuthStore((s) => s.user)?.grade)

  if (questNav) {
    return <Navigate to="/learner" replace />
  }

  return (
    <StaggeredEntry>
      <div className="section-spacing">
        <h1 className="text-4xl font-bold tracking-tight text-ev-ink mb-4">AI Recommendations</h1>
        <p className="text-lg text-gray-600 mb-section">
          Personalized lesson recommendations based on your learning progress
        </p>

        <div className="space-y-6">
          <p className="text-gray-600">No recommendations available at the moment. Check back later!</p>
        </div>
      </div>
    </StaggeredEntry>
  )
}
