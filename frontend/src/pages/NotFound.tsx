import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { GreenStage } from '@/components/learner/progress/GreenStage'

export const NotFound = () => {
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuthStore()

  const dashboardPath = isAuthenticated
    ? user?.role === 'admin'
      ? '/admin'
      : '/learner'
    : '/'

  return (
    <GreenStage>
      <span className="ls-stage-tag">404</span>
      <h1>We cannot find that page</h1>
      <p>The link may have moved. Let us take you somewhere safe.</p>
      <div className="ls-stage-acts">
        <Link to={dashboardPath} className="ls-yb">
          {isAuthenticated ? 'Go to dashboard' : 'Go home'}
          <ArrowRight strokeWidth={2.25} aria-hidden />
        </Link>
        <button type="button" onClick={() => navigate(-1)} className="ls-ob">
          <ArrowLeft strokeWidth={2.25} aria-hidden />
          Back
        </button>
      </div>
    </GreenStage>
  )
}
