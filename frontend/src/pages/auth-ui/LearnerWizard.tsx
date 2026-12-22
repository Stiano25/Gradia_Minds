import { useEffect, useRef, useState } from 'react'
import { Handover } from '../landing/onboarding/Handover'
import { clearChildPrefill, hasConsented, markConsented, readChildPrefill, writeChildPrefill } from '../landing/onboarding/prefill'
import { PinKeypad } from '../../components/auth/PinKeypad'
import { Link } from 'react-router-dom'
import { api } from '@/lib/api'
import { NOTICE_VERSION } from '@/lib/noticeVersion'
import { useAuthStore } from '@/store/useAuthStore'
import { AuthFrame, AxError, AxField, AxTick, type SideStep } from './AuthFrame'
import { GhostButton, MainButton } from '@/components/ui/MainButton'

/** 'auto': straight after sign-up, the child is made from what was already given. */
type Step = 'pin' | 'name' | 'gid' | 'grade' | 'confirm' | 'auto' | 'done'

const GID_VALID = /^[a-z][a-z0-9]{2,19}$/

export interface NewLearner {
  name: string
  grade: number
  birthMonth?: number
  birthYear?: number
  consent: boolean
  notice_version: string
  gradiaId?: string
}

interface Props {
  /** onboard: after sign-up (PIN first, then the learner, then a short done screen). add: just the learner steps. */
  mode: 'onboard' | 'add'
  /** The parent has no PIN yet (first visit). Otherwise step 1 asks for the existing PIN. */
  needsPin: boolean
  /** The parent PIN was already checked (add mode), so no PIN step. */
  unlocked: boolean
  /** Same calls the old screens used: setupParentPin, enterProfile, createChild. Each throws on failure. */
  onSetPin: (pin: string) => Promise<void>
  onUnlock: (pin: string) => Promise<{ success: boolean; message?: string }>
  onCreate: (data: NewLearner) => Promise<{ gradiaId?: string | null } | void>
  /** Called with the new learner's profile name after the done screen, or on cancel. */
  onFinish: () => void
  onBack: () => void
  backLabel: string
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const YEARS = [2010, 2011, 2012, 2013, 2014, 2015]

export function LearnerWizard({ mode, needsPin, unlocked, onSetPin, onUnlock, onCreate, onFinish, onBack, backLabel }: Props) {
  const [step, setStep] = useState<Step>(unlocked ? 'name' : 'pin')
  const [parentPin, setParentPin] = useState('')
  const [parentPin2, setParentPin2] = useState('')
  const [pinSaved, setPinSaved] = useState(!needsPin)
  const [confirming, setConfirming] = useState(false)
  // Straight after sign-up: the child's name, Gradia ID, grade and consent were already given.
  const parentId = useAuthStore((s) => s.accountUser?.id ?? '')
  const [prefill] = useState(() => (mode === 'onboard' && parentId ? readChildPrefill(parentId) : null))
  const [name, setName] = useState('')
  const [gid, setGid] = useState(prefill?.gid ?? '')
  const [grade, setGrade] = useState<number | null>(null)
  const [month, setMonth] = useState<number | ''>('')
  const [year, setYear] = useState<number | ''>('')
  const [consent, setConsent] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [relock, setRelock] = useState(false)
  const [createdId, setCreatedId] = useState('')
  // After sign-up only: ask for what is missing (the consent tick after a refresh, a free Gradia ID).
  const [needConsent, setNeedConsent] = useState(() => Boolean(prefill) && !hasConsented(parentId))
  const [needGid, setNeedGid] = useState(() => Boolean(prefill) && !GID_VALID.test(prefill?.gid ?? ''))
  const [queued, setQueued] = useState(false)
  const creating = useRef(false)

  const first = (prefill?.name ?? name).trim()
  const go = (s: Step) => {
    setError('')
    setStep(s)
  }

  const order: Step[] = [...(unlocked && !relock ? [] : (['pin'] as Step[])), ...(prefill ? (['auto'] as Step[]) : (['name', 'gid', 'grade', 'confirm'] as Step[]))]
  const at = order.indexOf(step)

  const side: Parameters<typeof AuthFrame>[0]['side'] =
    mode === 'onboard'
      ? {
          head: step === 'pin' ? 'Your PIN keeps' : 'Add your first',
          green: step === 'pin' ? 'settings yours' : 'learner',
          text:
            step === 'pin'
              ? 'Your PIN stops learners changing settings or payments. You use it to add learners.'
              : 'You choose the learner’s Gradia ID. They pick their own picture and PIN the first time they log in.',
          steps: [
            { label: 'Create your account', state: 'done' },
            { label: needsPin ? 'Set your PIN' : 'Enter your PIN', state: step === 'pin' ? 'now' : 'done' },
            { label: 'Add your first learner', state: step === 'pin' ? 'next' : 'now' },
          ] as SideStep[],
        }
      : {
          head: 'Add a',
          green: 'learner',
          text: 'You choose the learner’s Gradia ID. They pick their own picture and PIN the first time they log in.',
          note: 'takes about a minute',
        }

  const prev: Partial<Record<Step, Step>> = { gid: 'name', grade: 'gid', confirm: 'grade' }
  const back =
    step === 'done'
      ? undefined
      : prev[step]
        ? { label: 'Back', onClick: () => go(prev[step] as Step) }
        : { label: backLabel, onClick: () => { clearChildPrefill(); onBack() } }

  const submitPin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!/^\d{4}$/.test(parentPin)) return setError('PIN must be exactly 4 digits')
    if (!pinSaved && !confirming) {
      setParentPin2('')
      setConfirming(true)
      return
    }
    if (!pinSaved && parentPin !== parentPin2) {
      setParentPin2('')
      return setError('The two PINs do not match. Try again.')
    }
    setBusy(true)
    try {
      if (!pinSaved) {
        await onSetPin(parentPin)
        setPinSaved(true)
      }
      const res = await onUnlock(parentPin)
      if (!res.success) {
        setError(res.message || 'That PIN is not right. Try again.')
        return
      }
      setRelock(false)
      if (!prefill) return go('name')
      go('auto')
      // Created from an effect, so that onCreate is the one from after the unlock.
      if (!needConsent && !needGid) setQueued(true)
    } catch (err: any) {
      setError(err?.message || 'Failed to configure parent PIN')
    } finally {
      setBusy(false)
    }
  }

  // Parent unlock expired or was rejected: ask for the PIN again
  const askPinAgain = () => {
    setRelock(true)
    setParentPin('')
    setStep('pin')
    setError('Please enter your PIN again to continue.')
  }

  const submitName = (e: React.FormEvent) => {
    e.preventDefault()
    if (first.length < 2) return setError('Please enter at least 2 letters.')
    go('gid')
  }

  const submitGid = async (e: React.FormEvent) => {
    e.preventDefault()
    const id = gid.trim().toLowerCase()
    if (!id) return go('grade')
    if (!GID_VALID.test(id)) {
      return setError('Gradia ID must be 3 to 20 characters. Start with a letter, then use only letters or numbers (no dots or spaces).')
    }
    setBusy(true)
    try {
      // The lookup finds an existing learner, so a found ID is already taken. 404 means it is free.
      await api.profiles.gradiaLookup(id)
      setError('That Gradia ID is already taken. Please choose another.')
    } catch {
      // 404 means the ID is free. Any other failure: carry on; the final step still checks.
      go('grade')
    } finally {
      setBusy(false)
    }
  }

  const submitCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!first) return setError('Child name is required')
    if (!consent) return setError('Parental consent is required to create a profile')
    if (grade === null) return go('grade')
    setBusy(true)
    try {
      const created = await onCreate({
        name: first,
        grade,
        ...(month ? { birthMonth: month } : {}),
        ...(year ? { birthYear: year } : {}),
        consent: true,
        notice_version: NOTICE_VERSION,
        ...(gid.trim() ? { gradiaId: gid.trim().toLowerCase() } : {}),
      })
      setCreatedId((created && created.gradiaId) || '')
      clearChildPrefill()
      go('done')
    } catch (err: any) {
      if (err?.status === 401 || err?.status === 403) {
        askPinAgain()
      } else {
        // A short server explanation (taken ID, plan limit) is shown; a server or network failure gets plain words.
        setError(err?.status && err.status < 500 && err.message ? err.message : `We couldn’t add ${first} just now. What you entered is still here, so tap the button to try again.`)
      }
    } finally {
      setBusy(false)
    }
  }

  // After sign-up: add the child once. Looks first, so a retry never makes a second child.
  const createFromSignup = async () => {
    if (!prefill || creating.current) return
    creating.current = true
    setBusy(true)
    setError('')
    const id = gid.trim().toLowerCase()
    const confirmed = (gradiaId: string) => {
      setCreatedId(gradiaId)
      clearChildPrefill()
      go('done')
    }
    try {
      const data = await api.profiles.getProfiles()
      const children = data.children ?? data.profiles?.filter((p) => p.parentId === parentId) ?? []
      if (children.some((c) => c.gradiaId?.toLowerCase() === id)) return confirmed(id)
      const created = await onCreate({
        name: first,
        grade: prefill.grade,
        consent: true,
        notice_version: NOTICE_VERSION,
        gradiaId: id,
      })
      confirmed((created && created.gradiaId) || id)
    } catch (err: any) {
      if (err?.status === 401 || err?.status === 403) {
        askPinAgain()
      } else if (err?.status === 409) {
        setNeedGid(true)
        setError(err.message)
      } else {
        setError(
          err?.status && err.status < 500 && err.message
            ? err.message
            : `${err?.status ? 'Something went wrong on our side.' : 'We couldn’t reach Gradia Minds. Check your connection.'} What you entered is still here. Tap Try again.`,
        )
      }
    } finally {
      creating.current = false
      setBusy(false)
    }
  }

  useEffect(() => {
    if (!queued) return
    setQueued(false)
    void createFromSignup()
  }, [queued])

  const submitMissing = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (needGid) {
      const id = gid.trim().toLowerCase()
      if (!GID_VALID.test(id)) {
        return setError('Gradia ID must be 3 to 20 characters. Start with a letter, then use only letters or numbers (no dots or spaces).')
      }
      // Kept with the other details until the child is added.
      if (prefill) writeChildPrefill({ ...prefill, gid: id })
      setNeedGid(false)
    }
    if (needConsent) {
      if (!consent) return setError('Parental consent is required to create a profile')
      markConsented(parentId)
      setNeedConsent(false)
    }
    setQueued(true)
  }

  const progress = step !== 'done' && (
    <div className="ax-bar" role="img" aria-label={`Step ${at + 1} of ${order.length}`}>
      <i style={{ width: `${((at + 1) / order.length) * 100}%` }} />
    </div>
  )

  const frame = (p: { title: string; lead?: React.ReactNode; children: React.ReactNode }) => (
    <AuthFrame {...p} forceDark className="ax-wiz" icon={null} side={side} back={back} overlay={mode === 'add'}>
      {progress}
      {p.children}
    </AuthFrame>
  )

  const consentTick = (
    <AxTick checked={consent} onChange={(v) => { setConsent(v); setError('') }}>
      I agree that Gradia Minds records {first || 'my child'}’s learning progress, as set out in the{' '}
      <Link to="/privacy" target="_blank" rel="noreferrer">
        Privacy &amp; Child Data Notice
      </Link>
      .
    </AxTick>
  )

  if (step === 'pin') {
    return frame({
      title: relock || !needsPin ? 'Enter your PIN' : confirming && !pinSaved ? 'Type your PIN again' : 'Set your PIN',
      lead:
        relock || !needsPin
          ? 'You need your PIN to add a learner.'
          : confirming && !pinSaved
            ? 'Once more, so we know it is right.'
            : 'Pick 4 digits. You use this PIN to add learners and change settings. Learners never need it.',
      children: (
        <form onSubmit={submitPin} className="ax-form" noValidate>
          {!pinSaved && confirming ? (
            <PinKeypad key="c" label="Type your PIN again" value={parentPin2} onChange={(v) => { setParentPin2(v); setError('') }} />
          ) : (
            <PinKeypad key="a" label="Your 4-digit PIN" value={parentPin} onChange={(v) => { setParentPin(v); setError('') }} />
          )}
          <AxError message={error} />
          <div className="ax-btns">
            <MainButton className="ax-btn" type="submit" disabled={busy}>
              {busy ? 'Saving...' : 'Next'}
            </MainButton>
            {!pinSaved && confirming && (
              <GhostButton className="ax-textbtn" onClick={() => { setConfirming(false); setParentPin2(''); setError('') }}>
                Back
              </GhostButton>
            )}
          </div>
        </form>
      ),
    })
  }

  if (step === 'name') {
    return frame({
      title: mode === 'onboard' ? 'Who is your first learner?' : 'Who is the learner?',
      lead: 'A first name or nickname is enough.',
      children: (
        <form onSubmit={submitName} className="ax-form" noValidate>
          <AxField
            id="cl-name"
            label="Learner's name"
            size="txt"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setError('')
            }}
            placeholder="e.g. Brian, Faith, Leo"
            autoComplete="off"
            autoFocus
          />
          <AxError message={error} />
          <div className="ax-btns">
            <MainButton className="ax-btn" type="submit">
              Next
            </MainButton>
          </div>
        </form>
      ),
    })
  }

  if (step === 'gid') {
    return frame({
      title: 'Choose a Gradia ID',
      lead: `You choose it. ${first || 'Your learner'} types it to log in on any phone. You can skip this.`,
      children: (
        <form onSubmit={submitGid} className="ax-form" noValidate>
          <AxField
            id="cl-gid"
            label="Gradia ID (optional)"
            size="txt"
            value={gid}
            onChange={(e) => {
              setGid(e.target.value.replace(/\s/g, '').toLowerCase())
              setError('')
            }}
            placeholder="e.g. amani7"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            autoFocus
          />
          {error ? <AxError message={error} /> : <p className="ax-hint">3 to 20 characters. Start with a letter, then only letters or numbers. Lowercase, no spaces.</p>}
          <div className="ax-btns">
            <MainButton className="ax-btn" type="submit" disabled={busy}>
              {busy ? 'Checking...' : gid.trim() ? 'Next' : 'Skip for now'}
            </MainButton>
          </div>
        </form>
      ),
    })
  }

  if (step === 'grade') {
    return frame({
      title: 'Which grade?',
      lead: 'Joining Grade 7, 8 or 9 in January 2027.',
      children: (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (grade === null) return setError('Choose a grade')
            go('confirm')
          }}
          className="ax-form"
        >
          <div className="ax-grades" role="group" aria-label="Grade">
            {[7, 8, 9].map((g) => (
              <button key={g} type="button" className="ax-grade" aria-pressed={grade === g} onClick={() => { setGrade(g); setError('') }}>
                {g}
                <small>Grade</small>
              </button>
            ))}
          </div>
          <div className="ax-two">
            <div className="ax-f">
              <label htmlFor="cl-month">Birth month</label>
              <select id="cl-month" className="ax-in" value={month} onChange={(e) => setMonth(e.target.value ? Number(e.target.value) : '')}>
                <option value="">Month</option>
                {MONTHS.map((m, i) => (
                  <option key={m} value={i + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div className="ax-f">
              <label htmlFor="cl-year">Birth year</label>
              <select id="cl-year" className="ax-in" value={year} onChange={(e) => setYear(e.target.value ? Number(e.target.value) : '')}>
                <option value="">Year</option>
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <p className="ax-hint">Birth month and year are optional.</p>
          <AxError message={error} />
          <div className="ax-btns">
            <MainButton className="ax-btn" type="submit">
              Next
            </MainButton>
          </div>
        </form>
      ),
    })
  }

  if (step === 'confirm') {
    return frame({
      title: 'Check and finish',
      children: (
        <form onSubmit={submitCreate} className="ax-form" noValidate>
          <dl className="ax-sum">
            <dt>Name</dt>
            <dd>{first}</dd>
            <dt>Gradia ID</dt>
            <dd>{gid.trim() || 'We will make one for you'}</dd>
            <dt>Grade</dt>
            <dd>{grade}</dd>
          </dl>
          <p className="ax-hint">{first || 'Your learner'} picks their own picture and PIN the first time they log in.</p>
          {consentTick}
          <AxError message={error} />
          <div className="ax-btns">
            <MainButton className="ax-btn" type="submit" disabled={busy || !consent}>
              {busy ? 'Adding...' : `Add ${first || 'learner'}`}
            </MainButton>
          </div>
        </form>
      ),
    })
  }

  if (step === 'auto') {
    if (needConsent || needGid) {
      return frame({
        title: needGid ? 'Choose a Gradia ID' : 'Check and finish',
        lead: needGid ? `You choose it. ${first} types it to log in on any phone.` : undefined,
        children: (
          <form onSubmit={submitMissing} className="ax-form" noValidate>
            {needGid && (
              <>
                <AxField
                  id="cl-gid"
                  label="Gradia ID"
                  size="txt"
                  value={gid}
                  onChange={(e) => {
                    setGid(e.target.value.replace(/\s/g, '').toLowerCase())
                    setError('')
                  }}
                  placeholder="e.g. amani7"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  autoFocus
                />
                <p className="ax-hint">3 to 20 characters. Start with a letter, then only letters or numbers. Lowercase, no spaces.</p>
              </>
            )}
            {needConsent && consentTick}
            <AxError message={error} />
            <div className="ax-btns">
              <MainButton className="ax-btn" type="submit" disabled={busy || (needConsent && !consent)}>
                Add {first}
              </MainButton>
            </div>
          </form>
        ),
      })
    }
    const failed = Boolean(error) && !busy
    return frame({
      title: failed ? `Adding ${first} didn’t finish` : `Adding ${first}`,
      children: (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setQueued(true)
          }}
          className="ax-form"
        >
          <AxError message={error} />
          <div className="ax-btns">
            <MainButton className="ax-btn" type="submit" disabled={!failed} arrow={false}>
              {failed ? 'Try again' : 'Adding...'}
            </MainButton>
          </div>
        </form>
      ),
    })
  }

  if (prefill) return <Handover name={first} gradiaId={createdId} onLater={onFinish} />

  // done (onboard only)
  return (
    <AuthFrame
      forceDark
      className="ax-wiz"
      overlay={mode === 'add'}
      title={`${first} is added`}
      lead={
        createdId
          ? `Gradia ID: ${createdId}. ${first} types it to log in, then picks a picture and a PIN. Write it down.`
          : `You'll see ${first} on the next screen. Tap their picture to start.`
      }
      icon={null}
      side={
        mode === 'onboard'
          ? {
            head: 'You are',
            green: 'set',
            text: 'You can add up to 6 learners from the profile screen.',
            steps: [
              { label: 'Create your account', state: 'done' },
              { label: needsPin ? 'Set your PIN' : 'Enter your PIN', state: 'done' },
              { label: 'Add your first learner', state: 'done' },
            ],
          }
          : side
      }
    >
      <div className="ax-form">
        <div className="ax-btns">
          <MainButton className="ax-btn" onClick={onFinish} autoFocus arrow={mode === 'onboard'}>
            {mode === 'onboard' ? 'Go to Gradia' : 'Done'}
          </MainButton>
        </div>
      </div>
    </AuthFrame>
  )
}
