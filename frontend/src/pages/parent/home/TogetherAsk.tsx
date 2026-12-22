import { useState } from 'react'
import { answerTogether, type Obstacle, type Outcome, type TogetherSlot } from './togetherApi'

/** "Did it happen?" on the parent home, once the chosen time has passed. */
export const TogetherAsk = ({ childId, name, sample, onAnswered }: {
  childId: string
  name: string
  sample: boolean
  onAnswered: (childId: string, slot: TogetherSlot) => void
}) => {
  const [why, setWhy] = useState(false)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)

  const answer = (outcome: Outcome, obstacle?: Obstacle) => {
    setSaving(true)
    setFailed(false)
    answerTogether(childId, outcome, obstacle, sample)
      .then((slot) => onAnswered(childId, slot))
      .catch((error) => {
        console.error('Failed to save the together time answer:', error)
        setFailed(true)
        setSaving(false)
      })
  }

  const obstacles: [Obstacle, string][] = [
    ['no_time', 'No time'],
    ['child_tired', `${name} was tired`],
    ['forgot', 'I forgot'],
    ['no_phone_or_data', 'No phone or data'],
    ['other', 'Something else'],
  ]

  return (
    <section className={why ? 'ph-tg-ask is-why' : 'ph-tg-ask'}>
      <p className="ph-tg-askq">Did it happen?</p>
      <div className="ph-tg-answers">
        {why
          ? obstacles.map(([key, label]) => (
            <button key={key} type="button" className="ph-tg-btn" disabled={saving} onClick={() => answer('did_not_happen', key)}>{label}</button>
          ))
          : (
            <>
              <button type="button" className="ph-tg-btn" disabled={saving} onClick={() => answer('happened')}>We did it</button>
              <button type="button" className="ph-tg-btn" disabled={saving} onClick={() => setWhy(true)}>Not this time</button>
            </>
          )}
      </div>
      {failed && <p className="ph-tg-error" role="alert">We couldn&rsquo;t save that. Please try again.</p>}
    </section>
  )
}
