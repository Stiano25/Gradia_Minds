import { useEffect, type MutableRefObject, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'
import { useAuthStore } from '@/store/useAuthStore'
import '@/styles/login-flow.css'
import { BackButton } from '@/components/ui/MainButton'

/** Phone-width column used by every login screen (centred on wide screens). */
export const LgPhone = ({ children }: { children: ReactNode }) => (
  <div className="lg-root">
    <main className="lg-ph">{children}</main>
  </div>
)

export const LgBrand = () => (
  <div className="lg-brand">
    <Logo variant="horizontal" tone="light" />
  </div>
)

export const LgBack = ({ label = 'Back', onClick }: { label?: string; onClick: () => void }) => (
  <BackButton className="lg-back" onClick={onClick} text={label === 'Back' ? undefined : label} />
)

/**
 * A signed-in learner goes to their home; a remembered parent (account token) goes straight to
 * /profiles (admin to /admin). Returns true while a redirect is pending so the page can render nothing.
 */
export const useSignedInRedirect = (holding?: MutableRefObject<boolean>) => {
  const { isAuthenticated, user, hasAccountSession, accountUser, initializeAuth } = useAuthStore()
  const navigate = useNavigate()

  useEffect(() => {
    initializeAuth()
  }, [initializeAuth])

  const paused = Boolean(holding?.current)
  const learnerIn = isAuthenticated && user
  const parentIn = hasAccountSession && accountUser

  useEffect(() => {
    if (holding?.current) return
    if (learnerIn && user) {
      navigate(user.role === 'admin' ? '/admin' : user.role === 'parent' ? '/parent' : '/learner', { replace: true })
    } else if (parentIn && accountUser) {
      navigate(accountUser.role === 'admin' ? '/admin' : '/profiles', { replace: true })
    }
  }, [learnerIn, parentIn, user, accountUser, navigate, holding])

  return !paused && Boolean(learnerIn || parentIn)
}
