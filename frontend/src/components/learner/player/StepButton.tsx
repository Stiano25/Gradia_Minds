import type { ButtonHTMLAttributes } from 'react'

/** The one big button that moves a child to the next part of a lesson. */
export const StepButton = ({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    type="button"
    {...props}
    className={`inline-flex min-h-14 items-center justify-center rounded-full bg-[var(--gradia-green)] px-8 font-encode text-lg font-bold text-[var(--gradia-ink)] shadow-ev-sm hover:bg-[#038A43] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--gradia-deep)]/60 ${className}`}
  />
)
