import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

/** Renders children into the player's bottom dock element (sticky bar on phones, inline on md and up). */
export function Dock({ el, children }: { el: HTMLElement | null; children: ReactNode }) {
  return el ? createPortal(children, el) : null
}
