import { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import type { Icon } from '@phosphor-icons/react'
import { motionTokens } from './primitives'

/** Soft icon-tile colours, cycled by card position so a grid is calm but not flat. */
const tileTones = [
  'bg-tint-sky text-deep-sky',
  'bg-tint-mint text-deep-mint',
  'bg-tint-sun text-deep-sun',
  'bg-tint-berry text-deep-berry',
]
export const tileTone = (i: number) => tileTones[i % tileTones.length]

/** Small square icon button for card actions (edit, delete). */
export const IconAction = ({
  icon: I,
  label,
  onClick,
  danger,
  disabled,
}: {
  icon: Icon
  label: string
  onClick: () => void
  danger?: boolean
  disabled?: boolean
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    aria-label={label}
    title={label}
    className={`press flex h-10 w-10 items-center justify-center rounded-xl disabled:opacity-50 ${
      danger
        ? 'bg-tint-coral text-deep-coral hover:bg-[#FFD9CE]'
        : 'bg-adm-surface text-brand-ink hover:bg-brand-purple-10 hover:text-brand-purple'
    }`}
  >
    <I size={18} aria-hidden />
  </button>
)

/**
 * Lift card for grids of items: staggered rise-in, hover lift with cursor glow, press sink.
 * Pass `onClick` to make the whole card a button (no `actions` then). Reduced motion turns the movement off.
 */
export const ItemCard = ({
  index = 0,
  icon: I,
  title,
  description,
  meta,
  pills,
  actions,
  trailing,
  onClick,
}: {
  index?: number
  icon: Icon
  title: string
  description?: string
  meta?: string
  pills?: ReactNode
  actions?: ReactNode
  trailing?: ReactNode
  onClick?: () => void
}) => {
  const reduce = useReducedMotion()
  const follow = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  const body = (
    <>
      <div className="mb-4 flex items-start justify-between gap-3">
        <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tileTone(index)}`}>
          <I size={24} weight="fill" aria-hidden />
        </span>
        {actions ? <div className="relative flex gap-2">{actions}</div> : trailing}
      </div>
      <h3 className="font-display text-[17px] font-semibold leading-snug">{title}</h3>
      {description && <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-adm-muted">{description}</p>}
      {pills && <div className="mt-3 flex flex-wrap gap-1.5">{pills}</div>}
      {meta && <p className="tnum mt-3 text-[13px] text-adm-muted">{meta}</p>}
    </>
  )
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        reduce
          ? { duration: 0 }
          : { duration: motionTokens.duration.event, ease: motionTokens.ease.enter, delay: Math.min(index, 12) * 0.035 }
      }
    >
      <motion.div
        onPointerMove={reduce ? undefined : follow}
        whileHover={reduce ? undefined : { y: -2 }}
        whileTap={reduce || !onClick ? undefined : { scale: 0.985 }}
        className="adm-lift h-full rounded-[18px] bg-white shadow-adm-card"
      >
        <span aria-hidden className="adm-glow-layer" />
        {onClick ? (
          <button type="button" onClick={onClick} className="relative block h-full w-full rounded-[inherit] p-5 text-left">
            {body}
          </button>
        ) : (
          <div className="relative h-full rounded-[inherit] p-5">{body}</div>
        )}
      </motion.div>
    </motion.div>
  )
}

/** Skeleton cards shown while a grid loads. */
export const CardGridSkeleton = ({ count = 8 }: { count?: number }) => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true" aria-label="Loading">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="rounded-[18px] bg-white p-5 shadow-adm-card">
        <div className="adm-skel mb-4 h-12 w-12 !rounded-2xl" />
        <div className="adm-skel mb-2 h-5 w-3/4" />
        <div className="adm-skel mb-1.5 h-4 w-full" />
        <div className="adm-skel h-4 w-2/3" />
      </div>
    ))}
  </div>
)

export const cardGridCls = 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
