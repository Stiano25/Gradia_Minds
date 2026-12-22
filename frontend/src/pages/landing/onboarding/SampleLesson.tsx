import { useEffect, useState } from 'react'
import { LessonPlayer } from '@/components/learner/lessonplayer/LessonPlayer'
import { Avatar } from '@/components/avatars'
import type { PlayerNode } from '@/pages/learner/player/types'
import { OnbFrame, ObError } from './OnbFrame'

/** The avatar in the approved pictures; the child picks their own on first login. */
export const SAMPLE_AVATAR = 'coder-f'

interface Props {
  nodeId: string
  name: string
  onFinish: (node: PlayerNode) => void
  onExit: () => void
}

/** The whole lesson, played by the parent. Reads only /player-data; nothing is sent or saved. */
export function SampleLesson({ nodeId, name, onFinish, onExit }: Props) {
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
      .then((j: PlayerNode) => live && setNode(j))
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [nodeId, attempt])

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
        onFinish: () => onFinish(node),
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
