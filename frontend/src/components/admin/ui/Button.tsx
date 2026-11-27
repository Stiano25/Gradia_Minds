import { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { CircleNotch, type Icon } from '@phosphor-icons/react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'sun'
type Size = 'sm' | 'md'

const variants: Record<Variant, string> = {
  primary:
    'bg-gradia-deep text-white shadow-[var(--adm-shadow-btn)] hover:bg-[#026B34] disabled:bg-gradia-green/30 disabled:shadow-none',
  /** The most clickable thing on a page: sun with ink text (8.2:1). */
  sun: 'bg-gradia-yellow text-brand-ink shadow-[var(--adm-shadow-btn-sun)] hover:bg-[#FFB43A] disabled:opacity-50 disabled:shadow-none',
  secondary:
    'bg-white text-brand-ink shadow-adm-card hover:bg-gradia-mint disabled:text-adm-muted',
  ghost: 'text-brand-ink hover:bg-gradia-mint disabled:text-adm-muted',
  danger: 'bg-gradia-error text-white shadow-[var(--adm-shadow-btn)] hover:bg-gradia-error-text disabled:opacity-50 disabled:shadow-none',
}
const sizes: Record<Size, string> = {
  sm: 'h-8 px-3 text-[13px] gap-1.5',
  md: 'h-10 px-4 text-[14px] gap-2',
}

export const buttonClass = (variant: Variant = 'primary', size: Size = 'md', extra = '') =>
  `inline-flex shrink-0 items-center justify-center rounded-xl font-medium whitespace-nowrap press disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${extra}`

type Common = { variant?: Variant; size?: Size; icon?: Icon; loading?: boolean; children?: ReactNode }

export const Button = ({
  variant,
  size,
  icon: I,
  loading,
  children,
  className = '',
  disabled,
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    type="button"
    {...rest}
    disabled={disabled || loading}
    className={buttonClass(variant, size, className)}
  >
    {loading ? <CircleNotch size={16} className="animate-spin" aria-hidden /> : I && <I size={size === 'sm' ? 16 : 18} aria-hidden />}
    {children}
  </button>
)

export const LinkButton = ({
  variant,
  size,
  icon: I,
  children,
  className = '',
  ...rest
}: Common & LinkProps) => (
  <Link {...rest} className={buttonClass(variant, size, className)}>
    {I && <I size={size === 'sm' ? 16 : 18} aria-hidden />}
    {children}
  </Link>
)
