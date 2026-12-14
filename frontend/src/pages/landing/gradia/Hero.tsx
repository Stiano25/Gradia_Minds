import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { GI } from './careers'
import { MenuOverlay } from './MenuOverlay'
import { NavBar } from './NavBar'
import { useCareerPile } from './useCareerPile'

export function Hero() {
  const heroRef = useRef<HTMLElement>(null)
  const pileRef = useRef<HTMLDivElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [cur, setCur] = useState(0)
  const curRef = useRef(0)
  const pauseRef = useRef(0)

  const pick = useCallback((i: number, user = false) => {
    if (i === curRef.current) return
    curRef.current = i
    setCur(i)
    if (user) pauseRef.current = Date.now() + 7000
  }, [])

  useCareerPile(heroRef, pileRef, copyRef, pick)

  // Rotating career word
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (Date.now() > pauseRef.current) pick((curRef.current + 1) % GI.C.length)
    }, 3200)
    return () => window.clearInterval(timer)
  }, [pick])

  const iconHtml = useMemo(() => GI.svg(cur), [cur])

  return (
    <section className="hero" id="hero" ref={heroRef}>
      <NavBar open={open} onToggle={() => setOpen((o) => !o)} />
      <MenuOverlay open={open} />
      <div className="pile" ref={pileRef}></div>
      <div className="copy" ref={copyRef}>
        <h1>
          <span className="ln">
            Future{' '}
            <span className="w">
              <span className="in" key={cur}>
                {GI.C[cur].n}
              </span>
            </span>
            <span className="ii play in" key={'i' + cur} dangerouslySetInnerHTML={{ __html: iconHtml }} />
          </span>
          <span className="ln">
            deserve lessons <span className="b2">that make sense</span>
          </span>
          <span className="ln">
            from the <span className="st">start</span>.
          </span>
        </h1>
        <div className="ctas">
          <Link className="btn p" to="/signup">
            Create a parent account
          </Link>
          <Link className="btn s" to="/login">
            Continue learning
          </Link>
        </div>
      </div>
    </section>
  )
}
