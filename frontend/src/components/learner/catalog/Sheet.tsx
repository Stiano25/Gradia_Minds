import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import '@/styles/learner-pages.css'

/**
 * Bottom sheet on phones, centred straight panel on laptops, over a dimmed green-ink
 * backdrop. Drawn in a portal so the phone menu never sits on top of it.
 */
export const Sheet = ({
  children,
  labelledBy,
  onClose,
  modalPrompt = false,
  dark = false,
}: {
  children: ReactNode
  labelledBy: string
  /** Leave out to make the sheet impossible to dismiss without choosing. */
  onClose?: () => void
  /** Marks the overlay with data-modal-prompt (used by the screenshot tooling). */
  modalPrompt?: boolean
  /** Dark ink sheet (lesson decks). Tapping or pulling down the handle closes it. */
  dark?: boolean
}) => {
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  if (typeof document === 'undefined') return null
  return createPortal(
    <div className={dark ? 'lp-root ld-dark' : 'lp-root'} {...(modalPrompt ? { 'data-modal-prompt': true } : {})}>
      <div className="lp-back" onClick={onClose} aria-hidden />
      <section role="dialog" aria-modal="true" aria-labelledby={labelledBy} className="lp-sheet">
        {dark ? (
          <button
            type="button"
            className="ld-grab"
            aria-label="Close"
            onClick={onClose}
            onPointerDown={(e) => { e.currentTarget.dataset.y = String(e.clientY) }}
            onPointerUp={(e) => { if (e.clientY - Number(e.currentTarget.dataset.y || e.clientY) > 40) onClose?.() }}
          />
        ) : (
          <span className="lp-grab" aria-hidden />
        )}
        {children}
      </section>
    </div>,
    document.body,
  )
}
