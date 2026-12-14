import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { GradiaLogo } from './GradiaLogo'
import { NAV_ITEMS } from './nav'

interface Props {
  open: boolean
  onToggle: () => void
  /** Change this to re-measure the underline (for example when the bar slides into view). */
  placeKey?: number
}

export function NavBar({ open, onToggle, placeKey = 0 }: Props) {
  const boxRef = useRef<HTMLDivElement>(null)
  const uRef = useRef<SVGSVGElement>(null)
  const linkRefs = useRef<(HTMLElement | null)[]>([])
  const [cur, setCur] = useState(0)
  const [hover, setHover] = useState<number | null>(null)
  const target = hover ?? cur
  const targetRef = useRef(target)
  targetRef.current = target
  const lastKey = useRef(placeKey)
  const first = useRef(true)

  const place = useCallback((inst: boolean) => {
    const box = boxRef.current
    const u = uRef.current
    const a = linkRefs.current[targetRef.current]
    if (!box || !u || !a) return
    const b = box.getBoundingClientRect()
    const r = a.getBoundingClientRect()
    if (inst) u.style.transition = 'none'
    u.style.width = r.width + 'px'
    u.style.transform = `translateX(${r.left - b.left}px)`
    if (inst) {
      void u.getBoundingClientRect()
      u.style.transition = ''
    }
  }, [])

  useLayoutEffect(() => {
    const inst = first.current || lastKey.current !== placeKey
    first.current = false
    lastKey.current = placeKey
    place(inst)
  }, [target, placeKey, place])

  useEffect(() => {
    let alive = true
    const again = () => place(true)
    window.addEventListener('resize', again)
    document.fonts?.ready.then(() => {
      if (alive) again()
    })
    return () => {
      alive = false
      window.removeEventListener('resize', again)
    }
  }, [place])

  return (
    <nav className="gm-nav">
      <GradiaLogo />
      <div className="links" ref={boxRef} onMouseLeave={() => setHover(null)}>
        {NAV_ITEMS.map((item, i) => {
          const common = {
            ref: (el: HTMLAnchorElement | null) => {
              linkRefs.current[i] = el
            },
            className: i === target || i === cur ? 'on' : undefined,
            'aria-current': i === cur ? ('page' as const) : undefined,
            onMouseEnter: () => setHover(i),
          }
          return item.to ? (
            <Link key={item.key} to={item.to} {...common} onClick={() => setCur(i)}>
              {item.label}
            </Link>
          ) : (
            <a
              key={item.key}
              href="#"
              {...common}
              onClick={(e) => {
                e.preventDefault()
                setCur(i)
              }}
            >
              {item.label}
            </a>
          )
        })}
        <svg className="uline" ref={uRef} viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true">
          <path d="M2 8 C30 3 60 3 98 6" />
        </svg>
      </div>
      <button className="burger" type="button" aria-label="Menu" aria-expanded={open} onClick={onToggle}>
        <i></i>
        <i></i>
        <i></i>
      </button>
    </nav>
  )
}
