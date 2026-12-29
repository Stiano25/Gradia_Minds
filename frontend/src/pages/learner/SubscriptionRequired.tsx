import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, type SubscriptionStatus } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { Avatar } from '@/components/avatars'
import { DarkStage } from '@/components/stage/DarkStage'
import { GhostButton, MainButton } from '@/components/ui/MainButton'

export const SubscriptionRequired = () => {
  const navigate = useNavigate()
  const { logout, notMe, hasAccountSession, accountUser, profileToken, user } = useAuthStore()
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null)
  const isParentDevice = hasAccountSession && accountUser?.role !== 'learner'
  // A parent's phone goes straight to the plans, so the page waits for the status before showing.
  const autoRenew = isParentDevice && accountUser?.role !== 'admin'
  const [checked, setChecked] = useState(false)
  const endedTrial = useRef(false)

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
        let allowed: boolean | undefined
        if (profileToken) {
          const { subscription: current, access } = await api.payments.getSubscription()
          if (!active) return
          setSubscription(current)
          setOpen(Boolean(access?.allowed))
          allowed = access?.allowed
          endedTrial.current = Boolean(current?.is_trial)
        } else {
          const { access } = await api.profiles.getProfiles()
          if (!active) return
          setOpen(Boolean(access?.allowed))
          allowed = access?.allowed
          endedTrial.current = Boolean(access?.subscription?.is_trial)
        }
        if (autoRenew && allowed === false) {
          renewAsParent()
          return
        }
      } catch (error) {
        console.error('Unable to load subscription status:', error)
      }
      if (active) setChecked(true)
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

  // Carried to the parent PIN screen, which says what has ended
  const plansTarget = () => ({ openParentTo: '/parent/plans', ended: endedTrial.current ? 'trial' : 'plan' })

  const renewAsParent = () => {
    notMe()
    navigate('/profiles', { replace: true, state: plansTarget() })
  }

  const backToProfiles = () => {
    notMe()
    navigate('/profiles', { replace: true })
  }

  const loginAsParent = () => {
    logout()
    navigate('/login/parent', { replace: true, state: plansTarget() })
  }

  const backToLogin = () => {
    logout()
    navigate('/login', { replace: true })
  }

  if (autoRenew && !checked) return <DarkStage>{null}</DarkStage>

  return (
    <DarkStage
      footer={
        open ? (
          <MainButton onClick={() => navigate(profileToken ? '/learner' : '/profiles', { replace: true })}>
            Back to my lessons
          </MainButton>
        ) : isParentDevice ? (
          <>
            <MainButton onClick={renewAsParent}>Renew plan</MainButton>
            <GhostButton onClick={backToProfiles} className="gs-ghost">
              Back to profiles
            </GhostButton>
          </>
        ) : (
          <>
            <MainButton onClick={loginAsParent}>Log in as parent</MainButton>
            <GhostButton onClick={backToLogin} className="gs-ghost">
              Back to login
            </GhostButton>
          </>
        )
      }
    >
      <div className="gs-big">
        <Avatar id={isParentDevice ? accountUser?.avatar || user?.avatar : user?.avatar} name={isParentDevice ? accountUser?.name || user?.name : user?.name} size={120} />
      </div>
      <h1 className="gs-h">
        {open ? 'Your lessons are back' : isParentDevice ? 'Your family plan has ended' : 'Your lessons are paused'}
      </h1>
      <p className="gs-p">
        {open
          ? 'Carry on where you stopped.'
          : isParentDevice
            ? 'Enter your Parent PIN to renew your plan and unlock lessons.'
            : 'Ask your parent to renew the plan.'}
      </p>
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
