import type { ReactNode } from 'react'

type LearnerPageProps = {
  children: ReactNode
  /** Kept for existing callers; learner pages are full width, so both variants are the same. */
  width?: 'default' | 'wide'
  className?: string
  /** The home page: no white sheet, its cards float over the tall band's bottom edge. */
  home?: boolean
}

/**
 * The single page frame for every learner screen.
 *
 * It lives inside the learner frame (see LearnerFrame): a white content area with
 * rounded top corners that slides over the bottom edge of the green band. On the
 * home page (`home`) it is see-through and the cards overlap the band instead.
 */
export const LearnerPage = ({ children, className = '', home = false }: LearnerPageProps) =>
  home ? (
    <div className={`lh-page lh-page-home text-ev-ink ${className}`.trim()}>{children}</div>
  ) : (
    <div className="lh-page lh-page-sub text-ev-ink">
      <div className={`w-full px-3 py-3 sm:px-6 sm:py-6 lg:px-10 print:p-0 ${className}`.trim()}>{children}</div>
    </div>
  )
