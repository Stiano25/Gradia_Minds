import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { GreenStage } from '@/components/learner/progress/GreenStage'
import { LessonPlayer } from '@/components/learner/lessonplayer/LessonPlayer'
import { ReadLogGate } from '@/components/learner/lessonplayer/ReadLogPanel'
import { Arriving, Piece } from '@/components/learner/states/States'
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
      <GreenStage>
        <span className="ls-stage-tag">404</span>
        <h1>We can't find that page</h1>
        <p>The link may have moved. Let us take you somewhere safe.</p>
        <div className="ls-stage-acts">
          <Link to="/learner" className="ls-yb">
            Go to dashboard
            <ArrowRight strokeWidth={2.25} aria-hidden />
          </Link>
        </div>
      </GreenStage>
    )
  }
  if (!node)
    return (
      <div className="mx-auto max-w-xl px-4 py-6 font-sans">
        <Arriving>
          <Piece style={{ height: 120, borderRadius: 22 }} />
          <Piece style={{ height: 12, marginTop: 20 }} />
          <Piece style={{ height: 150, marginTop: 20, borderRadius: 22 }} />
          <Piece style={{ height: 56, marginTop: 20, borderRadius: 18 }} />
        </Arriving>
      </div>
    )
  return (
    <>
      <ReadLogGate />
      <LessonPlayer key={node.nodeId} node={node} index={index} loadMs={loadMs} />
    </>
  )
}
