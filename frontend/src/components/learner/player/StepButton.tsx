import type { ButtonHTMLAttributes } from 'react'

/** The one big button that moves a child to the next part of a lesson. */
export const StepButton = ({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    type="button"
    {...props}
    className={`inline-flex min-h-14 items-center justify-center rounded-full bg-gradia-deep px-8 font-heading text-lg font-bold text-white shadow-ev-sm hover:bg-[#4E3593] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gradia-yellow/60 ${className}`}
  />
)
