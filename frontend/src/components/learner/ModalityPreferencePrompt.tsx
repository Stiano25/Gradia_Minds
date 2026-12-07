import { useEffect, useState } from 'react'
import { ArrowRight, Check, Dumbbell, ListOrdered, Shapes, Shuffle, type LucideIcon } from 'lucide-react'
import { api } from '@/lib/api'
import type { LearnerModality } from '@/types'
import { Sheet } from '@/components/learner/catalog/Sheet'
import '@/styles/learner-pages.css'

const OPTIONS: { id: LearnerModality; label: string; hint: string; icon: LucideIcon; tone: string }[] = [
  { id: 'visual', label: 'Pictures & diagrams', hint: 'I understand best with graphics and labeled figures', icon: Shapes, tone: 'c-y' },
  { id: 'text_steps', label: 'Step-by-step text', hint: 'I like clear written steps and worked examples', icon: ListOrdered, tone: 'c-g' },
  { id: 'practice', label: 'Lots of practice', hint: 'I learn by doing short practice questions', icon: Dumbbell, tone: 'c-k' },
  { id: 'mixed', label: 'A bit of everything', hint: 'Mix it up for me', icon: Shuffle, tone: 'c-m' },
]

/** One-time modality preference prompt for the hybrid learner model. */
export const ModalityPreferencePrompt = () => {
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [selected, setSelected] = useState<LearnerModality>('mixed')

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const profile = (await api.learner.getProfile()) as {
          modalityPromptSeen?: boolean
          preferredModality?: LearnerModality
        }
        if (!cancelled && !profile.modalityPromptSeen) {
          setSelected(profile.preferredModality || 'mixed')
          setOpen(true)
        }
      } catch {
        // Profile table may not exist yet — fail quiet
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  const save = async (modality: LearnerModality) => {
    setSaving(true)
    try {
      await api.learner.updateProfile({
        preferredModality: modality,
        modalityPromptSeen: true,
      })
      setOpen(false)
    } catch (err) {
      console.error('Failed to save learning preference:', err)
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null

  return <ModalityPromptSheet selected={selected} saving={saving} onSelect={setSelected} onContinue={() => save(selected)} />
}

/** The sheet itself, with no profile loading or saving. The real prompt wraps this; the dev preview page renders it with fake props. */
export const ModalityPromptSheet = ({
  selected,
  saving,
  onSelect,
  onContinue,
}: {
  selected: LearnerModality
  saving: boolean
  onSelect: (id: LearnerModality) => void
  onContinue: () => void
}) => (
  <Sheet labelledBy="modality-title" modalPrompt>
    <h2 id="modality-title" className="lp-mh">
      How do you like to learn?
    </h2>
    <p className="lp-mp">Pick one. You can change this later — we also learn from how you do on quizzes.</p>
    <div className="lp-opts">
      {OPTIONS.map((opt) => {
        const Icon = opt.icon
        return (
          <button key={opt.id} type="button" className="lp-opt" aria-pressed={selected === opt.id} onClick={() => onSelect(opt.id)}>
            <span className={`lp-oi ${opt.tone}`}>
              <Icon strokeWidth={2} aria-hidden />
            </span>
            <span className="lp-ot">
              <b>{opt.label}</b>
              <small>{opt.hint}</small>
            </span>
            <span className="lp-ock" aria-hidden>
              <Check strokeWidth={3} />
            </span>
          </button>
        )
      })}
    </div>
    <button type="button" className="lp-cta" disabled={saving} onClick={onContinue}>
      {saving ? 'Saving...' : 'Continue'}
      <span className="ar">
        <ArrowRight strokeWidth={2.4} aria-hidden />
      </span>
    </button>
  </Sheet>
)
