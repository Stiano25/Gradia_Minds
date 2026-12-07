import { useEffect, useState } from 'react'
import { WELCOME } from '@/components/learner/home/homeData'

/** First given name, keeping hyphenated / double-barrelled tokens intact. */
export const givenName = (name?: string | null) => (name || '').trim().split(/\s+/)[0] || ''

/** Types the text in one letter at a time. The not-yet-typed part still takes its space, so the bubble keeps one size. */
const Typed = ({ text, start, ms }: { text: string; start: number; ms: number }) => {
  const [n, setN] = useState(0)
  useEffect(() => {
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => {
      const k = (now - t0 - start) / ms
      setN(Math.max(0, Math.min(text.length, Math.ceil(k * text.length))))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [text, start, ms])
  return (
    <>
      <span aria-hidden>{text.slice(0, n)}</span>
      <span aria-hidden style={{ visibility: 'hidden' }}>
        {text.slice(n)}
      </span>
      <span className="sr-only">{text}</span>
    </>
  )
}

export type BubbleMode = 'load' | 'conv' | 'settled'

const Dots = ({ className }: { className: string }) => (
  <span className={`lh-dots ${className}`} aria-hidden>
    <i />
    <i />
    <i />
  </span>
)

/**
 * The avatar says hi: a white speech bubble from the avatar in the band.
 *  load     only typing dots (calm, while the lesson is being found)
 *  conv     dots, line 1 types, fades, dots again, line 2 (the question) types into the same bubble
 *  settled  just line 2, already there (shown again when the avatar is tapped)
 * It is drawn inside the band by the learner home (see Dashboard).
 */
export const WelcomeBubble = ({ mode, line1, line2, convKey }: { mode: BubbleMode; line1: string; line2: string; convKey: number }) => (
  <div className="lh-greet" aria-live="polite">
    {mode === 'load' ? (
      <div className="lh-bub ldb">
        <span className="lh-tdots" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <span className="sr-only">Finding your next lesson</span>
      </div>
    ) : mode === 'conv' ? (
      <div className="lh-bub conv" key={convKey}>
        <Dots className="d1" />
        <Dots className="d2" />
        <p className="lh-l1">
          <Typed text={line1} start={WELCOME.line1Start} ms={WELCOME.line1Ms} />
        </p>
        <p className="lh-l2">
          <Typed text={line2} start={WELCOME.line2Start} ms={WELCOME.line2Ms} />
        </p>
      </div>
    ) : (
      <div className="lh-bub settled">
        <p className="lh-l2">{line2}</p>
      </div>
    )}
  </div>
)
