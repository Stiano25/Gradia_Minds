import { useNavigate } from 'react-router-dom'
import { PageMeta } from '@/components/seo/PageMeta'
import { SEO_ROUTES } from '@/lib/seoConfig'
import { useAuthStore } from '@/store/useAuthStore'
import { DarkStage } from '@/components/stage/DarkStage'
import { GhostButton, MainButton } from '@/components/ui/MainButton'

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
          <PageMeta {...SEO_ROUTES.notFound} />
          <MainButton className="gs-btn" to={dashboardPath}>
            {isAuthenticated ? 'Go to dashboard' : 'Go home'}
          </MainButton>
          <GhostButton onClick={() => navigate(-1)} className="gs-ghost">
            Back
          </GhostButton>
        </>
      }
    >
      <span className="gs-tag">404</span>
      <h1 className="gs-h">We can't find that page</h1>
      <p className="gs-p">The link may have moved. Let us take you somewhere safe.</p>
    </DarkStage>
  )
}
