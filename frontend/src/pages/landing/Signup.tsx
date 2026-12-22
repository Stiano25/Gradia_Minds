import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { NOTICE_VERSION } from '@/lib/noticeVersion'
import type { PlayerIndexEntry, PlayerNode } from '@/pages/learner/player/types'
import { GradeStep, NameStep, SubjectStep } from './onboarding/ChildSteps'
import { PickStep } from './onboarding/PickStep'
import { SampleLesson } from './onboarding/SampleLesson'
import { RecapStep } from './onboarding/RecapStep'
import { PasswordStep, TextStep } from './onboarding/AccountSteps'
import { GidStep } from './onboarding/GidStep'
import { ConsentStep } from './onboarding/ConsentStep'
import { markConsented, writeChildPrefill } from './onboarding/prefill'

const DRAFT_KEY = 'gradia-signup-draft'
const STEPS = ['child', 'grade', 'subject', 'pick', 'sample', 'recap', 'name', 'email', 'phone', 'password', 'gid', 'consent'] as const
type Step = (typeof STEPS)[number]

interface Draft {
  name: string
  email: string
  phone: string
  step: Step
  childName: string
  grade: number | null
  nodeId: string
  gid: string
  /** The parent finished the sample lesson (rather than skipping it). */
  played: boolean
}

// Passwords and consent ticks are never stored.
const readDraft = (): Draft => {
  let d: Partial<Record<keyof Draft, unknown>> = {}
  try {
    d = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || '{}') || {}
  } catch {
    /* start empty */
  }
  const str = (v: unknown) => (typeof v === 'string' ? v : '')
  const grade = [7, 8, 9].includes(d.grade as number) ? (d.grade as number) : null
  const childName = str(d.childName)
  const nodeId = str(d.nodeId)
  let step: Step = STEPS.includes(d.step as Step) ? (d.step as Step) : 'child'
  // passwords are not stored, so never resume past the password step
  if (STEPS.indexOf(step) > STEPS.indexOf('password')) step = 'password'
  if (!childName.trim()) step = 'child'
  else if (!grade && step !== 'child') step = 'grade'
  else if ((step === 'sample' || step === 'recap') && !nodeId) step = 'pick'
  return { name: str(d.name), email: str(d.email), phone: str(d.phone), step, childName, grade, nodeId, gid: str(d.gid), played: d.played === true }
}

