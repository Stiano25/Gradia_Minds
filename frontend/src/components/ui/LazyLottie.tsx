import type { AnimationKey } from '@/lib/lottieAnimations'

type LazyLottieProps = {
  animationKey: AnimationKey
  className?: string
  style?: React.CSSProperties
  loop?: boolean
  autoplay?: boolean
  /** Playback speed. Default 1. */
  speed?: number
}

const FACES: Record<AnimationKey, { body: string; accent: string }> = {
  loading: { body: '#8E78CF', accent: '#F5A524' },
  student: { body: '#5B3FA8', accent: '#F5A524' },
  teacher: { body: '#7C65B9', accent: '#F9C97C' },
  wingedTeacher: { body: '#8E78CF', accent: '#FFFFFF' },
  happyBoy: { body: '#5B3FA8', accent: '#F5A524' },
  yogaDog: { body: '#7C65B9', accent: '#F9C97C' },
  flirtingDog: { body: '#8E78CF', accent: '#F5A524' },
  cuteTiger: { body: '#F5A524', accent: '#5B3FA8' },
  fire: { body: '#F5A524', accent: '#F9C97C' },
  emojiAngryFace: { body: '#8E78CF', accent: '#FFFFFF' },
}

/**
 * A small friendly blob drawn in inline SVG and moved with CSS (a slow bob and a blink). It replaces the old Lottie files, so no
 * animation data is downloaded. Kept under the old name and props so its callers did not change. Still when reduced motion is on.
 */
export const LazyLottie = ({ animationKey, className, style, loop = true, autoplay = true, speed = 1 }: LazyLottieProps) => {
  const c = FACES[animationKey] ?? FACES.happyBoy
  const dur = (s: number) => `${(s / Math.max(0.25, speed)).toFixed(2)}s`
  const anim = (name: string, s: number) => (autoplay ? { animation: `${name} ${dur(s)} ease-in-out ${loop ? 'infinite' : '1'}` } : undefined)
  return (
    <svg viewBox="0 0 100 100" className={`ev-blob ${className ?? ''}`} style={style} aria-hidden="true">
      <style>{`
        @keyframes ev-blob-bob{0%,100%{transform:translateY(0) scale(1,1)}50%{transform:translateY(-5px) scale(.97,1.04)}}
        @keyframes ev-blob-blink{0%,88%,100%{transform:scaleY(1)}92%{transform:scaleY(.1)}}
        @media (prefers-reduced-motion: reduce){.ev-blob *{animation:none!important}}
      `}</style>
      <ellipse cx="50" cy="90" rx="26" ry="5" fill="#1E1B2E" fillOpacity=".14" />
      <g style={{ transformOrigin: '50% 90%', transformBox: 'fill-box', ...anim('ev-blob-bob', 2.4) }}>
        <circle cx="50" cy="52" r="34" fill={c.body} stroke="#3F2A7A" strokeWidth="3" />
        <ellipse cx="36" cy="34" rx="10" ry="5" fill="#fff" fillOpacity=".5" transform="rotate(-25 36 34)" />
        <g style={{ transformOrigin: '50% 50%', transformBox: 'fill-box', ...anim('ev-blob-blink', 4) }}>
          <circle cx="39" cy="52" r="5" fill="#fff" />
          <circle cx="61" cy="52" r="5" fill="#fff" />
          <circle cx="40" cy="53" r="2.5" fill="#1E1B2E" />
          <circle cx="62" cy="53" r="2.5" fill="#1E1B2E" />
        </g>
        <path d="M40 66 Q50 75 60 66" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        <circle cx="50" cy="12" r="5" fill={c.accent} />
      </g>
    </svg>
  )
}
