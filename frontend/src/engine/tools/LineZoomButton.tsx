import { forwardRef } from 'react'

/**
 * A magnifier the child taps to zoom the number line from the tens view into the last ten.
 * The drawing is in this file (no outside icon set). Shown by the number line tool; Show me taps it itself.
 */
export const MagnifierIcon = ({ size = 28 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    <circle cx="13" cy="13" r="8.5" fill="#D2F0DF" stroke="#05BE55" strokeWidth="3" />
    <path d="M9.5 11.5a4.5 4.5 0 0 1 3.5-3" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    <path d="M19.5 19.5 27 27" stroke="#05BE55" strokeWidth="4.5" strokeLinecap="round" />
    <path d="M13 9.5v7M9.5 13h7" stroke="#05BE55" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

export const LineZoomButton = forwardRef<HTMLButtonElement, { onClick: () => void; label?: string; disabled?: boolean }>(
  ({ onClick, label = 'Zoom in on the last ten', disabled = false }, ref) => (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="absolute right-2 top-2 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[var(--gradia-green)] bg-white shadow-md hover:bg-[var(--gradia-mint)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--gradia-deep)]/60"
    >
      <MagnifierIcon />
    </button>
  )
)
LineZoomButton.displayName = 'LineZoomButton'
