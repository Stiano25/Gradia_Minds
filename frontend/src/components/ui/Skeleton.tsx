import type { HTMLAttributes } from 'react'
import '@/styles/learner-states.css'

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  className?: string
  variant?: 'text' | 'circular' | 'rounded' | 'card'
}

/** Loading shapes: a calm, slow pulse in pale green-grey. No sweep, no spinner. */
export const Skeleton = ({ className = '', variant = 'rounded', ...props }: SkeletonProps) => {
  const variantStyles = {
    text: 'h-4 w-full rounded-md',
    circular: 'rounded-full aspect-square',
    rounded: 'rounded-2xl',
    card: 'rounded-[22px]',
  }

  return <div aria-hidden="true" className={`ls-sk ${variantStyles[variant]} ${className}`} {...props} />
}

/**
 * Pre-styled Card Skeleton matching the Gradia Minds card layout
 */
export const CardSkeleton = ({ count = 1 }: { count?: number }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="ls-sk-card" aria-hidden="true">
          <div className="flex items-start gap-3">
            <div className="ls-sk w-12 h-12 rounded-2xl shrink-0" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="ls-sk h-5 rounded-md w-3/4" />
              <div className="ls-sk h-3.5 rounded-md w-1/2" />
            </div>
          </div>
          <div className="space-y-2 pt-1">
            <div className="ls-sk h-3.5 rounded-md w-full" />
            <div className="ls-sk h-3.5 rounded-md w-5/6" />
          </div>
          <div className="flex items-center justify-between pt-3 mt-auto">
            <div className="ls-sk h-6 w-20 rounded-full" />
            <div className="flex items-center gap-2">
              <div className="ls-sk h-8 w-8 rounded-xl" />
              <div className="ls-sk h-8 w-8 rounded-xl" />
            </div>
          </div>
        </div>
      ))}
    </>
  )
}

/**
 * Pre-styled Stat Skeleton matching the summary stats
 */
export const StatCardSkeleton = ({ count = 4 }: { count?: number }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="ls-sk-card row" aria-hidden="true">
          <div className="ls-sk w-12 h-12 rounded-2xl shrink-0" />
          <div className="space-y-2 flex-1">
            <div className="ls-sk h-3.5 rounded w-16" />
            <div className="ls-sk h-6 rounded w-12" />
          </div>
        </div>
      ))}
    </div>
  )
}

/**
 * Pre-styled Table Row Skeleton for tabular lists
 */
export const TableRowSkeleton = ({ rows = 5 }: { rows?: number }) => {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="ls-sk-card row tight" aria-hidden="true">
          <div className="flex items-center gap-3 flex-1">
            <div className="ls-sk w-9 h-9 rounded-xl shrink-0" />
            <div className="space-y-1.5 flex-1">
              <div className="ls-sk h-4 rounded w-1/3" />
              <div className="ls-sk h-3 rounded w-1/4" />
            </div>
          </div>
          <div className="ls-sk h-6 w-20 rounded-full shrink-0" />
          <div className="ls-sk h-8 w-16 rounded-xl shrink-0" />
        </div>
      ))}
    </div>
  )
}
