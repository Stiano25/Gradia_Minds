import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Check, Clock, MonitorPlay, MousePointerClick, PartyPopper, Play, RefreshCw, UserRoundCheck, WifiOff } from 'lucide-react'
import { LessonScreen } from '@/components/learner/home/LessonScreen'
import { prefersReducedMotion } from '@/components/learner/home/FrameContext'
import { LAPTOP_QUERY, type HomeLesson, type HomeView } from '@/components/learner/home/homeData'

export type { NextTaskPayload, NextTaskResponse, NextNodeTask } from '@/components/learner/home/homeData'

/**
 * The learner home's lesson card: the next lesson as a small copy of the lesson
 * player (title, the 12-piece bar in three coloured groups, the three steps, the
 * first idea moving, and Start). Also the "All caught up", "no internet" and
 * loading looks of the same card.
 */

const STEPS = [
  { name: 'Show me', Icon: MonitorPlay },
  { name: 'Try it', Icon: MousePointerClick },
  { name: 'On my own', Icon: UserRoundCheck },
] as const

/** Shrink the title until it fits on one line (min 22px laptop, 18px phone); wrap only below that. */
function useFitTitle(ref: RefObject<HTMLElement | null>, dep: string) {
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => {
      el.style.fontSize = ''
      el.style.whiteSpace = 'nowrap'
      const min = window.matchMedia(LAPTOP_QUERY).matches ? 22 : 18
      let f = parseFloat(getComputedStyle(el).fontSize)
      while (el.scrollWidth > el.clientWidth + 1 && f > min) {
        f -= 0.5
        el.style.fontSize = `${f}px`
      }
      if (el.scrollWidth > el.clientWidth + 1) el.style.whiteSpace = 'normal'
    }
    fit()
    window.addEventListener('resize', fit)
    void document.fonts?.ready.then(fit)
    return () => window.removeEventListener('resize', fit)
  }, [ref, dep])
}

const Pieces = ({ at }: { at: number }) => (
  <div className="lh-segs" aria-hidden>
    {[0, 1, 2].map((g) => (
      <span key={g} className={`lh-sgp lh-g${g}`}>
        {[0, 1, 2, 3].map((s) => {
          const i = g * 4 + s
          return <i key={s} className={i < at ? 'd' : i === at ? 'c' : ''} />
        })}
      </span>
    ))}
  </div>
)

const Steps = ({ at }: { at: number }) => {
  const cur = Math.floor(at / 4)
  return (
    <div className="lh-phs">
      {STEPS.map(({ name, Icon }, i) => (
        <span key={name} className={`lh-g${i} ${i === cur ? 'on' : i < cur ? 'dn' : ''}`}>
          <b className="pi">{i < cur ? <Check strokeWidth={2.6} aria-hidden /> : <Icon strokeWidth={2} aria-hidden />}</b>
          {name}
        </span>
      ))}
    </div>
  )
}

