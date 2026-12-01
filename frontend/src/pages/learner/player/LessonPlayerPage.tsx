import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { LessonPlayer } from '@/components/learner/lessonplayer/LessonPlayer'
import { ReadLogGate } from '@/components/learner/lessonplayer/ReadLogPanel'
import type { PlayerIndexEntry, PlayerNode } from './types'

async function loadIndex(): Promise<PlayerIndexEntry[]> {
  try {
    const r = await fetch('/player-data/index.json')
    if (!r.ok) return []
    const j = await r.json()
    return Array.isArray(j) ? (j as PlayerIndexEntry[]) : []
  } catch {
    return []
  }
}

export function LessonPlayerIndex() {
  const [index, setIndex] = useState<PlayerIndexEntry[] | null>(null)
  useEffect(() => {
    loadIndex().then(setIndex)
  }, [])
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-6 font-sans text-[#14111F]">
      <ReadLogGate />
      <h1 className="text-2xl font-semibold">Maths lessons</h1>
      {index === null ? (
        <p className="mt-4">Loading…</p>
      ) : index.length === 0 ? (
        <p className="mt-4">No lessons are available yet.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {index.map((e) => (
            <li key={e.nodeId}>
              <Link
                to={`/learner/player/${e.nodeId}`}
                className="flex min-h-[44px] flex-col rounded-xl border border-gray-200 bg-white px-4 py-3 active:bg-[#E7F9EE]"
              >
                <span className="text-xs text-[#038A43]">{e.nodeId}</span>
                <span className="text-base font-semibold">{e.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function LessonPlayerPage() {
  const { nodeId } = useParams<{ nodeId: string }>()
  const [node, setNode] = useState<PlayerNode | null>(null)
  const [index, setIndex] = useState<PlayerIndexEntry[]>([])
  const [error, setError] = useState(false)
  const [loadMs, setLoadMs] = useState<number | null>(null)

  useEffect(() => {
    let live = true
    const t0 = performance.now()
    setNode(null)
    setError(false)
    fetch(`/player-data/${nodeId}.json`)
      .then((r) => {
        if (!r.ok) throw new Error('missing')
        return r.json()
      })
      .then((j: PlayerNode) => {
        if (!live) return
        setLoadMs(Math.round(performance.now() - t0))
        setNode(j)
      })
      .catch(() => live && setError(true))
    loadIndex().then((i) => live && setIndex(i))
    return () => {
      live = false
    }
  }, [nodeId])

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-6 font-sans text-[#14111F]">
        <p>That lesson could not be found.</p>
        <Link to="/learner/player" className="mt-3 flex min-h-[44px] items-center text-[#038A43] underline">
          Back to lessons
        </Link>
      </div>
    )
  }
  if (!node) return <p className="px-4 py-6 font-sans">Loading…</p>
  return (
    <>
      <ReadLogGate />
      <LessonPlayer key={node.nodeId} node={node} index={index} loadMs={loadMs} />
    </>
  )
}
