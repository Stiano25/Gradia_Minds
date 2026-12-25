import { Fx } from '@/components/learner/lessonplayer/mathFraction'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { Check, Lock, Play, Search, X } from 'lucide-react'
import { useAuthStore } from '@/store/useAuthStore'
import { useLearnerPathMap } from '@/hooks/useLearnerPathMap'
import { isGrade1to3 } from '@/lib/complexityBands'
import type { PathMap } from '@/types'
import { GlobalSearchModal } from './GlobalSearchModal'

type State = 'done' | 'current' | 'locked'
type Row = { id: string; group: 'Topics' | 'Lessons'; title: string; context?: string; state: State; to: string }

const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
/** Every typed word must be the start of some word in the title (case-insensitive). */
const matches = (title: string, tokens: string[]) => {
  if (tokens.length === 0) return true
  const w = words(title)
  return tokens.every((t) => w.some((x) => x.startsWith(t)))
}

const buildRows = (map: PathMap | null, query: string): Row[] => {
  if (!map) return []
  const tokens = words(query)
  const topics: Row[] = []
  const lessons: Row[] = []
  for (const s of map.sections) {
    const hasCurrent = !!map.currentStepId && s.steps.some((st) => st.id === map.currentStepId)
    const done = s.total > 0 && s.done === s.total
    if (matches(s.title, tokens)) {
      topics.push({ id: `s-${s.key}`, group: 'Topics', title: s.title, state: done ? 'done' : hasCurrent ? 'current' : 'locked', to: `/learner/lessons?focus=${encodeURIComponent(s.key)}` })
    }
    if (tokens.length === 0) continue
    for (const st of s.steps) {
      if (!matches(st.title, tokens)) continue
      const isCurrent = st.id === map.currentStepId
      lessons.push({
        id: `l-${st.id}`,
        group: 'Lessons',
        title: st.title,
        context: s.title,
        state: isCurrent ? 'current' : st.state === 'done' ? 'done' : 'locked',
        to: isCurrent ? '/learner/learn' : `/learner/lessons?focus=${encodeURIComponent(st.id)}`,
      })
    }
  }
  return [...topics, ...lessons]
}

const StateIcon = ({ state }: { state: State }) =>
  state === 'done' ? (
    <Check size={16} strokeWidth={3} className="text-[#038A43]" aria-label="done" />
  ) : state === 'current' ? (
    <Play size={16} className="fill-[#FFC81E] text-[#FFC81E]" aria-label="you are here" />
  ) : (
    <Lock size={16} className="text-[#B5B1C7]" aria-label="not open yet" />
  )

const EngineSearchModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  // shares the engine cache with the rest of the frame: no network call per keystroke
  const { data } = useLearnerPathMap()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [sel, setSel] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const rows = useMemo(() => buildRows(data, query), [data, query])

  useEffect(() => {
    if (!isOpen) return
    setQuery('')
    setSel(0)
    const back = document.activeElement as HTMLElement | null
    const t = window.setTimeout(() => inputRef.current?.focus(), 30)
    return () => {
      window.clearTimeout(t)
      back?.focus?.()
    }
  }, [isOpen])
  useEffect(() => setSel(0), [query])
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-row="${sel}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [sel])

  // lock the page scroll while the search is open
  useEffect(() => {
    if (!isOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [isOpen])

  if (!isOpen) return null
  const go = (r: Row) => {
    navigate(r.to)
    onClose()
  }
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSel((i) => (i + 1) % Math.max(1, rows.length))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSel((i) => (i - 1 + rows.length) % Math.max(1, rows.length))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (rows[sel]) go(rows[sel])
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    } else if (e.key === 'Tab') {
      // focus trap: the input is the only stop, arrows move through the results
      e.preventDefault()
      inputRef.current?.focus()
    }
  }

  const q = query.trim()
  // rendered into document.body so the header's blur/stacking context cannot trap it
  return createPortal(
    <div className="fixed inset-0 z-[100]" onKeyDown={onKey}>
      <div className="fixed inset-0 bg-[rgba(30,27,46,.35)] backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search lessons"
        className="fixed left-0 top-0 w-full overflow-hidden border border-[#DDDBDA] bg-white font-lexend shadow-[0_20px_46px_rgba(20,20,19,.12)] max-sm:rounded-b-[14px] sm:left-1/2 sm:top-[12vh] sm:w-[560px] sm:max-w-[calc(100vw-24px)] sm:-translate-x-1/2 sm:rounded-[14px]"
      >
        <div className="flex h-[52px] items-center sm:h-12 gap-3 border-b border-[#E7E5E4] px-4">
          <Search size={16} className="shrink-0 text-[#6C727F]" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search topics and lessons"
            aria-label="Search topics and lessons"
            className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-[#1F2228] placeholder:text-[#6C727F] focus:outline-none"
          />
          <button type="button" onClick={onClose} aria-label="Close search" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#6C727F] hover:bg-[#F3F2F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#038A43]/40">
            <X size={16} aria-hidden />
          </button>
        </div>
        <div ref={listRef} className="max-h-[60vh] overflow-y-auto p-2" role="listbox" aria-label="Results">
          {rows.length === 0 ? (
            <p className="px-3 py-8 text-center text-[15px] text-[#6C727F]">No lessons match &lsquo;{q}&rsquo;</p>
          ) : (
            rows.map((r, i) => (
              <div key={r.id}>
                {(i === 0 || rows[i - 1].group !== r.group) && (
                  <p className="px-3 pb-1 pt-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-[#6C727F]">{r.group}</p>
                )}
                <div
                  data-row={i}
                  role="option"
                  aria-selected={i === sel}
                  onClick={() => go(r)}
                  onMouseEnter={() => setSel(i)}
                  className={`flex h-11 cursor-pointer items-center gap-3 rounded-[10px] px-3 text-[15px] text-[#1F2228] ${i === sel ? 'bg-[#F2F1F6]' : ''}`}
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center"><StateIcon state={r.state} /></span>
                  <span className="min-w-0 flex-1 truncate font-medium"><Fx text={r.title} /></span>
                  {r.context ? <span className="hidden shrink-0 truncate text-[13px] text-[#6C727F] sm:inline sm:max-w-[160px]">{r.context}</span> : null}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}

const isTyping = (t: EventTarget | null) => {
  const el = t as HTMLElement | null
  if (!el) return false
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable
}

/** Top-bar search: a field from 768px, an icon button on phones, Ctrl/Cmd+K to open. */
export const LearnerSearch = () => {
  const grade = useAuthStore((s) => s.user?.grade)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !isTyping(e.target)) {
        e.preventDefault()
        setOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  const close = () => setOpen(false)
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] text-[#6C727F] hover:bg-[rgba(148,163,184,0.10)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#038A43]/40 md:hidden"
      >
        <Search size={20} aria-hidden />
      </button>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search"
        className="hidden h-9 w-[200px] shrink-0 items-center gap-2 rounded-[10px] border border-[#E7E5E4] bg-white px-3 text-left hover:border-[#DDDBDA] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#038A43]/40 md:flex lg:w-[240px]"
      >
        <Search size={16} className="shrink-0 text-[#6C727F]" aria-hidden />
        <span className="flex-1 font-lexend text-[14px] text-[#6C727F]">Search</span>
        <kbd className="hidden rounded-md border border-[#E7E5E4] bg-[#F8F7F7] px-1.5 py-0.5 font-lexend text-xs font-semibold text-[#6C727F] lg:inline">Ctrl K</kbd>
      </button>
      {isGrade1to3(grade) ? <EngineSearchModal isOpen={open} onClose={close} /> : createPortal(<GlobalSearchModal isOpen={open} onClose={close} />, document.body)}
    </>
  )
}
