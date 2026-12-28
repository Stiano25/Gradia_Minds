import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { LessonCard } from './CardMoments'

/** The earned card flies from the middle of the screen onto its deck (frame 4 of the Learned moment). */
export function CardLanding({ title, family, familyId, grade, to, onLanded }: {
  title: string
  family: string
  familyId: string
  grade: string
  /** Where the deck's top card is on screen. */
  to: DOMRect
  onLanded: () => void
}) {
  const box = useRef<HTMLDivElement | null>(null)
  const done = useRef(onLanded)
  done.current = onLanded
  // Drawn at full size and scaled down on the way, so its text never wraps or clips.
  const width = Math.min(270, window.innerWidth - 80)
  const height = width * 1.34
  const left = to.left + (to.width - width) / 2
  const top = to.top + (to.height - height) / 2
  const small = Math.min(to.width, 210) / width

  useEffect(() => {
    const el = box.current
    if (!el) return
    const dx = window.innerWidth / 2 - (left + width / 2)
    const dy = window.innerHeight * 0.46 - (top + height / 2)
    const flight = el.animate(
      [
        { transform: `translate(${dx}px, ${dy}px)`, opacity: 0 },
        { transform: `translate(${dx}px, ${dy}px)`, opacity: 1, offset: 0.15 },
        { transform: `translate(${dx * 0.2}px, ${dy * 0.2}px) scale(${small * 1.15}) rotate(-7deg)`, opacity: 1, offset: 0.65 },
        { transform: `scale(${small})`, opacity: 1, offset: 0.88 },
        { transform: `scale(${small * 0.92})`, opacity: 0 },
      ],
      { duration: 1300, easing: 'ease-in-out', fill: 'both' },
    )
    flight.onfinish = () => done.current()
    return () => {
      flight.onfinish = null
      flight.cancel()
    }
  }, [left, top, width, height, small])

  return createPortal(
    <div ref={box} className="ld-flight" style={{ left, top }} aria-hidden="true">
      <LessonCard title={title} family={family} familyId={familyId} grade={grade} level={1} width={width} />
    </div>,
    document.body,
  )
}
