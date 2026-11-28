import { useEffect, useRef, useState } from 'react'
import { Dock } from './Dock'
import { prettyPowers as pp } from '@/pages/learner/player/prettyPowers'
import type { IDoScreen, ScreenPart } from '@/pages/learner/player/types'

const primary =
  'h-12 w-full rounded-xl bg-[#05BE55] px-4 text-base font-semibold text-white active:bg-[#038A43] disabled:bg-gray-300 disabled:text-gray-500'
const ghost = 'flex h-11 w-full items-center justify-center text-sm text-[#038A43] underline'

interface Props {
  screen: IDoScreen
  /** 1-based position, for the "n of N" label. */
  pos: number
  total: number
  dockEl: HTMLElement | null
  onNext: () => void
  onBack: () => void
}

/** Plain-words nudge shown on the disabled Next, so the learner knows what is left to do. */
function waitingText(s: IDoScreen, tapped: number, tapTotal: number, revealed: number, checkOk: boolean) {
  if (s.tap && tapped < tapTotal) return `Tap the highlighted numbers to carry on (${tapped} of ${tapTotal}).`
  if (s.reveal && revealed < s.reveal.length) return 'Press the button above to carry on.'
  if (s.check && !checkOk) return 'Pick an answer to carry on.'
  return null
}

function Row({ parts, tapRole, tapped, onTap, fresh }: {
  parts: ScreenPart[]
  tapRole?: string
  tapped: Set<string>
  onTap: (key: string) => void
  fresh?: boolean
}) {
  const len = parts.reduce((n, x) => n + x.t.length, 0)
  const size = len > 44 ? 'text-xl leading-snug' : len > 22 ? 'text-2xl leading-snug' : 'text-4xl leading-[3.2rem]'
  return (
    <div className={`whitespace-pre-wrap text-center font-semibold ${size} ${fresh ? 'animate-[fadein_.5s_ease-out]' : ''}`}>
      {parts.map((part, i) => {
        const key = `${part.role ?? ''}:${i}:${part.t}`
        const canTap = !!tapRole && part.role === tapRole
        const marked = canTap && tapped.has(key)
        if (canTap) {
          return (
            <button
              key={i}
              type="button"
              aria-label={`Tap ${pp(part.t)}`}
              onClick={() => onTap(key)}
              className={`mx-0.5 inline-block min-h-[44px] min-w-[44px] rounded-full border-4 px-2 align-middle leading-tight ${
                marked
                  ? 'border-[#05BE55] bg-[#E7F9EE] text-[#038A43]'
                  : 'animate-pulse border-dashed border-[#FFC81E] bg-[#FFF8E1]'
              }`}
            >
              {pp(part.t)}
            </button>
          )
        }
        return (
          <span key={i} className={part.role === 'x' ? 'rounded bg-[#FFF8E1] px-1' : ''}>
            {pp(part.t)}
          </span>
        )
      })}
    </div>
  )
}