export const Signup = () => {
  const navigate = useNavigate()
  const register = useAuthStore((state) => state.register)

  const [draft] = useState(readDraft)
  const [step, setStep] = useState<Step>(draft.step)
  const [childName, setChildName] = useState(draft.childName)
  const [grade, setGrade] = useState(draft.grade)
  const [nodeId, setNodeId] = useState(draft.nodeId)
  const [gid, setGid] = useState(draft.gid)
  const [played, setPlayed] = useState(draft.played)
  const [name, setName] = useState(draft.name)
  const [email, setEmail] = useState(draft.email)
  const [phone, setPhone] = useState(draft.phone)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isAdult, setIsAdult] = useState(false)
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false)
  const [whatsappOptIn, setWhatsappOptIn] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [index, setIndex] = useState<PlayerIndexEntry[] | null>(null)
  const [indexError, setIndexError] = useState('')
  const [indexTry, setIndexTry] = useState(0)
  const [node, setNode] = useState<PlayerNode | null>(null)

  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ name, email, phone, step, childName, grade, nodeId, gid, played }))
    } catch {
      /* storage unavailable: skip */
    }
  }, [name, email, phone, step, childName, grade, nodeId, gid, played])

  useEffect(() => {
    let live = true
    setIndexError('')
    fetch('/player-data/index.json')
      .then((r) => {
        if (!r.ok) throw new Error('index')
        return r.json()
      })
      .then((j: PlayerIndexEntry[]) => live && setIndex(j))
      .catch(() => live && setIndexError("The lessons didn't load. Press the button to try again."))
    return () => {
      live = false
    }
  }, [indexTry])

  // After a refresh on the recap, read the lesson again for its steps.
  useEffect(() => {
    if (step !== 'recap' || node?.nodeId === nodeId) return
    let live = true
    fetch(`/player-data/${nodeId}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('missing'))))
      .then((j: PlayerNode) => live && setNode(j))
      .catch(() => live && setStep('pick'))
    return () => {
      live = false
    }
  }, [step, nodeId, node])

  // The chosen grade's lessons (the grade is the digit after the dash), a ratio lesson first.
  const lessons = useMemo(() => {
    const list = (index ?? []).filter((e) => e.nodeId.split('-')[1]?.[0] === String(grade))
    const lead = list.find((e) => e.nodeId.startsWith('RATIO-')) ?? list[0]
    return lead ? [lead, ...list.filter((e) => e !== lead)] : []
  }, [index, grade])
  const chosen = lessons.find((l) => l.nodeId === nodeId) ?? lessons[0]

  const child = childName.trim()
  const go = (s: Step) => {
    setError('')
    setStep(s)
  }
  const progress = (STEPS.indexOf(step) + 1) / STEPS.length

  const check = (s: Step): string => {
    if (s === 'child' && !child) return "Please enter your child's first name."
    if (s === 'child' && child.length < 2) return 'Please enter at least 2 letters.'
    if (s === 'name' && !name.trim()) return 'Please enter your full name.'
    if (s === 'email' && !email.trim()) return 'Please enter your email address.'
    if (s === 'email' && !/^\S+@\S+\.\S+$/.test(email.trim())) return 'Please check your email address.'
    if (s === 'phone' && !phone.trim()) return 'Please enter your M-Pesa phone number.'
    if (s === 'password') {
      if (!password) return 'Please create a password.'
      if (password.length < 6) return 'Password should be at least 6 characters.'
      if (password !== confirmPassword) return 'Passwords do not match.'
    }
    return ''
  }
  const advance = (to: Step) => () => {
    const problem = check(step)
    if (problem) return setError(problem)
    go(to)
  }

  const createAccount = async () => {
    setError('')
    for (const s of ['child', 'name', 'email', 'phone', 'password'] as const) {
      const problem = check(s)
      if (problem) {
        setStep(s)
        return setError(problem)
      }
    }
    if (!isAdult || !acceptedPrivacy || !grade) return

    setLoading(true)
    try {
      const result = await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone: phone.trim(),
        whatsapp_opt_in: whatsappOptIn,
        is_adult: true,
        privacy_accepted: true,
        privacy_version: NOTICE_VERSION,
      })

      if (!result.success) {
        setError('Registration failed. Please try again.')
        setLoading(false)
        return
      }

      // Adding the child needs the parent PIN, set on the next page: carry the child's details there.
      if (result.user) {
        writeChildPrefill({ name: child, gid, grade, parentId: result.user.id })
        markConsented(result.user.id)
      }
      try {
        sessionStorage.removeItem(DRAFT_KEY)
      } catch {
        /* ignore */
      }
      navigate('/profiles', { replace: true })
    } catch (err: any) {
      console.error('Registration error:', err)
      setError(err.message || 'Failed to create account. Please check your details.')
      setLoading(false)
    }
  }

  const edit = (set: (v: string) => void) => (v: string) => {
    set(v)
    setError('')
  }

  switch (step) {
    case 'child':
      return <NameStep progress={progress} onBack={() => navigate('/login')} onNext={advance('grade')} value={childName} onChange={edit(setChildName)} error={error} />
    case 'grade':
      return (
        <GradeStep
          progress={progress}
          onBack={() => go('child')}
          onNext={() => go('subject')}
          name={child}
          grade={grade}
          onChange={(g) => {
            if (g !== grade) {
              setNodeId('')
              setPlayed(false)
            }
            setGrade(g)
          }}
        />
      )
    case 'subject':
      return (
        <SubjectStep
          progress={progress}
          onBack={() => go('grade')}
          onNext={() => (indexError ? setIndexTry((n) => n + 1) : go('pick'))}
          onSkip={() => {
            setPlayed(false)
            go('name')
          }}
          name={child}
          grade={grade as number}
          count={index ? lessons.length : null}
          error={indexError}
        />
      )
    case 'pick':
      return (
        <PickStep
          progress={progress}
          onBack={() => go('subject')}
          onNext={() => {
            if (!chosen) return
            setNodeId(chosen.nodeId)
            go('sample')
          }}
          grade={grade as number}
          lessons={lessons}
          selected={chosen?.nodeId ?? ''}
          onSelect={setNodeId}
          error={indexError}
        />
      )
    case 'sample':
      return (
        <SampleLesson
          nodeId={nodeId}
          name={child}
          onExit={() => go('pick')}
          onFinish={(finished) => {
            setNode(finished)
            setPlayed(true)
            go('recap')
          }}
        />
      )
    case 'recap':
      return node ? <RecapStep progress={progress} onNext={() => go('name')} name={child} node={node} index={index ?? []} /> : null
    case 'name':
      return (
        <TextStep
          key="name"
          progress={progress}
          onBack={() => go(played && nodeId ? 'recap' : 'subject')}
          onNext={advance('email')}
          error={error}
          title="And your name?"
          lead="Now your own account."
          field={{ label: 'Full name', value: name, onChange: (e) => edit(setName)(e.currentTarget.value), autoComplete: 'name' }}
        />
      )
    case 'email':
      return (
        <TextStep
          key="email"
          progress={progress}
          onBack={() => go('name')}
          onNext={advance('phone')}
          error={error}
          title="Your email?"
          lead="You will log in with it."
          field={{ label: 'Email', type: 'email', value: email, onChange: (e) => edit(setEmail)(e.currentTarget.value), autoComplete: 'email' }}
        />
      )
    case 'phone':
      return (
        <TextStep
          key="phone"
          progress={progress}
          onBack={() => go('email')}
          onNext={advance('password')}
          error={error}
          title="Your M-Pesa number?"
          lead="For M-Pesa payments."
          field={{ label: 'M-Pesa phone number', type: 'tel', value: phone, onChange: (e) => edit(setPhone)(e.currentTarget.value), autoComplete: 'tel' }}
          whatsapp={{ checked: whatsappOptIn, onChange: setWhatsappOptIn }}
        />
      )
    case 'password':
      return (
        <PasswordStep
          progress={progress}
          onBack={() => go('phone')}
          onNext={advance('gid')}
          error={error}
          password={password}
          confirm={confirmPassword}
          onPassword={edit(setPassword)}
          onConfirm={edit(setConfirmPassword)}
        />
      )
    case 'gid':
      return <GidStep progress={progress} onBack={() => go('password')} onNext={() => go('consent')} name={child} value={gid} onChange={setGid} />
    case 'consent':
      return (
        <ConsentStep
          progress={progress}
          onBack={() => go('gid')}
          onNext={() => void createAccount()}
          name={child}
          isAdult={isAdult}
          onAdult={setIsAdult}
          accepted={acceptedPrivacy}
          onAccepted={setAcceptedPrivacy}
          loading={loading}
          error={error}
        />
      )
  }
}

export default Signup
