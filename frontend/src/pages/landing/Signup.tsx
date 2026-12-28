import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { NOTICE_VERSION } from '@/lib/noticeVersion'
import { BirthdayStep, GradeStep, NameStep } from './onboarding/ChildSteps'
import { SampleLesson } from './onboarding/SampleLesson'
import { PasswordStep, TextStep } from './onboarding/AccountSteps'
import { ConsentStep } from './onboarding/ConsentStep'
import { markConsented, writeChildPrefill } from './onboarding/prefill'
import { birthdayProblem, phoneProblem, serverFieldProblem } from './onboarding/checks'

const DRAFT_KEY = 'gradia-signup-draft'
const STEPS = ['child', 'birthday', 'grade', 'sample', 'name', 'email', 'phone', 'password', 'consent'] as const
type Step = (typeof STEPS)[number]

interface Draft {
  name: string
  email: string
  phone: string
  step: Step
  childName: string
  grade: number | null
  birthMonth: number | ''
  birthYear: number | ''
  /** The parent finished the sample lesson (rather than skipping it). */
  played: boolean
}

/** Step ids from the earlier, longer sign-up, so a stored draft resumes close to where it was. */
const OLD_STEPS: Record<string, Step> = { subject: 'grade', pick: 'grade', recap: 'name', gid: 'password' }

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
  const num = (v: unknown): number | '' => (typeof v === 'number' ? v : '')
  let step: Step = STEPS.includes(d.step as Step) ? (d.step as Step) : OLD_STEPS[str(d.step)] ?? 'child'
  // passwords are not stored, so never resume past the password step
  if (STEPS.indexOf(step) > STEPS.indexOf('password')) step = 'password'
  if (!childName.trim()) step = 'child'
  else if (!grade && step !== 'child' && step !== 'birthday') step = 'grade'
  return { name: str(d.name), email: str(d.email), phone: str(d.phone), step, childName, grade, birthMonth: num(d.birthMonth), birthYear: num(d.birthYear), played: d.played === true }
}

