import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'
import { LearnerCard } from '@/components/learner/cards/LearnerCard'
import type { NextNodeTask } from '@/components/learner/home/homeData'
import { cleanTitle } from '@/components/learner/cards/cardData'
import { api } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import '@/styles/learner-home.css'
import '@/styles/first-card.css'

/** Shown once, straight after the child's first PIN: the first lesson's card, still a pencil sketch. */
export const LoginLearnerFirstCard = () => {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const [task, setTask] = useState<NextNodeTask | null>(null)

  useEffect(() => {
    if (!user) return undefined
    let live = true
    const home = () => navigate('/learner', { replace: true })
    api.learner
      .getNextTask()
      .then((res) => {
        if (!live) return
        const t = res as NextNodeTask | null
        // No recommended lesson to show (or a younger grade's plan): straight to the home.
        if (t && t.nodeId) setTask(t)
        else home()
      })
      .catch(() => live && home())
    return () => {
      live = false
    }
  }, [user, navigate])

  // Enter is the green button, also before anything has focus.
  useEffect(() => {
    if (!task) return undefined
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.repeat && e.target === document.body) navigate(task.href || `/learner/player/${task.nodeId}`, { replace: true })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [task, navigate])

  if (!user) return <Navigate to="/login/learner" replace />

  return (
    <main className="fc">
      <Logo variant="horizontal" tone="dark" className="fc-logo" />
      {task && (
        <>
          <div className="fc-card">
            <LearnerCard
              size="large"
              state="sketch"
              familyId={task.familyId}
              title={cleanTitle(task.title || 'Your first lesson')}
              meta={`${task.grade ? `Grade ${task.grade} · ` : ''}Maths`}
              bar={{ done: 0 }}
            />
          </div>
          <div className="fc-say">
            <h1>Your first card</h1>
            <p>It's a sketch for now. Finish the 3 steps and it's coloured in and yours.</p>
          </div>
          <button type="button" className="fc-go" onClick={() => navigate(task.href || `/learner/player/${task.nodeId}`, { replace: true })}>
            Start the lesson
            <span aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h15M13 5.5 19.5 12 13 18.5" /></svg>
            </span>
          </button>
        </>
      )}
    </main>
  )
}

export default LoginLearnerFirstCard
