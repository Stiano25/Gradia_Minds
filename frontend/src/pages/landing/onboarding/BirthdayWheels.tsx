import { useEffect, useLayoutEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { birthdayProblem, BIRTH_YEARS, childAge } from './checks'
import './birthday.css'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const ROW = 52

/** One column. The first row is its name ("Month"), so nothing is chosen until the parent moves it. */
function Wheel({ label, values, names, value, onChange }: { label: string; values: number[]; names: string[]; value: number | ''; onChange: (v: number | '') => void }) {
  const items = [label, ...names]
  const index = value === '' ? 0 : values.indexOf(value) + 1
  const column = useRef<HTMLDivElement>(null)
  const settle = useRef<number>(undefined)
  const drag = useRef<{ y: number; top: number; moved: boolean } | null>(null)
  const dragged = useRef(false)
  const first = useRef(true)

  const scrollToRow = (i: number) => {
    const still = first.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    column.current?.scrollTo({ top: i * ROW, behavior: still ? 'auto' : 'smooth' })
  }
  const pick = (i: number) => {
    const next = Math.max(0, Math.min(items.length - 1, i))
    onChange(next === 0 ? '' : values[next - 1])
    scrollToRow(next)
  }
  const rowNow = () => Math.round((column.current?.scrollTop ?? 0) / ROW)

  useLayoutEffect(() => {
    if (!drag.current && column.current && Math.abs(column.current.scrollTop - index * ROW) > 1) scrollToRow(index)
    first.current = false
  }, [index])
  useEffect(() => () => window.clearTimeout(settle.current), [])

  // Touch scrolls and the mouse wheel both end here.
  const onScroll = () => {
    window.clearTimeout(settle.current)
    settle.current = window.setTimeout(() => {
      if (!drag.current && rowNow() !== index) pick(rowNow())
    }, 120)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      e.currentTarget.closest('form')?.requestSubmit()
      return
    }
    const next = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 1, End: items.length - 1 }[e.key]
    if (next === undefined) return
    e.preventDefault()
    pick(next)
  }
  // A mouse can also drag the column; fingers already scroll it.
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragged.current = false
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    drag.current = { y: e.clientY, top: e.currentTarget.scrollTop, moved: false }
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    const by = e.clientY - d.y
    if (!d.moved && Math.abs(by) < 4) return
    if (!d.moved) {
      d.moved = true
      e.currentTarget.setPointerCapture(e.pointerId)
      e.currentTarget.classList.add('is-drag')
    }
    e.currentTarget.scrollTop = d.top - by
  }
  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    drag.current = null
    if (!d?.moved) return
    dragged.current = true
    e.currentTarget.classList.remove('is-drag')
    pick(rowNow())
  }

  return (
    <div
      ref={column}
      className="bw-col"
      role="spinbutton"
      tabIndex={0}
      aria-label={`Birth ${label.toLowerCase()}`}
      aria-valuemin={0}
      aria-valuemax={items.length - 1}
      aria-valuenow={index}
      aria-valuetext={index ? items[index] : 'Not chosen'}
      onScroll={onScroll}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      <div className="bw-pad" />
      {items.map((item, i) => (
        <div key={item} className={i === index ? 'bw-item is-on' : 'bw-item'} onClick={() => !dragged.current && pick(i)}>
          {item}
        </div>
      ))}
      <div className="bw-pad" />
    </div>
  )
}

/** The birthday picker: month and year wheels, with the age they make underneath. */
export function BirthdayWheels({
  name,
  month,
  year,
  onMonth,
  onYear,
}: {
  name: string
  month: number | ''
  year: number | ''
  onMonth: (v: number | '') => void
  onYear: (v: number | '') => void
}) {
  const problem = month && year ? birthdayProblem(month, year) : ''
  const thisMonth = month === new Date().getMonth() + 1
  return (
    <div className="bw">
      <div className="bw-wheels">
        <Wheel label="Month" values={MONTHS.map((_, i) => i + 1)} names={MONTHS} value={month} onChange={onMonth} />
        <Wheel label="Year" values={BIRTH_YEARS} names={BIRTH_YEARS.map(String)} value={year} onChange={onYear} />
      </div>
      <p className={problem ? 'bw-note bad' : 'bw-note'} aria-live="polite">
        {problem || (month && year ? (thisMonth ? `${name} turns ${childAge(month, year)} this month.` : `So ${name} is ${childAge(month, year)}.`) : '')}
      </p>
    </div>
  )
}
