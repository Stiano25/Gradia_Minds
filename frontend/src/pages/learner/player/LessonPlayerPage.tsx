import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { api } from '@/lib/api'
import { DarkStage } from '@/components/stage/DarkStage'
import { LessonPlayer } from '@/components/learner/lessonplayer/LessonPlayer'
import { ReadLogGate } from '@/components/learner/lessonplayer/ReadLogPanel'
import { Arriving, Piece, ProblemPage } from '@/components/learner/states/States'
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

export function LessonPlayerPage() {
  const { nodeId } = useParams<{ nodeId: string }>()
  const navigate = useNavigate()
  const [node, setNode] = useState<PlayerNode | null>(null)
  const [index, setIndex] = useState<PlayerIndexEntry[]>([])
  const [accessChecked, setAccessChecked] = useState(false)
  const [error, setError] = useState<false | 'missing' | 'network'>(false)
  const [attempt, setAttempt] = useState(0)
  const [loadMs, setLoadMs] = useState<number | null>(null)

  useEffect(() => {
    let live = true
    setAccessChecked(false)
    api.payments.getSubscription()
      .then((res) => {
        if (!live) return
        if (res.access && !res.access.allowed) {
          navigate('/subscription-required', { replace: true })
          return
        }
        setAccessChecked(true)
      })
      .catch((err: { status?: number }) => {
        if (!live) return
        if (err?.status === 402) {
          navigate('/subscription-required', { replace: true })
          return
        }
        setAccessChecked(true)
      })
    return () => { live = false }
  }, [navigate, nodeId])

  useEffect(() => {
    if (!accessChecked) return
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
      .catch((e: unknown) => live && setError(e instanceof Error && e.message === 'missing' ? 'missing' : 'network'))
    loadIndex().then((i) => live && setIndex(i))
    return () => {
      live = false
    }
  }, [accessChecked, nodeId, attempt])

  if (error === 'network') {
    return (
      <div className="mx-auto max-w-xl px-4 py-6 font-sans text-[#14111F]">
        <ProblemPage kind="load" countdown={false} onRetry={() => setAttempt((n) => n + 1)} />
      </div>
    )
  }
  if (error) {
    return (
      <DarkStage
        framed
        footer={
          <>
            <Link to="/learner" className="gs-btn">
              Go to dashboard
              <span className="gs-chip">
                <ArrowRight strokeWidth={2.5} aria-hidden />
              </span>
            </Link>
            <button type="button" onClick={() => navigate(-1)} className="gs-ghost">
              Back
            </button>
          </>
        }
      >
        <span className="gs-tag">404</span>
        <h1 className="gs-h">We can't find that page</h1>
        <p className="gs-p">The link may have moved. Let us take you somewhere safe.</p>
      </DarkStage>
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
