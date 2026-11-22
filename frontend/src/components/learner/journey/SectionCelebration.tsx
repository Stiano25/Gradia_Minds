import { useEffect, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { Award } from 'lucide-react'
import { SunButton } from '@/components/learner/FocusShell'
import { SectionSticker } from '@/components/learner/journey/SectionSticker'
import { useAuthStore } from '@/store/useAuthStore'
import { parseGradeNumber } from '@/lib/complexityBands'
import { isSectionDone, markSectionCelebrated, readCelebrated } from '@/lib/sectionCelebrated'
import type { PathMapSection } from '@/types'

const PIECES = [
  { cls: 'left-[-150px] top-[10px] h-4 w-4 rounded-full bg-[#FFC81E]', rot: '0deg', delay: '0s' },
  { cls: 'right-[-140px] top-[40px] h-5 w-2.5 rounded-sm bg-[var(--gradia-green)]', rot: '25deg', delay: '0.8s' },
  { cls: 'left-[-110px] bottom-[20px] h-2.5 w-5 rounded-sm bg-[#05BE55]', rot: '-20deg', delay: '1.5s' },
  { cls: 'right-[-100px] bottom-[0px] h-4 w-4 rounded-full bg-[#F9C97C]', rot: '0deg', delay: '2.2s' },
]

/** Calm "You did it!" card for a finished section: sticker, a little confetti, one way forward. */
const usePhone = () => {
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)')
    const on = () => setPhone(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return phone
}

export const SectionCelebrationCard = ({ section, onNext }: { section: PathMapSection; onNext: () => void }) => {
  const phone = usePhone()
  const size = phone ? 120 : 180
  // Grade 1 does not read: sticker, a badges icon and a Next arrow only (an unknown grade is treated as Grade 1)
  const g = parseGradeNumber(useAuthStore((s) => s.user?.grade))
  const grade1 = !(g >= 2)
  const title = section.title.trim().split(/\s+/).slice(0, 4).join(' ')
  return (
  <div className="flex w-full min-w-0 flex-col items-center gap-5 text-center" role="status" data-section-celebration={section.key}>
    <div className="relative">
      {PIECES.map((p, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={`sc-float pointer-events-none absolute max-sm:hidden ${p.cls}`}
          style={{ '--sc-rot': p.rot, animationDelay: p.delay } as CSSProperties}
        />
      ))}
      <div className="sc-pop flex items-center justify-center" style={{ height: size, width: size }}>
        <SectionSticker k={section.key} size={size} />
      </div>
    </div>
    {grade1 ? null : (
      <>
        <p className="font-encode text-[36px] font-extrabold leading-tight text-[#14111F] sm:text-[56px]">You did it!</p>
        <p className="font-lexend text-[22px] text-[#5F5C6E]">You won the {title} badge.</p>
      </>
    )}
    <Link
      to="/learner/badges"
      aria-label="See my badges"
      className="inline-flex min-h-14 min-w-14 items-center justify-center gap-2 px-3 font-lexend text-[18px] font-semibold text-[var(--gradia-ink)] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--gradia-green)]/40"
    >
      {grade1 ? <Award className="h-8 w-8" aria-hidden /> : 'See my badges'}
    </Link>
    <div className="w-full pt-2 sm:w-auto">
      <SunButton young={false} onClick={onNext}>
        {grade1 ? <span className="sr-only">Next</span> : 'Next'}
      </SunButton>
    </div>
  </div>
  )
}

const otherModalOpen = () =>
  typeof document !== 'undefined' && !!document.querySelector('[data-unit-celebration], [data-modal-prompt]')

/** Home, Grades 1 to 3: shows the celebration once for a finished section the child has not seen yet. */
export const SectionCelebrationModal = ({ sections }: { sections: PathMapSection[] }) => {
  const userId = useAuthStore((s) => s.user?.id)
  const [current, setCurrent] = useState<PathMapSection | null>(null)
  const [blocked, setBlocked] = useState(false)

  const pending = sections.find((s) => isSectionDone(s) && !readCelebrated(userId).includes(s.key)) ?? null

  // wait while another modal is open (checked now and every half second)
  useEffect(() => {
    if (!pending || current) return
    const check = () => {
      const open = otherModalOpen()
      setBlocked(open)
      if (!open) {
        markSectionCelebrated(userId, pending.key)
        setCurrent(pending)
      }
    }
    check()
    const t = window.setInterval(check, 500)
    return () => window.clearInterval(t)
  }, [pending, current, userId])

  if (!current || blocked) return null

  const done = () => setCurrent(null)

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#14111F]/40 p-4" role="dialog" aria-label={`${current.title} badge won`}>
      <div className="max-h-full w-full max-w-[420px] overflow-y-auto rounded-[28px] bg-white px-4 py-6 shadow-[0_20px_60px_rgba(30,27,46,.25)] sm:max-w-2xl sm:px-6 sm:py-10">
        <SectionCelebrationCard section={current} onNext={done} />
      </div>
    </div>
  )
}
