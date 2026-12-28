import { useEffect, type RefObject } from 'react'
import { flushSync } from 'react-dom'

/** The green button of the screen, in the order they can appear. Never a disabled or hidden one. */
const MAIN = '.tl-next.show, .tl-yes-next, .tl-enter, .tl-btn:not(.alt), .tl-start'
/** What 1 to 4 (or 5) picks from, in the order shown. */
const CHOICES = '.tl-sheet5 .tl-opts button.tl-chip, .tl-stage .tl-chips button.tl-chip, .tl-sec-plain .tl-opt, .tl-pad[aria-label="Choose a word"] button'

const usable = (el: HTMLElement) => !(el as HTMLButtonElement).disabled && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden'
const first = (root: HTMLElement, sel: string) => [...root.querySelectorAll<HTMLElement>(sel)].find(usable)

/**
 * Keyboard use of the player: 1 to 4 picks an answer, typing goes to the answer box, Enter is the green button,
 * Esc opens Leave (the leave dialog closes itself on Esc).
 */
export function useKeyboard(rootRef: RefObject<HTMLDivElement | null>, onEscape: (() => void) | null) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const root = rootRef.current
      if (!root || e.defaultPrevented || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      // A dialog or a finishing moment on top of the player keeps its own keys.
      if (document.querySelector('[role="dialog"]')) return
      const at = document.activeElement as HTMLElement | null
      if (e.key === 'Escape') {
        // Stopped here, or the dialog this opens would hear the same key and close again.
        if (onEscape) e.stopPropagation()
        onEscape?.()
        return
      }
      // With several answer boxes, typing goes to the active one.
      const box = root.querySelector<HTMLInputElement>('.tl-answer.on:not(:disabled)') ?? root.querySelector<HTMLInputElement>('.tl-answer:not(:disabled)')
      if (e.key === 'Enter') {
        // A focused button or link keeps its own Enter, unless it is a choice already marked wrong.
        if (at?.closest('button, a, [role="button"], input[type="checkbox"]') && !at.matches('.tl-chip.wrong')) return
        const go = first(root, MAIN)
        if (!go) return
        e.preventDefault()
        e.stopPropagation()
        go.click()
        return
      }
      if (at !== box && at?.matches('input, textarea')) return
      // A keyboard has no × key: * or x stands for it where the keypad offers times and x is not a letter of the answer.
      // The keypad is only hidden with a mouse, so its own key can still be pressed.
      if (box && (e.key === '*' || e.key === 'x' || e.key === 'X')) {
        const times = root.querySelector<HTMLButtonElement>('button[aria-label="times"]:not(:disabled)')
        const letterX = [...root.querySelectorAll('.tl-pad button, .tl-pad-btn')].some((b) => b.textContent?.trim().toLowerCase() === 'x')
        if (times && !letterX) {
          e.preventDefault()
          times.click()
          box.focus()
          return
        }
      }
      if (box && e.key.length === 1 && e.key !== ' ') {
        // While "Try again" shows, a new character is the retry. Committed at once, so the box is empty before it arrives.
        const retry = first(root, '.tl-enter.green')
        if (retry) flushSync(() => retry.click())
        // Not preventDefault: the character lands in the box that now has the focus.
        if (document.activeElement !== box) {
          box.focus()
          box.setSelectionRange(box.value.length, box.value.length)
        }
        return
      }
      if (/^[1-9]$/.test(e.key)) {
        const pick = [...root.querySelectorAll<HTMLElement>(CHOICES)][Number(e.key) - 1]
        if (pick && usable(pick)) {
          e.preventDefault()
          pick.click()
        }
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [rootRef, onEscape])
}
