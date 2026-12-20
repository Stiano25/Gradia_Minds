import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { SubscriptionBanner } from '@/components/parent/SubscriptionBanner'
import '@/styles/parent-home.css'
import { isSampleMode, loadChildHome, loadFamily, type ChildHome } from './parentHomeData'

/** Dark ink stage used by every parent screen in the redesign. Renders the plan banner on top. */
export const Stage = ({ children, wide }: { children: ReactNode; wide?: boolean }) => {
  const sample = isSampleMode(useLocation().search)
  const { logout } = useAuthStore()
  const navigate = useNavigate()
  return (
    <div className="ph-stage">
      <SubscriptionBanner />
      <div className={wide ? 'ph-report-col' : 'ph-col'}>
        <div className="ph-logout-row ph-noprint">
          <button type="button" className="ph-logout" onClick={() => { logout(); navigate('/login') }}>Log out</button>
        </div>
        {sample && <span className="ph-sample ph-noprint">Sample data (dev preview)</span>}
        {children}
      </div>
    </div>
  )
}

/** The one main button, fixed at the bottom. `to` makes it a link. */
export const Dock = ({
  label, to, onClick, disabled, arrow = true, ghost,
}: {
  label: string
  to?: string
  onClick?: () => void
  disabled?: boolean
  arrow?: boolean
  ghost?: ReactNode
}) => {
  const inner = (
    <>
      <span className="ph-main-text">{label}</span>
      {arrow && !disabled && <span className="ph-chip" aria-hidden="true"><ArrowRight size={18} strokeWidth={2.5} /></span>}
    </>
  )
  return (
    <div className="ph-dock">
      <div className="ph-dock-in">
        {to ? (
          <Link to={to} className="ph-main">{inner}</Link>
        ) : (
          <button type="button" className="ph-main" onClick={onClick} disabled={disabled}>{inner}</button>
        )}
        {ghost}
      </div>
    </div>
  )
}

export const BackLink = ({ to, label }: { to: string; label: string }) => (
  <Link to={to} className="ph-back" aria-label={label}><ArrowLeft size={24} aria-hidden="true" /></Link>
)

export const Skeleton = () => (
  <div aria-busy="true" aria-live="polite" style={{ paddingTop: 48 }}>
    <div className="ph-skel" style={{ width: '70%', height: 28 }} />
    <div className="ph-skel" style={{ width: '85%' }} />
    <div className="ph-skel" style={{ width: '100%', height: 140, borderRadius: 26, marginTop: 32 }} />
  </div>
)

/** Page did not load: what happened and one button that fixes it. Errors stay red (Stiano, 20 Dec). */
export const LoadError = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <>
    <div className="ph-center" role="alert">
      <p className="ph-h ph-error">{message}</p>
    </div>
    <Dock label="Try again" onClick={onRetry} arrow={false} />
  </>
)

type ChildState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'missing' }
  | { status: 'ready'; home: ChildHome }

/** Loads one child's home data by id (cached for a minute). Used by the subject, walk-through and report screens. */
export const useChildHome = (childId: string | undefined): [ChildState, () => void] => {
  const sample = isSampleMode(useLocation().search)
  const [state, setState] = useState<ChildState>({ status: 'loading' })
  const [tick, setTick] = useState(0)
  const retry = useCallback(() => setTick((value) => value + 1), [])

  useEffect(() => {
    let active = true
    setState({ status: 'loading' })
    loadFamily(sample, tick > 0)
      .then(async (family) => {
        const child = family.children.find((item) => item.id === childId)
        if (!child) return active && setState({ status: 'missing' })
        const home = await loadChildHome(child, sample, tick > 0)
        if (active) setState(home.reportFailed ? { status: 'error' } : { status: 'ready', home })
      })
      .catch((error) => {
        console.error('Failed to load child data:', error)
        if (active) setState({ status: 'error' })
      })
    return () => { active = false }
  }, [childId, sample, tick])

  return [state, retry]
}
