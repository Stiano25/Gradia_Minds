import { forwardRef } from 'react'

/** A simple hand (fingertip at 14,4), drawn here so it needs no icon pack. Absolutely positioned inside a relative stage; move it with GSAP (see carryHand). */
export const GuideHand = forwardRef<HTMLDivElement>(function GuideHand(_, ref) {
  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute left-0 top-0 z-20" style={{ opacity: 0, width: 40, height: 46 }}>
      <svg viewBox="0 0 40 46" width="40" height="46" style={{ filter: 'drop-shadow(0 2px 2px rgba(30,27,46,0.35))' }}>
        <g fill="#FFD9B8" stroke="#14111F" strokeWidth="2" strokeLinejoin="round">
          <rect x="31" y="22" width="7" height="14" rx="3.5" />
          <rect x="24" y="18" width="8" height="18" rx="4" />
          <rect x="17" y="16" width="8" height="20" rx="4" />
          <rect x="7" y="22" width="30" height="21" rx="9" />
          <rect x="10" y="3" width="8" height="26" rx="4" />
        </g>
      </svg>
    </div>
  )
})

/** Dashed glowing outline marking where the next thing goes. Pixel box inside a relative stage. */
export const GuideOutline = ({ x, y, w, h, radius = 12 }: { x: number; y: number; w: number; h: number; radius?: number }) => (
  <div
    aria-hidden
    className="pointer-events-none absolute z-10 border-[3px] border-dashed border-gradia-yellow motion-safe:animate-pulse"
    style={{ left: x - 2, top: y - 2, width: w + 4, height: h + 4, borderRadius: radius, boxShadow: '0 0 14px 3px rgba(245,165,36,0.6), inset 0 0 8px rgba(245,165,36,0.35)' }}
  />
)
