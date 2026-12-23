import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, type SubscriptionStatus } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { Avatar } from '@/components/avatars'
import { DarkStage } from '@/components/stage/DarkStage'
import { GhostButton, MainButton } from '@/components/ui/MainButton'

export const SubscriptionRequired = () => {
  const navigate = useNavigate()
  const { logout, notMe, hasAccountSession, profileToken, user } = useAuthStore()
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null)

  // The parent may pay while this screen is open. Read the status when it opens and when the
  // child comes back to the app, at most once every 30 seconds. Never starts a payment check.
  const [open, setOpen] = useState(false)
  const lastCheck = useRef(0)
  useEffect(() => {
    if (!profileToken && !hasAccountSession) return
    let active = true
    const check = async () => {
      if (document.visibilityState === 'hidden' || Date.now() - lastCheck.current < 30_000) return
      lastCheck.current = Date.now()
      try {
        if (profileToken) {
          const { subscription: current, access } = await api.payments.getSubscription()
          if (!active) return
          setSubscription(current)
          setOpen(Boolean(access?.allowed))
        } else {
          const { access } = await api.profiles.getProfiles()
          if (active) setOpen(Boolean(access?.allowed))
        }
      } catch (error) {
        console.error('Unable to load subscription status:', error)
      }
    }
    lastCheck.current = 0
    void check()
    window.addEventListener('focus', check)
    document.addEventListener('visibilitychange', check)
    return () => {
      active = false
      window.removeEventListener('focus', check)
      document.removeEventListener('visibilitychange', check)
    }
  }, [profileToken, hasAccountSession])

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
        open ? (
          <MainButton onClick={() => navigate(profileToken ? '/learner' : '/profiles', { replace: true })}>
            Back to my lessons
          </MainButton>
        ) : (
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
        )
      }
    >
      <div className="gs-big">
        <Avatar id={user?.avatar} name={user?.name} size={120} />
      </div>
      <h1 className="gs-h">{open ? 'Your lessons are back' : 'Your lessons are paused'}</h1>
      <p className="gs-p">{open ? 'Carry on where you stopped.' : 'Ask your parent to renew the plan.'}</p>
      {!open && subscription && (
        <p className="gs-note">
          {subscription.plan?.name || (subscription.is_trial ? 'Free trial' : 'Family subscription')} · {subscription.status} · ended{' '}
          {new Date(subscription.ends_at).toLocaleDateString('en-KE')}
        </p>
      )}
    </DarkStage>
  )
}

export default SubscriptionRequired
