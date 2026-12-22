import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

/** Keyboard on a finishing moment: Enter is the green button, Esc closes. Only the topmost moment listens. */
export function useMomentKeys(root: RefObject<HTMLElement | null>, onEnter: () => void, onEsc: () => void) {
  const latest = useRef({ onEnter, onEsc })
  latest.current = { onEnter, onEsc }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' && e.key !== 'Escape') return
      const all = document.querySelectorAll('.fm')
      if (!root.current || all[all.length - 1] !== root.current.closest('.fm')) return
      const t = e.target as HTMLElement | null
      // A focused button inside the moment already answers Enter by itself.
      if (e.key === 'Enter' && t && root.current.contains(t) && t.closest('button')) return
      e.preventDefault()
      e.stopPropagation()
      if (e.repeat) return
      if (e.key === 'Enter') latest.current.onEnter()
      else latest.current.onEsc()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [root])
}
