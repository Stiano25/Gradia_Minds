import type { HTMLAttributes } from 'react'

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  className?: string
  variant?: 'text' | 'circular' | 'rounded' | 'card'
}

export const Skeleton = ({ className = '', variant = 'rounded', ...props }: SkeletonProps) => {
  const variantStyles = {
    text: 'h-4 w-full rounded-md',
    circular: 'rounded-full aspect-square',
    rounded: 'rounded-2xl',
    card: 'rounded-[24px] border-2 border-slate-100',
  }

  return (
    <div
      className={`animate-pulse bg-slate-200/80 ${variantStyles[variant]} ${className}`}
      {...props}
    />
  )
}

/**
 * Pre-styled Card Skeleton matching the Gradia Minds bento card layout
 */
export const CardSkeleton = ({ count = 1 }: { count?: number }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white/80 backdrop-blur-md rounded-[24px] border-2 border-slate-200 p-5 shadow-xs flex flex-col gap-4 animate-pulse"
        >
          {/* Card Header: Icon + Title */}
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-200 shrink-0" />
            <div className="flex-1 space-y-2 pt-1">
              <div className="h-5 bg-slate-200 rounded-md w-3/4" />
              <div className="h-3.5 bg-slate-200/70 rounded-md w-1/2" />
            </div>
          </div>

          {/* Body Lines */}
          <div className="space-y-2 pt-1">
            <div className="h-3.5 bg-slate-200/60 rounded-md w-full" />
            <div className="h-3.5 bg-slate-200/60 rounded-md w-5/6" />
          </div>

          {/* Card Footer: Badges & Buttons */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100 mt-auto">
            <div className="h-6 w-20 bg-slate-200 rounded-full" />
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 bg-slate-200 rounded-xl" />
              <div className="h-8 w-8 bg-slate-200 rounded-xl" />
            </div>
          </div>
        </div>
      ))}
    </>
  )
}

/**
 * Pre-styled Stat Skeleton matching the Gradia Minds dashboard summary stats
 */
export const StatCardSkeleton = ({ count = 4 }: { count?: number }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white/80 backdrop-blur-md rounded-[20px] border-2 border-slate-200 p-4 sm:p-5 flex items-center gap-3.5 animate-pulse shadow-xs"
        >
          <div className="w-12 h-12 rounded-2xl bg-slate-200 shrink-0" />
          <div className="space-y-2 flex-1">
            <div className="h-3.5 bg-slate-200 rounded w-16" />
            <div className="h-6 bg-slate-200 rounded w-12" />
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
        <div
          key={idx}
          className="bg-white/70 rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-4 animate-pulse"
        >
          <div className="flex items-center gap-3 flex-1">
            <div className="w-9 h-9 rounded-xl bg-slate-200 shrink-0" />
            <div className="space-y-1.5 flex-1">
              <div className="h-4 bg-slate-200 rounded w-1/3" />
              <div className="h-3 bg-slate-200/60 rounded w-1/4" />
            </div>
          </div>
          <div className="h-6 w-20 bg-slate-200 rounded-full shrink-0" />
          <div className="h-8 w-16 bg-slate-200 rounded-xl shrink-0" />
        </div>
      ))}
    </div>
  )
}
