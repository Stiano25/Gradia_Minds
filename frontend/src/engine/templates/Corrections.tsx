import { useMemo, useState } from 'react'
import { EngineLessonBlock, type ItemResult } from '../components/EngineLessonBlock'
import type { EngineLessonItem, EngineLessonPlan } from '../lessonPlan'

/**
 * B7. After an activity, each question the child missed comes back exactly as it was first asked (the same item payload),
 * then the same item is shown as a worked example so the right answer is revealed. Corrections are never scored:
 * the caller saves them as attempt mode `correction`, and they never change the round result.
 * The wording is gentle: no red, no "wrong".
 */
export type CorrectionResult = { item: EngineLessonItem; result: ItemResult }

const planOf = (item: EngineLessonItem): EngineLessonPlan => ({
  version: 1,
  items: [{ ...item, section: undefined }],
  notEngine: [],
})

export const Corrections = ({
  items,
  young,
  onDone,
}: {
  items: EngineLessonItem[]
  young: boolean
  onDone: (results: CorrectionResult[]) => void
}) => {
  const [index, setIndex] = useState(0)
  const [stage, setStage] = useState<'ask' | 'reveal'>('ask')
  const [results, setResults] = useState<CorrectionResult[]>([])
  const item = items[index]
  const askPlan = useMemo(() => (item ? planOf(item) : null), [item])
  const revealPlan = useMemo(() => (item ? planOf({ ...item, id: `${item.id}-answer`, mode: 'show' }) : null), [item])
  if (!item || !askPlan || !revealPlan) return null

  const advance = (all: CorrectionResult[]) => {
    if (index + 1 >= items.length) onDone(all)
    else {
      setIndex(index + 1)
      setStage('ask')
    }
  }

  if (stage === 'ask') {
    return (
      <EngineLessonBlock
        key={`ask-${index}`}
        plan={askPlan}
        systemDriven
        focus={{ title: "Let's look at this one again", young }}
        breakAtEnd={false}
        onItemResult={(it, r) => setResults((list) => [...list, { item: it, result: r }])}
        onDone={() => setStage('reveal')}
      />
    )
  }
  return (
    <EngineLessonBlock
      key={`reveal-${index}`}
      plan={revealPlan}
      systemDriven
      focus={{ title: 'Here is the answer', young }}
      breakAtEnd={false}
      onDone={() => advance(results)}
    />
  )
}
