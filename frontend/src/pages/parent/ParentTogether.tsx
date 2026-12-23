import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { X } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { isSampleMode, loadFamily, setSelectedChildId } from './home/parentHomeData'
import { Dock, LoadError, Skeleton, Stage } from './home/parentParts'
import {
  DAY_NAMES, formatSlot, formatTime, getTogether, saveTogether, stopTogether, togetherLink, type Together,
} from './home/togetherApi'
import { GhostButton } from '@/components/ui/MainButton'

const HOURS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(String)
const MINUTES = ['00', '15', '30', '45']
const HALVES = ['am', 'pm']
const ROW = 52

const Wheel = ({ label, items, index, onChange }: { label: string; items: string[]; index: number; onChange: (index: number) => void }) => {
  const column = useRef<HTMLDivElement>(null)
  const settle = useRef<number>(undefined)
  const first = useRef(true)

  useLayoutEffect(() => {
    const element = column.current
    if (element && Math.abs(element.scrollTop - index * ROW) > 1) {
      const still = first.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches
      element.scrollTo({ top: index * ROW, behavior: still ? 'auto' : 'smooth' })
    }
    first.current = false
  }, [index])

  useEffect(() => () => window.clearTimeout(settle.current), [])

  const onScroll = () => {
    window.clearTimeout(settle.current)
    settle.current = window.setTimeout(() => {
      const top = column.current?.scrollTop ?? 0
      onChange(Math.max(0, Math.min(items.length - 1, Math.round(top / ROW))))
    }, 90)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const next = { ArrowUp: index - 1, ArrowDown: index + 1, Home: 0, End: items.length - 1 }[event.key]
    if (next === undefined) return
    event.preventDefault()
    onChange(Math.max(0, Math.min(items.length - 1, next)))
  }

  return (
    <div
      ref={column} className="ph-tg-col" role="spinbutton" tabIndex={0} aria-label={label}
      aria-valuemin={0} aria-valuemax={items.length - 1} aria-valuenow={index} aria-valuetext={items[index]}
      onScroll={onScroll} onKeyDown={onKeyDown}
    >
      <div className="ph-tg-pad" />
      {items.map((item, i) => (
        <div key={item} className={i === index ? 'ph-tg-item is-on' : 'ph-tg-item'} onClick={() => onChange(i)}>{item}</div>
      ))}
      <div className="ph-tg-pad" />
    </div>
  )
}

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; name: string; together: Together }

export const ParentTogether = () => {
  const { childId } = useParams()
  const sample = isSampleMode(useLocation().search)
  const navigate = useNavigate()
  const parentName = useAuthStore((state) => state.user?.name)
  const [state, setState] = useState<State>({ status: 'loading' })
  const [tick, setTick] = useState(0)
  const retry = useCallback(() => setTick((value) => value + 1), [])
  const [day, setDay] = useState<number | null>(null)
  const [hour, setHour] = useState(3)
  const [minute, setMinute] = useState(2)
  const [half, setHalf] = useState(1)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let active = true
    setState({ status: 'loading' })
    loadFamily(sample, tick > 0)
      .then(async (family) => {
        const child = family.children.find((item) => item.id === childId)
        if (!child) throw new Error('Child not found')
        const together = await getTogether(child.id, sample)
        if (!active) return
        const slot = together.slot
        if (slot) {
          const [hours, minutes] = slot.time.split(':')
          setDay(slot.weekday)
          setHour((Number(hours) % 12 || 12) - 1)
          setMinute(Math.max(0, MINUTES.indexOf(minutes)))
          setHalf(Number(hours) < 12 ? 0 : 1)
        }
        setState({ status: 'ready', name: child.name, together })
      })
      .catch((error) => {
        console.error('Failed to load together time:', error)
        if (active) setState({ status: 'error' })
      })
    return () => { active = false }
  }, [childId, sample, tick])

  const home = togetherLink('/parent', sample)
  const close = <Link to={home} className="mb-back ph-back" aria-label="Close"><X size={24} aria-hidden="true" /></Link>

  if (state.status === 'loading') return <Stage>{close}<Skeleton /></Stage>
  if (state.status === 'error') return <Stage>{close}<LoadError message="We couldn't load together time." onRetry={retry} /></Stage>
  if (!state.together.available) {
    return (
      <Stage>
        {close}
        <div className="ph-center"><h1 className="ph-h">Together time is not ready yet</h1></div>
        <Dock label="Back to home" to={home} arrow={false} />
      </Stage>
    )
  }

  const { name, together } = state
  const hours24 = (Number(HOURS[hour]) % 12) + (half === 1 ? 12 : 0)
  const time = `${String(hours24).padStart(2, '0')}:${MINUTES[minute]}`
  const initial = (parentName || 'P').trim().charAt(0).toUpperCase()

  const save = () => {
    if (day === null || !childId) return
    setSaving(true)
    setFailed(false)
    saveTogether(childId, day, time, sample)
      .then(() => {
        setSelectedChildId(childId)
        navigate(home)
      })
      .catch((error) => {
        console.error('Failed to save together time:', error)
        setFailed(true)
        setSaving(false)
      })
  }

  const stop = () => {
    if (!childId) return
    setSaving(true)
    setFailed(false)
    stopTogether(childId, sample)
      .then(() => {
        setSelectedChildId(childId)
        navigate(home)
      })
      .catch((error) => {
        console.error('Failed to stop together time:', error)
        setFailed(true)
        setSaving(false)
      })
  }

  return (
    <Stage className="ph-w-together">
      <div className="ph-top ph-top-title">
        {close}
        <p className="ph-tg-title">Together time</p>
        <span className="ph-top-space" aria-hidden="true" />
      </div>
      <div className="ph-tg-body">
        <h1 className="ph-h ph-tg-q">When are you free to sit with {name}?</h1>
        <div className="ph-tg-days" role="group" aria-label="Day">
          {DAY_NAMES.map((dayName, index) => (
            <button key={dayName} type="button" className="ph-tg-day" aria-pressed={day === index} aria-label={dayName} onClick={() => setDay(index)}
              // Enter on the day already chosen is the green button.
              onKeyDown={(event) => { if (event.key === 'Enter' && day === index && !event.repeat && !saving) { event.preventDefault(); save() } }}
            >
              <i aria-hidden="true">{day === index ? initial : ''}</i>
              <span aria-hidden="true">{dayName.charAt(0)}</span>
            </button>
          ))}
        </div>
        <div className="ph-tg-wheel">
          <Wheel label="Hour" items={HOURS} index={hour} onChange={setHour} />
          <span className="ph-tg-colon" aria-hidden="true">:</span>
          <Wheel label="Minutes" items={MINUTES} index={minute} onChange={setMinute} />
          <Wheel label="am or pm" items={HALVES} index={half} onChange={setHalf} />
        </div>
        <div className="ph-tg-words">
          {together.usualTime && <p className="ph-tg-usual">{name} usually practises around {formatTime(together.usualTime)}</p>}
          <p className="ph-tg-why">
            Ask {name} to show you how to work it out.{together.remindersOn && <> We&rsquo;ll remind you on WhatsApp.</>}
          </p>
          {failed && <p className="ph-tg-error" role="alert">We couldn&rsquo;t save that. Please try again.</p>}
        </div>
      </div>
      <Dock
        label={day === null ? 'Pick a day' : `Set ${formatSlot(day, time)}`}
        onClick={save}
        disabled={day === null || saving}
        arrow={day !== null}
        ghost={together.slot && <GhostButton className="ph-ghost" onClick={stop} disabled={saving}>Stop Together time</GhostButton>}
      />
    </Stage>
  )
}
