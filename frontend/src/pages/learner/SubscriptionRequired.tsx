import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, type SubscriptionStatus } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { Avatar } from '@/components/avatars'
import { DarkStage } from '@/components/stage/DarkStage'
import { GhostButton } from '@/components/ui/MainButton'

export const SubscriptionRequired = () => {
  const navigate = useNavigate()
  const { logout, notMe, hasAccountSession, profileToken, user } = useAuthStore()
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
    <DarkStage
      footer={
        <>
          <GhostButton onClick={switchToParent} className="gs-ghost">
            {hasAccountSession ? 'Back to profiles' : 'Switch to parent'}
          </GhostButton>
          {!hasAccountSession && (
            <GhostButton onClick={() => navigate('/login', { replace: true })} className="gs-ghost">
              Back to login
            </GhostButton>
          )}
        </>
      }
    >
      <div className="gs-big">
        <Avatar id={user?.avatar} name={user?.name} size={120} />
      </div>
      <h1 className="gs-h">Your lessons are paused</h1>
      <p className="gs-p">Ask your parent to renew the plan.</p>
      {subscription && (
        <p className="gs-note">
          {subscription.plan?.name || (subscription.is_trial ? 'Free trial' : 'Family subscription')} · {subscription.status} · ended{' '}
          {new Date(subscription.ends_at).toLocaleDateString('en-KE')}
        </p>
      )}
    </DarkStage>
  )
}

export default SubscriptionRequired
