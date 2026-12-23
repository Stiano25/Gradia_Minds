import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type MouseEventHandler, type ReactNode, type Ref } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, Play } from 'lucide-react'
import './main-button.css'

/** Everything that changes how a main button looks. Layout (margins, grid place) stays with the screen. */
type Look = {
  /** The ink circle on the right. Only for actions that go forward; false for Save, Delete, Check, Back to ... */
  arrow?: boolean
  /** What sits in the circle. Start and play buttons use the triangle. */
  icon?: 'arrow' | 'play'
  /** yellow: removing things for good. outline: a second choice of the same size. */
  tone?: 'yellow' | 'outline'
  /** The compact one that sits inside a slim bar. */
  small?: boolean
}

type MainButtonProps = Look &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    /** Makes it a link. */
    to?: string
    children: ReactNode
  }

/** The one main button: full-width green pill, label left, ink circle right. Disabled: grey, centred, no circle. */
export const MainButton = forwardRef<HTMLButtonElement, MainButtonProps>(function MainButton(
  { to, arrow = true, icon = 'arrow', tone, small, className = '', disabled, children, type = 'button', ...rest },
  ref,
) {
  const chip = arrow && !disabled
  const cls = ['mb', chip ? '' : 'mb-plain', tone ? `mb-${tone}` : '', small ? 'mb-sm' : '', className].filter(Boolean).join(' ')
  const inner = (
    <>
      <span className="mb-label">{children}</span>
      {chip && (
        <span className="mb-chip" aria-hidden="true">
          {icon === 'play' ? <Play size={18} strokeWidth={2.6} fill="currentColor" /> : <ArrowRight size={20} strokeWidth={2.6} />}
        </span>
      )}
    </>
  )
  if (to !== undefined) {
    return (
      <Link ref={ref as unknown as Ref<HTMLAnchorElement>} to={to} className={cls} {...(rest as unknown as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {inner}
      </Link>
    )
  }
  return (
    <button ref={ref} type={type} className={cls} disabled={disabled} {...rest}>
      {inner}
    </button>
  )
})

type GhostProps = ButtonHTMLAttributes<HTMLButtonElement> & { to?: string; children: ReactNode }

/** The quiet second choice: words only. */
export const GhostButton = ({ to, className = '', children, type = 'button', onClick, ...rest }: GhostProps) =>
  to !== undefined ? (
    <Link to={to} className={`mb-ghost ${className}`} onClick={onClick as unknown as MouseEventHandler<HTMLAnchorElement>}>
      {children}
    </Link>
  ) : (
    <button type={type} className={`mb-ghost ${className}`} onClick={onClick} {...rest}>
      {children}
    </button>
  )

/** Page-header back: the chevron. `text` is only for places that say where it goes ("Not Amani?"). */
export const BackButton = ({
  to,
  onClick,
  label = 'Back',
  text,
  className = '',
}: {
  to?: string
  onClick?: () => void
  label?: string
  text?: ReactNode
  className?: string
}) => {
  const cls = `mb-back${text ? ' has-text' : ''} ${className}`
  const inner = (
    <>
      <ChevronLeft size={28} aria-hidden="true" />
      {text}
    </>
  )
  return to !== undefined ? (
    <Link to={to} className={cls} aria-label={text ? undefined : label}>
      {inner}
    </Link>
  ) : (
    <button type="button" className={cls} onClick={onClick} aria-label={text ? undefined : label}>
      {inner}
    </button>
  )
}
