import type { SVGProps } from 'react'

/**
 * Lucide "house" and "badge-check" drawn solid: the outline is filled, the door
 * (or the tick) is cut out by drawing it in the colour behind it (--cut).
 * Same paths as lucide, only the fill differs.
 */
const base: SVGProps<SVGSVGElement> = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

export const SolidHouse = (props: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...props}>
    <path
      fill="currentColor"
      d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
    />
    <path stroke="var(--cut, #fff)" d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
  </svg>
)

export const SolidBadgeCheck = (props: SVGProps<SVGSVGElement>) => (
  <svg {...base} {...props}>
    <path
      fill="currentColor"
      d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76"
    />
    <path stroke="var(--cut, #fff)" d="m16 9-5.5 5.5L8 12" />
  </svg>
)
