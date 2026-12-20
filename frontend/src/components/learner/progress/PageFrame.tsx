import type { ReactNode } from 'react'
import { LearnerPage } from '@/components/layout/LearnerPage'
import { useAuthStore } from '@/store/useAuthStore'
import '@/styles/learner-states.css'
import '@/styles/learner-progress-dark.css'

/**
 * Progress and Recommendations are opened inside two frames: the learner frame
 * (the page sits on a white sheet that LearnerPage draws) and the parent frame
 * (its own sheet, so the page only adds padding). Both frames draw the page title.
 */
export const PageFrame = ({ children }: { children: ReactNode }) => {
  const isParent = useAuthStore((s) => s.user?.role) === 'parent'
  if (isParent) {
    return (
      <div className="ls-pad">
        <div className="ls ls-dark">{children}</div>
      </div>
    )
  }
  return (
    <LearnerPage>
      <div className="ls ls-dark">{children}</div>
    </LearnerPage>
  )
}
