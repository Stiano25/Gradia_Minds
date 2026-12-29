import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import { ChevronDown } from 'lucide-react'
import { lowestOnCard, reducedMotion, sheetTop } from './Notes'

/** The lowest edge of the card's words (question, maths, table) or notes, on screen. */
function lowestWords(stage: HTMLElement) {
  let low = lowestOnCard(stage)
  const walk = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  for (let t = walk.nextNode(); t; t = walk.nextNode()) {
    const el = t.parentElement
    if (!el || !t.textContent?.trim() || el.checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true }) === false) continue
    range.selectNodeContents(t)
    low = Math.max(low, range.getBoundingClientRect().bottom)
  }
  return low
}

/** Middle first, then right or left: the first place where the cue covers no words of a note or a row. */
function sideFor(stage: HTMLElement, top: number) {
  const card = stage.getBoundingClientRect()
  const words: DOMRect[] = []
  stage.querySelectorAll('[data-note], .tl-eq, .tl-line, p').forEach((el) => {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    const range = document.createRange()
    for (let t = walk.nextNode(); t; t = walk.nextNode()) {
      range.selectNodeContents(t)
      words.push(...range.getClientRects())
    }
  })
  const w = 124
  const mid = card.left + card.width / 2
  const spots = [['', mid - w / 2], ['right', card.right - w - 4], ['left', card.left + 4]] as const
  return spots.find(([, l]) => !words.some((r) => r.right > l && r.left < l + w && r.bottom > top - 15 && r.top < top + 15))?.[0] ?? ''
}

/** A small "More below" on the top edge of the sheet, only while part of the card is still under it. */
export function MoreBelow({ stageRef }: { stageRef: RefObject<HTMLDivElement | null> }) {
  const [more, setMore] = useState(false)
  const [side, setSide] = useState('')
  useEffect(() => {
    const check = () => {
      const stage = stageRef.current
      const sheet = stage && sheetTop(stage)
      const hidden = !!sheet && lowestWords(stage) > sheet.top + 5
      setMore(hidden)
      if (hidden) setSide(sideFor(stage!, sheet!.top))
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
      className={`tl-more ${side}`}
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
