import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import { ChevronDown } from 'lucide-react'
import { lowestOnCard, reducedMotion, sheetTop } from './Notes'

/** A small "More below" on the top edge of the sheet, only while a note or a row of the recap is still under it. */
export function MoreBelow({ stageRef }: { stageRef: RefObject<HTMLDivElement | null> }) {
  const [more, setMore] = useState(false)
  useEffect(() => {
    const check = () => {
      const stage = stageRef.current
      const sheet = stage && sheetTop(stage)
      setMore(!!sheet && lowestOnCard(stage) > sheet.top + 5)
    }
    // Looked at on a slow beat too: the card is fitted and the sheet changes height after the recap ends.
    const beat = window.setInterval(check, 300)
    const root = stageRef.current?.closest('.tl-root.fixed')
    root?.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      window.clearInterval(beat)
      root?.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [stageRef])
  if (!more) return null
  return (
    <button
      type="button"
      className="tl-more"
      data-nolog
      onClick={() => {
        const root = stageRef.current?.closest<HTMLElement>('.tl-root.fixed')
        root?.scrollTo({ top: root.scrollHeight, behavior: reducedMotion() ? 'auto' : 'smooth' })
      }}
    >
      More below
      <ChevronDown size={16} strokeWidth={2.6} aria-hidden="true" />
    </button>
  )
}
