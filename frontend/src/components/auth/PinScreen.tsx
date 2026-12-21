import type { ReactNode } from 'react'
import { Avatar } from '@/components/avatars'
import { LgBack } from '@/pages/landing/LoginParts'
import '@/styles/login-flow.css'

interface PinScreenProps {
  /** Heading that says whose PIN: "Amani's PIN", "Parent PIN", "Choose your PIN". */
  title: string
  lead?: string
  /** The avatar sits above the dots. Without an id (admin) the first letter of `name` is drawn. */
  avatarId?: string | null
  name?: string
  showInitial?: boolean
  backLabel?: string
  onBack?: () => void
  /** Optional thin progress bar (0 to 1) for multi-step flows. */
  progress?: number
  /** Dark stage look. On by default for every PIN screen. */
  dark?: boolean
  children: ReactNode
}

/** Full-page chrome for every PIN screen: back, avatar, heading, then the dots and keypad. */
export const PinScreen = ({ title, lead, avatarId, name, showInitial, backLabel = 'Back', onBack, progress, dark = true, children }: PinScreenProps) => (
  <div className={`lg-root${dark ? ' lg-dark' : ''}`}>
    <main className="lg-ph">
      {typeof progress === 'number' && (
        <div className="lg-prog" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
          <i style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
      )}
      {onBack && <LgBack label={backLabel} onClick={onBack} />}
      <div className="lg-who">
        <span className="lg-avtop" aria-hidden="true">
          {showInitial ? (
            <span className="lg-init">{(name || '?').trim().charAt(0).toUpperCase()}</span>
          ) : (
            <Avatar id={avatarId} name={name} size={72} />
          )}
        </span>
        <h1 className="lg-h1">{title}</h1>
        {lead && <p className="lg-sub">{lead}</p>}
      </div>
      {children}
    </main>
  </div>
)

export default PinScreen
