import { useEffect, useRef, useState } from 'react'
import { DotsThree, type Icon } from '@phosphor-icons/react'

export type RowMenuItem = {
  label: string
  icon?: Icon
  onClick: () => void
  danger?: boolean
  disabled?: boolean
}

/** One quiet "more" button per row instead of a row of coloured icon buttons. */
export const RowMenu = ({ items, label = 'Row actions' }: { items: RowMenuItem[]; label?: string }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const down = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', down)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('mousedown', down)
      document.removeEventListener('keydown', key)
    }
  }, [open])

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="press flex h-9 w-9 items-center justify-center rounded-xl text-adm-muted hover:bg-brand-purple-10 hover:text-brand-ink"
      >
        <DotsThree size={20} weight="bold" />
      </button>
      {open && (
        <div
          role="menu"
          className="adm-pop absolute right-0 top-full z-30 mt-1 w-56 origin-top-right rounded-2xl bg-white p-1.5 shadow-[0_16px_40px_-12px_rgba(30,27,46,0.28)]"
        >
          {items.map((it) => {
            const I = it.icon
            return (
              <button
                key={it.label}
                type="button"
                role="menuitem"
                disabled={it.disabled}
                onClick={() => {
                  setOpen(false)
                  it.onClick()
                }}
                className={`press flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[14px] disabled:opacity-40 ${
                  it.danger ? 'text-deep-coral hover:bg-tint-coral' : 'hover:bg-[#F7F6FA]'
                }`}
              >
                {I && <I size={18} aria-hidden />}
                {it.label}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
