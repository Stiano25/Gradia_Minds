import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, LogIn } from 'lucide-react'
import { api, type SubscriptionStatus } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { GreenStage } from '@/components/learner/progress/GreenStage'

export const SubscriptionRequired = () => {
  const navigate = useNavigate()
  const { logout, notMe, hasAccountSession, profileToken } = useAuthStore()
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null)

  useEffect(() => {
    if (!profileToken) return
    let active = true
    api.payments.getSubscription()
      .then(({ subscription: current }) => {
        if (active) setSubscription(current)
      })
      .catch((error: unknown) => {
        console.error('Unable to load subscription status:', error)
      })
    return () => { active = false }
  }, [profileToken])

  const switchToParent = () => {
    if (hasAccountSession) {
      notMe()
      navigate('/profiles', { replace: true })
      return
    }
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <GreenStage>
      <h1>Ask your parent to renew</h1>
      <p>Your family plan has ended. A parent can sign in to choose a plan.</p>
      {subscription && (
        <div className="ls-stage-plan">
          <b>{subscription.plan?.name || (subscription.is_trial ? 'Free trial' : 'Family subscription')}</b>
          <span>{subscription.status}</span> · ended {new Date(subscription.ends_at).toLocaleDateString('en-KE')}
        </div>
      )}
      <div className="ls-stage-acts">
        <button type="button" onClick={switchToParent} className="ls-yb">
          <LogIn strokeWidth={2.25} aria-hidden />
          {hasAccountSession ? 'Back to profiles' : 'Switch to parent'}
        </button>
        {!hasAccountSession && (
          <button type="button" onClick={() => navigate('/login', { replace: true })} className="ls-ob">
            <ArrowLeft strokeWidth={2.25} aria-hidden />
            Back to login
          </button>
        )}
      </div>
    </GreenStage>
  )
}

export default SubscriptionRequired
