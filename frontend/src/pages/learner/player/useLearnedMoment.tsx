import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '@/lib/api'
import type { LearnerNodeCatalog, LearnerNodeChoice } from '@/lib/api'
import { DeckCompleteStage, EarnedCardStage } from '@/components/learner/celebrations/CardMoments'
import { flush } from './answerQueue'

const isLearned = (l: LearnerNodeChoice) => l.mastered || (!!l.started && !l.inProgress)

const fetchCatalog = async (): Promise<LearnerNodeCatalog | null> => {
  try {
    return await api.learner.getNodeCatalog()
  } catch {
    return null
  }
}

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms))

/**
 * The "Learned" and "Deck complete" moments for the node player. Reads the catalog when the lesson opens, and again
 * in the background once a round is done. Shows the moment only when the round has just made this lesson Learned,
 * and only when the learner leaves the round-done screen. Any failure leaves the player exactly as it was.
 */
export function useLearnedMoment(opts: { nodeId: string; title: string; steps: string[]; roundDone: boolean; off?: boolean }) {
  const { nodeId, title, steps, roundDone, off } = opts
  const navigate = useNavigate()
  const before = useRef<Promise<LearnerNodeCatalog | null> | null>(null)
  const shown = useRef(false)
  const [after, setAfter] = useState<LearnerNodeCatalog | null>(null)
  const [stage, setStage] = useState<'card' | 'deck' | null>(null)
  const [base, setBase] = useState<LearnerNodeCatalog | null>(null)
  const [kind, setKind] = useState({ mastered: false, learnedBefore: false })

  useEffect(() => {
    let dead = false
    before.current = off ? Promise.resolve(null) : fetchCatalog()
    setBase(null)
    void before.current.then((c) => { if (!dead) setBase(c) })
    shown.current = false
    setAfter(null)
    setStage(null)
    return () => {
      dead = true
    }
  }, [nodeId])

  useEffect(() => {
    if (!roundDone) {
      setAfter(null)
      return
    }
    let dead = false
    void (async () => {
      const base = await before.current
      const was = base?.lessons?.find((l) => l.nodeId === nodeId)
      if (!base || !was || was.mastered) return
      // Already Learned: the only moment left is Mastered.
      const learnedBefore = isLearned(was)
      try {
        await flush()
      } catch {
        /* ignore */
      }
      for (let i = 0; i < 3 && !dead; i++) {
        const cat = await fetchCatalog()
        const now = cat?.lessons.find((l) => l.nodeId === nodeId)
        if (cat && now && (learnedBefore ? now.mastered : isLearned(now))) {
          if (!dead) {
            setAfter(cat)
            setKind({ mastered: now.mastered, learnedBefore })
          }
          return
        }
        if (i < 2) await wait(1500)
      }
    })()
    return () => {
      dead = true
    }
  }, [roundDone, nodeId])

  const me = after?.lessons.find((l) => l.nodeId === nodeId)
  const family = me ? after!.lessons.filter((l) => l.familyId === me.familyId && l.grade === me.grade) : []
  const deckDone = family.length > 0 && family.every(isLearned)
  const myIdx = family.findIndex((l) => l.nodeId === nodeId)
  const next = family.slice(myIdx + 1).find((l) => !isLearned(l)) ?? null

  const own = base?.lessons?.find((l) => l.nodeId === nodeId)
  /** This lesson's card: family and grade, for the pencil card on round done. */
  const card = own ? { family: own.familyName, familyId: own.familyId, grade: own.grade } : undefined
  const toLessons = () => navigate('/learner/lessons')

  /** Wrap an exit action of the round-done screen: show the moment first when it applies. */
  const gate = useCallback(
    (run: () => void) => () => {
      if (after && me && !shown.current) {
        shown.current = true
        setStage('card')
        return
      }
      run()
    },
    [after, me],
  )

  let node: ReactNode = null
  if (stage === 'card' && me) {
    node = (
      <EarnedCardStage
        kind={kind.mastered ? 'mastered' : 'learned'}
        title={title}
        family={me.familyName}
        familyId={me.familyId}
        grade={me.grade}
        steps={steps}
        deck={family.length ? { n: family.filter(isLearned).length - (kind.learnedBefore ? 0 : 1), total: family.length } : undefined}
        counted={kind.learnedBefore}
        addLabel={kind.learnedBefore ? 'See my deck' : 'Add to my deck'}
        onClose={toLessons}
        onAdd={() => {
          if (deckDone && !kind.learnedBefore) setStage('deck')
          else navigate('/learner/lessons', { state: { justLearned: nodeId } })
        }}
        secondaryLabel={next ? 'Start the next lesson' : undefined}
        onSecondary={next ? () => navigate(`/learner/player/${next.nodeId}`) : undefined}
      />
    )
  } else if (stage === 'deck' && me) {
    node = (
      <DeckCompleteStage
        family={me.familyName}
        grade={me.grade}
        lessons={family.map((l) => ({ title: l.title, familyId: l.familyId }))}
        doneLabel="See my deck"
        onDone={() => navigate('/learner/lessons', { state: { justLearned: nodeId, deckComplete: true } })}
        onClose={toLessons}
      />
    )
  }
  /** The card moment comes next: the round just done made this lesson Learned or Mastered. */
  const pending = !!after && !!me && !shown.current
  return { gate, stage: node, card, pending }
}
