import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, type SubscriptionStatus } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { Avatar } from '@/components/avatars'
import { DarkStage } from '@/components/stage/DarkStage'

export const SubscriptionRequired = () => {
  const navigate = useNavigate()
  const { logout, notMe, hasAccountSession, accountUser, profileToken, user } = useAuthStore()
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null)
  const isParentDevice = hasAccountSession && accountUser?.role !== 'learner'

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

  const renewAsParent = () => {
    notMe()
    navigate('/profiles', { replace: true, state: { openParentTo: '/parent/plans' } })
  }

  const backToProfiles = () => {
    notMe()
    navigate('/profiles', { replace: true })
  }

  const loginAsParent = () => {
    logout()
    navigate('/login/parent', { replace: true })
  }

  const backToLogin = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <DarkStage
      footer={
        isParentDevice ? (
          <>
            <button type="button" onClick={renewAsParent} className="gs-btn">
              Renew plan
            </button>
            <button type="button" onClick={backToProfiles} className="gs-ghost">
              Back to profiles
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={loginAsParent} className="gs-btn">
              Log in as parent
            </button>
            <button type="button" onClick={backToLogin} className="gs-ghost">
              Back to login
            </button>
          </>
        )
      }
    >
      <div className="gs-big">
        <Avatar id={isParentDevice ? accountUser?.avatar || user?.avatar : user?.avatar} name={isParentDevice ? accountUser?.name || user?.name : user?.name} size={120} />
      </div>
      <h1 className="gs-h">{isParentDevice ? 'Your family plan has ended' : 'Your lessons are paused'}</h1>
      <p className="gs-p">
        {isParentDevice
          ? 'Enter your Parent PIN to renew your plan and unlock lessons.'
          : 'Ask your parent to renew the plan.'}
      </p>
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
