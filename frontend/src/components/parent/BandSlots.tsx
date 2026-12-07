import { createContext, useContext, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/**
 * The parent shell's green band has two open spots: the page title (left) and page actions (right).
 * A page fills them with <BandTitle> and <BandActions>; the content is drawn inside the band
 * but stays part of the page's own React tree, so its state and handlers keep working.
 */
interface Slots {
  title: HTMLElement | null
  actions: HTMLElement | null
  setTitle: (el: HTMLElement | null) => void
  setActions: (el: HTMLElement | null) => void
}

const BandContext = createContext<Slots | null>(null)

export const ParentBandProvider = ({ children }: { children: ReactNode }) => {
  const [title, setTitle] = useState<HTMLElement | null>(null)
  const [actions, setActions] = useState<HTMLElement | null>(null)
  return (
    <BandContext.Provider value={{ title, actions, setTitle, setActions }}>{children}</BandContext.Provider>
  )
}

/** Empty spots rendered by the shell. */
export const BandTitleSlot = () => {
  const slots = useContext(BandContext)
  return <div ref={slots?.setTitle} className="min-w-0" />
}

export const BandActionsSlot = () => {
  const slots = useContext(BandContext)
  return <div ref={slots?.setActions} className="flex shrink-0 flex-wrap items-center justify-end gap-2 print:hidden" />
}

/** Page title in the band: a small line above (eyebrow) and the h1. */
export const BandTitle = ({ eyebrow, children }: { eyebrow?: string; children: ReactNode }) => {
  const slots = useContext(BandContext)
  if (!slots?.title) return null
  return createPortal(
    <>
      {eyebrow && <p className="gp-eyebrow">{eyebrow}</p>}
      <h1 className="gp-title">{children}</h1>
    </>,
    slots.title,
  )
}

/** Buttons or switches on the right of the band. */
export const BandActions = ({ children }: { children: ReactNode }) => {
  const slots = useContext(BandContext)
  if (!slots?.actions) return null
  return createPortal(children, slots.actions)
}
