import type { ReactNode } from 'react'

type LearnerPageProps = {
  children: ReactNode
  /** Kept for existing callers; learner pages are now full-bleed, so both variants are full width. */
  width?: 'default' | 'wide'
  className?: string
}

/**
 * The single page frame for every learner screen.
 *
 * It lives inside the learner frame's scrolling main area (see Shell), so it
 * is full-bleed: no max-width, just page padding. Nothing here draws a border.
 */
export const LearnerPage = ({ children, className = '' }: LearnerPageProps) => (
  <div className="min-h-full bg-[#F8F7F7] text-ev-ink">
    <div className={`w-full px-3 py-3 sm:px-6 sm:py-6 lg:px-10 print:p-0 ${className}`.trim()}>
      {children}
    </div>
  </div>
)