export function IDoScreens({ screen, pos, total, dockEl, onNext, onBack }: Props) {
  const [tapped, setTapped] = useState<Set<string>>(new Set())
  const [revealed, setRevealed] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [wrongSeen, setWrongSeen] = useState<Set<number>>(new Set())

  const lastRef = useRef<HTMLDivElement>(null)
  const feedbackRef = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (revealed > 0) lastRef.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }, [revealed])
  useEffect(() => {
    if (picked !== null) feedbackRef.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' })
  }, [picked, wrongSeen])

  const tapRole = screen.tap?.role
  const tapTotal = tapRole ? (screen.big ?? []).flat().filter((x) => x.role === tapRole).length : 0
  const checkOk = !!screen.check && picked !== null && !!screen.check.choices[picked]?.ok
  const waiting = waitingText(screen, tapped.size, tapTotal, revealed, checkOk)
  const last = pos >= total
  const tapDone = !!tapRole && tapped.size >= tapTotal

  // Role-tapped parts are keyed by position, so the same tap target in a later row never clashes.
  const onTap = (key: string) => setTapped((prev) => new Set(prev).add(key))

  return (
    <section aria-live="polite">
      <p className="text-xs font-semibold uppercase tracking-wide text-[#038A43]">
        I do · {pos} of {total}
      </p>
      <h2 className="mt-1 text-xl font-semibold">{pp(screen.instruction)}</h2>

      {screen.lines?.map((l, i) => (
        <p key={i} className="mt-3 text-base">
          {pp(l)}
        </p>
      ))}

      {screen.big && (
        <div className="mt-5 space-y-3 rounded-2xl bg-white p-4">
          {screen.big.map((row, i) => (
            <Row key={i} parts={row} tapRole={tapRole} tapped={tapped} onTap={onTap} />
          ))}
        </div>
      )}

      {tapDone && screen.tap && (
        <p className="mt-3 rounded-xl border-l-4 border-[#05BE55] bg-[#E7F9EE] p-3 text-base font-semibold text-[#038A43]">
          {pp(screen.tap.done)}
        </p>
      )}

      {screen.reveal && (
        <div className="mt-3 space-y-3">
          {screen.reveal.slice(0, revealed).map((r, i) => (
            <div
              key={i}
              ref={i === revealed - 1 ? lastRef : undefined}
              style={{ scrollMarginBottom: 'calc(var(--dock-h, 0px) + 12px)' }}
              className="space-y-2 rounded-2xl bg-white p-4 animate-[fadein_.5s_ease-out]"
            >
              {r.rows?.map((row, j) => (
                <Row key={j} parts={row} tapped={tapped} onTap={onTap} fresh />
              ))}
              {r.lines?.map((l, j) => (
                <p key={j} className="text-base">
                  {pp(l)}
                </p>
              ))}
            </div>
          ))}
          {revealed < screen.reveal.length && (
            <button
              type="button"
              onClick={() => setRevealed((n) => n + 1)}
              className="h-12 w-full rounded-xl border-2 border-[#05BE55] bg-white px-4 text-base font-semibold text-[#038A43]"
            >
              {pp(screen.reveal[revealed].button)}
            </button>
          )}
        </div>
      )}

      {screen.check && (
        <div className="mt-4">
          <p className="text-lg font-semibold">{pp(screen.check.question)}</p>
          <div className="mt-3 flex flex-col gap-2">
            {screen.check.choices.map((c, i) => {
              const isPicked = picked === i
              const wrong = wrongSeen.has(i)
              return (
                <button
                  key={i}
                  type="button"
                  disabled={checkOk}
                  onClick={() => {
                    setPicked(i)
                    if (!c.ok) setWrongSeen((w) => new Set(w).add(i))
                  }}
                  className={`min-h-[48px] rounded-xl border-2 px-4 py-2 text-left text-lg ${
                    isPicked && c.ok
                      ? 'border-[#05BE55] bg-[#E7F9EE]'
                      : wrong
                        ? 'border-[#FFC81E] bg-[#FFF8E1] line-through decoration-1'
                        : 'border-gray-300 bg-white'
                  }`}
                >
                  {pp(c.t)}
                </button>
              )
            })}
          </div>
          {picked !== null && (
            <p
              ref={feedbackRef}
              role="status"
              style={{ scrollMarginBottom: 'calc(var(--dock-h, 0px) + 12px)' }}
              className={`mt-3 rounded-xl border-l-4 p-3 text-base ${
                checkOk ? 'border-[#05BE55] bg-[#E7F9EE]' : 'border-[#FFC81E] bg-[#FFF8E1]'
              }`}
            >
              {checkOk ? '' : 'Not quite. '}
              {pp(screen.check.choices[picked].why)}
              {!checkOk && ' Try another answer.'}
            </p>
          )}
        </div>
      )}

      {screen.mistake && (!screen.check || checkOk) && (
        <div className="mt-4 rounded-xl border-l-4 border-[#FFC81E] bg-[#FFF8E1] p-3">
          <p className="text-xs font-semibold uppercase tracking-wide">A common mistake</p>
          <p className="mt-1 text-lg line-through decoration-2">{pp(screen.mistake.wrong)}</p>
          <p className="mt-1 text-sm">{pp(screen.mistake.note)}</p>
        </div>
      )}

      <Dock el={dockEl}>
        {waiting && <p className="text-center text-sm text-gray-600">{waiting}</p>}
        <button type="button" className={primary} disabled={!!waiting} onClick={onNext}>
          {last ? 'Your turn' : 'Next'}
        </button>
        {pos > 1 && (
          <button type="button" className={ghost} onClick={onBack}>
            Back
          </button>
        )}
      </Dock>
    </section>
  )
}
