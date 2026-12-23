import { useEffect, useState } from 'react'
import { LessonPlayer } from '@/components/learner/lessonplayer/LessonPlayer'
import { Avatar } from '@/components/avatars'
import type { PlayerNode } from '@/pages/learner/player/types'
import { OnbFrame, ObError } from './OnbFrame'

/** The avatar in the approved pictures; the child picks their own on first login. */
export const SAMPLE_AVATAR = 'coder-f'

/** The short try for each grade: one lesson and the I do screens (0-based) taken from it. */
const SAMPLES: Record<number, { nodeId: string; screens: number[] }> = {
  7: { nodeId: 'POW-7.01', screens: [0, 1, 3] },
  8: { nodeId: 'RATIO-8.05', screens: [1, 2, 5] },
  9: { nodeId: 'POW-9.01', screens: [1, 2, 4, 5] },
}

interface Props {
  grade: number
  name: string
  onFinish: () => void
  onExit: () => void
}

/** A few screens of one lesson, played by the parent. Reads only /player-data; nothing is sent or saved. */
export function SampleLesson({ grade, name, onFinish, onExit }: Props) {
  const { nodeId, screens } = SAMPLES[grade]
  const [node, setNode] = useState<PlayerNode | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let live = true
    setFailed(false)
    fetch(`/player-data/${nodeId}.json`)
      .then((r) => {
        if (!r.ok) throw new Error('missing')
        return r.json()
      })
      .then((j: PlayerNode) => live && setNode({ ...j, iDoScreens: screens.flatMap((i) => j.iDoScreens?.[i] ?? []) }))
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [nodeId, screens, attempt])

  if (!node)
    return (
      <OnbFrame onBack={onExit} onSubmit={() => setAttempt((n) => n + 1)} button="Try again" disabled={!failed}>
        {failed ? <ObError message="This lesson didn't load." /> : <p className="ob-lead">Loading the lesson...</p>}
      </OnbFrame>
    )

  return (
    <LessonPlayer
      key={node.nodeId}
      node={node}
      index={[]}
      sample={{
        onExit,
        onFinish,
        lastLabel: `Set up ${name}'s account`,
        chip: (
          <span className="ob-chip">
            <Avatar id={SAMPLE_AVATAR} size={28} />
            <span>Playing as {name}</span>
          </span>
        ),
      }}
    />
  )
}