const LessonBody = ({ lesson }: { lesson: HomeLesson }) => {
  const navigate = useNavigate()
  const winRef = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [launch, setLaunch] = useState<{ from: string; go: boolean } | null>(null)
  useFitTitle(titleRef, lesson.title)

  useEffect(() => {
    if (!launch || launch.go) return
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setLaunch((l) => (l ? { ...l, go: true } : l))))
    return () => cancelAnimationFrame(id)
  }, [launch])

  useEffect(() => {
    if (!launch) return
    const t = window.setTimeout(() => navigate(lesson.href), 1250)
    return () => clearTimeout(t)
  }, [launch, navigate, lesson.href])

  const start = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    const box = winRef.current
    if (!box || prefersReducedMotion()) {
      navigate(lesson.href)
      return
    }
    const r = box.getBoundingClientRect()
    const c = (v: number) => Math.max(0, v).toFixed(1)
    setLaunch({ from: `inset(${c(r.top)}px ${c(window.innerWidth - r.right)}px ${c(window.innerHeight - r.bottom)}px ${c(r.left)}px round 28px)`, go: false })
  }

  return (
    <>
      <div className="lh-win" ref={winRef}>
        <div className="lh-wh">
          <div>
            <div className="lh-wk">
              {lesson.kicker}
              <span className="lh-wk-min">{lesson.minutes ? ` · ${lesson.minutes} min` : ''}</span>
            </div>
            <h2 className="lh-wt" ref={titleRef}>
              {lesson.title}
            </h2>
          </div>
          {lesson.minutes ? (
            <span className="lh-tmc">
              <Clock aria-hidden />
              {lesson.minutes} min
            </span>
          ) : null}
        </div>
        <Pieces at={lesson.at} />
        <Steps at={lesson.at} />
        <div className="lh-scr">
          <span className="lh-tag">{lesson.tag}</span>
          <LessonScreen note={lesson.note} />
        </div>
        <div className="lh-wf">
          <Link to={lesson.href} className="lh-btn" onClick={start}>
            {lesson.arrow ? <ArrowRight strokeWidth={2.5} aria-hidden /> : <Play fill="currentColor" aria-hidden />}
            <span className="lt">{lesson.btnLong}</span>
            <span className="st">{lesson.btnShort}</span>
          </Link>
        </div>
      </div>
      {launch
        ? createPortal(
            <div className="lh-vars">
              <div className={`lh-launch ${launch.go ? 'go' : ''}`} style={{ '--from': launch.from } as CSSProperties} aria-hidden>
                <div className="lin">
                  <div className="lsg">
                    {Array.from({ length: 12 }, (_, i) => (
                      <i key={i} className={i < lesson.at ? 'd' : i === lesson.at ? 'c' : ''} />
                    ))}
                  </div>
                  <div className="lb">
                    <small>{lesson.kicker}</small>
                    <h2>{lesson.title}</h2>
                    <span className="cav">{lesson.note}</span>
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}

const StatusBody = ({ tone, title, text, onRetry }: { tone: 'err' | 'ok'; title: string; text: string; onRetry?: () => void }) => (
  <div className="lh-win stc">
    <span className={`lh-sti ${tone}`} aria-hidden>
      {tone === 'err' ? <WifiOff strokeWidth={2.2} /> : <PartyPopper strokeWidth={2.2} />}
    </span>
    <h2 className="lh-wt">{title}</h2>
    <p className="lh-stp">{text}</p>
    {onRetry ? (
      <div className="lh-wf">
        <button type="button" className="lh-btn" onClick={onRetry}>
          <RefreshCw strokeWidth={2.5} aria-hidden />
          <span className="lt">Try again</span>
          <span className="st">Try again</span>
        </button>
      </div>
    ) : null}
  </div>
)

const LoadingBody = () => (
  <div className="lh-win" aria-busy="true">
    <div className="lh-shim" style={{ width: '40%', height: 14 }} />
    <div className="lh-shim" style={{ width: '65%', height: 30, marginTop: 10 }} />
    <div className="lh-shim" style={{ height: 8, marginTop: 20 }} />
    <div className="lh-shim" style={{ height: 150, marginTop: 34, borderRadius: 22 }} />
    <div className="lh-wf">
      <div className="lh-shim" style={{ width: '100%', maxWidth: 230, height: 54, borderRadius: 18 }} />
    </div>
  </div>
)

export const QuestNextCard = ({ view, onRetry }: { view: HomeView; onRetry: () => void }) => (
  <>
    <div className="lh-sh b" />
    <div className="lh-sh" />
    {view.kind === 'load' ? (
      <LoadingBody />
    ) : view.kind === 'err' ? (
      <StatusBody tone="err" title="Couldn't load your lesson" text="Check your internet, then try again." onRetry={onRetry} />
    ) : view.kind === 'none' ? (
      <StatusBody tone="ok" title="All caught up!" text="New lessons are on the way. A quick round keeps it sharp." />
    ) : (
      <LessonBody key={view.lesson.href} lesson={view.lesson} />
    )}
  </>
)
