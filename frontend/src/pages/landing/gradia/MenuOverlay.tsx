import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ICO } from './careers'
import { NAV_ITEMS } from './nav'

interface Props {
  open: boolean
  /** Fixed full-screen overlay (sticky nav) instead of covering the first screen only. */
  fixed?: boolean
}

export function MenuOverlay({ open, fixed = false }: Props) {
  const gridRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLElement>(null)
  const itemRefs = useRef<(HTMLElement | null)[]>([])
  const [cur, setCur] = useState(0)

  const put = useCallback((i: number, draw: boolean) => {
    const g = gridRef.current
    const ring = ringRef.current
    const a = itemRefs.current[i]
    if (!g || !ring || !a) return
    const b = g.getBoundingClientRect()
    const c = a.getBoundingClientRect()
    const w = Math.min(c.width, 132)
    ring.style.width = w + 'px'
    ring.style.height = c.height + 'px'
    const tf = `translate(${c.left - b.left + (c.width - w) / 2}px,${c.top - b.top}px)`
    if (draw) {
      ring.style.transition = 'none'
      ring.style.transform = tf
      void ring.offsetWidth
      ring.style.transition = ''
      ring.classList.remove('draw')
      void ring.offsetWidth
      ring.classList.add('draw')
    } else {
      ring.style.transform = tf
      ring.classList.remove('go')
      void ring.offsetWidth
      ring.classList.add('go')
    }
  }, [])

  const curRef = useRef(cur)
  curRef.current = cur

  useEffect(() => {
    if (!open) return
    const t = window.setTimeout(() => put(curRef.current, true), 80)
    return () => window.clearTimeout(t)
  }, [open, put])

  const choose = (i: number) => {
    if (i === cur) return
    setCur(i)
    put(i, false)
  }

  return (
    <div className={`menu${open ? ' open' : ''}${fixed ? ' sm' : ''}`}>
      <div className="grid" ref={gridRef}>
        {NAV_ITEMS.map((item, i) => {
          const common = {
            ref: (el: HTMLAnchorElement | null) => {
              itemRefs.current[i] = el
            },
            className: i === cur ? 'on' : undefined,
            'aria-current': i === cur ? ('page' as const) : undefined,
          }
          const inner = (
            <>
              <svg className="gi" viewBox="0 0 64 64" dangerouslySetInnerHTML={{ __html: ICO[item.key] }} />
              <span>{item.label}</span>
            </>
          )
          return item.to ? (
            <Link key={item.key} to={item.to} {...common} onClick={() => choose(i)}>
              {inner}
            </Link>
          ) : (
            <a
              key={item.key}
              href="#"
              {...common}
              onClick={(e) => {
                e.preventDefault()
                choose(i)
              }}
            >
              {inner}
            </a>
          )
        })}
        <i className="ring" ref={ringRef}></i>
      </div>
      <div className="mc">
        <Link className="btn p" to="/signup">
          Create a parent account
        </Link>
        <Link className="btn s" to="/login">
          Continue learning
        </Link>
      </div>
    </div>
  )
}