export const Signup = () => {
  const navigate = useNavigate()
  const register = useAuthStore((state) => state.register)

  const [draft] = useState(readDraft)
  const [step, setStep] = useState<Step>(draft.step)
  const [childName, setChildName] = useState(draft.childName)
  const [grade, setGrade] = useState(draft.grade)
  const [birthMonth, setBirthMonth] = useState(draft.birthMonth)
  const [birthYear, setBirthYear] = useState(draft.birthYear)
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
  /** A field is being put right after the last step: its button finishes the sign-up. */
  const [fixing, setFixing] = useState(false)

  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ name, email, phone, step, childName, grade, birthMonth, birthYear, played }))
    } catch {
      /* storage unavailable: skip */
    }
  }, [name, email, phone, step, childName, grade, birthMonth, birthYear, played])

  const child = childName.trim()
  const go = (s: Step) => {
    setError('')
    setStep(s)
  }
  const progress = (STEPS.indexOf(step) + 1) / STEPS.length

  const check = (s: Step): string => {
    if (s === 'child' && !child) return "Please enter your child's first name."
    if (s === 'child' && child.length < 2) return 'Please enter at least 2 letters.'
    if (s === 'birthday') return birthdayProblem(birthMonth, birthYear)
    if (s === 'name' && !name.trim()) return 'Please enter your full name.'
    if (s === 'email' && !email.trim()) return 'Please enter your email address.'
    if (s === 'email' && !/^\S+@\S+\.\S+$/.test(email.trim())) return 'Please check your email address.'
    if (s === 'phone') return phoneProblem(phone)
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
    if (fixing) return void createAccount()
    go(to)
  }
  /** Back to the one field that is wrong, with everything else kept. */
  const fix = (s: Step, problem: string) => {
    setFixing(true)
    setStep(s)
    setError(problem)
    setLoading(false)
  }

  const createAccount = async () => {
    setError('')
    for (const s of ['child', 'birthday', 'name', 'email', 'phone', 'password'] as const) {
      const problem = check(s)
      if (problem) return fix(s, problem)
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
        setFixing(false)
        setStep('consent')
        setError('Registration failed. Please try again.')
        setLoading(false)
        return
      }

      // Adding the child needs the parent PIN, set on the next page: carry the child's details there.
      if (result.user) {
        writeChildPrefill({ name: child, grade, parentId: result.user.id, ...(birthMonth && birthYear ? { birthMonth, birthYear } : {}) })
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
      const problem = serverFieldProblem(err?.message || '')
      if (problem) return fix(problem.field, problem.text)
      // Nothing to correct in a field: show it where the account is created.
      setFixing(false)
      setStep('consent')
      setError(err?.message || 'Failed to create account. Please check your details.')
      setLoading(false)
    }
  }

  const edit = (set: (v: string) => void) => (v: string) => {
    set(v)
    setError('')
  }

  const finish = loading ? 'Creating your account...' : 'Finish sign-up'
  const back = (to: Step) => () => go(fixing ? 'consent' : to)

  switch (step) {
    case 'child':
      return <NameStep progress={progress} onBack={() => navigate('/login')} onNext={advance('birthday')} value={childName} onChange={edit(setChildName)} error={error} />
    case 'birthday':
      return (
        <BirthdayStep
          progress={progress}
          onBack={() => go('child')}
          onNext={advance('grade')}
          onSkip={() => {
            setBirthMonth('')
            setBirthYear('')
            go('grade')
          }}
          name={child}
          month={birthMonth}
          year={birthYear}
          onMonth={(v) => {
            setBirthMonth(v)
            setError('')
          }}
          onYear={(v) => {
            setBirthYear(v)
            setError('')
          }}
          error={error}
        />
      )
    case 'grade':
      return (
        <GradeStep
          progress={progress}
          onBack={() => go('birthday')}
          onNext={() => go('sample')}
          onSkip={() => {
            setPlayed(false)
            go('name')
          }}
          name={child}
          grade={grade}
          onChange={(g) => {
            if (g !== grade) setPlayed(false)
            setGrade(g)
          }}
        />
      )
    case 'sample':
      return (
        <SampleLesson
          grade={grade as number}
          name={child}
          onExit={() => go('grade')}
          onFinish={() => {
            setPlayed(true)
            go('name')
          }}
        />
      )
    case 'name':
      return (
        <TextStep
          key="name"
          progress={progress}
          onBack={() => go('grade')}
          onNext={advance('email')}
          error={error}
          title="And your name?"
          lead={played ? `That was the start of ${child}'s lesson. Now your own account.` : 'Now your own account.'}
          field={{ label: 'Full name', value: name, onChange: (e) => edit(setName)(e.currentTarget.value), autoComplete: 'name' }}
        />
      )
    case 'email':
      return (
        <TextStep
          key="email"
          progress={progress}
          onBack={back('name')}
          onNext={advance('phone')}
          error={error}
          title="Your email?"
          lead="You will log in with it."
          button={fixing ? finish : undefined}
          ghost={fixing ? { label: 'Log in instead', onClick: () => navigate('/login') } : undefined}
          field={{ label: 'Email', type: 'email', value: email, onChange: (e) => edit(setEmail)(e.currentTarget.value), autoComplete: 'email' }}
        />
      )
    case 'phone':
      return (
        <TextStep
          key="phone"
          progress={progress}
          onBack={back('email')}
          onNext={advance('password')}
          error={error}
          title="Your M-Pesa number?"
          lead="For M-Pesa payments."
          button={fixing ? finish : undefined}
          field={{ label: 'M-Pesa phone number', inputMode: 'tel', type: 'tel', value: phone, onChange: (e) => edit(setPhone)(e.currentTarget.value), autoComplete: 'tel' }}
          whatsapp={{ checked: whatsappOptIn, onChange: setWhatsappOptIn }}
        />
      )
    case 'password':
      return (
        <PasswordStep
          progress={progress}
          onBack={back('phone')}
          button={fixing ? finish : undefined}
          onNext={advance('consent')}
          error={error}
          password={password}
          confirm={confirmPassword}
          onPassword={edit(setPassword)}
          onConfirm={edit(setConfirmPassword)}
        />
      )
    case 'consent':
      return (
        <ConsentStep
          progress={progress}
          onBack={() => {
            setFixing(false)
            go('password')
          }}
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
