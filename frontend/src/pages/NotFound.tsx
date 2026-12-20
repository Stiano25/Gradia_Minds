import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { DarkStage } from '@/components/stage/DarkStage'

export const NotFound = () => {
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuthStore()

  const dashboardPath = isAuthenticated
    ? user?.role === 'admin'
      ? '/admin'
      : '/learner'
    : '/'

  return (
    <DarkStage
      footer={
        <>
          <Link to={dashboardPath} className="gs-btn">
            {isAuthenticated ? 'Go to dashboard' : 'Go home'}
            <span className="gs-chip">
              <ArrowRight strokeWidth={2.5} aria-hidden />
            </span>
          </Link>
          <button type="button" onClick={() => navigate(-1)} className="gs-ghost">
            Back
          </button>
        </>
      }
    >
      <span className="gs-tag">404</span>
      <h1 className="gs-h">We can't find that page</h1>
      <p className="gs-p">The link may have moved. Let us take you somewhere safe.</p>
    </DarkStage>
  )
}
